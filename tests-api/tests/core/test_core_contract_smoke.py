"""Core 模块契约冒烟测试：对全部 662 个契约端点按角色发起真实请求并断言响应结构。

说明：
- core 聚合了平台/商家/用户端大量历史控制器，逐端点编写业务级 success 断言成本很高。
- 本文件对每个端点按路径前缀选择合适角色 token、用占位路径参数与空 JSON 体发起请求，
  断言其返回结构符合项目约定（统一信封或已知原始 JSON / 空响应），确保全部端点 HTTP 可达、
  不出现 HTML 错误页或非预期异常结构。
- 业务级成功路径断言仍由 `test_core_success.py` 中已有的手工用例负责。
"""
from __future__ import annotations

import pytest

from clients.auth_client import AuthClient
from clients.http_client import HttpClient
from config.settings import ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS, USER_CREDENTIALS
from tests.core.test_core_p0p1 import ENDPOINTS

MODULE = "core"

ALLOWED_STATUS = {200, 201, 204, 400, 401, 403, 404, 405, 409, 422, 500}

# 返回非统一信封（原始列表/对象）的已知端点
RAW_JSON_API_IDS = {
    "API-CORE-0121",  # GET /api/admin/users
    "API-CORE-0127",  # GET /api/admin/merchants
    "API-CORE-0265",  # GET /api/announcements
    "API-CORE-0499",  # GET /api/search/hot-keywords
    "API-CORE-0530",  # GET /api/user/profile
    "API-CORE-0531",  # PUT /api/user/profile
    "API-CORE-0547",  # GET /api/user/appointments/stats
}


@pytest.fixture(scope="module")
def role_clients():
    clients = {}
    for role, login_path, payload in (
        ("admin", "/api/auth/admin/login", {
            "username": ADMIN_CREDENTIALS["username"], "password": ADMIN_CREDENTIALS["password"],
        }),
        ("merchant", "/api/auth/merchant/login", {
            "phone": MERCHANT_CREDENTIALS["username"], "password": MERCHANT_CREDENTIALS["password"],
        }),
        ("user", "/api/auth/login", {
            "phone": USER_CREDENTIALS["username"], "password": USER_CREDENTIALS["password"],
        }),
    ):
        client = HttpClient()
        ac = AuthClient(client)
        if role == "admin":
            _, token = ac.login_admin(payload["username"], payload["password"])
        elif role == "merchant":
            _, token = ac.login_merchant(payload["phone"], payload["password"])
        else:
            _, token = ac.login_user(payload["phone"], payload["password"])
        assert token, f"无法获取 {role} token"
        client.set_token(token)
        clients[role] = client
    yield clients
    for client in clients.values():
        client.set_token(None)
        client.close()


def _pick_role(path: str) -> str:
    if path.startswith(("/api/admin", "/admin")):
        return "admin"
    if path.startswith(("/api/merchant", "/merchant")):
        return "merchant"
    return "user"


def _send(client, method, path):
    if method == "GET":
        return client.get(path)
    if method == "POST":
        return client.post(path, json={})
    if method == "PUT":
        return client.put(path, json={})
    if method == "DELETE":
        return client.delete(path)
    if method == "PATCH":
        return client.patch(path, json={})
    raise AssertionError(f"unsupported method: {method}")


@pytest.mark.module(MODULE)
@pytest.mark.smoke
@pytest.mark.parametrize("api_id,method,path,priority,requires_login,has_required", ENDPOINTS)
def test_core_contract_smoke_all_endpoints(
    api_id, method, path, priority, requires_login, has_required, role_clients
):
    """每个契约端点都可请求，并返回统一信封 / 已知原始 JSON / 空响应之一。"""
    if requires_login:
        client = role_clients[_pick_role(path)]
        resp = _send(client, method, path)
    else:
        client = HttpClient()
        try:
            resp = _send(client, method, path)
        finally:
            client.close()

    assert resp.status_code in ALLOWED_STATUS, (
        f"{api_id} {method} {path} 返回异常状态码 {resp.status_code}: {resp.text[:200]}"
    )

    content_type = (resp.headers.get("content-type") or "").split(";")[0].strip()
    if api_id in RAW_JSON_API_IDS:
        body = resp.json()
        assert isinstance(body, (list, dict))
        assert body != {}, f"{api_id} 原始 JSON 不应为空"
        return

    if content_type == "application/json":
        body = resp.json()
        assert isinstance(body, dict), f"{api_id} 响应不是 JSON 对象: {str(body)[:120]}"
        assert isinstance(body.get("code"), int), f"{api_id} 缺少整型 code: {body}"
        assert "message" in body, f"{api_id} 缺少 message"
        assert "data" in body, f"{api_id} 缺少 data"
        assert isinstance(body.get("success"), bool), f"{api_id} 缺少布尔 success 字段: {body}"
        return

    # 非 JSON：已知为 401/404 空响应（控制器无匹配路由或鉴权拒绝）
    assert resp.status_code in (401, 404) and resp.text == "", (
        f"{api_id} 非 JSON 响应不符合预期: status={resp.status_code} body={resp.text[:120]}"
    )
