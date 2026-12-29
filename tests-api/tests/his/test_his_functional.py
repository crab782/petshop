"""his 模块功能测试（跨接口业务行为）。

说明：
- HIS 包含 6 个控制器：HisDrugController、HisMedicalRecordController、HisSurgeryController、
  HisTreatmentController、MerchantHisExaminationController、PrescriptionController（125 个端点）。
- 功能测试只断言当前可观测行为：匿名访问、principal 缺失 500、stub 空结构、缺参 500、前端路径不一致。
- 已知缺陷（按真实行为断言并在用例文档记录，未修复）：
  1. `/api/merchant/his/drugs/**` 与 `/api/merchant/his/surgery-*/**` 无鉴权，匿名/任意角色均 200。
  2. 病历/诊疗/检查检验接口标记为无需登录，但控制器依赖 `@AuthenticationPrincipal MerchantUserDetails`，
     即使携带商家 token 该参数仍为 null，导致依赖 principal 的接口全部 500。
  3. 检查检验服务为 stub：分页接口对 null Page 取 records 触发 500，详情返回 null 空响应体，
     取消/审核/打印/发送固定失败，生成报告/录入结果返回 id=0。
  4. 前端 `src/api/his.ts` 调用 `/api/merchant/his/medical-record`、`/treatment`、`/examination`、
     `/dashboard`、`/medicine`、`/hospitalization` 等路径，后端实际为 `/api/merchant/medical-records`、
     `/api/merchant/treatments`、`/api/merchant/his/examination-*`，访问返回 500 `No static resource`。
  5. 缺必填参数/路径类型转换失败返回 HTTP 500（期望 400）。
"""
from __future__ import annotations

import pytest

from config.settings import ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS, USER_CREDENTIALS

MODULE = "his"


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


