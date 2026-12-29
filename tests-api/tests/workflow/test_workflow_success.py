import pytest

MODULE = "workflow"


def _json(resp):
    try:
        return resp.json()
    except Exception:
        return {}


@pytest.fixture(scope="module")
def admin_client():
    from clients.http_client import HttpClient
    from clients.auth_client import AuthClient
    c = HttpClient()
    ac = AuthClient(c)
    _, token = ac.login_admin("admin", "123456")
    if not token:
        pytest.skip("无法获取管理员 token")
    c.set_token(token)
    yield c
    c.set_token(None)
    c.close()


def _assert_success(resp, path):
    b = _json(resp)
    assert resp.status_code == 200, path
    assert b.get("code") == 200, path
    assert b.get("success") is True, path
    return b


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_approvals_endpoints_success(admin_client):
    """/api/v1/approvals 9 个端点：合法请求返回 200 成功信封（当前 Service 为 stub）。"""
    b = _assert_success(admin_client.post("/api/v1/approvals", json={
        "type": "LEAVE", "title": "测试审批", "applicantId": 1, "reason": "测试原因",
    }), "create")
    assert b.get("message") == "审批流程创建成功"
    assert b.get("data") is None

    b = _assert_success(admin_client.post("/api/v1/approvals/1/approve", json={
        "operatorId": 1, "comment": "同意",
    }), "approve")
    assert b.get("message") == "审批通过"

    b = _assert_success(admin_client.post("/api/v1/approvals/1/reject", json={
        "operatorId": 1, "comment": "拒绝",
    }), "reject")
    assert b.get("message") == "审批已拒绝"

    b = _assert_success(admin_client.get("/api/v1/approvals/1"), "detail")
    assert b.get("data") is None

    b = _assert_success(admin_client.get("/api/v1/approvals/pending/1"), "pending")
    assert b.get("data") == []

    b = _assert_success(admin_client.get("/api/v1/approvals/1/history"), "history")
    assert b.get("data") == []

    b = _assert_success(admin_client.get("/api/v1/approvals/my-applications/1"), "my-applications")
    assert b.get("data") == []

    b = _assert_success(admin_client.post("/api/v1/approvals/1/withdraw", params={"userId": 1}), "withdraw")
    assert b.get("message") == "审批已撤回"

    b = _assert_success(admin_client.get("/api/v1/approvals/pending-count/1"), "pending-count")
    assert b.get("data") == 0


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_workflow_definitions_success(admin_client):
    """/api/workflow/definitions 7 个端点：合法请求返回 200 成功信封（stub）。"""
    b = _assert_success(admin_client.post("/api/workflow/definitions", json={
        "processKey": "leave", "processName": "请假流程", "bpmnXml": "<xml/>",
    }), "deploy")
    assert b.get("message") == "attachment; filename=process.bpmn20.xml"
    assert b.get("data") is None

    b = _assert_success(admin_client.get("/api/workflow/definitions/1"), "detail")
    assert b.get("data") is None

    b = _assert_success(admin_client.get("/api/workflow/definitions"), "list")
    assert b.get("data") == []

    b = _assert_success(admin_client.get("/api/workflow/definitions", params={"category": "leave"}), "list category")
    assert b.get("data") == []

    for path in (
        "/api/workflow/definitions/1/suspend",
        "/api/workflow/definitions/1/activate",
    ):
        b = _assert_success(admin_client.post(path), path)
        assert b.get("message") is None

    b = _assert_success(admin_client.delete("/api/workflow/definitions/1"), "delete")
    assert b.get("message") is None

    r = admin_client.get("/api/workflow/definitions/1/export")
    assert r.status_code == 200
    assert r.text == ""


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_workflow_instances_success(admin_client):
    """/api/workflow/instances 8 个端点：合法请求返回 200 成功信封（stub）。"""
    b = _assert_success(admin_client.post("/api/workflow/instances", json={
        "processDefinitionKey": "leave", "businessKey": "B1", "title": "测试实例",
    }), "start")
    assert b.get("data") is None

    b = _assert_success(admin_client.get("/api/workflow/instances/1"), "detail")
    assert b.get("data") is None

    b = _assert_success(admin_client.get("/api/workflow/instances"), "list")
    assert b.get("data") is None

    for path in (
        "/api/workflow/instances/1/suspend",
        "/api/workflow/instances/1/activate",
    ):
        b = _assert_success(admin_client.post(path), path)
        assert b.get("message") is None

    b = _assert_success(admin_client.post("/api/workflow/instances/1/terminate", params={"reason": "test"}), "terminate")
    assert b.get("message") is None

    r = admin_client.get("/api/workflow/instances/1/diagram")
    assert r.status_code == 200
    assert r.text == ""


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_workflow_tasks_and_monitor_success(admin_client):
    """/api/workflow/tasks 7 个端点与 monitor 1 个端点：合法请求返回 200 成功信封（stub）。"""
    b = _assert_success(admin_client.get("/api/workflow/tasks/1"), "task detail")
    assert b.get("data") is None

    b = _assert_success(admin_client.get("/api/workflow/tasks/my"), "my tasks")
    assert b.get("data") is None

    b = _assert_success(admin_client.post("/api/workflow/tasks/1/complete", json={
        "taskId": "1", "comment": "完成", "approved": True,
    }), "complete")
    assert b.get("message") is None

    b = _assert_success(admin_client.post("/api/workflow/tasks/1/claim"), "claim")
    assert b.get("message") is None

    b = _assert_success(admin_client.post("/api/workflow/tasks/1/transfer", json={
        "taskId": "1", "targetUserId": "2",
    }), "transfer")
    assert b.get("message") is None

    b = _assert_success(admin_client.post("/api/workflow/tasks/1/delegate", params={"targetUserId": "2"}), "delegate")
    assert b.get("message") is None

    b = _assert_success(admin_client.get("/api/workflow/tasks/1/comments"), "comments")
    assert b.get("data") == []

    b = _assert_success(admin_client.post("/api/workflow/tasks/1/comments", params={"message": "测试评论"}), "add comment")
    assert b.get("message") is None

    b = _assert_success(admin_client.get("/api/workflow/monitor/1"), "monitor")
    assert b.get("data") is None
