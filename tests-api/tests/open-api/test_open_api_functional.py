"""open-api 模块功能测试（跨接口业务行为）。

说明：
- 覆盖公共 API、API 应用管理、API 密钥校验、Webhook 事件、SDK 版本、开发者统计等端点的真实行为。
- 已知缺陷（按真实行为断言/记录，未修复）：
  1. 审核通过会调用 ApiGatewayServiceImpl.createApiKey() 返回 null，导致 /api/v1/admin/api-applications/{id}/audit 与 /api/v1/api-applications/{id}/audit 在 approved 时 500（NPE）。
  2. SdkVersionController getById/getLatest 成功时 message 固定为“语言参数不能为空”；ApiKey/DeveloperApiKey 多个接口在服务返回 null/空时仍返回 200 空数据。
  3. PublicApiController /services 等返回裸 List（非 ApiResponse 信封），与 /categories 等返回 ApiResponse 的风格不一致。
  4. WebhookController 事件详情成功路径使用 error(404,"Webhook事件不存在",event) 构造体但 HTTP 200（消息与语义不一致，且仅当事件存在时走到）。
"""
from __future__ import annotations

import time

import pytest

from config.settings import ADMIN_CREDENTIALS, USER_CREDENTIALS

MODULE = "open-api"


def _json(resp):
    assert "application/json" in (resp.headers.get("content-type") or ""), f"非 JSON 响应: {resp.status_code}"
    return resp.json()


def _envelope(resp, expected_code=200):
    body = _json(resp)
    assert isinstance(body, dict)
    assert body.get("code") == expected_code
    assert "message" in body
    assert "data" in body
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
def user_client(http_client):
    other = http_client.__class__()
    other.set_token(_login(other, "/api/auth/login", {
        "username": USER_CREDENTIALS["username"], "password": USER_CREDENTIALS["password"],
    }))
    yield other
    other.set_token(None)
    other.close()


def _app_payload(name):
    return {
        "name": name,
        "appType": "internal",
        "contactName": "tester",
        "contactEmail": "tester@example.com",
    }


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_public_endpoints_return_expected_shapes(admin_client):
    """公共端点无需登录：categories 返回 ApiResponse 列表，services 返回裸 List。"""
    client = admin_client.__class__()
    try:
        resp = client.get("/api/public/categories")
        assert resp.status_code == 200
        body = _envelope(resp)
        assert isinstance(body["data"], list)

        services = client.get("/api/public/services")
        assert services.status_code == 200
        data = _json(services)
        assert isinstance(data, list)

        pet_types = _envelope(client.get("/api/public/pet-types"))
        assert isinstance(pet_types["data"], list)
    finally:
        client.close()


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_admin_application_list_and_pending_return_envelope(admin_client):
    """管理员应用列表与待审核列表返回 ApiResponse 列表。"""
    apps = _envelope(admin_client.get("/api/v1/admin/api-applications"))
    assert isinstance(apps["data"], list)

    pending = _envelope(admin_client.get("/api/v1/admin/api-applications/pending"))
    assert isinstance(pending["data"], list)

    by_status = _envelope(admin_client.get("/api/v1/api-applications/status/pending"))
    assert isinstance(by_status["data"], list)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_create_application_then_get_and_duplicate_rejected(user_client):
    """创建应用后可查询；重复名称返回 400 业务错误。"""
    name = f"func-oa-{int(time.time()*1000)}"
    create = user_client.post("/api/v1/api-applications", params={"userId": 1}, json=_app_payload(name))
    assert create.status_code == 200
    body = _envelope(create)
    assert body["message"] == "API应用申请创建成功"
    app_id = body["data"]["id"]
    assert body["data"]["name"] == name
    assert body["data"]["status"] == "pending"

    detail = user_client.get(f"/api/v1/api-applications/{app_id}")
    assert detail.status_code == 200
    assert _envelope(detail)["data"]["id"] == app_id

    dup = user_client.post("/api/v1/api-applications", params={"userId": 1}, json=_app_payload(name))
    assert dup.status_code == 400
    dup_body = _json(dup)
    assert dup_body.get("code") == 400
    assert "应用名称已存在" in (dup_body.get("message") or "")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_api_key_validate_and_admin_permission_check(admin_client):
    """无效密钥校验返回 401；权限检查返回 false 布尔结果。"""
    bad = admin_client.post("/api/v1/api-keys/validate", params={"accessKey": "bad", "secretKey": "bad"})
    assert bad.status_code == 401
    bad_body = _json(bad)
    assert bad_body.get("code") == 401
    assert bad_body.get("message") == "密钥验证失败"

    perm = _envelope(admin_client.get("/api/v1/admin/api-permissions/check", params={"appId": 999999, "apiPath": "/not-exist"}))
    assert perm["data"] is False

    app_perms = _envelope(admin_client.get("/api/v1/admin/api-permissions/app/999999"))
    assert isinstance(app_perms["data"], list)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_webhook_and_sdk_admin_queries_return_lists(admin_client):
    """Webhook 事件与 SDK 版本查询返回列表；缺失 SDK latest 返回 404 信封。"""
    events = _envelope(admin_client.get("/api/v1/admin/webhook-events"))
    assert isinstance(events["data"], list)

    failed = _envelope(admin_client.get("/api/v1/admin/webhook-events/failed"))
    assert isinstance(failed["data"], list)

    versions = _envelope(admin_client.get("/api/v1/admin/sdk-versions/language/java"))
    assert isinstance(versions["data"], list)

    latest = admin_client.get("/api/v1/admin/sdk-versions/latest", params={"language": "java"})
    assert latest.status_code == 200
    latest_body = _json(latest)
    # 当前无 java SDK 数据时返回 404 业务码（HTTP 200）
    assert latest_body.get("code") in (200, 404)
    if latest_body.get("code") == 404:
        assert "SDK 版本" in (latest_body.get("message") or "")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_developer_stats_daily_returns_stub_structure(admin_client):
    """开发者日统计在无数据时返回固定 0 值结构。"""
    resp = admin_client.get("/api/v1/developer/api-stats/app/1/daily", params={"date": "2026-01-01"})
    assert resp.status_code == 200
    body = _envelope(resp)
    data = body["data"]
    assert data["appId"] == 1
    assert data["totalCalls"] == 0
    assert data["successCalls"] == 0
    assert data["failedCalls"] == 0
    assert data["successRate"] == 0.0
