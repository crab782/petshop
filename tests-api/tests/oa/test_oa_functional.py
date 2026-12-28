"""OA 模块功能测试（跨接口业务行为与已知缺陷）。

Service 多为 stub，功能测试只断言可观测行为：
- 角色鉴权矩阵（平台端全部 88 个端点 401/403；商家端 52 个端点当前公开可访问）
- @Valid 校验与合法请求成功信封
- 缺必填参数/类型转换/错误方法/非法请求体的失败信封
- 平台端与商家端固定 stub 返回、空导出文件与真实落库服务连接情况

已知缺陷仅记录、不修复，断言按当前真实行为编写。
"""
from __future__ import annotations

import pytest

from config.settings import ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS, USER_CREDENTIALS
from tests.oa.test_oa_p0p1 import ENDPOINTS

MODULE = "oa"
DATES = {"startDate": "2026-01-01", "endDate": "2026-12-31"}


def _json(resp):
    ct = resp.headers.get("content-type") or ""
    assert "application/json" in ct, f"非 JSON 响应: {resp.status_code} {ct}"
    return resp.json()


def _envelope(resp, code=200):
    body = _json(resp)
    assert isinstance(body, dict)
    assert body.get("code") == code, f"期望 code={code}，实际 {body}"
    assert "message" in body and "data" in body
    assert isinstance(body.get("success"), bool)
    return body


def _login(client, path, payload):
    resp = client.post(path, json=payload)
    token = (_json(resp).get("data") or {}).get("token")
    assert token, f"登录失败: {path}"
    return token


@pytest.fixture(scope="module")
def clients(http_client):
    c = http_client.__class__()
    tokens = {
        "admin": _login(c, "/api/auth/admin/login", {
            "username": ADMIN_CREDENTIALS["username"], "password": ADMIN_CREDENTIALS["password"],
        }),
        "merchant": _login(c, "/api/auth/merchant/login", {
            "phone": MERCHANT_CREDENTIALS["username"], "password": MERCHANT_CREDENTIALS["password"],
        }),
        "user": _login(c, "/api/auth/login", {
            "phone": USER_CREDENTIALS["username"], "password": USER_CREDENTIALS["password"],
        }),
    }
    return c, tokens


def _call(client, method, path, token=None, json_body=None, **kwargs):
    headers = {"Authorization": f"Bearer {token}"} if token else None
    extra = dict(headers=headers, **kwargs)
    if method == "GET":
        return client.get(path, **extra)
    if method == "POST":
        return client.post(path, json=json_body, **extra)
    if method == "PUT":
        return client.put(path, json=json_body, **extra)
    if method == "DELETE":
        return client.delete(path, json=json_body, **extra)
    raise ValueError(method)


