"""pms 模块功能测试（跨接口业务行为）。

说明：
- pms 端点混用商家 JWT 与 `@RequirePermission`（principal 必须为 MerchantUserDetails）。
- 部分商家端点（analysis/appointments）可直接访问；部分（service-items/service-records/technicians 等）对商家 JWT 返回 403 `用户类型不正确`。
- 平台端 `/api/admin/pms/**` 对管理员 JWT 返回 403 `权限不足，无法访问该资源`。
- 公开 `/api/services` 无需登录返回 200。
"""
from __future__ import annotations

import pytest

from config.settings import ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS

MODULE = "pms"


def _json(resp):
    try:
        return resp.json()
    except Exception:
        return {}


def _login(client, path, payload):
    resp = client.post(path, json=payload)
    token = (_json(resp).get("data") or {}).get("token")
    assert token, f"登录失败: {path} {resp.text[:120]}"
    return token


@pytest.fixture(scope="module")
def merchant_client(http_client):
    other = http_client.__class__()
    other.set_token(_login(other, "/api/auth/merchant/login", {
        "username": MERCHANT_CREDENTIALS["username"], "password": MERCHANT_CREDENTIALS["password"],
    }))
    yield other
    other.set_token(None)
    other.close()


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
def test_merchant_analysis_overview(merchant_client):
    resp = merchant_client.get("/api/merchant/pms/analysis/overview")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert body.get("message") == "success"
    data = body.get("data") or {}
    assert "totalServices" in data


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_analysis_comprehensive(merchant_client):
    resp = merchant_client.get("/api/merchant/pms/analysis/comprehensive")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert "overview" in (body.get("data") or {})


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_appointments_empty_lists(merchant_client):
    for path in ("/api/merchant/pms/appointments", "/api/merchant/pms/appointments/queue", "/api/merchant/pms/appointments/calendar"):
        resp = merchant_client.get(path)
        assert resp.status_code == 200, path
        body = _json(resp)
        assert body.get("code") == 200


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_permission_endpoints_return_403(merchant_client):
    for path in ("/api/merchant/pms/service-items", "/api/merchant/pms/service-records", "/api/merchant/pms/technicians"):
        resp = merchant_client.get(path)
        assert resp.status_code == 403, path
        body = _json(resp)
        assert body.get("code") == 403
        assert body.get("message") == "用户类型不正确"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_admin_pms_endpoints_forbidden_for_admin_token(admin_client):
    for path in ("/api/admin/pms/dashboard/stats", "/api/admin/pms/projects", "/api/admin/pms/quality/reviews"):
        resp = admin_client.get(path)
        assert resp.status_code == 403, path
        body = _json(resp)
        assert body.get("code") == 403


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_public_services_list(http_client):
    resp = http_client.get("/api/services")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    data = body.get("data")
    assert isinstance(data, dict) and "data" in data
