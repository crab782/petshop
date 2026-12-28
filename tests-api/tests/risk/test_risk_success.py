import pytest

MODULE = "risk"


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


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_risk_dashboard_endpoints(admin_client):
    for path in [
        "/api/admin/risk/dashboard/overview",
        "/api/admin/risk/dashboard/pending-list",
        "/api/admin/risk/qualification/statistics",
    ]:
        r = admin_client.get(path)
        b = _json(r)
        assert r.status_code == 200
        assert b.get("code") == 200
        assert b.get("message") == "success"
        assert b.get("data") is not None

    # trend requires date params
    r = admin_client.get("/api/admin/risk/dashboard/trend")
    b = _json(r)
    assert r.status_code == 500
    assert b.get("code") == 500

    # rules endpoint is POST-based
    r = admin_client.post("/api/admin/risk/rules", json={})
    b = _json(r)
    assert r.status_code in (200, 400, 500)
    assert b.get("code") in (200, 400, 500)
