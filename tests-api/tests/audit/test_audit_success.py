import pytest

from config.settings import USER_CREDENTIALS, ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS

MODULE = "audit"


def _admin_token(http_client):
    """Login as admin (all /api/admin/audit/** endpoints require ROLE_ADMIN)."""
    for path, payload in (
        ("/api/auth/admin/login", {"username": ADMIN_CREDENTIALS["username"], "password": ADMIN_CREDENTIALS["password"]}),
        ("/api/auth/login", {"phone": USER_CREDENTIALS["username"], "password": USER_CREDENTIALS["password"]}),
        ("/api/auth/merchant/login", {"phone": MERCHANT_CREDENTIALS["username"], "password": MERCHANT_CREDENTIALS["password"]}),
    ):
        try:
            resp = http_client.post(path, json=payload)
            body = resp.json() if resp.headers.get("content-type", "").startswith("application/json") else {}
            token = body.get("data", {}).get("token") if isinstance(body, dict) else None
            if token:
                return token, path
        except Exception:
            continue
    return None, None


def _auth_admin(http_client):
    token, path = _admin_token(http_client)
    assert token, "admin login failed: cannot obtain token for /api/admin/audit/* tests"
    # ensure we used admin login; if not, the token may lack ADMIN role
    assert path == "/api/auth/admin/login", f"expected admin token but got token from {path}"
    http_client.set_token(token)
    return token


def _json(resp):
    assert "application/json" in (resp.headers.get("content-type") or "")
    return resp.json()


def _assert_envelope(body, code=200):
    assert isinstance(body, dict)
    assert body.get("code") == code
    assert "message" in body
    assert isinstance(body.get("message"), str)


def _assert_page(body):
    """Assert PageResult-shaped data: {list: [], total: number, ...}."""
    _assert_envelope(body, 200)
    data = body.get("data")
    assert isinstance(data, dict)
    assert isinstance(data.get("list"), list)
    assert isinstance(data.get("total"), int)
    # stub services return empty page
    assert data["list"] == []
    assert data["total"] == 0
    return data


# ---------- AuditApiLogController (/api/admin/audit/api-log) ----------

