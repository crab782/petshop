import pytest

MODULE = "crm"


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


# ---------- Admin CRM stable GET endpoints ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_crm_admin_member_and_reputation_endpoints(admin_client, merchant_client):
    cases = [
        "/api/admin/crm/members/benefits",
        "/api/admin/crm/members/levels",
        "/api/admin/crm/members/statistics",
        "/api/admin/crm/reputation/incentives",
    ]
    for path in cases:
        r_admin = admin_client.get(path)
        b_admin = _json(r_admin)
        assert r_admin.status_code == 200
        assert b_admin.get("code") == 200
        assert b_admin.get("message") == "success"
        assert b_admin.get("data") is None

        # These endpoints are not role-protected in current runtime; any authenticated token gets the same response.
        r_merchant = merchant_client.get(path)
        b_merchant = _json(r_merchant)
        assert r_merchant.status_code == 200
        assert b_merchant.get("code") == 200


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_crm_admin_reputation_statistics(admin_client):
    r = admin_client.get("/api/admin/crm/reputation/statistics")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "success"
    assert isinstance(b.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_crm_admin_service_scripts_active(admin_client):
    r = admin_client.get("/api/admin/crm/service/scripts/active")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "success"
    assert isinstance(b.get("data"), list)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_crm_admin_service_agents_active_available_statistics(admin_client):
    for path in [
        "/api/admin/crm/service/agents/active",
        "/api/admin/crm/service/agents/available",
    ]:
        r = admin_client.get(path)
        b = _json(r)
        assert r.status_code == 200
        assert b.get("code") == 200
        assert b.get("message") == "success"
        assert isinstance(b.get("data"), list)

    r = admin_client.get("/api/admin/crm/service/agents/statistics")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "success"
    assert isinstance(b.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_crm_admin_service_satisfaction_overview(admin_client):
    r = admin_client.get("/api/admin/crm/service/satisfaction/overview")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "success"
    assert isinstance(b.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_crm_admin_satisfaction_survey_platform_list_and_active(admin_client):
    r_list = admin_client.get("/api/admin/satisfaction-survey/platform")
    b_list = _json(r_list)
    assert r_list.status_code == 200
    assert b_list.get("code") == 200
    assert b_list.get("message") == "success"
    assert isinstance(b_list.get("data"), dict)
    assert b_list["data"].get("records") == []

    r_active = admin_client.get("/api/admin/satisfaction-survey/platform/active")
    b_active = _json(r_active)
    assert r_active.status_code == 200
    assert b_active.get("code") == 200
    assert b_active.get("message") == "success"
    assert isinstance(b_active.get("data"), list)


# ---------- Merchant CRM stable GET endpoints ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_crm_merchant_customers_service_requests_surveys_campaigns(merchant_client, admin_client):
    for path in [
        "/api/merchant/crm/customers",
        "/api/merchant/crm/service/requests",
        "/api/merchant/crm/service/surveys",
        "/api/merchant/crm/marketing/campaigns",
    ]:
        r_merchant = merchant_client.get(path)
        b_merchant = _json(r_merchant)
        assert r_merchant.status_code == 200
        assert b_merchant.get("code") == 200
        assert b_merchant.get("message") == "success"
        assert b_merchant.get("data") is None

        r_admin = admin_client.get(path)
        b_admin = _json(r_admin)
        assert r_admin.status_code in (401, 403)
        assert b_admin.get("code") in (401, 403)


# ---------- Auth boundaries ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_crm_admin_endpoints_reachable_by_authenticated_users(merchant_client, user_client):
    for path in [
        "/api/admin/crm/members/benefits",
        "/api/admin/crm/reputation/statistics",
        "/api/admin/satisfaction-survey/platform",
    ]:
        for client in (merchant_client, user_client):
            r = client.get(path)
            b = _json(r)
            assert r.status_code == 200
            assert b.get("code") == 200


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_crm_merchant_endpoints_forbidden_for_user(user_client):
    for path in [
        "/api/merchant/crm/customers",
        "/api/merchant/crm/service/requests",
    ]:
        r = user_client.get(path)
        b = _json(r)
        assert r.status_code in (401, 403)
        assert b.get("code") in (401, 403)
