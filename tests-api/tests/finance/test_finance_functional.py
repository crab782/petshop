"""finance 模块功能测试（跨接口业务行为）。

说明：
- 金融模块包含 10 个控制器：PlatformFinanceController（/api/admin/finance）、CollectionRecordController、
  CreditAssessmentController、InstallmentOrderController、InstallmentCallbackController、InsurancePolicyController、
  InsuranceClaimController、InsuranceCallbackController、InsuranceProductController、MerchantLoanController。
- 功能测试只断言当前可观测行为：权限缺口、NPE、stub 空结构、缺参 500 与业务校验。
- 已知缺陷（按真实行为断言并在用例文档记录，未修复）：
  1. `/api/admin/finance/**` 无 @PreAuthorize，用户与商家 token 均可访问平台金融接口。
  2. 催收记录列表与统计因逾期金额 null 触发 NPE（`Cannot read field "intCompact" because "augend" is null`）。
  3. `/api/finance/credit/my-score` 对所有已登录角色返回 HTTP 200 业务码 401 `未登录`。
  4. 分期订单/待还列表因 JWT 解析日期为 null 触发 `Date.before` NPE。
  5. 商家贷款申请/还款接口从 JWT 用户名解析 Integer 失败（`For input string: "admin"` / 手机号）。
  6. 缺必填查询参数返回 HTTP 500（期望 400）。
"""
from __future__ import annotations

import pytest

from config.settings import ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS, USER_CREDENTIALS

MODULE = "finance"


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
        "username": MERCHANT_CREDENTIALS["username"], "password": MERCHANT_CREDENTIALS["password"],
    }))
    yield other
    other.set_token(None)
    other.close()


@pytest.fixture(scope="module")
def user_client(http_client):
    other = http_client.__class__()
    other.set_token(_login(other, "/api/auth/login", {
        "username": USER_CREDENTIALS["username"], "password": USER_CREDENTIALS["password"],
    }))
    yield other
    other.set_token(None)
    other.close()


