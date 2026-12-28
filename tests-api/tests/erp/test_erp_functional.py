"""ERP 模块功能测试（跨接口业务行为）。

说明：
- 19 个 ERP 控制器（CommissionSettlement、DepositManagement、Finance、FinancialStatement、Inventory、PlatformRevenue、
  ProductAudit、ProductCategory、ProductPriceMonitor、ProductQuality、Purchase、RefundManagement、Sales、
  ShopAudit、ShopClosure、ShopLevel、ShopQualification、ShopViolation、Warehouse）的 Service 多为 stub。
- 功能测试只断言可观测行为：成功信封（多为 `message=null`、`data=null`）、角色 403/管理员限制、缺参 500 的参数名。
- 已知缺陷（按真实行为断言并在用例文档记录）：
  1. 多数成功信封 `message=null`。
  2. 多个接口缺少必填查询参数返回 HTTP 500（消息含 `Required request parameter ...`），期望 400。
  3. `DELETE /api/admin/erp/refund-management/1` 返回消息 `删除失败` 但 HTTP 200、`code=200`、`success=true`。
  4. `PUT /api/admin/erp/refund-management/update` 成功消息为 `success`（与其他 ERP 接口 `message=null` 不一致）。
"""
from __future__ import annotations

import pytest

from config.settings import ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS, USER_CREDENTIALS

MODULE = "erp"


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
        "phone": MERCHANT_CREDENTIALS["username"], "password": MERCHANT_CREDENTIALS["password"],
    }))
    yield other
    other.set_token(None)
    other.close()


