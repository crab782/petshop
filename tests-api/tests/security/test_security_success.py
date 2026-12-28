import pytest

MODULE = "security"


def _json(resp):
    try:
        return resp.json()
    except Exception:
        return {}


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


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_security_userinfo(user_client):
    r = user_client.get("/api/auth/userinfo")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "success"
    assert isinstance(b.get("data"), dict)
    assert b.get("data", {}).get("username") == "用户一"
