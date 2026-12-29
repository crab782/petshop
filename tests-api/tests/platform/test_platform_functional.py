"""platform 模块功能测试（跨接口业务行为）。

说明：
- 覆盖数据统计、运营用户、平台信息/公告/规则、配置中心等端点的真实行为。
- 已知缺陷（按真实行为断言/记录，未修复）：
  1. 缺必填请求参数（如 `/data/revenue` 缺 startDate/endDate）返回 HTTP 500 `Required request parameter ...`，期望 400。
"""
from __future__ import annotations

import pytest

from config.settings import ADMIN_CREDENTIALS

MODULE = "platform"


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
def test_data_overview_returns_statistics(admin_client):
    """数据概览返回真实统计 DTO：用户、商家、订单、评价聚合值。"""
    resp = admin_client.get("/api/admin/data/overview")
    assert resp.status_code == 200
    body = _json(resp)
    assert isinstance(body, dict)
    assert body.get("totalUsers", 0) >= 1
    assert body.get("totalMerchants", 0) >= 1
    assert "totalOrders" in body and "totalReviews" in body


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_operation_users_me_returns_not_found_envelope(admin_client):
    """当前管理员在运营用户表中不存在，返回 200 业务信封 `用户不存在`。"""
    resp = admin_client.get("/api/admin/operation/users/me")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert body.get("message") == "用户不存在"
    assert body.get("data") is None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_platform_permission_endpoints_allow_admin(admin_client):
    """带 @RequirePermission 的平台/运营端点对管理员 JWT 放行并返回真实数据。"""
    for path in (
        "/api/admin/platform/info",
        "/api/admin/platform/announcements",
        "/api/admin/operation/roles",
        "/api/admin/operation/users",
    ):
        resp = admin_client.get(path)
        assert resp.status_code == 200, path
        body = _json(resp)
        assert body.get("code") == 200, path
        assert body.get("data") is not None, path


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_data_revenue_missing_params_returns_500(admin_client):
    """缺必填日期参数返回 HTTP 500（Spring 参数绑定失败，期望 400）。"""
    resp = admin_client.get("/api/admin/data/revenue")
    assert resp.status_code == 500
    body = _json(resp)
    assert body.get("code") == 500
    assert "Required request parameter" in (body.get("message") or "")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_config_center_validation_and_not_found(admin_client):
    """配置中心空 body 返回 400 参数验证失败；不存在 key 返回 404。"""
    create = admin_client.post("/api/v1/configs", json={})
    assert create.status_code == 400
    create_body = _json(create)
    assert create_body.get("code") == 400
    assert create_body.get("message") == "参数验证失败"

    missing = admin_client.get("/api/v1/configs/not-exist-key-123")
    assert missing.status_code == 404
    missing_body = _json(missing)
    assert missing_body.get("code") == 404
    assert missing_body.get("message") == "配置项不存在"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_config_center_query_and_detail(admin_client):
    """配置分页查询返回 Page 结构；不存在的详情返回 404 统一信封。"""
    listed = admin_client.post("/api/v1/configs/query", json={})
    assert listed.status_code == 200
    body = _json(listed)
    assert body.get("code") == 200
    assert isinstance((body.get("data") or {}).get("records"), list)

    detail = admin_client.get("/api/v1/configs/detail/999999")
    assert detail.status_code == 404
    detail_body = _json(detail)
    assert detail_body.get("code") == 404
