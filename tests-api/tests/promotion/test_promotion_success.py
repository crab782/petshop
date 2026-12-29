import time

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
    assert resp.status_code == status, f"{path}: {resp.text[:300]}"
    assert b.get("code") == 200, path
    assert b.get("success") is True, path
    return b


def _suffix():
    return str(time.time_ns())[-8:]


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_flash_sales_endpoints_success(admin_client):
    """/api/admin/flash-sales 14 个端点：创建、查询、更新、启停、下单、统计、历史与删除。"""
    name = f"秒杀活动_{_suffix()}"
    b = _assert_success(admin_client.post("/api/admin/flash-sales", json={
        "activityName": name, "merchantId": 1, "productId": 1,
        "flashPrice": 9.9, "originalPrice": 19.9, "totalQuantity": 10,
    }), "create", status=201)
    assert b.get("message") == "创建成功"
    created = b["data"]
    sale_id = created["id"]
    assert created["activityName"] == name
    assert created["status"] == "upcoming"
    assert created["totalQuantity"] == 10

    b = _assert_success(admin_client.get("/api/admin/flash-sales/1" if False else f"/api/admin/flash-sales/{sale_id}"),
                        "detail")
    assert b["data"]["id"] == sale_id

    b = _assert_success(admin_client.get("/api/admin/flash-sales"), "list")
    assert b["data"]["total"] >= 1
    assert any(x["id"] == sale_id for x in b["data"]["data"])

    b = _assert_success(admin_client.get("/api/admin/flash-sales/search", params={
        "merchantId": 1, "keyword": name,
    }), "search")
    assert any(x["id"] == sale_id for x in b["data"]["data"])

    b = _assert_success(admin_client.put(f"/api/admin/flash-sales/{sale_id}", json={
        "activityName": name + "改", "merchantId": 1, "productId": 1,
        "flashPrice": 8.9, "originalPrice": 19.9, "totalQuantity": 10,
    }), "update")
    assert b["data"]["flashPrice"] == 8.9
    assert b["data"]["activityName"] == name + "改"

    b = _assert_success(admin_client.put(f"/api/admin/flash-sales/{sale_id}/start"), "start")
    assert b["data"]["status"] == "ongoing"

    b = _assert_success(admin_client.get("/api/admin/flash-sales/active"), "active")
    assert any(x["id"] == sale_id for x in b["data"])

    b = _assert_success(admin_client.post(f"/api/admin/flash-sales/{sale_id}/order", params={
        "userId": 1, "quantity": 2,
    }), "order", status=201)
    assert b.get("message") == "秒杀下单成功"
    order = b["data"]
    assert order["flashSaleId"] == sale_id
    assert order["quantity"] == 2
    assert order["totalAmount"] == 17.8

    b = _assert_success(admin_client.get(f"/api/admin/flash-sales/{sale_id}/orders"), "orders")
    assert len(b["data"]) == 1
    assert b["data"][0]["flashSaleId"] == sale_id

    b = _assert_success(admin_client.get(f"/api/admin/flash-sales/{sale_id}/stats"), "stats")
    stats = b["data"]
    assert stats["flashSaleId"] == sale_id
    assert stats["soldQuantity"] == 2
    assert stats["remainingQuantity"] == 8
    assert stats["totalOrders"] == 1
    assert stats["salesAmount"] == 17.8

    b = _assert_success(admin_client.get("/api/admin/flash-sales/user/1/history"), "history")
    assert isinstance(b["data"], dict)
    assert any(x["flashSaleId"] == sale_id for x in b["data"].get("data", []))

    b = _assert_success(admin_client.put(f"/api/admin/flash-sales/{sale_id}/end"), "end")
    assert b["data"]["status"] == "ended"

    _assert_success(admin_client.delete(f"/api/admin/flash-sales/{sale_id}"), "delete")
    r = admin_client.get(f"/api/admin/flash-sales/{sale_id}")
    assert r.status_code == 404

    # 批量删除：新建后删除
    b = _assert_success(admin_client.post("/api/admin/flash-sales", json={
        "activityName": f"批量秒杀_{_suffix()}", "merchantId": 1, "productId": 1,
        "flashPrice": 5.9, "originalPrice": 9.9, "totalQuantity": 5,
    }), "create batch", status=201)
    batch_id = b["data"]["id"]
    _assert_success(admin_client.delete("/api/admin/flash-sales/batch", json=[batch_id]), "batch delete")
    r = admin_client.get(f"/api/admin/flash-sales/{batch_id}")
    assert r.status_code == 404


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_flash_sale_known_defects(admin_client):
    """已知限制：不存在活动返回 404；未开始活动下单返回 500（控制器异常包装）。"""
    r = admin_client.get("/api/admin/flash-sales/999999")
    b = _json(r)
    assert r.status_code == 404
    assert b.get("message") == "秒杀活动不存在"

    b = _assert_success(admin_client.post("/api/admin/flash-sales", json={
        "activityName": f"未开始秒杀_{_suffix()}", "merchantId": 1, "productId": 1,
        "flashPrice": 9.9, "originalPrice": 19.9, "totalQuantity": 5,
    }), "create inactive", status=201)
    sale_id = b["data"]["id"]
    r = admin_client.post(f"/api/admin/flash-sales/{sale_id}/order", params={"userId": 1, "quantity": 1})
    b = _json(r)
    assert r.status_code == 500
    assert "未进行中" in (b.get("message") or "")
    admin_client.delete(f"/api/admin/flash-sales/{sale_id}")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_group_buying_endpoints_success(admin_client):
    """/api/admin/group-buying 13 个端点：列表/搜索/历史、CRUD、启停、参团、订单与统计。"""
    payload = {
        "merchantId": 1, "productId": 1, "groupPrice": 9.9, "originalPrice": 19.9,
        "minParticipants": 2, "maxParticipants": 5,
    }
    b = _assert_success(admin_client.post("/api/admin/group-buying", json=payload),
                        "create", status=201)
    created = b["data"]
    group_id = created["id"]
    assert created["groupPrice"] == 9.9
    assert created["status"] == "upcoming"

    b = _assert_success(admin_client.get(f"/api/admin/group-buying/{group_id}"), "detail")
    assert b["data"]["id"] == group_id

    b = _assert_success(admin_client.get("/api/admin/group-buying"), "list")
    assert b["data"]["total"] >= 1
    assert any(x["id"] == group_id for x in b["data"]["data"])

    b = _assert_success(admin_client.get("/api/admin/group-buying/search", params={
        "merchantId": 1, "status": "upcoming",
    }), "search")
    assert any(x["id"] == group_id for x in b["data"]["data"])

    b = _assert_success(admin_client.put(f"/api/admin/group-buying/{group_id}", json={
        **payload, "groupPrice": 8.9,
    }), "update")
    assert b["data"]["groupPrice"] == 8.9

    b = _assert_success(admin_client.put(f"/api/admin/group-buying/{group_id}/start"), "start")
    assert b["data"]["status"] == "ongoing"

    b = _assert_success(admin_client.post(f"/api/admin/group-buying/{group_id}/join", params={"userId": 1}),
                        "join", status=201)
    assert b.get("message") == "参团成功"
    order = b["data"]
    assert order["groupId"] == group_id
    assert order["userId"] == 1
    assert order["isLeader"] is True

    b = _assert_success(admin_client.post(f"/api/admin/group-buying/{group_id}/join", params={"userId": 2}),
                        "join second", status=201)
    assert b["data"]["isLeader"] is False

    b = _assert_success(admin_client.get(f"/api/admin/group-buying/{group_id}/orders"), "orders")
    assert len(b["data"]) == 2

    b = _assert_success(admin_client.get(f"/api/admin/group-buying/{group_id}/stats"), "stats")
    stats = b["data"]
    assert stats["groupBuyingId"] == group_id
    assert stats["orderCount"] == 2
    assert stats["totalParticipants"] == 2
    assert stats["totalGroups"] == 1

    b = _assert_success(admin_client.get("/api/admin/group-buying/user/1/history"), "history")
    assert isinstance(b["data"], dict)
    assert any(x["groupId"] == group_id for x in b["data"].get("data", []))

    b = _assert_success(admin_client.put(f"/api/admin/group-buying/{group_id}/end"), "end")
    assert b["data"]["status"] == "ended"

    _assert_success(admin_client.delete(f"/api/admin/group-buying/{group_id}"), "delete")
    r = admin_client.get(f"/api/admin/group-buying/{group_id}")
    assert r.status_code == 404

    b = _assert_success(admin_client.post("/api/admin/group-buying", json=payload),
                        "create batch", status=201)
    batch_id = b["data"]["id"]
    _assert_success(admin_client.delete("/api/admin/group-buying/batch", json=[batch_id]), "batch delete")
    r = admin_client.get(f"/api/admin/group-buying/{batch_id}")
    assert r.status_code == 404


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_group_buying_known_defects(admin_client):
    """已知限制：不存在活动返回 404；未开始活动参团返回 500（控制器异常包装）。"""
    r = admin_client.get("/api/admin/group-buying/999999")
    b = _json(r)
    assert r.status_code == 404
    assert b.get("message") == "拼团活动不存在"

    b = _assert_success(admin_client.post("/api/admin/group-buying", json={
        "merchantId": 1, "productId": 1, "groupPrice": 9.9, "originalPrice": 19.9,
        "minParticipants": 2, "maxParticipants": 5,
    }), "create inactive", status=201)
    group_id = b["data"]["id"]
    r = admin_client.post(f"/api/admin/group-buying/{group_id}/join", params={"userId": 1})
    b = _json(r)
    assert r.status_code == 500
    assert "未进行中" in (b.get("message") or "")
    admin_client.delete(f"/api/admin/group-buying/{group_id}")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_full_reduction_endpoints_success(admin_client):
    """/api/promotion/full-reduction 9 个端点：CRUD、启停、资格校验与满减计算。"""
    payload = {
        "merchantId": 1, "activityName": f"满减活动_{_suffix()}", "activityType": 1,
        "thresholdAmount": 100, "reductionAmount": 20, "maxDiscountAmount": 15,
        "totalLimit": 100,
    }
    b = _assert_success(admin_client.post("/api/promotion/full-reduction", json=payload), "create")
    assert b.get("message") == "创建成功"
    created = b["data"]
    promo_id = created["id"]
    assert created["activityName"] == payload["activityName"]
    assert created["status"] == 0

    b = _assert_success(admin_client.get(f"/api/promotion/full-reduction/{promo_id}"), "detail")
    assert b["data"]["id"] == promo_id

    b = _assert_success(admin_client.get("/api/promotion/full-reduction", params={"page": 0, "size": 10}), "list")
    assert isinstance(b["data"], dict)
    assert any(x["id"] == promo_id for x in b["data"].get("content", []))

    b = _assert_success(admin_client.get("/api/promotion/full-reduction", params={
        "keyword": payload["activityName"], "status": 0,
    }), "search")
    assert any(x["id"] == promo_id for x in b["data"].get("content", []))

    b = _assert_success(admin_client.put(f"/api/promotion/full-reduction/{promo_id}", json={
        **payload, "activityName": payload["activityName"] + "改",
    }), "update")
    assert b["data"]["activityName"].endswith("改")

    b = _assert_success(admin_client.post(f"/api/promotion/full-reduction/{promo_id}/start"), "start")
    assert b["data"]["status"] == 1

    b = _assert_success(admin_client.post("/api/promotion/full-reduction/check", params={
        "promotionId": promo_id, "orderAmount": 120, "orderQuantity": 1, "userId": 1,
    }), "check")
    assert b["data"]["eligible"] is True
    assert b["data"]["discount"] == 15

    b = _assert_success(admin_client.post("/api/promotion/full-reduction/check", params={
        "promotionId": promo_id, "orderAmount": 50, "orderQuantity": 1, "userId": 1,
    }), "check ineligible")
    assert b["data"]["eligible"] is False

    b = _assert_success(admin_client.post("/api/promotion/full-reduction/calculate", params={
        "promotionId": promo_id, "orderAmount": 120, "orderQuantity": 1,
    }), "calculate")
    assert b["data"] == 15

    b = _assert_success(admin_client.post(f"/api/promotion/full-reduction/{promo_id}/end"), "end")
    assert b["data"]["status"] == 2

    _assert_success(admin_client.delete(f"/api/promotion/full-reduction/{promo_id}"), "delete")
    r = admin_client.get(f"/api/promotion/full-reduction/{promo_id}")
    b = _json(r)
    assert b.get("message") == "活动不存在"
    assert b.get("success") is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_full_reduction_known_defects(admin_client):
    """已知限制：缺少必填查询参数返回 500（全局参数校验映射）。"""
    r = admin_client.post("/api/promotion/full-reduction/check")
    b = _json(r)
    assert r.status_code == 500
    assert "Required request parameter" in (b.get("message") or "")
