"""orderhub 模块功能测试（跨接口行为与缺陷断言）。

说明：
- 本模块唯一控制器 `EscrowController` 提供 6 个托管账户接口，前端无独立路由/API 引用，E2E 不适用。
- 控制器把 JWT `UserDetails#getUsername()` 直接 `Integer.parseInt`，而系统 JWT 主体是用户名/手机号：
  - 管理员主体 `admin` 无法解析为整数；
  - 商家/用户主体为 11 位手机号，超过 Integer 范围；
  因而 6 个接口的合法登录请求全部在进入 Service 前返回 HTTP 500。
- 以下按当前真实行为断言并记录缺陷，不修复业务代码。
"""
from __future__ import annotations

import pytest

from config.settings import ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS, USER_CREDENTIALS

MODULE = "orderhub"

ESCROW_ENDPOINTS = [
    ("GET", "/api/escrow/account"),
    ("GET", "/api/escrow/transactions"),
    ("POST", "/api/escrow/orders/1/confirm-receipt"),
    ("POST", "/api/escrow/orders/1/confirm-completion"),
    ("POST", "/api/escrow/orders/1/confirm-delivery"),
    ("GET", "/api/escrow/account/stats"),
]

ACTION_PATHS = [
    "/api/escrow/orders/{order_id}/confirm-receipt",
    "/api/escrow/orders/{order_id}/confirm-completion",
    "/api/escrow/orders/{order_id}/confirm-delivery",
]


def _json(resp):
    assert "application/json" in (resp.headers.get("content-type") or ""), f"非 JSON 响应: {resp.status_code}"
    return resp.json()


def _envelope(resp, expected_code):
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


def _client(http_client, path, payload):
    other = http_client.__class__()
    other.set_token(_login(other, path, payload))
    return other


@pytest.fixture(scope="module")
def admin_client(http_client):
    client = _client(http_client, "/api/auth/admin/login", {
        "username": ADMIN_CREDENTIALS["username"],
        "password": ADMIN_CREDENTIALS["password"],
    })
    yield client
    client.set_token(None)
    client.close()


@pytest.fixture(scope="module")
def merchant_client(http_client):
    client = _client(http_client, "/api/auth/merchant/login", {
        "phone": MERCHANT_CREDENTIALS["username"],
        "password": MERCHANT_CREDENTIALS["password"],
    })
    yield client
    client.set_token(None)
    client.close()


@pytest.fixture(scope="module")
def user_client(http_client):
    client = _client(http_client, "/api/auth/login", {
        "phone": USER_CREDENTIALS["username"],
        "password": USER_CREDENTIALS["password"],
    })
    yield client
    client.set_token(None)
    client.close()


