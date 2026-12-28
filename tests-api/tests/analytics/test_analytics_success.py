import time

import pytest

from config.settings import USER_CREDENTIALS, ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS

MODULE = "analytics"


def _login_token(http_client):
    for path, payload in (
        ("/api/auth/login", {"phone": USER_CREDENTIALS["username"], "password": USER_CREDENTIALS["password"]}),
        ("/api/auth/admin/login", {"username": ADMIN_CREDENTIALS["username"], "password": ADMIN_CREDENTIALS["password"]}),
        ("/api/auth/merchant/login", {"phone": MERCHANT_CREDENTIALS["username"], "password": MERCHANT_CREDENTIALS["password"]}),
    ):
        try:
            resp = http_client.post(path, json=payload)
            body = resp.json() if resp.headers.get("content-type", "").startswith("application/json") else {}
            token = body.get("data", {}).get("token") if isinstance(body, dict) else None
            if token:
                return token
        except Exception:
            continue
    return None


def _auth(http_client):
    token = _login_token(http_client)
    if token:
        http_client.set_token(token)
    return token


def _json(resp):
    assert "application/json" in resp.headers.get("content-type", "")
    return resp.json()


def _assert_envelope(body, code=200):
    assert isinstance(body, dict)
    assert body.get("code") == code
    assert "message" in body


def _valid_tracking_event(event_name="click_btn"):
    return {
        "eventId": f"evt-{int(time.time() * 1000)}",
        "eventName": event_name,
        "sessionId": "sess-001",
        "deviceId": "dev-001",
        "timestamp": int(time.time() * 1000),
    }


# ---------- ConversionFunnelController (/api/tracking/funnels) ----------

@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0001")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("创建转化漏斗：服务为桩实现返回null，控制器仍返回201和成功信封")
def test_an_0001_create_funnel(http_client):
    _auth(http_client)
    try:
        resp = http_client.post("/api/tracking/funnels", json={"name": "test-funnel", "description": "demo"})
        assert resp.status_code == 201
        body = _json(resp)
        _assert_envelope(body, 200)
        assert "转化漏斗创建成功" in body.get("message", "")
        # 桩实现返回 null，data 允许为 null
        assert "data" in body
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0002")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("记录漏斗步骤：按源码需要funnelId路径参数和userId/stepNumber查询参数")
def test_an_0002_track_step(http_client):
    _auth(http_client)
    try:
        resp = http_client.post("/api/tracking/funnels/1/steps", params={"userId": 1, "stepNumber": 1})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert "漏斗步骤追踪成功" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0003")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取漏斗统计：时间参数可选，桩实现返回null时控制器返回200成功信封")
