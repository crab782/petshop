import pytest

MODULE = "erp"


def _json(resp):
    try:
        return resp.json()
    except Exception:
        return {}


def _login_token(kind):
    from clients.http_client import HttpClient
    from clients.auth_client import AuthClient
    c = HttpClient()
    ac = AuthClient(c)
    if kind == "admin":
        _, token = ac.login_admin("admin", "123456")
    else:
        _, token = ac.login_merchant("13912340001", "123456")
    c.close()
    if not token:
        pytest.skip(f"无法获取 {kind} token")
    return token


@pytest.fixture(scope="module")
def admin_client():
    from clients.http_client import HttpClient
    c = HttpClient()
    c.set_token(_login_token("admin"))
    yield c
    c.set_token(None)
    c.close()


@pytest.fixture(scope="module")
def merchant_client():
    from clients.http_client import HttpClient
    c = HttpClient()
    c.set_token(_login_token("merchant"))
    yield c
    c.set_token(None)
    c.close()


# ---------- Admin ERP endpoints ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_erp_admin_list_endpoints(admin_client, merchant_client):
    paths = [
        "/api/admin/erp/commission-settlement/list",
        "/api/admin/erp/deposit-management/list",
        "/api/admin/erp/financial-statement/list",
        "/api/admin/erp/platform-revenue/list",
        "/api/admin/erp/product-audit/list",
        "/api/admin/erp/product-category/list",
        "/api/admin/erp/product-price-monitor/list",
        "/api/admin/erp/product-quality/list",
        "/api/admin/erp/refund-management/list",
        "/api/admin/erp/shop-audit/list",
        "/api/admin/erp/shop-closure/list",
        "/api/admin/erp/shop-level/list",
        "/api/admin/erp/shop-qualification/list",
        "/api/admin/erp/shop-violation/list",
    ]
    for path in paths:
        r_admin = admin_client.get(path)
        b_admin = _json(r_admin)
        assert r_admin.status_code == 200
        assert b_admin.get("code") == 200
        assert b_admin.get("data") is None

        r_merchant = merchant_client.get(path)
        b_merchant = _json(r_merchant)
        assert r_merchant.status_code == 403
        assert b_merchant.get("code") == 403


# ---------- Merchant ERP endpoints ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_erp_merchant_endpoints_require_merchant_token(admin_client, merchant_client):
    cases = [
        "/api/merchant/erp/finance/reconciliation/list?merchantId=1",
        "/api/merchant/erp/inventory/page?merchantId=1",
        "/api/merchant/erp/purchase/supplier/page?merchantId=1",
        "/api/merchant/erp/warehouse/list?merchantId=1",
    ]
    for path in cases:
        r_merchant = merchant_client.get(path)
        b_merchant = _json(r_merchant)
        assert r_merchant.status_code == 200
        assert b_merchant.get("code") == 200
        assert b_merchant.get("data") is None

        r_admin = admin_client.get(path)
        b_admin = _json(r_admin)
        assert r_admin.status_code == 403
        assert b_admin.get("code") == 403


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_erp_merchant_missing_merchant_id_returns_500(merchant_client):
    for path in [
        "/api/merchant/erp/finance/reconciliation/list",
        "/api/merchant/erp/inventory/page",
        "/api/merchant/erp/purchase/supplier/page",
        "/api/merchant/erp/warehouse/list",
    ]:
        r = merchant_client.get(path)
        b = _json(r)
        assert r.status_code == 500
        assert b.get("code") == 500
