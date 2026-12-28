"""Compliance 模块功能测试（跨接口业务行为）。

说明：
- 当前 Compliance / CompliancePolicy / PrivacyConfig / PetChip / PetIdentity / PetImmunity 的 Service
  多数为 stub（返回 null / 空列表）或依赖 token 中的 userId（当前 JWT 无 userId，统一返回 401）。
- 功能测试只断言可观测行为：统一信封、角色隔离（admin / user / 未登录）、CRUD 消息链路、
  列表与详情结构一致、跨控制器守卫一致。不臆断 stub 未实现的持久化数据。
"""
from __future__ import annotations

import pytest

from config.settings import ADMIN_CREDENTIALS, USER_CREDENTIALS

MODULE = "compliance"


def _json(resp):
    assert "application/json" in (resp.headers.get("content-type") or ""), f"非 JSON 响应: {resp.status_code}"
    return resp.json()


def _envelope(resp, expected_code=200):
    body = _json(resp)
    assert body.get("code") == expected_code, f"期望 code={expected_code}，实际 {body}"
    assert body.get("message") is None or isinstance(body.get("message"), str)
    assert "data" in body
    return body


def _login(client, path, payload):
    resp = client.post(path, json=payload)
    token = (_json(resp).get("data") or {}).get("token")
    assert token, f"登录失败: {path}"
    return token


@pytest.fixture(scope="module")
def admin_client(http_client):
    http_client.set_token(_login(http_client, "/api/auth/admin/login", {
        "username": ADMIN_CREDENTIALS["username"], "password": ADMIN_CREDENTIALS["password"],
    }))
    yield http_client
    http_client.set_token(None)


