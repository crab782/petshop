"""exception 模块功能测试（跨接口业务行为）。

说明：
- 异常管理相关服务（ExceptionRecordServiceImpl、ExceptionRuleServiceImpl、ExceptionAuditLogServiceImpl、
  ExceptionHandlerServiceImpl）多为 stub，且 GlobalExceptionHandler 与 ExceptionProxyHandler 两个
  @RestControllerAdvice 并存。
- 功能测试只断言当前可观测行为：角色 403/管理员限制、stub 空结构、失败仍返回成功信封、缺参 500、前端路径不一致。
- 已知缺陷（按真实行为断言并在用例文档记录，未修复）：
  1. resolve / handle / order report 在 ExceptionHandlerServiceImpl 返回 null 时触发空指针（HTTP 500 或业务码 500）。
  2. 关闭/升级不存在的异常仍返回成功；assign 返回业务码 500 `分配失败` 但 HTTP 200。
  3. 缺必填查询参数返回 HTTP 500（期望 400）；导出接口传 `{}` 报 JSON 解析错误。
  4. 前端调用 `/api/admin/exceptions`、`/api/admin/exception-rules`，后端实际为 `/api/exception/**`。
  5. `/api/exception/rule/active` 无 @PreAuthorize，用户与商家均可访问。
"""
from __future__ import annotations

import pytest

from config.settings import ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS, USER_CREDENTIALS