def test_an_0003_funnel_stats(http_client):
    _auth(http_client)
    try:
        resp = http_client.get(
            "/api/tracking/funnels/1/statistics",
            params={"startTime": "2026-01-01T00:00:00", "endTime": "2026-01-31T23:59:59"},
        )
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0004")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("按ID查询漏斗：桩实现返回null，控制器按源码返回404")
def test_an_0004_get_funnel_not_found_when_stub_null(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/tracking/funnels/1")
        assert resp.status_code == 404
        body = _json(resp)
        _assert_envelope(body, 404)
        assert "转化漏斗不存在" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0005")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("查询全部漏斗：桩实现返回空列表")
def test_an_0005_all_funnels(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/tracking/funnels")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), list)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0006")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("删除漏斗：控制器在服务无异常时返回200和data=true")
def test_an_0006_delete_funnel(http_client):
    _auth(http_client)
    try:
        resp = http_client.delete("/api/tracking/funnels/1")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert body.get("data") is True
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0007")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("查询用户漏斗进度：桩实现返回空列表")
def test_an_0007_user_progress(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/tracking/funnels/1/users/1/progress")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), list)
    finally:
        http_client.set_token(None)


# ---------- EventTrackingController (/api/tracking/events) ----------

@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0008")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("记录点击事件：properties为可选请求体，按源码使用查询参数")
def test_an_0008_track_click(http_client):
    _auth(http_client)
    try:
        resp = http_client.post(
            "/api/tracking/events/click",
            params={"userId": 1, "elementId": "btn", "pageUrl": "http://x"},
            json={},
        )
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert "点击事件追踪成功" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0009")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("记录页面浏览：duration可选，默认0")
def test_an_0009_page_view(http_client):
    _auth(http_client)
    try:
        resp = http_client.post(
            "/api/tracking/events/page-view",
            params={"userId": 1, "pageUrl": "http://x", "duration": 5},
        )
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert "页面浏览追踪成功" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0010")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("记录搜索事件：results为可选请求体")
def test_an_0010_track_search(http_client):
    _auth(http_client)
    try:
        resp = http_client.post(
            "/api/tracking/events/search",
            params={"userId": 1, "keyword": "pet"},
            json=["r1", "r2"],
        )
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert "搜索事件追踪成功" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0011")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("按用户查询事件：桩实现返回空列表")
def test_an_0011_events_by_user(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/tracking/events/user/1")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), list)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0012")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("按类型查询事件：桩实现返回空列表")
def test_an_0012_events_by_type(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/tracking/events/type/click")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), list)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0013")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("按类型统计事件数量：桩实现返回0")
def test_an_0013_count_events(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/tracking/events/count/click")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert body.get("data") == 0
    finally:
        http_client.set_token(None)


# ---------- TrackingController (/api/tracking) ----------

@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0014")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("上报单条埋点事件：按EventTrackingDTO校验必填字段")
def test_an_0014_track_event(http_client):
    _auth(http_client)
    try:
        resp = http_client.post("/api/tracking/events", json=_valid_tracking_event("page_view"))
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0015")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("批量上报埋点事件：events不能为空，元素需满足EventTrackingDTO校验")
def test_an_0015_track_events_batch(http_client):
    _auth(http_client)
    try:
        payload = {"events": [_valid_tracking_event("click_a"), _valid_tracking_event("click_b")]}
        resp = http_client.post("/api/tracking/events/batch", json=payload)
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0016")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("查询埋点事件：EventQueryDTO按查询参数绑定，桩实现返回空列表")
def test_an_0016_query_events(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/tracking/events", params={"page": 1, "size": 10, "eventName": "click"})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), list)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0017")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("查询事件统计：EventStatsQueryDTO按查询参数绑定")
def test_an_0017_event_stats(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/tracking/events/stats", params={"groupBy": "name"})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0018")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("埋点仪表盘统计：startTime/endTime可选，默认最近7天")
def test_an_0018_dashboard_stats(http_client):
    _auth(http_client)
    try:
        resp = http_client.get(
            "/api/tracking/dashboard/stats",
            params={"startTime": "2026-01-01T00:00:00", "endTime": "2026-01-07T23:59:59"},
        )
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), dict)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0019")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("埋点趋势：groupBy默认day")
def test_an_0019_event_trends(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/tracking/dashboard/trends", params={"groupBy": "day"})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), dict)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0020")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("埋点分布：返回Map结构")
def test_an_0020_event_distribution(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/tracking/dashboard/events")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), dict)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0021")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("用户活跃度统计：返回Map结构")
def test_an_0021_user_activity(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/tracking/dashboard/users")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), dict)
    finally:
        http_client.set_token(None)


# ---------- AnalyticsChartController (/api/analytics/charts) ----------

@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0022")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取图表数据：按chartCode查询，桩实现返回空ChartDataDTO")
def test_an_0022_chart_data(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/analytics/charts/test-chart", params={"startDate": "2026-01-01"})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), dict)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0023")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("批量获取图表数据：请求体为chartCodes列表")
def test_an_0023_chart_batch(http_client):
    _auth(http_client)
    try:
        resp = http_client.post("/api/analytics/charts/batch", json=["c1", "c2"])
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), list)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0024")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取仪表盘列表：dashboardType可选")
def test_an_0024_dashboards(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/analytics/charts/dashboards", params={"dashboardType": "ops"})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), list)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0025")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("按编码获取仪表盘：桩实现返回空DashboardDTO")
def test_an_0025_dashboard_by_code(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/analytics/charts/dashboards/test")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), dict)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0026")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("按ID获取仪表盘详情")
def test_an_0026_dashboard_by_id(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/analytics/charts/dashboards/1/detail")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), dict)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0027")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("创建仪表盘：请求体为DashboardDTO")
def test_an_0027_create_dashboard(http_client):
    _auth(http_client)
    try:
        resp = http_client.post("/api/analytics/charts/dashboards", json={"name": "demo-dashboard"})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0028")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("更新仪表盘")
def test_an_0028_update_dashboard(http_client):
    _auth(http_client)
    try:
        resp = http_client.put("/api/analytics/charts/dashboards/1", json={"name": "demo-dashboard-v2"})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0029")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("删除仪表盘")
def test_an_0029_delete_dashboard(http_client):
    _auth(http_client)
    try:
        resp = http_client.delete("/api/analytics/charts/dashboards/1")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0030")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取仪表盘图表数据：返回图表数据列表")
