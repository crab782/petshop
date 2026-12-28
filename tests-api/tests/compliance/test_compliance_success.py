import pytest

MODULE = "compliance"


def _json(resp):
    try:
        return resp.json()
    except Exception:
        return {}


def _admin_token():
    from clients.http_client import HttpClient
    from clients.auth_client import AuthClient
    c = HttpClient()
    ac = AuthClient(c)
    _, token = ac.login_admin("admin", "123456")
    c.close()
    if not token:
        pytest.skip("无法获取管理员 token")
    return token


def _user_token():
    from clients.http_client import HttpClient
    from clients.auth_client import AuthClient
    c = HttpClient()
    ac = AuthClient(c)
    _, token = ac.login_user("13412340001", "123456")
    c.close()
    if not token:
        pytest.skip("无法获取用户 token")
    return token


@pytest.fixture(scope="module")
def admin_client():
    from clients.http_client import HttpClient
    c = HttpClient()
    c.set_token(_admin_token())
    yield c
    c.set_token(None)
    c.close()


@pytest.fixture(scope="module")
def user_client():
    from clients.http_client import HttpClient
    c = HttpClient()
    c.set_token(_user_token())
    yield c
    c.set_token(None)
    c.close()


# ---------- ComplianceController (/api/v1/compliance) ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_compliance_check_returns_success_null(admin_client):
    resp = admin_client.post("/api/v1/compliance/check", json={})
    body = _json(resp)
    assert resp.status_code == 200
    assert body.get("code") == 200
    assert body.get("data") is None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_compliance_report_admin_success_user_forbidden(admin_client, user_client):
    r_admin = admin_client.post("/api/v1/compliance/report", json={})
    b_admin = _json(r_admin)
    assert r_admin.status_code == 200
    assert b_admin.get("code") == 200
    assert b_admin.get("data") is None

    r_user = user_client.post("/api/v1/compliance/report", json={})
    b_user = _json(r_user)
    assert r_user.status_code == 403
    assert b_user.get("code") == 403


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_compliance_region_returns_success_null(user_client):
    resp = user_client.get("/api/v1/compliance/region/CN")
    body = _json(resp)
    assert resp.status_code == 200
    assert body.get("code") == 200
    assert body.get("data") is None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_compliance_update_config_admin_success_user_forbidden(admin_client, user_client):
    r_admin = admin_client.put("/api/v1/compliance/1", params={"rules": "{}"})
    b_admin = _json(r_admin)
    assert r_admin.status_code == 200
    assert b_admin.get("code") == 200
    assert b_admin.get("data") is None

    r_user = user_client.put("/api/v1/compliance/1", params={"rules": "{}"})
    b_user = _json(r_user)
    assert r_user.status_code == 403
    assert b_user.get("code") == 403


