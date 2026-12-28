"""merchant 模块功能测试（跨接口业务行为）。

说明：
- 商家生命周期模块包含 MerchantApplicationController、MerchantCreditController、MerchantKYCController、
  MerchantQualificationController、MerchantTierController，共 36 个端点。
- 功能测试断言当前真实可观测行为：申请接口对所有角色（含匿名）403、信用与分层旧式信封与空指针/除零 500、
  KYC 查询分页与 mock OCR/人脸比对、资质 stub 与校验、路径复数不一致导致 500。
- 已知缺陷（按真实行为断言，未修复，详见用例文档）：
  1. 申请管理接口全部返回 403（用户类型不正确/权限不足），管理员与商家均无法使用。
  2. Credit/Tier 返回旧式 Map（仅 code/message/data，无 success），查询不存在记录/统计触发 NPE 或除零 500；
     adjust 校验要求 body 内重复携带 merchantId，否则 400。
  3. 前端商户入驻 API 使用复数 `/api/merchant/applications/**`，后端实际为单数 `/api/merchant/application`，
     复数路径落到静态资源处理器返回 500。
  4. Qualification 服务为 stub；submit/review 缺字段返回 400 Validation failed。
  5. KYC 提交接口不做参数校验且会写库（本功能测试不触发写库）。
"""
from __future__ import annotations

import pytest

from config.settings import ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS, USER_CREDENTIALS

MODULE = "merchant"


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


def _legacy(resp, expected_code=200):
    body = _json(resp)
    assert isinstance(body, dict), f"期望旧式 Map，实际: {str(body)[:120]}"
    assert set(body.keys()) == {"code", "message", "data"}, f"旧式 Map 字段不符: {body}"
    assert body.get("code") == expected_code, f"期望 code={expected_code}，实际 {body}"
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