VALID_DATE_PARAMS = {"params": {"startDate": "2026-01-01", "endDate": "2026-12-31"}}
ADMIN_ARG_OVERRIDES = {
    ("POST", "/api/admin/oa/approval/process"): {"json_body": {"name": "x", "type": "leave"}},
    ("PUT", "/api/admin/oa/approval/process/1"): {"json_body": {"name": "x", "type": "leave"}},
    ("POST", "/api/admin/oa/approval/instance"): {"json_body": {"type": "LEAVE", "reason": "test"}},
    ("POST", "/api/admin/oa/approval/action/approve"): {
        "json_body": {"approvalId": 1, "nodeId": 1, "action": "APPROVE", "status": "APPROVED"}
    },
    ("POST", "/api/admin/oa/approval/action/reject"): {
        "json_body": {"approvalId": 1, "nodeId": 1, "action": "REJECT", "status": "REJECTED"}
    },
    ("POST", "/api/admin/oa/document"): {"json_body": {}},
    ("PUT", "/api/admin/oa/document/1"): {"json_body": {}},
    ("GET", "/api/admin/oa/document/stats/trend"): VALID_DATE_PARAMS,
    ("POST", "/api/admin/oa/material/category"): {
        "json_body": {"categoryName": "x", "categoryCode": "x"}
    },
    ("POST", "/api/admin/oa/material/upload"): {
        "files": {"file": ("x.txt", b"x", "text/plain")}, "data": {"title": "x"}
    },
    ("POST", "/api/admin/oa/meeting/room"): {
        "json_body": {"name": "x", "location": "1F", "capacity": 10, "status": 1}
    },
    ("POST", "/api/admin/oa/meeting"): {"json_body": {}},
    ("POST", "/api/admin/oa/meeting/1/checkin"): {"json_body": {"meetingId": 1, "attendeeId": 1}},
    ("GET", "/api/admin/oa/meeting/stats"): VALID_DATE_PARAMS,
    ("POST", "/api/admin/oa/task"): {"json_body": {}},
    ("PUT", "/api/admin/oa/task/1"): {"json_body": {}},
    ("POST", "/api/admin/oa/task/1/progress"): {
        "json_body": {"taskId": 1, "progress": 50, "progressDescription": "half"}
    },
    ("POST", "/api/admin/oa/activity"): {"json_body": {"name": "x"}},
    ("PUT", "/api/admin/oa/activity/1"): {"json_body": {"name": "x"}},
    ("POST", "/api/admin/oa/activity/batch-enable"): {"json_body": [1]},
    ("POST", "/api/admin/oa/activity/batch-disable"): {"json_body": [1]},
    ("DELETE", "/api/admin/oa/activity/batch-delete"): {"json_body": [1]},
    ("GET", "/api/admin/oa/activity/stats"): VALID_DATE_PARAMS,
    ("POST", "/api/admin/oa/announcement"): {"json_body": {"title": "x"}},
    ("PUT", "/api/admin/oa/announcement/1"): {"json_body": {"title": "x"}},
    ("GET", "/api/admin/oa/log/stats"): VALID_DATE_PARAMS,
    ("GET", "/api/admin/oa/log/stats/operator"): VALID_DATE_PARAMS,
    ("GET", "/api/admin/oa/log/stats/type"): VALID_DATE_PARAMS,
    ("GET", "/api/admin/oa/log/export"): VALID_DATE_PARAMS,
    ("POST", "/api/admin/oa/notification"): {"json_body": {"userId": 1, "title": "x"}},
    ("POST", "/api/admin/oa/notification/batch-read"): {"json_body": [1]},
    ("POST", "/api/admin/oa/notification/read-all"): {"params": {"userId": 1}},
    ("GET", "/api/admin/oa/notification/unread-count"): {"params": {"userId": 1}},
    ("POST", "/api/admin/oa/role"): {"json_body": {"name": "x"}},
    ("PUT", "/api/admin/oa/role/1"): {
        "json_body": {"name": "x", "description": "d", "permissionIds": []}
    },
    ("DELETE", "/api/admin/oa/role/batch-delete"): {"json_body": [1]},
    ("POST", "/api/admin/oa/role/permission"): {"json_body": {"name": "x", "code": "x"}},
    ("PUT", "/api/admin/oa/role/permission/1"): {"json_body": {"name": "x", "code": "x"}},
}


