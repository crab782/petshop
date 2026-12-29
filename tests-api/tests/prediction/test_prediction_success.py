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
    """3 个 POST 预测端点：合法请求返回 200 成功信封；当前 Service 为 stub，data 为 null。"""
    cases = [
        ("/api/v1/predictions/inventory", {"merchantId": 1, "productId": 1}),
        ("/api/v1/predictions/medical-resource", {"merchantId": 1, "resourceType": "doctor"}),
        ("/api/v1/predictions/supply-demand", {"petBreed": "dog", "region": "北京"}),
    ]
    for path, payload in cases:
        r = admin_client.post(path, json=payload)
        b = _json(r)
        assert r.status_code == 200, path
        assert b.get("code") == 200, path
        assert b.get("success") is True, path
        assert b.get("data") is None, path


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_prediction_query_endpoints_success(admin_client):
    """补货建议与库存预测列表：合法请求返回 200 成功信封和空列表（stub）。"""
    r = admin_client.get("/api/v1/predictions/replenishment-suggestions/1")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "success"
    assert b.get("data") == []

    r = admin_client.get("/api/v1/predictions/inventory-predictions/1", params={"days": 14})
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "success"
    assert b.get("data") == []


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_refresh_and_update_accuracy_success(admin_client):
    """刷新预测与更新准确率：合法请求返回 200 成功信封和对应消息。"""
    r = admin_client.post("/api/v1/predictions/refresh/1")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "预测数据刷新成功"
    assert b.get("success") is True

    r = admin_client.put(
        "/api/v1/predictions/prediction/1/accuracy",
        params={"predictionType": "inventory", "actualValue": 10},
    )
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "预测准确率更新成功"
    assert b.get("success") is True


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_prediction_detail_returns_not_found_for_stub(admin_client):
    """预测详情：合法参数下 Service 仍返回 null，控制器返回业务码 404（已知 stub 限制）。"""
    r = admin_client.get("/api/v1/predictions/prediction/1", params={"predictionType": "inventory"})
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 404
    assert b.get("message") == "预测数据不存在"
    assert b.get("success") is False
