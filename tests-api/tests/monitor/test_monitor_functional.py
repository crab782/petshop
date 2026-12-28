"""monitor 模块功能测试（跨接口业务行为）。

说明：
- MonitoringServiceImpl 全部方法为 stub：createAlert 返回 0L，checkServiceHealth/detectAnomaly/
  getAlertStatistics 返回空 Map，查询列表返回空列表，详情返回 null，通知/处理/忽略返回 false。
- 功能测试只断言可观测行为：统一信封、@Valid 校验、缺参/类型转换错误、角色访问与模块无前端页面。
- 已知缺陷（按真实行为断言并在用例文档记录）：
  1. `/api/v1/monitoring/anomaly`、`handle`、`ignore` 缺少必填参数或类型转换失败返回 HTTP 500（期望 400）。
  2. 11 个端点均需登录但无 `@PreAuthorize`，管理员/商家/用户三种角色均可调用。
  3. 错误方法（GET /alerts）与不存在的路径返回 HTTP 500 统一错误信封而非 405/404。
"""
from __future__ import annotations

import pytest

from config.settings import ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS, USER_CREDENTIALS

MODULE = "monitor"


def _json(resp):
    assert "application/json" in (resp.headers.get("content-type") or ""), f"非 JSON 响应: {resp.status_code}"
    return resp.json()


def _envelope(resp, expected_code=200):
    body = _json(resp)
    assert isinstance(body, dict), f"期望统一信封，实际: {str(body)[:120]}"
    assert body.get("code") == expected_code, f"期望 code={expected_code}，实际 {body}"
    assert "message" in body
    assert "data" in body
    assert isinstance(body.get("success"), bool)
    return body


def _login(client, path, payload):
    resp = client.post(path, json=payload)
    token = (_json(resp).get("data") or {}).get("token")
    assert token, f"登录失败: {path}"
    return token


@pytest.fixture(scope="module")
def admin_client(http_client):
    other = http_client.__class__()
    other.set_token(_login(other, "/api/auth/admin/login", {
        "username": ADMIN_CREDENTIALS["username"], "password": ADMIN_CREDENTIALS["password"],
    }))
    yield other
    other.set_token(None)
    other.close()


@pytest.fixture(scope="module")
def merchant_client(http_client):
    other = http_client.__class__()
    other.set_token(_login(other, "/api/auth/merchant/login", {
        "phone": MERCHANT_CREDENTIALS["username"], "password": MERCHANT_CREDENTIALS["password"],
    }))
    yield other
    other.set_token(None)
    other.close()