ADMIN_ENDPOINTS = [e for e in ENDPOINTS if e[2].startswith("/api/admin/oa/")]
MERCHANT_ENDPOINTS = [e for e in ENDPOINTS if e[2].startswith("/api/merchant/oa/")]


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_admin_oa_endpoints_require_admin_role(clients):
    """平台端 88 个端点：匿名 401，商家/用户 403 且返回权限不足信封。"""
    http_client, tokens = clients
    assert len(ADMIN_ENDPOINTS) == 88
    for api_id, method, path, *_ in ADMIN_ENDPOINTS:
        anon = _call(http_client, method, path)
        assert anon.status_code == 401, f"{api_id} {path} 匿名应 401"
        anon_body = _envelope(anon, 401)
        assert anon_body["success"] is False
        assert anon_body["data"] is None

        override = ADMIN_ARG_OVERRIDES.get((method, path), {})
        for role in ("merchant", "user"):
            resp = _call(http_client, method, path, token=tokens[role], **override)
            assert resp.status_code == 403, f"{api_id} {path} {role} 应 403，实际 {resp.status_code}"
            body = _envelope(resp, 403)
            assert body["message"] == "权限不足，无法访问该资源"
            assert body["success"] is False
            assert body["data"] is None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_oa_endpoints_are_public(clients):
    """商家端 52 个端点当前无鉴权：匿名/管理员/用户 token 均可访问（已知安全缺陷）。"""
    http_client, tokens = clients
    assert len(MERCHANT_ENDPOINTS) == 52
    for api_id, method, path, *_ in MERCHANT_ENDPOINTS:
        if path == "/api/merchant/oa/reminders/test":
            continue
        resp = _call(http_client, method, path, json_body={} if method in ("POST", "PUT", "DELETE") else None)
        assert resp.status_code not in (401, 403), f"{api_id} {path} 不应要求登录"
        if "/stats/export/" in path:
            assert resp.status_code == 200
            assert "application/octet-stream" in (resp.headers.get("content-type") or "")
            assert resp.content == b""
        elif path == "/api/merchant/oa/materials/upload":
            assert resp.status_code == 500
            body = _envelope(resp, 500)
            assert "multipart" in body["message"]
        else:
            assert resp.status_code == 200, f"{api_id} {method} {path}"
            body = _envelope(resp)
            assert body["success"] is True, path

    # 代表性 GET：三种已登录角色与匿名响应一致（均 200 成功信封）
    for path in (
        "/api/merchant/oa/stats/overview",
        "/api/merchant/oa/approvals",
        "/api/merchant/oa/documents",
        "/api/merchant/oa/tasks",
        "/api/merchant/oa/materials",
        "/api/merchant/oa/reminders",
    ):
        for token in (None, tokens["admin"], tokens["merchant"], tokens["user"]):
            resp = _call(http_client, "GET", path, token=token)
            assert resp.status_code == 200, path
            body = _envelope(resp)
            assert body["success"] is True, path


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_oa_validation_errors_and_valid_payloads(clients):
    """带 @Valid 的 9 个平台端写接口：空体 400 + Validation failed；合法体 200。"""
    http_client, tokens = clients
    token = tokens["admin"]
    invalid_cases = [
        ("POST", "/api/admin/oa/approval/process"),
        ("PUT", "/api/admin/oa/approval/process/1"),
        ("POST", "/api/admin/oa/approval/instance"),
        ("POST", "/api/admin/oa/approval/action/approve"),
        ("POST", "/api/admin/oa/approval/action/reject"),
        ("POST", "/api/admin/oa/material/category"),
        ("POST", "/api/admin/oa/meeting/room"),
        ("POST", "/api/admin/oa/meeting/1/checkin"),
        ("POST", "/api/admin/oa/task/1/progress"),
    ]
    for method, path in invalid_cases:
        resp = _call(http_client, method, path, token=token, json_body={})
        assert resp.status_code == 400, f"{method} {path} 空体应 400"
        body = _envelope(resp, 400)
        assert body["message"] == "Validation failed"
        assert body["success"] is False
        assert body["data"] is None

    action = {"approvalId": 1, "nodeId": 1, "action": "APPROVE", "status": "APPROVED"}
    valid_cases = [
        ("POST", "/api/admin/oa/approval/process", {"name": "测试流程", "type": "leave"}, 0),
        ("PUT", "/api/admin/oa/approval/process/1", {"name": "测试流程2", "type": "leave"}, False),
        ("POST", "/api/admin/oa/approval/instance", {"type": "LEAVE", "reason": "测试"}, 0),
        ("POST", "/api/admin/oa/approval/action/approve", action, False),
        ("POST", "/api/admin/oa/approval/action/reject", {**action, "status": "REJECTED"}, False),
        ("POST", "/api/admin/oa/material/category", {"categoryName": "测试分类", "categoryCode": "test_cat"}, 0),
        ("POST", "/api/admin/oa/meeting/room", {"name": "测试会议室", "location": "1F", "capacity": 10, "status": 1}, 0),
        ("POST", "/api/admin/oa/meeting/1/checkin", {"meetingId": 1, "attendeeId": 1}, False),
        ("POST", "/api/admin/oa/task/1/progress", {"taskId": 1, "progress": 50, "progressDescription": "half"}, False),
    ]
    for method, path, payload, expected_data in valid_cases:
        resp = _call(http_client, method, path, token=token, json_body=payload)
        assert resp.status_code == 200, f"{method} {path} 合法体应 200"
        body = _envelope(resp)
        assert body["success"] is True
        assert body["data"] == expected_data, path


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_oa_missing_params_and_broken_stats(clients):
    """缺必填参数/类型转换/服务空指针均返回 HTTP 500（已知缺陷，期望 400/404）。"""
    http_client, tokens = clients
    token = tokens["admin"]

    required_param_paths = [
        "/api/admin/oa/document/stats/trend",
        "/api/admin/oa/meeting/stats",
        "/api/admin/oa/activity/stats",
        "/api/admin/oa/log/stats",
        "/api/admin/oa/log/stats/operator",
        "/api/admin/oa/log/stats/type",
        "/api/admin/oa/log/export",
        "/api/admin/oa/notification/unread-count",
    ]
    for path in required_param_paths:
        resp = _call(http_client, "GET", path, token=token)
        assert resp.status_code == 500, path
        body = _envelope(resp, 500)
        assert "Required request parameter" in body["message"], path

    read_all = _call(http_client, "POST", "/api/admin/oa/notification/read-all", token=token, json_body={})
    assert read_all.status_code == 500
    assert "Required request parameter 'userId'" in _envelope(read_all, 500)["message"]

    wrong_method_path = _call(http_client, "GET", "/api/admin/oa/notification/read-all", token=token)
    assert wrong_method_path.status_code == 500
    assert "Failed to convert value of type 'java.lang.String' to required type 'java.lang.Integer'" in (
        _envelope(wrong_method_path, 500)["message"]
    )

    type_error_cases = [
        ("/api/admin/oa/document/stats/trend?startDate=bad&endDate=2026-01-01", "java.time.LocalDate"),
        ("/api/admin/oa/document/abc", "java.lang.Integer"),
        ("/api/admin/oa/material/abc", "java.lang.Long"),
        ("/api/merchant/oa/approvals/abc", "java.lang.Integer"),
    ]
    for path, target_type in type_error_cases:
        resp = _call(http_client, "GET", path, token=token)
        assert resp.status_code == 500, path
        body = _envelope(resp, 500)
        assert "Failed to convert value" in body["message"]
        assert target_type in body["message"]

    # 服务层返回 null 集合/数组导致 500
    approval_stats = _call(http_client, "GET", "/api/admin/oa/approval/stats", token=token)
    assert approval_stats.status_code == 500
    assert 'Cannot load from int array because "stats" is null' in _envelope(approval_stats, 500)["message"]

    for path in ("/api/admin/oa/announcement/list", "/api/admin/oa/announcement/stats"):
        resp = _call(http_client, "GET", path, token=token)
        assert resp.status_code == 500, path
        assert _envelope(resp, 500)["message"] == "An unexpected error occurred: null"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_oa_invalid_bodies_and_not_found_inconsistency(clients):
    """非法请求体触发 500；不存在资源在不同控制器返回 400/500/200 不一致。"""
    http_client, tokens = clients
    token = tokens["admin"]

    for path, field in (
        ("/api/admin/oa/activity", "name"),
        ("/api/admin/oa/announcement", "title"),
        ("/api/admin/oa/notification", "title"),
        ("/api/admin/oa/role", "name"),
    ):
        resp = _call(http_client, "POST", path, token=token, json_body={})
        assert resp.status_code == 500, path
        body = _envelope(resp, 500)
        assert "Field '" + field + "' doesn't have a default value" in body["message"], path

    for path, expected_fragment in (
        ("/api/admin/oa/activity/batch-enable", "JSON parse error"),
        ("/api/admin/oa/activity/batch-disable", "JSON parse error"),
        ("/api/admin/oa/activity/batch-delete", "Required request body is missing"),
        ("/api/admin/oa/notification/batch-read", "JSON parse error"),
        ("/api/admin/oa/role/batch-delete", "Required request body is missing"),
    ):
        method = "DELETE" if path.endswith("batch-delete") else "POST"
        resp = _call(http_client, method, path, token=token, json_body={} if method == "POST" else None)
        assert resp.status_code == 500, path
        assert expected_fragment in _envelope(resp, 500)["message"], path

    # 活动：不存在返回 400 业务错误
    for method, path in (
        ("PUT", "/api/admin/oa/activity/999999"),
        ("DELETE", "/api/admin/oa/activity/999999"),
        ("POST", "/api/admin/oa/activity/999999/enable"),
        ("POST", "/api/admin/oa/activity/999999/disable"),
    ):
        resp = _call(http_client, method, path, token=token, json_body={"name": "x"})
        assert resp.status_code == 400, path
        body = _envelope(resp, 400)
        assert "Activity not found with id: 999999" in body["message"]

    # 公告：更新/删除不存在被包装为 500；发布/下架不存在返回 200 data=false
    for method, path in (
        ("PUT", "/api/admin/oa/announcement/999999"),
        ("DELETE", "/api/admin/oa/announcement/999999"),
    ):
        resp = _call(http_client, method, path, token=token, json_body={"title": "x", "content": "y"})
        assert resp.status_code == 500, path
        assert "Announcement not found with id: 999999" in _envelope(resp, 500)["message"]
    for path, message in (
        ("/api/admin/oa/announcement/999999/publish", "公告不存在"),
        ("/api/admin/oa/announcement/999999/unpublish", "公告不存在"),
    ):
        resp = _call(http_client, "POST", path, token=token, json_body={})
        assert resp.status_code == 200, path
        body = _envelope(resp)
        assert body["message"] == message and body["data"] is False

    # 角色/权限：更新不存在返回 200 空数据/消息
    role = _call(http_client, "PUT", "/api/admin/oa/role/999999", token=token,
                 json_body={"name": "x", "description": "y", "permissionIds": []})
    assert role.status_code == 200
    role_body = _envelope(role)
    assert role_body["message"] == "角色不存在" and role_body["data"] is None

    perm = _call(http_client, "PUT", "/api/admin/oa/role/permission/999999", token=token,
                 json_body={"name": "x", "code": "oa:x"})
    assert perm.status_code == 200
    perm_body = _envelope(perm)
    assert perm_body["message"] == "权限不存在" and perm_body["data"] is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_oa_stub_and_export_behavior(clients):
    """商家端 OA：stub 固定返回、报表空内容、提醒生成后查询仍为空（服务未读库）。"""
    http_client, tokens = clients
    token = tokens["merchant"]

    # 上传缺 multipart 文件 -> 500
    resp = _call(http_client, "POST", "/api/merchant/oa/materials/upload", token=token, json_body={})
    assert resp.status_code == 500
    assert "Current request is not a multipart request" in _envelope(resp, 500)["message"]

    # 4 个导出端点在服务返回 null 时仍 200，但响应体为空字节
    for path in (
        "/api/merchant/oa/stats/export/approvals",
        "/api/merchant/oa/stats/export/tasks",
        "/api/merchant/oa/stats/export/meetings",
        "/api/merchant/oa/stats/export/comprehensive",
    ):
        resp = _call(http_client, "GET", path, token=token, params={**DATES, "type": "csv"})
        assert resp.status_code == 200, path
        assert "application/octet-stream" in (resp.headers.get("content-type") or "")
        assert resp.content == b""
        assert resp.headers.get("content-disposition") is None

    # 固定失败/成功动作仍返回 HTTP 200、code=200、success=true，仅 data=false
    for path, payload, expected_message in (
        ("/api/merchant/oa/approvals/1/approve", {"comment": "ok"}, "审批通过"),
        ("/api/merchant/oa/approvals/1/reject", {"reason": "no"}, "审批拒绝"),
        ("/api/merchant/oa/approvals/1/withdraw", {}, "撤回审批"),
        ("/api/merchant/oa/tasks/1/progress", {"progress": 50}, "更新进度成功"),
        ("/api/merchant/oa/tasks/1/complete", {}, "完成任务成功"),
    ):
        resp = _call(http_client, "POST", path, token=token, json_body=payload)
        assert resp.status_code == 200, path
        body = _envelope(resp)
        assert body["success"] is True
        assert body["message"] == expected_message
        assert body["data"] is False

    # 任务更新：无 assigneeId 时控制器未调用服务，直接返回 true（与其它写操作不一致）
    resp = _call(http_client, "PUT", "/api/merchant/oa/tasks/1", token=token, json_body={})
    assert resp.status_code == 200
    body = _envelope(resp)
    assert body["message"] == "更新任务成功" and body["data"] is True

    # 生成测试提醒（真实写库 4 条），但查询/未读数仍走 stub 返回空与 0
    gen = _call(http_client, "POST", "/api/merchant/oa/reminders/test", token=token, json_body={})
    assert gen.status_code == 200
    gen_body = _envelope(gen)
    assert gen_body["message"] == "测试提醒生成成功" and gen_body["data"] is None

    listed = _call(http_client, "GET", "/api/merchant/oa/reminders", token=token)
    assert listed.status_code == 200
    listed_body = _envelope(listed)
    assert listed_body["data"] == []

    unread = _call(http_client, "GET", "/api/merchant/oa/reminders/unread-count", token=token)
    assert unread.status_code == 200
    assert _envelope(unread)["data"] == {"total": 0}
