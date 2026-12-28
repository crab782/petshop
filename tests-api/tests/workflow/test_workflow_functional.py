"""workflow 模块功能测试。"""
from __future__ import annotations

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
def test_workflow_definitions_empty(admin_client):
    resp = admin_client.get("/api/workflow/definitions")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert body.get("data") == []


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_workflow_instances_empty(admin_client):
    resp = admin_client.get("/api/workflow/instances")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_workflow_tasks_my(admin_client):
    resp = admin_client.get("/api/workflow/tasks/my")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_approvals_pending_empty(admin_client):
    resp = admin_client.get("/api/v1/approvals/pending/1")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert body.get("data") == []


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_approvals_pending_count(admin_client):
    resp = admin_client.get("/api/v1/approvals/pending-count/1")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_approval_not_found(admin_client):
    resp = admin_client.get("/api/v1/approvals/999")
    assert resp.status_code in (200, 404)