def test_an_0030_dashboard_chart_data(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/analytics/charts/dashboards/test/data")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), list)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0031")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("刷新图表缓存")
def test_an_0031_refresh_cache(http_client):
    _auth(http_client)
    try:
        resp = http_client.post("/api/analytics/charts/cache/test/refresh")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0032")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("清除图表缓存")
def test_an_0032_clear_cache(http_client):
    _auth(http_client)
    try:
        resp = http_client.delete("/api/analytics/charts/cache/test")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
    finally:
        http_client.set_token(None)


# ---------- AnalyticsPredictionController (/api/analytics/predictions) ----------

@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0033")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("收入预测：startDate/endDate必填，algorithm有默认值")
def test_an_0033_predict_revenue(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/analytics/predictions/revenue", params={"startDate": "2026-01-01", "endDate": "2026-01-31"})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), dict)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0034")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("订单预测：startDate/endDate必填")
def test_an_0034_predict_orders(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/analytics/predictions/orders", params={"startDate": "2026-01-01", "endDate": "2026-01-31", "algorithm": "moving_avg"})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), dict)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0035")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("用户增长预测：startDate/endDate必填")
def test_an_0035_predict_users(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/analytics/predictions/users", params={"startDate": "2026-01-01", "endDate": "2026-01-31"})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), dict)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0036")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("库存预测：productId可选")
def test_an_0036_predict_inventory(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/analytics/predictions/inventory", params={"startDate": "2026-01-01", "endDate": "2026-01-31", "productId": 1})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), dict)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0037")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取可用预测算法列表：桩实现返回空列表")
def test_an_0037_algorithms(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/analytics/predictions/algorithms")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), list)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0038")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取预测历史：predictionType/startDate/endDate必填")
def test_an_0038_prediction_history(http_client):
    _auth(http_client)
    try:
        resp = http_client.get(
            "/api/analytics/predictions/history",
            params={"predictionType": "revenue", "startDate": "2026-01-01", "endDate": "2026-01-31"},
        )
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0039")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("训练预测模型：四个查询参数均必填")
def test_an_0039_train_model(http_client):
    _auth(http_client)
    try:
        resp = http_client.post(
            "/api/analytics/predictions/train",
            params={
                "predictionType": "revenue",
                "algorithm": "moving_avg",
                "trainingStartDate": "2026-01-01",
                "trainingEndDate": "2026-01-31",
            },
        )
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0040")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("计算预测准确度：桩实现返回0")
def test_an_0040_accuracy(http_client):
    _auth(http_client)
    try:
        resp = http_client.get(
            "/api/analytics/predictions/accuracy",
            params={
                "predictionType": "revenue",
                "algorithm": "moving_avg",
                "testStartDate": "2026-01-01",
                "testEndDate": "2026-01-31",
            },
        )
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        # 桩实现返回 BigDecimal.ZERO，JSON里通常是 0 或 0.0
        assert body.get("data") in (0, 0.0, "0", "0.0")
    finally:
        http_client.set_token(None)


# ---------- AnalyticsReportController (/api/analytics/reports) ----------

@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0041")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取报表配置列表：reportType/businessDomain可选")
def test_an_0041_report_configs(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/analytics/reports", params={"reportType": "daily", "businessDomain": "sales"})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), list)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0042")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取报表配置详情：桩实现返回空ReportConfigDTO")
def test_an_0042_report_config(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/analytics/reports/1")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), dict)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0043")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("创建报表配置：请求体为ReportConfigDTO")
def test_an_0043_create_report(http_client):
    _auth(http_client)
    try:
        resp = http_client.post("/api/analytics/reports", json={"name": "demo-report"})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0044")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("更新报表配置")
def test_an_0044_update_report(http_client):
    _auth(http_client)
    try:
        resp = http_client.put("/api/analytics/reports/1", json={"name": "demo-report-v2"})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0045")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("删除报表配置")
def test_an_0045_delete_report(http_client):
    _auth(http_client)
    try:
        resp = http_client.delete("/api/analytics/reports/1")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0046")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("生成报表数据：params为可选请求体")
def test_an_0046_generate_report(http_client):
    _auth(http_client)
    try:
        resp = http_client.post("/api/analytics/reports/1/generate", json={"startDate": "2026-01-01"})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), dict)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0047")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("生成自定义报表：configDTO为请求体，params为查询参数")