def _assert_forbidden(resp, label):
    assert resp.status_code == 403, f"{label} 应 403"
    body = _envelope(resp, 403)
    assert body["message"] == "权限不足，无法访问该资源"
    assert body["success"] is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_admin_finance_reads_open_to_all_logged_roles(admin_client, user_client, merchant_client):
    """平台金融 11 个只读接口无 @PreAuthorize，三种角色均 200（已知缺陷）。"""
    paths = [
        "/api/admin/finance/overview",
        "/api/admin/finance/insurance/stats",
        "/api/admin/finance/installment/stats",
        "/api/admin/finance/merchant-loan/stats",
        "/api/admin/finance/risk/stats",
        "/api/admin/finance/insurance/products",
        "/api/admin/finance/installment/plans",
        "/api/admin/finance/merchant-loan/products",
        "/api/admin/finance/loan-applications",
        "/api/admin/finance/claims",
        "/api/admin/finance/high-risk-users",
    ]
    for client in (admin_client, user_client, merchant_client):
        for path in paths:
            resp = client.get(path)
            assert resp.status_code == 200, path
            body = _envelope(resp)
            assert body["success"] is True, path

    overview = _envelope(admin_client.get("/api/admin/finance/overview"))["data"]
    assert {"insurance", "installment", "loan", "risk"} <= set(overview.keys())
    assert isinstance(overview["insurance"], dict)
    assert isinstance(overview["risk"], dict)

    risk_stats = _envelope(admin_client.get("/api/admin/finance/risk/stats"))["data"]
    assert len(risk_stats["byCreditLevel"]) == 10
    assert len(risk_stats["byRiskLevel"]) == 4
    assert set(risk_stats["collection"].keys()) == {"pending", "inProgress", "completed"}


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_collection_role_guard_npe_and_detail(admin_client, user_client, merchant_client):
    """催收列表/统计对管理员返回 NPE 500，用户/商家 403；详情未加角色限制返回空壳实体。"""
    for path in (
        "/api/finance/collection/records?pageNum=1&pageSize=10",
        "/api/finance/collection/statistics",
    ):
        resp = admin_client.get(path)
        assert resp.status_code == 500, path
        body = _envelope(resp, 500)
        assert body["message"].startswith("An unexpected error occurred:")
        for client in (user_client, merchant_client):
            _assert_forbidden(client.get(path), path)

    detail = admin_client.get("/api/finance/collection/record/1")
    assert detail.status_code == 200
    detail_body = _envelope(detail)
    assert detail_body["success"] is True
    assert detail_body["data"]["id"] == 1
    assert detail_body["data"]["loanType"] is None

    # 详情接口无 @PreAuthorize，用户也可读取
    user_detail = user_client.get("/api/finance/collection/record/1")
    assert user_detail.status_code == 200
    assert _envelope(user_detail)["data"]["id"] == 1


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_credit_score_bug_and_role_guards(admin_client, user_client, merchant_client):
    """信用评分 my-score 返回业务码 401 未登录；统计/等级查询管理员限制；计算与等级信息可用。"""
    for client in (admin_client, user_client, merchant_client):
        resp = client.get("/api/finance/credit/my-score")
        assert resp.status_code == 200
        body = _envelope(resp, 401)
        assert body["message"] == "未登录"
        assert body["success"] is False

    stats = admin_client.get("/api/finance/credit/statistics")
    assert stats.status_code == 200
    stats_body = _envelope(stats)
    assert stats_body["data"]["totalAssessments"] == 0
    assert "levelCounts" in stats_body["data"]

    for path in (
        "/api/finance/credit/statistics",
        "/api/finance/credit/level/A",
        "/api/finance/credit/risk/low",
        "/api/finance/credit/score-below/600",
    ):
        _assert_forbidden(user_client.get(path), f"user {path}")
        _assert_forbidden(merchant_client.get(path), f"merchant {path}")

    calc = user_client.get("/api/finance/credit/calculate-score")
    assert calc.status_code == 200
    assert _envelope(calc)["data"] == 600

    level = admin_client.get("/api/finance/credit/level-info", params={"score": 720})
    assert level.status_code == 200
    level_body = _envelope(level)
    assert level_body["data"] == {"creditScore": 720, "creditLevel": "BBB", "riskLevel": "low"}

    missing = admin_client.get("/api/finance/credit/level-info")
    assert missing.status_code == 500
    assert "Required request parameter 'score'" in _envelope(missing, 500)["message"]

    not_found = admin_client.get("/api/finance/credit/1")
    assert not_found.status_code == 200
    nf_body = _envelope(not_found, 404)
    assert nf_body["message"] == "评估记录不存在"
    assert nf_body["success"] is False

    for path in ("/api/finance/credit/user/1", "/api/finance/credit/merchant/1"):
        resp = admin_client.get(path)
        assert resp.status_code == 200
        assert _envelope(resp)["data"] == []


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_installment_and_repayment_behaviour(admin_client, user_client):
    """分期方案缺参 500、方案详情空壳实体、订单/待还列表因日期 null 触发 NPE。"""
    plans_missing = admin_client.get("/api/finance/installment/plans")
    assert plans_missing.status_code == 500
    assert "Required request parameter 'amount'" in _envelope(plans_missing, 500)["message"]

    plans = user_client.get("/api/finance/installment/plans", params={"amount": 1000})
    assert plans.status_code == 200
    assert _envelope(plans)["data"] == []

    plan_detail = user_client.get("/api/finance/installment/plans/1")
    assert plan_detail.status_code == 200
    plan_body = _envelope(plan_detail)
    assert plan_body["data"]["id"] == 1
    assert plan_body["data"]["name"] is None

    for path, missing in (
        ("/api/finance/installment/calculate", "planId"),
        ("/api/finance/installment/order/my", None),
        ("/api/finance/installment/repayments/pending", None),
    ):
        resp = user_client.get(path, params={"amount": 1000, "periods": 3})
        assert resp.status_code == 500, path
        body = _envelope(resp, 500)
        if missing:
            assert f"Required request parameter '{missing}'" in body["message"]
        else:
            assert "Date.before" in body["message"]

    order_missing = user_client.get("/api/finance/installment/order/1")
    assert order_missing.status_code == 404
    assert order_missing.text == ""


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_insurance_products_policy_claim_behaviour(admin_client, user_client):
    """保险产品列表/详情可用，保单与理赔 my 接口要求显式 userId，详情不存在业务码 404。"""
    products = user_client.get("/api/finance/insurance/products")
    assert products.status_code == 200
    products_body = _envelope(products)
    assert isinstance(products_body["data"]["records"], list)
    assert products_body["data"]["size"] == 10

    product_detail = user_client.get("/api/finance/insurance/products/1")
    assert product_detail.status_code == 200
    detail_body = _envelope(product_detail)
    assert detail_body["data"]["id"] == 1
    assert detail_body["data"]["name"] is None

    for path in ("/api/finance/insurance/policy/my", "/api/finance/insurance/claim/my"):
        missing = user_client.get(path)
        assert missing.status_code == 500, path
        assert "Required request parameter 'userId'" in _envelope(missing, 500)["message"]

    policy_my = user_client.get("/api/finance/insurance/policy/my", params={"userId": 1})
    assert policy_my.status_code == 200
    assert _envelope(policy_my)["data"]["records"] == []

    claim_my = user_client.get("/api/finance/insurance/claim/my", params={"userId": 1})
    assert claim_my.status_code == 200
    assert _envelope(claim_my)["data"]["content"] == []

    for path, message in (
        ("/api/finance/insurance/policy/1", "保单不存在"),
        ("/api/finance/insurance/claim/1", "理赔申请不存在"),
    ):
        resp = admin_client.get(path)
        assert resp.status_code == 404, path
        body = _envelope(resp, 404)
        assert body["message"] == message
        assert body["success"] is False

    policies = admin_client.get("/api/finance/insurance/policy")
    assert policies.status_code == 200
    assert _envelope(policies)["data"]["records"] == []
    expiring = admin_client.get("/api/finance/insurance/policy/expiring")
    assert expiring.status_code == 200
    assert _envelope(expiring)["data"] == []


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_loan_and_admin_write_validation(admin_client, user_client, merchant_client):
    """贷款产品可读；申请/还款接口 JWT 用户名解析失败 500；平台写接口缺参 500、非法状态 400。"""
    for client in (admin_client, user_client, merchant_client):
        products = client.get("/api/finance/merchant-loan/products")
        assert products.status_code == 200
        assert isinstance(_envelope(products)["data"], list)

        detail = client.get("/api/finance/merchant-loan/products/1")
        assert detail.status_code == 200
        assert _envelope(detail)["data"]["id"] == 1

    for client, expected in (
        (admin_client, "admin"),
        (merchant_client, MERCHANT_CREDENTIALS["username"]),
    ):
        for path in (
            "/api/finance/merchant-loan/applications?merchantId=1",
            "/api/finance/merchant-loan/repayments?merchantId=1",
            "/api/finance/merchant-loan/loans/stats",
        ):
            resp = client.get(path)
            assert resp.status_code == 500, path
            body = _envelope(resp, 500)
            assert f'For input string: "{expected}"' in body["message"]

    available = user_client.get("/api/finance/merchant-loan/products/available", params={"amount": 1000})
    assert available.status_code == 500
    assert "Required request parameter 'period'" in _envelope(available, 500)["message"]

    for path, missing in (
        ("/api/admin/finance/loan-applications/1/approve", "reviewerId"),
        ("/api/admin/finance/claims/1/approve", "reviewerId"),
        ("/api/admin/finance/claims/1/reject", "reviewerId"),
    ):
        resp = admin_client.put(path)
        assert resp.status_code == 500, path
        body = _envelope(resp, 500)
        assert "Required request parameter" in body["message"]
        assert missing in body["message"]

    for path in (
        "/api/admin/finance/insurance/product/1/status",
        "/api/admin/finance/installment/plan/1/status",
        "/api/admin/finance/merchant-loan/product/1/status",
    ):
        resp = admin_client.put(path, params={"status": "bogus"})
        assert resp.status_code == 400, path
        body = _envelope(resp, 400)
        assert body["message"] == "无效的状态值"
        assert body["success"] is False
