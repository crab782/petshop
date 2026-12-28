import pytest

MODULE = "exception"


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


# ---------- Admin-only endpoints ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_exception_audit_log_admin_endpoints(admin_client, user_client):
    paths = [
        "/api/exception/audit-log/list",
        "/api/exception/audit-log/1",
        "/api/exception/audit-log/sensitive",
        "/api/exception/audit-log/high-risk",
        "/api/exception/audit-log/statistics",
    ]
    for path in paths:
        r_admin = admin_client.get(path)
        b_admin = _json(r_admin)
        assert r_admin.status_code == 200
        assert b_admin.get("code") == 200
        assert b_admin.get("message") == "success"

        r_user = user_client.get(path)
        b_user = _json(r_user)
        assert r_user.status_code == 403
        assert b_user.get("code") == 403


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_exception_list_and_detail(admin_client):
    r_list = admin_client.get("/api/exception/list")
    b_list = _json(r_list)
    assert r_list.status_code == 200
    assert b_list.get("code") == 200
    assert isinstance(b_list.get("data"), dict)
    assert "list" in b_list.get("data", {})

    r_detail = admin_client.get("/api/exception/1")
    b_detail = _json(r_detail)
    assert r_detail.status_code == 200
    assert b_detail.get("code") == 500
    assert b_detail.get("message") == "异常记录不存在"

    for path in ["/api/exception/pending", "/api/exception/overdue"]:
        r = admin_client.get(path)
        b = _json(r)
        assert r.status_code == 200
        assert b.get("code") == 200
        assert isinstance(b.get("data"), list)

    r_stats = admin_client.get("/api/exception/statistics")
    b_stats = _json(r_stats)
    assert r_stats.status_code == 200
    assert b_stats.get("code") == 200
    assert isinstance(b_stats.get("data"), dict)

    r_prog = admin_client.get("/api/exception/1/progress")
    b_prog = _json(r_prog)
    assert r_prog.status_code == 200
    assert b_prog.get("code") == 200
    assert isinstance(b_prog.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_exception_rules(admin_client):
    for path in [
        "/api/exception/rule/1",
        "/api/exception/rule/list",
        "/api/exception/rule/active",
        "/api/exception/rule/1/statistics",
        "/api/exception/rule/ranking",
    ]:
        r = admin_client.get(path)
        b = _json(r)
        assert r.status_code == 200
        assert b.get("code") == 200

    r_versions = admin_client.get("/api/exception/rule/1/versions")
    b_versions = _json(r_versions)
    assert r_versions.status_code == 200
    assert b_versions.get("code") == 500
    assert b_versions.get("message") == "规则不存在"

    # create/upgrade succeed with empty body
    for method, path in [("POST", "/api/exception/rule"), ("POST", "/api/exception/rule/1/upgrade")]:
        if method == "POST":
            r = admin_client.post(path, json={})
        elif method == "PUT":
            r = admin_client.put(path, json={})
        else:
            r = admin_client.delete(path)
        b = _json(r)
        assert r.status_code == 200
        assert b.get("code") == 200
        assert b.get("data") is None

    # update/delete fail with business error
    r_put = admin_client.put("/api/exception/rule", json={})
    b_put = _json(r_put)
    assert r_put.status_code == 200
    assert b_put.get("code") == 500
    assert b_put.get("message") == "更新失败"

    r_del = admin_client.delete("/api/exception/rule/1")
    b_del = _json(r_del)
    assert r_del.status_code == 200
    assert b_del.get("code") == 500
    assert b_del.get("message") == "删除失败"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_exception_order_endpoints(admin_client, user_client):
    r_stats = admin_client.get("/api/exception/order/statistics")
    b_stats = _json(r_stats)
    assert r_stats.status_code == 200
    assert b_stats.get("code") == 200
    assert isinstance(b_stats.get("data"), dict)

    r_mine = user_client.get("/api/exception/order/my-exceptions")
    b_mine = _json(r_mine)
    assert r_mine.status_code == 200
    assert b_mine.get("code") == 200
    assert isinstance(b_mine.get("data"), list)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_exception_missing_required_params_returns_500(admin_client):
    cases = [
        ("POST", "/api/exception/1/assign"),
        ("POST", "/api/exception/1/resolve"),
        ("POST", "/api/exception/1/close"),
        ("POST", "/api/exception/1/escalate"),
        ("POST", "/api/exception/order/report"),
        ("POST", "/api/exception/order/1/handle"),
        ("POST", "/api/exception/order/1/compensate"),
        ("POST", "/api/exception/audit-log/export"),
        ("POST", "/api/exception/export"),
    ]
    for method, path in cases:
        if method == "POST":
            r = admin_client.post(path, json={})
        elif method == "PUT":
            r = admin_client.put(path, json={})
        else:
            r = admin_client.delete(path)
        b = _json(r)
        assert r.status_code == 500 or r.status_code == 400
        assert b.get("code") in (400, 500)
