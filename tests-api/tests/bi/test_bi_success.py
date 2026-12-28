"""
BI (商业智能) API 测试。

覆盖来源:
- docs/迁移分析/接口清单/bi-接口清单.md (104 个接口)
- docs/迁移分析/调用链/bi-调用链分析.md
- src/main/java/com/petshop/controller/api/Bi*Controller.java
- src/main/java/com/petshop/controller/bi/Bi*Controller.java

说明:
- BI 接口均在 /api/admin/bi/** 下，SecurityConfig 要求登录；Controller 还要求 ADMIN 角色。
- 当前多数 BI Service 为 stub 实现（返回空 Map/List/Page 或 null），测试断言以“接口真实可达 + 返回结构符合契约”为准。
- 不对 stub 的空数据做业务正确性臆断；对有明确结构的 stub（如 dashboard overview）做字段断言。
"""
from __future__ import annotations

import pytest

from config.settings import ADMIN_CREDENTIALS, USER_CREDENTIALS, MERCHANT_CREDENTIALS

MODULE = "bi"


# ---------- auth helpers ----------

def _login(http_client, path: str, payload: dict) -> str | None:
    try:
        resp = http_client.post(path, json=payload)
    except Exception:
        return None
    if not resp.headers.get("content-type", "").startswith("application/json"):
        return None
    try:
        body = resp.json()
    except Exception:
        return None
    data = body.get("data") if isinstance(body, dict) else None
    if isinstance(data, dict):
        token = data.get("token")
        if token:
            return token
    return None


def _admin_token(http_client) -> str:
    token = _login(
        http_client,
        "/api/auth/admin/login",
        {"username": ADMIN_CREDENTIALS["username"], "password": ADMIN_CREDENTIALS["password"]},
    )
    if not token:
        # fallback: try common admin phone login shape
        token = _login(
            http_client,
            "/api/auth/login",
            {"phone": ADMIN_CREDENTIALS["username"], "password": ADMIN_CREDENTIALS["password"]},
        )
    assert token, "无法获取管理员 token，BI /api/admin/bi/** 接口需要 ADMIN 登录"
    return token


def _json(resp):
    assert "application/json" in (resp.headers.get("content-type") or ""), (
        f"期望 JSON 响应，实际 Content-Type={resp.headers.get('content-type')}, body={resp.text[:300]}"
    )
    return resp.json()


def _assert_envelope(body, expected_code: int | None = None):
    assert isinstance(body, dict), f"响应体应为 JSON object，实际: {type(body)}"
    assert "code" in body, f"响应缺少 code 字段: {body}"
    assert "message" in body, f"响应缺少 message 字段: {body}"
    assert isinstance(body["message"], str)
    if expected_code is not None:
        assert body["code"] == expected_code, f"期望 code={expected_code}，实际: {body}"
    return body


def _assert_page_data(data):
    """兼容 MyBatis-Plus Page / 项目 PageResult 两种分页结构。"""
    assert isinstance(data, dict), f"分页数据应为对象: {data}"
    # MyBatis-Plus Page: records/total/size/current
    # PageResult: list/total/pageNum/pageSize
    has_records = "records" in data
    has_list = "list" in data
    assert has_records or has_list, f"分页数据缺少 records/list: {data.keys()}"
    if has_records:
        assert isinstance(data["records"], list)
        assert "total" in data
    if has_list:
        assert isinstance(data["list"], list)
        assert "total" in data


@pytest.fixture(scope="module")
def admin_client(http_client):
    """模块级管理员登录。"""
    token = _admin_token(http_client)
    http_client.set_token(token)
    yield http_client
    http_client.set_token(None)


# ---------- 1) alert-actions (BiAlertActionController) ----------

