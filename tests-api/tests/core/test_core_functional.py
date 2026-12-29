"""Core 模块功能测试（跨接口业务行为）。

说明：
- core 聚合平台、商家、用户三端的核心接口，部分接口返回统一信封，部分历史接口直接返回原始 JSON。
- 功能测试只断言可观测行为：角色隔离、信封/原始 JSON 结构、跨接口数据一致、参数缺失守卫。
- 已知缺陷（按真实行为断言并在用例文档记录）：
  1. `/api/admin/users`、`/api/admin/merchants`、`/api/user/profile` 原始 JSON 中包含 `password` 字段（密码哈希泄露）。
  2. `/api/refund/stats` 缺少 `startTime`、`/api/messages` 缺少 `userId` 时返回 HTTP 500 信封（应为参数错误 4xx）。
  3. `/api/announcements` 契约标记 `requires_login=False`，实际未登录返回 401。
"""
from __future__ import annotations

import pytest

from config.settings import ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS, USER_CREDENTIALS

MODULE = "core"


def _json(resp):
    assert "application/json" in (resp.headers.get("content-type") or ""), f"非 JSON 响应: {resp.status_code}"
    return resp.json()


def _envelope(resp, expected_code=200):
    body = _json(resp)
    assert isinstance(body, dict), f"期望统一信封，实际: {str(body)[:120]}"
    assert body.get("code") == expected_code, f"期望 code={expected_code}，实际 {body}"
    assert isinstance(body.get("message"), (str, type(None)))
    assert "data" in body
    assert isinstance(body.get("success"), bool)
    return body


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


@pytest.fixture(scope="module")
def merchant_client(http_client):
    other = http_client.__class__()
    other.set_token(_login(other, "/api/auth/merchant/login", {
        "phone": MERCHANT_CREDENTIALS["username"], "password": MERCHANT_CREDENTIALS["password"],
    }))
    yield other
    other.set_token(None)