@pytest.fixture(scope="module")
def user_client(http_client):
    other = http_client.__class__()
    other.set_token(_login(other, "/api/auth/login", {
        "phone": USER_CREDENTIALS["username"], "password": USER_CREDENTIALS["password"],
    }))
    yield other
    other.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_compliance_v1_role_matrix(admin_client, user_client):
    """v1 合规接口：check/region 任意登录用户可用；report/update 仅管理员可用。"""
    assert admin_client.post("/api/v1/compliance/check", json={}).status_code == 200
    assert _envelope(admin_client.post("/api/v1/compliance/check", json={}))["data"] is None
    assert _envelope(user_client.post("/api/v1/compliance/check", json={}))["data"] is None

    assert _envelope(admin_client.get("/api/v1/compliance/region/CN"))["data"] is None
    assert _envelope(user_client.get("/api/v1/compliance/region/CN"))["data"] is None

    report_admin = admin_client.post("/api/v1/compliance/report", json={})
    assert report_admin.status_code == 200
    assert _envelope(report_admin)["data"] is None

    report_user = user_client.post("/api/v1/compliance/report", json={})
    assert report_user.status_code == 403
    assert _envelope(report_user, 403)["success"] is False

    update_admin = admin_client.put("/api/v1/compliance/1", params={"rules": "{}"})
    assert update_admin.status_code == 200
    assert _envelope(update_admin)["data"] is None

    update_user = user_client.put("/api/v1/compliance/1", params={"rules": "{}"})
    assert update_user.status_code == 403
    assert _envelope(update_user, 403)["success"] is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_compliance_policy_stub_lifecycle_envelopes(admin_client):
    """合规政策：列表/详情/按类型/最新为空结构；CRUD 与发布/批量删除返回固定成功消息。"""
    listing = _envelope(admin_client.get("/api/admin/operations/compliance-policies"))
    assert listing["data"] == []

    detail = _envelope(admin_client.get("/api/admin/operations/compliance-policies/1"))
    assert detail["data"] is None

    by_type = _envelope(admin_client.get("/api/admin/operations/compliance-policies/type/PRIVACY"))
    assert by_type["data"] == []

    created = _envelope(admin_client.post("/api/admin/operations/compliance-policies", json={}))
    assert "创建成功" in created["message"]

    updated = _envelope(admin_client.put("/api/admin/operations/compliance-policies/1", json={}))
    assert "更新成功" in updated["message"]

    published = _envelope(admin_client.post("/api/admin/operations/compliance-policies/1/publish"))
    assert "发布成功" in published["message"]

    latest = _envelope(admin_client.get("/api/admin/operations/compliance-policies/latest/PRIVACY"))
    assert latest["data"] is None

    batch = _envelope(admin_client.delete("/api/admin/operations/compliance-policies/batch", json=[1, 2]))
    assert "批量删除" in batch["message"]

    deleted = _envelope(admin_client.delete("/api/admin/operations/compliance-policies/1"))
    assert "删除成功" in deleted["message"]


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_compliance_policy_consent_role_flow(admin_client, user_client):
    """政策同意：用户可保存；管理员可查询用户/全部同意记录；普通用户查询被拒绝。"""
    saved = _envelope(user_client.post("/api/admin/operations/compliance-policies/consents", json={}))
    assert "保存" in saved["message"] and "成功" in saved["message"]

    user_consents = _envelope(admin_client.get("/api/admin/operations/compliance-policies/consents/user/1"))
    assert isinstance(user_consents["data"], list)

    all_consents = _envelope(admin_client.get("/api/admin/operations/compliance-policies/consents"))
    assert isinstance(all_consents["data"], list)

    forbidden = user_client.get("/api/admin/operations/compliance-policies/consents")
    assert forbidden.status_code == 403
    assert _envelope(forbidden, 403)["success"] is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_privacy_config_lifecycle_envelopes(admin_client):
    """隐私配置：空结构、CRUD 消息、按类型/Key 查询，以及批量删除链路。"""
    assert _envelope(admin_client.get("/api/admin/operations/privacy-configs"))["data"] == []
    assert _envelope(admin_client.get("/api/admin/operations/privacy-configs/1"))["data"] is None
    assert _envelope(admin_client.get("/api/admin/operations/privacy-configs/type/USER_DATA"))["data"] == []
    assert _envelope(admin_client.get("/api/admin/operations/privacy-configs/key/privacy.policy"))["data"] is None

    assert "创建成功" in _envelope(
        admin_client.post("/api/admin/operations/privacy-configs", json={})
    )["message"]
    assert "更新成功" in _envelope(
        admin_client.put("/api/admin/operations/privacy-configs/1", json={})
    )["message"]
    assert "删除成功" in _envelope(
        admin_client.delete("/api/admin/operations/privacy-configs/1")
    )["message"]
    assert "批量删除" in _envelope(
        admin_client.delete("/api/admin/operations/privacy-configs/batch", json=[1, 2])
    )["message"]


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_privacy_consent_flow_and_reason_guard(admin_client, user_client):
    """隐私同意：保存/撤回成功；撤回缺少 reason 失败；管理员可查同意列表，普通用户被拒绝。"""
    saved = _envelope(user_client.post("/api/admin/operations/privacy-configs/consents", json={}))
    assert "保存" in saved["message"]

    withdrawn = _envelope(
        user_client.post("/api/admin/operations/privacy-configs/consents/1/withdraw", params={"reason": "test"})
    )
    assert "撤回" in withdrawn["message"]

    missing_reason = user_client.post("/api/admin/operations/privacy-configs/consents/1/withdraw")
    assert missing_reason.status_code != 200 or _json(missing_reason).get("code") != 200
    assert "reason" in _json(missing_reason).get("message", "")

    user_consents = _envelope(admin_client.get("/api/admin/operations/privacy-configs/consents/user/1"))
    assert isinstance(user_consents["data"], list)

    all_consents = _envelope(admin_client.get("/api/admin/operations/privacy-configs/consents"))
    assert isinstance(all_consents["data"], list)

    forbidden = user_client.get("/api/admin/operations/privacy-configs/consents")
    assert forbidden.status_code == 403
    assert _envelope(forbidden, 403)["success"] is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_privacy_admin_endpoints_reject_regular_user(user_client):
    """隐私配置管理接口（列表/详情/类型/Key/CRUD/批量删除）对普通用户统一返回 403。"""
    cases = [
        ("GET", "/api/admin/operations/privacy-configs", None),
        ("GET", "/api/admin/operations/privacy-configs/1", None),
        ("GET", "/api/admin/operations/privacy-configs/type/USER_DATA", None),
        ("GET", "/api/admin/operations/privacy-configs/key/privacy.policy", None),
        ("POST", "/api/admin/operations/privacy-configs", {}),
        ("PUT", "/api/admin/operations/privacy-configs/1", {}),
        ("DELETE", "/api/admin/operations/privacy-configs/1", None),
        ("DELETE", "/api/admin/operations/privacy-configs/batch", [1, 2]),
    ]
    for method, path, body in cases:
        if method == "GET":
            resp = user_client.get(path)
        elif method == "POST":
            resp = user_client.post(path, json=body)
        elif method == "PUT":
            resp = user_client.put(path, json=body)
        else:
            resp = user_client.delete(path, json=body) if body is not None else user_client.delete(path)
        assert resp.status_code == 403, f"{method} {path} 期望 403，实际 {resp.status_code}"
        assert _envelope(resp, 403)["success"] is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_pet_compliance_submodules_require_user_id(user_client):
    """宠物芯片/身份/免疫三个控制器统一在 token 无 userId 时返回 401 未授权访问。"""
    cases = [
        ("POST", "/api/compliance/pet-chip", {}),
        ("GET", "/api/compliance/pet-chip/1", None),
        ("PUT", "/api/compliance/pet-chip/1", {}),
        ("DELETE", "/api/compliance/pet-chip/1", None),
        ("POST", "/api/compliance/pet-identity", {}),
        ("GET", "/api/compliance/pet-identity/1", None),
        ("GET", "/api/compliance/pet-identity/search", None),
        ("GET", "/api/compliance/pet-identity/1/archive", None),
        ("POST", "/api/compliance/pet-immunity", {}),
        ("GET", "/api/compliance/pet-immunity/pet/1", None),
        ("GET", "/api/compliance/pet-immunity/due", None),
        ("PUT", "/api/compliance/pet-immunity/1", {}),
        ("DELETE", "/api/compliance/pet-immunity/1", None),
    ]
    for method, path, body in cases:
        if method == "GET":
            resp = user_client.get(path)
        elif method == "POST":
            resp = user_client.post(path, json=body)
        elif method == "PUT":
            resp = user_client.put(path, json=body)
        else:
            resp = user_client.delete(path)
        assert resp.status_code == 200, f"{method} {path} 应返回 HTTP 200 信封"
        body_resp = _envelope(resp, 401)
        assert body_resp["message"] == "未授权访问"
        assert body_resp["data"] is None
