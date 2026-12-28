import pytest

from config.settings import ADMIN_CREDENTIALS

MODULE = "orderhub"

ESCROW_ENDPOINTS = [
    ("GET", "/api/escrow/account"),
    ("GET", "/api/escrow/transactions"),
    ("POST", "/api/escrow/orders/1/confirm-receipt"),
    ("POST", "/api/escrow/orders/1/confirm-completion"),
    ("POST", "/api/escrow/orders/1/confirm-delivery"),
    ("GET", "/api/escrow/account/stats"),
]


def _json(resp):
    try:
        return resp.json()
    except Exception:
        return {}


def _request(client, method, path, **kwargs):
    if method == "GET":
        return client.get(path, **kwargs)
    return client.post(path, **kwargs)


def _login(client, path, payload):
    resp = client.post(path, json=payload)
    token = (_json(resp).get("data") or {}).get("token")
    assert token, f"登录失败: {path}"
    return token


@pytest.fixture(scope="module")
def admin_client(http_client):
    other = http_client.__class__()
    other.set_token(_login(other, "/api/auth/admin/login", {
        "username": ADMIN_CREDENTIALS["username"],
        "password": ADMIN_CREDENTIALS["password"],
    }))
    yield other
    other.set_token(None)
    other.close()


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_orderhub_unauthenticated_returns_401(http_client):
    for method, path in ESCROW_ENDPOINTS:
        r = _request(http_client, method, path)
        b = _json(r)
        assert r.status_code == 401
        assert b.get("code") == 401
        assert b.get("success") is False
        assert b.get("data") is None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_orderhub_get_endpoints_return_username_parse_error(admin_client):
    """当前 JWT 主体为用户名，EscrowController 按 Integer 解析导致 500。"""
    cases = [
        ("/api/escrow/account", "/api/escrow/account"),
        ("/api/escrow/transactions", "/api/escrow/transactions"),
        ("/api/escrow/account/stats", "/api/escrow/account/stats"),
    ]
    for path, _ in cases:
        r = admin_client.get(path)
        b = _json(r)
        assert r.status_code == 500
        assert b.get("code") == 500
        assert b.get("success") is False
        assert b.get("data") is None
        assert b.get("message") == 'An unexpected error occurred: For input string: "admin"'


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_orderhub_post_endpoints_return_username_parse_error(admin_client):
    for path in [
        "/api/escrow/orders/1/confirm-receipt",
        "/api/escrow/orders/1/confirm-completion",
        "/api/escrow/orders/1/confirm-delivery",
    ]:
        r = admin_client.post(path, json={})
        b = _json(r)
        assert r.status_code == 500
        assert b.get("code") == 500
        assert b.get("success") is False
        assert b.get("data") is None
        assert b.get("message") == 'An unexpected error occurred: For input string: "admin"'


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_orderhub_transactions_with_query_params_fails_after_binding(admin_client):
    """合法时间/分页/类型参数绑定成功，但随后用户名解析失败返回 500。"""
    r = admin_client.get(
        "/api/escrow/transactions",
        params={
            "startDate": "2026-01-01T00:00:00",
            "endDate": "2026-12-31T23:59:59",
            "transactionType": "TRANSFER_IN",
            "page": 0,
            "size": 20,
        },
    )
    b = _json(r)
    assert r.status_code == 500
    assert b.get("code") == 500
    assert b.get("message") == 'An unexpected error occurred: For input string: "admin"'