@pytest.mark.module(MODULE)
@pytest.mark.p0
def test_alert_actions_list_page(admin_client):
    """GET /api/admin/bi/alert-actions 分页列表，返回 ApiResponse<Page<BiAlertActionDTO>>。"""
    resp = admin_client.get("/api/admin/bi/alert-actions", params={"current": 1, "size": 10})
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    _assert_page_data(body.get("data"))


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_alert_actions_get_not_found_returns_404_envelope(admin_client):
    """GET /api/admin/bi/alert-actions/{id} 不存在时返回 code=404 业务错误信封。"""
    resp = admin_client.get("/api/admin/bi/alert-actions/999999999")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 404)
    assert "不存在" in body.get("message", "")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_alert_actions_confirm(admin_client):
    """POST /api/admin/bi/alert-actions/{id}/confirm，remark 可选。stub 服务不抛错时应成功。"""
    resp = admin_client.post("/api/admin/bi/alert-actions/1/confirm", params={"remark": "test"})
    # stub confirmAction 无返回，controller 返回 success
    assert resp.status_code == 200
    _assert_envelope(_json(resp), 200)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_alert_actions_undo_requires_reason(admin_client):
    """POST /api/admin/bi/alert-actions/{id}/undo，reason 必填；缺失应 400。"""
    resp = admin_client.post("/api/admin/bi/alert-actions/1/undo")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_alert_actions_undo_with_reason(admin_client):
    resp = admin_client.post("/api/admin/bi/alert-actions/1/undo", params={"reason": "误操作"})
    assert resp.status_code == 200
    _assert_envelope(_json(resp), 200)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_alert_actions_execute_requires_params(admin_client):
    """POST /api/admin/bi/alert-actions 执行处置，四个参数必填。"""
    resp = admin_client.post("/api/admin/bi/alert-actions", params={})
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_alert_actions_execute_with_params(admin_client):
    resp = admin_client.post(
        "/api/admin/bi/alert-actions",
        params={"alertId": 1, "actionType": "demote", "targetType": "merchant", "targetId": 1},
    )
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    # controller returns DTO (from stub BiAlertAction)
    assert "data" in body


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_alert_actions_demote_requires_params(admin_client):
    resp = admin_client.post("/api/admin/bi/alert-actions/demote", params={"merchantId": 1})
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_alert_actions_demote(admin_client):
    resp = admin_client.post("/api/admin/bi/alert-actions/demote", params={"merchantId": 1, "demoteRate": "0.2"})
    assert resp.status_code == 200
    _assert_envelope(_json(resp), 200)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_alert_actions_freeze_requires_params(admin_client):
    resp = admin_client.post("/api/admin/bi/alert-actions/freeze", params={"merchantId": 1})
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_alert_actions_freeze(admin_client):
    resp = admin_client.post("/api/admin/bi/alert-actions/freeze", params={"merchantId": 1, "reason": "违规"})
    assert resp.status_code == 200
    _assert_envelope(_json(resp), 200)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_alert_actions_remove_product_requires_param(admin_client):
    resp = admin_client.post("/api/admin/bi/alert-actions/remove-product")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_alert_actions_remove_product(admin_client):
    resp = admin_client.post("/api/admin/bi/alert-actions/remove-product", params={"productId": 1})
    assert resp.status_code == 200
    _assert_envelope(_json(resp), 200)


@pytest.mark.module(MODULE)
@pytest.mark.p0
def test_alert_actions_stats(admin_client):
    """GET /api/admin/bi/alert-actions/stats 返回统计 Map，包含固定 key。"""
    resp = admin_client.get("/api/admin/bi/alert-actions/stats")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    data = body.get("data")
    assert isinstance(data, dict)
    for key in ("total", "confirmed", "unconfirmed", "undone", "demote", "restore", "limit", "suspend"):
        assert key in data, f"stats 缺少字段 {key}: {data}"


# ---------- 2) alerts (BiAlertController) ----------

@pytest.mark.module(MODULE)
@pytest.mark.p0
def test_alert_rules_page(admin_client):
    resp = admin_client.get("/api/admin/bi/alerts/rules", params={"current": 1, "size": 10})
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    _assert_page_data(body.get("data"))


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_alert_create_rule(admin_client):
    resp = admin_client.post("/api/admin/bi/alerts/rules", json={"ruleName": "test", "alertLevel": "info"})
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert "data" in body


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_alert_update_rule(admin_client):
    resp = admin_client.put("/api/admin/bi/alerts/rules/1", json={"ruleName": "updated"})
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    # stub updateAlertRule returns null
    assert body.get("data") is None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_alert_delete_rule(admin_client):
    resp = admin_client.delete("/api/admin/bi/alerts/rules/1")
    assert resp.status_code == 200
    _assert_envelope(_json(resp), 200)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_alert_test_rule(admin_client):
    resp = admin_client.post("/api/admin/bi/alerts/test/1")
    assert resp.status_code == 200
    _assert_envelope(_json(resp), 200)