def _call(client, method, path, **kwargs):
    return client.get(path, **kwargs) if method == "GET" else client.post(path, **kwargs)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_escrow_endpoints_require_authentication(http_client):
    """全部 6 个端点必须登录：匿名与无效 token 均返回 401 统一信封。"""
    for token in (None, "invalid.token.value"):
        headers = {"Authorization": f"Bearer {token}"} if token else None
        for method, path in ESCROW_ENDPOINTS:
            resp = _call(http_client, method, path, headers=headers)
            assert resp.status_code == 401, f"{method} {path} 应返回 401"
            body = _envelope(resp, 401)
            assert body["success"] is False
            assert body["data"] is None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_all_authenticated_roles_fail_username_integer_parse(admin_client, merchant_client, user_client):
    """管理员/商家/用户三种合法 token 访问全部 6 个端点均因用户名转 Integer 失败返回 500。"""
    roles = [
        (admin_client, ADMIN_CREDENTIALS["username"]),
        (merchant_client, MERCHANT_CREDENTIALS["username"]),
        (user_client, USER_CREDENTIALS["username"]),
    ]
    for client, username in roles:
        for method, path in ESCROW_ENDPOINTS:
            resp = _call(client, method, path)
            assert resp.status_code == 500, f"{username} {method} {path} 当前应返回 500"
            body = _envelope(resp, 500)
            assert body["success"] is False
            assert body["data"] is None
            assert body["message"] == f'An unexpected error occurred: For input string: "{username}"'


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_transaction_query_binding_errors_precede_identity_parse(admin_client, http_client):
    """认证先于参数绑定；已认证时坏日期/坏分页在身份解析前返回 500 转换错误，合法参数进入身份解析错误。"""
    # 匿名请求即使参数非法也应先被安全过滤器拦截为 401
    anon = http_client.get("/api/escrow/transactions", params={"startDate": "bad"})
    assert anon.status_code == 401
    assert _envelope(anon, 401)["success"] is False

    bad_cases = [
        ({"startDate": "2026-01-01"}, "LocalDateTime"),
        ({"endDate": "bad"}, "LocalDateTime"),
        ({"page": "abc"}, "int"),
        ({"size": "xyz"}, "int"),
    ]
    for params, expected_type in bad_cases:
        resp = admin_client.get("/api/escrow/transactions", params=params)
        assert resp.status_code == 500
        body = _envelope(resp, 500)
        assert "Failed to convert value" in body["message"]
        assert expected_type in body["message"]
        assert body["success"] is False

    # 参数合法时绑定通过，随后用户名解析失败
    valid_params = {
        "startDate": "2026-01-01T00:00:00",
        "endDate": "2026-12-31T23:59:59",
        "transactionType": "TRANSFER_OUT",
        "page": 0,
        "size": 20,
    }
    ok_bind = admin_client.get("/api/escrow/transactions", params=valid_params)
    assert ok_bind.status_code == 500
    assert "For input string: \"admin\"" in _envelope(ok_bind, 500)["message"]

    # 负数页/0 大小绑定不报错，仍先走到用户名解析
    for params in ({"page": -1}, {"size": 0}):
        resp = admin_client.get("/api/escrow/transactions", params=params)
        assert resp.status_code == 500
        assert "For input string: \"admin\"" in _envelope(resp, 500)["message"]


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_order_action_path_type_errors_precede_identity_parse(admin_client):
    """路径 orderId 非整数时参数转换先失败；整数 orderId 则随后用户名解析失败。"""
    for template in ACTION_PATHS:
        bad = admin_client.post(template.format(order_id="abc"), json={})
        assert bad.status_code == 500
        body = _envelope(bad, 500)
        assert "Failed to convert value" in body["message"]
        assert "Integer" in body["message"]
        assert 'For input string: "abc"' in body["message"]

        valid = admin_client.post(template.format(order_id="1"), json={})
        assert valid.status_code == 500
        assert 'For input string: "admin"' in _envelope(valid, 500)["message"]


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_wrong_method_and_unknown_path_return_500_envelope(admin_client):
    """错误方法/不存在路径/尾斜杠均被全局异常处理包装为 HTTP 500（期望 405/404）。"""
    cases = [
        ("GET", "/api/escrow/orders/1/confirm-receipt", "Request method 'GET' is not supported"),
        ("POST", "/api/escrow/account", "Request method 'POST' is not supported"),
        ("GET", "/api/escrow/unknown", "No static resource api/escrow/unknown."),
        ("GET", "/api/escrow/account/", "No static resource api/escrow/account."),
    ]
    for method, path, message in cases:
        resp = _call(admin_client, method, path)
        assert resp.status_code == 500, f"{method} {path} 当前应返回 500"
        body = _envelope(resp, 500)
        assert body["success"] is False
        assert body["data"] is None
        assert message in body["message"]


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_authenticated_escrow_requests_never_reach_business_success(admin_client):
    """回归保护：当前身份解析缺陷下，6 个端点全部无法返回业务成功/托管账户数据。"""
    for method, path in ESCROW_ENDPOINTS:
        resp = _call(admin_client, method, path)
        assert resp.status_code == 500
        body = _envelope(resp, 500)
        assert body["success"] is False
        assert body["data"] is None
        assert "For input string" in body["message"]
