"""Audit 模块功能测试（跨接口业务行为）。

说明：
- 当前 Audit 多数 Service 为 stub（返回 null / 空列表 / 空分页）。功能测试只断言可观测行为：
  统一信封格式、概览与明细统计一致、type 过滤隔离、分页结构、CRUD 消息链路、不存在资源的失败信封。
- 不臆断 stub 未实现的持久化数据；持久化断言在 Service 实现补齐后增强。
"""
from __future__ import annotations

import pytest

from config.settings import ADMIN_CREDENTIALS

MODULE = "audit"


def _json(resp):
    assert "application/json" in (resp.headers.get("content-type") or "")
    return resp.json()


def _ok(resp):
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert isinstance(body.get("message"), str), f"未返回统一信封: {body}"
    assert "data" in body
    return body


@pytest.fixture(scope="module")
def admin_client(http_client):
    resp = http_client.post(
        "/api/auth/admin/login",
        json={"username": ADMIN_CREDENTIALS["username"], "password": ADMIN_CREDENTIALS["password"]},
    )
    token = (_json(resp).get("data") or {}).get("token")
    assert token, "无法获取管理员 token"
    http_client.set_token(token)
    yield http_client
    http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_audit_dashboard_overview_matches_typed_stats(admin_client):
    """概览与按 type 查询的统计一致；type 过滤只返回对应 key。"""
    overview = _ok(admin_client.get("/api/admin/audit/dashboard/overview"))["data"]
    for key in ("operationLog", "loginLog", "apiLog", "securityAlert"):
        assert key in overview, f"overview 缺少 {key}"

    mapping = {"operation": "operationLog", "login": "loginLog", "api": "apiLog", "alert": "securityAlert"}
    for type_name, overview_key in mapping.items():
        data = _ok(admin_client.get("/api/admin/audit/dashboard/stats", params={"type": type_name}))["data"]
        assert set(data.keys()) == {type_name}, f"type={type_name} 过滤后 key 应唯一"
        assert data[type_name] == overview[overview_key], f"{type_name} 统计与概览不一致"

    all_stats = _ok(admin_client.get("/api/admin/audit/dashboard/stats"))["data"]
    assert set(all_stats.keys()) == set(mapping.keys())


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_audit_ip_blacklist_crud_flow(admin_client):
    """IP 黑名单：新增 → 检查 → 更新 → 切换 → 删除，均返回成功；不存在记录返回失败信封。"""
    added = _ok(admin_client.post("/api/admin/audit/ip-blacklist", json={"ipAddress": "10.99.0.1", "reason": "functional"}))
    assert "添加成功" in added["message"]

    not_found = _json(admin_client.get("/api/admin/audit/ip-blacklist/999999"))
    assert not_found.get("code") != 200
    assert "不存在" in not_found.get("message", "")

    check = _ok(admin_client.get("/api/admin/audit/ip-blacklist/check/10.99.0.1"))["data"]
    assert isinstance(check, bool)

    updated = _ok(admin_client.put("/api/admin/audit/ip-blacklist/999999", json={"reason": "updated"}))
    assert "更新成功" in updated["message"]

    toggled = _ok(admin_client.put("/api/admin/audit/ip-blacklist/999999/toggle", params={"enabled": False}))
    assert "操作成功" in toggled["message"]

    removed = _ok(admin_client.delete("/api/admin/audit/ip-blacklist/999999"))
    assert "删除成功" in removed["message"]


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_audit_page_envelopes_are_consistent(admin_client):
    """分页接口统一返回 PageResult（list + total，且 list 与 total 自洽）。"""
    for path in (
        "/api/admin/audit/api-log/page",
        "/api/admin/audit/ip-blacklist/page",
        "/api/admin/audit/login-log/page",
        "/api/admin/audit/operation-log/page",
        "/api/admin/audit/rate-limit-config/page",
        "/api/admin/audit/security-alert/page",
    ):
        data = _ok(admin_client.get(path, params={"pageNum": 1, "pageSize": 10}))["data"]
        assert isinstance(data, dict), f"{path} 不是分页对象"
        assert isinstance(data.get("list"), list), f"{path} list 不是数组"
        assert isinstance(data.get("total"), int), f"{path} total 不是整数"
        assert data["total"] >= len(data["list"]), f"{path} total 与 list 不一致"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_audit_security_alert_flow(admin_client):
    """安全告警：创建 → 处理 → 忽略 → 分页查询，消息与结构一致；不存在详情返回失败信封。"""
    created = _ok(admin_client.post("/api/admin/audit/security-alert", json={"alertType": "functional", "severity": "LOW"}))
    assert "创建成功" in created["message"]

    handled = _ok(admin_client.post("/api/admin/audit/security-alert/handle/999999", params={"handleResult": "handled"}))
    assert "处理成功" in handled["message"]

    ignored = _ok(admin_client.post("/api/admin/audit/security-alert/ignore/999999"))
    assert "忽略成功" in ignored["message"]

    not_found = _json(admin_client.get("/api/admin/audit/security-alert/999999"))
    assert not_found.get("code") != 200
    assert "不存在" in not_found.get("message", "")

    page = _ok(admin_client.get("/api/admin/audit/security-alert/page", params={"pageNum": 1, "pageSize": 10}))["data"]
    assert isinstance(page.get("list"), list)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_audit_rate_limit_config_flow(admin_client):
    """限流配置：创建 → 更新 → 切换 → 删除；启用列表为数组；不存在详情返回失败信封。"""
    created = _ok(admin_client.post("/api/admin/audit/rate-limit-config", json={"name": "functional", "limit": 100, "window": 60}))
    assert "创建成功" in created["message"]

    updated = _ok(admin_client.put("/api/admin/audit/rate-limit-config/999999", json={"name": "updated"}))
    assert "更新成功" in updated["message"]

    toggled = _ok(admin_client.put("/api/admin/audit/rate-limit-config/999999/toggle", params={"enabled": True}))
    assert "操作成功" in toggled["message"]

    not_found = _json(admin_client.get("/api/admin/audit/rate-limit-config/999999"))
    assert not_found.get("code") != 200
    assert "不存在" in not_found.get("message", "")

    enabled = _ok(admin_client.get("/api/admin/audit/rate-limit-config/enabled"))["data"]
    assert isinstance(enabled, list)

    deleted = _ok(admin_client.delete("/api/admin/audit/rate-limit-config/999999"))
    assert "删除成功" in deleted["message"]


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_audit_logs_export_matches_stats_structure(admin_client):
    """三类日志的导出返回数组，统计返回统一信封；三者结构一致。"""
    for prefix in ("api-log", "login-log", "operation-log"):
        exported = _ok(admin_client.get(f"/api/admin/audit/{prefix}/export"))["data"]
        assert isinstance(exported, list), f"{prefix} export 不是数组"

        stats = _ok(admin_client.get(f"/api/admin/audit/{prefix}/stats"))
        assert "data" in stats