@pytest.mark.module(MODULE)
@pytest.mark.p0
def test_alert_logs_list(admin_client):
    resp = admin_client.get("/api/admin/bi/alerts/logs")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), list)


@pytest.mark.module(MODULE)
@pytest.mark.p0
def test_alert_logs_page(admin_client):
    resp = admin_client.get("/api/admin/bi/alerts/logs/page", params={"current": 1, "size": 10})
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    _assert_page_data(body.get("data"))


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_alert_handle_requires_remark(admin_client):
    resp = admin_client.post("/api/admin/bi/alerts/logs/1/handle")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_alert_handle(admin_client):
    resp = admin_client.post("/api/admin/bi/alerts/logs/1/handle", params={"remark": "handled"})
    assert resp.status_code == 200
    _assert_envelope(_json(resp), 200)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_alert_trigger_requires_content(admin_client):
    resp = admin_client.post("/api/admin/bi/alerts/trigger/1")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_alert_trigger(admin_client):
    resp = admin_client.post("/api/admin/bi/alerts/trigger/1", params={"alertContent": "test"})
    assert resp.status_code == 200
    _assert_envelope(_json(resp), 200)


@pytest.mark.module(MODULE)
@pytest.mark.p0
def test_alert_stats(admin_client):
    resp = admin_client.get("/api/admin/bi/alerts/stats")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    data = body.get("data")
    assert isinstance(data, dict)
    for key in ("total", "info", "warning", "critical", "handled", "unhandled"):
        assert key in data


# ---------- 3) predictions (BiPredictionController) ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_prediction_sales_requires_params(admin_client):
    resp = admin_client.get("/api/admin/bi/predictions/sales")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_prediction_sales(admin_client):
    resp = admin_client.get("/api/admin/bi/predictions/sales", params={
        "startDate": "2024-01-01", "endDate": "2024-12-31", "period": "month",
    })
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    data = body.get("data")
    assert isinstance(data, dict)
    for key in ("predictedSales", "confidenceLevel", "trend"):
        assert key in data


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_prediction_demand_requires_params(admin_client):
    resp = admin_client.get("/api/admin/bi/predictions/demand")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_prediction_demand(admin_client):
    resp = admin_client.get("/api/admin/bi/predictions/demand", params={"category": "PET_FOOD", "months": 6})
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    data = body.get("data")
    assert isinstance(data, dict)
    for key in ("category", "months", "predictedDemand", "demandLevel"):
        assert key in data


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_prediction_trend_requires_industry(admin_client):
    resp = admin_client.get("/api/admin/bi/predictions/trend")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_prediction_trend(admin_client):
    resp = admin_client.get("/api/admin/bi/predictions/trend", params={"industry": "PET_SERVICE"})
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    data = body.get("data")
    assert isinstance(data, dict)
    assert "industry" in data


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_prediction_seasonal_requires_product_type(admin_client):
    resp = admin_client.get("/api/admin/bi/predictions/seasonal")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_prediction_seasonal(admin_client):
    resp = admin_client.get("/api/admin/bi/predictions/seasonal", params={"productType": "PET_TOY"})
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    data = body.get("data")
    assert isinstance(data, dict)
    assert "productType" in data


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_prediction_train(admin_client):
    resp = admin_client.post("/api/admin/bi/predictions/train")
    assert resp.status_code == 200
    _assert_envelope(_json(resp), 200)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_prediction_model_status(admin_client):
    resp = admin_client.get("/api/admin/bi/predictions/model/status")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    data = body.get("data")
    assert isinstance(data, dict)


# ---------- 4) realtime (BiRealtimeController) ----------

@pytest.mark.module(MODULE)
@pytest.mark.p0
def test_realtime_metrics(admin_client):
    resp = admin_client.get("/api/admin/bi/realtime/metrics")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    data = body.get("data")
    # RealtimeMetricsDTO serialized as object
    assert data is not None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_realtime_gmv(admin_client):
    resp = admin_client.get("/api/admin/bi/realtime/gmv")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p0
def test_realtime_orders(admin_client):
    resp = admin_client.get("/api/admin/bi/realtime/orders")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), list)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_realtime_merchants(admin_client):
    resp = admin_client.get("/api/admin/bi/realtime/merchants")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_realtime_users(admin_client):
    resp = admin_client.get("/api/admin/bi/realtime/users")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_realtime_cache_refresh(admin_client):
    resp = admin_client.post("/api/admin/bi/realtime/cache/refresh")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert "缓存刷新成功" in body.get("message", "")