# ---------- CompliancePolicyController (/api/admin/operations/compliance-policies) ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_compliance_policies_admin_list_and_detail(admin_client):
    r_list = admin_client.get("/api/admin/operations/compliance-policies")
    b_list = _json(r_list)
    assert r_list.status_code == 200
    assert b_list.get("code") == 200
    assert isinstance(b_list.get("data"), list)

    r_detail = admin_client.get("/api/admin/operations/compliance-policies/1")
    b_detail = _json(r_detail)
    assert r_detail.status_code == 200
    assert b_detail.get("code") == 200
    assert b_detail.get("data") is None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_compliance_policies_crud_admin(admin_client):
    r_create = admin_client.post("/api/admin/operations/compliance-policies", json={})
    b_create = _json(r_create)
    assert r_create.status_code == 200
    assert b_create.get("code") == 200
    assert b_create.get("message") == "合规政策创建成功"

    r_update = admin_client.put("/api/admin/operations/compliance-policies/1", json={})
    b_update = _json(r_update)
    assert r_update.status_code == 200
    assert b_update.get("code") == 200
    assert b_update.get("message") == "合规政策更新成功"

    r_delete = admin_client.delete("/api/admin/operations/compliance-policies/1")
    b_delete = _json(r_delete)
    assert r_delete.status_code == 200
    assert b_delete.get("code") == 200
    assert b_delete.get("message") == "合规政策删除成功"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_compliance_policies_type_publish_latest_batch(admin_client):
    r_type = admin_client.get("/api/admin/operations/compliance-policies/type/PRIVACY")
    b_type = _json(r_type)
    assert r_type.status_code == 200
    assert b_type.get("code") == 200
    assert isinstance(b_type.get("data"), list)

    r_publish = admin_client.post("/api/admin/operations/compliance-policies/1/publish")
    b_publish = _json(r_publish)
    assert r_publish.status_code == 200
    assert b_publish.get("code") == 200
    assert b_publish.get("message") == "合规政策发布成功"

    r_latest = admin_client.get("/api/admin/operations/compliance-policies/latest/PRIVACY")
    b_latest = _json(r_latest)
    assert r_latest.status_code == 200
    assert b_latest.get("code") == 200
    assert b_latest.get("data") is None

    r_batch = admin_client.delete("/api/admin/operations/compliance-policies/batch", json=[1, 2])
    b_batch = _json(r_batch)
    assert r_batch.status_code == 200
    assert b_batch.get("code") == 200
    assert b_batch.get("message") == "批量删除合规政策成功"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_compliance_policies_consents_admin_and_user(admin_client, user_client):
    # save consent is not PreAuthorize-protected; any authenticated user can call it.
    r_save = user_client.post("/api/admin/operations/compliance-policies/consents", json={})
    b_save = _json(r_save)
    assert r_save.status_code == 200
    assert b_save.get("code") == 200
    assert b_save.get("message") == "保存政策同意成功"

    # admin-only consent queries
    r_user_consents = admin_client.get("/api/admin/operations/compliance-policies/consents/user/1")
    b_user_consents = _json(r_user_consents)
    assert r_user_consents.status_code == 200
    assert b_user_consents.get("code") == 200
    assert isinstance(b_user_consents.get("data"), list)

    r_all_consents = admin_client.get("/api/admin/operations/compliance-policies/consents")
    b_all_consents = _json(r_all_consents)
    assert r_all_consents.status_code == 200
    assert b_all_consents.get("code") == 200
    assert isinstance(b_all_consents.get("data"), list)

    # user token is forbidden for admin-only consent queries
    r_forbidden = user_client.get("/api/admin/operations/compliance-policies/consents")
    b_forbidden = _json(r_forbidden)
    assert r_forbidden.status_code == 403
    assert b_forbidden.get("code") == 403


# ---------- Pet chip/identity/immunity: token has no userId -> controller returns 401 ----------

PET_ENDPOINTS = [
    ("POST", "/api/compliance/pet-chip", None),
    ("GET", "/api/compliance/pet-chip/1", None),
    ("GET", "/api/compliance/pet-chip/code/123", None),
    ("PUT", "/api/compliance/pet-chip/1", {}),
    ("DELETE", "/api/compliance/pet-chip/1", None),
    ("POST", "/api/compliance/pet-identity", {}),
    ("GET", "/api/compliance/pet-identity/1", None),
    ("PUT", "/api/compliance/pet-identity/1", {}),
    ("DELETE", "/api/compliance/pet-identity/1", None),
    ("GET", "/api/compliance/pet-identity/search", None),
    ("GET", "/api/compliance/pet-identity/1/archive", None),
    ("PUT", "/api/compliance/pet-identity/1/lost", {"notes": "x"}),
    ("POST", "/api/compliance/pet-immunity", {}),
    ("GET", "/api/compliance/pet-immunity/pet/1", None),
    ("GET", "/api/compliance/pet-immunity/due", None),
    ("PUT", "/api/compliance/pet-immunity/1", {}),
    ("DELETE", "/api/compliance/pet-immunity/1", None),
]


