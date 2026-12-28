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
def test_replenishment_suggestions_empty(admin_client):
    resp = admin_client.get("/api/v1/predictions/replenishment-suggestions/1")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert body.get("data") == []


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_inventory_predictions_empty(admin_client):
    resp = admin_client.get("/api/v1/predictions/inventory-predictions/1")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert body.get("data") == []


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_refresh_predictions_success(admin_client):
    resp = admin_client.post("/api/v1/predictions/refresh/1")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert body.get("message") == "预测数据刷新成功"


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
