"""integration 模块功能测试（跨接口业务行为）。

说明：
- 集成模块包含 6 个控制器：MapController（/api/map）、ThirdPartyIntegrationController（/api/v1/integration）、
  ToolIntegrationController（/api/integration/tool）、LogisticsController（/api/logistics）、
  PaymentController（/api/payment）、PaymentCallbackController（/api/payment/callback），共 36 个端点。
- 功能测试只断言当前可观测行为：全端点需登录但无角色限制、地图适配器失败回退、第三方 stub、工具禁用、
  物流服务商未启用 500、支付方式未启用与回调失败、缺参/校验失败 400/500。
- 已知缺陷（按真实行为断言并在用例文档记录，未修复）：
  1. 集成接口全部需登录，但均无 @PreAuthorize，管理员/用户/商家均可访问。
  2. 地图适配器使用无效密钥（`高德地图API错误: INVALID_USER_KEY`），地理编码/逆地理编码/路线规划返回
     HTTP 200 但 `data.success=false`；`navigation-url` 恒返回 `androidamap://...`。
  3. 第三方集成 Service 为 stub：物流下单返回 `{}`、追踪返回 `data=null`、SaaS 同步与设备状态返回 `{}`；
     物流订单/设备数据校验失败返回 HTTP 400 `Validation failed`。
  4. 工具服务仅注册 3 个工具且均未启用；`execute` 传 `{}` 触发 `String.toLowerCase()` 空指针，批量含 `{}` 整体失败。
  5. 物流服务商与支付方式全部未启用：物流 `providers/health` 返回 `[]`，按服务商调用返回 HTTP 500；
     支付查询/退款/关闭/创建返回业务码 500 `支付方式未启用: ...`，支付回调返回 `fail`/`FAIL` 文本或业务码 500。
  6. 缺必填参数、未知枚举与非法 JSON 枚举返回 HTTP 500（期望 400）。
"""
from __future__ import annotations

import pytest

from config.settings import ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS, USER_CREDENTIALS

MODULE = "integration"


def _json(resp):
    assert "application/json" in (resp.headers.get("content-type") or ""), f"非 JSON 响应: {resp.status_code}"
    return resp.json()


def _envelope(resp, expected_code=200):
    body = _json(resp)
    assert isinstance(body, dict), f"期望统一信封，实际: {str(body)[:120]}"
    assert body.get("code") == expected_code, f"期望 code={expected_code}，实际 {body}"
    assert "message" in body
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
        "username": MERCHANT_CREDENTIALS["username"], "password": MERCHANT_CREDENTIALS["password"],
    }))
    yield other
    other.set_token(None)
    other.close()