@pytest.mark.module(MODULE)
@pytest.mark.p1
@pytest.mark.parametrize("method,path,body", PET_ENDPOINTS)
def test_pet_compliance_endpoints_return_unauthorized_without_usable_user_id(user_client, method, path, body):
    # Current auth tokens do not carry userId, so controller returns code 401.
    if method == "GET":
        resp = user_client.get(path)
    elif method == "POST":
        resp = user_client.post(path, json=body if body is not None else {})
    elif method == "PUT":
        if path.endswith("/lost"):
            resp = user_client.put(path, params={"notes": "x"})
        else:
            resp = user_client.put(path, json=body if body is not None else {})
    elif method == "DELETE":
        resp = user_client.delete(path)
    else:
        raise AssertionError(f"unsupported method: {method}")
    body_resp = _json(resp)
    assert resp.status_code == 200
    assert body_resp.get("code") == 401
    assert body_resp.get("message") == "未授权访问"


# ---------- PrivacyConfigController (/api/admin/operations/privacy-configs) ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_privacy_configs_admin_list_detail_type_key(admin_client):
    r_list = admin_client.get("/api/admin/operations/privacy-configs")
    b_list = _json(r_list)
    assert r_list.status_code == 200
    assert b_list.get("code") == 200
    assert isinstance(b_list.get("data"), list)

    r_detail = admin_client.get("/api/admin/operations/privacy-configs/1")
    b_detail = _json(r_detail)
    assert r_detail.status_code == 200
    assert b_detail.get("code") == 200
    assert b_detail.get("data") is None

    r_type = admin_client.get("/api/admin/operations/privacy-configs/type/USER_DATA")
    b_type = _json(r_type)
    assert r_type.status_code == 200
    assert b_type.get("code") == 200
    assert isinstance(b_type.get("data"), list)

    r_key = admin_client.get("/api/admin/operations/privacy-configs/key/privacy.policy")
    b_key = _json(r_key)
    assert r_key.status_code == 200
    assert b_key.get("code") == 200
    assert b_key.get("data") is None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_privacy_configs_crud_admin(admin_client):
    r_create = admin_client.post("/api/admin/operations/privacy-configs", json={})
    b_create = _json(r_create)
    assert r_create.status_code == 200
    assert b_create.get("code") == 200
    assert b_create.get("message") == "隐私配置创建成功"

    r_update = admin_client.put("/api/admin/operations/privacy-configs/1", json={})
    b_update = _json(r_update)
    assert r_update.status_code == 200
    assert b_update.get("code") == 200
    assert b_update.get("message") == "隐私配置更新成功"

    r_delete = admin_client.delete("/api/admin/operations/privacy-configs/1")
    b_delete = _json(r_delete)
    assert r_delete.status_code == 200
    assert b_delete.get("code") == 200
    assert b_delete.get("message") == "隐私配置删除成功"

    r_batch = admin_client.delete("/api/admin/operations/privacy-configs/batch", json=[1, 2])
    b_batch = _json(r_batch)
    assert r_batch.status_code == 200
    assert b_batch.get("code") == 200
    assert b_batch.get("message") == "批量删除隐私配置成功"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_privacy_configs_consents_admin_and_user(admin_client, user_client):
    r_save = user_client.post("/api/admin/operations/privacy-configs/consents", json={})
    b_save = _json(r_save)
    assert r_save.status_code == 200
    assert b_save.get("code") == 200
    assert b_save.get("message") == "保存同意成功"

    r_withdraw = user_client.post("/api/admin/operations/privacy-configs/consents/1/withdraw", params={"reason": "test"})
    b_withdraw = _json(r_withdraw)
    assert r_withdraw.status_code == 200
    assert b_withdraw.get("code") == 200
    assert b_withdraw.get("message") == "撤回同意成功"

    r_user_consents = admin_client.get("/api/admin/operations/privacy-configs/consents/user/1")
    b_user_consents = _json(r_user_consents)
    assert r_user_consents.status_code == 200
    assert b_user_consents.get("code") == 200
    assert isinstance(b_user_consents.get("data"), list)

    r_all_consents = admin_client.get("/api/admin/operations/privacy-configs/consents")
    b_all_consents = _json(r_all_consents)
    assert r_all_consents.status_code == 200
    assert b_all_consents.get("code") == 200
    assert isinstance(b_all_consents.get("data"), list)

    r_forbidden = user_client.get("/api/admin/operations/privacy-configs/consents")
    b_forbidden = _json(r_forbidden)
    assert r_forbidden.status_code == 403
    assert b_forbidden.get("code") == 403
