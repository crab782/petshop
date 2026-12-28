import pytest

MODULE = "marketing"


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
def test_marketing_coupon_endpoints(user_client):
    # detail returns business error when coupon does not exist
    r = user_client.get("/api/v1/coupons/1")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 500
    assert b.get("message") == "优惠券不存在"

    # user coupon list returns null data
    r = user_client.get("/api/v1/coupons/user/1")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("data") is None

    # available requires params and returns 500 without them
    r = user_client.get("/api/v1/coupons/available")
    b = _json(r)
    assert r.status_code == 500
    assert b.get("code") == 500

    # claim requires userId param
    r = user_client.post("/api/v1/coupons/1/claim")
    b = _json(r)
    assert r.status_code == 500
    assert b.get("code") == 500


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_marketing_membership_endpoints(user_client):
    r = user_client.get("/api/v1/membership/levels")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "success"
    assert isinstance(b.get("data"), dict)

    r = user_client.get("/api/v1/membership/levels/active")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert isinstance(b.get("data"), list)

    for path in ["/api/v1/membership/level/1", "/api/v1/membership/benefits/1"]:
        r = user_client.get(path)
        b = _json(r)
        assert r.status_code == 200
        assert b.get("code") == 200
        assert b.get("data") is None

    # admin-only endpoints return validation error with empty body
    for path in ["/api/v1/membership/levels", "/api/v1/membership/points"]:
        r = user_client.post(path, json={})
        b = _json(r)
        assert r.status_code == 400
        assert b.get("code") == 400
        assert b.get("message") == "Validation failed"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_marketing_channel_endpoints(user_client):
    # list fails due to runtime error without proper context
    r = user_client.get("/api/admin/marketing-channels")
    b = _json(r)
    assert r.status_code == 500
    assert b.get("code") == 500

    r = user_client.get("/api/admin/marketing-channels/overview")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "success"
    assert b.get("data") is None