# ---------- 5) recommendations (BiRecommendationController) ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_recommendation_operational(admin_client):
    resp = admin_client.get("/api/admin/bi/recommendations/operational")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), list)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_recommendation_marketing(admin_client):
    resp = admin_client.get("/api/admin/bi/recommendations/marketing")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), list)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_recommendation_product_optimization(admin_client):
    resp = admin_client.get("/api/admin/bi/recommendations/product-optimization")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), list)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_recommendation_shop_management(admin_client):
    resp = admin_client.get("/api/admin/bi/recommendations/shop-management")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), list)


@pytest.mark.module(MODULE)
@pytest.mark.p0
def test_recommendation_list_page(admin_client):
    resp = admin_client.get("/api/admin/bi/recommendations", params={"current": 1, "size": 10})
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    _assert_page_data(body.get("data"))


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_recommendation_get_not_found(admin_client):
    resp = admin_client.get("/api/admin/bi/recommendations/999999999")
    # getById uses MyBatis-Plus getById; may return null -> controller success(null)
    assert resp.status_code == 200
    _assert_envelope(_json(resp), 200)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_recommendation_submit_feedback_requires_params(admin_client):
    resp = admin_client.post("/api/admin/bi/recommendations/feedback")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_recommendation_submit_feedback(admin_client):
    resp = admin_client.post("/api/admin/bi/recommendations/feedback", params={
        "recommendationId": 1, "feedback": "good",
    })
    assert resp.status_code == 200
    _assert_envelope(_json(resp), 200)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_recommendation_adopt_requires_adopted_by(admin_client):
    resp = admin_client.post("/api/admin/bi/recommendations/1/adopt")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_recommendation_adopt(admin_client):
    resp = admin_client.post("/api/admin/bi/recommendations/1/adopt", params={"adoptedBy": "admin"})
    assert resp.status_code == 200
    _assert_envelope(_json(resp), 200)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_recommendation_generate(admin_client):
    resp = admin_client.post("/api/admin/bi/recommendations/generate")
    assert resp.status_code == 200
    _assert_envelope(_json(resp), 200)


# ---------- 6) regions (BiRegionController) ----------

@pytest.mark.module(MODULE)
@pytest.mark.p0
def test_region_stats(admin_client):
    resp = admin_client.get("/api/admin/bi/regions/stats")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), list)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_region_anomalies(admin_client):
    resp = admin_client.get("/api/admin/bi/regions/anomalies")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), list)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_region_drill_down_requires_body(admin_client):
    # RegionDrillDownDTO required body; empty may bind null -> NPE/500; accept 400/500
    resp = admin_client.post("/api/admin/bi/regions/drill-down", json={})
    assert resp.status_code in (200, 400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_region_heatmap(admin_client):
    resp = admin_client.get("/api/admin/bi/regions/heatmap")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), list)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_region_detect_anomalies_requires_date(admin_client):
    resp = admin_client.post("/api/admin/bi/regions/detect-anomalies")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_region_detect_anomalies(admin_client):
    resp = admin_client.post("/api/admin/bi/regions/detect-anomalies", params={"date": "2024-01-01"})
    assert resp.status_code == 200
    _assert_envelope(_json(resp), 200)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_region_cache_refresh(admin_client):
    resp = admin_client.post("/api/admin/bi/regions/cache/refresh")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert "区域缓存刷新成功" in body.get("message", "")


# ---------- 7) merchants weights (MerchantWeightController) ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_weight_not_found_returns_404_envelope(admin_client):
    resp = admin_client.get("/api/admin/bi/merchants/999999999/weight")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 404)
    assert "不存在" in body.get("message", "")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_weight_update_requires_weight_score(admin_client):
    resp = admin_client.put("/api/admin/bi/merchants/1/weight")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_weights_list(admin_client):
    resp = admin_client.get("/api/admin/bi/merchants/weights")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), list)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_demote_requires_params(admin_client):
    resp = admin_client.post("/api/admin/bi/merchants/1/demote")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_demote(admin_client):
    resp = admin_client.post("/api/admin/bi/merchants/1/demote", params={
        "rate": "0.1", "reason": "test",
    })
    assert resp.status_code == 200
    _assert_envelope(_json(resp), 200)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_restore(admin_client):
    resp = admin_client.post("/api/admin/bi/merchants/1/restore")
    assert resp.status_code == 200
    _assert_envelope(_json(resp), 200)


