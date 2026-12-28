import pytest

MODULE = "workflow"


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
def test_workflow_success(admin_client):
    r = admin_client.get("/api/workflow/definitions")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "success"
    assert isinstance(b.get("data"), list)

    r = admin_client.get("/api/workflow/tasks/pending")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("data") is None

    r = admin_client.get("/api/v1/approvals/pending/1")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert isinstance(b.get("data"), list)
