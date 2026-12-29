import pytest

MODULE = "promotion"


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


def _assert_success(resp, path, status=200):
    b = _json(resp)
    assert resp.status_code == status, path
    assert b.get("code") == 200, path
    assert b.get("success") is True, path
    return b


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_flash_sales_endpoints_success(admin_client):
    """/api/admin/flash-sales 14 个端点：合法请求返回成功信封；Service 为 stub，写操作 data 为 null。"""
    b = _assert_success(admin_client.get("/api/admin/flash-sales"), "list")
    assert isinstance(b.get("data"), dict)
    assert b["data"].get("data") == []

    b = _assert_success(admin_client.get("/api/admin/flash-sales/search", params={
        "merchantId": 1, "keyword": "秒杀", "status": "ACTIVE",
    }), "search")
    assert b["data"].get("data") == []

    # 详情：Service 为 stub，返回 404（已知限制）
    r = admin_client.get("/api/admin/flash-sales/1")
    b = _json(r)
    assert r.status_code == 404
    assert b.get("code") == 404
    assert b.get("message") == "秒杀活动不存在"

    b = _assert_success(admin_client.post("/api/admin/flash-sales", json={
        "activityName": "秒杀活动", "merchantId": 1, "productId": 1,
        "flashPrice": 9.9, "originalPrice": 19.9, "totalQuantity": 10,
        "startTime": "2026-12-29T00:00:00", "endTime": "2026-12-31T00:00:00",
        "status": "PENDING",
    }), "create", status=201)
    assert b.get("message") == "创建成功"
    assert b.get("data") is None

    b = _assert_success(admin_client.put("/api/admin/flash-sales/1", json={
        "activityName": "秒杀活动2", "merchantId": 1, "productId": 1,
        "flashPrice": 8.9, "originalPrice": 19.9, "totalQuantity": 10,
    }), "update")
    assert b.get("message") == "更新成功"

    b = _assert_success(admin_client.delete("/api/admin/flash-sales/1"), "delete")
    assert b.get("message") == "删除成功"

    b = _assert_success(admin_client.delete("/api/admin/flash-sales/batch", json=[1, 2]), "batch delete")
    assert b.get("message") == "批量删除成功"

    b = _assert_success(admin_client.put("/api/admin/flash-sales/1/start"), "start")
    assert b.get("message") == "活动已启动"

    b = _assert_success(admin_client.put("/api/admin/flash-sales/1/end"), "end")
    assert b.get("message") == "活动已结束"

    b = _assert_success(admin_client.get("/api/admin/flash-sales/active"), "active")
    assert b.get("data") == []

    b = _assert_success(admin_client.post("/api/admin/flash-sales/1/order", params={
        "userId": 1, "quantity": 1,
    }), "order", status=201)
    assert b.get("message") == "秒杀下单成功"

    b = _assert_success(admin_client.get("/api/admin/flash-sales/1/orders"), "orders")
    assert b.get("data") == []

    b = _assert_success(admin_client.get("/api/admin/flash-sales/1/stats"), "stats")
    assert isinstance(b.get("data"), dict)

    b = _assert_success(admin_client.get("/api/admin/flash-sales/user/1/history"), "history")
    assert isinstance(b.get("data"), dict)
    assert b["data"].get("data") == []


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_group_buying_endpoints_success(admin_client):
    """/api/admin/group-buying 13 个端点：读写与统计 success；列表/搜索/历史因 Page 为 null 返回 500（已知缺陷）。"""
    for path in (
        "/api/admin/group-buying",
        "/api/admin/group-buying/search?merchantId=1&keyword=k&status=ACTIVE",
        "/api/admin/group-buying/user/1/history",
    ):
        r = admin_client.get(path)
        b = _json(r)
        assert r.status_code == 500, path
        assert b.get("code") == 500, path

    r = admin_client.get("/api/admin/group-buying/1")
    b = _json(r)
    assert r.status_code == 404
    assert b.get("message") == "拼团活动不存在"

    b = _assert_success(admin_client.post("/api/admin/group-buying", json={
        "merchantId": 1, "productId": 1, "groupPrice": 9.9, "originalPrice": 19.9,
        "minParticipants": 2, "maxParticipants": 5,
        "startTime": "2026-12-29T00:00:00", "endTime": "2026-12-31T00:00:00",
        "status": "PENDING",
    }), "create", status=201)
    assert b.get("message") == "创建成功"

    b = _assert_success(admin_client.put("/api/admin/group-buying/1", json={
        "merchantId": 1, "productId": 1, "groupPrice": 8.9, "originalPrice": 19.9,
    }), "update")
    assert b.get("message") == "更新成功"

    b = _assert_success(admin_client.delete("/api/admin/group-buying/1"), "delete")
    assert b.get("message") == "删除成功"

    b = _assert_success(admin_client.delete("/api/admin/group-buying/batch", json=[1, 2]), "batch delete")
    assert b.get("message") == "批量删除成功"

    b = _assert_success(admin_client.put("/api/admin/group-buying/1/start"), "start")
    assert b.get("message") == "活动已启动"

    b = _assert_success(admin_client.put("/api/admin/group-buying/1/end"), "end")
    assert b.get("message") == "活动已结束"

    b = _assert_success(admin_client.post("/api/admin/group-buying/1/join", params={"userId": 1}), "join", status=201)
    assert b.get("message") == "参团成功"

    b = _assert_success(admin_client.get("/api/admin/group-buying/1/orders"), "orders")
    assert b.get("data") == []

    b = _assert_success(admin_client.get("/api/admin/group-buying/1/stats"), "stats")
    assert isinstance(b.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_full_reduction_endpoints_success(admin_client):
    """/api/promotion/full-reduction 9 个端点：CRUD、启停、校验与计算接口的正常响应。"""
    b = _assert_success(admin_client.get("/api/promotion/full-reduction", params={"page": 0, "size": 10}), "list")
    assert b.get("data") is None

    # 详情：不存在的活动返回业务码 500 + 活动不存在（当前实现行为）
    r = admin_client.get("/api/promotion/full-reduction/1")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("message") == "活动不存在"
    assert b.get("success") is False

    payload = {
        "merchantId": 1, "activityName": "满减活动", "activityType": 1,
        "thresholdAmount": 100, "reductionAmount": 10, "status": 1,
    }
    b = _assert_success(admin_client.post("/api/promotion/full-reduction", json=payload), "create")
    assert b.get("message") == "创建成功"

    b = _assert_success(admin_client.put("/api/promotion/full-reduction/1", json={
        **payload, "activityName": "满减活动2",
    }), "update")
    assert b.get("message") == "更新成功"

    b = _assert_success(admin_client.delete("/api/promotion/full-reduction/1"), "delete")
    assert b.get("message") == "删除成功"

    b = _assert_success(admin_client.post("/api/promotion/full-reduction/1/start"), "start")
    assert b.get("message") == "活动已启动"

    b = _assert_success(admin_client.post("/api/promotion/full-reduction/1/end"), "end")
    assert b.get("message") == "活动已结束"

    b = _assert_success(admin_client.post("/api/promotion/full-reduction/check", params={
        "promotionId": 1, "orderAmount": 100, "orderQuantity": 1, "userId": 1,
    }), "check")
    assert b.get("data") == {"eligible": False}

    b = _assert_success(admin_client.post("/api/promotion/full-reduction/calculate", params={
        "promotionId": 1, "orderAmount": 100, "orderQuantity": 1,
    }), "calculate")
    assert b.get("data") is None