@pytest.fixture(scope="module")
def user_client(http_client):
    other = http_client.__class__()
    other.set_token(_login(other, "/api/auth/login", {
        "phone": USER_CREDENTIALS["username"], "password": USER_CREDENTIALS["password"],
    }))
    yield other
    other.set_token(None)
    other.close()


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_admin_list_endpoints_require_admin_role(admin_client, merchant_client, user_client):
    """14 个平台 ERP 列表接口：管理员 200 且 message/data 为 null；商家与用户 403。"""
    paths = [
        "/api/admin/erp/commission-settlement/list",
        "/api/admin/erp/deposit-management/list",
        "/api/admin/erp/financial-statement/list",
        "/api/admin/erp/platform-revenue/list",
        "/api/admin/erp/product-audit/list",
        "/api/admin/erp/product-category/list",
        "/api/admin/erp/product-price-monitor/list",
        "/api/admin/erp/product-quality/list",
        "/api/admin/erp/refund-management/list",
        "/api/admin/erp/shop-audit/list",
        "/api/admin/erp/shop-closure/list",
        "/api/admin/erp/shop-level/list",
        "/api/admin/erp/shop-qualification/list",
        "/api/admin/erp/shop-violation/list",
    ]
    for path in paths:
        resp = admin_client.get(path)
        assert resp.status_code == 200, path
        body = _envelope(resp)
        assert body["message"] is None, path
        assert body["data"] is None, path
        assert body["success"] is True, path

        for client in (merchant_client, user_client):
            denied = client.get(path)
            assert denied.status_code == 403, f"{path} 非管理员应 403"
            denied_body = _envelope(denied, 403)
            assert denied_body["message"] == "权限不足，无法访问该资源"
            assert denied_body["success"] is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_admin_detail_and_stub_writes(admin_client):
    """平台 ERP 详情与受限写操作：stub 服务返回 200 成功信封，message/data 为 null。"""
    for path in (
        "/api/admin/erp/shop-audit/1",
        "/api/admin/erp/shop-level/1",
        "/api/admin/erp/shop-qualification/1",
        "/api/admin/erp/shop-violation/1",
        "/api/admin/erp/product-category/1",
        "/api/admin/erp/commission-settlement/1",
        "/api/admin/erp/refund-management/1",
        "/api/admin/erp/shop-closure/1",
    ):
        resp = admin_client.get(path)
        assert resp.status_code == 200, path
        body = _envelope(resp)
        assert body["message"] is None, path
        assert body["data"] is None, path

    for method, path, kwargs in (
        ("put", "/api/admin/erp/shop-level/update", {"json": {}}),
        ("delete", "/api/admin/erp/shop-level/1", {}),
        ("post", "/api/admin/erp/deposit-management/create", {"json": {}}),
        ("put", "/api/admin/erp/commission-settlement/1/approve", {"json": {}}),
        ("put", "/api/admin/erp/refund-management/1/confirm", {"json": {}}),
    ):
        resp = getattr(admin_client, method)(path, **kwargs)
        assert resp.status_code == 200, path
        body = _envelope(resp)
        assert body["message"] is None, path
        assert body["data"] is None, path
        assert body["success"] is True, path


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_admin_write_validation_returns_500_with_param_names(admin_client):
    """平台 ERP 写接口缺必填查询参数/请求体时返回 HTTP 500（已知缺陷，期望 400）。"""
    cases = [
        ("put", "/api/admin/erp/commission-settlement/1/reject", "reason"),
        ("put", "/api/admin/erp/deposit-management/1/audit-refund", "approved"),
        ("put", "/api/admin/erp/deposit-management/1/deduct", "amount"),
        ("post", "/api/admin/erp/financial-statement/1/generate", "startDate"),
        ("put", "/api/admin/erp/product-category/1/sort", "sort"),
        ("put", "/api/admin/erp/product-audit/1/reject", "reason"),
        ("put", "/api/admin/erp/shop-audit/1/reject", "reason"),
        ("put", "/api/admin/erp/shop-level/1/adjust", "adjustType"),
        ("put", "/api/admin/erp/shop-violation/1/appeal", "approved"),
    ]
    for method, path, missing in cases:
        resp = getattr(admin_client, method)(path)
        assert resp.status_code == 500, f"{path} 缺参当前应返回 500"
        body = _envelope(resp, 500)
        assert "Required request parameter" in body["message"]
        assert missing in body["message"]

    batch = admin_client.post("/api/admin/erp/product-audit/batch-audit", json={})
    assert batch.status_code == 500
    assert "JSON parse error" in _envelope(batch, 500)["message"]

    upload = admin_client.post("/api/admin/erp/shop-qualification/upload", json={})
    assert upload.status_code == 500
    assert "multipart" in _envelope(upload, 500)["message"]


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_read_endpoints_require_merchant_id(merchant_client, admin_client, user_client):
    """商家 ERP 读接口：带 merchantId=1 返回 200 空数据；缺 merchantId 返回 500；管理员/用户 403。"""
    paths = [
        "/api/merchant/erp/finance/reconciliation/list?merchantId=1",
        "/api/merchant/erp/finance/cost/list?merchantId=1",
        "/api/merchant/erp/finance/cost/analyze?merchantId=1",
        "/api/merchant/erp/finance/profit/data?merchantId=1",
        "/api/merchant/erp/finance/profit/margin?merchantId=1",
        "/api/merchant/erp/finance/report/list?merchantId=1",
        "/api/merchant/erp/inventory/page?merchantId=1",
        "/api/merchant/erp/purchase/supplier/page?merchantId=1",
        "/api/merchant/erp/sales/statistics?merchantId=1",
        "/api/merchant/erp/warehouse/list?merchantId=1",
        "/api/merchant/erp/warehouse/1?merchantId=1",
        "/api/merchant/erp/warehouse/location/1?merchantId=1",
        "/api/merchant/erp/warehouse/staff/1?merchantId=1",
    ]
    for path in paths:
        resp = merchant_client.get(path)
        assert resp.status_code == 200, path
        body = _envelope(resp)
        assert body["message"] is None, path
        assert body["data"] is None, path
        assert body["success"] is True, path

    base = "/api/merchant/erp/inventory/page"
    missing = merchant_client.get(base)
    assert missing.status_code == 500
    missing_body = _envelope(missing, 500)
    assert "Required request parameter 'merchantId'" in missing_body["message"]

    for client in (admin_client, user_client):
        denied = client.get(paths[0])
        assert denied.status_code == 403, "非商家 token 应 403"
        assert _envelope(denied, 403)["success"] is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_merchant_write_stubs_and_location_validation(merchant_client):
    """商家 ERP 写接口：带 merchantId=1 的 stub 写操作返回 200 空数据；仓库子资源缺 warehouseId 返回 500。"""
    cases = [
        ("post", "/api/merchant/erp/finance/reconciliation/create"),
        ("post", "/api/merchant/erp/finance/cost/record"),
        ("post", "/api/merchant/erp/purchase/supplier/create"),
        ("post", "/api/merchant/erp/warehouse/create"),
        ("put", "/api/merchant/erp/warehouse/update"),
        ("delete", "/api/merchant/erp/warehouse/1"),
        ("post", "/api/merchant/erp/warehouse/location/create"),
        ("put", "/api/merchant/erp/warehouse/location/update"),
        ("post", "/api/merchant/erp/warehouse/staff/create"),
        ("put", "/api/merchant/erp/warehouse/staff/update"),
        ("post", "/api/merchant/erp/warehouse/cold-chain/record"),
    ]
    for method, path in cases:
        kwargs = {"json": {}} if method in ("post", "put") else {}
        resp = getattr(merchant_client, method)(path, params={"merchantId": 1}, **kwargs)
        assert resp.status_code == 200, path
        body = _envelope(resp)
        assert body["message"] is None, path
        assert body["data"] is None, path
        assert body["success"] is True, path

    for path in (
        "/api/merchant/erp/warehouse/location/list?merchantId=1",
        "/api/merchant/erp/warehouse/staff/list?merchantId=1",
        "/api/merchant/erp/warehouse/cold-chain/records?merchantId=1",
        "/api/merchant/erp/warehouse/cold-chain/alerts?merchantId=1",
    ):
        resp = merchant_client.get(path)
        assert resp.status_code == 500, path
        body = _envelope(resp, 500)
        assert "Required request parameter 'warehouseId'" in body["message"]

    report = merchant_client.post("/api/merchant/erp/finance/report/generate", params={"merchantId": 1}, json={})
    assert report.status_code == 500
    assert "Required request parameter 'type'" in _envelope(report, 500)["message"]


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_refund_management_message_inconsistency(admin_client):
    """退款管理：更新成功消息为 success，删除失败消息却为成功信封（已知缺陷），审批缺参 500。"""
    updated = admin_client.put("/api/admin/erp/refund-management/update", json={})
    assert updated.status_code == 200
    updated_body = _envelope(updated)
    assert updated_body["message"] == "success"
    assert updated_body["data"] is None
    assert updated_body["success"] is True

    deleted = admin_client.delete("/api/admin/erp/refund-management/1")
    assert deleted.status_code == 200
    deleted_body = _envelope(deleted)
    assert deleted_body["message"] == "删除失败"
    assert deleted_body["success"] is True
    assert deleted_body["data"] is None

    for method, path, missing in (
        ("put", "/api/admin/erp/refund-management/1/approve", "opinion"),
        ("put", "/api/admin/erp/refund-management/1/reject", "reason"),
    ):
        resp = getattr(admin_client, method)(path)
        assert resp.status_code == 500
        body = _envelope(resp, 500)
        assert "Required request parameter" in body["message"]
        assert missing in body["message"]
