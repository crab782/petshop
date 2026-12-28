"""CRM 模块功能测试（跨接口业务行为）。

说明：
- CRM 多数 Service 为 stub（返回 null / 空 Page / 空列表 / 空 Map）。
- 功能测试只断言可观测行为：统一信封、角色可见性、空结构、写操作消息、导出文件类型、缺失资源错误。
- 已知缺陷（按真实行为断言并在用例文档记录）：
  1. `GET /api/admin/satisfaction-survey/platform/{id}` 不存在时返回 HTTP 400，但响应体 `code=404`（HTTP 状态与业务码不一致）。
  2. `/api/merchant/crm/**` 契约标记 `requires_login=False`，实际使用商家 token 才返回 200；管理员/用户返回 401 `商家不存在`。
"""
from __future__ import annotations

import pytest

from config.settings import ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS, USER_CREDENTIALS

MODULE = "crm"


def _json(resp):
    assert "application/json" in (resp.headers.get("content-type") or ""), f"非 JSON 响应: {resp.status_code}"
    return resp.json()


def _envelope(resp, expected_code=200):
    body = _json(resp)
    assert isinstance(body, dict), f"期望统一信封，实际: {str(body)[:120]}"
    assert body.get("code") == expected_code, f"期望 code={expected_code}，实际 {body}"
    assert isinstance(body.get("message"), (str, type(None)))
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
def test_admin_crm_get_endpoints_available_to_any_authenticated_role(admin_client, merchant_client, user_client):
    """管理员 CRM 的只读接口对三种已登录角色都返回 200 与一致的统一信封（当前未做角色限制）。"""
    null_data_paths = [
        "/api/admin/crm/members/benefits",
        "/api/admin/crm/members/levels",
        "/api/admin/crm/members/statistics",
        "/api/admin/crm/reputation/incentives",
        "/api/admin/crm/reputation/reviews",
    ]
    for path in null_data_paths:
        for client in (admin_client, merchant_client, user_client):
            body = _envelope(client.get(path))
            assert body["message"] == "success"
            assert body["data"] is None

    stats = _envelope(admin_client.get("/api/admin/crm/reputation/statistics"))
    assert stats["message"] == "success"
    assert isinstance(stats["data"], dict)

    platform = _envelope(admin_client.get("/api/admin/satisfaction-survey/platform"))
    assert platform["message"] == "success"
    page = platform["data"]
    assert isinstance(page, dict)
    assert page.get("records") == []
    assert page.get("total") == 0
    assert page.get("current") == 1
    assert page.get("size") == 10
    assert page.get("pages") == 0

    active = _envelope(admin_client.get("/api/admin/satisfaction-survey/platform/active"))
    assert active["data"] == []


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_service_center_endpoints_structure_and_role_visibility(admin_client, merchant_client):
    """客服中心只读接口：管理员返回 200；商家 token 时 HTTP 200 但业务码 401 `未授权访问`。"""
    for path in (
        "/api/admin/crm/service/scripts/active",
        "/api/admin/crm/service/agents/active",
        "/api/admin/crm/service/agents/available",
    ):
        body = _envelope(admin_client.get(path))
        assert body["message"] == "success"
        assert isinstance(body["data"], list)
        denied = _envelope(merchant_client.get(path), 401)
        assert denied["message"] == "未授权访问"
        assert denied["success"] is False

    for path in (
        "/api/admin/crm/service/agents/statistics",
        "/api/admin/crm/service/satisfaction/overview",
    ):
        body = _envelope(admin_client.get(path))
        assert body["message"] == "success"
        assert isinstance(body["data"], dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_crm_endpoints_require_merchant_identity(merchant_client, admin_client, user_client):
    """商家 CRM 接口：商家 token 200；管理员/用户 token 返回 401/403 失败信封。"""
    for path in (
        "/api/merchant/crm/customers",
        "/api/merchant/crm/service/requests",
        "/api/merchant/crm/service/surveys",
        "/api/merchant/crm/marketing/campaigns",
    ):
        merchant_body = _envelope(merchant_client.get(path))
        assert merchant_body["message"] == "success"
        assert merchant_body["data"] is None

        for other in (admin_client, user_client):
            resp = other.get(path)
            assert resp.status_code in (401, 403), f"{other} {path} 期望 401/403"
            body = _json(resp)
            assert body.get("code") in (401, 403)
            assert body.get("success") is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_crm_export_files_and_access_control(merchant_client, admin_client, user_client):
    """商家 CRM 导出：商家 token 返回 200 与正确文件类型；管理员/用户被拒绝。"""
    exports = {
        "/api/merchant/crm/customers/export": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "/api/merchant/crm/marketing/campaigns/export": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "/api/merchant/crm/members/export": "text/csv",
        "/api/merchant/crm/repurchase/export": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }
    for path, expected_type in exports.items():
        resp = merchant_client.get(path)
        assert resp.status_code == 200
        assert (resp.headers.get("content-type") or "").split(";")[0].strip() == expected_type
        if expected_type == "text/csv":
            assert resp.text.strip().startswith("ID,Name,Phone,Points,Level")

        for other in (admin_client, user_client):
            denied = other.get(path)
            if path == "/api/merchant/crm/members/export":
                # 已知缺陷：该导出接口缺少商家身份校验，管理员/用户也可下载 CSV。
                assert denied.status_code == 200
                assert (denied.headers.get("content-type") or "").split(";")[0].strip() == "text/csv"
            else:
                assert denied.status_code in (401, 403), f"{path} 非商家应被拒绝"
                assert _json(denied).get("success") is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_crm_write_endpoints_return_success_messages(admin_client):
    """会员等级与平台满意度调查的写操作返回既定成功消息与统一信封。"""
    level = admin_client.post("/api/admin/crm/members/levels", json={})
    assert level.status_code in (200, 201)
    level_body = _envelope(level)
    assert level_body["message"] == "会员等级创建成功"
    assert level_body["data"] is None

    survey = admin_client.post("/api/admin/satisfaction-survey/platform", json={})
    assert survey.status_code == 200
    survey_body = _envelope(survey)
    assert survey_body["message"] == "调查创建成功"

    deleted = admin_client.delete("/api/admin/crm/members/levels/999999")
    assert deleted.status_code == 200
    deleted_body = _envelope(deleted)
    assert deleted_body["message"] == "会员等级删除成功"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_satisfaction_survey_missing_resource_guards(admin_client):
    """不存在的平台满意度调查：详情返回 HTTP 400 / body code 404，删除返回 HTTP 400 / code 400。"""
    detail = admin_client.get("/api/admin/satisfaction-survey/platform/999999")
    assert detail.status_code == 400
    detail_body = _envelope(detail, 404)
    assert detail_body["message"] == "调查不存在"
    assert detail_body["data"] is None

    deleted = admin_client.delete("/api/admin/satisfaction-survey/platform/999999")
    assert deleted.status_code == 400
    deleted_body = _envelope(deleted, 400)
    assert deleted_body["message"] == "调查不存在"

    by_type = _envelope(admin_client.get("/api/admin/satisfaction-survey/platform/type/SERVICE"))
    assert by_type["data"] == []
