import pytest

MODULE = "integration"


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
def test_integration_success_endpoints(admin_client):
    cases = [
        ("/api/map/provider-status", None),
        ("/api/integration/tool/available", list),
        ("/api/integration/tool/status/http", bool),
        ("/api/integration/tool/config/http", dict),
        ("/api/logistics/providers", list),
        ("/api/logistics/health", list),
        ("/api/payment/methods", list),
    ]
    for path, expected_type in cases:
        r = admin_client.get(path)
        b = _json(r)
        assert r.status_code == 200
        assert b.get("code") == 200
        assert b.get("message") == "success"
        if expected_type is not None:
            assert isinstance(b.get("data"), expected_type)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_integration_map_route(admin_client):
    r = admin_client.post("/api/map/route", json={})
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert isinstance(b.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_integration_missing_required_params_returns_500(admin_client):
    cases = [
        ("GET", "/api/map/places"),
        ("GET", "/api/map/geocoding"),
        ("POST", "/api/payment/close"),
    ]
    for method, path in cases:
        if method == "GET":
            r = admin_client.get(path)
        else:
            r = admin_client.post(path, json={})
        b = _json(r)
        assert r.status_code == 500
        assert b.get("code") == 500


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_integration_unauthenticated_returns_401(http_client):
    r = http_client.get("/api/map/provider-status")
    b = _json(r)
    assert r.status_code == 401
    assert b.get("code") == 401
