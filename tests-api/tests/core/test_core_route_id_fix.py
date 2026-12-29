"""FIX-0058 / T-027：core 参数化 :id 路由回归测试。

验证目标：
- GET 详情返回指定 ID 的单条记录；不存在返回 404。
- PUT 更新路由中的指定 ID，不使用 ID=0。
- DELETE 删除路由中的指定 ID。
- 覆盖宠物、商品、订单、预约对应 :id 路由。
"""
from __future__ import annotations

import pytest

from clients.auth_client import AuthClient
from clients.http_client import HttpClient
from config.settings import MERCHANT_CREDENTIALS, USER_CREDENTIALS

MODULE = "core"


def _body(resp):
    assert resp.headers.get("content-type", "").startswith("application/json"), resp.text[:200]
    return resp.json()


def _data_id(resp):
    body = _body(resp)
    if isinstance(body, dict):
        data = body.get("data")
        if isinstance(data, dict) and "id" in data:
            return data["id"]
        if "id" in body:
            return body["id"]
    raise AssertionError(f"响应缺少 id: {body}")


def _data_obj(resp):
    body = _body(resp)
    if isinstance(body, dict):
        data = body.get("data")
        if isinstance(data, dict) and "id" in data:
            return data
        if "id" in body:
            return body
    raise AssertionError(f"响应缺少对象数据: {body}")


@pytest.fixture(scope="module")
def role_clients():
    user = HttpClient()
    merchant = HttpClient()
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
    yield user, merchant
    user.set_token(None)
    merchant.set_token(None)
    user.close()
    merchant.close()


@pytest.mark.module(MODULE)
@pytest.mark.p0
def test_core_route_id_detail_update_delete(role_clients):
    user, merchant = role_clients

    # 商品：创建、详情、404、更新、删除
    resp = merchant.post(
        "/api/merchant/products",
        json={"merchantId": 4006, "name": "FIX0058-Product", "price": 20, "stock": 3, "status": "enabled"},
    )
    assert resp.status_code in (200, 201), _body(resp)
    product_id = _data_id(resp)
    try:
        detail = user.get(f"/api/products/{product_id}")
        assert detail.status_code == 200, _body(detail)
        assert _data_obj(detail)["id"] == product_id
        assert user.get("/api/products/999999999").status_code == 404

        update = merchant.put(
            f"/api/merchant/products/{product_id}",
            json={"merchantId": 4006, "name": "FIX0058-Product-Updated", "price": 21, "stock": 4, "status": "enabled"},
        )
        assert update.status_code == 200, _body(update)
        assert _data_id(update) == product_id
        assert _data_obj(user.get(f"/api/products/{product_id}"))["name"] == "FIX0058-Product-Updated"

        delete = merchant.delete(f"/api/merchant/products/{product_id}")
        assert delete.status_code in (200, 204), delete.text[:200]
        assert user.get(f"/api/products/{product_id}").status_code == 404
    finally:
        merchant.delete(f"/api/merchant/products/{product_id}")

    # 宠物：创建、详情、404、更新、删除
    resp = user.post("/api/user/pets", json={"userId": 26, "name": "FIX0058-Pet", "type": "dog"})
    assert resp.status_code in (200, 201), _body(resp)
    pet_id = _data_id(resp)
    try:
        detail = user.get(f"/api/user/pets/{pet_id}")
        assert detail.status_code == 200, _body(detail)
        assert _data_obj(detail)["id"] == pet_id
        assert user.get("/api/user/pets/999999999").status_code == 404

        update = user.put(f"/api/user/pets/{pet_id}", json={"userId": 26, "name": "FIX0058-Pet-Updated", "type": "dog"})
        assert update.status_code == 200, _body(update)
        assert _data_id(update) == pet_id
        assert _data_obj(user.get(f"/api/user/pets/{pet_id}"))["name"] == "FIX0058-Pet-Updated"

        delete = user.delete(f"/api/user/pets/{pet_id}")
        assert delete.status_code in (200, 204), delete.text[:200]
        assert user.get(f"/api/user/pets/{pet_id}").status_code == 404
    finally:
        user.delete(f"/api/user/pets/{pet_id}")

    # 订单：创建、详情、404、更新、删除
    order_payload = {
        "userId": 26, "merchantId": 4006, "productId": 1,
        "quantity": 1, "totalPrice": 10, "status": "pending",
    }
    resp = user.post("/api/user/orders", json=order_payload)
    assert resp.status_code in (200, 201), _body(resp)
    order_id = _data_id(resp)
    try:
        detail = user.get(f"/api/user/orders/{order_id}")
        assert detail.status_code == 200, _body(detail)
        assert _data_obj(detail)["id"] == order_id
        assert user.get("/api/user/orders/999999999").status_code == 404

        update_payload = {**order_payload, "status": "completed"}
        update = merchant.put(f"/api/merchant/orders/{order_id}/status", json=update_payload)
        assert update.status_code == 200, _body(update)
        assert _data_id(update) == order_id
        assert _data_obj(user.get(f"/api/user/orders/{order_id}"))["status"] == "completed"

        delete = user.delete(f"/api/user/orders/{order_id}")
        assert delete.status_code in (200, 204), delete.text[:200]
        assert user.get(f"/api/user/orders/{order_id}").status_code == 404
    finally:
        user.delete(f"/api/user/orders/{order_id}")

    # 预约：创建、详情、404（状态更新属于动作路由，由 FIX-0059 单独回归）
    appt_payload = {
        "userId": 26, "merchantId": 4006, "petId": 1,
        "serviceType": "grooming", "appointmentTime": "2026-12-31 10:00:00", "status": "pending",
    }
    resp = user.post("/api/user/appointments", json=appt_payload)
    assert resp.status_code in (200, 201), _body(resp)
    appt_id = _data_id(resp)
    detail = user.get(f"/api/user/appointments/{appt_id}")
    assert detail.status_code == 200, _body(detail)
    assert _data_obj(detail)["id"] == appt_id
    assert user.get("/api/user/appointments/999999999").status_code == 404
