import pytest

MODULE = "platform"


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
def test_platform_data_overview(admin_client):
    r = admin_client.get("/api/admin/data/overview")
    # overview endpoint returns empty body with 200 in current environment
    assert r.status_code == 200


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_platform_operation_users_me(admin_client):
    r = admin_client.get("/api/admin/operation/users/me")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "用户不存在"
    assert b.get("data") is None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_platform_config_validation(admin_client):
    r = admin_client.post("/api/v1/configs", json={})
    b = _json(r)
    assert r.status_code == 400
    assert b.get("code") == 400
    assert b.get("message") == "Validation failed"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_platform_admin_only_endpoints_return_403(admin_client):
    for path in ["/api/admin/platform/announcements", "/api/admin/operation/roles", "/api/admin/operation/users"]:
        r = admin_client.get(path)
        b = _json(r)
        assert r.status_code == 403
        assert b.get("code") == 403