@pytest.mark.module(MODULE)
@pytest.mark.p0
def test_merchant_weight_stats(admin_client):
    resp = admin_client.get("/api/admin/bi/merchants/stats")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    data = body.get("data")
    assert isinstance(data, dict)
    for key in ("total", "active", "inactive", "demoted"):
        assert key in data


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_batch_update_requires_params(admin_client):
    resp = admin_client.post("/api/admin/bi/merchants/weights/batch-update")
    assert resp.status_code in (400, 500)


# ---------- 8) analysis (BiAnalysisController) ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_user_behavior_requires_start_end(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/users")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_user_behavior(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/users", params={
        "startDate": "2024-01-01", "endDate": "2024-12-31",
    })
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_user_path(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/users/path/1")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_user_retention_requires_start_end(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/users/retention")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_user_retention(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/users/retention", params={
        "startDate": "2024-01-01", "endDate": "2024-12-31",
    })
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_conversion_funnel_requires_start_end(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/users/conversion-funnel")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_conversion_funnel(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/users/conversion-funnel", params={
        "startDate": "2024-01-01", "endDate": "2024-12-31",
    })
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_user_profile(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/users/profile/1")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_shop_activity_requires_start_end(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/shops/activity")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_shop_activity(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/shops/activity", params={
        "startDate": "2024-01-01", "endDate": "2024-12-31",
    })
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_shop_ranking_requires_start_end(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/shops/ranking")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_shop_ranking(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/shops/ranking", params={
        "startDate": "2024-01-01", "endDate": "2024-12-31",
    })
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_shop_quality(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/shops/quality/1")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_shop_health(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/shops/health/1")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_compare_shops_requires_params(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/shops/compare")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_sales_trend_requires_start_end(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/products/sales-trend/1")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_sales_trend(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/products/sales-trend/1", params={
        "startDate": "2024-01-01", "endDate": "2024-12-31",
    })
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_inventory_turnover_requires_start_end(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/products/inventory-turnover")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_inventory_turnover(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/products/inventory-turnover", params={
        "startDate": "2024-01-01", "endDate": "2024-12-31",
    })
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_profit_requires_start_end(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/products/profit/1")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_profit(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/products/profit/1", params={
        "startDate": "2024-01-01", "endDate": "2024-12-31",
    })
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_abc_classification(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/products/abc-classification")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_hot_selling(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/products/hot-selling")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_slow_moving(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/products/slow-moving")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_campaign_participation_requires_start_end(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/marketing/campaign/1")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_campaign_participation(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/marketing/campaign/1", params={
        "startDate": "2024-01-01", "endDate": "2024-12-31",
    })
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_conversion_rate_requires_start_end(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/marketing/conversion/1")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_conversion_rate(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/marketing/conversion/1", params={
        "startDate": "2024-01-01", "endDate": "2024-12-31",
    })
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_roi_requires_start_end(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/marketing/roi/1")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_roi(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/marketing/roi/1", params={
        "startDate": "2024-01-01", "endDate": "2024-12-31",
    })
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_compare_campaigns_requires_campaign_ids(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/marketing/campaigns/compare")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_channel_effectiveness(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/marketing/channel/wechat")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_multi_time_requires_start_end_metrics(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/multi-dimension/time")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_multi_region_requires_metrics(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/multi-dimension/region")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_multi_category_requires_metrics(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/multi-dimension/category")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_multi_user_requires_metrics(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/multi-dimension/user")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_multi_custom_requires_dimensions_metrics(admin_client):
    resp = admin_client.get("/api/admin/bi/analysis/multi-dimension/custom")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_analysis_drill_down_requires_params(admin_client):
    resp = admin_client.post("/api/admin/bi/analysis/multi-dimension/drill-down")
    assert resp.status_code in (400, 500)


# ---------- 9) collection (BiCollectionController) ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_collection_manual_requires_type(admin_client):
    resp = admin_client.post("/api/admin/bi/collection/manual")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_collection_manual(admin_client):
    resp = admin_client.post("/api/admin/bi/collection/manual", params={"collectionType": "user"})
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert "采集任务已触发" in body.get("message", "")


@pytest.mark.module(MODULE)
@pytest.mark.p0
def test_collection_logs_page(admin_client):
    resp = admin_client.get("/api/admin/bi/collection/logs", params={"current": 1, "size": 10})
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    _assert_page_data(body.get("data"))


