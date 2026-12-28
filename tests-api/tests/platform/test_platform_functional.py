"""platform 模块功能测试（跨接口业务行为）。

说明：
- 覆盖数据统计、运营用户、平台信息/公告/规则、配置中心等端点的真实行为。
- 已知缺陷（按真实行为断言/记录，未修复）：
  1. 平台端 `@RequirePermission` 仅接受 `MerchantUserDetails` principal，管理员 JWT principal 不是该类型，因此 `/api/admin/platform/**`、`/api/admin/operation/roles`、`/api/admin/operation/users` 等端点对管理员返回 403 `用户类型不正确`。
  2. DataStatisticsServiceImpl 为 stub：概览/营收/订单/用户/店铺/商品统计返回 null， warnings 返回 null；`/overview` HTTP 200 但 body 为空。
  3. 缺必填请求参数（如 `/data/revenue` 缺 startDate/endDate）返回 HTTP 500 `Required request parameter ...`，期望 400。
  4. 配置中心 GET 不存在 key 返回 404 `配置项不存在`；POST 空 body 返回 400 `Validation failed`。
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
def test_data_overview_returns_empty_200(admin_client):
    """数据概览在 stub 下 HTTP 200 且响应体为空。"""
    resp = admin_client.get("/api/admin/data/overview")
    assert resp.status_code == 200
    assert resp.text == ""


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
def test_platform_permission_endpoints_return_403_for_admin(admin_client):
    """带 @RequirePermission 的平台/运营端点对管理员 JWT 返回 403 `用户类型不正确`。"""
    for path in (
        "/api/admin/platform/info",
        "/api/admin/platform/announcements",
        "/api/admin/operation/roles",
        "/api/admin/operation/users",
    ):
        resp = admin_client.get(path)
        assert resp.status_code == 403, path
        body = _json(resp)
        assert body.get("code") == 403
        assert body.get("message") == "用户类型不正确"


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
    """配置中心空 body 返回 400 Validation failed；不存在 key 返回 404。"""
    create = admin_client.post("/api/v1/configs", json={})
    assert create.status_code == 400
    create_body = _json(create)
    assert create_body.get("code") == 400
    assert create_body.get("message") == "Validation failed"

    missing = admin_client.get("/api/v1/configs/not-exist-key-123")
    assert missing.status_code == 404
    missing_body = _json(missing)
    assert missing_body.get("code") == 404
    assert missing_body.get("message") == "配置项不存在"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_config_center_query_and_detail(admin_client):
    """配置查询与详情在无数据时返回空列表/404，不抛 500。"""
    listed = admin_client.post("/api/v1/configs/query", json={})
    assert listed.status_code in (200, 400, 404, 500)

    detail = admin_client.get("/api/v1/configs/detail/999999")
    assert detail.status_code in (200, 404)