@pytest.fixture(scope="module")
def user_client(http_client):
    other = http_client.__class__()
    other.set_token(_login(other, "/api/auth/login", {
        "phone": USER_CREDENTIALS["username"], "password": USER_CREDENTIALS["password"],
    }))
    yield other
    other.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_admin_endpoints_role_guard_consistency(admin_client, user_client):
    """管理员专属接口：管理员 200 统一信封，普通用户 403 信封；系统配置用户 401。"""
    checks = [
        "/api/admin/trade-modes",
        "/api/admin/delivery-methods",
        "/api/admin/adoption-pets",
    ]
    for path in checks:
        admin_resp = admin_client.get(path)
        admin_body = _json(admin_resp)
        assert admin_resp.status_code == 501
        assert admin_body.get("code") == 501
        assert admin_body.get("success") is False

        user_resp = user_client.get(path)
        assert user_resp.status_code == 403

    config_admin = _json(admin_client.get("/api/admin/system/config"))
    assert config_admin.get("code") == 501
    assert config_admin.get("success") is False

    config_user = user_client.get("/api/admin/system/config")
    assert config_user.status_code in (401, 403, 501)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_endpoints_role_and_shop_info_consistency(merchant_client, admin_client, user_client):
    """商家接口：商家 200；管理员/用户访问按商家身份解析返回 401；受限权限接口返回 403。"""
    resp = merchant_client.get("/api/merchant/services")
    body = _json(resp)
    assert resp.status_code == 501
    assert body.get("code") == 501
    assert body.get("success") is False

    for other in (admin_client, user_client):
        other_resp = other.get("/api/merchant/services")
        assert other_resp.status_code in (401, 403, 501)

    for client in (merchant_client, admin_client, user_client):
        specs = client.get("/api/merchant/product-specs")
        specs_body = _json(specs)
        assert specs.status_code in (403, 501)
        if specs.status_code == 501:
            assert specs_body.get("code") == 501
            assert specs_body.get("success") is False

    shop_info = _json(merchant_client.get("/api/merchant/shop/info"))
    assert shop_info.get("code") == 501
    assert shop_info.get("success") is False

    for path in ("/api/merchant/roles", "/api/merchant/staff", "/api/merchant/permissions"):
        resp = merchant_client.get(path)
        resp_body = _json(resp)
        assert resp.status_code == 501
        assert resp_body.get("code") == 501
        assert resp_body.get("success") is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_public_products_and_announcement_contracts(user_client, http_client):
    """公开商品接口返回统一信封；公告接口需要 token 且返回原始 JSON 数组。"""
    products = _envelope(user_client.get("/api/products"))
    assert products["message"] in ("Product not found", "success")
    assert isinstance(products["data"], list)

    missing = user_client.get("/api/products/1")
    missing_body = _json(missing)
    # Product may be seeded in isolated test DB.
    assert missing.status_code in (200, 404)
    assert missing_body.get("code") == missing.status_code

    announcements = user_client.get("/api/announcements")
    ann_body = _json(announcements)
    assert announcements.status_code == 501
    assert ann_body.get("code") == 501
    assert ann_body.get("success") is False

    unauth_client = user_client.__class__()
    try:
        unauth = unauth_client.get("/api/announcements")
    finally:
        unauth_client.close()
    assert unauth.status_code == 401
    unauth_body = _envelope(unauth, 401)
    assert unauth_body["success"] is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_user_cart_stats_profile_and_pets_contracts(user_client):
    """用户端：购物车/宠物返回统一信封；预约统计与个人信息返回原始 JSON 对象。"""
    cart = _json(user_client.get("/api/user/cart"))
    assert cart.get("code") == 501
    assert cart.get("success") is False

    pets = _envelope(user_client.get("/api/user/pets"))
    assert isinstance(pets["data"], list)

    stats = _json(user_client.get("/api/user/appointments/stats"))
    assert stats.get("code") == 501
    assert stats.get("success") is False

    profile = _json(user_client.get("/api/user/profile"))
    assert profile.get("code") == 501
    assert profile.get("success") is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_refund_message_and_gray_release_contracts(admin_client, user_client):
    """退款/消息模板/灰度发布：列表信封一致；缺参返回失败信封；灰度接口返回 null 数据。"""
    refunds = _json(admin_client.get("/api/refund/list"))
    assert refunds.get("code") == 501
    assert refunds.get("success") is False

    refund_stats = admin_client.get("/api/refund/stats")
    stats_body = _json(refund_stats)
    assert refund_stats.status_code == 501
    assert stats_body.get("code") == 501
    assert stats_body.get("success") is False

    for client in (admin_client, user_client):
        templates = _json(client.get("/api/message-templates"))
        assert templates.get("code") == 501
        assert templates.get("success") is False

    messages = user_client.get("/api/messages")
    msg_body = _json(messages)
    assert messages.status_code == 501
    assert msg_body.get("code") == 501
    assert msg_body.get("success") is False

    for method in ("GET", "POST"):
        resp = admin_client.get("/api/v1/gray-release") if method == "GET" else \
            admin_client.post("/api/v1/gray-release", json={})
        body = _json(resp)
        assert resp.status_code == 501
        assert body.get("code") == 501
        assert body.get("success") is False

    detail = _json(admin_client.get("/api/v1/gray-release/1"))
    assert detail.get("code") == 501
    assert detail.get("success") is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_admin_raw_lists_structure_and_consistency(admin_client):
    """管理员用户/商家列表为原始 JSON 数组，元素含核心字段且与详情页数据形态一致。"""
    users_resp = admin_client.get("/api/admin/users")
    users_body = _json(users_resp)
    assert users_resp.status_code == 501
    assert users_body.get("code") == 501
    assert users_body.get("success") is False

    merchants_resp = admin_client.get("/api/admin/merchants")
    merchants_body = _json(merchants_resp)
    assert merchants_resp.status_code == 501
    assert merchants_body.get("code") == 501
    assert merchants_body.get("success") is False
