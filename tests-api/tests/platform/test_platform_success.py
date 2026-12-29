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
    """数据概览返回真实统计 DTO，字段为数据库聚合值。"""
    r = admin_client.get("/api/admin/data/overview")
    assert r.status_code == 200
    b = _json(r)
    assert isinstance(b, dict)
    for key in ("totalUsers", "totalMerchants", "totalOrders", "totalReviews"):
        assert key in b, key
        assert isinstance(b[key], (int, float)) and b[key] >= 0, key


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
def test_platform_admin_only_endpoints_accessible(admin_client):
    """带 @RequirePermission 的运营/平台查询端点对管理员 JWT 返回 200 成功信封。"""
    for path in (
        "/api/admin/operation/users",
        "/api/admin/operation/roles",
        "/api/admin/operation/permissions",
        "/api/admin/operation/attendance",
        "/api/admin/operation/salary",
        "/api/admin/operation/performance",
        "/api/admin/operation/performance/kpi",
        "/api/admin/platform/info",
        "/api/admin/platform/announcements",
        "/api/admin/platform/rules",
        "/api/admin/platform/settings",
        "/api/admin/platform/pricing-rules",
        "/api/admin/platform/promotion-rules",
        "/api/admin/platform/appointment-rules",
        "/api/admin/platform/transaction-rules",
    ):
        r = admin_client.get(path)
        assert r.status_code == 200, path
        b = _assert_success(r, path)
        assert b.get("data") is not None, path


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
    """/api/v1/configs 9 个端点：真实 CRUD、历史记录、按模块查询与分页查询。"""
    import time
    key = f"platform_cfg_{int(time.time() * 1000)}"
    payload = {
        "configKey": key, "configValue": "v1", "configType": "STRING",
        "module": "platform_test", "description": "platform test config",
    }
    b = _assert_success(admin_client.post("/api/v1/configs", json=payload), "create")
    assert b.get("message") == "创建配置项成功"
    created = b.get("data")
    assert isinstance(created, dict) and created.get("id")
    cid = created["id"]
    assert created.get("configKey") == key
    assert created.get("configValue") == "v1"

    payload.update({"configValue": "v2"})
    b = _assert_success(admin_client.put(f"/api/v1/configs/{cid}", json=payload), "update")
    assert b.get("message") == "更新配置项成功"
    assert b["data"].get("configValue") == "v2"

    r = admin_client.get(f"/api/v1/configs/{key}")
    assert r.status_code == 200
    b = _json(r)
    assert b.get("code") == 200
    assert b["data"].get("configKey") == key
    assert b["data"].get("configValue") == "v2"

    b = _assert_success(admin_client.get(f"/api/v1/configs/{key}/value"), "value")
    assert b.get("data") == "v2"

    b = _assert_success(admin_client.get(f"/api/v1/configs/{cid}/history"), "history")
    history = b.get("data")
    assert isinstance(history, list) and len(history) >= 2
    assert {h.get("changeType") for h in history} >= {"CREATE", "UPDATE"}

    b = _assert_success(admin_client.get("/api/v1/configs/module/platform_test"), "by module")
    assert any(c.get("configKey") == key for c in (b.get("data") or []))

    b = _assert_success(admin_client.post("/api/v1/configs/query", json={"module": "platform_test"}), "query")
    records = (b.get("data") or {}).get("records") or []
    assert any(c.get("configKey") == key for c in records)

    b = _assert_success(admin_client.get(f"/api/v1/configs/detail/{cid}"), "detail")
    assert b["data"].get("id") == cid

    b = _assert_success(admin_client.delete(f"/api/v1/configs/{cid}"), "delete")
    assert b.get("data") is True

    r = admin_client.get(f"/api/v1/configs/{key}")
    assert r.status_code == 404
    assert _json(r).get("message") == "配置项不存在"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_data_statistics_endpoints_success(admin_client):
    """/api/admin/data 统计/导出/预警/规则/检查端点返回真实业务结果。"""
    stats_paths = (
        "/api/admin/data/overview",
        "/api/admin/data/revenue",
        "/api/admin/data/orders",
        "/api/admin/data/users",
        "/api/admin/data/shops",
        "/api/admin/data/products",
    )
    for path in stats_paths:
        r = admin_client.get(path, params={"startDate": "2026-01-01", "endDate": "2026-12-31"}) if path != "/api/admin/data/overview" else admin_client.get(path)
        assert r.status_code == 200, path
        b = _json(r)
        assert isinstance(b, dict) and b, path

    r = admin_client.post("/api/admin/data/export", json={
        "exportType": "orders", "startDate": "2026-01-01", "endDate": "2026-12-31", "format": "excel",
    })
    assert r.status_code == 200
    exported = _json(r)
    assert exported.get("status") == "SUCCESS"
    assert exported.get("fileName", "").endswith(".xlsx")
    assert exported.get("fileSize", 0) > 0
    assert exported.get("fileUrl", "").endswith(exported["fileName"])

    r = admin_client.get("/api/admin/data/warnings")
    assert r.status_code == 200
    assert isinstance(_json(r), list)

    r = admin_client.put("/api/admin/data/warnings/999999/handle", params={"handler": "1", "remark": "ok"})
    assert r.status_code == 200
    assert _json(r) is False

    r = admin_client.get("/api/admin/data/warnings/rules")
    assert r.status_code == 200
    rules = _json(r)
    assert isinstance(rules, list) and len(rules) >= 5
    assert {"revenue", "order", "user", "shop", "product"} <= {x.get("ruleType") for x in rules}

    r = admin_client.put("/api/admin/data/warnings/rules", json={
        "ruleType": "revenue", "threshold": "120", "operator": "gt", "level": "critical",
    })
    assert r.status_code == 200
    assert _json(r) is True
    rules = _json(admin_client.get("/api/admin/data/warnings/rules"))
    revenue = next(x for x in rules if x.get("ruleType") == "revenue")
    assert revenue.get("threshold") == "120"
    assert revenue.get("operator") == "gt"
    assert revenue.get("level") == "critical"

    for path in (
        "/api/admin/data/check/revenue",
        "/api/admin/data/check/orders",
        "/api/admin/data/check/users",
        "/api/admin/data/check/shops",
        "/api/admin/data/check/products",
    ):
        r = admin_client.post(path)
        assert r.status_code == 200, path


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
