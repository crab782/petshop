import pytest

MODULE = "prediction"


def _json(resp):
    try:
        return resp.json()
    except Exception:
        return {}


@pytest.fixture(scope="module")
def admin_client():
    from clients.http_client import HttpClient
    from clients.auth_client import AuthClient
    c = HttpClient()
    ac = AuthClient(c)
    _, token = ac.login_admin("admin", "123456")
    if not token:
        pytest.skip("无法获取管理员 token")
    c.set_token(token)
    yield c
    c.set_token(None)
    c.close()


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_prediction_post_endpoints_success(admin_client):
    """3 个 POST 预测端点：按真实数据计算并返回结构化预测结果。"""
    r = admin_client.post("/api/v1/predictions/inventory", json={"merchantId": 1, "productId": 1})
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200 and b.get("success") is True
    d = b.get("data")
    assert isinstance(d, dict)
    assert d.get("predictionType") == "INVENTORY_REPLENISHMENT"
    assert d.get("merchantId") == 1
    assert d.get("productId") == 1
    assert d.get("productName")
    assert d.get("predictedValue") is not None
    assert d.get("confidenceLevel") is not None
    assert d.get("recommendation")
    assert isinstance(d.get("trendData"), list) and len(d.get("trendData")) > 0
    assert isinstance(d.get("factorImpacts"), list) and len(d.get("factorImpacts")) >= 3

    r = admin_client.post("/api/v1/predictions/medical-resource", json={"merchantId": 1, "resourceType": "doctor"})
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200 and b.get("success") is True
    d = b.get("data")
    assert d.get("predictionType") == "MEDICAL_RESOURCE_DEMAND"
    assert d.get("merchantId") == 1
    assert d.get("resourceType") == "doctor"
    assert d.get("predictedValue") is not None
    assert d.get("recommendation")

    r = admin_client.post("/api/v1/predictions/supply-demand", json={"petBreed": "dog", "region": "北京"})
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200 and b.get("success") is True
    d = b.get("data")
    assert d.get("predictionType") == "SUPPLY_DEMAND_MATCH"
    assert d.get("petBreed") == "dog"
    assert d.get("region") == "北京"
    assert d.get("predictedValue") is not None
    assert d.get("recommendation")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_prediction_query_endpoints_success(admin_client):
    """补货建议与库存预测列表：返回真实商品计算结果。"""
    r = admin_client.get("/api/v1/predictions/replenishment-suggestions/1")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "success"
    data = b.get("data")
    assert isinstance(data, list) and len(data) > 0
    first = data[0]
    assert first.get("productId") is not None
    assert first.get("productName")
    assert first.get("currentStock") is not None
    assert first.get("predictedDemand") is not None
    assert first.get("replenishmentQuantity") is not None
    assert first.get("recommendation")
    # 按紧急度倒序
    scores = [x.get("urgencyScore") for x in data]
    assert scores == sorted(scores, reverse=True)

    r = admin_client.get("/api/v1/predictions/inventory-predictions/1", params={"days": 14})
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "success"
    data = b.get("data")
    assert isinstance(data, list) and len(data) > 0
    assert all(x.get("predictionType") == "INVENTORY_REPLENISHMENT" for x in data)
    assert any(x.get("productId") is not None for x in data)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_refresh_and_update_accuracy_success(admin_client):
    """刷新预测写入预测表，详情可查，更新准确率回写实际值。"""
    r = admin_client.post("/api/v1/predictions/refresh/1")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "预测数据刷新成功"
    assert b.get("success") is True

    r = admin_client.get("/api/v1/predictions/inventory-predictions/1", params={"days": 7})
    b = _json(r)
    data = b.get("data") or []
    assert len(data) > 0
    prediction_id = data[0].get("id")
    assert prediction_id is not None
    predicted = data[0].get("predictedValue")

    r = admin_client.get(
        f"/api/v1/predictions/prediction/{prediction_id}",
        params={"predictionType": "inventory"},
    )
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("data", {}).get("id") == prediction_id

    actual = (predicted or 0) + 1
    r = admin_client.put(
        f"/api/v1/predictions/prediction/{prediction_id}/accuracy",
        params={"predictionType": "inventory", "actualValue": actual},
    )
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "预测准确率更新成功"
    assert b.get("success") is True

    r = admin_client.get(
        f"/api/v1/predictions/prediction/{prediction_id}",
        params={"predictionType": "inventory"},
    )
    b = _json(r)
    assert b.get("code") == 200
    assert b.get("data", {}).get("accuracy") is not None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_prediction_detail_not_found(admin_client):
    """预测详情：不存在的 ID 返回业务码 404。"""
    r = admin_client.get("/api/v1/predictions/prediction/999999", params={"predictionType": "inventory"})
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 404
    assert b.get("message") == "预测数据不存在"
    assert b.get("success") is False
