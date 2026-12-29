import time

import pytest

from config.settings import ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS, USER_CREDENTIALS

MODULE = "security"


def _json(resp):
    try:
        return resp.json()
    except Exception:
        return {}


def _suffix():
    return str(time.time_ns())[-6:]


def _new_client():
    from clients.http_client import HttpClient
    return HttpClient()


@pytest.fixture(scope="module")
def user_client():
    from clients.http_client import HttpClient
    from clients.auth_client import AuthClient
    c = HttpClient()
    ac = AuthClient(c)
    _, token = ac.login_user(USER_CREDENTIALS["username"], USER_CREDENTIALS["password"])
    if not token:
        pytest.skip("无法获取用户 token")
    c.set_token(token)
    yield c
    c.set_token(None)
    c.close()


@pytest.fixture(scope="module")
def merchant_client():
    from clients.http_client import HttpClient
    from clients.auth_client import AuthClient
    c = HttpClient()
    ac = AuthClient(c)
    _, token = ac.login_merchant(MERCHANT_CREDENTIALS["username"], MERCHANT_CREDENTIALS["password"])
    if not token:
        pytest.skip("无法获取商家 token")
    c.set_token(token)
    yield c
    c.set_token(None)
    c.close()


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_security_userinfo(user_client):
    r = user_client.get("/api/auth/userinfo")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "success"
    assert isinstance(b.get("data"), dict)
    assert b.get("data", {}).get("username") == "用户一"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_register_login_userinfo_password_logout_success():
    """注册新用户 → 登录 → 查/改 userinfo → 改密码 → 登出 的完整成功路径。"""
    s = _suffix()
    c = _new_client()
    phone = f"137{s}01"
    try:
        r = c.post("/api/auth/register", json={
            "phone": phone, "password": "123456", "username": f"api{s}", "email": f"api{s}@t.com",
        })
        b = _json(r)
        assert r.status_code == 201
        assert b.get("code") == 200
        assert b.get("message") == "Registration successful"
        assert (b.get("data") or {}).get("token")

        r = c.post("/api/auth/login", json={"loginIdentifier": phone, "password": "123456"})
        b = _json(r)
        assert r.status_code == 200
        assert b.get("message") == "Login successful"
        token = (b.get("data") or {}).get("token")
        assert token
        c.set_token(token)

        r = c.get("/api/auth/userinfo")
        b = _json(r)
        assert r.status_code == 200
        assert b.get("code") == 200
        assert (b.get("data") or {}).get("phone") == phone

        r = c.put("/api/auth/userinfo", json={"username": f"api{s}改"})
        b = _json(r)
        assert r.status_code == 200
        assert b.get("code") == 200
        assert b.get("message") == "User info updated successfully"

        r = c.put("/api/auth/password", json={"oldPassword": "123456", "newPassword": "123456"})
        b = _json(r)
        assert r.status_code == 200
        assert b.get("code") == 200
        assert b.get("message") == "Password changed successfully"

        r = c.post("/api/auth/sendVerifyCode", json={"email": f"api{s}@t.com"})
        b = _json(r)
        assert r.status_code == 200
        assert b.get("code") == 200
        assert b.get("message") == "Verification code sent successfully"

        r = c.post("/api/auth/logout")
        b = _json(r)
        assert r.status_code == 200
        assert b.get("code") == 200
        assert b.get("message") == "Logout successful"
        assert (b.get("data") or {}).get("success") is True
    finally:
        c.set_token(None)
        c.close()


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_admin_login_register_logout_success():
    """商家/管理员登录、注册与商家登出的成功路径。"""
    s = _suffix()
    c = _new_client()
    try:
        r = c.post("/api/auth/merchant/login", json={
            "loginIdentifier": MERCHANT_CREDENTIALS["username"], "password": MERCHANT_CREDENTIALS["password"],
        })
        b = _json(r)
        assert r.status_code == 200
        assert b.get("message") == "Merchant login successful"
        assert (b.get("data") or {}).get("token")

        r = c.post("/api/auth/admin/login", json={
            "loginIdentifier": ADMIN_CREDENTIALS["username"], "password": ADMIN_CREDENTIALS["password"],
        })
        b = _json(r)
        assert r.status_code == 200
        assert b.get("message") == "Admin login successful"
        assert (b.get("data") or {}).get("token")

        r = c.post("/api/auth/merchant/register", json={
            "phone": f"136{s}01", "password": "123456",
            "merchantName": f"m{s}", "email": f"m{s}@t.com",
        })
        b = _json(r)
        assert r.status_code == 201
        assert b.get("message") == "Merchant registration successful"

        r = c.post("/api/auth/admin/register", json={
            "username": f"a{s}", "password": "123456", "phone": f"135{s}01",
        })
        b = _json(r)
        assert r.status_code == 201
        assert b.get("message") == "Admin registration successful"

        c.set_token(c.post("/api/auth/merchant/login", json={
            "loginIdentifier": MERCHANT_CREDENTIALS["username"], "password": MERCHANT_CREDENTIALS["password"],
        }).json()["data"]["token"])
        r = c.post("/api/auth/merchant/logout")
        b = _json(r)
        assert r.status_code == 200
        assert b.get("code") == 200
        assert b.get("message") == "退出登录成功"
    finally:
        c.set_token(None)
        c.close()


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_staff_register_success(merchant_client):
    """商家店主登录后可为员工注册账号（201）。"""
    s = _suffix()
    r = merchant_client.post("/api/auth/merchant/staff/register", json={
        "merchantId": 1, "username": f"st{s}", "phone": f"134{s}88", "email": f"st{s}@t.com",
        "password": "123456", "confirmPassword": "123456", "role": "STAFF", "realName": "员工",
    })
    b = _json(r)
    assert r.status_code == 201
    assert b.get("code") == 200
    assert b.get("message") == "员工账号注册成功"
    assert isinstance(b.get("data"), dict)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_mobile_auth_success_paths(user_client):
    """移动端认证：密码登录、发送验证码、查询/更新用户信息、登出成功；其余见失败分支说明。"""
    r = user_client.post("/api/mobile/auth/login", json={
        "loginType": "password", "username": USER_CREDENTIALS["username"], "password": USER_CREDENTIALS["password"],
    })
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "登录成功"
    assert (b.get("data") or {}).get("token")

    r = user_client.post("/api/mobile/auth/send-code", json={"phone": USER_CREDENTIALS["username"]})
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "验证码已发送"

    r = user_client.get("/api/mobile/auth/user-info")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "获取成功"
    assert (b.get("data") or {}).get("phone") == USER_CREDENTIALS["username"]

    r = user_client.put("/api/mobile/auth/user-info", json={"username": "用户一"})
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "更新成功"

    r = user_client.post("/api/mobile/auth/logout")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "退出成功"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_security_known_defects_without_success_branch(user_client, merchant_client):
    """已知缺陷/限制：以下端点当前无法到达成功分支，断言实际失败行为。

    - 旧版 /register/user、/register/merchant、/login、/logout 返回视图名，无对应静态资源，HTTP 500。
    - /api/auth/resetPassword 需要邮件验证码（验证码只在后端内存/日志中），错误验证码返回 400。
    - /api/auth/merchant/staff/login 未登录 401；带 token 触发 JWT Claims 不可变异常 401。
    - /api/auth/merchant/userinfo 对商家账号返回 401 用户不存在。
    - /api/mobile/auth/bind-phone 需要短信验证码，错误验证码返回 500。
    - /api/mobile/auth/refresh 无效 refreshToken 返回 401。
    """
    c = _new_client()
    try:
        for path, params in [
            ("/register/user", {"username": "u", "email": "u@t.com", "password": "123456",
                                "confirmPassword": "123456", "phone": "13800000001"}),
            ("/register/merchant", {"name": "m", "contactPerson": "p", "phone": "13800000002",
                                    "email": "m@t.com", "password": "123456", "confirmPassword": "123456",
                                    "address": "addr"}),
        ]:
            r = c.post(path, params=params)
            assert r.status_code == 500, path
        r = c.post("/login", params={"email": "u@t.com", "password": "123456", "type": "user"})
        assert r.status_code == 500
        r = c.get("/logout")
        assert r.status_code == 500
    finally:
        c.close()

    r = user_client.post("/api/auth/resetPassword", json={
        "email": "user1@qq.com", "verifyCode": "000000", "password": "654321",
    })
    assert r.status_code == 400
    assert _json(r).get("message") == "Invalid verification code"

    r = merchant_client.post("/api/auth/merchant/staff/login", json={
        "loginIdentifier": MERCHANT_CREDENTIALS["username"], "password": MERCHANT_CREDENTIALS["password"],
    })
    assert r.status_code == 401

    r = merchant_client.get("/api/auth/merchant/userinfo")
    assert r.status_code == 401
    assert _json(r).get("message") == "用户不存在"

    r = user_client.post("/api/mobile/auth/bind-phone", json={"phone": "13412340002", "code": "123456"})
    assert r.status_code == 500

    r = user_client.post("/api/mobile/auth/refresh", json={"refreshToken": "invalid"})
    assert r.status_code == 401


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_mobile_wechat_login_success(user_client):
    """微信登录：授权码登录自动创建/复用用户并返回 token（当前接口要求已登录）。"""
    r = user_client.post("/api/mobile/auth/wechat", json={"code": f"wx{str(time.time_ns())[-8:]}"})
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 200
    assert b.get("message") == "登录成功"
    data = b.get("data") or {}
    assert data.get("token")
    assert (data.get("user") or {}).get("username", "").startswith("wx_")
