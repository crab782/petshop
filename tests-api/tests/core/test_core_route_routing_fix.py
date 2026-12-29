"""FIX-0059 / T-028：core 46 条错配路由归位回归测试。

验证目标：
- 46 条原被路径子串错分的路由都进入各自独立的业务 handler，返回明确 501。
- 领养宠物不再写入 pets 表，订单/预约动作接口不再新建订单/预约。
"""
from __future__ import annotations

import pytest

from clients.auth_client import AuthClient
from clients.http_client import HttpClient
from config.settings import ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS, USER_CREDENTIALS

MODULE = "core"


def _body(resp):
    assert resp.headers.get("content-type", "").startswith("application/json"), resp.text[:200]
    return resp.json()


def _count(client, path, params):
    resp = client.get(path, params=params)
    assert resp.status_code == 200, _body(resp)
    data = _body(resp).get("data")
    if isinstance(data, list):
        return len(data)
    if isinstance(data, dict):
        for key in ("list", "records", "items", "content"):
            if isinstance(data.get(key), list):
                return len(data[key])
    raise AssertionError(f"无法解析列表长度: {_body(resp)}")


@pytest.fixture(scope="module")
def role_clients():
    user, merchant, admin = HttpClient(), HttpClient(), HttpClient()
    _, user_token = AuthClient(user).login_user(
        USER_CREDENTIALS["username"], USER_CREDENTIALS["password"]
    )
    assert user_token, "无法获取用户 token"
    user.set_token(user_token)
    _, merchant_token = AuthClient(merchant).login_merchant(
        MERCHANT_CREDENTIALS["username"], MERCHANT_CREDENTIALS["password"]
    )
    assert merchant_token, "无法获取商家 token"
    merchant.set_token(merchant_token)
    _, admin_token = AuthClient(admin).login_admin(
        ADMIN_CREDENTIALS["username"], ADMIN_CREDENTIALS["password"]
    )
    assert admin_token, "无法获取管理员 token"
    admin.set_token(admin_token)
    yield user, merchant, admin
    for client in (user, merchant, admin):
        client.set_token(None)
        client.close()


