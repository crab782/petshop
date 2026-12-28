"""currency-i18n-region-operations 模块功能测试（跨接口业务行为）。

说明：
- CurrencyService、LanguageService、MerchantStatsService、ServiceDisputeService 均为 stub 或返回固定空值（`data=null`、`message=null`、`data={}`）。
- 功能测试只断言可观测行为：成功/失败信封、固定业务错误消息、角色 403、缺参 500 的参数名、前端路径与后端不一致。
- 已知缺陷（按真实行为断言并在用例文档记录）：
  1. 前端服务纠纷页面调用 `/api/admin/operations/disputes/**`，后端实际路径为 `/api/admin/operations/service-dispute/**`；`GET /api/admin/operations/disputes` 返回 500 `No static resource`。
  2. 多个接口缺少必填查询参数返回 HTTP 500（含 `Required request parameter ...`），期望 400。
  3. 成功信封的 `message` 为 `null`（MerchantStats、ServiceDispute 多数接口）。
  4. `POST /api/v1/currency/rate` 有效请求也返回业务码 500 `汇率更新失败`（Service stub）。
  5. `POST /api/v1/i18n/language/switch` 返回成功但 `data=null`；`translate` 返回 `data={}`。
"""
from __future__ import annotations

import pytest

from config.settings import ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS, USER_CREDENTIALS

MODULE = "currency-i18n-region-operations"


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
        "phone": MERCHANT_CREDENTIALS["username"], "password": MERCHANT_CREDENTIALS["password"],
    }))
    yield other
    other.set_token(None)
    other.close()