MODULE = "exception"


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
def test_exception_audit_log_admin_only_endpoints(admin_client, user_client, merchant_client):
    """审计日志 5 个查询与导出：管理员 200，用户/商家 403。"""
    admin_reads = [
        "/api/exception/audit-log/list",
        "/api/exception/audit-log/1",
        "/api/exception/audit-log/sensitive",
        "/api/exception/audit-log/high-risk",
        "/api/exception/audit-log/statistics",
    ]
    for path in admin_reads:
        resp = admin_client.get(path)
        assert resp.status_code == 200, path
        body = _envelope(resp)
        assert body["success"] is True, path

    export = admin_client.post("/api/exception/audit-log/export", json=[1, 2])
    assert export.status_code == 200
    export_body = _envelope(export)
    assert export_body["data"] is None
    assert export_body["success"] is True

    for client in (user_client, merchant_client):
        for path in admin_reads:
            _assert_forbidden(client.get(path), path)
        _assert_forbidden(client.post("/api/exception/audit-log/export", json=[1]), "audit-log/export")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_exception_role_matrix(admin_client, user_client, merchant_client):
    """异常/规则/订单异常接口角色守卫矩阵（含 rule/active 无角色限制缺陷）。"""
    admin_only = [
        "/api/exception/list",
        "/api/exception/1",
        "/api/exception/pending",
        "/api/exception/overdue",
        "/api/exception/statistics",
        "/api/exception/rule/1",
        "/api/exception/rule/list",
        "/api/exception/rule/ranking",
        "/api/exception/order/statistics",
    ]
    for path in admin_only:
        assert admin_client.get(path).status_code == 200, path
        _assert_forbidden(user_client.get(path), f"user {path}")

    # 商家仅允许 order/statistics；其他 admin/staff 接口 403
    merchant_stats = merchant_client.get("/api/exception/order/statistics")
    assert merchant_stats.status_code == 200
    assert _envelope(merchant_stats)["data"] == {
        "totalCount": 0, "pendingCount": 0, "processingCount": 0, "resolvedCount": 0,
    }
    for path in (
        "/api/exception/list",
        "/api/exception/1",
        "/api/exception/pending",
        "/api/exception/overdue",
        "/api/exception/statistics",
        "/api/exception/rule/1",
        "/api/exception/rule/list",
        "/api/exception/rule/ranking",
    ):
        _assert_forbidden(merchant_client.get(path), f"merchant {path}")

    # 用户仅允许 progress，且 my-exceptions 仅 USER；管理员不可访问 my-exceptions
    user_progress = user_client.get("/api/exception/1/progress")
    assert user_progress.status_code == 200
    assert _envelope(user_progress)["data"] == {}
    mine = user_client.get("/api/exception/order/my-exceptions")
    assert mine.status_code == 200
    assert _envelope(mine)["data"] == []
    _assert_forbidden(admin_client.get("/api/exception/order/my-exceptions"), "admin my-exceptions")
    _assert_forbidden(merchant_client.get("/api/exception/order/my-exceptions"), "merchant my-exceptions")

    # rule/active 未加 @PreAuthorize，用户/商家均 200 空列表（已知缺陷）
    for client in (user_client, merchant_client):
        active = client.get("/api/exception/rule/active")
        assert active.status_code == 200
        assert _envelope(active)["data"] == []


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_exception_write_stub_and_null_result_behaviour(admin_client):
    """异常写操作：stub 分配失败、关闭/升级不存在记录成功、解决/上报触发空指针。"""
    assign = admin_client.post("/api/exception/1/assign", params={"handlerId": 1, "handlerName": "admin"})
    assert assign.status_code == 200
    assign_body = _envelope(assign, 500)
    assert assign_body["message"] == "分配失败"
    assert assign_body["success"] is False

    close = admin_client.post("/api/exception/999/close", params={"remark": "r", "handlerId": 1})
    assert close.status_code == 200
    close_body = _envelope(close)
    assert close_body["message"] == "关闭成功"
    assert close_body["success"] is True
    assert close_body["data"] is None

    escalate = admin_client.post("/api/exception/999/escalate", params={"reason": "r"})
    assert escalate.status_code == 200
    escalate_body = _envelope(escalate)
    assert escalate_body["message"] == "success"
    assert escalate_body["data"] is None
    assert escalate_body["success"] is True

    resolve = admin_client.post(
        "/api/exception/1/resolve", params={"solution": "s", "handlerId": 1, "handlerName": "admin"})
    assert resolve.status_code == 500
    resolve_body = _envelope(resolve, 500)
    assert "ExceptionHandleResult.getSuccess()" in resolve_body["message"]
    assert "null" in resolve_body["message"]

    handle = admin_client.post(
        "/api/exception/order/1/handle", params={"solution": "s", "handlerId": 1, "handlerName": "admin"})
    assert handle.status_code == 500
    assert "ExceptionHandleResult.getSuccess()" in _envelope(handle, 500)["message"]

    report = admin_client.post(
        "/api/exception/order/report",
        params={"exceptionType": 1, "orderId": "1", "description": "desc"},
    )
    assert report.status_code == 200
    report_body = _envelope(report, 500)
    assert report_body["message"].startswith("上报失败：")
    assert "ExceptionHandleResult.getSuccess()" in report_body["message"]

    compensate = admin_client.post(
        "/api/exception/order/999/compensate",
        params={"compensationType": "REFUND", "compensationAmount": 10},
    )
    assert compensate.status_code == 200
    compensate_body = _envelope(compensate, 500)
    assert compensate_body["message"] == "异常记录不存在"
    assert compensate_body["success"] is False

    export = admin_client.post("/api/exception/export", json=[1, 2])
    assert export.status_code == 200
    export_body = _envelope(export)
    assert export_body["data"] is None
    assert export_body["success"] is True


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_exception_rule_crud_stub_and_missing_rule(admin_client):
    """异常规则 CRUD 与方法为 stub：创建空规则成功、更新/删除失败、版本查询报规则不存在。"""
    created = admin_client.post("/api/exception/rule", json={})
    assert created.status_code == 200
    created_body = _envelope(created)
    assert created_body["message"] == "success"
    assert created_body["data"] is None
    assert created_body["success"] is True

    updated = admin_client.put("/api/exception/rule", json={})
    assert updated.status_code == 200
    updated_body = _envelope(updated, 500)
    assert updated_body["message"] == "更新失败"
    assert updated_body["success"] is False

    deleted = admin_client.delete("/api/exception/rule/1")
    assert deleted.status_code == 200
    deleted_body = _envelope(deleted, 500)
    assert deleted_body["message"] == "删除失败"
    assert deleted_body["success"] is False

    detail = admin_client.get("/api/exception/rule/1")
    assert detail.status_code == 200
    detail_body = _envelope(detail)
    assert detail_body["data"] is None
    assert detail_body["success"] is True

    versions = admin_client.get("/api/exception/rule/1/versions")
    assert versions.status_code == 200
    versions_body = _envelope(versions, 500)
    assert versions_body["message"] == "规则不存在"
    assert versions_body["success"] is False

    for path, expected in (
        ("/api/exception/rule/list", []),
        ("/api/exception/rule/active", []),
        ("/api/exception/rule/ranking", []),
        ("/api/exception/rule/1/statistics", {}),
    ):
        resp = admin_client.get(path)
        assert resp.status_code == 200, path
        body = _envelope(resp)
        assert body["data"] == expected, path
        assert body["success"] is True, path

    upgrade = admin_client.post("/api/exception/rule/1/upgrade")
    assert upgrade.status_code == 200
    upgrade_body = _envelope(upgrade)
    assert upgrade_body["data"] is None
    assert upgrade_body["success"] is True


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_exception_query_stub_structures_and_export(admin_client):
    """异常查询/统计/审计日志返回固定空结构，导出传 ids 返回 data=null。"""
    listing = admin_client.get("/api/exception/list")
    assert listing.status_code == 200
    list_body = _envelope(listing)
    assert list_body["data"] == {
        "list": [], "total": 0, "pageNum": 1, "pageSize": 20,
        "pages": None, "current": None, "size": None,
    }

    detail = admin_client.get("/api/exception/1")
    assert detail.status_code == 200
    detail_body = _envelope(detail, 500)
    assert detail_body["message"] == "异常记录不存在"
    assert detail_body["success"] is False

    for path, expected in (
        ("/api/exception/pending", []),
        ("/api/exception/overdue", []),
        ("/api/exception/statistics", {}),
        ("/api/exception/1/progress", {}),
        ("/api/exception/audit-log/list", []),
        ("/api/exception/audit-log/sensitive", []),
        ("/api/exception/audit-log/high-risk", []),
        ("/api/exception/audit-log/statistics", {}),
    ):
        resp = admin_client.get(path)
        assert resp.status_code == 200, path
        body = _envelope(resp)
        assert body["data"] == expected, path
        assert body["success"] is True, path

    audit_detail = admin_client.get("/api/exception/audit-log/1")
    assert audit_detail.status_code == 200
    audit_detail_body = _envelope(audit_detail)
    assert audit_detail_body["data"] is None
    assert audit_detail_body["success"] is True


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_exception_validation_and_frontend_path_mismatch(admin_client):
    """缺必填查询参数返回 HTTP 500 并带参数名；前端 `/api/admin/exceptions` 路径不存在。"""
    cases = [
        ("/api/exception/1/assign", "handlerId"),
        ("/api/exception/1/resolve", "solution"),
        ("/api/exception/1/close", "remark"),
        ("/api/exception/1/escalate", "reason"),
        ("/api/exception/order/report", "exceptionType"),
        ("/api/exception/order/1/handle", "solution"),
        ("/api/exception/order/1/compensate", "compensationType"),
    ]
    for path, missing in cases:
        resp = admin_client.post(path, json={})
        assert resp.status_code == 500, f"{path} 缺参当前应返回 500"
        body = _envelope(resp, 500)
        assert "Required request parameter" in body["message"]
        assert missing in body["message"]

    for path in ("/api/exception/export", "/api/exception/audit-log/export"):
        resp = admin_client.post(path, json={})
        assert resp.status_code == 500, path
        body = _envelope(resp, 500)
        assert "JSON parse error" in body["message"]

    for path in (
        "/api/admin/exceptions",
        "/api/admin/exception-rules",
        "/api/admin/exception-audit-logs",
    ):
        resp = admin_client.get(path)
        assert resp.status_code == 500, path
        body = _envelope(resp, 500)
        assert "No static resource" in body["message"]
        assert "api/admin/" in body["message"]
