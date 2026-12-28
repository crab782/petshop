"""CS 模块功能测试（跨接口业务行为）。

说明：
- CS 的四个控制器（Chatbot / ComplaintEscalation / CustomerServiceWorkbench / Ticket）Service 层大多返回固定空值（stub）。
- 功能测试只断言可观测行为：校验消息、统一信封、写操作返回、缺失查询参数的错误形态、契约路径不一致。
- 已知缺陷（按真实行为断言并在用例文档记录）：
  1. `GET /api/v1/complaints/escalation-count/1` 返回 HTTP 500 `No static resource`；实现路径为 `/{complaintId}/escalation-count`，与契约路径顺序相反。
  2. `POST /api/v1/chatbot/feedback` 缺少 `logId` 时返回 HTTP 500（空指针）。
  3. 工作台多个接口缺少必填查询参数时返回 HTTP 500，而不是 400。
  4. 工作台写操作对不存在资源返回 HTTP 200 且 `success=true`，消息为 `分配失败`/`接手失败` 等。
"""
from __future__ import annotations

import pytest

from config.settings import USER_CREDENTIALS

MODULE = "cs"


def _json(resp):
    assert "application/json" in (resp.headers.get("content-type") or ""), f"非 JSON 响应: {resp.status_code}"
    return resp.json()


def _envelope(resp, expected_code=200):
    body = _json(resp)
    assert isinstance(body, dict), f"期望统一信封，实际: {str(body)[:120]}"
    assert body.get("code") == expected_code, f"期望 code={expected_code}，实际 {body}"
    assert "data" in body
    assert isinstance(body.get("success"), bool)
    return body


