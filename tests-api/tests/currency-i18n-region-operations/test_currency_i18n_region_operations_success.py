import pytest

MODULE = "currency-i18n-region-operations"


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


@pytest.fixture(scope="module")
def user_client():
    from clients.http_client import HttpClient
    from clients.auth_client import AuthClient
    c = HttpClient()
    ac = AuthClient(c)
    _, token = ac.login_user("13412340001", "123456")
    if not token:
        pytest.skip("无法获取用户 token")
    c.set_token(token)
    yield c
    c.set_token(None)
    c.close()


# ---------- CurrencyController ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_currency_get_list_and_history(admin_client):
    r_list = admin_client.get("/api/v1/currency/list")
    b_list = _json(r_list)
    assert r_list.status_code == 200
    assert b_list.get("code") == 200
    assert b_list.get("message") == "success"
    assert isinstance(b_list.get("data"), list)

    r_hist = admin_client.get("/api/v1/currency/history/USD/CNY", params={"days": 7})
    b_hist = _json(r_hist)
    assert r_hist.status_code == 200
    assert b_hist.get("code") == 200
    assert isinstance(b_hist.get("data"), list)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_currency_missing_data_returns_business_error(admin_client):
    r_base = admin_client.get("/api/v1/currency/base")
    b_base = _json(r_base)
    assert r_base.status_code == 200
    assert b_base.get("code") == 500
    assert b_base.get("message") == "未设置基础货币"

    r_rate = admin_client.get("/api/v1/currency/rate/USD/CNY")
    b_rate = _json(r_rate)
    assert r_rate.status_code == 200
    assert b_rate.get("code") == 500
    assert b_rate.get("message") == "未找到汇率信息: USD -> CNY"

    r_cfg = admin_client.get("/api/v1/currency/config/USD")
    b_cfg = _json(r_cfg)
    assert r_cfg.status_code == 200
    assert b_cfg.get("code") == 500
    assert b_cfg.get("message") == "未找到货币配置: USD"

    r_region = admin_client.get("/api/v1/currency/region/CN")
    b_region = _json(r_region)
    assert r_region.status_code == 200
    assert b_region.get("code") == 500
    assert b_region.get("message") == "未找到地区默认货币: CN"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_currency_post_validation_and_auto_update(admin_client):
    r_rate = admin_client.post("/api/v1/currency/rate", json={})
    b_rate = _json(r_rate)
    assert r_rate.status_code == 400
    assert b_rate.get("code") == 400
    assert b_rate.get("message") == "Validation failed"

    r_convert = admin_client.post("/api/v1/currency/convert", json={})
    b_convert = _json(r_convert)
    assert r_convert.status_code == 400
    assert b_convert.get("code") == 400
    assert b_convert.get("message") == "Validation failed"

    r_auto = admin_client.post("/api/v1/currency/auto-update")
    b_auto = _json(r_auto)
    assert r_auto.status_code == 200
    assert b_auto.get("code") == 500
    assert b_auto.get("message") == "汇率自动更新失败"


# ---------- LanguageController ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_i18n_languages_and_config(admin_client):
    r_list = admin_client.get("/api/v1/i18n/languages")
    b_list = _json(r_list)
    assert r_list.status_code == 200
    assert b_list.get("code") == 200
    assert b_list.get("message") == "success"
    assert isinstance(b_list.get("data"), list)

    r_cfg = admin_client.get("/api/v1/i18n/config/en")
    b_cfg = _json(r_cfg)
    assert r_cfg.status_code == 200
    assert b_cfg.get("code") == 404
    assert b_cfg.get("message") == "语言配置不存在"

    r_default = admin_client.get("/api/v1/i18n/language/default")
    b_default = _json(r_default)
    assert r_default.status_code == 200
    assert b_default.get("code") == 200
    assert b_default.get("data") is None

    r_check = admin_client.get("/api/v1/i18n/language/check/en")
    b_check = _json(r_check)
    assert r_check.status_code == 200
    assert b_check.get("code") == 200
    assert b_check.get("data") is False

    r_res = admin_client.get("/api/v1/i18n/resources/en")
    b_res = _json(r_res)
    assert r_res.status_code == 200
    assert b_res.get("code") == 200
    assert isinstance(b_res.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_i18n_post_validation(admin_client):
    r_switch = admin_client.post("/api/v1/i18n/language/switch", json={})
    b_switch = _json(r_switch)
    assert r_switch.status_code == 400
    assert b_switch.get("code") == 400
    assert b_switch.get("message") == "Validation failed"

    r_trans = admin_client.post("/api/v1/i18n/translate", json={})
    b_trans = _json(r_trans)
    assert r_trans.status_code == 400
    assert b_trans.get("code") == 400
    assert b_trans.get("message") == "Validation failed"


# ---------- MerchantStatsController ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_stats_missing_required_params(admin_client):
    for path in [
        "/api/admin/operations/merchant-stats/dashboard",
        "/api/admin/operations/merchant-stats/revenue",
        "/api/admin/operations/merchant-stats/appointments",
        "/api/admin/operations/merchant-stats/orders/trend",
        "/api/admin/operations/merchant-stats/revenue/trend",
    ]:
        r = admin_client.get(path)
        b = _json(r)
        assert r.status_code == 500
        assert b.get("code") == 500


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_stats_forbidden_for_user(user_client):
    r = user_client.get("/api/admin/operations/merchant-stats/dashboard", params={"merchantId": 1})
    b = _json(r)
    assert r.status_code == 403
    assert b.get("code") == 403


# ---------- ServiceDisputeController ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_service_dispute_admin_endpoints(admin_client):
    for path in [
        "/api/admin/operations/service-dispute/list",
        "/api/admin/operations/service-dispute/1",
        "/api/admin/operations/service-dispute/1/process",
        "/api/admin/operations/service-dispute/pending",
        "/api/admin/operations/service-dispute/statistics",
        "/api/admin/operations/service-dispute/merchant/1",
        "/api/admin/operations/service-dispute/user/1",
    ]:
        r = admin_client.get(path)
        b = _json(r)
        assert r.status_code == 200
        assert b.get("code") == 200
        assert b.get("data") is None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_service_dispute_forbidden_for_user(user_client):
    r = user_client.get("/api/admin/operations/service-dispute/list")
    b = _json(r)
    assert r.status_code == 403
    assert b.get("code") == 403