@pytest.fixture(scope="module")
def user_client(http_client):
    other = http_client.__class__()
    other.set_token(_login(other, "/api/auth/login", {
        "phone": USER_CREDENTIALS["username"], "password": USER_CREDENTIALS["password"],
    }))
    yield other
    other.set_token(None)
    other.close()


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_alert_create_validation_and_success_envelope(admin_client):
    """创建告警：合法请求返回 200/告警创建成功/data=0；缺必填或超长返回 400 Validation failed。"""
    created = admin_client.post("/api/v1/monitoring/alerts", json={
        "alertType": "business_metric",
        "alertLevel": "critical",
        "title": "支付失败率升高",
        "description": "最近 5 分钟支付失败率超过阈值",
        "serviceName": "payment-service",
        "metricType": "payment_failure_rate",
        "threshold": 5.0,
        "actualValue": 8.3,
    })
    assert created.status_code == 200
    body = _envelope(created)
    assert body["message"] == "告警创建成功"
    assert body["data"] == 0
    assert body["success"] is True

    invalid_payloads = [
        {},
        {"alertType": "service_health", "alertLevel": "warning"},
        {"alertType": "", "alertLevel": "warning", "title": "t"},
        {"alertType": "service_health", "alertLevel": "", "title": "t"},
        {"alertType": "service_health", "alertLevel": "warning", "title": "x" * 201},
    ]
    for payload in invalid_payloads:
        resp = admin_client.post("/api/v1/monitoring/alerts", json=payload)
        assert resp.status_code == 400, f"payload 应被校验拒绝: {payload}"
        err = _envelope(resp, 400)
        assert err["message"] == "Validation failed"
        assert err["success"] is False
        assert err["data"] is None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_health_check_validation_and_success(admin_client):
    """健康检查：合法请求返回 200 空对象成功信封；缺/空 serviceName 返回 400 校验失败。"""
    ok = admin_client.post("/api/v1/monitoring/health", json={
        "serviceName": "order-service",
        "instanceId": "order-1",
        "checkType": "full",
        "checkItems": "database,cache",
        "timeout": 10,
        "detailed": True,
    })
    assert ok.status_code == 200
    body = _envelope(ok)
    assert body["message"] == "success"
    assert body["data"] == {}
    assert body["success"] is True

    for payload in ({}, {"serviceName": ""}, {"serviceName": "   "}):
        resp = admin_client.post("/api/v1/monitoring/health", json=payload)
        assert resp.status_code == 400, f"payload 应被校验拒绝: {payload}"
        err = _envelope(resp, 400)
        assert err["message"] == "Validation failed"
        assert err["success"] is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_anomaly_detection_params_and_error_envelope(admin_client):
    """异常检测：必填查询参数齐全返回空对象成功信封；缺参/类型错误当前返回 500（期望 400）。"""
    ok = admin_client.post(
        "/api/v1/monitoring/anomaly",
        params={"metricType": "cpu_usage", "threshold": 85.5},
    )
    assert ok.status_code == 200
    body = _envelope(ok)
    assert body["message"] == "success"
    assert body["data"] == {}
    assert body["success"] is True

    missing_metric = admin_client.post("/api/v1/monitoring/anomaly", params={"threshold": 85.5})
    assert missing_metric.status_code == 500
    err = _envelope(missing_metric, 500)
    assert "Required request parameter" in err["message"]
    assert "metricType" in err["message"]

    missing_threshold = admin_client.post("/api/v1/monitoring/anomaly", params={"metricType": "cpu_usage"})
    assert missing_threshold.status_code == 500
    err = _envelope(missing_threshold, 500)
    assert "Required request parameter" in err["message"]
    assert "threshold" in err["message"]

    bad_threshold = admin_client.post(
        "/api/v1/monitoring/anomaly",
        params={"metricType": "cpu_usage", "threshold": "abc"},
    )
    assert bad_threshold.status_code == 500
    err = _envelope(bad_threshold, 500)
    assert "Failed to convert value" in err["message"]
    assert "Double" in err["message"]


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_alert_query_stub_shapes_are_consistent(admin_client):
    """告警查询：状态/服务/级别列表为空数组，详情为 null，统计为空对象；路径类型错误 500。"""
    status = admin_client.get("/api/v1/monitoring/alerts/status/active")
    assert status.status_code == 200
    assert _envelope(status)["data"] == []

    detail = admin_client.get("/api/v1/monitoring/alerts/1")
    assert detail.status_code == 200
    assert _envelope(detail)["data"] is None

    stats = admin_client.get("/api/v1/monitoring/alerts/statistics")
    assert stats.status_code == 200
    assert _envelope(stats)["data"] == {}

    by_service = admin_client.get("/api/v1/monitoring/alerts/service/order-service")
    assert by_service.status_code == 200
    assert _envelope(by_service)["data"] == []

    by_level = admin_client.get("/api/v1/monitoring/alerts/level/critical")
    assert by_level.status_code == 200
    assert _envelope(by_level)["data"] == []

    bad_id = admin_client.get("/api/v1/monitoring/alerts/not-a-number")
    assert bad_id.status_code == 500
    err = _envelope(bad_id, 500)
    assert "Failed to convert value" in err["message"]
    assert "Long" in err["message"]


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_alert_action_messages_and_required_handler_id(admin_client):
    """告警动作：notify 固定“通知发送失败”；handle/ignore 带 handlerId 返回失败布尔值；缺 handlerId 500。"""
    notify = admin_client.post("/api/v1/monitoring/alerts/1/notify")
    assert notify.status_code == 200
    body = _envelope(notify)
    assert body["message"] == "通知发送失败"
    assert body["data"] is False
    assert body["success"] is True

    handled = admin_client.post(
        "/api/v1/monitoring/alerts/1/handle",
        params={
            "handlerId": 1,
            "handlerName": "admin",
            "handleRemark": "restarted service",
            "solution": "restart",
        },
    )
    assert handled.status_code == 200
    body = _envelope(handled)
    assert body["message"] == "处理失败"
    assert body["data"] is False

    ignored = admin_client.post(
        "/api/v1/monitoring/alerts/1/ignore",
        params={"handlerId": 1, "handlerName": "admin", "handleRemark": "known noise"},
    )
    assert ignored.status_code == 200
    body = _envelope(ignored)
    assert body["message"] == "忽略失败"
    assert body["data"] is False

    for action in ("handle", "ignore"):
        resp = admin_client.post(f"/api/v1/monitoring/alerts/1/{action}")
        assert resp.status_code == 500, f"{action} 缺 handlerId 当前应返回 500"
        err = _envelope(resp, 500)
        assert "Required request parameter" in err["message"]
        assert "handlerId" in err["message"]


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_all_roles_access_monitoring_and_unknown_path_behavior(
    admin_client, merchant_client, user_client
):
    """鉴权矩阵：三角色均可访问监控接口（无 @PreAuthorize）；错误方法/不存在路径返回 500 信封。"""
    for client in (admin_client, merchant_client, user_client):
        stats = client.get("/api/v1/monitoring/alerts/statistics")
        assert stats.status_code == 200
        assert _envelope(stats)["success"] is True

        created = client.post("/api/v1/monitoring/alerts", json={
            "alertType": "system_resource",
            "alertLevel": "info",
            "title": "role access check",
        })
        assert created.status_code == 200
        assert _envelope(created)["message"] == "告警创建成功"

    wrong_method = admin_client.get("/api/v1/monitoring/alerts")
    assert wrong_method.status_code == 500
    wrong_body = _envelope(wrong_method, 500)
    assert "Request method 'GET' is not supported" in wrong_body["message"]

    unknown_path = admin_client.get("/api/monitoring/alerts")
    assert unknown_path.status_code == 500
    unknown_body = _envelope(unknown_path, 500)
    assert "No static resource" in unknown_body["message"]
