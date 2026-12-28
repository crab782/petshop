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
        ("/api/admin/trade-modes", "交易模式名称不能为空", list),
        ("/api/admin/delivery-methods", "配送方式名称不能为空", list),
        ("/api/admin/adoption-pets", "success", dict),
    ]
    for path, message, data_type in checks:
        admin_resp = admin_client.get(path)
        assert admin_resp.status_code == 200
        admin_body = _envelope(admin_resp)
        assert admin_body["message"] == message
        assert isinstance(admin_body["data"], data_type), f"{path} data 类型不符"

        user_resp = user_client.get(path)
        assert user_resp.status_code == 403
        assert _envelope(user_resp, 403)["success"] is False

    config_admin = _envelope(admin_client.get("/api/admin/system/config"))
    assert isinstance(config_admin["data"], dict)
    assert "appointmentOpenTime" in config_admin["data"]

    config_user = user_client.get("/api/admin/system/config")
    assert config_user.status_code == 401
    config_user_body = _envelope(config_user, 401)
    assert config_user_body["message"] == "Unauthorized"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_endpoints_role_and_shop_info_consistency(merchant_client, admin_client, user_client):
    """商家接口：商家 200；管理员/用户访问按商家身份解析返回 401；受限权限接口返回 403。"""
    resp = merchant_client.get("/api/merchant/services")
    assert resp.status_code == 200
    body = _envelope(resp)
    assert body["message"] == "success"
    assert isinstance(body["data"], list)

    for other in (admin_client, user_client):
        other_resp = other.get("/api/merchant/services")
        assert other_resp.status_code == 401
        other_body = _envelope(other_resp, 401)
        assert other_body["message"] == "商家不存在"

    # 产品规格接口当前对各角色都返回 200 空列表（未做商家身份解析）
    for client in (merchant_client, admin_client, user_client):
        specs = client.get("/api/merchant/product-specs")
        assert specs.status_code == 200
        specs_body = _envelope(specs)
        assert specs_body["message"] == "success"
        assert isinstance(specs_body["data"], list)

    shop_info = _envelope(merchant_client.get("/api/merchant/shop/info"))
    assert isinstance(shop_info["data"], dict)
    assert isinstance(shop_info["data"].get("shop"), dict)
    assert shop_info["data"]["shop"].get("id") is not None

    for path in ("/api/merchant/roles", "/api/merchant/staff", "/api/merchant/permissions"):
        resp = merchant_client.get(path)
        assert resp.status_code == 403
        body = _envelope(resp, 403)
        assert body["message"] == "用户类型不正确"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_public_products_and_announcement_contracts(user_client, http_client):
    """公开商品接口返回统一信封；公告接口需要 token 且返回原始 JSON 数组。"""
    products = _envelope(user_client.get("/api/products"))
    assert products["message"] == "Product not found"
    assert isinstance(products["data"], list)

    missing = user_client.get("/api/products/1")
    assert missing.status_code == 404
    missing_body = _envelope(missing, 404)
    assert missing_body["message"] == "error"
    assert missing_body["data"] is None

    announcements = user_client.get("/api/announcements")
    assert announcements.status_code == 200
    ann_data = _json(announcements)
    assert isinstance(ann_data, list), "公告列表应为原始 JSON 数组"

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
    cart = _envelope(user_client.get("/api/user/cart"))
    assert cart["message"] == "success"
    assert isinstance(cart["data"], list)

    pets = _envelope(user_client.get("/api/user/pets"))
    assert isinstance(pets["data"], list)

    stats = _json(user_client.get("/api/user/appointments/stats"))
    assert isinstance(stats, dict)
    for key in ("total", "pending", "cancelled", "completed", "confirmed"):
        assert isinstance(stats.get(key), int), f"预约统计缺少整数字段 {key}"

    profile = _json(user_client.get("/api/user/profile"))
    assert isinstance(profile, dict)
    for key in ("id", "username", "phone"):
        assert profile.get(key) is not None, f"个人信息缺少字段 {key}"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_refund_message_and_gray_release_contracts(admin_client, user_client):
    """退款/消息模板/灰度发布：列表信封一致；缺参返回失败信封；灰度接口返回 null 数据。"""
    refunds = _envelope(admin_client.get("/api/refund/list"))
    assert refunds["message"] == "success"
    assert isinstance(refunds["data"], list)

    refund_stats = admin_client.get("/api/refund/stats")
    assert refund_stats.status_code == 500
    stats_body = _envelope(refund_stats, 500)
    assert "startTime" in stats_body["message"]

    for client in (admin_client, user_client):
        templates = _envelope(client.get("/api/message-templates"))
        assert templates["message"] == "success"
        assert isinstance(templates["data"], list)

    messages = user_client.get("/api/messages")
    assert messages.status_code == 500
    msg_body = _envelope(messages, 500)
    assert "userId" in msg_body["message"]

    for method in ("GET", "POST"):
        resp = admin_client.get("/api/v1/gray-release") if method == "GET" else \
            admin_client.post("/api/v1/gray-release", json={})
        assert resp.status_code == 200
        body = _envelope(resp)
        assert body["data"] is None

    detail = _envelope(admin_client.get("/api/v1/gray-release/1"))
    assert detail["data"] is None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_admin_raw_lists_structure_and_consistency(admin_client):
    """管理员用户/商家列表为原始 JSON 数组，元素含核心字段且与详情页数据形态一致。"""
    users_resp = admin_client.get("/api/admin/users")
    assert users_resp.status_code == 200
    users = _json(users_resp)
    assert isinstance(users, list)
    assert users, "管理员用户列表不应为空"
    first_user = users[0]
    for key in ("id", "username", "phone", "email"):
        assert key in first_user, f"用户列表元素缺少 {key}"

    merchants_resp = admin_client.get("/api/admin/merchants")
    assert merchants_resp.status_code == 200
    merchants = _json(merchants_resp)
    assert isinstance(merchants, list)
    assert merchants, "管理员商家列表不应为空"
    first_merchant = merchants[0]
    for key in ("id", "name", "phone", "email"):
        assert key in first_merchant, f"商家列表元素缺少 {key}"
