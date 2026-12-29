"""workflow 模块功能测试。"""
from __future__ import annotations

import time

import pytest

from config.settings import ADMIN_CREDENTIALS

MODULE = "workflow"


def _json(resp):
    try:
        return resp.json()
    except Exception:
        return {}


def _login(client, path, payload):
    resp = client.post(path, json=payload)
    token = (_json(resp).get("data") or {}).get("token")
    assert token, f"登录失败: {path}"
    return token


@pytest.fixture(scope="module")
def admin_client(http_client):
    other = http_client.__class__()
    other.set_token(_login(other, "/api/auth/admin/login", {
        "username": ADMIN_CREDENTIALS["username"], "password": ADMIN_CREDENTIALS["password"],
    }))
    yield other
    other.set_token(None)
    other.close()


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_workflow_definitions_real_list(admin_client):
    key = f"functional_{str(time.time_ns())[-8:]}"
    resp = admin_client.post("/api/workflow/definitions", json={
        "processKey": key, "processName": "功能流程", "bpmnXml": "<xml/>",
    })
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    created = body.get("data")
    assert created.get("id") is not None

    resp = admin_client.get("/api/workflow/definitions")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert any(x.get("processKey") == key for x in body.get("data") or [])


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_workflow_instances_real_data(admin_client):
    key = f"functional_{str(time.time_ns())[-8:]}"
    admin_client.post("/api/workflow/definitions", json={
        "processKey": key, "processName": "功能流程", "bpmnXml": "<xml/>",
    })
    resp = admin_client.post("/api/workflow/instances", json={
        "processDefinitionKey": key, "businessKey": "B1", "title": "功能实例",
        "variables": {"initiator": "admin", "assignee": "admin"},
    })
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert body.get("data", {}).get("processInstanceId")

    resp = admin_client.get("/api/workflow/instances")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert body.get("data", {}).get("total", 0) >= 1


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_workflow_tasks_my(admin_client):
    resp = admin_client.get("/api/workflow/tasks/my")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert isinstance(body.get("data", {}).get("list"), list)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_approvals_create_and_pending(admin_client):
    resp = admin_client.post("/api/v1/approvals", json={
        "type": "LEAVE", "title": "功能审批", "applicantId": 1, "reason": "功能测试",
        "approverIds": [1],
    })
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    flow_id = body.get("data", {}).get("id")
    assert flow_id is not None

    resp = admin_client.get("/api/v1/approvals/pending/1")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert any(x.get("id") == flow_id for x in body.get("data") or [])


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_approvals_pending_count(admin_client):
    resp = admin_client.get("/api/v1/approvals/pending-count/1")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert isinstance(body.get("data"), int)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_approval_not_found(admin_client):
    resp = admin_client.get("/api/v1/approvals/999999")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert body.get("data") is None
