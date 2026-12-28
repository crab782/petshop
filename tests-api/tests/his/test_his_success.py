import pytest

MODULE = "his"


def _json(resp):
    try:
        return resp.json()
    except Exception:
        return {}


@pytest.fixture(scope="module")
def merchant_client():
    from clients.http_client import HttpClient
    from clients.auth_client import AuthClient
    c = HttpClient()
    ac = AuthClient(c)
    _, token = ac.login_merchant("13912340001", "123456")
    if not token:
        pytest.skip("无法获取商家 token")
    c.set_token(token)
    yield c
    c.set_token(None)
    c.close()


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_his_drug_endpoints(merchant_client):
    for path in [
        "/api/merchant/his/drug-categories",
        "/api/merchant/his/drugs",
        "/api/merchant/his/surgery-rooms",
        "/api/merchant/his/surgery-appointments",
        "/api/merchant/his/surgery-records",
        "/api/merchant/his/surgery-instruments",
        "/api/merchant/his/disinfection-records",
        "/api/merchant/his/surgery-stats",
    ]:
        r = merchant_client.get(path)
        b = _json(r)
        assert r.status_code == 200
        assert b.get("code") == 200
        assert b.get("data") is None

    # detail endpoints with id=1 also succeed
    r = merchant_client.get("/api/merchant/his/drugs/1")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_his_prescription_endpoints(merchant_client):
    r = merchant_client.get("/api/prescriptions/pending")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert isinstance(b.get("data"), list)

    r = merchant_client.get("/api/prescriptions/1/status")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert isinstance(b.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_his_missing_required_params_returns_500(merchant_client):
    cases = [
        ("GET", "/api/merchant/his/drugs/low-stock"),
        ("GET", "/api/merchant/his/drugs/expiring"),
        ("GET", "/api/merchant/his/drugs/expired"),
        ("GET", "/api/merchant/his/drugs/stats"),
        ("GET", "/api/merchant/medical-records/list"),
        ("GET", "/api/merchant/medical-records/statistics"),
        ("GET", "/api/merchant/treatments/fees/statistics/total"),
    ]
    for method, path in cases:
        r = merchant_client.get(path)
        b = _json(r)
        assert r.status_code == 500
        assert b.get("code") == 500