@pytest.fixture(scope="module")
def anon_client(http_client):
    other = http_client.__class__()
    yield other
    other.close()


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_application_endpoints_forbidden_for_all_callers(admin_client, user_client, merchant_client, anon_client):
    """申请管理接口对管理员/用户/商家/匿名全部返回 403（已知缺陷）。"""
    for client in (admin_client, user_client, merchant_client, anon_client):
        for path in (
            "/api/merchant/application/999",
            "/api/merchant/application/no/nope",
            "/api/merchant/application/list",
            "/api/merchant/application/my",
        ):
            resp = client.get(path)
            assert resp.status_code == 403, path
            body = _envelope(resp, expected_code=403)
            assert body["success"] is False
            assert body["message"] == "用户类型不正确", path

        review = client.post("/api/merchant/application/999/review", json={"status": "approved"})
        assert review.status_code == 403
        batch = client.post("/api/merchant/application/batch-review", json={"applicationIds": [], "status": "approved"})
        assert batch.status_code == 403

    admin_stats = _envelope(admin_client.get("/api/merchant/application/statistics"), expected_code=403)
    assert admin_stats["message"] == "用户类型不正确"
    for client in (user_client, merchant_client, anon_client):
        body = _envelope(client.get("/api/merchant/application/statistics"), expected_code=403)
        assert body["message"] == "权限不足，无法访问该资源"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_credit_legacy_envelopes_npe_and_adjust_validation(admin_client, user_client, merchant_client):
    """信用查询返回旧式 Map；详情/评分 500；列表/统计/日志空结果；不存在调整返回 500。"""
    for client in (admin_client, user_client, merchant_client):
        for path in ("/api/merchant/credit/1", "/api/merchant/credit/score?merchantId=1"):
            resp = client.get(path)
            assert resp.status_code == 500, path
            body = _envelope(resp, expected_code=500)
            assert body["message"] == "An unexpected error occurred: null"

        listing = _legacy(client.get("/api/merchant/credit/list"))
        assert listing["message"] == "success"
        assert listing["data"] == []

        stats = _legacy(client.get("/api/merchant/credit/statistics"))
        assert stats["message"] == "success"
        assert stats["data"] == {}

        logs = _legacy(client.get("/api/merchant/credit/1/logs"))
        assert logs["message"] == "success"
        assert logs["data"] == []

    missing_param = merchant_client.get("/api/merchant/credit/score")
    assert missing_param.status_code == 500
    assert "Required request parameter 'merchantId'" in _json(missing_param).get("message", "")

    # 路径上的 merchantId 不参与 @Valid，body 缺 merchantId 时返回 400
    bad_adjust = merchant_client.put(
        "/api/merchant/credit/999/adjust", json={"adjustScore": 1, "adjustReason": "x"}
    )
    assert bad_adjust.status_code == 400
    assert _envelope(bad_adjust, expected_code=400)["message"] == "Validation failed"

    # body 补齐 merchantId 后进入服务层，stub 返回 null 触发 Map.of NPE
    npe_adjust = merchant_client.put(
        "/api/merchant/credit/999/adjust",
        json={"merchantId": 999, "adjustScore": 1, "adjustReason": "x"},
    )
    assert npe_adjust.status_code == 500
    assert _envelope(npe_adjust, expected_code=500)["message"] == "An unexpected error occurred: null"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_kyc_queries_and_not_found(admin_client, user_client, merchant_client):
    """KYC 查询无角色限制；不存在记录 500；按商户查询返回列表；分页结构返回 records/total 等字段。"""
    for client in (admin_client, user_client, merchant_client):
        missing = client.get("/api/merchant/kyc/999")
        assert missing.status_code == 500
        body = _envelope(missing, expected_code=500)
        assert "KYC 认证记录不存在" in body["message"]

        by_merchant = _envelope(client.get("/api/merchant/kyc/merchant/1"))
        assert by_merchant["message"] == "success"
        assert by_merchant["data"] == []

        page = _envelope(client.get("/api/merchant/kyc/list"))
        assert page["message"] == "success"
        data = page["data"]
        assert isinstance(data, dict)
        assert isinstance(data.get("records"), list)
        assert "total" in data and "size" in data and "current" in data and "pages" in data


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_kyc_mock_ocr_face_recognition_and_review_not_found(merchant_client):
    """KYC mock OCR/人脸比对返回固定结果；审核不存在记录 500（不触发 KYC 提交写库）。"""
    ocr = _envelope(merchant_client.post("/api/merchant/kyc/idcard-ocr", json={}))
    assert ocr["message"] == "success"
    ocr_data = ocr["data"]
    assert isinstance(ocr_data, dict)
    for key in ("issuingAuthority", "address", "gender", "nation"):
        assert key in ocr_data, key

    face = _envelope(merchant_client.post("/api/merchant/kyc/face-recognition", json={}))
    assert face["message"] == "success"
    assert face["data"]["similarity"] == 95.8
    assert face["data"]["confidence"] == "high"
    assert face["data"]["passed"] is True
    assert face["data"]["message"] == "人脸识别比对成功"

    review = merchant_client.put("/api/merchant/kyc/999/review", json={})
    assert review.status_code == 500
    assert "KYC 认证记录不存在" in _envelope(review, expected_code=500)["message"]


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_qualification_stub_validation_and_upload(admin_client, merchant_client):
    """资质接口无角色限制；查询/上传/OCR/提交为 stub；缺字段返回 400；缺参 500。"""
    for client in (admin_client, merchant_client):
        missing = _envelope(client.get("/api/merchant/qualification/999"))
        assert missing["success"] is True
        assert missing["data"] is None

        listing = _envelope(client.get("/api/merchant/qualification/list", params={"merchantId": 1}))
        assert listing["data"] == []

        expiring = _envelope(client.get("/api/merchant/qualification/expiring"))
        assert expiring["data"] == []

        uploaded = _envelope(client.post(
            "/api/merchant/qualification/upload",
            params={
                "merchantId": 1,
                "fileUrl": "x",
                "qualificationType": "BUSINESS_LICENSE",
            },
        ))
        assert uploaded["message"] == "success"
        assert uploaded["data"] is None

        ocr = _envelope(client.post("/api/merchant/qualification/ocr", params={"qualificationId": 999}))
        assert ocr["success"] is True
        assert ocr["data"] is None
        assert ocr["message"] is None

        empty_submit = client.post("/api/merchant/qualification", json={})
        assert empty_submit.status_code == 400
        assert _envelope(empty_submit, expected_code=400)["message"] == "Validation failed"

    missing_param = merchant_client.post("/api/merchant/qualification/upload", params={"fileUrl": "x"})
    assert missing_param.status_code == 500
    assert "Required request parameter 'merchantId'" in _json(missing_param).get("message", "")

    submit = _envelope(merchant_client.post("/api/merchant/qualification", json={
        "merchantId": 1,
        "qualificationType": "BUSINESS_LICENSE",
        "qualificationName": "n",
        "fileUrl": "x",
    }))
    assert submit["message"] == "success"
    assert submit["data"] is None

    bad_review = merchant_client.put("/api/merchant/qualification/999/review", json={})
    assert bad_review.status_code == 400
    assert _envelope(bad_review, expected_code=400)["message"] == "Validation failed"

    review = _envelope(merchant_client.put("/api/merchant/qualification/999/review", json={
        "id": 999,
        "reviewResult": "APPROVED",
        "reviewComment": "ok",
        "reviewerId": 1,
    }))
    assert review["success"] is True
    assert review["data"] is None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_tier_legacy_result_errors_and_frontend_path_mismatch(admin_client, user_client, merchant_client):
    """分层旧式 Map 返回；详情 500、统计除零 500、调整不存在 500；前端复数路径返回 500。"""
    for client in (admin_client, user_client, merchant_client):
        detail = client.get("/api/merchant/tier/1")
        assert detail.status_code == 500
        assert _envelope(detail, expected_code=500)["message"] == "An unexpected error occurred: null"

        benefits = _legacy(client.get("/api/merchant/tier/benefits", params={"tierLevel": "S"}))
        assert benefits["message"] == "success"
        assert benefits["data"] == []

        listing = _legacy(client.get("/api/merchant/tier/list"))
        assert listing["message"] == "success"
        assert listing["data"] == {"total": 0, "records": [], "pageSize": 10, "pageNum": 1}

        stats = client.get("/api/merchant/tier/statistics")
        assert stats.status_code == 500
        assert "/ by zero" in _envelope(stats, expected_code=500)["message"]

        logs = _legacy(client.get("/api/merchant/tier/1/logs"))
        assert logs["message"] == "success"
        assert logs["data"] == []

    missing_level = merchant_client.get("/api/merchant/tier/benefits")
    assert missing_level.status_code == 500
    assert "Required request parameter 'tierLevel'" in _json(missing_level).get("message", "")

    bad_adjust = merchant_client.put(
        "/api/merchant/tier/999/adjust", json={"targetTier": "GOLD", "reason": "x"}
    )
    assert bad_adjust.status_code == 400
    assert _envelope(bad_adjust, expected_code=400)["message"] == "Validation failed"

    not_found = merchant_client.put(
        "/api/merchant/tier/999/adjust",
        json={"merchantId": 999, "targetTier": "GOLD", "reason": "x"},
    )
    assert not_found.status_code == 500
    assert "商户分层不存在" in _envelope(not_found, expected_code=500)["message"]

    # 前端 merchant-application.ts 使用复数 /api/merchant/applications，后端为单数 /application
    mismatch = merchant_client.get("/api/merchant/applications/list")
    assert mismatch.status_code == 500
    assert "No static resource" in _envelope(mismatch, expected_code=500)["message"]
