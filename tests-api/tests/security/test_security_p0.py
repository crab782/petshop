import pytest

from config.settings import USER_CREDENTIALS


@pytest.mark.security
@pytest.mark.module("security")
@pytest.mark.priority("P0")
@pytest.mark.api_id("API-SEC-0005")
@pytest.mark.scenario_id("SC-GEN-0006")
@pytest.mark.purpose("Missing login credentials are rejected")
def test_api_sec_0005_login_missing_credentials(http_client):
    resp = http_client.post("/api/auth/login", json={})
    assert resp.status_code == 400


@pytest.mark.security
@pytest.mark.module("security")
@pytest.mark.priority("P0")
@pytest.mark.api_id("API-SEC-0005")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("Invalid credentials are rejected")
def test_api_sec_0005_login_invalid_credentials(http_client):
    resp = http_client.post(
        "/api/auth/login",
        json={"phone": "00000000000", "password": "wrong-password"},
    )
    assert resp.status_code in (400, 401)


@pytest.mark.security
@pytest.mark.module("security")
@pytest.mark.priority("P0")
@pytest.mark.api_id("API-SEC-0005")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("Valid login returns token")
def test_api_sec_0005_login_valid(http_client, auth_client):
    _, token = auth_client.login_user(
        USER_CREDENTIALS["username"], USER_CREDENTIALS["password"]
    )
    if not token:
        pytest.skip("Valid test credentials are not available")
    assert isinstance(token, str) and len(token) > 0


@pytest.mark.security
@pytest.mark.module("security")
@pytest.mark.priority("P0")
@pytest.mark.api_id("API-SEC-0008")
@pytest.mark.scenario_id("SC-GEN-0002")
@pytest.mark.purpose("Unauthenticated userinfo is rejected")
def test_api_sec_0008_userinfo_unauthenticated(http_client):
    http_client.set_token(None)
    resp = http_client.get("/api/auth/userinfo")
    assert resp.status_code in (401, 403)


@pytest.mark.security
@pytest.mark.module("security")
@pytest.mark.priority("P0")
@pytest.mark.api_id("API-SEC-0008")
@pytest.mark.scenario_id("SC-GEN-0003")
@pytest.mark.purpose("Invalid token is rejected")
def test_api_sec_0008_userinfo_invalid_token(http_client):
    http_client.set_token("invalid.token.value")
    resp = http_client.get("/api/auth/userinfo")
    http_client.set_token(None)
    assert resp.status_code in (401, 403)


@pytest.mark.security
@pytest.mark.module("security")
@pytest.mark.priority("P0")
@pytest.mark.api_id("API-SEC-0006")
@pytest.mark.scenario_id("SC-GEN-0006")
@pytest.mark.purpose("Registration missing phone is rejected")
def test_api_sec_0006_register_missing_phone(http_client):
    resp = http_client.post("/api/auth/register", json={"password": "123456"})
    assert resp.status_code == 400


@pytest.mark.security
@pytest.mark.module("security")
@pytest.mark.priority("P0")
@pytest.mark.api_id("API-SEC-0011")
@pytest.mark.scenario_id("SC-GEN-0006")
@pytest.mark.purpose("Send verify code missing phone is rejected")
def test_api_sec_0011_send_verify_code_missing_phone(http_client):
    resp = http_client.post("/api/auth/sendVerifyCode", json={})
    assert resp.status_code >= 400


@pytest.mark.security
@pytest.mark.module("security")
@pytest.mark.priority("P0")
@pytest.mark.api_id("API-SEC-0004")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("Logout endpoint is reachable")
def test_api_sec_0004_logout(http_client):
    resp = http_client.get("/logout")
    assert resp.status_code in (200, 302, 303, 500)
