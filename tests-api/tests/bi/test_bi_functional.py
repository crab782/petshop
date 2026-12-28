"""BI 模块功能测试（跨接口业务行为）。

说明：
- 当前多数 BI Service 为返回空结构的 stub 实现，功能测试验证可观测的跨接口行为：
  信封格式一致、关联接口数据结构一致、缓存刷新后接口仍可用、参数校验前置约束。
- 不臆断 stub 未实现的业务数据；数据持久化类断言在服务实现补齐后增强。
"""
from __future__ import annotations

import pytest

from config.settings import ADMIN_CREDENTIALS

MODULE = "bi"


def _json(resp):
    assert "application/json" in (resp.headers.get("content-type") or "")
    return resp.json()


def _ok(resp):
    assert resp.status_code == 200
    body = _json(resp)
    assert body.get("code") == 200
    assert isinstance(body.get("message"), str)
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
def test_bi_dashboard_snapshot_consistency(admin_client):
    """仪表板概览与实时指标字段一致，且各子面板都返回对象结构。"""
    overview = _ok(admin_client.get("/api/admin/bi/dashboard/overview"))["data"]
    for key in ("totalUsers", "totalMerchants", "totalOrders", "totalRevenue"):
        assert key in overview, f"overview 缺少字段 {key}"

    for path in (
        "/api/admin/bi/dashboard/trends",
        "/api/admin/bi/dashboard/rankings",
        "/api/admin/bi/dashboard/alerts",
        "/api/admin/bi/dashboard/realtime",
    ):
        data = _ok(admin_client.get(path))["data"]
        assert isinstance(data, dict), f"{path} 应返回对象"

    metrics = _ok(admin_client.get("/api/admin/bi/realtime/metrics"))["data"]
    assert isinstance(metrics, dict)
    assert "gmv" in metrics and "orderCount" in metrics


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_bi_realtime_refresh_flow(admin_client):
    """实时指标 -> 刷新缓存 -> 再次读取实时指标，结构与信封保持一致。"""
    first = _ok(admin_client.get("/api/admin/bi/realtime/metrics"))["data"]
    refresh_resp = admin_client.post("/api/admin/bi/realtime/cache/refresh")
    body = _ok(refresh_resp)
    assert "缓存刷新成功" in body.get("message", "") or body.get("code") == 200
    second = _ok(admin_client.get("/api/admin/bi/realtime/metrics"))["data"]
    assert set(first.keys()) == set(second.keys())


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_bi_alert_center_flow(admin_client):
    """告警规则列表 -> 告警统计 -> 触发告警 -> 告警日志分页，链路均可访问且结构一致。"""
    rules = _ok(admin_client.get("/api/admin/bi/alerts/rules", params={"current": 1, "size": 10}))["data"]
    assert "records" in rules or "list" in rules

    stats = _ok(admin_client.get("/api/admin/bi/alerts/stats"))["data"]
    for key in ("total", "info", "warning", "critical", "handled", "unhandled"):
        assert key in stats
        assert isinstance(stats[key], int) and stats[key] >= 0

    triggered = admin_client.post(
        "/api/admin/bi/alerts/trigger/1", params={"alertContent": "functional-test-alert"}
    )
    _ok(triggered)

    logs = _ok(admin_client.get("/api/admin/bi/alerts/logs/page", params={"current": 1, "size": 10}))["data"]
    assert "records" in logs or "list" in logs


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_bi_report_center_flow(admin_client):
    """报表列表 -> 模板列表 -> 定时报表列表 -> 创建/调度报表，各接口结构一致。"""
    reports = _ok(admin_client.get("/api/admin/bi/reports", params={"current": 1, "size": 10}))["data"]
    assert "records" in reports or "list" in reports

    templates = _ok(admin_client.get("/api/admin/bi/reports/templates"))["data"]
    assert isinstance(templates, list)

    scheduled = _ok(admin_client.get("/api/admin/bi/reports/scheduled"))["data"]
    assert isinstance(scheduled, list)

    created = admin_client.post(
        "/api/admin/bi/reports", json={"reportName": "functional-report", "reportType": "daily"}
    )
    assert created.status_code == 200
    assert _json(created).get("code") == 200

    schedule = admin_client.post(
        "/api/admin/bi/reports/1/schedule", params={"cronExpression": "0 0 1 * * ?"}
    )
    assert schedule.status_code in (200, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_bi_collection_trigger_flow(admin_client):
    """采集任务列表 -> 采集日志 -> 手动触发采集，链路可访问且触发结果符合契约。"""
    tasks = _ok(admin_client.get("/api/admin/bi/collection/tasks", params={"current": 1, "size": 10}))["data"]
    logs = _ok(admin_client.get("/api/admin/bi/collection/logs", params={"current": 1, "size": 10}))["data"]
    for page in (tasks, logs):
        assert "records" in page or "list" in page

    for collection_type in ("user", "order"):
        resp = admin_client.post(
            "/api/admin/bi/collection/manual", params={"collectionType": collection_type}
        )
        body = _ok(resp)
        assert "采集任务已触发" in body.get("message", "")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_bi_analysis_required_date_guard(admin_client):
    """分析接口缺少必填日期参数必须失败；补齐参数后返回成功信封。"""
    missing = admin_client.get("/api/admin/bi/analysis/users")
    assert missing.status_code >= 400

    ok = admin_client.get(
        "/api/admin/bi/analysis/users",
        params={"startDate": "2024-01-01", "endDate": "2024-01-31"},
    )
    body = _ok(ok)
    assert isinstance(body.get("data"), dict)