@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0001")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("分页查询API日志：ADMIN鉴权，返回空分页信封（stub）")
def test_audit_api_au_0001_page_api_log(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.get("/api/admin/audit/api-log/page", params={"pageNum": 1, "pageSize": 10})
        assert resp.status_code == 200
        body = _json(resp)
        data = _assert_page(body)
        # controller fills paging fields
        assert data.get("pageNum") == 1
        assert data.get("pageSize") == 10
        assert data.get("pages") == 0
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0002")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取API日志统计：stub返回null，控制器直接返回成功信封")
def test_audit_api_au_0002_stats_api_log(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.get("/api/admin/audit/api-log/stats")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        # AuditApiLogServiceImpl.getStats returns null
        assert body.get("data") is None
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0003")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("导出API日志：stub返回空列表")
def test_audit_api_au_0003_export_api_log(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.get("/api/admin/audit/api-log/export")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert body.get("data") == []
    finally:
        http_client.set_token(None)


# ---------- AuditDashboardController (/api/admin/audit/dashboard) ----------

@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0004")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取审计概览：聚合四类统计，stub下各值为null但结构固定")
def test_audit_api_au_0004_dashboard_overview(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.get("/api/admin/audit/dashboard/overview")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        data = body.get("data")
        assert isinstance(data, dict)
        # controller always puts these four keys
        for key in ("operationLog", "loginLog", "apiLog", "securityAlert"):
            assert key in data
        # stub stats return null
        assert data["operationLog"] is None
        assert data["loginLog"] is None
        assert data["apiLog"] is None
        assert data["securityAlert"] is None
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0005")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取审计详细统计：无type时返回四类统计；指定type时仅返回对应key")
def test_audit_api_au_0005_dashboard_stats(http_client):
    _auth_admin(http_client)
    try:
        # no type -> all four keys present
        resp = http_client.get("/api/admin/audit/dashboard/stats")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        data = body.get("data")
        assert isinstance(data, dict)
        assert set(("operation", "login", "api", "alert")).issubset(data.keys())
        assert data["operation"] is None
        assert data["login"] is None

        # single type filter
        resp2 = http_client.get("/api/admin/audit/dashboard/stats", params={"type": "login"})
        assert resp2.status_code == 200
        body2 = _json(resp2)
        _assert_envelope(body2, 200)
        data2 = body2.get("data")
        assert isinstance(data2, dict)
        assert "login" in data2
        assert "operation" not in data2
        assert "api" not in data2
        assert "alert" not in data2
    finally:
        http_client.set_token(None)


# ---------- AuditIpBlacklistController (/api/admin/audit/ip-blacklist) ----------

@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0006")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("分页查询IP黑名单：stub返回空分页")
def test_audit_api_au_0006_page_ip_blacklist(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.get("/api/admin/audit/ip-blacklist/page")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_page(body)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0007")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取黑名单详情：数据库无记录时Controller返回500信封")
def test_audit_api_au_0007_get_ip_blacklist_detail_not_found(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.get("/api/admin/audit/ip-blacklist/999999")
        assert resp.status_code == 200
        body = _json(resp)
        # ApiResponse.error("黑名单记录不存在") -> code 500
        _assert_envelope(body, 500)
        assert "黑名单记录不存在" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0008")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("添加到黑名单：Controller总是返回成功信封")
def test_audit_api_au_0008_add_ip_blacklist(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.post("/api/admin/audit/ip-blacklist", json={
            "ipAddress": "10.0.0.99",
            "reason": "test",
        })
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert "添加成功" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0009")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("更新黑名单：Controller总是返回成功信封")
def test_audit_api_au_0009_update_ip_blacklist(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.put("/api/admin/audit/ip-blacklist/1", json={"reason": "updated"})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert "更新成功" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0010")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("从黑名单移除：Controller总是返回成功信封")
def test_audit_api_au_0010_remove_ip_blacklist(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.delete("/api/admin/audit/ip-blacklist/1")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert "删除成功" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0011")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("启用/禁用黑名单：Controller总是返回成功信封")
def test_audit_api_au_0011_toggle_ip_blacklist(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.put("/api/admin/audit/ip-blacklist/1/toggle", params={"enabled": True})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert "操作成功" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0012")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("检查IP是否在黑名单中：stub返回false")
def test_audit_api_au_0012_check_ip_blacklist(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.get("/api/admin/audit/ip-blacklist/check/127.0.0.1")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        # isBlacklisted stub returns false
        assert body.get("data") is False
    finally:
        http_client.set_token(None)


# ---------- AuditLoginLogController (/api/admin/audit/login-log) ----------

@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0013")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("分页查询登录日志：stub返回空分页")
def test_audit_api_au_0013_page_login_log(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.get("/api/admin/audit/login-log/page", params={"pageNum": 1, "pageSize": 10})
        assert resp.status_code == 200
        body = _json(resp)
        data = _assert_page(body)
        assert data.get("pageNum") == 1
        assert data.get("pageSize") == 10
        # pages = ceil(0/10) = 0
        assert data.get("pages") == 0
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0014")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取登录日志统计：stub返回null")
def test_audit_api_au_0014_stats_login_log(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.get("/api/admin/audit/login-log/stats")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert body.get("data") is None
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0015")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("导出登录日志：stub返回空列表")
def test_audit_api_au_0015_export_login_log(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.get("/api/admin/audit/login-log/export")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert body.get("data") == []
    finally:
        http_client.set_token(None)


# ---------- AuditOperationLogController (/api/admin/audit/operation-log) ----------

@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0016")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("分页查询操作日志：stub返回空分页")
def test_audit_api_au_0016_page_operation_log(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.get("/api/admin/audit/operation-log/page", params={"pageNum": 1, "pageSize": 10})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_page(body)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0017")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取操作日志统计：stub返回null")
def test_audit_api_au_0017_stats_operation_log(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.get("/api/admin/audit/operation-log/stats")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert body.get("data") is None
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0018")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("导出操作日志：stub返回空列表")
def test_audit_api_au_0018_export_operation_log(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.get("/api/admin/audit/operation-log/export")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert body.get("data") == []
    finally:
        http_client.set_token(None)


# ---------- AuditRateLimitConfigController (/api/admin/audit/rate-limit-config) ----------

@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0019")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("分页查询限流配置：stub返回空分页")
def test_audit_api_au_0019_page_rate_limit_config(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.get("/api/admin/audit/rate-limit-config/page", params={"pageNum": 1, "pageSize": 10})
        assert resp.status_code == 200
        body = _json(resp)
        data = _assert_page(body)
        # controller copies pageNum/pageSize from query; values echoed back
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0020")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取限流配置详情：数据库无记录时Controller返回500信封")
def test_audit_api_au_0020_get_rate_limit_config_detail_not_found(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.get("/api/admin/audit/rate-limit-config/999999")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 500)
        assert "限流配置不存在" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0021")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("创建限流配置：Controller总是返回成功信封")
def test_audit_api_au_0021_create_rate_limit_config(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.post("/api/admin/audit/rate-limit-config", json={
            "name": "test-config",
            "limit": 100,
            "window": 60,
        })
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert "创建成功" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0022")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("更新限流配置：Controller总是返回成功信封")
def test_audit_api_au_0022_update_rate_limit_config(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.put("/api/admin/audit/rate-limit-config/1", json={"name": "updated"})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert "更新成功" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0023")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("删除限流配置：Controller总是返回成功信封")
def test_audit_api_au_0023_delete_rate_limit_config(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.delete("/api/admin/audit/rate-limit-config/1")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert "删除成功" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0024")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("启用/禁用限流配置：Controller总是返回成功信封")
def test_audit_api_au_0024_toggle_rate_limit_config(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.put("/api/admin/audit/rate-limit-config/1/toggle", params={"enabled": True})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert "操作成功" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0025")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取所有启用的限流配置：stub返回空列表")
def test_audit_api_au_0025_enabled_rate_limit_configs(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.get("/api/admin/audit/rate-limit-config/enabled")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert body.get("data") == []
    finally:
        http_client.set_token(None)


# ---------- AuditSecurityAlertController (/api/admin/audit/security-alert) ----------

@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0026")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("分页查询安全告警：stub返回空分页")
def test_audit_api_au_0026_page_security_alert(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.get("/api/admin/audit/security-alert/page", params={"pageNum": 1, "pageSize": 10})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_page(body)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0027")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取安全告警统计：stub返回null")
def test_audit_api_au_0027_stats_security_alert(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.get("/api/admin/audit/security-alert/stats")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert body.get("data") is None
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0028")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取告警详情：数据库无记录时Controller返回500信封")
def test_audit_api_au_0028_get_security_alert_detail_not_found(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.get("/api/admin/audit/security-alert/999999")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 500)
        assert "告警不存在" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0029")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("处理安全告警：Controller总是返回成功信封")
def test_audit_api_au_0029_handle_security_alert(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.post(
            "/api/admin/audit/security-alert/handle/1",
            params={"handleResult": "handled"},
        )
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert "处理成功" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0030")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("忽略安全告警：Controller总是返回成功信封")
def test_audit_api_au_0030_ignore_security_alert(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.post("/api/admin/audit/security-alert/ignore/1")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert "忽略成功" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P1")
@pytest.mark.api_id("API-AU-0031")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("创建安全告警：Controller总是返回成功信封")
def test_audit_api_au_0031_create_security_alert(http_client):
    _auth_admin(http_client)
    try:
        resp = http_client.post("/api/admin/audit/security-alert", json={
            "alertType": "test",
            "severity": "LOW",
        })
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert "创建成功" in body.get("message", "")
    finally:
        http_client.set_token(None)
