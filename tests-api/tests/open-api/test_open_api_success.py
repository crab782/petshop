import pytest

MODULE = "open-api"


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
def test_open_api_success_endpoints(admin_client):
    cases = [
        ("/api/v1/admin/api-applications", list),
        ("/api/v1/admin/api-applications/pending", list),
        ("/api/v1/admin/webhook-events", list),
        ("/api/v1/admin/webhook-events/failed", list),
        ("/api/v1/api-applications", list),
        ("/api/v1/api-applications/pending", list),
        ("/api/v1/admin/sdk-versions/language/java", list),
    ]
    for path, expected_type in cases:
        r = admin_client.get(path)
        b = _json(r)
        assert r.status_code == 200
        assert b.get("code") == 200
        assert b.get("message") == "success"
        assert isinstance(b.get("data"), expected_type)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_open_api_sdk_latest_returns_404(admin_client):
    r = admin_client.get("/api/v1/admin/sdk-versions/latest", params={"language": "java"})
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 404
    assert b.get("message") == "未找到该语言的 SDK 版本"
