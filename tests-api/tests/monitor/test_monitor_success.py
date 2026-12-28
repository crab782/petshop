import pytest

MODULE = "monitor"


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
def test_monitor_get_endpoints(admin_client):
    cases = [
        ("/api/v1/monitoring/alerts/status/active", list),
        ("/api/v1/monitoring/alerts/1", None),
        ("/api/v1/monitoring/alerts/statistics", dict),
        ("/api/v1/monitoring/alerts/service/foo", list),
        ("/api/v1/monitoring/alerts/level/high", list),
    ]
    for path, expected_type in cases:
        r = admin_client.get(path)
        b = _json(r)
        assert r.status_code == 200
        assert b.get("code") == 200
        assert b.get("message") == "success"
        assert b.get("success") is True
        if expected_type is not None:
            assert isinstance(b.get("data"), expected_type)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_monitor_post_validation(admin_client):
    for path in ["/api/v1/monitoring/alerts", "/api/v1/monitoring/health"]:
        r = admin_client.post(path, json={})
        b = _json(r)
        assert r.status_code == 400
        assert b.get("code") == 400
        assert b.get("message") == "Validation failed"

    r = admin_client.post("/api/v1/monitoring/anomaly", json={})
    b = _json(r)
    assert r.status_code == 500
    assert b.get("code") == 500


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_monitor_post_success_and_actions(admin_client):
    # 创建告警：满足 @Valid 必填字段，Service stub 返回 0L
    created = admin_client.post("/api/v1/monitoring/alerts", json={
        "alertType": "service_health",
        "alertLevel": "warning",
        "title": "订单服务健康检查告警",
    })
    created_body = _json(created)
    assert created.status_code == 200
    assert created_body.get("code") == 200
    assert created_body.get("message") == "告警创建成功"
    assert created_body.get("data") == 0
    assert created_body.get("success") is True

    # 健康检查：返回空 Map 成功信封
    health = admin_client.post("/api/v1/monitoring/health", json={
        "serviceName": "order-service",
        "checkType": "quick",
        "timeout": 5,
        "detailed": True,
    })
    health_body = _json(health)
    assert health.status_code == 200
    assert health_body.get("code") == 200
    assert health_body.get("message") == "success"
    assert health_body.get("data") == {}

    # 异常检测：指标类型与阈值通过查询参数传递
    anomaly = admin_client.post(
        "/api/v1/monitoring/anomaly",
        params={"metricType": "cpu_usage", "threshold": 90},
    )
    anomaly_body = _json(anomaly)
    assert anomaly.status_code == 200
    assert anomaly_body.get("code") == 200
    assert anomaly_body.get("message") == "success"
    assert anomaly_body.get("data") == {}

    # 发送通知：Service stub 恒返回 false
    notify = admin_client.post("/api/v1/monitoring/alerts/1/notify")
    notify_body = _json(notify)
    assert notify.status_code == 200
    assert notify_body.get("code") == 200
    assert notify_body.get("message") == "通知发送失败"
    assert notify_body.get("data") is False

    # 处理告警：handlerId 必填，可选参数透传；stub 恒返回 false
    handle = admin_client.post(
        "/api/v1/monitoring/alerts/1/handle",
        params={
            "handlerId": 1,
            "handlerName": "admin",
            "handleRemark": "checked",
            "solution": "restarted",
        },
    )
    handle_body = _json(handle)
    assert handle.status_code == 200
    assert handle_body.get("code") == 200
    assert handle_body.get("message") == "处理失败"
    assert handle_body.get("data") is False

    # 忽略告警：handlerId 必填；stub 恒返回 false
    ignore = admin_client.post(
        "/api/v1/monitoring/alerts/1/ignore",
        params={"handlerId": 1, "handlerName": "admin", "handleRemark": "ignored"},
    )
    ignore_body = _json(ignore)
    assert ignore.status_code == 200
    assert ignore_body.get("code") == 200
    assert ignore_body.get("message") == "忽略失败"
    assert ignore_body.get("data") is False
