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
    assert b_list.get("message") == "Product not found"
    assert isinstance(b_list.get("data"), list)

    r_detail = user_client.get("/api/products/1")
    b_detail = _json(r_detail)
    assert r_detail.status_code == 404
    assert b_detail.get("code") == 404
    assert b_detail.get("message") == "error"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_core_user_cart(user_client, admin_client):
    r_user = user_client.get("/api/user/cart")
    b_user = _json(r_user)
    assert r_user.status_code == 200
    assert b_user.get("code") == 200
    assert b_user.get("message") == "success"
    assert isinstance(b_user.get("data"), list)


# ---------- Admin-only endpoints ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_core_admin_trade_modes_and_delivery_methods(admin_client, user_client):
    for path, message in [
        ("/api/admin/trade-modes", "交易模式名称不能为空"),
        ("/api/admin/delivery-methods", "配送方式名称不能为空"),
    ]:
        r_admin = admin_client.get(path)
        b_admin = _json(r_admin)
        assert r_admin.status_code == 200
        assert b_admin.get("code") == 200
        assert b_admin.get("message") == message
        assert isinstance(b_admin.get("data"), list)

        r_user = user_client.get(path)
        b_user = _json(r_user)
        assert r_user.status_code == 403
        assert b_user.get("code") == 403


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_core_admin_adoption_pets(admin_client, user_client):
    r_admin = admin_client.get("/api/admin/adoption-pets")
    b_admin = _json(r_admin)
    assert r_admin.status_code == 200
    assert b_admin.get("code") == 200
    assert b_admin.get("message") == "success"
    assert isinstance(b_admin.get("data"), dict)
    assert isinstance(b_admin["data"].get("data"), list)

    r_user = user_client.get("/api/admin/adoption-pets")
    b_user = _json(r_user)
    assert r_user.status_code == 403
    assert b_user.get("code") == 403


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_core_admin_qualification_audits(admin_client):
    r = admin_client.get("/api/admin/operations/qualification-audits")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "获取资质审核列表成功"
    assert isinstance(b.get("data"), list)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_core_admin_message_templates_and_refund_list(admin_client):
    r_templates = admin_client.get("/api/message-templates")
    b_templates = _json(r_templates)
    assert r_templates.status_code == 200
    assert b_templates.get("code") == 200
    assert b_templates.get("message") == "success"
    assert isinstance(b_templates.get("data"), list)

    r_refunds = admin_client.get("/api/refund/list")
    b_refunds = _json(r_refunds)
    assert r_refunds.status_code == 200
    assert b_refunds.get("code") == 200
    assert b_refunds.get("message") == "success"
    assert isinstance(b_refunds.get("data"), list)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_core_admin_refund_stats_requires_start_time(admin_client):
    r = admin_client.get("/api/refund/stats")
    b = _json(r)
    assert r.status_code == 500
    assert b.get("code") == 500


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_core_admin_gray_release(admin_client):
    r_list = admin_client.get("/api/v1/gray-release")
    b_list = _json(r_list)
    assert r_list.status_code == 200
    assert b_list.get("code") == 200
    assert b_list.get("data") is None

    r_create = admin_client.post("/api/v1/gray-release", json={})
    b_create = _json(r_create)
    assert r_create.status_code == 200
    assert b_create.get("code") == 200
    assert b_create.get("data") is None

    r_detail = admin_client.get("/api/v1/gray-release/1")
    b_detail = _json(r_detail)
    assert r_detail.status_code == 200
    assert b_detail.get("code") == 200
    assert b_detail.get("data") is None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_core_admin_trade_modes_create_validation(admin_client):
    r = admin_client.post("/api/admin/trade-modes", json={})
    b = _json(r)
    assert r.status_code == 400
    assert b.get("code") == 400


# ---------- Merchant endpoints ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_core_merchant_services_and_product_specs(merchant_client):
    r_services = merchant_client.get("/api/merchant/services")
    b_services = _json(r_services)
    assert r_services.status_code == 200
    assert b_services.get("code") == 200
    assert b_services.get("message") == "success"
    assert isinstance(b_services.get("data"), list)

    r_specs = merchant_client.get("/api/merchant/product-specs")
    b_specs = _json(r_specs)
    assert r_specs.status_code == 200
    assert b_specs.get("code") == 200
    assert b_specs.get("message") == "success"
    assert isinstance(b_specs.get("data"), list)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_core_merchant_permissions_and_shop_info(merchant_client):
    r_perms = merchant_client.get("/api/merchant/permissions/system")
    b_perms = _json(r_perms)
    assert r_perms.status_code == 200
    assert b_perms.get("code") == 200
    assert b_perms.get("message") == "success"
    assert isinstance(b_perms.get("data"), list)

    r_shop = merchant_client.get("/api/merchant/shop/info")
    b_shop = _json(r_shop)
    assert r_shop.status_code == 200
    assert b_shop.get("code") == 200
    assert b_shop.get("message") == "success"
    assert isinstance(b_shop.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_core_merchant_roles_staff_shop_permission_restrictions(merchant_client):
    for path in ["/api/merchant/roles", "/api/merchant/staff", "/api/merchant/permissions"]:
        r = merchant_client.get(path)
        b = _json(r)
        assert r.status_code == 403
        assert b.get("code") == 403
        assert b.get("message") == "用户类型不正确"

    r_shop = merchant_client.get("/api/merchant/shop")
    b_shop = _json(r_shop)
    assert r_shop.status_code == 500
    assert b_shop.get("code") == 500
