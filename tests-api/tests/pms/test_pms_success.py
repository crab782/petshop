import pytest

MODULE = "pms"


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
def test_pms_admin_endpoints_forbidden_for_admin_token(admin_client):
    for path in [
        "/api/admin/pms/dashboard/stats",
        "/api/admin/pms/dashboard/notifications",
        "/api/admin/pms/quality/reviews",
        "/api/admin/pms/quality/scores",
        "/api/admin/pms/resources/available",
        "/api/admin/pms/projects",
        "/api/admin/pms/appointment/overview",
    ]:
        r = admin_client.get(path)
        b = _json(r)
        assert r.status_code == 403
        assert b.get("code") == 403