@pytest.fixture(scope="module")
def user_client(http_client):
    other = http_client.__class__()
    other.set_token(_login(other, "/api/auth/login", {
        "username": USER_CREDENTIALS["username"], "password": USER_CREDENTIALS["password"],
    }))
    yield other
    other.set_token(None)
    other.close()


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_integration_endpoints_allow_all_logged_roles(admin_client, user_client, merchant_client):
    """集成接口均需登录但无 @PreAuthorize，管理员/用户/商家均可访问（已知缺陷）。"""
    paths = [
        "/api/map/provider-status",
        "/api/map/places?keywords=a",
        "/api/v1/integration/device/1/status",
        "/api/integration/tool/available",
        "/api/logistics/providers",
        "/api/logistics/health",
        "/api/payment/methods",
    ]
    for client in (admin_client, user_client, merchant_client):
        for path in paths:
            resp = client.get(path)
            body = _envelope(resp)
            assert body["success"] is True, path


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_map_fallbacks_provider_status_and_cache(admin_client):
    """地图适配器失败时回退失败对象；导航 URL 恒为 androidamap；清缓存返回 data=null。"""
    status = _envelope(admin_client.get("/api/map/provider-status"))["data"]
    assert set(status.keys()) == {"baidumap", "amap"}
    assert status["baidumap"]["available"] is True and status["baidumap"]["name"] == "BaiduMap"
    assert status["amap"]["available"] is True and status["amap"]["name"] == "AMap"

    geocoding = _envelope(admin_client.get("/api/map/geocoding?address=北京"))["data"]
    assert geocoding["success"] is False
    assert geocoding["address"] is None
    assert geocoding["errorMessage"]

    reverse = _envelope(admin_client.get("/api/map/reverse-geocoding?longitude=1&latitude=2"))["data"]
    assert reverse["success"] is False
    assert reverse["formattedAddress"] is None
    assert reverse["errorMessage"]

    route = _json(admin_client.post("/api/map/route", json={}))
    assert route["code"] == 200 and route["success"] is True
    assert route["data"]["success"] is False and route["data"]["errorMessage"]

    places = _envelope(admin_client.get("/api/map/places?keywords=a"))
    assert places["data"] == []

    nav = _envelope(admin_client.get(
        "/api/map/navigation-url?originLng=1&originLat=2&destLng=3&destLat=4&mode=driving"
    ))
    # ApiResponse.success(String) 重载把 URL 放进 message，data 为 null（已知缺陷）
    assert nav["data"] is None
    assert nav["message"].startswith("androidamap://route?")
    assert "slat=2.000000" in nav["message"] and "dlon=3.000000" in nav["message"]

    cleared = admin_client.delete("/api/map/cache")
    body = _envelope(cleared)
    assert body["success"] is True and body["data"] is None and body["message"] is None

    for path in ["/api/map/places", "/api/map/geocoding"]:
        resp = admin_client.get(path)
        assert resp.status_code == 500, path
        assert "Required request parameter" in (_json(resp).get("message") or "")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_third_party_integration_stub_and_validation(admin_client):
    """第三方集成 stub 返回空对象/null；物流订单与设备数据校验失败返回 HTTP 400。"""
    tracking = _envelope(admin_client.get("/api/v1/integration/logistics/tracking/O1"))
    assert tracking["success"] is True and tracking["data"] is None

    saas = _envelope(admin_client.post("/api/v1/integration/saas/sync/1", json={}))
    assert saas["data"] == {}

    device_status = _envelope(admin_client.get("/api/v1/integration/device/1/status"))
    assert device_status["data"] == {}

    order_payload = {
        "merchantId": 1, "shopId": 1, "orderNo": "O1", "providerCode": "SF",
        "senderName": "a", "senderPhone": "13800000000",
        "receiverName": "b", "receiverPhone": "13800000001",
        "receiverProvince": "P", "receiverCity": "C", "receiverAddress": "b",
        "weight": 1,
    }
    order = _json(admin_client.post("/api/v1/integration/logistics/order", json=order_payload))
    assert order["code"] == 200 and order["success"] is True and order["data"] == {}

    device_payload = {
        "deviceId": 1, "deviceCode": "D1", "deviceType": "TEMP",
        "dataTime": "2026-12-27T10:00:00", "temperature": 20,
    }
    device = _json(admin_client.post("/api/v1/integration/device/data", json=device_payload))
    assert device["code"] == 200 and device["success"] is True and device["data"] == {}

    for path in ["/api/v1/integration/logistics/order", "/api/v1/integration/device/data"]:
        resp = admin_client.post(path, json={})
        assert resp.status_code == 400, path
        body = _envelope(resp, 400)
        assert body["message"] == "Validation failed"
        assert body["success"] is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_tool_integration_disabled_and_npe(admin_client):
    """工具列表仅 3 个且全部禁用；execute 缺 toolType 触发空指针；批量含空对象整体失败。"""
    available = _envelope(admin_client.get("/api/integration/tool/available"))["data"]
    assert isinstance(available, list)
    assert set(available) == {"editor:online", "video:editor", "collaboration:doc"}

    assert _envelope(admin_client.get("/api/integration/tool/status/http"))["data"] is False

    config = _envelope(admin_client.get("/api/integration/tool/config/http"))["data"]
    assert config["toolType"] == "http" and config["enabled"] is False
    assert isinstance(config["timestamp"], int)

    resp = admin_client.post("/api/integration/tool/execute", json={})
    body = _envelope(resp, 500)
    assert body["success"] is False
    assert body["message"].startswith("执行工具操作失败: ")
    assert 'String.toLowerCase()" because "toolType" is null' in body["message"]

    resp = admin_client.post("/api/integration/tool/execute", json={"toolType": "editor:online"})
    body = _envelope(resp, 500)
    assert body["message"] == "Tool type editor:online is not enabled"

    batch_empty = _envelope(admin_client.post("/api/integration/tool/batch", json=[]))
    assert batch_empty["data"] == []

    batch_one = _envelope(admin_client.post(
        "/api/integration/tool/batch", json=[{"toolType": "editor:online"}]
    ))
    assert len(batch_one["data"]) == 1
    item = batch_one["data"][0]
    assert item["success"] is False
    assert item["errorCode"] == "TOOL_DISABLED"
    assert item["errorMessage"] == "Tool type editor:online is not enabled"

    batch_bad = admin_client.post("/api/integration/tool/batch", json=[{}])
    body = _envelope(batch_bad, 500)
    assert body["message"] == "批量执行工具操作失败"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_logistics_disabled_providers(admin_client):
    """物流服务商全部未启用：列表与健康检查为空，按服务商操作返回 HTTP 500，回调直接成功。"""
    assert _envelope(admin_client.get("/api/logistics/providers"))["data"] == []
    assert _envelope(admin_client.get("/api/logistics/health"))["data"] == []

    callback = _envelope(admin_client.post("/api/logistics/callback/1", json={}))
    assert callback["success"] is True and callback["message"] is None and callback["data"] is None

    cases = [
        ("POST", "/api/logistics/1/order", {"json": {}}),
        ("GET", "/api/logistics/1/order/1", {}),
        ("GET", "/api/logistics/1/tracking/1", {}),
        ("DELETE", "/api/logistics/1/order/1", {}),
        ("POST", "/api/logistics/1/tracking/subscribe", {"json": {}}),
        ("POST", "/api/logistics/1/label", {"json": {}}),
    ]
    for method, path, kwargs in cases:
        if method == "GET":
            resp = admin_client.get(path)
        elif method == "DELETE":
            resp = admin_client.delete(path)
        else:
            resp = admin_client.post(path, **kwargs)
        assert resp.status_code == 500, f"{method} {path} -> {resp.status_code}"
        body = _envelope(resp, 500)
        assert body["success"] is False
        assert body["message"] == "An unexpected error occurred: 物流服务商未启用或不存在: 1"

    for code in ("SF", "nope"):
        resp = admin_client.get(f"/api/logistics/{code}/order/1")
        assert resp.status_code == 500
        assert f"物流服务商未启用或不存在: {code}" in (_json(resp).get("message") or "")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_payment_disabled_validation_and_callbacks(admin_client):
    """支付方式全部未启用；缺参/非法枚举 500；回调分别返回 FAIL JSON、fail 文本与业务码 500。"""
    assert _envelope(admin_client.get("/api/payment/methods"))["data"] == []

    query = admin_client.get("/api/payment/query?orderId=1")
    body = _envelope(query, 500)
    assert body["message"] == "支付方式未启用: 微信支付" and body["success"] is False

    query_alipay = admin_client.get("/api/payment/query?orderId=1&method=alipay")
    assert _envelope(query_alipay, 500)["message"] == "支付方式未启用: 支付宝"

    for path in ["/api/payment/query?orderId=1&method=bogus"]:
        resp = admin_client.get(path)
        assert resp.status_code == 500, path
        assert "Unknown payment method: bogus" in (_json(resp).get("message") or "")

    for path, kwargs in [
        ("/api/payment/refund?method=bogus", {"json": {"orderId": "1", "refundAmount": 1}}),
        ("/api/payment/close?orderId=1&method=bogus", {}),
    ]:
        resp = admin_client.post(path, **kwargs)
        assert resp.status_code == 500, path
        assert "Unknown payment method: bogus" in (_json(resp).get("message") or "")

    create_payload = {"orderId": "1", "amount": 1, "paymentMethod": "WECHAT", "paymentType": "NATIVE"}
    body = _json(admin_client.post("/api/payment/create", json=create_payload))
    assert body["code"] == 500 and body["success"] is False
    assert body["message"] == "支付方式未启用: 微信支付"

    resp = admin_client.post("/api/payment/create", json={})
    assert resp.status_code == 500
    assert 'PaymentMethod.getCode()" because "method" is null' in (_json(resp).get("message") or "")

    body = _json(admin_client.post(
        "/api/payment/refund", json={"orderId": "1", "refundAmount": 1}
    ))
    assert body["code"] == 500 and body["message"] == "支付方式未启用: 微信支付"

    resp = admin_client.post("/api/payment/close", json={})
    assert resp.status_code == 500
    assert "orderId" in (_json(resp).get("message") or "")

    body = _json(admin_client.post("/api/payment/close?orderId=1", json={}))
    assert body["code"] == 500 and body["message"] == "支付方式未启用: 微信支付"

    # 回调：wechat 返回 JSON 字符串；alipay/unionpay 返回纯文本 fail；applepay/googlepay 返回统一失败信封
    resp = admin_client.post("/api/payment/callback/wechat", data='{"a":1}',
                             headers={"Content-Type": "application/json"})
    assert resp.status_code == 200
    assert "text/plain" in (resp.headers.get("content-type") or "")
    assert resp.text == '{"code":"FAIL","message":"支付方式未启用: 微信支付"}'

    for provider in ("alipay", "unionpay"):
        resp = admin_client.post(f"/api/payment/callback/{provider}", data="x")
        assert resp.status_code == 200, provider
        assert resp.text == "fail", provider

    for provider, message in [
        ("applepay", "支付方式未启用: Apple Pay"),
        ("googlepay", "支付方式未启用: Google Pay"),
    ]:
        resp = admin_client.post(f"/api/payment/callback/{provider}", json={})
        assert resp.status_code == 200, provider
        body = _envelope(resp, 500)
        assert body["message"] == message and body["success"] is False