ROUTES = [
    # 领养宠物 8
    ("admin", "GET", "/api/admin/adoption-pets", "领养宠物接口尚未迁移"),
    ("admin", "GET", "/api/admin/adoption-pets/1", "领养宠物接口尚未迁移"),
    ("admin", "POST", "/api/admin/adoption-pets", "领养宠物接口尚未迁移"),
    ("admin", "PUT", "/api/admin/adoption-pets/1", "领养宠物接口尚未迁移"),
    ("admin", "DELETE", "/api/admin/adoption-pets/1", "领养宠物接口尚未迁移"),
    ("admin", "PUT", "/api/admin/adoption-pets/1/status", "领养宠物接口尚未迁移"),
    ("user", "GET", "/api/adoptions/pets", "领养宠物接口尚未迁移"),
    ("user", "GET", "/api/adoptions/pets/1", "领养宠物接口尚未迁移"),
    # 商品业务规则 9
    ("user", "GET", "/api/products/business/expiry/near", "商品业务规则接口尚未迁移"),
    ("user", "GET", "/api/products/business/expiry/check/1", "商品业务规则接口尚未迁移"),
    ("user", "GET", "/api/products/business/expiry/expiring-soon", "商品业务规则接口尚未迁移"),
    ("user", "POST", "/api/products/business/expiry/update-status", "商品业务规则接口尚未迁移"),
    ("user", "GET", "/api/products/business/limit/check", "商品业务规则接口尚未迁移"),
    ("user", "GET", "/api/products/business/limit/region/check", "商品业务规则接口尚未迁移"),
    ("user", "GET", "/api/products/business/size/available", "商品业务规则接口尚未迁移"),
    ("user", "GET", "/api/products/business/size/stock", "商品业务规则接口尚未迁移"),
    ("user", "POST", "/api/products/business/size/validate", "商品业务规则接口尚未迁移"),
    # 商品收藏/搜索/评价/统计 6
    ("user", "POST", "/api/user/favorites/products", "商品收藏/搜索/评价/统计接口尚未迁移"),
    ("user", "DELETE", "/api/user/favorites/products/1", "商品收藏/搜索/评价/统计接口尚未迁移"),
    ("user", "GET", "/api/user/favorites/products/1/check", "商品收藏/搜索/评价/统计接口尚未迁移"),
    ("user", "GET", "/api/products/search", "商品收藏/搜索/评价/统计接口尚未迁移"),
    ("user", "GET", "/api/products/1/reviews", "商品收藏/搜索/评价/统计接口尚未迁移"),
    ("merchant", "GET", "/api/merchant/statistics/products", "商品收藏/搜索/评价/统计接口尚未迁移"),
    # 治疗订单 5
    ("merchant", "GET", "/api/merchant/treatment-orders", "治疗订单接口尚未迁移"),
    ("merchant", "POST", "/api/merchant/treatment-orders", "治疗订单接口尚未迁移"),
    ("merchant", "PUT", "/api/merchant/treatment-orders/1/status", "治疗订单接口尚未迁移"),
    ("merchant", "GET", "/api/merchant/treatment-orders/by-record/1", "治疗订单接口尚未迁移"),
    ("merchant", "GET", "/api/merchant/treatment-orders/estimate", "治疗订单接口尚未迁移"),
    # 分销订单 2
    ("admin", "GET", "/api/admin/distribution/1/orders", "分销订单接口尚未迁移"),
    ("admin", "GET", "/api/admin/distribution/1/orders/history", "分销订单接口尚未迁移"),
    # 订单统计 1
    ("merchant", "GET", "/api/merchant/statistics/orders", "订单统计接口尚未迁移"),
    # 用户订单动作 8
    ("user", "POST", "/api/user/orders/preview", "订单状态操作接口尚未迁移"),
    ("user", "POST", "/api/user/orders/1/pay", "订单状态操作接口尚未迁移"),
    ("user", "GET", "/api/user/orders/1/pay/status", "订单状态操作接口尚未迁移"),
    ("user", "PUT", "/api/user/orders/1/cancel", "订单状态操作接口尚未迁移"),
    ("user", "POST", "/api/user/orders/1/refund", "订单状态操作接口尚未迁移"),
    ("user", "PUT", "/api/user/orders/1/confirm", "订单状态操作接口尚未迁移"),
    ("user", "PUT", "/api/user/orders/batch-cancel", "订单状态操作接口尚未迁移"),
    ("user", "DELETE", "/api/user/orders/batch-delete", "订单状态操作接口尚未迁移"),
    # 预约动作 7
    ("merchant", "PUT", "/api/merchant/appointments/1/status", "预约状态操作接口尚未迁移"),
    ("merchant", "GET", "/api/merchant/appointments/recent", "预约状态操作接口尚未迁移"),
    ("user", "POST", "/api/user/appointments/1/pay", "预约状态操作接口尚未迁移"),
    ("user", "POST", "/api/user/appointments/1/cancel", "预约状态操作接口尚未迁移"),
    ("user", "POST", "/api/user/appointments/1/check-in", "预约状态操作接口尚未迁移"),
    ("user", "GET", "/api/user/appointments/1/queue-status", "预约状态操作接口尚未迁移"),
    ("user", "GET", "/api/user/appointments/stats", "预约状态操作接口尚未迁移"),
]


@pytest.mark.module(MODULE)
@pytest.mark.p0
def test_core_misrouted_routes_dedicated_handlers(role_clients):
    user, merchant, admin = role_clients
    clients = {"user": user, "merchant": merchant, "admin": admin}
    assert len(ROUTES) == 46

    params = {"userId": 26}
    before = {
        "pets": _count(user, "/api/user/pets", params),
        "orders": _count(user, "/api/user/orders", params),
        "appointments": _count(user, "/api/user/appointments", params),
    }

    for role, method, path, phrase in ROUTES:
        client = clients[role]
        payload = {"status": "paid"}
        if method == "GET":
            resp = client.get(path, params=payload)
        elif method == "POST":
            resp = client.post(path, json=payload)
        elif method == "PUT":
            resp = client.put(path, json=payload)
        else:
            resp = client.delete(path, json=payload)
        assert resp.status_code == 501, f"{method} {path}: {resp.status_code} {resp.text[:200]}"
        body = _body(resp)
        assert body.get("code") == 501, f"{method} {path}: {body}"
        assert body.get("success") is False, f"{method} {path}: {body}"
        assert phrase in (body.get("message") or ""), f"{method} {path}: {body}"

    after = {
        "pets": _count(user, "/api/user/pets", params),
        "orders": _count(user, "/api/user/orders", params),
        "appointments": _count(user, "/api/user/appointments", params),
    }
    assert after == before, f"错配路由不应写入 pets/orders/appointments: {before} -> {after}"
