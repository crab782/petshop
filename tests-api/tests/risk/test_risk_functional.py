"""risk 模块功能测试。"""
from __future__ import annotations

import pytest

from config.settings import ADMIN_CREDENTIALS

MODULE = "risk"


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
def test_audit_logs_empty(admin_client):
    resp = admin_client.get("/api/risk/audit-logs")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    data = body.get("data") or {}
    assert data.get("total") == 0


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_audit_logs_dashboard(admin_client):
    resp = admin_client.get("/api/risk/audit-logs/dashboard")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_risk_rules_empty(admin_client):
    resp = admin_client.get("/api/risk/rules")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    data = body.get("data") or {}
    assert data.get("total") == 0


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_risk_rules_enabled_empty(admin_client):
    resp = admin_client.get("/api/risk/rules/enabled")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert body.get("data") == []


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_risk_rule_not_found(admin_client):
    resp = admin_client.get("/api/risk/rules/999")
    assert resp.status_code in (200, 404)
    body = _json(resp)
    assert body.get("code") in (200, 404, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_risk_audit_log_not_found(admin_client):
    resp = admin_client.get("/api/risk/audit-logs/999")
    assert resp.status_code in (200, 404)
