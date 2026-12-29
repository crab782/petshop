import time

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


def _assert_success(resp, path, status=200):
    b = _json(resp)
    assert resp.status_code == status, f"{path}: {resp.text[:300]}"
    assert b.get("code") == 200, path
    assert b.get("success") is True, path
    return b


def _deploy_definition(client, key_prefix="leave"):
    key = f"{key_prefix}_{str(time.time_ns())[-8:]}"
    body = _assert_success(client.post("/api/workflow/definitions", json={
        "processKey": key, "processName": "请假流程", "category": "HR",
        "bpmnXml": "<definitions><process id='leave'/></definitions>",
    }), "deploy")
    return body["data"]


def _start_instance(client, key):
    body = _assert_success(client.post("/api/workflow/instances", json={
        "processDefinitionKey": key, "businessKey": f"B{str(time.time_ns())[-8:]}",
        "businessType": "LEAVE", "title": "测试实例",
        "variables": {"initiator": "admin", "assignee": "admin"},
    }), "start instance")
    return body["data"]


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_workflow_definitions_real_crud(admin_client):
    """流程定义：部署、详情、列表、挂起/激活、导出、删除均落库生效。"""
    data = _deploy_definition(admin_client)
    def_id = data["id"]
    key = data["processKey"]
    assert data["version"] == 1
    assert data["suspended"] is False
    assert data["deploymentId"]

    b = _assert_success(admin_client.get(f"/api/workflow/definitions/{def_id}"), "detail")
    assert b["data"]["processKey"] == key
    assert b["data"]["bpmnXml"].startswith("<definitions")

    b = _assert_success(admin_client.get("/api/workflow/definitions", params={"category": "HR"}), "list category")
    assert any(x["id"] == def_id for x in b["data"])

    _assert_success(admin_client.post(f"/api/workflow/definitions/{def_id}/suspend"), "suspend")
    b = _assert_success(admin_client.get(f"/api/workflow/definitions/{def_id}"), "detail suspended")
    assert b["data"]["suspended"] is True

    _assert_success(admin_client.post(f"/api/workflow/definitions/{def_id}/activate"), "activate")
    b = _assert_success(admin_client.get(f"/api/workflow/definitions/{def_id}"), "detail active")
    assert b["data"]["suspended"] is False

    r = admin_client.get(f"/api/workflow/definitions/{def_id}/export")
    assert r.status_code == 200
    assert "<definitions>" in r.text

    _assert_success(admin_client.delete(f"/api/workflow/definitions/{def_id}"), "delete")
    b = _assert_success(admin_client.get("/api/workflow/definitions"), "list after delete")
    assert all(x["id"] != def_id for x in b["data"])


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_workflow_instances_real_lifecycle(admin_client):
    """流程实例：启动生成首个任务，详情/列表可查，可挂起/激活/终止，流程图返回 PNG。"""
    definition = _deploy_definition(admin_client, "leave")
    instance = _start_instance(admin_client, definition["processKey"])
    inst_id = instance["processInstanceId"]
    assert instance["status"] == "RUNNING"
    assert instance["processName"] == "请假流程"

    b = _assert_success(admin_client.get(f"/api/workflow/instances/{inst_id}"), "instance detail")
    assert b["data"]["processInstanceId"] == inst_id

    b = _assert_success(admin_client.get("/api/workflow/instances", params={"status": "RUNNING"}),
                        "instance list")
    assert b["data"]["total"] >= 1
    assert any(x["processInstanceId"] == inst_id for x in b["data"]["list"])

    _assert_success(admin_client.post(f"/api/workflow/instances/{inst_id}/suspend"), "suspend instance")
    b = _assert_success(admin_client.get(f"/api/workflow/instances/{inst_id}"), "detail suspended")
    assert b["data"]["status"] == "SUSPENDED"

    _assert_success(admin_client.post(f"/api/workflow/instances/{inst_id}/activate"), "activate instance")
    b = _assert_success(admin_client.get(f"/api/workflow/instances/{inst_id}"), "detail active")
    assert b["data"]["status"] == "RUNNING"

    r = admin_client.get(f"/api/workflow/instances/{inst_id}/diagram")
    assert r.status_code == 200
    assert r.headers.get("content-type", "").startswith("image/png")
    assert r.content.startswith(b"\x89PNG")

    _assert_success(admin_client.post(f"/api/workflow/instances/{inst_id}/terminate", params={"reason": "test"}),
                    "terminate")
    b = _assert_success(admin_client.get(f"/api/workflow/instances/{inst_id}"), "detail terminated")
    assert b["data"]["status"] == "TERMINATED"
    assert b["data"]["endReason"] == "test"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_workflow_tasks_and_monitor_real_flow(admin_client):
    """任务：我的任务、详情、认领、转办、委托、评论、完成，以及流程监控统计。"""
    definition = _deploy_definition(admin_client, "leave")
    instance = _start_instance(admin_client, definition["processKey"])
    inst_id = instance["processInstanceId"]

    b = _assert_success(admin_client.get("/api/workflow/tasks/my", params={"status": "PENDING"}), "my tasks")
    task = next(x for x in b["data"]["list"] if x["processInstanceId"] == inst_id)
    task_id = task["taskId"]
    assert task["assignee"] == "admin"

    b = _assert_success(admin_client.get(f"/api/workflow/tasks/{task_id}"), "task detail")
    assert b["data"]["taskId"] == task_id
    assert b["data"]["processName"] == "请假流程"

    _assert_success(admin_client.post(f"/api/workflow/tasks/{task_id}/claim"), "claim")
    b = _assert_success(admin_client.get(f"/api/workflow/tasks/{task_id}"), "task claimed")
    assert b["data"]["status"] == "CLAIMED"
    assert b["data"]["claimTime"] is not None

    _assert_success(admin_client.post(f"/api/workflow/tasks/{task_id}/delegate",
                                      params={"targetUserId": "approver2"}), "delegate")
    b = _assert_success(admin_client.get(f"/api/workflow/tasks/{task_id}"), "task delegated")
    assert b["data"]["assignee"] == "approver2"

    _assert_success(admin_client.post(f"/api/workflow/tasks/{task_id}/transfer", json={
        "taskId": task_id, "targetUserId": "admin", "reason": "转回管理员",
    }), "transfer")
    b = _assert_success(admin_client.get(f"/api/workflow/tasks/{task_id}"), "task transferred")
    assert b["data"]["assignee"] == "admin"

    _assert_success(admin_client.post(f"/api/workflow/tasks/{task_id}/comments",
                                      params={"message": "处理中"}), "add comment")
    b = _assert_success(admin_client.get(f"/api/workflow/tasks/{task_id}/comments"), "comments")
    assert any(c["message"] == "处理中" and c["userId"] == "admin" for c in b["data"])

    _assert_success(admin_client.post(f"/api/workflow/tasks/{task_id}/complete", json={
        "taskId": task_id, "comment": "完成", "approved": True,
    }), "complete")
    b = _assert_success(admin_client.get(f"/api/workflow/tasks/{task_id}"), "task completed")
    assert b["data"]["status"] == "COMPLETED"
    assert b["data"]["endTime"] is not None

    b = _assert_success(admin_client.get(f"/api/workflow/instances/{inst_id}"), "instance completed")
    assert b["data"]["status"] == "COMPLETED"

    b = _assert_success(admin_client.get(f"/api/workflow/monitor/{inst_id}"), "monitor")
    monitor = b["data"]
    assert monitor["processInstanceId"] == inst_id
    assert monitor["status"] == "COMPLETED"
    assert monitor["statistics"]["totalTasks"] == 1
    assert monitor["statistics"]["completedTasks"] == 1
    assert monitor["statistics"]["pendingTasks"] == 0


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_approvals_real_flow(admin_client):
    """/api/v1/approvals 9 个端点：创建、待办、详情、通过/拒绝、历史、撤回、计数。"""
    b = _assert_success(admin_client.post("/api/v1/approvals", json={
        "type": "LEAVE", "title": "测试审批", "applicantId": 1, "reason": "测试原因",
        "approverIds": [1], "approverNames": ["管理员"],
    }), "create")
    assert b["message"] == "审批流程创建成功"
    flow = b["data"]
    assert flow["id"] is not None
    assert flow["status"] == "PENDING"
    assert flow["currentApproverId"] == 1
    flow_id = flow["id"]

    b = _assert_success(admin_client.get("/api/v1/approvals/pending/1"), "pending")
    assert any(x["id"] == flow_id for x in b["data"])

    b = _assert_success(admin_client.get("/api/v1/approvals/pending-count/1"), "pending count")
    assert b["data"] >= 1

    b = _assert_success(admin_client.get(f"/api/v1/approvals/{flow_id}"), "detail")
    assert b["data"]["id"] == flow_id

    b = _assert_success(admin_client.get(f"/api/v1/approvals/{flow_id}/history"), "history")
    assert b["data"][0]["action"] == "submit"

    b = _assert_success(admin_client.get("/api/v1/approvals/my-applications/1"), "my applications")
    assert any(x["id"] == flow_id for x in b["data"])

    b = _assert_success(admin_client.post(f"/api/v1/approvals/{flow_id}/approve", json={
        "operatorId": 1, "operatorName": "管理员", "comment": "同意",
    }), "approve")
    assert b["message"] == "审批通过"
    assert b["data"]["status"] == "APPROVED"
    assert b["data"]["finishedAt"] is not None

    b = _assert_success(admin_client.get(f"/api/v1/approvals/{flow_id}/history"), "history after approve")
    assert [x["action"] for x in b["data"]] == ["submit", "approve"]

    # 创建第二单：拒绝
    b = _assert_success(admin_client.post("/api/v1/approvals", json={
        "type": "REIMBURSE", "title": "报销审批", "applicantId": 2, "reason": "差旅报销",
        "approverIds": [1],
    }), "create reject")
    reject_id = b["data"]["id"]
    b = _assert_success(admin_client.post(f"/api/v1/approvals/{reject_id}/reject", json={
        "operatorId": 1, "comment": "材料不全",
    }), "reject")
    assert b["data"]["status"] == "REJECTED"

    # 创建第三单：撤回
    b = _assert_success(admin_client.post("/api/v1/approvals", json={
        "type": "PURCHASE", "title": "采购审批", "applicantId": 2, "reason": "采购",
        "approverIds": [1],
    }), "create withdraw")
    withdraw_id = b["data"]["id"]
    b = _assert_success(admin_client.post(f"/api/v1/approvals/{withdraw_id}/withdraw", params={"userId": 2}),
                        "withdraw")
    assert b["data"]["status"] == "WITHDRAWN"
    b = _assert_success(admin_client.get(f"/api/v1/approvals/{withdraw_id}"), "withdrawn detail")
    assert b["data"]["status"] == "WITHDRAWN"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_approval_known_error_paths(admin_client):
    """审批 404/非法状态：不存在返回业务错误，重复审批被拒绝。"""
    r = admin_client.get("/api/v1/approvals/999999")
    b = _json(r)
    assert b.get("code") == 200
    assert b.get("data") is None

    b = _assert_success(admin_client.post("/api/v1/approvals", json={
        "type": "LEAVE", "title": "状态测试", "applicantId": 1, "reason": "测试",
        "approverIds": [1],
    }), "create state")
    flow_id = b["data"]["id"]
    _assert_success(admin_client.post(f"/api/v1/approvals/{flow_id}/approve", json={"operatorId": 1, "comment": "同意"}), "approve")
    r = admin_client.post(f"/api/v1/approvals/{flow_id}/approve", json={"operatorId": 1, "comment": "再次同意"})
    b = _json(r)
    assert r.status_code == 400
    assert "当前审批状态不可操作" in (b.get("message") or "")
