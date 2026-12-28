"""marketing 模块功能测试（跨接口业务行为）。

说明：
- 营销模块包含 CouponController（/api/v1/coupons）、MembershipController（/api/v1/membership）、
  MarketingChannelController（/api/admin/marketing-channels），共 30 个端点，全部需登录。
- 功能测试断言当前真实可观测行为：Coupon 与 MarketingChannel 无角色限制、Membership 写接口有角色限制、
  Service 为 stub 返回空数据、空 body 校验与缺参 500、营销渠道列表/搜索空指针 500、不存在资源业务码 500/404。
- 已知缺陷（按真实行为断言，未修复，详见用例文档）：
  1. Coupon 与 MarketingChannel 端点无 @PreAuthorize，管理员/用户/商家行为完全一致。
  2. CouponService、MembershipService、MarketingChannelService 为 stub：查询/写入返回 data=null；
     `ApiResponse.success(null)` 命中 String 重载导致 message=null。
  3. Membership 写接口 @Valid 先于 @PreAuthorize：空 body 对所有角色返回 400 Validation failed。
  4. MarketingChannel 列表与搜索因 `channelPage` 为 null 触发空指针返回 HTTP 500。
  5. 时间范围统计缺 startDate/endDate 返回 HTTP 500（期望 400）。
"""
from __future__ import annotations

import pytest

from config.settings import ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS, USER_CREDENTIALS

