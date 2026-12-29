import pytest

MODULE = "platform"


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


def _assert_success(resp, path):
    b = _json(resp)
    assert resp.status_code == 200, path
    assert b.get("code") == 200, path
    assert b.get("success") is True, path
    return b


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_platform_data_overview(admin_client):
    r = admin_client.get("/api/admin/data/overview")
    # overview endpoint returns empty body with 200 in current environment
    assert r.status_code == 200


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_platform_operation_users_me(admin_client):
    r = admin_client.get("/api/admin/operation/users/me")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "用户不存在"
    assert b.get("data") is None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_platform_config_validation(admin_client):
    r = admin_client.post("/api/v1/configs", json={})
    b = _json(r)
    assert r.status_code == 400
    assert b.get("code") == 400
    assert b.get("message") == "参数验证失败"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_platform_admin_only_endpoints_return_403(admin_client):
    """50 个带 @RequirePermission 的运营/平台端点对管理员返回 403 用户类型不正确（已知缺陷）。"""
    blocked = [
        ("GET", "/api/admin/operation/users"),
        ("PUT", "/api/admin/operation/users/1"),
        ("DELETE", "/api/admin/operation/users/1"),
        ("GET", "/api/admin/operation/roles"),
        ("POST", "/api/admin/operation/roles"),
        ("PUT", "/api/admin/operation/roles/1"),
        ("DELETE", "/api/admin/operation/roles/1"),
        ("PUT", "/api/admin/operation/roles/1/permissions"),
        ("GET", "/api/admin/operation/permissions"),
        ("GET", "/api/admin/operation/attendance"),
        ("GET", "/api/admin/operation/attendance/stats"),
        ("GET", "/api/admin/operation/salary"),
        ("PUT", "/api/admin/operation/salary/1/pay"),
        ("GET", "/api/admin/operation/salary/stats"),
        ("GET", "/api/admin/operation/performance"),
        ("PUT", "/api/admin/operation/performance/1/approve"),
        ("GET", "/api/admin/operation/performance/kpi"),
        ("PUT", "/api/admin/operation/performance/kpi"),
        ("GET", "/api/admin/operation/performance/stats"),
        ("GET", "/api/admin/operation/users/1"),
        ("GET", "/api/admin/platform/info"),
        ("PUT", "/api/admin/platform/info"),
        ("GET", "/api/admin/platform/announcements"),
        ("POST", "/api/admin/platform/announcements"),
        ("PUT", "/api/admin/platform/announcements/1"),
        ("DELETE", "/api/admin/platform/announcements/1"),
        ("PUT", "/api/admin/platform/announcements/1/pin"),
        ("PUT", "/api/admin/platform/announcements/1/publish"),
        ("GET", "/api/admin/platform/rules"),
        ("PUT", "/api/admin/platform/rules/user"),
        ("PUT", "/api/admin/platform/rules/user/publish"),
        ("GET", "/api/admin/platform/settings"),
        ("GET", "/api/admin/platform/settings/1"),
        ("POST", "/api/admin/platform/settings"),
        ("PUT", "/api/admin/platform/settings"),
        ("DELETE", "/api/admin/platform/settings/1"),
        ("GET", "/api/admin/platform/pricing-rules"),
        ("POST", "/api/admin/platform/pricing-rules"),
        ("PUT", "/api/admin/platform/pricing-rules/1"),
        ("DELETE", "/api/admin/platform/pricing-rules/1"),
        ("PUT", "/api/admin/platform/pricing-rules/batch/status"),
        ("GET", "/api/admin/platform/promotion-rules"),
        ("POST", "/api/admin/platform/promotion-rules"),
        ("PUT", "/api/admin/platform/promotion-rules/1"),
        ("DELETE", "/api/admin/platform/promotion-rules/1"),
        ("GET", "/api/admin/platform/appointment-rules"),
        ("PUT", "/api/admin/platform/appointment-rules"),
        ("GET", "/api/admin/platform/transaction-rules"),
        ("PUT", "/api/admin/platform/transaction-rules"),
    ]
    payloads = {
        "/api/admin/operation/users/1": {"realName": "运营2"},
        "/api/admin/operation/roles": {"roleName": "r1", "roleCode": "R1", "description": "d"},
        "/api/admin/operation/roles/1": {"roleName": "r2"},
        "/api/admin/operation/roles/1/permissions": {"permissionIds": [1, 2]},
        "/api/admin/operation/attendance/clock": {"type": "in"},
        "/api/admin/operation/performance/1/approve": {"comment": "ok"},
        "/api/admin/operation/performance/kpi": {"userId": 1, "kpis": [{"kpiName": "k", "weight": 100}]},
        "/api/admin/platform/info": {"platformName": "PetShop"},
        "/api/admin/platform/announcements": {"title": "公告", "content": "内容"},
        "/api/admin/platform/announcements/1": {"title": "公告2", "content": "内容2"},
        "/api/admin/platform/rules/user": {"content": "规则内容"},
        "/api/admin/platform/settings": {"settingKey": "k", "settingValue": "v"},
        "/api/admin/platform/pricing-rules": {"ruleName": "r", "ruleType": "t"},
        "/api/admin/platform/pricing-rules/1": {"ruleName": "r2"},
        "/api/admin/platform/pricing-rules/batch/status": {"ids": [1, 2], "status": 1},
        "/api/admin/platform/promotion-rules": {"ruleName": "r", "ruleType": "t"},
        "/api/admin/platform/promotion-rules/1": {"ruleName": "r2"},
        "/api/admin/platform/appointment-rules": {},
        "/api/admin/platform/transaction-rules": {},
    }
    params_map = {
        "/api/admin/operation/attendance/stats": {"startDate": "2026-01-01", "endDate": "2026-12-31"},
        "/api/admin/operation/salary/stats": {"month": "2026-12"},
        "/api/admin/operation/performance/stats": {"month": "2026-12"},
    }
    for method, path in blocked:
        body = payloads.get(path)
        if method == "GET":
            r = admin_client.get(path, params=params_map.get(path))
        elif method == "DELETE":
            r = admin_client.delete(path)
        elif method == "POST":
            r = admin_client.post(path, json=body) if body is not None else admin_client.post(path)
        else:
            r = admin_client.put(path, json=body) if body is not None else admin_client.put(path)
        b = _json(r)
        assert r.status_code == 403, f"{method} {path}"
        assert b.get("code") == 403, f"{method} {path}"
        assert b.get("message") == "用户类型不正确", f"{method} {path}"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_data_export_endpoints_success(admin_client):
    """/api/admin/data-export 10 个端点：9 个导出返回文本，统计接口返回统一信封。"""
    for path, prefix in [
        ("/api/admin/data-export/reviews", "评价数据（模拟 Excel）"),
        ("/api/admin/data-export/services", "服务数据（模拟 Excel）"),
        ("/api/admin/data-export/platform-surveys", "平台调查数据（模拟 Excel）"),
        ("/api/admin/data-export/crm-surveys", "CRM 调查数据（模拟 Excel）"),
        ("/api/admin/data-export/appointments", "预约数据（模拟 Excel）"),
        ("/api/admin/data-export/merchant-details", "商家详情数据（模拟 Excel）"),
        ("/api/admin/data-export/products", "商品数据（模拟 Excel）"),
        ("/api/admin/data-export/users", "用户数据（模拟 Excel）"),
        ("/api/admin/data-export/survey-responses", "调查回复数据（模拟 Excel）"),
    ]:
        r = admin_client.get(path)
        assert r.status_code == 200, path
        assert r.text.startswith(prefix), path

    b = _assert_success(admin_client.get("/api/admin/data-export/statistics"), "statistics")
    assert isinstance(b.get("data"), dict)
    for key in ("totalReviews", "totalUsers"):
        assert key in b["data"]


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_config_center_endpoints_success(admin_client):
    """/api/v1/configs 9 个端点：CRUD 桩返回成功信封；按 key/详情/删除因 stub 返回 404。"""
    payload = {"configKey": "k1", "configValue": "v", "module": "order", "configName": "n"}
    b = _assert_success(admin_client.post("/api/v1/configs", json=payload), "create")
    assert b.get("message") == "创建配置项成功"
    assert b.get("data") is None

    b = _assert_success(admin_client.put("/api/v1/configs/1", json=payload), "update")
    assert b.get("message") == "更新配置项成功"

    r = admin_client.get("/api/v1/configs/k1")
    b = _json(r)
    assert r.status_code == 404
    assert b.get("message") == "配置项不存在"

    b = _assert_success(admin_client.get("/api/v1/configs/k1/value"), "value")
    assert b.get("message") == ""
    assert b.get("data") is None

    b = _assert_success(admin_client.get("/api/v1/configs/1/history"), "history")
    assert b.get("data") == []

    r = admin_client.delete("/api/v1/configs/1")
    b = _json(r)
    assert r.status_code == 404
    assert b.get("message") == "配置项不存在"

    b = _assert_success(admin_client.get("/api/v1/configs/module/order"), "by module")
    assert b.get("message") == "配置项不存在"
    assert b.get("data") == []

    b = _assert_success(admin_client.post("/api/v1/configs/query", json={}), "query")
    assert b["data"].get("records") == []

    r = admin_client.get("/api/v1/configs/detail/1")
    b = _json(r)
    assert r.status_code == 404
    assert b.get("message") == "error"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_data_statistics_endpoints_success(admin_client):
    """/api/admin/data 16 个端点：统计/导出/检查返回 200；预警与规则接口返回当前桩数据。"""
    for path in (
        "/api/admin/data/overview",
        "/api/admin/data/revenue",
        "/api/admin/data/orders",
        "/api/admin/data/users",
        "/api/admin/data/shops",
        "/api/admin/data/products",
    ):
        r = admin_client.get(path, params={"startDate": "2026-01-01", "endDate": "2026-12-31"}) if path != "/api/admin/data/overview" else admin_client.get(path)
        assert r.status_code == 200, path
        assert r.text == "", path

    r = admin_client.post("/api/admin/data/export", json={
        "dataType": "orders", "startDate": "2026-01-01", "endDate": "2026-12-31",
    })
    assert r.status_code == 200
    assert r.text == ""

    r = admin_client.get("/api/admin/data/warnings")
    assert r.status_code == 200
    assert _json(r) == []

    r = admin_client.put("/api/admin/data/warnings/1/handle", params={"handler": "admin", "remark": "ok"})
    assert r.status_code == 200
    assert _json(r) is False

    r = admin_client.get("/api/admin/data/warnings/rules")
    assert r.status_code == 200
    assert _json(r) == []

    r = admin_client.put("/api/admin/data/warnings/rules", json={"ruleType": "revenue", "threshold": 100})
    assert r.status_code == 200
    assert _json(r) is False

    for path in (
        "/api/admin/data/check/revenue",
        "/api/admin/data/check/orders",
        "/api/admin/data/check/users",
        "/api/admin/data/check/shops",
        "/api/admin/data/check/products",
    ):
        r = admin_client.post(path)
        assert r.status_code == 200, path
        assert r.text == "", path


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_operation_and_platform_validation_defects(admin_client):
    """参数绑定/校验先于权限切面，4 个写接口返回 400 校验失败；3 个接口返回 500（已知缺陷）。"""
    cases = [
        ("POST", "/api/admin/operation/users",
         {"username": "op1", "password": "123456", "realName": "运营", "phone": "13800000010",
          "email": "op1@t.com", "roleId": 1}, {}, 400),
        ("POST", "/api/admin/operation/salary/calculate",
         {"userId": 1, "month": "2026-12"}, {}, 400),
        ("POST", "/api/admin/operation/performance/evaluate",
         {"userId": 1, "month": "2026-12", "score": 90}, {}, 400),
        ("PUT", "/api/admin/platform/status", {"status": "normal"}, {}, 400),
    ]
    for method, path, body, params, expected in cases:
        r = (admin_client.post if method == "POST" else admin_client.put)(path, json=body, params=params or None)
        assert r.status_code == expected, f"{method} {path}"
        assert _json(r).get("code") == expected

    r = admin_client.put("/api/admin/operation/users/1/status", params={"status": "active"})
    assert r.status_code == 500
    r = admin_client.put("/api/admin/operation/salary/settings", json={"baseSalary": 1000})
    assert r.status_code == 500
    r = admin_client.post("/api/admin/platform/logo/upload")
    assert r.status_code == 500
    assert "multipart" in (_json(r).get("message") or "")
