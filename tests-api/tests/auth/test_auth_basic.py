import pytest

@pytest.mark.auth
@pytest.mark.p0
def test_login_missing_credentials(http_client):
    resp = http_client.post("/api/auth/login", json={})
    assert resp.status_code >= 400

@pytest.mark.auth
@pytest.mark.p0
def test_invalid_token_rejected(http_client):
    http_client.set_token("invalid.token.value")
    resp = http_client.get("/api/auth/me")
    http_client.set_token(None)
    assert resp.status_code in (401, 403, 404)