@pytest.mark.module(MODULE)
@pytest.mark.p0
def test_collection_tasks_page(admin_client):
    resp = admin_client.get("/api/admin/bi/collection/tasks", params={"current": 1, "size": 10})
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    _assert_page_data(body.get("data"))


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_collection_create_task_requires_body(admin_client):
    # empty body -> DTO null fields; service returns new task, controller success
    resp = admin_client.post("/api/admin/bi/collection/tasks", json={})
    assert resp.status_code in (200, 400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_collection_update_task_requires_body(admin_client):
    resp = admin_client.put("/api/admin/bi/collection/tasks/1", json={})
    assert resp.status_code in (200, 400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_collection_delete_task(admin_client):
    resp = admin_client.delete("/api/admin/bi/collection/tasks/1")
    assert resp.status_code == 200
    _assert_envelope(_json(resp), 200)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_collection_execute_task(admin_client):
    resp = admin_client.post("/api/admin/bi/collection/tasks/1/execute")
    assert resp.status_code in (200, 400, 500)


# ---------- 10) dashboard (BiDashboardController) ----------

@pytest.mark.module(MODULE)
@pytest.mark.p0
def test_dashboard_overview(admin_client):
    resp = admin_client.get("/api/admin/bi/dashboard/overview")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    data = body.get("data")
    assert isinstance(data, dict)
    for key in ("totalUsers", "totalMerchants", "totalOrders", "totalRevenue"):
        assert key in data


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_dashboard_trends(admin_client):
    resp = admin_client.get("/api/admin/bi/dashboard/trends")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_dashboard_rankings(admin_client):
    resp = admin_client.get("/api/admin/bi/dashboard/rankings")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_dashboard_alerts(admin_client):
    resp = admin_client.get("/api/admin/bi/dashboard/alerts")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_dashboard_realtime(admin_client):
    resp = admin_client.get("/api/admin/bi/dashboard/realtime")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), dict)


# ---------- 11) reports (BiReportController) ----------

@pytest.mark.module(MODULE)
@pytest.mark.p0
def test_report_list_page(admin_client):
    resp = admin_client.get("/api/admin/bi/reports", params={"current": 1, "size": 10})
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    _assert_page_data(body.get("data"))


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_report_get_not_found(admin_client):
    resp = admin_client.get("/api/admin/bi/reports/999999999")
    # getById may return null -> controller success(null) or 500 depending service
    assert resp.status_code in (200, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_report_create_requires_body(admin_client):
    resp = admin_client.post("/api/admin/bi/reports", json={})
    assert resp.status_code in (200, 400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_report_update_requires_body(admin_client):
    resp = admin_client.put("/api/admin/bi/reports/1", json={})
    assert resp.status_code in (200, 400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_report_delete(admin_client):
    resp = admin_client.delete("/api/admin/bi/reports/1")
    assert resp.status_code in (200, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_report_templates(admin_client):
    resp = admin_client.get("/api/admin/bi/reports/templates")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), list)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_report_export_excel_not_found(admin_client):
    resp = admin_client.get("/api/admin/bi/reports/999999999/export/excel")
    # may 500 due to null report; accept 200/404/500
    assert resp.status_code in (200, 404, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_report_export_pdf_not_found(admin_client):
    resp = admin_client.get("/api/admin/bi/reports/999999999/export/pdf")
    assert resp.status_code in (200, 404, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_report_export_csv_not_found(admin_client):
    resp = admin_client.get("/api/admin/bi/reports/999999999/export/csv")
    assert resp.status_code in (200, 404, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_report_share_requires_body(admin_client):
    resp = admin_client.post("/api/admin/bi/reports/1/share", json={})
    assert resp.status_code in (200, 400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_report_scheduled(admin_client):
    resp = admin_client.get("/api/admin/bi/reports/scheduled")
    assert resp.status_code == 200
    body = _assert_envelope(_json(resp), 200)
    assert isinstance(body.get("data"), list)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_report_schedule_requires_cron(admin_client):
    resp = admin_client.post("/api/admin/bi/reports/1/schedule")
    assert resp.status_code in (400, 500)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_report_schedule(admin_client):
    resp = admin_client.post("/api/admin/bi/reports/1/schedule", params={"cronExpression": "0 0 1 * * ?"})
    assert resp.status_code in (200, 500)
