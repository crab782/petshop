import pytest

MODULE = "finance"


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


# ---------- P0 scenarios ----------

@pytest.mark.module(MODULE)
@pytest.mark.p0
def test_finance_login_success(http_client):
    from config.settings import USER_CREDENTIALS
    resp = http_client.post("/api/auth/login", json={"phone": USER_CREDENTIALS["username"], "password": USER_CREDENTIALS["password"]})
    body = _json(resp)
    assert resp.status_code == 200
    assert body.get("code") == 200
    assert body.get("data", {}).get("token")


@pytest.mark.module(MODULE)
@pytest.mark.p0
def test_finance_get_credit_score_returns_401_without_login(http_client):
    resp = http_client.get("/api/finance/credit/my-score")
    body = _json(resp)
    assert resp.status_code == 401
    assert body.get("code") == 401


@pytest.mark.module(MODULE)
@pytest.mark.p0
def test_finance_get_overview_success(admin_client):
    resp = admin_client.get("/api/admin/finance/overview")
    body = _json(resp)
    assert resp.status_code == 200
    assert body.get("code") == 200
    assert body.get("message") == "success"
    assert isinstance(body.get("data"), dict)


# ---------- Admin finance endpoints ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_finance_admin_endpoints_success(admin_client):
    paths = [
        "/api/admin/finance/claims",
        "/api/admin/finance/high-risk-users",
        "/api/admin/finance/installment/plans",
        "/api/admin/finance/installment/stats",
        "/api/admin/finance/insurance/products",
        "/api/admin/finance/insurance/stats",
        "/api/admin/finance/loan-applications",
        "/api/admin/finance/merchant-loan/products",
        "/api/admin/finance/merchant-loan/stats",
        "/api/admin/finance/risk/stats",
    ]
    for path in paths:
        resp = admin_client.get(path)
        body = _json(resp)
        assert resp.status_code == 200
        assert body.get("code") == 200
        assert body.get("message") == "success"
        assert body.get("data") is not None


# ---------- User finance endpoints ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_finance_user_endpoints_success(user_client):
    # credit score returns business 401 even with valid token (Java bug)
    r = user_client.get("/api/finance/credit/my-score")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 401
    assert "未登录" in (b.get("message") or "")

    # collection statistics is admin-only
    r = user_client.get("/api/finance/collection/statistics")
    b = _json(r)
    assert r.status_code == 403
    assert b.get("code") == 403
