"""promotion 模块功能测试。"""
from __future__ import annotations

import time

import pytest

from config.settings import ADMIN_CREDENTIALS

MODULE = "promotion"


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
def test_flash_sales_real_data(admin_client):
    resp = admin_client.post("/api/admin/flash-sales", json={
        "activityName": f"功能秒杀_{str(time.time_ns())[-6:]}", "merchantId": 1, "productId": 1,
        "flashPrice": 9.9, "originalPrice": 19.9, "totalQuantity": 10,
    })
    assert resp.status_code == 201
    created = _json(resp)["data"]
    sale_id = created["id"]

    resp = admin_client.get("/api/admin/flash-sales")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert any(x.get("id") == sale_id for x in body.get("data", {}).get("data", []))


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_flash_sales_active(admin_client):
    resp = admin_client.get("/api/admin/flash-sales/active")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert isinstance(body.get("data"), list)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_flash_sale_not_found(admin_client):
    resp = admin_client.get("/api/admin/flash-sales/999999")
    assert resp.status_code == 404
    body = _json(resp)
    assert body.get("code") == 404
    assert body.get("message") == "秒杀活动不存在"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_full_reduction_list(admin_client):
    resp = admin_client.get("/api/promotion/full-reduction")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert isinstance(body.get("data", {}).get("content"), list)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_full_reduction_not_found_returns_500(admin_client):
    resp = admin_client.get("/api/promotion/full-reduction/999999")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 500
    assert body.get("message") == "活动不存在"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_full_reduction_check_missing_params_returns_500(admin_client):
    resp = admin_client.post("/api/promotion/full-reduction/check")
    assert resp.status_code == 500
    body = _json(resp)
    assert "Required request parameter" in (body.get("message") or "")