@pytest.fixture(scope="module")
def anon_client(http_client):
    other = http_client.__class__()
    other.set_token(None)
    yield other
    other.close()


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_his_drug_and_surgery_reads_are_public(anon_client, admin_client, merchant_client, user_client):
    """药品与手术只读接口无鉴权，匿名及三种角色均返回 200 空壳（已知缺陷）。"""
    paths = [
        "/api/merchant/his/drug-categories",
        "/api/merchant/his/drugs",
        "/api/merchant/his/drugs/1",
        "/api/merchant/his/surgery-rooms",
        "/api/merchant/his/surgery-rooms/1",
        "/api/merchant/his/surgery-instruments",
        "/api/merchant/his/surgery-instruments/1",
        "/api/merchant/his/surgery-records",
        "/api/merchant/his/surgery-appointments",
        "/api/merchant/his/disinfection-records",
        "/api/merchant/his/surgery-stats",
    ]
    for client in (anon_client, admin_client, merchant_client, user_client):
        for path in paths:
            resp = client.get(path)
            assert resp.status_code == 200, path
            body = _envelope(resp)
            assert body["success"] is True, path
            assert body["message"] is None, path
            assert body["data"] is None, path


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_medical_record_principal_missing_returns_500(anon_client, admin_client, merchant_client, user_client):
    """病历控制器依赖 MerchantUserDetails，匿名与各登录角色均为 null，全部 500（已知缺陷）。"""
    cases = [
        ("GET", "/api/merchant/medical-records/1", None),
        ("GET", "/api/merchant/medical-records/number/MR001", None),
        ("GET", "/api/merchant/medical-records/search?keyword=a&pageNum=1&pageSize=10", None),
        ("GET", "/api/merchant/medical-records/pet/1", None),
        ("GET", "/api/merchant/medical-records/pending-archive", None),
        ("GET", "/api/merchant/medical-records/1/attachments", None),
        ("POST", "/api/merchant/medical-records/1/archive", None),
        ("POST", "/api/merchant/medical-records/1/complete", None),
        ("POST", "/api/merchant/medical-records", {}),
        ("PUT", "/api/merchant/medical-records/1", {}),
    ]
    for client in (anon_client, admin_client, merchant_client, user_client):
        for method, path, body in cases:
            if method == "GET":
                resp = client.get(path)
            elif method == "POST":
                resp = client.post(path, json=body or {})
            else:
                resp = client.put(path, json=body or {})
            assert resp.status_code == 500, f"{method} {path} -> {resp.status_code}"
            data = _json(resp)
            assert data.get("code") == 500
            assert data.get("success") is False
            assert "MerchantUserDetails" in (data.get("message") or ""), data.get("message")
            assert "userDetails\" is null" in (data.get("message") or ""), data.get("message")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_treatment_legacy_envelope_and_principal_npe(merchant_client, anon_client):
    """诊疗只读列表返回旧版信封（无 success 字段）；依赖 principal 的接口 500。"""
    legacy_paths = [
        "/api/merchant/treatments/consultations/medical-record/1",
        "/api/merchant/treatments/diagnoses/medical-record/1",
        "/api/merchant/treatments/treatment-plans/medical-record/1",
        "/api/merchant/treatments/prescriptions/medical-record/1",
        "/api/merchant/treatments/prescriptions/1/items",
        "/api/merchant/treatments/fees/medical-record/1",
        "/api/merchant/treatments/his/treatment-records/plan/1",
        "/api/merchant/treatments/his/treatment-plans",
    ]
    for client in (anon_client, merchant_client):
        for path in legacy_paths:
            resp = client.get(path)
            body = _json(resp)
            if path.endswith("/his/treatment-plans"):
                # 该接口依赖 principal，匿名与商家 token 均为 500
                assert resp.status_code == 500, path
                assert "MerchantUserDetails" in (body.get("message") or "")
                continue
            assert resp.status_code == 200, path
            assert body == {"code": 200, "message": "查询成功", "data": []}, f"{path} -> {body}"
            assert "success" not in body

    for path in [
        "/api/merchant/treatments/his/treatment-plans/1",
        "/api/merchant/treatments/his/fee-summary/1",
    ]:
        resp = merchant_client.get(path)
        body = _json(resp)
        assert resp.status_code == 200, path
        assert set(body.keys()) == {"code", "message", "data"}, body
        assert body["code"] == 200 and body["message"] == "查询成功"
        assert body["data"] is None or body["data"] == {}

    principal_paths = [
        "/api/merchant/treatments/prescriptions/pending-review",
        "/api/merchant/treatments/fees/statistics/by-type",
    ]
    for path in principal_paths:
        resp = merchant_client.get(path)
        assert resp.status_code == 500, path
        data = _json(resp)
        assert "MerchantUserDetails" in (data.get("message") or "")
        assert "getMerchantId()" in (data.get("message") or "")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_examination_stub_behaviors(merchant_client):
    """检查检验服务为 stub：分页 NPE、详情空响应体、固定失败、统计返回裸整数。"""
    # 分页接口 service 返回 null Page -> 控制器取 records 触发 NPE
    resp = merchant_client.get("/api/merchant/his/examination-items?pageNum=1&pageSize=10")
    assert resp.status_code == 500
    body = _json(resp)
    assert 'Page.getRecords()" because "page" is null' in (body.get("message") or "")

    # 列表与空结构
    assert merchant_client.get("/api/merchant/his/examination-items/by-type?itemType=BLOOD_TEST").json() == []
    assert merchant_client.get("/api/merchant/his/examination-applications/pending?merchantId=1").json() == []
    assert merchant_client.get("/api/merchant/his/examination-results/pending-review?merchantId=1").json() == []
    assert merchant_client.get("/api/merchant/his/examination-reports/by-pet?petId=1&merchantId=1").json() == []
    assert merchant_client.get("/api/merchant/his/examination-results/1").json() == []
    assert merchant_client.get("/api/merchant/his/examination-applications/1/items").json() == []

    # 详情返回 null -> HTTP 200 空响应体
    for path in [
        "/api/merchant/his/examination-items/1",
        "/api/merchant/his/examination-applications/1",
        "/api/merchant/his/examination-reports/1",
    ]:
        resp = merchant_client.get(path)
        assert resp.status_code == 200, path
        assert resp.text == "", f"{path} 期望空响应体，实际 {resp.text[:80]!r}"

    # 业务异常由统一异常处理返回 HTTP 400，并携带业务消息
    for path, message in [
        ("/api/merchant/his/examination-applications/by-no/no-such", "申请单不存在"),
        ("/api/merchant/his/examination-reports/by-no/no-such", "报告不存在"),
        ("/api/merchant/his/examination-applications/1/report", "报告未生成"),
    ]:
        resp = merchant_client.get(path)
        assert resp.status_code == 400, path
        data = _json(resp)
        assert message in (data.get("message") or ""), data.get("message")

    # stub 写操作
    resp = merchant_client.post("/api/merchant/his/examination-reports/1/generate", json={})
    assert resp.status_code == 200
    assert _json(resp) == {"success": True, "reportId": 0, "message": "报告生成成功"}

    resp = merchant_client.put("/api/merchant/his/examination-results/1", json={})
    assert resp.status_code == 200
    assert _json(resp) == {"success": True, "resultId": 0, "message": "结果录入成功"}

    resp = merchant_client.post("/api/merchant/his/examination-results/1/review?approved=true")
    assert resp.status_code == 200
    assert _json(resp) == {"success": False, "message": "审核失败"}

    resp = merchant_client.post("/api/merchant/his/examination-applications/1/cancel?reason=test")
    assert resp.status_code == 200
    assert _json(resp) == {"success": False, "message": "取消失败"}

    for path in ["/api/merchant/his/examination-reports/1/print", "/api/merchant/his/examination-reports/1/send"]:
        resp = merchant_client.post(path)
        assert resp.status_code == 200, path
        assert _json(resp) == {"success": False, "message": "标记失败"}

    # 统计返回裸整数（非统一信封）
    resp = merchant_client.get("/api/merchant/his/statistics/critical-values")
    assert resp.status_code == 200 and resp.text == "0"
    resp = merchant_client.get("/api/merchant/his/statistics/applications?merchantId=1")
    assert resp.status_code == 200 and resp.text == "0"

    # 缺 merchantId -> 500
    resp = merchant_client.get("/api/merchant/his/statistics/applications")
    assert resp.status_code == 500
    assert "merchantId" in (_json(resp).get("message") or "")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_prescription_requires_login_without_role_guard(anon_client, admin_client, merchant_client, user_client):
    """处方接口需登录但无 @PreAuthorize，三种已登录角色均可访问；stub 返回空/无效。"""
    paths = [
        "/api/prescriptions/1/status",
        "/api/prescriptions/pending",
        "/api/prescriptions/user/1",
        "/api/prescriptions/1/validate",
    ]
    for path in paths:
        resp = anon_client.get(path)
        assert resp.status_code == 401, path
        body = _envelope(resp, 401)
        assert body["success"] is False
        assert body["message"].startswith("Unauthorized:")

    for client in (admin_client, merchant_client, user_client):
        status_body = _envelope(client.get("/api/prescriptions/1/status"))
        assert status_body["data"] == {"prescriptionId": 1, "status": ""}
        assert _envelope(client.get("/api/prescriptions/pending"))["data"] == []
        assert _envelope(client.get("/api/prescriptions/user/1"))["data"] == []
        validate_body = _envelope(client.get("/api/prescriptions/1/validate"))
        assert validate_body["data"] == {
            "prescriptionId": 1, "isValid": False, "message": "处方无效或已过期",
        }

    # stub 写接口：submit/audit 失败返回 HTTP 400 code=400 message=error
    for path in [
        "/api/prescriptions/1/submit",
        "/api/prescriptions/1/audit?approved=true&reason=ok&auditorId=1",
    ]:
        resp = anon_client.post(path, json={})
        assert resp.status_code == 401, path
        for client in (admin_client, merchant_client, user_client):
            resp = client.post(path, json={})
            assert resp.status_code == 400, path
            body = _envelope(resp, 400)
            assert body["message"] == "error"
            assert body["success"] is False

    # 非 multipart 上传 -> 500
    resp = merchant_client.post("/api/prescriptions/1/upload?userId=1")
    assert resp.status_code == 500
    assert "not a multipart request" in (_json(resp).get("message") or "")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_frontend_path_mismatch_and_missing_params(merchant_client):
    """前端 his.ts 路径与后端不一致；缺参和路径类型转换失败返回 500。"""
    for path in [
        "/api/merchant/his/medical-record",
        "/api/merchant/his/treatment",
        "/api/merchant/his/examination",
        "/api/merchant/his/dashboard",
        "/api/merchant/his/medicine",
        "/api/merchant/his/hospitalization",
    ]:
        resp = merchant_client.get(path)
        assert resp.status_code == 500, path
        body = _json(resp)
        assert "No static resource" in (body.get("message") or ""), body.get("message")

    for path in [
        "/api/merchant/medical-records/list",
        "/api/merchant/medical-records/statistics",
        "/api/merchant/his/drugs/low-stock",
        "/api/merchant/his/drugs/expiring",
        "/api/merchant/his/drugs/expired",
        "/api/merchant/his/drugs/stats",
    ]:
        resp = merchant_client.get(path)
        assert resp.status_code == 500, path
        body = _json(resp)
        assert "Failed to convert value" in (body.get("message") or ""), body.get("message")

    resp = merchant_client.get("/api/merchant/treatments/fees/statistics/total")
    assert resp.status_code == 500
    assert "startTime" in (_json(resp).get("message") or "")
