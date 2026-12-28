import pytest

MODULE = "promotion"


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
def test_promotion_flash_sales(admin_client):
    r = admin_client.get("/api/admin/flash-sales")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "success"
    assert isinstance(b.get("data"), dict)
