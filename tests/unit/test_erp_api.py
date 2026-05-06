"""
ERP 系统 API 单元测试

测试 ERP 系统的所有 API 接口，包括：
- 销售管理接口
- 库存管理接口
- 采购管理接口
- 仓库管理接口
- 财务管理接口
- 店铺管理接口
- 商品管理接口

重点测试：
- 正常场景和异常场景
- 边界条件测试
- 权限验证（未认证、越权访问）
- 数据验证和状态转换
"""

from datetime import datetime, timedelta
from decimal import Decimal

import allure
import pytest

from tests.unit import BaseAPITest


@allure.feature("ERP 系统 API")
@pytest.mark.erp
@pytest.mark.unit_api
class TestErpSalesAPI(BaseAPITest):
    """销售管理接口测试"""

    @allure.story("销售管理")
    @allure.title("获取销售订单列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_sales_orders_success(self, unit_http_client, test_admin):
        """测试获取销售订单列表成功"""
        response = unit_http_client.get(
            "/api/erp/sales/orders", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("销售管理")
    @allure.title("未认证访问销售订单列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_sales_orders_unauthorized(self, unit_http_client):
        """测试未认证访问销售订单列表"""
        response = unit_http_client.get("/api/erp/sales/orders")

        self.assert_response_error(response, 401)

    @allure.story("销售管理")
    @allure.title("非管理员访问销售订单列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_sales_orders_forbidden(self, unit_http_client, test_user):
        """测试非管理员访问销售订单列表"""
        response = unit_http_client.get(
            "/api/erp/sales/orders", headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 403)

    @allure.story("销售管理")
    @allure.title("获取销售订单详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_sales_order_detail_success(self, unit_http_client, test_admin):
        """测试获取销售订单详情成功"""
        response = unit_http_client.get(
            "/api/erp/sales/orders/1", headers=self.get_auth_headers(test_admin["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "order_no", "status"])
        else:
            self.assert_response_error(response, 404)

    @allure.story("销售管理")
    @allure.title("获取不存在的销售订单详情")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_sales_order_detail_not_found(self, unit_http_client, test_admin):
        """测试获取不存在的销售订单详情"""
        response = unit_http_client.get(
            "/api/erp/sales/orders/99999", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_error(response, 404)

    @allure.story("销售管理")
    @allure.title("审核销售订单成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.audit
    def test_audit_sales_order_success(self, unit_http_client, test_admin):
        """测试审核销售订单成功"""
        audit_data = {"status": "approved", "reason": "审核通过"}

        response = unit_http_client.put(
            "/api/erp/sales/orders/1/audit",
            json_data=audit_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("销售管理")
    @allure.title("审核销售订单无效状态")
    @allure.severity(allure.severity_level.NORMAL)
    def test_audit_sales_order_invalid_status(self, unit_http_client, test_admin):
        """测试审核销售订单无效状态"""
        audit_data = {"status": "invalid_status", "reason": "测试"}

        response = unit_http_client.put(
            "/api/erp/sales/orders/1/audit",
            json_data=audit_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_error(response, 400)

    @allure.story("销售管理")
    @allure.title("取消销售订单成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_cancel_sales_order_success(self, unit_http_client, test_admin):
        """测试取消销售订单成功"""
        cancel_data = {"reason": "客户取消订单"}

        response = unit_http_client.put(
            "/api/erp/sales/orders/1/cancel",
            json_data=cancel_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("销售管理")
    @allure.title("获取销售统计成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_sales_statistics_success(self, unit_http_client, test_admin):
        """测试获取销售统计成功"""
        response = unit_http_client.get(
            "/api/erp/sales/statistics", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["total_sales", "order_count"])

    @allure.story("销售管理")
    @allure.title("获取销售统计带日期范围")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_sales_statistics_with_date_range(self, unit_http_client, test_admin):
        """测试获取销售统计带日期范围"""
        start_date = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
        end_date = datetime.now().strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/erp/sales/statistics",
            params={"start_date": start_date, "end_date": end_date},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("销售管理")
    @allure.title("商家 Token 访问销售管理接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_merchant_token_access_sales_api(self, unit_http_client, test_merchant):
        """测试商家 Token 访问销售管理接口"""
        response = unit_http_client.get(
            "/api/erp/sales/orders", headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 403)


@allure.feature("ERP 系统 API")
@pytest.mark.erp
@pytest.mark.unit_api
class TestErpInventoryAPI(BaseAPITest):
    """库存管理接口测试"""

    @allure.story("库存管理")
    @allure.title("获取库存列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_inventory_list_success(self, unit_http_client, test_admin):
        """测试获取库存列表成功"""
        response = unit_http_client.get("/api/erp/inventory", headers=self.get_auth_headers(test_admin["token"]))

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("库存管理")
    @allure.title("未认证访问库存列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_inventory_unauthorized(self, unit_http_client):
        """测试未认证访问库存列表"""
        response = unit_http_client.get("/api/erp/inventory")

        self.assert_response_error(response, 401)

    @allure.story("库存管理")
    @allure.title("获取库存详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_inventory_detail_success(self, unit_http_client, test_admin):
        """测试获取库存详情成功"""
        response = unit_http_client.get(
            "/api/erp/inventory/1", headers=self.get_auth_headers(test_admin["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "product_name", "quantity"])
        else:
            self.assert_response_error(response, 404)

    @allure.story("库存管理")
    @allure.title("调整库存成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_adjust_inventory_success(self, unit_http_client, test_admin):
        """测试调整库存成功"""
        adjust_data = {"quantity": 100, "reason": "库存调整", "operation_type": "increase"}

        response = unit_http_client.put(
            "/api/erp/inventory/1/adjust",
            json_data=adjust_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("库存管理")
    @allure.title("调整库存负数验证")
    @allure.severity(allure.severity_level.NORMAL)
    def test_adjust_inventory_negative_quantity(self, unit_http_client, test_admin):
        """测试调整库存负数验证"""
        adjust_data = {"quantity": -100, "reason": "测试", "operation_type": "decrease"}

        response = unit_http_client.put(
            "/api/erp/inventory/1/adjust",
            json_data=adjust_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_error(response, 400)

    @allure.story("库存管理")
    @allure.title("获取库存预警成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_inventory_warning_success(self, unit_http_client, test_admin):
        """测试获取库存预警成功"""
        response = unit_http_client.get(
            "/api/erp/inventory/warning", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["warning_list", "total"])

    @allure.story("库存管理")
    @allure.title("库存盘点成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_inventory_check_success(self, unit_http_client, test_admin):
        """测试库存盘点成功"""
        check_data = {
            "warehouse_id": 1,
            "items": [{"product_id": 1, "actual_quantity": 100, "reason": "定期盘点"}],
        }

        response = unit_http_client.post(
            "/api/erp/inventory/check",
            json_data=check_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 400)

    @allure.story("库存管理")
    @allure.title("库存盘点空物品列表")
    @allure.severity(allure.severity_level.NORMAL)
    def test_inventory_check_empty_items(self, unit_http_client, test_admin):
        """测试库存盘点空物品列表"""
        check_data = {"warehouse_id": 1, "items": []}

        response = unit_http_client.post(
            "/api/erp/inventory/check",
            json_data=check_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_error(response, 400)

    @allure.story("库存管理")
    @allure.title("获取库存列表带筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_inventory_with_filter(self, unit_http_client, test_admin):
        """测试获取库存列表带筛选"""
        response = unit_http_client.get(
            "/api/erp/inventory",
            params={"keyword": "测试", "warehouse_id": 1, "low_stock": True},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("库存管理")
    @allure.title("非管理员访问库存管理接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_non_admin_access_inventory_api(self, unit_http_client, test_user):
        """测试非管理员访问库存管理接口"""
        response = unit_http_client.get(
            "/api/erp/inventory", headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 403)


@allure.feature("ERP 系统 API")
@pytest.mark.erp
@pytest.mark.unit_api
class TestErpPurchaseAPI(BaseAPITest):
    """采购管理接口测试"""

    @allure.story("采购管理")
    @allure.title("获取采购订单列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_purchase_orders_success(self, unit_http_client, test_admin):
        """测试获取采购订单列表成功"""
        response = unit_http_client.get(
            "/api/erp/purchase/orders", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("采购管理")
    @allure.title("未认证访问采购订单列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_purchase_orders_unauthorized(self, unit_http_client):
        """测试未认证访问采购订单列表"""
        response = unit_http_client.get("/api/erp/purchase/orders")

        self.assert_response_error(response, 401)

    @allure.story("采购管理")
    @allure.title("创建采购订单成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_create_purchase_order_success(self, unit_http_client, test_admin):
        """测试创建采购订单成功"""
        order_data = {
            "supplier_id": 1,
            "items": [{"product_id": 1, "quantity": 100, "price": Decimal("10.00")}],
            "expected_delivery_date": (datetime.now() + timedelta(days=7)).strftime("%Y-%m-%d"),
        }

        response = unit_http_client.post(
            "/api/erp/purchase/orders",
            json_data=order_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "order_no", "status"])
        else:
            self.assert_response_error(response, 400)

    @allure.story("采购管理")
    @allure.title("创建采购订单缺少必填字段")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_purchase_order_missing_fields(self, unit_http_client, test_admin):
        """测试创建采购订单缺少必填字段"""
        order_data = {"supplier_id": 1}

        response = unit_http_client.post(
            "/api/erp/purchase/orders",
            json_data=order_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_error(response, 400)

    @allure.story("采购管理")
    @allure.title("获取采购订单详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_purchase_order_detail_success(self, unit_http_client, test_admin):
        """测试获取采购订单详情成功"""
        response = unit_http_client.get(
            "/api/erp/purchase/orders/1", headers=self.get_auth_headers(test_admin["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "order_no", "supplier_id"])
        else:
            self.assert_response_error(response, 404)

    @allure.story("采购管理")
    @allure.title("审核采购订单成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.audit
    def test_audit_purchase_order_success(self, unit_http_client, test_admin):
        """测试审核采购订单成功"""
        audit_data = {"status": "approved", "reason": "审核通过"}

        response = unit_http_client.put(
            "/api/erp/purchase/orders/1/audit",
            json_data=audit_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("采购管理")
    @allure.title("审核采购订单拒绝成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.audit
    def test_audit_purchase_order_reject_success(self, unit_http_client, test_admin):
        """测试审核采购订单拒绝成功"""
        audit_data = {"status": "rejected", "reason": "价格不合理"}

        response = unit_http_client.put(
            "/api/erp/purchase/orders/1/audit",
            json_data=audit_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("采购管理")
    @allure.title("获取供应商列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_suppliers_success(self, unit_http_client, test_admin):
        """测试获取供应商列表成功"""
        response = unit_http_client.get(
            "/api/erp/purchase/suppliers", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_list_not_empty(response)

    @allure.story("采购管理")
    @allure.title("获取供应商列表带筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_suppliers_with_filter(self, unit_http_client, test_admin):
        """测试获取供应商列表带筛选"""
        response = unit_http_client.get(
            "/api/erp/purchase/suppliers",
            params={"keyword": "测试", "status": "active"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("采购管理")
    @allure.title("商家 Token 访问采购管理接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_merchant_token_access_purchase_api(self, unit_http_client, test_merchant):
        """测试商家 Token 访问采购管理接口"""
        response = unit_http_client.get(
            "/api/erp/purchase/orders", headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 403)


@allure.feature("ERP 系统 API")
@pytest.mark.erp
@pytest.mark.unit_api
class TestErpWarehouseAPI(BaseAPITest):
    """仓库管理接口测试"""

    @allure.story("仓库管理")
    @allure.title("获取仓库列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_warehouses_success(self, unit_http_client, test_admin):
        """测试获取仓库列表成功"""
        response = unit_http_client.get("/api/erp/warehouse", headers=self.get_auth_headers(test_admin["token"]))

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("仓库管理")
    @allure.title("未认证访问仓库列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_warehouses_unauthorized(self, unit_http_client):
        """测试未认证访问仓库列表"""
        response = unit_http_client.get("/api/erp/warehouse")

        self.assert_response_error(response, 401)

    @allure.story("仓库管理")
    @allure.title("获取仓库详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_warehouse_detail_success(self, unit_http_client, test_admin):
        """测试获取仓库详情成功"""
        response = unit_http_client.get(
            "/api/erp/warehouse/1", headers=self.get_auth_headers(test_admin["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "name", "address"])
        else:
            self.assert_response_error(response, 404)

    @allure.story("仓库管理")
    @allure.title("获取不存在的仓库详情")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_warehouse_detail_not_found(self, unit_http_client, test_admin):
        """测试获取不存在的仓库详情"""
        response = unit_http_client.get(
            "/api/erp/warehouse/99999", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_error(response, 404)

    @allure.story("仓库管理")
    @allure.title("获取仓库库存成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_warehouse_inventory_success(self, unit_http_client, test_admin):
        """测试获取仓库库存成功"""
        response = unit_http_client.get(
            "/api/erp/warehouse/1/inventory", headers=self.get_auth_headers(test_admin["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["warehouse_id", "items"])
        else:
            self.assert_response_error(response, 404)

    @allure.story("仓库管理")
    @allure.title("仓库调拨成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_warehouse_transfer_success(self, unit_http_client, test_admin):
        """测试仓库调拨成功"""
        transfer_data = {
            "from_warehouse_id": 1,
            "to_warehouse_id": 2,
            "items": [{"product_id": 1, "quantity": 50, "reason": "库存调拨"}],
        }

        response = unit_http_client.post(
            "/api/erp/warehouse/transfer",
            json_data=transfer_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 400)

    @allure.story("仓库管理")
    @allure.title("仓库调拨相同仓库验证")
    @allure.severity(allure.severity_level.NORMAL)
    def test_warehouse_transfer_same_warehouse(self, unit_http_client, test_admin):
        """测试仓库调拨相同仓库验证"""
        transfer_data = {
            "from_warehouse_id": 1,
            "to_warehouse_id": 1,
            "items": [{"product_id": 1, "quantity": 50}],
        }

        response = unit_http_client.post(
            "/api/erp/warehouse/transfer",
            json_data=transfer_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_error(response, 400)

    @allure.story("仓库管理")
    @allure.title("仓库调拨空物品列表")
    @allure.severity(allure.severity_level.NORMAL)
    def test_warehouse_transfer_empty_items(self, unit_http_client, test_admin):
        """测试仓库调拨空物品列表"""
        transfer_data = {"from_warehouse_id": 1, "to_warehouse_id": 2, "items": []}

        response = unit_http_client.post(
            "/api/erp/warehouse/transfer",
            json_data=transfer_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_error(response, 400)

    @allure.story("仓库管理")
    @allure.title("获取仓库列表带筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_warehouses_with_filter(self, unit_http_client, test_admin):
        """测试获取仓库列表带筛选"""
        response = unit_http_client.get(
            "/api/erp/warehouse",
            params={"keyword": "测试", "status": "active"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("仓库管理")
    @allure.title("非管理员访问仓库管理接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_non_admin_access_warehouse_api(self, unit_http_client, test_user):
        """测试非管理员访问仓库管理接口"""
        response = unit_http_client.get("/api/erp/warehouse", headers=self.get_auth_headers(test_user["token"]))

        self.assert_response_error(response, 403)


@allure.feature("ERP 系统 API")
@pytest.mark.erp
@pytest.mark.unit_api
class TestErpFinanceAPI(BaseAPITest):
    """财务管理接口测试"""

    @allure.story("财务管理")
    @allure.title("获取财务报表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_finance_statements_success(self, unit_http_client, test_admin):
        """测试获取财务报表成功"""
        response = unit_http_client.get(
            "/api/erp/finance/statements", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("财务管理")
    @allure.title("未认证访问财务报表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_finance_statements_unauthorized(self, unit_http_client):
        """测试未认证访问财务报表"""
        response = unit_http_client.get("/api/erp/finance/statements")

        self.assert_response_error(response, 401)

    @allure.story("财务管理")
    @allure.title("获取财务报表带日期范围")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_finance_statements_with_date_range(self, unit_http_client, test_admin):
        """测试获取财务报表带日期范围"""
        start_date = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
        end_date = datetime.now().strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/erp/finance/statements",
            params={"start_date": start_date, "end_date": end_date},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("财务管理")
    @allure.title("获取结算记录成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_finance_settlement_success(self, unit_http_client, test_admin):
        """测试获取结算记录成功"""
        response = unit_http_client.get(
            "/api/erp/finance/settlement", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["records", "total"])

    @allure.story("财务管理")
    @allure.title("获取结算记录带筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_finance_settlement_with_filter(self, unit_http_client, test_admin):
        """测试获取结算记录带筛选"""
        response = unit_http_client.get(
            "/api/erp/finance/settlement",
            params={"status": "completed", "merchant_id": 1},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("财务管理")
    @allure.title("获取营收数据成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_get_finance_revenue_success(self, unit_http_client, test_admin):
        """测试获取营收数据成功"""
        response = unit_http_client.get(
            "/api/erp/finance/revenue", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["total_revenue", "platform_revenue", "merchant_revenue"])

    @allure.story("财务管理")
    @allure.title("获取营收数据带统计维度")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_finance_revenue_with_dimension(self, unit_http_client, test_admin):
        """测试获取营收数据带统计维度"""
        response = unit_http_client.get(
            "/api/erp/finance/revenue",
            params={"dimension": "daily", "start_date": (datetime.now() - timedelta(days=7)).strftime("%Y-%m-%d")},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("财务管理")
    @allure.title("商家 Token 访问财务管理接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_merchant_token_access_finance_api(self, unit_http_client, test_merchant):
        """测试商家 Token 访问财务管理接口"""
        response = unit_http_client.get(
            "/api/erp/finance/statements", headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 403)

    @allure.story("财务管理")
    @allure.title("用户 Token 访问财务管理接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_user_token_access_finance_api(self, unit_http_client, test_user):
        """测试用户 Token 访问财务管理接口"""
        response = unit_http_client.get(
            "/api/erp/finance/revenue", headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 403)

    @allure.story("财务管理")
    @allure.title("获取财务报表无效日期范围")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_finance_statements_invalid_date_range(self, unit_http_client, test_admin):
        """测试获取财务报表无效日期范围"""
        start_date = "2025-12-31"
        end_date = "2024-01-01"

        response = unit_http_client.get(
            "/api/erp/finance/statements",
            params={"start_date": start_date, "end_date": end_date},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_error(response, 400)


@allure.feature("ERP 系统 API")
@pytest.mark.erp
@pytest.mark.unit_api
class TestErpShopManagementAPI(BaseAPITest):
    """店铺管理接口测试"""

    @allure.story("店铺管理")
    @allure.title("获取店铺审核列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_shop_audit_list_success(self, unit_http_client, test_admin):
        """测试获取店铺审核列表成功"""
        response = unit_http_client.get("/api/erp/shop/audit", headers=self.get_auth_headers(test_admin["token"]))

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("店铺管理")
    @allure.title("未认证访问店铺审核列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_shop_audit_unauthorized(self, unit_http_client):
        """测试未认证访问店铺审核列表"""
        response = unit_http_client.get("/api/erp/shop/audit")

        self.assert_response_error(response, 401)

    @allure.story("店铺管理")
    @allure.title("审核店铺成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.audit
    def test_audit_shop_success(self, unit_http_client, test_admin):
        """测试审核店铺成功"""
        audit_data = {"status": "approved", "reason": "资质审核通过"}

        response = unit_http_client.put(
            "/api/erp/shop/audit/1",
            json_data=audit_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("店铺管理")
    @allure.title("审核店铺拒绝成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.audit
    def test_audit_shop_reject_success(self, unit_http_client, test_admin):
        """测试审核店铺拒绝成功"""
        audit_data = {"status": "rejected", "reason": "资质不符合要求"}

        response = unit_http_client.put(
            "/api/erp/shop/audit/1",
            json_data=audit_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("店铺管理")
    @allure.title("审核店铺无效状态")
    @allure.severity(allure.severity_level.NORMAL)
    def test_audit_shop_invalid_status(self, unit_http_client, test_admin):
        """测试审核店铺无效状态"""
        audit_data = {"status": "invalid_status", "reason": "测试"}

        response = unit_http_client.put(
            "/api/erp/shop/audit/1",
            json_data=audit_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_error(response, 400)

    @allure.story("店铺管理")
    @allure.title("获取店铺资质列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_shop_qualification_success(self, unit_http_client, test_admin):
        """测试获取店铺资质列表成功"""
        response = unit_http_client.get(
            "/api/erp/shop/qualification", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["qualifications", "total"])

    @allure.story("店铺管理")
    @allure.title("获取店铺资质列表带筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_shop_qualification_with_filter(self, unit_http_client, test_admin):
        """测试获取店铺资质列表带筛选"""
        response = unit_http_client.get(
            "/api/erp/shop/qualification",
            params={"merchant_id": 1, "status": "approved"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("店铺管理")
    @allure.title("获取店铺违规记录成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_shop_violation_success(self, unit_http_client, test_admin):
        """测试获取店铺违规记录成功"""
        response = unit_http_client.get(
            "/api/erp/shop/violation", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["violations", "total"])

    @allure.story("店铺管理")
    @allure.title("获取店铺违规记录带筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_shop_violation_with_filter(self, unit_http_client, test_admin):
        """测试获取店铺违规记录带筛选"""
        response = unit_http_client.get(
            "/api/erp/shop/violation",
            params={"shop_id": 1, "status": "pending"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("店铺管理")
    @allure.title("获取店铺等级列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_shop_level_success(self, unit_http_client, test_admin):
        """测试获取店铺等级列表成功"""
        response = unit_http_client.get("/api/erp/shop/level", headers=self.get_auth_headers(test_admin["token"]))

        self.assert_response_success(response)
        self.assert_list_not_empty(response)

    @allure.story("店铺管理")
    @allure.title("店铺关闭申请成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_shop_closure_success(self, unit_http_client, test_admin):
        """测试店铺关闭申请成功"""
        closure_data = {"shop_id": 1, "reason": "商家申请关闭店铺", "effective_date": "2025-01-01"}

        response = unit_http_client.post(
            "/api/erp/shop/closure",
            json_data=closure_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 400)

    @allure.story("店铺管理")
    @allure.title("店铺关闭申请缺少必填字段")
    @allure.severity(allure.severity_level.NORMAL)
    def test_shop_closure_missing_fields(self, unit_http_client, test_admin):
        """测试店铺关闭申请缺少必填字段"""
        closure_data = {"shop_id": 1}

        response = unit_http_client.post(
            "/api/erp/shop/closure",
            json_data=closure_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_error(response, 400)

    @allure.story("店铺管理")
    @allure.title("非管理员访问店铺管理接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_non_admin_access_shop_api(self, unit_http_client, test_user):
        """测试非管理员访问店铺管理接口"""
        response = unit_http_client.get("/api/erp/shop/audit", headers=self.get_auth_headers(test_user["token"]))

        self.assert_response_error(response, 403)


@allure.feature("ERP 系统 API")
@pytest.mark.erp
@pytest.mark.unit_api
class TestErpProductManagementAPI(BaseAPITest):
    """商品管理接口测试"""

    @allure.story("商品管理")
    @allure.title("获取商品分类成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_product_category_success(self, unit_http_client, test_admin):
        """测试获取商品分类成功"""
        response = unit_http_client.get(
            "/api/erp/product/category", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("商品管理")
    @allure.title("未认证访问商品分类")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_product_category_unauthorized(self, unit_http_client):
        """测试未认证访问商品分类"""
        response = unit_http_client.get("/api/erp/product/category")

        self.assert_response_error(response, 401)

    @allure.story("商品管理")
    @allure.title("创建商品分类成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_create_product_category_success(self, unit_http_client, test_admin):
        """测试创建商品分类成功"""
        category_data = {"name": "测试分类", "parent_id": None, "sort": 1, "icon": "https://example.com/icon.png"}

        response = unit_http_client.post(
            "/api/erp/product/category",
            json_data=category_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "name"])
        else:
            self.assert_response_error(response, 400)

    @allure.story("商品管理")
    @allure.title("创建商品分类缺少名称")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_product_category_missing_name(self, unit_http_client, test_admin):
        """测试创建商品分类缺少名称"""
        category_data = {"parent_id": None, "sort": 1}

        response = unit_http_client.post(
            "/api/erp/product/category",
            json_data=category_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_error(response, 400)

    @allure.story("商品管理")
    @allure.title("获取商品审核列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_product_audit_list_success(self, unit_http_client, test_admin):
        """测试获取商品审核列表成功"""
        response = unit_http_client.get(
            "/api/erp/product/audit", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["products", "total"])

    @allure.story("商品管理")
    @allure.title("审核商品成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.audit
    def test_audit_product_success(self, unit_http_client, test_admin):
        """测试审核商品成功"""
        audit_data = {"status": "approved", "reason": "商品审核通过"}

        response = unit_http_client.put(
            "/api/erp/product/audit/1",
            json_data=audit_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("商品管理")
    @allure.title("审核商品拒绝成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.audit
    def test_audit_product_reject_success(self, unit_http_client, test_admin):
        """测试审核商品拒绝成功"""
        audit_data = {"status": "rejected", "reason": "商品描述违规"}

        response = unit_http_client.put(
            "/api/erp/product/audit/1",
            json_data=audit_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("商品管理")
    @allure.title("获取价格监控数据成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_product_price_monitor_success(self, unit_http_client, test_admin):
        """测试获取价格监控数据成功"""
        response = unit_http_client.get(
            "/api/erp/product/price-monitor", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["price_data", "alerts"])

    @allure.story("商品管理")
    @allure.title("获取价格监控数据带筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_product_price_monitor_with_filter(self, unit_http_client, test_admin):
        """测试获取价格监控数据带筛选"""
        response = unit_http_client.get(
            "/api/erp/product/price-monitor",
            params={"keyword": "测试", "alert_type": "price_drop"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("商品管理")
    @allure.title("获取商品质量数据成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_product_quality_success(self, unit_http_client, test_admin):
        """测试获取商品质量数据成功"""
        response = unit_http_client.get(
            "/api/erp/product/quality", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["quality_data", "total"])

    @allure.story("商品管理")
    @allure.title("获取退款记录成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_product_refund_success(self, unit_http_client, test_admin):
        """测试获取退款记录成功"""
        response = unit_http_client.get(
            "/api/erp/product/refund", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["refunds", "total"])

    @allure.story("商品管理")
    @allure.title("获取退款记录带筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_product_refund_with_filter(self, unit_http_client, test_admin):
        """测试获取退款记录带筛选"""
        response = unit_http_client.get(
            "/api/erp/product/refund",
            params={"status": "completed", "order_id": 1},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("商品管理")
    @allure.title("商家 Token 访问商品管理接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_merchant_token_access_product_api(self, unit_http_client, test_merchant):
        """测试商家 Token 访问商品管理接口"""
        response = unit_http_client.get(
            "/api/erp/product/audit", headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 403)

    @allure.story("商品管理")
    @allure.title("获取商品分类带分页")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_product_category_with_pagination(self, unit_http_client, test_admin):
        """测试获取商品分类带分页"""
        response = unit_http_client.get(
            "/api/erp/product/category",
            params={"page": 1, "size": 10},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)


@allure.feature("ERP 系统 API")
@pytest.mark.erp
@pytest.mark.unit_api
@pytest.mark.security
class TestErpAPISecurity(BaseAPITest):
    """ERP 系统 API 安全测试"""

    @allure.story("安全测试")
    @allure.title("未认证访问所有 ERP 接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.parametrize(
        "endpoint,method",
        [
            ("/api/erp/sales/orders", "GET"),
            ("/api/erp/inventory", "GET"),
            ("/api/erp/purchase/orders", "GET"),
            ("/api/erp/warehouse", "GET"),
            ("/api/erp/finance/statements", "GET"),
            ("/api/erp/shop/audit", "GET"),
            ("/api/erp/product/category", "GET"),
        ],
    )
    def test_unauthorized_access(self, unit_http_client, endpoint, method):
        """测试未认证访问 ERP 接口"""
        if method == "GET":
            response = unit_http_client.get(endpoint)
        elif method == "POST":
            response = unit_http_client.post(endpoint, json_data={})
        elif method == "PUT":
            response = unit_http_client.put(endpoint, json_data={})

        self.assert_response_error(response, 401)

    @allure.story("安全测试")
    @allure.title("非管理员访问 ERP 接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.parametrize(
        "endpoint,method",
        [
            ("/api/erp/sales/orders", "GET"),
            ("/api/erp/inventory", "GET"),
            ("/api/erp/purchase/orders", "GET"),
            ("/api/erp/warehouse", "GET"),
            ("/api/erp/finance/statements", "GET"),
            ("/api/erp/shop/audit", "GET"),
            ("/api/erp/product/audit", "GET"),
        ],
    )
    def test_forbidden_access(self, unit_http_client, test_user, endpoint, method):
        """测试非管理员访问 ERP 接口"""
        headers = self.get_auth_headers(test_user["token"])

        if method == "GET":
            response = unit_http_client.get(endpoint, headers=headers)
        elif method == "POST":
            response = unit_http_client.post(endpoint, json_data={}, headers=headers)
        elif method == "PUT":
            response = unit_http_client.put(endpoint, json_data={}, headers=headers)

        self.assert_response_error(response, 403)

    @allure.story("安全测试")
    @allure.title("商家 Token 访问所有 ERP 接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.parametrize(
        "endpoint,method",
        [
            ("/api/erp/sales/statistics", "GET"),
            ("/api/erp/inventory/warning", "GET"),
            ("/api/erp/purchase/suppliers", "GET"),
            ("/api/erp/finance/revenue", "GET"),
            ("/api/erp/shop/level", "GET"),
            ("/api/erp/product/price-monitor", "GET"),
        ],
    )
    def test_merchant_token_access(self, unit_http_client, test_merchant, endpoint, method):
        """测试商家 Token 访问所有 ERP 接口"""
        headers = self.get_auth_headers(test_merchant["token"])

        if method == "GET":
            response = unit_http_client.get(endpoint, headers=headers)

        self.assert_response_error(response, 403)

    @allure.story("安全测试")
    @allure.title("无效 Token 访问 ERP 接口")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_invalid_token_access(self, unit_http_client):
        """测试无效 Token 访问 ERP 接口"""
        headers = self.get_auth_headers("invalid_token_12345")

        response = unit_http_client.get("/api/erp/sales/orders", headers=headers)

        self.assert_response_error(response, 401)


@allure.feature("ERP 系统 API")
@pytest.mark.erp
@pytest.mark.unit_api
class TestErpDataValidation(BaseAPITest):
    """ERP 系统数据验证测试"""

    @allure.story("数据验证")
    @allure.title("销售订单审核状态验证")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize(
        "status,expected_valid",
        [
            ("approved", True),
            ("rejected", True),
            ("cancelled", True),
            ("invalid", False),
            ("", False),
        ],
    )
    def test_sales_order_audit_status_validation(
        self, unit_http_client, test_admin, status, expected_valid
    ):
        """测试销售订单审核状态验证"""
        audit_data = {"status": status, "reason": "测试原因"}

        response = unit_http_client.put(
            "/api/erp/sales/orders/1/audit",
            json_data=audit_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if expected_valid:
            assert response.status_code in [200, 400, 404], f"有效的审核状态{status}应该被接受或返回 404"
        else:
            assert response.status_code in [400, 404], f"无效的审核状态{status}应该被拒绝"

    @allure.story("数据验证")
    @allure.title("采购订单审核状态验证")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize(
        "status,expected_valid",
        [
            ("approved", True),
            ("rejected", True),
            ("invalid", False),
            ("", False),
        ],
    )
    def test_purchase_order_audit_status_validation(
        self, unit_http_client, test_admin, status, expected_valid
    ):
        """测试采购订单审核状态验证"""
        audit_data = {"status": status, "reason": "测试原因"}

        response = unit_http_client.put(
            "/api/erp/purchase/orders/1/audit",
            json_data=audit_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if expected_valid:
            assert response.status_code in [200, 400, 404], f"有效的审核状态{status}应该被接受或返回 404"
        else:
            assert response.status_code in [400, 404], f"无效的审核状态{status}应该被拒绝"

    @allure.story("数据验证")
    @allure.title("店铺审核状态验证")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize(
        "status,expected_valid",
        [
            ("approved", True),
            ("rejected", True),
            ("invalid", False),
            ("", False),
        ],
    )
    def test_shop_audit_status_validation(self, unit_http_client, test_admin, status, expected_valid):
        """测试店铺审核状态验证"""
        audit_data = {"status": status, "reason": "测试原因"}

        response = unit_http_client.put(
            "/api/erp/shop/audit/1",
            json_data=audit_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if expected_valid:
            assert response.status_code in [200, 400, 404], f"有效的审核状态{status}应该被接受或返回 404"
        else:
            assert response.status_code in [400, 404], f"无效的审核状态{status}应该被拒绝"

    @allure.story("数据验证")
    @allure.title("商品审核状态验证")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize(
        "status,expected_valid",
        [
            ("approved", True),
            ("rejected", True),
            ("invalid", False),
            ("", False),
        ],
    )
    def test_product_audit_status_validation(self, unit_http_client, test_admin, status, expected_valid):
        """测试商品审核状态验证"""
        audit_data = {"status": status, "reason": "测试原因"}

        response = unit_http_client.put(
            "/api/erp/product/audit/1",
            json_data=audit_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if expected_valid:
            assert response.status_code in [200, 400, 404], f"有效的审核状态{status}应该被接受或返回 404"
        else:
            assert response.status_code in [400, 404], f"无效的审核状态{status}应该被拒绝"

    @allure.story("数据验证")
    @allure.title("库存调整数量边界值测试")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize(
        "quantity,expected_valid",
        [
            (0, True),
            (1, True),
            (999999, True),
            (-1, False),
            (-100, False),
        ],
    )
    def test_inventory_adjust_quantity_boundary(
        self, unit_http_client, test_admin, quantity, expected_valid
    ):
        """测试库存调整数量边界值"""
        adjust_data = {"quantity": quantity, "reason": "边界测试", "operation_type": "increase"}

        response = unit_http_client.put(
            "/api/erp/inventory/1/adjust",
            json_data=adjust_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if expected_valid:
            assert response.status_code in [200, 400, 404], f"有效的数量{quantity}应该被接受或返回 404"
        else:
            assert response.status_code in [400, 404], f"无效的数量{quantity}应该被拒绝"

    @allure.story("数据验证")
    @allure.title("采购订单物品列表为空验证")
    @allure.severity(allure.severity_level.NORMAL)
    def test_purchase_order_empty_items(self, unit_http_client, test_admin):
        """测试采购订单物品列表为空验证"""
        order_data = {"supplier_id": 1, "items": []}

        response = unit_http_client.post(
            "/api/erp/purchase/orders",
            json_data=order_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_error(response, 400)

    @allure.story("数据验证")
    @allure.title("仓库调拨物品数量边界值测试")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize(
        "quantity,expected_valid",
        [
            (1, True),
            (100, True),
            (0, False),
            (-1, False),
        ],
    )
    def test_warehouse_transfer_quantity_boundary(
        self, unit_http_client, test_admin, quantity, expected_valid
    ):
        """测试仓库调拨物品数量边界值"""
        transfer_data = {
            "from_warehouse_id": 1,
            "to_warehouse_id": 2,
            "items": [{"product_id": 1, "quantity": quantity}],
        }

        response = unit_http_client.post(
            "/api/erp/warehouse/transfer",
            json_data=transfer_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if expected_valid:
            assert response.status_code in [200, 400, 404], f"有效的数量{quantity}应该被接受或返回 404"
        else:
            assert response.status_code in [400, 404], f"无效的数量{quantity}应该被拒绝"


@allure.feature("ERP 系统 API")
@pytest.mark.erp
@pytest.mark.unit_api
class TestErpPaginationAndFilter(BaseAPITest):
    """ERP 系统分页和筛选功能测试"""

    @allure.story("分页筛选")
    @allure.title("销售订单列表分页测试")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize(
        "page,page_size",
        [
            (0, 10),
            (1, 20),
            (2, 5),
        ],
    )
    def test_sales_order_pagination(self, unit_http_client, test_admin, page, page_size):
        """测试销售订单列表分页"""
        response = unit_http_client.get(
            "/api/erp/sales/orders",
            params={"page": page, "pageSize": page_size},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("库存列表分页测试")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize(
        "page,page_size",
        [
            (0, 10),
            (1, 20),
            (2, 5),
        ],
    )
    def test_inventory_pagination(self, unit_http_client, test_admin, page, page_size):
        """测试库存列表分页"""
        response = unit_http_client.get(
            "/api/erp/inventory",
            params={"page": page, "pageSize": page_size},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("采购订单列表筛选测试")
    @allure.severity(allure.severity_level.NORMAL)
    def test_purchase_order_filter(self, unit_http_client, test_admin):
        """测试采购订单列表筛选"""
        response = unit_http_client.get(
            "/api/erp/purchase/orders",
            params={"keyword": "测试", "status": "pending", "supplier_id": 1},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("仓库列表筛选测试")
    @allure.severity(allure.severity_level.NORMAL)
    def test_warehouse_filter(self, unit_http_client, test_admin):
        """测试仓库列表筛选"""
        response = unit_http_client.get(
            "/api/erp/warehouse",
            params={"keyword": "测试", "status": "active", "region": "华东"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("财务报表日期范围筛选测试")
    @allure.severity(allure.severity_level.NORMAL)
    def test_finance_statement_date_filter(self, unit_http_client, test_admin):
        """测试财务报表日期范围筛选"""
        start_date = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
        end_date = datetime.now().strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/erp/finance/statements",
            params={"start_date": start_date, "end_date": end_date, "type": "income"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("店铺审核列表筛选测试")
    @allure.severity(allure.severity_level.NORMAL)
    def test_shop_audit_filter(self, unit_http_client, test_admin):
        """测试店铺审核列表筛选"""
        response = unit_http_client.get(
            "/api/erp/shop/audit",
            params={"keyword": "测试", "status": "pending", "audit_date": datetime.now().strftime("%Y-%m-%d")},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("商品分类分页测试")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize(
        "page,page_size",
        [
            (0, 10),
            (1, 20),
            (2, 5),
        ],
    )
    def test_product_category_pagination(self, unit_http_client, test_admin, page, page_size):
        """测试商品分类分页"""
        response = unit_http_client.get(
            "/api/erp/product/category",
            params={"page": page, "pageSize": page_size},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("退款记录筛选测试")
    @allure.severity(allure.severity_level.NORMAL)
    def test_refund_filter(self, unit_http_client, test_admin):
        """测试退款记录筛选"""
        response = unit_http_client.get(
            "/api/erp/product/refund",
            params={
                "keyword": "测试",
                "status": "completed",
                "start_date": (datetime.now() - timedelta(days=7)).strftime("%Y-%m-%d"),
                "end_date": datetime.now().strftime("%Y-%m-%d"),
            },
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)
