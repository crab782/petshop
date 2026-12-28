import time

import pytest

from config.settings import MERCHANT_CREDENTIALS


@pytest.mark.merchant
@pytest.mark.module("merchant")
@pytest.mark.priority("P0")
@pytest.mark.api_id("API-MER-0001")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("Valid merchant login returns token")
def test_merchant_login_success(http_client):
    resp = http_client.post(
        "/api/auth/merchant/login",
        json={"phone": MERCHANT_CREDENTIALS["username"], "password": MERCHANT_CREDENTIALS["password"]},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body.get("code") == 200
    assert body.get("data", {}).get("token")


@pytest.mark.merchant
@pytest.mark.module("merchant")
@pytest.mark.priority("P0")
@pytest.mark.api_id("API-MER-0002")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("Logout merchant with valid token returns success")
def test_merchant_logout_success(http_client):
    login = http_client.post(
        "/api/auth/merchant/login",
        json={"phone": MERCHANT_CREDENTIALS["username"], "password": MERCHANT_CREDENTIALS["password"]},
    )
    token = login.json().get("data", {}).get("token")
    http_client.set_token(token)
    try:
        resp = http_client.post("/api/auth/merchant/logout")
        assert resp.status_code == 200
        body = resp.json()
        assert body.get("code") == 200
    finally:
        http_client.set_token(None)