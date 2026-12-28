import pytest

MODULE = "cs"


def _json(resp):
    try:
        return resp.json()
    except Exception:
        return {}


@pytest.fixture(scope="module")
def client():
    from clients.http_client import HttpClient
    from clients.auth_client import AuthClient
    c = HttpClient()
    ac = AuthClient(c)
    _, token = ac.login_user("13412340001", "123456")
    if not token:
        pytest.skip("无法获取用户 token")
    c.set_token(token)
    yield c
    c.set_token(None)
    c.close()


# ---------- ChatbotController ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_cs_chatbot_chat_and_escalate(client):
    r_chat = client.post("/api/v1/chatbot/chat", json={"question": "hello"})
    b_chat = _json(r_chat)
    assert r_chat.status_code == 200
    assert b_chat.get("code") == 200
    assert b_chat.get("message") == "success"
    assert b_chat.get("data") is None

    r_esc = client.post("/api/v1/chatbot/escalate", json={"sessionId": "s1", "reason": "r"})
    b_esc = _json(r_esc)
    assert r_esc.status_code == 200
    assert b_esc.get("code") == 200
    assert b_esc.get("message") == "已为您转接人工客服"
    assert b_esc.get("data") is None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_cs_chatbot_history_suggestions_stats(client):
    r_history = client.get("/api/v1/chatbot/history", params={"sessionId": "s1"})
    b_history = _json(r_history)
    assert r_history.status_code == 200
    assert b_history.get("code") == 200
    assert b_history.get("message") == "success"
    assert isinstance(b_history.get("data"), list)

    r_sugg = client.get("/api/v1/chatbot/suggestions", params={"query": "hi"})
    b_sugg = _json(r_sugg)
    assert r_sugg.status_code == 200
    assert b_sugg.get("code") == 200
    assert isinstance(b_sugg.get("data"), list)

    r_stats = client.get("/api/v1/chatbot/stats")
    b_stats = _json(r_stats)
    assert r_stats.status_code == 200
    assert b_stats.get("code") == 200
    assert isinstance(b_stats.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_cs_chatbot_feedback_and_detect_intent(client):
    r_feedback = client.post("/api/v1/chatbot/feedback", json={"logId": 1, "feedback": "ok", "rating": 5})
    b_feedback = _json(r_feedback)
    assert r_feedback.status_code == 200
    assert b_feedback.get("code") == 200
    assert b_feedback.get("message") == "感谢您的反馈"
    assert b_feedback.get("data") is True

    r_detect = client.post("/api/v1/chatbot/detect-intent", json={"question": "hi"})
    b_detect = _json(r_detect)
    assert r_detect.status_code == 200
    assert b_detect.get("code") == 200
    assert isinstance(b_detect.get("data"), dict)


# ---------- ComplaintEscalationController ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_cs_complaint_check_and_queries(client):
    r_check = client.post("/api/v1/complaints/check/1")
    b_check = _json(r_check)
    assert r_check.status_code == 200
    assert b_check.get("code") == 200
    assert b_check.get("message") == "投诉暂不满足升级条件"
    assert b_check.get("data") is None

    r_status = client.get("/api/v1/complaints/status/pending")
    b_status = _json(r_status)
    assert r_status.status_code == 200
    assert b_status.get("code") == 200
    assert isinstance(b_status.get("data"), list)

    r_list = client.get("/api/v1/complaints/1/escalations")
    b_list = _json(r_list)
    assert r_list.status_code == 200
    assert b_list.get("code") == 200
    assert isinstance(b_list.get("data"), list)

    r_detail = client.get("/api/v1/complaints/escalations/1")
    b_detail = _json(r_detail)
    assert r_detail.status_code == 200
    assert b_detail.get("code") == 404
    assert b_detail.get("message") == "升级记录不存在"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_cs_complaint_escalate_validation_and_actions(client):
    r_empty = client.post("/api/v1/complaints/escalate", json={})
    b_empty = _json(r_empty)
    assert r_empty.status_code == 400
    assert b_empty.get("code") == 400

    r_approve = client.post("/api/v1/complaints/escalations/1/approve", params={"approverId": 1, "approverName": "a", "approved": True})
    b_approve = _json(r_approve)
    assert r_approve.status_code == 200
    assert b_approve.get("code") == 200
    assert b_approve.get("message") == "升级已批准"
    assert b_approve.get("data") is False

    r_notify = client.post("/api/v1/complaints/escalations/1/notify")
    b_notify = _json(r_notify)
    assert r_notify.status_code == 200
    assert b_notify.get("code") == 200
    assert b_notify.get("message") == "通知发送成功"

    r_timeout = client.post("/api/v1/complaints/escalations/check-timeout")
    b_timeout = _json(r_timeout)
    assert r_timeout.status_code == 200
    assert b_timeout.get("code") == 200
    assert b_timeout.get("message") == "超时检查完成"


# ---------- CustomerServiceWorkbenchController ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_cs_workbench_session_queries(client):
    for path in [
        "/api/v1/workbench/pending-sessions/1",
        "/api/v1/workbench/waiting-sessions",
        "/api/v1/workbench/sessions/agent/1",
        "/api/v1/workbench/sessions/user/1",
        "/api/v1/workbench/sessions/merchant/1",
    ]:
        r = client.get(path)
        b = _json(r)
        assert r.status_code == 200
        assert b.get("code") == 200
        assert isinstance(b.get("data"), list)

    r_detail = client.get("/api/v1/workbench/sessions/1")
    b_detail = _json(r_detail)
    assert r_detail.status_code == 200
    assert b_detail.get("code") == 200
    assert b_detail.get("data") is None

    r_count = client.get("/api/v1/workbench/active-count/1")
    b_count = _json(r_count)
    assert r_count.status_code == 200
    assert b_count.get("code") == 200
    assert b_count.get("data") == 0

    r_stats = client.get("/api/v1/workbench/statistics/1")
    b_stats = _json(r_stats)
    assert r_stats.status_code == 200
    assert b_stats.get("code") == 200
    assert isinstance(b_stats.get("data"), dict)


# ---------- TicketController ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_cs_tickets_queries_and_mutations(client):
    r_detail = client.get("/api/v1/tickets/1")
    b_detail = _json(r_detail)
    assert r_detail.status_code == 200
    assert b_detail.get("code") == 200
    assert b_detail.get("message") == "success"
    assert b_detail.get("data") is None

    for path in [
        "/api/v1/tickets/assignee/1",
        "/api/v1/tickets/status/pending",
        "/api/v1/tickets/merchant",
        "/api/v1/tickets/my",
    ]:
        r = client.get(path)
        b = _json(r)
        assert r.status_code == 200
        assert b.get("code") == 200
        assert isinstance(b.get("data"), list)

    r_stats = client.get("/api/v1/tickets/stats")
    b_stats = _json(r_stats)
    assert r_stats.status_code == 200
    assert b_stats.get("code") == 200
    assert isinstance(b_stats.get("data"), dict)

    r_create = client.post("/api/v1/tickets", json={})
    b_create = _json(r_create)
    assert r_create.status_code == 400
    assert b_create.get("code") == 400

    r_update = client.put("/api/v1/tickets/1", json={})
    b_update = _json(r_update)
    assert r_update.status_code == 200
    assert b_update.get("code") == 200
    assert b_update.get("message") == "更新工单成功"
    assert b_update.get("data") is False

    r_delete = client.delete("/api/v1/tickets/1")
    b_delete = _json(r_delete)
    assert r_delete.status_code == 200
    assert b_delete.get("code") == 200
    assert b_delete.get("message") == "删除工单成功"
    assert b_delete.get("data") is False
