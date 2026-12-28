"""ERP 模块契约冒烟测试：对全部 281 个契约端点按角色发起真实请求并断言响应结构。

说明：
- `/api/admin/erp/**` 使用管理员 token，`/api/merchant/erp/**` 使用商家 token。
- 全部 281 个端点返回统一信封（code/message/data/success）；不传必填参数时允许 HTTP 400/500。
- 业务级成功路径断言由 `test_erp_success.py` 与 `test_erp_functional.py` 负责。
"""
from __future__ import annotations

import pytest

from clients.auth_client import AuthClient
from clients.http_client import HttpClient
from config.settings import ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS
from tests.erp.test_erp_p0p1 import ENDPOINTS

MODULE = "erp"

ALLOWED_STATUS = {200, 201, 400, 401, 403, 404, 405, 409, 422, 500}


@pytest.fixture(scope="module")
def role_clients():
    clients = {}
    for role, path, payload in (
        ("admin", "/api/auth/admin/login", {
            "username": ADMIN_CREDENTIALS["username"], "password": ADMIN_CREDENTIALS["password"],
        }),
        ("merchant", "/api/auth/merchant/login", {
            "phone": MERCHANT_CREDENTIALS["username"], "password": MERCHANT_CREDENTIALS["password"],
        }),
    ):
        client = HttpClient()
        ac = AuthClient(client)
        if role == "admin":
            _, token = ac.login_admin(payload["username"], payload["password"])
        else:
            _, token = ac.login_merchant(payload["phone"], payload["password"])
        assert token, f"无法获取 {role} token"
        client.set_token(token)
        clients[role] = client
    yield clients
    for client in clients.values():
        client.set_token(None)
        client.close()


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
def test_erp_contract_smoke_all_endpoints(
    api_id, method, path, priority, requires_login, has_required, role_clients
):
    """每个契约端点都可请求，并返回统一信封。"""
    role = "admin" if path.startswith("/api/admin") else "merchant"
    resp = _send(role_clients[role], method, path)

    assert resp.status_code in ALLOWED_STATUS, (
        f"{api_id} {method} {path} 返回异常状态码 {resp.status_code}: {resp.text[:200]}"
    )

    content_type = (resp.headers.get("content-type") or "").split(";")[0].strip()
    assert content_type == "application/json", f"{api_id} 响应类型不符: {content_type}"
    body = resp.json()
    assert isinstance(body, dict), f"{api_id} 响应不是 JSON 对象"
    assert isinstance(body.get("code"), int), f"{api_id} 缺少整型 code: {body}"
    assert "message" in body, f"{api_id} 缺少 message"
    assert "data" in body, f"{api_id} 缺少 data"
    assert isinstance(body.get("success"), bool), f"{api_id} 缺少布尔 success: {body}"
