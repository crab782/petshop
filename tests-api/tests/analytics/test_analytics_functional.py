"""analytics 模块功能测试。"""
from __future__ import annotations

import pytest

from config.settings import ADMIN_CREDENTIALS

MODULE = "analytics"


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
def test_funnels_list_empty(admin_client):
    resp = admin_client.get("/api/tracking/funnels")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert body.get("data") == []


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_dashboard_stats(admin_client):
    resp = admin_client.get("/api/tracking/dashboard/stats")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_event_count(admin_client):
    resp = admin_client.get("/api/tracking/events/count/click")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_dashboard_trends(admin_client):
    resp = admin_client.get("/api/tracking/dashboard/trends")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_events_stats(admin_client):
    resp = admin_client.get("/api/tracking/events/stats")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_events_list(admin_client):
    resp = admin_client.get("/api/tracking/events")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
