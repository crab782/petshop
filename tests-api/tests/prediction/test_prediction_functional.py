"""prediction 模块功能测试。"""
from __future__ import annotations

import pytest

from config.settings import ADMIN_CREDENTIALS

MODULE = "prediction"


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
def test_replenishment_suggestions_real_data(admin_client):
    resp = admin_client.get("/api/v1/predictions/replenishment-suggestions/1")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    data = body.get("data")
    assert isinstance(data, list) and len(data) > 0
    for item in data:
        assert item.get("merchantId") == 1
        assert item.get("productId") is not None
        assert item.get("productName")
        assert item.get("currentStock") >= 0
        assert item.get("predictedDemand") >= 0
        assert item.get("replenishmentQuantity") >= 0
        assert item.get("priority") in (1, 2, 3)
        assert item.get("recommendation")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_inventory_predictions_real_data(admin_client):
    resp = admin_client.get("/api/v1/predictions/inventory-predictions/1", params={"days": 14})
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    data = body.get("data")
    assert isinstance(data, list) and len(data) > 0
    for item in data:
        assert item.get("predictionType") == "INVENTORY_REPLENISHMENT"
        assert item.get("merchantId") == 1
        assert item.get("predictedValue") is not None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_refresh_predictions_success(admin_client):
    resp = admin_client.post("/api/v1/predictions/refresh/1")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert body.get("message") == "预测数据刷新成功"
    # 刷新后预测表可查到商家 1 的预测记录
    resp = admin_client.get("/api/v1/predictions/replenishment-suggestions/1")
    data = _json(resp).get("data")
    assert isinstance(data, list) and len(data) > 0
    assert data[0].get("id") is not None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_inventory_prediction_missing_body(admin_client):
    resp = admin_client.post("/api/v1/predictions/inventory", json={})
    assert resp.status_code == 400


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_prediction_detail_missing_type_returns_500(admin_client):
    resp = admin_client.get("/api/v1/predictions/prediction/1")
    assert resp.status_code == 500
    body = _json(resp)
    assert "Required request parameter" in (body.get("message") or "")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_update_accuracy_missing_params_returns_500(admin_client):
    resp = admin_client.put("/api/v1/predictions/prediction/1/accuracy")
    assert resp.status_code in (400, 500)