@pytest.fixture(scope="module")
def user_client(http_client):
    other = http_client.__class__()
    resp = other.post("/api/auth/login", json={
        "phone": USER_CREDENTIALS["username"], "password": USER_CREDENTIALS["password"],
    })
    token = (_json(resp).get("data") or {}).get("token")
    assert token, "无法获取用户 token"
    other.set_token(token)
    yield other
    other.set_token(None)
    other.close()


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_chatbot_validation_chat_and_intent(user_client):
    """智能客服：空问题校验 400；有效问题 200 且 data=null；意图检测空问题返回业务码 400。"""
    empty_chat = user_client.post("/api/v1/chatbot/chat", json={})
    assert empty_chat.status_code == 400
    empty_body = _envelope(empty_chat, 400)
    assert empty_body["message"] == "Validation failed"

    chat = user_client.post("/api/v1/chatbot/chat", json={"question": "怎么退款"})
    assert chat.status_code == 200
    chat_body = _envelope(chat)
    assert chat_body["message"] == "success"
    assert chat_body["data"] is None

    empty_intent = user_client.post("/api/v1/chatbot/detect-intent", json={})
    assert empty_intent.status_code == 200
    intent_body = _envelope(empty_intent, 400)
    assert intent_body["message"] == "问题不能为空"

    intent = user_client.post("/api/v1/chatbot/detect-intent", json={"question": "我要投诉商家退款问题"})
    assert intent.status_code == 200
    data = _envelope(intent)["data"]
    assert data["question"] == "我要投诉商家退款问题"
    assert "intent" in data

    for path in ("/api/v1/chatbot/history", "/api/v1/chatbot/suggestions"):
        body = _envelope(user_client.get(path))
        assert isinstance(body["data"], list)

    stats = _envelope(user_client.get("/api/v1/chatbot/stats"))
    assert isinstance(stats["data"], dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_chatbot_feedback_and_escalate_messages(user_client):
    """反馈成功返回固定消息与 true；缺 logId 返回 HTTP 500（已知缺陷）；转人工返回固定消息。"""
    ok = user_client.post("/api/v1/chatbot/feedback", json={"logId": 1, "feedback": "ok", "rating": 5})
    assert ok.status_code == 200
    ok_body = _envelope(ok)
    assert ok_body["message"] == "感谢您的反馈"
    assert ok_body["data"] is True

    missing = user_client.post("/api/v1/chatbot/feedback", json={})
    assert missing.status_code == 500
    missing_body = _envelope(missing, 500)
    assert missing_body["success"] is False

    escalate = user_client.post("/api/v1/chatbot/escalate", json={})
    assert escalate.status_code == 200
    esc_body = _envelope(escalate)
    assert esc_body["message"] == "已为您转接人工客服"
    assert esc_body["data"] is None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_tickets_queries_validation_and_stub_mutations(user_client):
    """工单：列表/统计为统一信封；空标题创建 400；写操作返回固定成功消息与 false。"""
    for path in (
        "/api/v1/tickets/assignee/1",
        "/api/v1/tickets/status/pending",
        "/api/v1/tickets/merchant",
        "/api/v1/tickets/my",
    ):
        body = _envelope(user_client.get(path))
        assert body["message"] == "success"
        assert isinstance(body["data"], list)

    detail = _envelope(user_client.get("/api/v1/tickets/1"))
    assert detail["message"] == "success"
    assert detail["data"] is None

    stats = _envelope(user_client.get("/api/v1/tickets/stats"))["data"]
    for key in ("activeCount", "inProgressCount", "pendingCount", "resolvedCount", "closedCount"):
        assert key in stats
        assert isinstance(stats[key], int)

    empty_create = user_client.post("/api/v1/tickets", json={})
    assert empty_create.status_code == 400
    assert _envelope(empty_create, 400)["message"] == "Validation failed"

    created = user_client.post("/api/v1/tickets", json={"title": "测试工单"})
    assert created.status_code == 200
    created_body = _envelope(created)
    assert created_body["message"] == "创建工单成功"
    assert created_body["data"] == 0

    assign_empty = user_client.put("/api/v1/tickets/1/assign", json={})
    assert assign_empty.status_code == 400
    assert _envelope(assign_empty, 400)["message"] == "Validation failed"

    assigned = user_client.put("/api/v1/tickets/1/assign", json={"assigneeId": 2})
    assert _envelope(assigned)["message"] == "分配工单成功"
    assert _envelope(assigned)["data"] is False

    no_status = user_client.put("/api/v1/tickets/1/status", json={})
    assert no_status.status_code == 200
    no_status_body = _envelope(no_status, 400)
    assert no_status_body["message"] == "状态不能为空"

    updated_status = user_client.put("/api/v1/tickets/1/status", json={"status": "processed"})
    assert _envelope(updated_status)["message"] == "更新状态成功"
    assert _envelope(updated_status)["data"] is False

    updated = user_client.put("/api/v1/tickets/1", json={})
    assert _envelope(updated)["message"] == "更新工单成功"
    assert _envelope(updated)["data"] is False

    deleted = user_client.delete("/api/v1/tickets/1")
    assert _envelope(deleted)["message"] == "删除工单成功"
    assert _envelope(deleted)["data"] is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_complaint_escalation_flow_and_path_mismatch(user_client):
    """投诉升级：校验、查询、审批/通知/超时消息；契约路径 escalation-count 返回 500。"""
    empty = user_client.post("/api/v1/complaints/escalate", json={})
    assert empty.status_code == 400
    assert _envelope(empty, 400)["message"] == "Validation failed"

    partial = user_client.post("/api/v1/complaints/escalate", json={"complaintId": 1, "reason": "r"})
    assert partial.status_code == 400
    assert _envelope(partial, 400)["message"] == "Validation failed"

    created = user_client.post("/api/v1/complaints/escalate", json={"complaintId": 1, "escalationReason": "r"})
    assert created.status_code == 200
    created_body = _envelope(created)
    assert created_body["message"] == "投诉升级成功"
    assert created_body["data"] is None

    check = user_client.post("/api/v1/complaints/check/999")
    assert check.status_code == 200
    assert _envelope(check)["message"] == "投诉暂不满足升级条件"

    for path in ("/api/v1/complaints/status/pending", "/api/v1/complaints/1/escalations"):
        body = _envelope(user_client.get(path))
        assert isinstance(body["data"], list)

    detail = user_client.get("/api/v1/complaints/escalations/1")
    assert detail.status_code == 200
    detail_body = _envelope(detail, 404)
    assert detail_body["message"] == "升级记录不存在"

    approve = user_client.post(
        "/api/v1/complaints/escalations/1/approve",
        params={"approverId": 1, "approverName": "a", "approved": "true"},
    )
    assert approve.status_code == 200
    approve_body = _envelope(approve)
    assert approve_body["message"] == "升级已批准"
    assert approve_body["data"] is False

    notify = _envelope(user_client.post("/api/v1/complaints/escalations/1/notify"))
    assert notify["message"] == "通知发送成功"

    timeout = _envelope(user_client.post("/api/v1/complaints/escalations/check-timeout"))
    assert timeout["message"] == "超时检查完成"

    count = _envelope(user_client.get("/api/v1/complaints/1/escalation-count"))
    assert count["data"] == 0

    # 契约路径 /escalation-count/{id} 与实现路径 /{id}/escalation-count 顺序相反。
    wrong_order = user_client.get("/api/v1/complaints/escalation-count/1")
    assert wrong_order.status_code == 500
    wrong_body = _envelope(wrong_order, 500)
    assert "No static resource" in wrong_body["message"]


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_workbench_sessions_queries(user_client):
    """客服工作台查询：列表返回数组；详情 null；活跃数 0；统计为对象。"""
    for path in (
        "/api/v1/workbench/pending-sessions/1",
        "/api/v1/workbench/waiting-sessions",
        "/api/v1/workbench/sessions/agent/1",
        "/api/v1/workbench/sessions/user/1",
        "/api/v1/workbench/sessions/merchant/1",
    ):
        body = _envelope(user_client.get(path))
        assert isinstance(body["data"], list)

    detail = _envelope(user_client.get("/api/v1/workbench/sessions/1"))
    assert detail["data"] is None
    assert _envelope(user_client.get("/api/v1/workbench/active-count/1"))["data"] == 0
    assert isinstance(_envelope(user_client.get("/api/v1/workbench/statistics/1"))["data"], dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_workbench_writes_and_missing_query_params(user_client):
    """工作台写操作：校验失败 400；有效请求返回失败消息但 HTTP 200/success=true；缺查询参数返回 500。"""
    for payload in ({}, {"agentNo": "a1"}):
        resp = user_client.post("/api/v1/workbench/login", json=payload)
        assert resp.status_code == 400
        assert _envelope(resp, 400)["message"] == "Validation failed"

    login = user_client.post("/api/v1/workbench/login", json={"agentNo": "a1", "password": "p"})
    assert login.status_code == 200
    login_body = _envelope(login)
    assert login_body["message"] == "登录成功"
    assert login_body["data"] == {}

    assigned = user_client.post("/api/v1/workbench/assign", params={"operatorId": 1}, json={"sessionId": 1, "agentId": 2})
    assert assigned.status_code == 200
    assigned_body = _envelope(assigned)
    assert assigned_body["message"] == "分配失败"
    assert assigned_body["data"] is False

    take_over = user_client.post("/api/v1/workbench/take-over/1", params={"agentId": 2, "agentName": "a"})
    assert _envelope(take_over)["message"] == "接手失败"

    recorded = user_client.post(
        "/api/v1/workbench/record-call",
        params={"sessionId": 1, "recordingUrl": "u", "duration": 10},
    )
    assert _envelope(recorded)["message"] == "记录失败"

    quality = user_client.post("/api/v1/workbench/quality-check", json={"sessionId": 1, "qualityScore": 5})
    assert _envelope(quality)["message"] == "质检失败"

    closed = user_client.post("/api/v1/workbench/close/1", params={"operatorId": 1, "solution": "ok"})
    assert _envelope(closed)["message"] == "关闭失败"

    transferred = user_client.post(
        "/api/v1/workbench/transfer/1", params={"targetAgentId": 2, "operatorId": 1},
    )
    assert _envelope(transferred)["message"] == "转接失败"

    # 缺少必填查询参数：当前返回 HTTP 500（已知缺陷，期望 400）。
    for method, path, kwargs in (
        ("post", "/api/v1/workbench/assign", {"json": {"sessionId": 1, "agentId": 2}}),
        ("post", "/api/v1/workbench/take-over/1", {}),
        ("post", "/api/v1/workbench/record-call", {}),
        ("post", "/api/v1/workbench/close/1", {}),
        ("post", "/api/v1/workbench/transfer/1", {}),
    ):
        resp = getattr(user_client, method)(path, **kwargs)
        assert resp.status_code == 500, f"{path} 缺参当前应返回 500"
        body = _envelope(resp, 500)
        assert "Required request parameter" in body["message"]
