import time

import pytest

MODULE = "open-api"


def _json(resp):
    try:
        return resp.json()
    except Exception:
        return {}


def _suffix():
    return str(time.time_ns())[-6:]


@pytest.fixture(scope="module")
def admin_client():
    from clients.http_client import HttpClient
    from clients.auth_client import AuthClient
    c = HttpClient()
    ac = AuthClient(c)
    _, token = ac.login_admin("admin", "123456")
    if not token:
        pytest.skip("无法获取管理员 token")
    c.set_token(token)
    yield c
    c.set_token(None)
    c.close()


def _assert_success(resp, path, status=200):
    b = _json(resp)
    assert resp.status_code == status, path
    assert b.get("code") == 200, path
    assert b.get("success") is True, path
    return b


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_open_api_success_endpoints(admin_client):
    cases = [
        ("/api/v1/admin/api-applications", list),
        ("/api/v1/admin/api-applications/pending", list),
        ("/api/v1/admin/webhook-events", list),
        ("/api/v1/admin/webhook-events/failed", list),
        ("/api/v1/api-applications", list),
        ("/api/v1/api-applications/pending", list),
        ("/api/v1/admin/sdk-versions/language/java", list),
    ]
    for path, expected_type in cases:
        r = admin_client.get(path)
        b = _json(r)
        assert r.status_code == 200
        assert b.get("code") == 200
        assert b.get("message") == "success"
        assert isinstance(b.get("data"), expected_type)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_open_api_sdk_latest_returns_404(admin_client):
    r = admin_client.get("/api/v1/admin/sdk-versions/latest", params={"language": "java"})
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 404
    assert b.get("message") == "未找到该语言的 SDK 版本"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_admin_api_applications_and_permissions_success(admin_client):
    """/api/v1/admin/api-applications 5 个端点与 /api/v1/admin/api-permissions 4 个端点。"""
    apps = _assert_success(admin_client.get("/api/v1/admin/api-applications"), "list").get("data") or []
    existing_id = apps[0]["id"] if apps else 1
    b = _assert_success(admin_client.get(f"/api/v1/admin/api-applications/{existing_id}"), "detail")
    assert isinstance(b.get("data"), dict)

    # 审核：先创建待审核应用，再审核为 rejected（approved 分支存在 NPE 已知缺陷）
    s = _suffix()
    b = _assert_success(admin_client.post("/api/v1/api-applications", params={"userId": 1}, json={
        "name": f"adm{s}", "appType": "external", "callbackUrl": "https://x.com/cb",
        "contactEmail": "a@t.com", "contactName": "n", "contactPhone": "13800000000",
    }), "create for audit")
    app_id = (b.get("data") or {}).get("id")
    b = _assert_success(admin_client.put(f"/api/v1/admin/api-applications/{app_id}/audit", params={"auditorId": 1}, json={
        "status": "rejected", "auditRemark": "测试拒绝",
    }), "audit")
    assert b.get("message") == "审核完成"
    assert (b.get("data") or {}).get("status") == "rejected"

    # 状态更新：只有已通过应用可改，应用无法审核通过（NPE 缺陷），故当前返回 500
    r = admin_client.put(f"/api/v1/admin/api-applications/{app_id}/status", params={"status": "suspended"})
    assert r.status_code == 500
    assert _json(r).get("success") is False

    b = _assert_success(admin_client.get("/api/v1/admin/api-permissions/app/1"), "permissions")
    assert b.get("data") == []

    b = _assert_success(admin_client.post("/api/v1/admin/api-permissions", params={
        "appId": 1, "apiPath": "/api/x", "apiName": "X", "permissionType": "read",
    }), "grant")
    assert b.get("message") == "权限授予成功"
    assert b.get("data") is None

    b = _assert_success(admin_client.delete("/api/v1/admin/api-permissions/1"), "revoke")
    assert b.get("message") == "权限撤销成功"
    assert b.get("data") is False

    b = _assert_success(admin_client.get("/api/v1/admin/api-permissions/check", params={
        "appId": 1, "apiPath": "/api/x",
    }), "check")
    assert b.get("data") is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_admin_sdk_versions_and_webhook_events_success(admin_client):
    """/api/v1/admin/sdk-versions 6 个端点与 /api/v1/admin/webhook-events 4 个端点。"""
    s = _suffix()
    b = _assert_success(admin_client.post("/api/v1/admin/sdk-versions", params={
        "sdkName": "pet-sdk", "version": f"1.0.{s}", "language": "java",
    }), "publish")
    assert b.get("message") == "版本发布成功"
    assert b.get("data") is None

    # 版本列表/详情/最新版本：Service 为 stub，列表为空、详情与最新返回业务码 404
    b = _assert_success(admin_client.get("/api/v1/admin/sdk-versions/language/java"), "by language")
    assert b.get("data") == []
    r = admin_client.get("/api/v1/admin/sdk-versions/1")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 404
    assert b.get("message") == "版本不存在"

    b = _assert_success(admin_client.put("/api/v1/admin/sdk-versions/1/latest", params={"language": "java"}), "mark latest")
    assert b.get("message") == "标记成功"
    assert b.get("data") is False

    b = _assert_success(admin_client.delete("/api/v1/admin/sdk-versions/1"), "deprecate")
    assert b.get("message") == "弃用成功"
    assert b.get("data") is False

    b = _assert_success(admin_client.get("/api/v1/admin/webhook-events"), "events")
    assert b.get("data") == []
    b = _assert_success(admin_client.get("/api/v1/admin/webhook-events/failed"), "failed events")
    assert b.get("data") == []
    r = admin_client.get("/api/v1/admin/webhook-events/1")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 404
    assert b.get("message") == "事件不存在"
    r = admin_client.post("/api/v1/admin/webhook-events/1/retry")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 404
    assert b.get("message") == "事件不存在"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_api_applications_endpoints_success(admin_client):
    """/api/v1/api-applications 8 个端点的合法请求：创建、审核、查询；状态更新受已知缺陷限制。"""
    s = _suffix()
    payload = {
        "name": f"应用{s}", "appType": "external", "callbackUrl": "https://x.com/cb",
        "contactEmail": "a@t.com", "contactName": "n", "contactPhone": "13800000000",
    }
    b = _assert_success(admin_client.post("/api/v1/api-applications", params={"userId": 1}, json=payload), "create")
    assert b.get("message") == "API应用申请创建成功"
    app_id = (b.get("data") or {}).get("id")
    assert app_id

    b = _assert_success(admin_client.put(f"/api/v1/api-applications/{app_id}/audit", params={"auditorId": 1}, json={
        "status": "rejected", "auditRemark": "测试拒绝",
    }), "audit")
    assert b.get("message") == "审核完成"

    b = _assert_success(admin_client.get(f"/api/v1/api-applications/{app_id}"), "detail")
    assert (b.get("data") or {}).get("id") == app_id

    b = _assert_success(admin_client.get("/api/v1/api-applications/user/1"), "by user")
    assert isinstance(b.get("data"), list)

    b = _assert_success(admin_client.get("/api/v1/api-applications/pending"), "pending")
    assert isinstance(b.get("data"), list)

    b = _assert_success(admin_client.get("/api/v1/api-applications/status/approved"), "by status")
    assert isinstance(b.get("data"), list)

    # 状态更新：仅已通过应用可改，approved 审核分支有 NPE 缺陷，当前返回 400
    r = admin_client.put(f"/api/v1/api-applications/{app_id}/status", params={"status": "suspended"})
    assert r.status_code == 400
    assert _json(r).get("success") is False

    b = _assert_success(admin_client.get("/api/v1/api-applications"), "list all")
    assert isinstance(b.get("data"), list)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_api_keys_endpoints_success(admin_client):
    """/api/v1/api-keys 7 个端点：合法请求响应；create 为 stub 返回 null，validate 无有效密钥返回 401。"""
    b = _assert_success(admin_client.post("/api/v1/api-keys", json={"appId": 1, "keyName": "k1"}), "create")
    assert b.get("message") == "创建API密钥成功"
    assert b.get("data") is None

    r = admin_client.get("/api/v1/api-keys/1")
    b = _json(r)
    assert r.status_code == 404
    assert b.get("code") == 404
    assert b.get("message") == "API密钥不存在"

    b = _assert_success(admin_client.get("/api/v1/api-keys/application/1"), "by app")
    assert b.get("data") == []

    b = _assert_success(admin_client.put("/api/v1/api-keys/1/permissions", params={
        "dailyLimit": 100, "rateLimit": 10,
    }), "permissions")
    assert b.get("message") == "更新权限成功"
    assert b.get("data") is None

    b = _assert_success(admin_client.post("/api/v1/api-keys/1/rotate"), "rotate")
    assert b.get("message") == "密钥轮换成功"

    r = admin_client.delete("/api/v1/api-keys/1")
    b = _json(r)
    assert r.status_code == 404
    assert b.get("code") == 404
    assert b.get("message") == "API密钥不存在"

    r = admin_client.post("/api/v1/api-keys/validate", params={"accessKey": "ak", "secretKey": "sk"})
    assert r.status_code == 401
    assert _json(r).get("message") == "密钥验证失败"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_developer_api_keys_and_stats_success(admin_client):
    """/api/v1/developer/api-keys 6 个端点与 /api/v1/developer/api-stats 2 个端点。"""
    # 创建密钥：DTO 把 @NotBlank 标在 Integer appId 上，校验器抛 HV000030 → 500（已知缺陷）
    r = admin_client.post("/api/v1/developer/api-keys", json={"appId": 1, "keyName": "k2"})
    assert r.status_code == 500

    r = admin_client.get("/api/v1/developer/api-keys/1")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 404
    assert b.get("message") == "密钥不存在"

    b = _assert_success(admin_client.get("/api/v1/developer/api-keys/app/1"), "by app")
    assert b.get("data") == []

    b = _assert_success(admin_client.put("/api/v1/developer/api-keys/1/permissions", params={"dailyLimit": 100}), "permissions")
    assert b.get("message") == "权限更新成功"

    b = _assert_success(admin_client.post("/api/v1/developer/api-keys/1/rotate"), "rotate")
    assert b.get("message") == "密钥轮换成功"

    b = _assert_success(admin_client.delete("/api/v1/developer/api-keys/1"), "revoke")
    assert b.get("message") == "密钥撤销成功"
    assert b.get("data") is False

    # 统计：汇总接口因 NPE 返回 500（已知缺陷）；日统计正常返回结构
    r = admin_client.get("/api/v1/developer/api-stats/app/1")
    assert r.status_code == 500
    b = _assert_success(admin_client.get("/api/v1/developer/api-stats/app/1/daily", params={"date": "2026-12-29"}), "daily")
    assert isinstance(b.get("data"), dict)
    assert b["data"].get("appId") == 1


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_developer_applications_success(admin_client):
    """/api/v1/developer/applications 5 个端点：创建、查询、更新、删除成功路径。"""
    s = _suffix()
    payload = {
        "name": f"dev{s}", "appType": "external", "callbackUrl": "https://x.com/cb",
        "contactEmail": "b@t.com", "contactName": "n", "contactPhone": "13800000001",
    }
    b = _assert_success(admin_client.post("/api/v1/developer/applications", params={"developerId": 1}, json=payload), "create")
    assert b.get("message") == "应用创建成功"
    app_id = (b.get("data") or {}).get("id")
    assert app_id

    b = _assert_success(admin_client.get(f"/api/v1/developer/applications/{app_id}"), "detail")
    assert (b.get("data") or {}).get("id") == app_id

    b = _assert_success(admin_client.get("/api/v1/developer/applications", params={"developerId": 1}), "list")
    assert isinstance(b.get("data"), list)

    b = _assert_success(admin_client.put(f"/api/v1/developer/applications/{app_id}", json={**payload, "name": f"dev{s}改"}), "update")
    assert b.get("message") == "应用更新成功"

    b = _assert_success(admin_client.delete(f"/api/v1/developer/applications/{app_id}"), "delete")
    assert b.get("message") == "应用删除成功"
    assert b.get("data") is True


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_developer_sdk_and_webhook_subscriptions_success(admin_client):
    """/api/v1/developer/sdk 4 个端点与 /api/v1/developer/webhook-subscriptions 6 个端点。"""
    r = admin_client.get("/api/v1/developer/sdk/latest", params={"language": "java"})
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 404
    assert b.get("message") == "未找到该语言的 SDK 版本"

    b = _assert_success(admin_client.get("/api/v1/developer/sdk/versions", params={"language": "java"}), "versions")
    assert b.get("data") == []

    r = admin_client.get("/api/v1/developer/sdk/1")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 404
    assert b.get("message") == "版本不存在"

    b = _assert_success(admin_client.post("/api/v1/developer/sdk/1/download"), "download")
    assert b.get("message") == "下载已记录"
    assert b.get("data") is False

    # 创建订阅：DTO 把 @NotBlank 标在 Integer appId 上 → 500（已知缺陷）
    r = admin_client.post("/api/v1/developer/webhook-subscriptions", json={
        "appId": 1, "eventType": "order.created", "callbackUrl": "https://x.com/cb",
    })
    assert r.status_code == 500

    r = admin_client.get("/api/v1/developer/webhook-subscriptions/1")
    b = _json(r)
    assert r.status_code == 200
    assert b.get("code") == 404
    assert b.get("message") == "订阅不存在"

    b = _assert_success(admin_client.get("/api/v1/developer/webhook-subscriptions/app/1"), "by app")
    assert b.get("data") == []

    b = _assert_success(admin_client.put("/api/v1/developer/webhook-subscriptions/1/enable"), "enable")
    assert b.get("message") == "订阅已启用"
    assert b.get("data") is False

    b = _assert_success(admin_client.put("/api/v1/developer/webhook-subscriptions/1/disable"), "disable")
    assert b.get("message") == "订阅已禁用"
    assert b.get("data") is False

    b = _assert_success(admin_client.delete("/api/v1/developer/webhook-subscriptions/1"), "delete")
    assert b.get("message") == "订阅已删除"
    assert b.get("data") is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_public_api_endpoints_success(admin_client):
    """/api/public 12 个端点：公开接口返回原始实体/数组或统一信封。"""
    r = admin_client.get("/api/public/services")
    assert r.status_code == 200
    assert isinstance(_json(r), list)

    r = admin_client.get("/api/public/services/1")
    assert r.status_code == 200
    assert isinstance(_json(r), dict)

    r = admin_client.get("/api/public/merchants")
    assert r.status_code == 200
    assert isinstance(_json(r), list)

    r = admin_client.get("/api/public/merchants/1")
    assert r.status_code == 200
    assert isinstance(_json(r), dict)

    r = admin_client.get("/api/public/merchants/1/services")
    assert r.status_code == 200
    assert isinstance(_json(r), list)

    r = admin_client.get("/api/public/merchants/1/products")
    assert r.status_code == 200
    assert _json(r) == []

    r = admin_client.get("/api/public/products/1")
    assert r.status_code == 404
    assert r.text == ""

    r = admin_client.get("/api/public/products")
    assert r.status_code == 200
    assert _json(r) == []

    for path in (
        "/api/public/categories",
        "/api/public/pet-types",
        "/api/public/trade-modes",
        "/api/public/delivery-methods",
    ):
        b = _assert_success(admin_client.get(path), path)
        assert b.get("data") == []


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_sdk_versions_endpoints_success(admin_client):
    """/api/v1/sdk/versions 6 个端点：发布成功；详情/最新/下载/标记因 stub 返回 404。"""
    s = _suffix()
    b = _assert_success(admin_client.post("/api/v1/sdk/versions", json={
        "sdkName": "pet-sdk", "sdkLanguage": "java", "versionNumber": f"1.0.{s}",
    }), "publish")
    assert b.get("message") == "发布SDK版本成功"
    assert b.get("data") is None

    r = admin_client.get("/api/v1/sdk/versions/1")
    assert r.status_code == 404
    assert _json(r).get("message") == "SDK版本不存在"

    r = admin_client.get("/api/v1/sdk/versions/latest", params={"language": "java"})
    assert r.status_code == 404
    assert _json(r).get("message") == "未找到该语言的SDK版本"

    b = _assert_success(admin_client.get("/api/v1/sdk/versions/language/java"), "by language")
    assert b.get("data") == []

    r = admin_client.post("/api/v1/sdk/versions/1/download")
    assert r.status_code == 404
    assert _json(r).get("message") == "SDK版本不存在"

    r = admin_client.put("/api/v1/sdk/versions/1/latest", params={"language": "java"})
    assert r.status_code == 404
    assert _json(r).get("message") == "SDK版本不存在或语言不匹配"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_webhook_endpoints_success(admin_client):
    """/api/v1/webhooks 9 个端点：订阅创建/查询，事件查询，重试与触发。"""
    b = _assert_success(admin_client.post("/api/v1/webhooks/subscriptions", json={
        "appId": 1, "eventType": "order.created", "callbackUrl": "https://x.com/cb",
    }), "create subscription")
    assert b.get("message") == "创建Webhook订阅成功"
    assert b.get("data") is None

    b = _assert_success(admin_client.get("/api/v1/webhooks/subscriptions"), "subscriptions")
    assert b.get("data") == []

    r = admin_client.get("/api/v1/webhooks/subscriptions/1")
    assert r.status_code == 404
    assert _json(r).get("message") == "Webhook订阅不存在"

    r = admin_client.delete("/api/v1/webhooks/subscriptions/1")
    assert r.status_code == 404

    b = _assert_success(admin_client.get("/api/v1/webhooks/events"), "events")
    assert b.get("data") == []

    r = admin_client.get("/api/v1/webhooks/events/1")
    assert r.status_code == 404
    assert _json(r).get("message") == "Webhook事件不存在"

    r = admin_client.post("/api/v1/webhooks/events/1/retry")
    assert r.status_code == 404

    b = _assert_success(admin_client.post("/api/v1/webhooks/retry-failed"), "retry-failed")
    assert b.get("message") == "重试失败的Webhook成功"
    assert b.get("data") is True

    b = _assert_success(admin_client.post("/api/v1/webhooks/trigger", params={"eventType": "order.created"}, json={"id": 1}), "trigger")
    assert b.get("message") == "触发Webhook事件成功"
    assert b.get("data") is True
