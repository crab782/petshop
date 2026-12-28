"""security 模块功能测试。"""
from __future__ import annotations

import pytest

from config.settings import ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS

MODULE = "security"


def _json(resp):
    try:
        return resp.json()
    except Exception:
        return {}


def _login(client, path, payload):
    resp = client.post(path, json=payload)
    token = (_json(resp).get("data") or {}).get("token")
    assert token, f"登录失败: {path} {resp.text[:120]}"
    return token


@pytest.fixture(scope="module")
def admin_client(http_client):
    other = http_client.__class__()
    other.set_token(_login(other, "/api/auth/admin/login", {
        "username": ADMIN_CREDENTIALS["username"], "password": ADMIN_CREDENTIALS["password"],
    }))
    yield other
    other.set_token(None)
    other.close()


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_admin_login_success(http_client):
    resp = http_client.post("/api/auth/admin/login", json={
        "username": ADMIN_CREDENTIALS["username"], "password": ADMIN_CREDENTIALS["password"],
    })
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert (_json(resp).get("data") or {}).get("token")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_admin_login_bad_credentials(http_client):
    resp = http_client.post("/api/auth/admin/login", json={
        "username": ADMIN_CREDENTIALS["username"], "password": "wrong-password",
    })
    assert resp.status_code == 401
    body = _json(resp)
    assert body.get("code") == 401
    assert body.get("message") == "Bad credentials"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_admin_userinfo_returns_not_found(admin_client):
    resp = admin_client.get("/api/auth/userinfo")
    assert resp.status_code == 401
    body = _json(resp)
    assert body.get("code") == 401
    assert body.get("message") == "User not found"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_logout_success(admin_client):
    resp = admin_client.post("/api/auth/logout")
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert body.get("message") == "Logout successful"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_login_success(http_client):
    resp = http_client.post("/api/auth/merchant/login", json={
        "username": MERCHANT_CREDENTIALS["username"], "password": MERCHANT_CREDENTIALS["password"],
    })
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert (_json(resp).get("data") or {}).get("token")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_send_verify_code_missing_email(http_client):
    resp = http_client.post("/api/auth/sendVerifyCode", json={})
    assert resp.status_code == 400
    body = _json(resp)
    assert body.get("code") == 400
    assert body.get("message") == "Email is required"
