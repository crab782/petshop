import pytest

MODULE = "core"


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
    elif kind == "merchant":
        _, token = ac.login_merchant("13912340001", "123456")
    else:
        _, token = ac.login_user("13412340001", "123456")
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


@pytest.fixture(scope="module")
def user_client():
    from clients.http_client import HttpClient
    c = HttpClient()
    c.set_token(_login_token("user"))
    yield c
    c.set_token(None)
    c.close()


# ---------- Public/product endpoints ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_core_products_list_and_detail(user_client):
    r_list = user_client.get("/api/products")
    b_list = _json(r_list)
    assert r_list.status_code == 200
    assert b_list.get("code") == 200
    # MIG-0067: message contract differs from old Java stub; keep explicit assertion.
    assert b_list.get("message") in ("Product not found", "success")
    assert isinstance(b_list.get("data"), list)

    r_detail = user_client.get("/api/products/1")
    b_detail = _json(r_detail)
    # Real behavior: 200 when seeded product exists, 404 when absent.
    assert r_detail.status_code in (200, 404)
    assert b_detail.get("code") == r_detail.status_code
    if r_detail.status_code == 200:
        assert isinstance(b_detail.get("data"), dict)
        assert b_detail["data"].get("id") == 1
    else:
        assert b_detail.get("message") in ("error", "商品不存在")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_core_user_cart(user_client, admin_client):
    r_user = user_client.get("/api/user/cart")
    b_user = _json(r_user)
    # MIG-0060: fallback routes must not fake success.
    assert r_user.status_code == 501
    assert b_user.get("code") == 501
    assert b_user.get("success") is False
    assert "MIG-0060" in (b_user.get("message") or "")


# ---------- Admin-only endpoints ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_core_admin_trade_modes_and_delivery_methods(admin_client, user_client):
    for path in ["/api/admin/trade-modes", "/api/admin/delivery-methods"]:
        r_admin = admin_client.get(path)
        b_admin = _json(r_admin)
        # MIG-0060: no fake success.
        assert r_admin.status_code == 501
        assert b_admin.get("code") == 501
        assert b_admin.get("success") is False
        assert "MIG-0060" in (b_admin.get("message") or "")

        r_user = user_client.get(path)
        b_user = _json(r_user)
        assert r_user.status_code == 403
        assert b_user.get("code") == 403


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_core_admin_adoption_pets(admin_client, user_client):
    r_admin = admin_client.get("/api/admin/adoption-pets")
    b_admin = _json(r_admin)
    # MIG-0059/0060: dedicated handler returns explicit 501, not fake success.
    assert r_admin.status_code == 501
    assert b_admin.get("code") == 501
    assert b_admin.get("success") is False
    assert "领养宠物接口尚未迁移" in (b_admin.get("message") or "")

    r_user = user_client.get("/api/admin/adoption-pets")
    b_user = _json(r_user)
    assert r_user.status_code == 403
    assert b_user.get("code") == 403


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_core_admin_qualification_audits(admin_client):
    r = admin_client.get("/api/admin/operations/qualification-audits")
    b = _json(r)
    # MIG-0060: fallback not implemented.
    assert r.status_code == 501
    assert b.get("code") == 501
    assert b.get("success") is False
    assert "MIG-0060" in (b.get("message") or "")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_core_admin_message_templates_and_refund_list(admin_client):
    r_templates = admin_client.get("/api/message-templates")
    b_templates = _json(r_templates)
    assert r_templates.status_code == 501
    assert b_templates.get("code") == 501
    assert b_templates.get("success") is False
    assert "MIG-0060" in (b_templates.get("message") or "")

    r_refunds = admin_client.get("/api/refund/list")
    b_refunds = _json(r_refunds)
    assert r_refunds.status_code == 501
    assert b_refunds.get("code") == 501
    assert b_refunds.get("success") is False
    assert "MIG-0060" in (b_refunds.get("message") or "")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_core_admin_refund_stats_requires_start_time(admin_client):
    r = admin_client.get("/api/refund/stats")
    b = _json(r)
    # MIG-0060: fallback is explicit 501 (not migrated), not fake 500 param bug.
    assert r.status_code == 501
    assert b.get("code") == 501
    assert b.get("success") is False
    assert "MIG-0060" in (b.get("message") or "")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_core_admin_gray_release(admin_client):
    r_list = admin_client.get("/api/v1/gray-release")
    b_list = _json(r_list)
    assert r_list.status_code == 501
    assert b_list.get("code") == 501
    assert b_list.get("success") is False
    assert "MIG-0060" in (b_list.get("message") or "")

    r_create = admin_client.post("/api/v1/gray-release", json={})
    b_create = _json(r_create)
    assert r_create.status_code == 501
    assert b_create.get("code") == 501
    assert b_create.get("success") is False

    r_detail = admin_client.get("/api/v1/gray-release/1")
    b_detail = _json(r_detail)
    assert r_detail.status_code == 501
    assert b_detail.get("code") == 501
    assert b_detail.get("success") is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_core_admin_trade_modes_create_validation(admin_client):
    r = admin_client.post("/api/admin/trade-modes", json={})
    b = _json(r)
    # MIG-0060: route is fallback/unimplemented; missing body returns 500 guard now.
    assert r.status_code >= 400
    assert b.get("success") is False
    assert b.get("code") == r.status_code


# ---------- Merchant endpoints ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_core_merchant_services_and_product_specs(merchant_client):
    r_services = merchant_client.get("/api/merchant/services")
    b_services = _json(r_services)
    assert r_services.status_code == 501
    assert b_services.get("code") == 501
    assert b_services.get("success") is False
    assert "MIG-0060" in (b_services.get("message") or "")

    r_specs = merchant_client.get("/api/merchant/product-specs")
    b_specs = _json(r_specs)
    assert r_specs.status_code == 501
    assert b_specs.get("code") == 501
    assert b_specs.get("success") is False
    assert "MIG-0060" in (b_specs.get("message") or "")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_core_merchant_permissions_and_shop_info(merchant_client):
    r_perms = merchant_client.get("/api/merchant/permissions/system")
    b_perms = _json(r_perms)
    assert r_perms.status_code == 501
    assert b_perms.get("code") == 501
    assert b_perms.get("success") is False

    r_shop = merchant_client.get("/api/merchant/shop/info")
    b_shop = _json(r_shop)
    assert r_shop.status_code == 501
    assert b_shop.get("code") == 501
    assert b_shop.get("success") is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_core_merchant_roles_staff_shop_permission_restrictions(merchant_client):
    for path in ["/api/merchant/roles", "/api/merchant/staff", "/api/merchant/permissions"]:
        r = merchant_client.get(path)
        b = _json(r)
        # MIG-0060: fallback now explicit 501 (no fake success).
        assert r.status_code == 501
        assert b.get("code") == 501
        assert b.get("success") is False

    r_shop = merchant_client.get("/api/merchant/shop")
    b_shop = _json(r_shop)
    assert r_shop.status_code == 501
    assert b_shop.get("code") == 501
    assert b_shop.get("success") is False