def test_an_0047_custom_report(http_client):
    _auth(http_client)
    try:
        resp = http_client.post(
            "/api/analytics/reports/custom/generate",
            params={"startDate": "2026-01-01"},
            json={"name": "custom"},
        )
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), dict)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0048")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("导出报表为Excel：返回二进制流和Content-Disposition")
def test_an_0048_export_excel(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/analytics/reports/1/export/excel")
        assert resp.status_code == 200
        assert "attachment" in resp.headers.get("Content-Disposition", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0049")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("导出报表为PDF：返回二进制流")
def test_an_0049_export_pdf(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/analytics/reports/1/export/pdf")
        assert resp.status_code == 200
        assert "attachment" in resp.headers.get("Content-Disposition", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0050")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("导出报表为CSV：返回二进制流")
def test_an_0050_export_csv(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/analytics/reports/1/export/csv")
        assert resp.status_code == 200
        assert "attachment" in resp.headers.get("Content-Disposition", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0051")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("导出自定义数据为Excel：ExportRequest含data/headers")
def test_an_0051_export_data_excel(http_client):
    _auth(http_client)
    try:
        resp = http_client.post(
            "/api/analytics/reports/export/excel",
            json={"data": [{"a": 1}], "headers": ["a"], "fileName": "demo.xlsx"},
        )
        assert resp.status_code == 200
        assert "attachment" in resp.headers.get("Content-Disposition", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0052")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("导出自定义数据为PDF：ExportPdfRequest含data/headers/title")
def test_an_0052_export_data_pdf(http_client):
    _auth(http_client)
    try:
        resp = http_client.post(
            "/api/analytics/reports/export/pdf",
            json={"data": [{"a": 1}], "headers": ["a"], "title": "demo.pdf"},
        )
        assert resp.status_code == 200
        assert "attachment" in resp.headers.get("Content-Disposition", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0053")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("导出自定义数据为CSV")
def test_an_0053_export_data_csv(http_client):
    _auth(http_client)
    try:
        resp = http_client.post(
            "/api/analytics/reports/export/csv",
            json={"data": [{"a": 1}], "headers": ["a"]},
        )
        assert resp.status_code == 200
        assert "attachment" in resp.headers.get("Content-Disposition", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0054")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("设置报表定时任务：cronExpression为查询参数")
def test_an_0054_schedule_report(http_client):
    _auth(http_client)
    try:
        resp = http_client.post("/api/analytics/reports/1/schedule", params={"cronExpression": "0 0 * * *"})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0055")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("取消报表定时任务")
def test_an_0055_cancel_schedule(http_client):
    _auth(http_client)
    try:
        resp = http_client.delete("/api/analytics/reports/1/schedule")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
    finally:
        http_client.set_token(None)


# ---------- AnalyticsStatisticsController (/api/analytics) ----------

@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0056")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取仪表盘统计：startDate/endDate可选，默认最近30天")
def test_an_0056_dashboard_stats(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/analytics/dashboard", params={"startDate": "2026-01-01", "endDate": "2026-01-31"})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), dict)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0057")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取实时指标")
def test_an_0057_realtime(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/analytics/realtime")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), dict)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0058")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取业务统计：startDate/endDate必填")
def test_an_0058_business_stats(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/analytics/business", params={"startDate": "2026-01-01", "endDate": "2026-01-31"})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), dict)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0059")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取用户分析：startDate/endDate必填")
def test_an_0059_user_analysis(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/analytics/user", params={"startDate": "2026-01-01", "endDate": "2026-01-31"})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), dict)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0060")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取服务分析：startDate/endDate必填")
def test_an_0060_service_analysis(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/analytics/service", params={"startDate": "2026-01-01", "endDate": "2026-01-31"})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), dict)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0061")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("刷新每日统计：date必填")
def test_an_0061_refresh_daily(http_client):
    _auth(http_client)
    try:
        resp = http_client.post("/api/analytics/refresh/daily", params={"date": "2026-01-01"})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0062")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("刷新每小时统计")
def test_an_0062_refresh_hourly(http_client):
    _auth(http_client)
    try:
        resp = http_client.post("/api/analytics/refresh/hourly")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
    finally:
        http_client.set_token(None)


# ---------- UserSegmentController (/api/v1/segments) ----------

@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0063")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("创建用户分群：返回201")
def test_an_0063_create_segment(http_client):
    _auth(http_client)
    try:
        resp = http_client.post("/api/v1/segments", json={"segmentName": "seg", "segmentCode": "seg-1", "status": "active"})
        assert resp.status_code == 201
        body = _json(resp)
        _assert_envelope(body, 200)
        assert "分群创建成功" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0064")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取全部分群：桩实现返回空列表")
def test_an_0064_all_segments(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/v1/segments")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), list)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0065")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取活跃分群")
def test_an_0065_active_segments(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/v1/segments/active")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), list)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0066")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("按ID获取分群：桩实现返回null，控制器返回404")
def test_an_0066_segment_by_id_not_found(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/v1/segments/1")
        assert resp.status_code == 404
        body = _json(resp)
        _assert_envelope(body, 404)
        assert "分群不存在" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0067")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("获取分群用户列表：page/size有默认值")
def test_an_0067_segment_users(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/v1/segments/1/users", params={"page": 0, "size": 20})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), list)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0068")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("识别高价值用户：rule可选")
def test_an_0068_high_value(http_client):
    _auth(http_client)
    try:
        resp = http_client.post("/api/v1/segments/high-value")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), list)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0069")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("识别流失风险用户：rule可选")
def test_an_0069_churn_risk(http_client):
    _auth(http_client)
    try:
        resp = http_client.post("/api/v1/segments/churn-risk", json={"minScore": 60})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), list)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0070")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("更新分群：segmentId写入请求体")
def test_an_0070_update_segment(http_client):
    _auth(http_client)
    try:
        resp = http_client.put("/api/v1/segments/1", json={"segmentName": "seg-updated"})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert "分群更新成功" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0071")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("删除分群：桩实现返回false，控制器返回404")
def test_an_0071_delete_segment_not_found(http_client):
    _auth(http_client)
    try:
        resp = http_client.delete("/api/v1/segments/1")
        assert resp.status_code == 404
        body = _json(resp)
        _assert_envelope(body, 404)
        assert "分群不存在" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0072")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("刷新分群用户数量：桩实现返回false，控制器返回404")
def test_an_0072_refresh_count_not_found(http_client):
    _auth(http_client)
    try:
        resp = http_client.post("/api/v1/segments/1/refresh")
        assert resp.status_code == 404
        body = _json(resp)
        _assert_envelope(body, 404)
        assert "分群不存在" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0073")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("添加用户到分群：桩实现返回false，控制器返回404")
def test_an_0073_add_users_not_found(http_client):
    _auth(http_client)
    try:
        resp = http_client.post("/api/v1/segments/1/users", json=[1, 2])
        assert resp.status_code == 404
        body = _json(resp)
        _assert_envelope(body, 404)
        assert "分群不存在" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0074")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("从分群移除用户：桩实现返回false，控制器返回404")
def test_an_0074_remove_users_not_found(http_client):
    _auth(http_client)
    try:
        resp = http_client.delete("/api/v1/segments/1/users", json=[1, 2])
        assert resp.status_code == 404
        body = _json(resp)
        _assert_envelope(body, 404)
        assert "分群不存在" in body.get("message", "")
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0075")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("按规则识别用户")
def test_an_0075_identify(http_client):
    _auth(http_client)
    try:
        resp = http_client.post("/api/v1/segments/identify", json={"name": "rule", "minScore": 50})
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert isinstance(body.get("data"), list)
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0076")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("计算用户价值评分：返回userId/valueScore/level")
def test_an_0076_value_score(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/v1/segments/users/1/value-score")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        data = body.get("data")
        assert isinstance(data, dict)
        assert data.get("userId") == 1
        assert data.get("valueScore") == 0
        assert data.get("level") == "潜在价值"
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0077")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("计算用户流失风险评分：返回userId/churnRiskScore/riskLevel")
def test_an_0077_churn_score(http_client):
    _auth(http_client)
    try:
        resp = http_client.get("/api/v1/segments/users/1/churn-risk-score")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        data = body.get("data")
        assert isinstance(data, dict)
        assert data.get("userId") == 1
        assert data.get("churnRiskScore") == 0
        assert data.get("riskLevel") == "低风险"
    finally:
        http_client.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.priority("P2")
@pytest.mark.api_id("API-AN-0078")
@pytest.mark.scenario_id("SC-GEN-0001")
@pytest.mark.purpose("刷新所有分群：返回消息")
def test_an_0078_refresh_all(http_client):
    _auth(http_client)
    try:
        resp = http_client.post("/api/v1/segments/refresh-all")
        assert resp.status_code == 200
        body = _json(resp)
        _assert_envelope(body, 200)
        assert "所有分群已刷新" in body.get("message", "")
    finally:
        http_client.set_token(None)