MODULE = "marketing"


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


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_coupon_reads_role_matrix_and_stub(admin_client, user_client, merchant_client):
    """Coupon 查询无角色限制；stub 返回 data=null；不存在优惠券业务码 500；缺参 HTTP 500。"""
    for client in (admin_client, user_client, merchant_client):
        for path in (
            "/api/v1/coupons/available?userId=1",
            "/api/v1/coupons/user/1",
            "/api/v1/coupons/999/statistics",
        ):
            body = _envelope(client.get(path))
            assert body["success"] is True, path
            assert body["data"] is None, path
            assert body["message"] is None, path

        missing = _envelope(client.get("/api/v1/coupons/999"), expected_code=500)
        assert missing["success"] is False
        assert missing["message"] == "优惠券不存在"
        assert missing["data"] is None

        missing_user = client.get("/api/v1/coupons/available")
        assert missing_user.status_code == 500
        assert "Required request parameter 'userId'" in _json(missing_user).get("message", "")

        claim_missing_user = client.post("/api/v1/coupons/1/claim", json={})
        assert claim_missing_user.status_code == 500
        assert "Required request parameter 'userId'" in _json(claim_missing_user).get("message", "")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_coupon_writes_are_stub_without_role_guard(admin_client, user_client):
    """Coupon 写接口无角色限制且为 stub：空 body 成功空数据；不存在资源业务码 500；缺 status HTTP 500。"""
    for client in (admin_client, user_client):
        for method, path, payload in (
            ("post", "/api/v1/coupons", {}),
            ("post", "/api/v1/coupons/1/claim?userId=1", {}),
            ("post", "/api/v1/coupons/1/use", {}),
        ):
            resp = getattr(client, method)(path, json=payload)
            body = _envelope(resp)
            assert body["success"] is True, path
            assert body["data"] is None
            assert body["message"] is None

        not_found = _envelope(client.put("/api/v1/coupons/999/status?status=active", json={}), expected_code=500)
        assert not_found["success"] is False
        assert not_found["message"] == "优惠券不存在"

        deleted = _envelope(client.delete("/api/v1/coupons/999"), expected_code=500)
        assert deleted["message"] == "优惠券不存在"

    missing_status = user_client.put("/api/v1/coupons/999/status", json={})
    assert missing_status.status_code == 500
    assert "Required request parameter 'status'" in _json(missing_status).get("message", "")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_membership_reads_available_to_all_roles(admin_client, user_client, merchant_client):
    """Membership 查询接口对所有登录角色开放；levels 返回 {}，active 返回 []，详情为 stub 空数据。"""
    for client in (admin_client, user_client, merchant_client):
        levels = _envelope(client.get("/api/v1/membership/levels"))
        assert levels["message"] == "success"
        assert isinstance(levels["data"], dict)

        active = _envelope(client.get("/api/v1/membership/levels/active"))
        assert active["data"] == []

        for path in ("/api/v1/membership/level/1", "/api/v1/membership/benefits/1"):
            body = _envelope(client.get(path))
            assert body["success"] is True, path
            assert body["data"] is None, path
            assert body["message"] is None, path


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_membership_write_role_guards(admin_client, user_client, merchant_client):
    """levels 写仅 ADMIN；points 写允许 ADMIN/MERCHANT，普通用户 403；校验先于权限返回 400。"""
    level_payload = {"name": "x", "discountRate": 1, "price": 1, "durationDays": 30}
    points_payload = {"userId": 1, "points": 10, "changeType": "ADD"}

    created = _envelope(admin_client.post("/api/v1/membership/levels", json=level_payload))
    assert created["message"] == "success"
    assert created["data"] is None

    updated = _envelope(admin_client.put("/api/v1/membership/levels/1", json={}))
    assert updated["message"] == "success"
    assert updated["data"] is None

    deleted = _envelope(admin_client.delete("/api/v1/membership/levels/999"))
    assert deleted["message"] == "删除成功"
    assert deleted["data"] is None

    for client in (user_client, merchant_client):
        for resp in (
            client.post("/api/v1/membership/levels", json=level_payload),
            client.put("/api/v1/membership/levels/1", json={}),
            client.delete("/api/v1/membership/levels/999"),
        ):
            body = _envelope(resp, expected_code=403)
            assert body["success"] is False
            assert body["message"] == "权限不足，无法访问该资源"

    points_admin = _envelope(admin_client.post("/api/v1/membership/points", json=points_payload))
    assert points_admin["success"] is True and points_admin["data"] is None

    points_merchant = _envelope(merchant_client.post("/api/v1/membership/points", json=points_payload))
    assert points_merchant["success"] is True and points_merchant["data"] is None

    points_user = _envelope(user_client.post("/api/v1/membership/points", json=points_payload), expected_code=403)
    assert points_user["success"] is False

    for client in (admin_client, user_client, merchant_client):
        for path in ("/api/v1/membership/levels", "/api/v1/membership/points"):
            resp = client.post(path, json={})
            assert resp.status_code == 400
            body = _envelope(resp, expected_code=400)
            assert body["message"] == "Validation failed"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_marketing_channel_reads_role_matrix_and_stub(admin_client, user_client, merchant_client):
    """营销渠道查询无角色限制；列表/搜索空指针 500；不存在 404；统计/概览/分析为 stub。"""
    for client in (admin_client, user_client, merchant_client):
        listing = client.get("/api/admin/marketing-channels", params={"page": 0, "pageSize": 10})
        assert listing.status_code == 500
        body = _envelope(listing, expected_code=500)
        assert "获取推广渠道列表失败" in body["message"]
        assert "channelPage" in body["message"]

        search = client.get("/api/admin/marketing-channels/search", params={"keyword": "a"})
        assert search.status_code == 500
        body = _envelope(search, expected_code=500)
        assert "搜索推广渠道失败" in body["message"]

        missing = _envelope(client.get("/api/admin/marketing-channels/1"), expected_code=404)
        assert missing["success"] is False
        assert missing["message"] == "推广渠道不存在"

        for path in ("/api/admin/marketing-channels/1/stats", "/api/admin/marketing-channels/overview"):
            body = _envelope(client.get(path))
            assert body["message"] == "success"
            assert body["data"] is None

        ranged = _envelope(client.get(
            "/api/admin/marketing-channels/stats/date-range",
            params={"startDate": "2026-01-01", "endDate": "2026-12-31"},
        ))
        assert ranged["data"] == []

        analyzed = _envelope(client.get("/api/admin/marketing-channels/1/analyze"))
        assert analyzed["data"] == {}

        missing_date = client.get("/api/admin/marketing-channels/stats/date-range")
        assert missing_date.status_code == 500
        assert "Required request parameter 'startDate'" in _json(missing_date).get("message", "")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_marketing_channel_writes_are_stub_without_role_guard(admin_client, user_client):
    """营销渠道写接口无角色限制且为 stub：创建 201、更新/启停/删除/批量删除均返回固定成功消息。"""
    for client, create_code in ((admin_client, 201), (user_client, 201)):
        created = client.post("/api/admin/marketing-channels", json={})
        assert created.status_code == create_code
        body = _envelope(created)
        assert body["message"] == "创建成功"
        assert body["data"] is None

        updated = _envelope(client.put("/api/admin/marketing-channels/1", json={}))
        assert updated["message"] == "更新成功"
        assert updated["data"] is None

        for suffix, message in (("activate", "激活成功"), ("deactivate", "停用成功")):
            body = _envelope(client.put(f"/api/admin/marketing-channels/1/{suffix}", json={}))
            assert body["message"] == message
            assert body["data"] is None

        deleted = _envelope(client.delete("/api/admin/marketing-channels/1"))
        assert deleted["message"] == "删除成功"
        assert deleted["data"] is None

    batch = _envelope(admin_client.delete("/api/admin/marketing-channels/batch", json=[]))
    assert batch["message"] == "批量删除成功"
    assert batch["data"] is None