@pytest.fixture(scope="module")
def user_client(http_client):
    other = http_client.__class__()
    other.set_token(_login(other, "/api/auth/login", {
        "phone": USER_CREDENTIALS["username"], "password": USER_CREDENTIALS["password"],
    }))
    yield other
    other.set_token(None)
    other.close()


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_currency_convert_and_stub_messages(admin_client):
    """多币种：有效更新汇率仍返回业务码 500；转换返回固定键且数值为 null；缺失数据返回固定消息。"""
    rate = admin_client.post("/api/v1/currency/rate", json={
        "fromCurrency": "USD", "toCurrency": "CNY", "rate": 7.2,
    })
    assert rate.status_code == 200
    rate_body = _envelope(rate, 500)
    assert rate_body["message"] == "汇率更新失败"
    assert rate_body["data"] is None

    convert = admin_client.post("/api/v1/currency/convert", json={
        "amount": 100, "fromCurrency": "USD", "toCurrency": "CNY",
    })
    assert convert.status_code == 200
    convert_body = _envelope(convert)
    data = convert_body["data"]
    assert data["originalAmount"] == 100
    assert data["fromCurrency"] == "USD"
    assert data["toCurrency"] == "CNY"
    assert data["convertedAmount"] is None
    assert data["exchangeRate"] is None
    assert data["formattedAmount"] is None

    for path, message in (
        ("/api/v1/currency/base", "未设置基础货币"),
        ("/api/v1/currency/rate/USD/CNY", "未找到汇率信息: USD -> CNY"),
        ("/api/v1/currency/config/USD", "未找到货币配置: USD"),
        ("/api/v1/currency/region/CN", "未找到地区默认货币: CN"),
    ):
        resp = admin_client.get(path)
        assert resp.status_code == 200
        body = _envelope(resp, 500)
        assert body["message"] == message

    assert isinstance(_envelope(admin_client.get("/api/v1/currency/list"))["data"], list)
    assert isinstance(
        _envelope(admin_client.get("/api/v1/currency/history/USD/CNY", params={"days": 7}))["data"], list
    )


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_i18n_switch_translate_and_fallback(admin_client):
    """多语言：切换成功但 data=null；翻译成功返回 {}；错误字段名 400；其他接口按真实空值返回。"""
    switch = admin_client.post("/api/v1/i18n/language/switch", json={"languageCode": "en"})
    assert switch.status_code == 200
    switch_body = _envelope(switch)
    assert switch_body["message"] == "语言切换成功"
    assert switch_body["data"] is None

    translate = admin_client.post("/api/v1/i18n/translate", json={
        "content": "hello", "sourceLanguage": "en", "targetLanguage": "zh",
    })
    assert translate.status_code == 200
    translate_body = _envelope(translate)
    assert translate_body["message"] == "翻译成功"
    assert translate_body["data"] == {}

    wrong_keys = admin_client.post("/api/v1/i18n/translate", json={
        "text": "hello", "fromLanguage": "en", "toLanguage": "zh",
    })
    assert wrong_keys.status_code == 400
    assert _envelope(wrong_keys, 400)["message"] == "Validation failed"

    assert _envelope(admin_client.get("/api/v1/i18n/resources/en"))["data"] == {}
    assert isinstance(_envelope(admin_client.get("/api/v1/i18n/languages"))["data"], list)
    assert _envelope(admin_client.get("/api/v1/i18n/language/default"))["data"] is None
    assert _envelope(admin_client.get("/api/v1/i18n/language/check/en"))["data"] is False

    config = admin_client.get("/api/v1/i18n/config/en")
    assert config.status_code == 200
    config_body = _envelope(config, 404)
    assert config_body["message"] == "语言配置不存在"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_stats_data_and_admin_only_guard(admin_client, merchant_client, user_client):
    """商家统计：管理员带参数返回 code=200 但 message=null/data=null；商家与用户 403。"""
    for path in (
        "/api/admin/operations/merchant-stats/dashboard?merchantId=1",
        "/api/admin/operations/merchant-stats/revenue?merchantId=1&startDate=2026-01-01&endDate=2026-12-31",
        "/api/admin/operations/merchant-stats/products?merchantId=1&startDate=2026-01-01&endDate=2026-12-31",
    ):
        resp = admin_client.get(path)
        assert resp.status_code == 200
        body = _envelope(resp)
        assert body["message"] is None
        assert body["data"] is None
        assert body["success"] is True

    for client in (merchant_client, user_client):
        denied = client.get("/api/admin/operations/merchant-stats/dashboard", params={"merchantId": 1})
        assert denied.status_code == 403
        denied_body = _envelope(denied, 403)
        assert denied_body["message"] == "权限不足，无法访问该资源"
        assert denied_body["success"] is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_stats_missing_query_params_return_500(admin_client):
    """商家统计缺必填查询参数返回 HTTP 500，消息包含缺失参数名（已知缺陷，期望 400）。"""
    cases = [
        ("/api/admin/operations/merchant-stats/dashboard", "merchantId"),
        ("/api/admin/operations/merchant-stats/revenue", "merchantId"),
        ("/api/admin/operations/merchant-stats/revenue/export?merchantId=1", "startDate"),
        ("/api/admin/operations/merchant-stats/reviews?merchantId=1", "startDate"),
        ("/api/admin/operations/merchant-stats/monthly?merchantId=1&year=2026", "month"),
        ("/api/admin/operations/merchant-stats/products/ranking?merchantId=1", "startDate"),
    ]
    for path, missing in cases:
        resp = admin_client.get(path)
        assert resp.status_code == 500, f"{path} 缺参当前应返回 500"
        body = _envelope(resp, 500)
        assert "Required request parameter" in body["message"]
        assert missing in body["message"]


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_service_dispute_reads_writes_and_role_guard(admin_client, merchant_client, user_client):
    """服务纠纷：管理员读接口与无校验写接口返回空数据成功信封；商家/用户访问列表 403。"""
    for path in (
        "/api/admin/operations/service-dispute/list",
        "/api/admin/operations/service-dispute/1",
        "/api/admin/operations/service-dispute/1/process",
        "/api/admin/operations/service-dispute/pending",
        "/api/admin/operations/service-dispute/statistics",
        "/api/admin/operations/service-dispute/merchant/1",
        "/api/admin/operations/service-dispute/user/1",
    ):
        resp = admin_client.get(path)
        assert resp.status_code == 200
        body = _envelope(resp)
        assert body["message"] is None
        assert body["data"] is None
        assert body["success"] is True

    for client in (merchant_client, user_client):
        denied = client.get("/api/admin/operations/service-dispute/list")
        assert denied.status_code == 403
        assert _envelope(denied, 403)["success"] is False

    for method, path, kwargs in (
        ("post", "/api/admin/operations/service-dispute/create", {"json": {}}),
        ("put", "/api/admin/operations/service-dispute/update", {"json": {}}),
        ("post", "/api/admin/operations/service-dispute/process", {"json": {}}),
        ("delete", "/api/admin/operations/service-dispute/1", {}),
    ):
        resp = getattr(admin_client, method)(path, **kwargs)
        assert resp.status_code == 200
        body = _envelope(resp)
        assert body["message"] is None
        assert body["data"] is None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_service_dispute_action_params_and_frontend_path_mismatch(admin_client):
    """服务纠纷动作：必填查询参数齐全返回空数据成功信封；缺参 500；前端使用的 disputes 路径 500。"""
    accept = admin_client.put("/api/admin/operations/service-dispute/1/accept", params={"handlerId": 1})
    assert accept.status_code == 200
    assert _envelope(accept)["success"] is True
    assert _envelope(accept)["data"] is None

    handle = admin_client.put(
        "/api/admin/operations/service-dispute/1/handle",
        params={"handlerId": 1, "result": 1, "description": "d"},
    )
    assert handle.status_code == 200
    assert _envelope(handle)["success"] is True

    cancel = admin_client.put(
        "/api/admin/operations/service-dispute/1/cancel",
        params={"userId": 2, "reason": "r"},
    )
    assert cancel.status_code == 200
    assert _envelope(cancel)["success"] is True

    for method, path, missing in (
        ("put", "/api/admin/operations/service-dispute/1/close", "operatorId"),
        ("put", "/api/admin/operations/service-dispute/1/assign", "handlerId"),
        ("put", "/api/admin/operations/service-dispute/1/audit", "auditorId"),
        ("put", "/api/admin/operations/service-dispute/1/mediate", "handlerId"),
        ("put", "/api/admin/operations/service-dispute/1/arbitrate", "arbitratorId"),
        ("put", "/api/admin/operations/service-dispute/1/merchant-response", "merchantId"),
        ("put", "/api/admin/operations/service-dispute/1/confirm", "userId"),
    ):
        resp = getattr(admin_client, method)(path)
        assert resp.status_code == 500, f"{path} 缺参当前应返回 500"
        body = _envelope(resp, 500)
        assert "Required request parameter" in body["message"]
        assert missing in body["message"]

    # 前端 `platform-operations.ts` 与页面调用 `/api/admin/operations/disputes/**`，后端无此路径。
    frontend_path = admin_client.get("/api/admin/operations/disputes")
    assert frontend_path.status_code == 500
    frontend_body = _envelope(frontend_path, 500)
    assert "No static resource" in frontend_body["message"]
