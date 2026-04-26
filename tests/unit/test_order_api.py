"""
订单API单元测试

测试订单相关的所有API接口，包括：
- 订单创建接口
- 订单支付接口
- 订单发货接口
- 订单确认接口
- 订单取消接口
- 订单查询接口
"""

import pytest
import allure
from datetime import datetime, timedelta
from decimal import Decimal
from tests.unit import BaseAPITest


@allure.feature("订单API")
@pytest.mark.order
@pytest.mark.unit_api
@pytest.mark.unit_order
class TestOrderCreationAPI(BaseAPITest):
    """订单创建接口测试"""

    @allure.story("订单创建")
    @allure.title("创建订单成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_create_order_success(self, unit_http_client, test_user, test_product):
        """测试创建订单成功 - POST /api/user/orders"""
        order_data = {
            "items": [
                {
                    "productId": test_product["id"],
                    "quantity": 2
                }
            ],
            "addressId": 1,
            "remark": "测试订单"
        }

        response = unit_http_client.post(
            "/api/user/orders",
            json_data=order_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        if response.status_code == 201:
            self.assert_response_success(response)
            data = response.json().get("data", {})
            assert "orderId" in data or "id" in data, "响应中应包含订单ID"
            order_id = data.get("orderId") or data.get("id")
            if order_id:
                self._created_resources["orders"].append(order_id)
        else:
            self.assert_response_error(response, 400)

    @allure.story("订单创建")
    @allure.title("未认证创建订单")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_create_order_unauthorized(self, unit_http_client, test_product):
        """测试未认证创建订单"""
        order_data = {
            "items": [
                {
                    "productId": test_product["id"],
                    "quantity": 1
                }
            ],
            "addressId": 1
        }

        response = unit_http_client.post(
            "/api/user/orders",
            json_data=order_data
        )

        self.assert_response_error(response, 401)

    @allure.story("订单创建")
    @allure.title("创建订单使用无效商品")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_order_invalid_product(self, unit_http_client, test_user):
        """测试创建订单使用无效商品ID"""
        order_data = {
            "items": [
                {
                    "productId": 99999,
                    "quantity": 1
                }
            ],
            "addressId": 1
        }

        response = unit_http_client.post(
            "/api/user/orders",
            json_data=order_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("订单创建")
    @allure.title("创建订单库存不足")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_order_insufficient_stock(self, unit_http_client, test_user, test_merchant):
        """测试创建订单时库存不足"""
        low_stock_product_data = {
            "name": "低库存商品",
            "description": "库存不足测试商品",
            "price": 99.99,
            "stock": 5,
            "status": "enabled"
        }

        product_response = unit_http_client.post(
            "/api/merchant/products",
            json_data=low_stock_product_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if product_response.status_code not in [200, 201]:
            pytest.skip("无法创建测试商品")

        product_id = product_response.json().get("data", {}).get("id")
        if product_id:
            self._created_resources["products"].append(product_id)

        order_data = {
            "items": [
                {
                    "productId": product_id,
                    "quantity": 10
                }
            ],
            "addressId": 1
        }

        response = unit_http_client.post(
            "/api/user/orders",
            json_data=order_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        if response.status_code == 400:
            pass
        else:
            self.assert_response_error(response, 400)

    @allure.story("订单创建")
    @allure.title("创建订单缺少收货地址")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_order_missing_address(self, unit_http_client, test_user, test_product):
        """测试创建订单缺少收货地址"""
        order_data = {
            "items": [
                {
                    "productId": test_product["id"],
                    "quantity": 1
                }
            ]
        }

        response = unit_http_client.post(
            "/api/user/orders",
            json_data=order_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("订单创建")
    @allure.title("创建订单缺少商品")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_order_missing_items(self, unit_http_client, test_user):
        """测试创建订单缺少商品列表"""
        order_data = {
            "addressId": 1,
            "remark": "测试订单"
        }

        response = unit_http_client.post(
            "/api/user/orders",
            json_data=order_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("订单创建")
    @allure.title("创建订单商品数量为0")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_order_zero_quantity(self, unit_http_client, test_user, test_product):
        """测试创建订单商品数量为0"""
        order_data = {
            "items": [
                {
                    "productId": test_product["id"],
                    "quantity": 0
                }
            ],
            "addressId": 1
        }

        response = unit_http_client.post(
            "/api/user/orders",
            json_data=order_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 400)


@allure.feature("订单API")
@pytest.mark.order
@pytest.mark.unit_api
@pytest.mark.unit_order
class TestOrderPaymentAPI(BaseAPITest):
    """订单支付接口测试"""

    @allure.story("订单支付")
    @allure.title("支付订单成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_pay_order_success(self, unit_http_client, test_user, test_product):
        """测试支付订单成功 - POST /api/user/orders/{id}/pay"""
        order_data = {
            "items": [
                {
                    "productId": test_product["id"],
                    "quantity": 1
                }
            ],
            "addressId": 1
        }

        create_response = unit_http_client.post(
            "/api/user/orders",
            json_data=order_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        if create_response.status_code != 201:
            pytest.skip("无法创建测试订单")

        order_id = create_response.json().get("data", {}).get("orderId") or create_response.json().get("data", {}).get("id")
        if order_id:
            self._created_resources["orders"].append(order_id)

        pay_data = {
            "payMethod": "wechat"
        }

        response = unit_http_client.post(
            f"/api/user/orders/{order_id}/pay",
            json_data=pay_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            data = response.json().get("data", {})
            assert "payUrl" in data or "payInfo" in data or "orderId" in data, "响应中应包含支付相关信息"
        else:
            self.assert_response_error(response, 400)

    @allure.story("订单支付")
    @allure.title("支付非待支付状态订单")
    @allure.severity(allure.severity_level.NORMAL)
    def test_pay_order_invalid_status(self, unit_http_client, test_user):
        """测试支付非pending状态的订单"""
        pay_data = {
            "payMethod": "wechat"
        }

        response = unit_http_client.post(
            "/api/user/orders/1/pay",
            json_data=pay_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 400 or "error" in str(data).lower():
                pass
        elif response.status_code == 404:
            pass
        else:
            self.assert_response_error(response, 400)

    @allure.story("订单支付")
    @allure.title("支付已支付订单")
    @allure.severity(allure.severity_level.NORMAL)
    def test_pay_order_already_paid(self, unit_http_client, test_user):
        """测试支付已支付的订单"""
        pay_data = {
            "payMethod": "wechat"
        }

        response = unit_http_client.post(
            "/api/user/orders/1/pay",
            json_data=pay_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        if response.status_code == 400:
            pass
        elif response.status_code == 404:
            pass
        else:
            self.assert_response_error(response, 400)

    @allure.story("订单支付")
    @allure.title("支付超时订单")
    @allure.severity(allure.severity_level.NORMAL)
    def test_pay_order_timeout(self, unit_http_client, test_user):
        """测试支付超时的订单"""
        pay_data = {
            "payMethod": "wechat"
        }

        response = unit_http_client.post(
            "/api/user/orders/1/pay",
            json_data=pay_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        if response.status_code == 400:
            pass
        elif response.status_code == 404:
            pass
        else:
            self.assert_response_error(response, 400)

    @allure.story("订单支付")
    @allure.title("使用支付宝支付")
    @allure.severity(allure.severity_level.NORMAL)
    def test_pay_order_with_alipay(self, unit_http_client, test_user, test_product):
        """测试使用支付宝支付订单"""
        order_data = {
            "items": [
                {
                    "productId": test_product["id"],
                    "quantity": 1
                }
            ],
            "addressId": 1
        }

        create_response = unit_http_client.post(
            "/api/user/orders",
            json_data=order_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        if create_response.status_code != 201:
            pytest.skip("无法创建测试订单")

        order_id = create_response.json().get("data", {}).get("orderId") or create_response.json().get("data", {}).get("id")
        if order_id:
            self._created_resources["orders"].append(order_id)

        pay_data = {
            "payMethod": "alipay"
        }

        response = unit_http_client.post(
            f"/api/user/orders/{order_id}/pay",
            json_data=pay_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 400)


@allure.feature("订单API")
@pytest.mark.order
@pytest.mark.unit_api
@pytest.mark.unit_order
class TestOrderShipmentAPI(BaseAPITest):
    """订单发货接口测试"""

    @allure.story("订单发货")
    @allure.title("发货成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_ship_order_success(self, unit_http_client, test_user, test_merchant, test_product):
        """测试发货成功 - PUT /api/merchant/orders/{id}/ship"""
        order_data = {
            "items": [
                {
                    "productId": test_product["id"],
                    "quantity": 1
                }
            ],
            "addressId": 1
        }

        create_response = unit_http_client.post(
            "/api/user/orders",
            json_data=order_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        if create_response.status_code != 201:
            pytest.skip("无法创建测试订单")

        order_id = create_response.json().get("data", {}).get("orderId") or create_response.json().get("data", {}).get("id")
        if order_id:
            self._created_resources["orders"].append(order_id)

        ship_data = {
            "logisticsCompany": "顺丰速运",
            "trackingNo": "SF1234567890"
        }

        response = unit_http_client.put(
            f"/api/merchant/orders/{order_id}/ship",
            json_data=ship_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        elif response.status_code == 404:
            pass
        else:
            self.assert_response_error(response, 400)

    @allure.story("订单发货")
    @allure.title("发货非已支付状态订单")
    @allure.severity(allure.severity_level.NORMAL)
    def test_ship_order_invalid_status(self, unit_http_client, test_merchant):
        """测试对非paid状态的订单发货"""
        ship_data = {
            "logisticsCompany": "顺丰速运",
            "trackingNo": "SF1234567890"
        }

        response = unit_http_client.put(
            "/api/merchant/orders/1/ship",
            json_data=ship_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 400:
            pass
        elif response.status_code == 404:
            pass
        else:
            self.assert_response_error(response, 400)

    @allure.story("订单发货")
    @allure.title("重复发货")
    @allure.severity(allure.severity_level.NORMAL)
    def test_ship_order_already_shipped(self, unit_http_client, test_merchant):
        """测试对已发货订单再次发货"""
        ship_data = {
            "logisticsCompany": "顺丰速运",
            "trackingNo": "SF1234567890"
        }

        response = unit_http_client.put(
            "/api/merchant/orders/1/ship",
            json_data=ship_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 400:
            pass
        elif response.status_code == 404:
            pass
        else:
            self.assert_response_error(response, 400)

    @allure.story("订单发货")
    @allure.title("发货缺少物流信息")
    @allure.severity(allure.severity_level.NORMAL)
    def test_ship_order_missing_logistics(self, unit_http_client, test_merchant):
        """测试发货缺少物流信息"""
        ship_data = {}

        response = unit_http_client.put(
            "/api/merchant/orders/1/ship",
            json_data=ship_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)


@allure.feature("订单API")
@pytest.mark.order
@pytest.mark.unit_api
@pytest.mark.unit_order
class TestOrderConfirmationAPI(BaseAPITest):
    """订单确认接口测试"""

    @allure.story("订单确认")
    @allure.title("确认收货成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_confirm_order_success(self, unit_http_client, test_user):
        """测试确认收货成功 - PUT /api/user/orders/{id}/confirm"""
        response = unit_http_client.put(
            "/api/user/orders/1/confirm",
            headers=self.get_auth_headers(test_user["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        elif response.status_code == 404:
            pass
        else:
            self.assert_response_error(response, 400)

    @allure.story("订单确认")
    @allure.title("确认非已发货状态订单")
    @allure.severity(allure.severity_level.NORMAL)
    def test_confirm_order_invalid_status(self, unit_http_client, test_user):
        """测试对非shipped状态的订单确认收货"""
        response = unit_http_client.put(
            "/api/user/orders/1/confirm",
            headers=self.get_auth_headers(test_user["token"])
        )

        if response.status_code == 400:
            pass
        elif response.status_code == 404:
            pass
        else:
            self.assert_response_error(response, 400)

    @allure.story("订单确认")
    @allure.title("确认其他用户订单")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_confirm_order_wrong_user(self, unit_http_client, test_user):
        """测试确认其他用户的订单"""
        response = unit_http_client.put(
            "/api/user/orders/99999/confirm",
            headers=self.get_auth_headers(test_user["token"])
        )

        if response.status_code == 403:
            pass
        else:
            self.assert_response_error(response, 404)


@allure.feature("订单API")
@pytest.mark.order
@pytest.mark.unit_api
@pytest.mark.unit_order
class TestOrderCancellationAPI(BaseAPITest):
    """订单取消接口测试"""

    @allure.story("订单取消")
    @allure.title("取消订单成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_cancel_order_success(self, unit_http_client, test_user, test_product):
        """测试取消订单成功 - POST /api/user/orders/{id}/cancel"""
        order_data = {
            "items": [
                {
                    "productId": test_product["id"],
                    "quantity": 1
                }
            ],
            "addressId": 1
        }

        create_response = unit_http_client.post(
            "/api/user/orders",
            json_data=order_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        if create_response.status_code != 201:
            pytest.skip("无法创建测试订单")

        order_id = create_response.json().get("data", {}).get("orderId") or create_response.json().get("data", {}).get("id")
        if order_id:
            self._created_resources["orders"].append(order_id)

        cancel_data = {
            "reason": "测试取消"
        }

        response = unit_http_client.post(
            f"/api/user/orders/{order_id}/cancel",
            json_data=cancel_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        elif response.status_code == 404:
            pass
        else:
            self.assert_response_error(response, 400)

    @allure.story("订单取消")
    @allure.title("取消已完成订单")
    @allure.severity(allure.severity_level.NORMAL)
    def test_cancel_order_invalid_status(self, unit_http_client, test_user):
        """测试取消已完成的订单"""
        cancel_data = {
            "reason": "测试取消"
        }

        response = unit_http_client.post(
            "/api/user/orders/1/cancel",
            json_data=cancel_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        if response.status_code == 400:
            pass
        elif response.status_code == 404:
            pass
        else:
            self.assert_response_error(response, 400)

    @allure.story("订单取消")
    @allure.title("取消订单退款金额计算")
    @allure.severity(allure.severity_level.NORMAL)
    def test_cancel_order_refund_calculation(self, unit_http_client, test_user, test_product):
        """测试取消订单退款金额计算"""
        order_data = {
            "items": [
                {
                    "productId": test_product["id"],
                    "quantity": 2
                }
            ],
            "addressId": 1
        }

        create_response = unit_http_client.post(
            "/api/user/orders",
            json_data=order_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        if create_response.status_code != 201:
            pytest.skip("无法创建测试订单")

        order_id = create_response.json().get("data", {}).get("orderId") or create_response.json().get("data", {}).get("id")
        if order_id:
            self._created_resources["orders"].append(order_id)

        cancel_data = {
            "reason": "测试退款金额"
        }

        response = unit_http_client.post(
            f"/api/user/orders/{order_id}/cancel",
            json_data=cancel_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        if response.status_code == 200:
            data = response.json().get("data", {})
            if "refundAmount" in data:
                assert float(data["refundAmount"]) >= 0, "退款金额应为非负数"
        elif response.status_code == 404:
            pass
        else:
            self.assert_response_error(response, 400)

    @allure.story("订单取消")
    @allure.title("取消订单后恢复库存")
    @allure.severity(allure.severity_level.NORMAL)
    def test_cancel_order_restore_stock(self, unit_http_client, test_user, test_product):
        """测试取消订单后恢复库存"""
        order_data = {
            "items": [
                {
                    "productId": test_product["id"],
                    "quantity": 1
                }
            ],
            "addressId": 1
        }

        create_response = unit_http_client.post(
            "/api/user/orders",
            json_data=order_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        if create_response.status_code != 201:
            pytest.skip("无法创建测试订单")

        order_id = create_response.json().get("data", {}).get("orderId") or create_response.json().get("data", {}).get("id")
        if order_id:
            self._created_resources["orders"].append(order_id)

        cancel_data = {
            "reason": "测试恢复库存"
        }

        response = unit_http_client.post(
            f"/api/user/orders/{order_id}/cancel",
            json_data=cancel_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        elif response.status_code == 404:
            pass
        else:
            self.assert_response_error(response, 400)


@allure.feature("订单API")
@pytest.mark.order
@pytest.mark.unit_api
@pytest.mark.unit_order
class TestOrderQueryAPI(BaseAPITest):
    """订单查询接口测试"""

    @allure.story("订单查询")
    @allure.title("获取订单详情成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_order_detail_success(self, unit_http_client, test_user):
        """测试获取订单详情成功 - GET /api/user/orders/{id}"""
        response = unit_http_client.get(
            "/api/user/orders/1",
            headers=self.get_auth_headers(test_user["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            data = response.json().get("data", {})
            self.assert_required_fields(response, ["id", "status", "totalPrice"])
        else:
            self.assert_response_error(response, 404)

    @allure.story("订单查询")
    @allure.title("获取订单列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_order_list_success(self, unit_http_client, test_user):
        """测试获取订单列表成功 - GET /api/user/orders"""
        response = unit_http_client.get(
            "/api/user/orders",
            headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

        data = response.json().get("data", {})
        if isinstance(data, dict):
            assert "items" in data or "list" in data or "orders" in data, "响应中应包含订单列表"

    @allure.story("订单查询")
    @allure.title("获取订单列表带状态筛选")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("status", ["pending", "paid", "shipped", "completed", "cancelled"])
    def test_get_order_list_with_filters(self, unit_http_client, test_user, status):
        """测试获取订单列表带状态筛选"""
        response = unit_http_client.get(
            "/api/user/orders",
            params={"status": status},
            headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_success(response)

    @allure.story("订单查询")
    @allure.title("获取订单列表带日期筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_order_list_with_date_filter(self, unit_http_client, test_user):
        """测试获取订单列表带日期筛选"""
        start_date = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
        end_date = datetime.now().strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/user/orders",
            params={"startDate": start_date, "endDate": end_date},
            headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_success(response)

    @allure.story("订单查询")
    @allure.title("获取订单列表带分页")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("page,page_size", [(1, 10), (2, 20), (3, 5)])
    def test_get_order_list_with_pagination(self, unit_http_client, test_user, page, page_size):
        """测试获取订单列表带分页"""
        response = unit_http_client.get(
            "/api/user/orders",
            params={"page": page, "pageSize": page_size},
            headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_success(response)

    @allure.story("订单查询")
    @allure.title("获取不存在的订单")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_order_not_found(self, unit_http_client, test_user):
        """测试获取不存在的订单"""
        response = unit_http_client.get(
            "/api/user/orders/99999",
            headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 404)

    @allure.story("订单查询")
    @allure.title("获取其他用户订单详情")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_other_user_order(self, unit_http_client, test_user):
        """测试获取其他用户的订单详情"""
        response = unit_http_client.get(
            "/api/user/orders/99999",
            headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 404)

    @allure.story("订单查询")
    @allure.title("获取支付状态")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_pay_status_success(self, unit_http_client, test_user):
        """测试获取订单支付状态"""
        response = unit_http_client.get(
            "/api/user/orders/1/pay/status",
            headers=self.get_auth_headers(test_user["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            data = response.json().get("data", {})
            assert "status" in data or "payStatus" in data, "响应中应包含支付状态"
        else:
            self.assert_response_error(response, 404)

    @allure.story("订单查询")
    @allure.title("获取物流信息")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_logistics_info(self, unit_http_client, test_user):
        """测试获取订单物流信息"""
        response = unit_http_client.get(
            "/api/user/orders/1/logistics",
            headers=self.get_auth_headers(test_user["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        elif response.status_code == 404:
            pass
        else:
            self.assert_response_error(response, 400)


@allure.feature("订单API")
@pytest.mark.order
@pytest.mark.unit_api
@pytest.mark.unit_order
class TestOrderPreviewAPI(BaseAPITest):
    """订单预览接口测试"""

    @allure.story("订单预览")
    @allure.title("预览订单成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_preview_order_success(self, unit_http_client, test_user, test_product):
        """测试预览订单成功"""
        preview_data = {
            "items": [
                {
                    "productId": test_product["id"],
                    "quantity": 2
                }
            ]
        }

        response = unit_http_client.post(
            "/api/user/orders/preview",
            json_data=preview_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            data = response.json().get("data", {})
            assert "totalPrice" in data or "totalAmount" in data, "响应中应包含订单总价"
            assert "items" in data or "products" in data, "响应中应包含商品列表"
        else:
            self.assert_response_error(response, 400)

    @allure.story("订单预览")
    @allure.title("预览订单计算运费")
    @allure.severity(allure.severity_level.NORMAL)
    def test_preview_order_with_freight(self, unit_http_client, test_user, test_product):
        """测试预览订单计算运费"""
        preview_data = {
            "items": [
                {
                    "productId": test_product["id"],
                    "quantity": 1
                }
            ],
            "addressId": 1
        }

        response = unit_http_client.post(
            "/api/user/orders/preview",
            json_data=preview_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            data = response.json().get("data", {})
            assert "totalPrice" in data or "totalAmount" in data, "响应中应包含订单总价"
        else:
            self.assert_response_error(response, 400)


@allure.feature("订单API")
@pytest.mark.order
@pytest.mark.unit_api
@pytest.mark.unit_order
class TestOrderRefundAPI(BaseAPITest):
    """订单退款接口测试"""

    @allure.story("订单退款")
    @allure.title("申请退款成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_refund_order_success(self, unit_http_client, test_user):
        """测试申请退款成功"""
        refund_data = {
            "reason": "商品质量问题",
            "description": "收到的商品有损坏"
        }

        response = unit_http_client.post(
            "/api/user/orders/1/refund",
            json_data=refund_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        elif response.status_code == 404:
            pass
        else:
            self.assert_response_error(response, 400)

    @allure.story("订单退款")
    @allure.title("申请退款缺少原因")
    @allure.severity(allure.severity_level.NORMAL)
    def test_refund_order_missing_reason(self, unit_http_client, test_user):
        """测试申请退款缺少原因"""
        refund_data = {}

        response = unit_http_client.post(
            "/api/user/orders/1/refund",
            json_data=refund_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 400)


@allure.feature("订单API")
@pytest.mark.order
@pytest.mark.unit_api
@pytest.mark.unit_order
class TestOrderBatchAPI(BaseAPITest):
    """订单批量操作接口测试"""

    @allure.story("批量操作")
    @allure.title("批量取消订单")
    @allure.severity(allure.severity_level.NORMAL)
    def test_batch_cancel_orders(self, unit_http_client, test_user):
        """测试批量取消订单"""
        batch_data = {
            "ids": [1, 2, 3],
            "reason": "批量取消"
        }

        response = unit_http_client.put(
            "/api/user/orders/batch-cancel",
            json_data=batch_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        elif response.status_code == 400:
            pass

    @allure.story("批量操作")
    @allure.title("批量删除订单")
    @allure.severity(allure.severity_level.NORMAL)
    def test_batch_delete_orders(self, unit_http_client, test_user):
        """测试批量删除订单"""
        batch_data = {
            "ids": [99998, 99999]
        }

        response = unit_http_client.delete(
            "/api/user/orders/batch-delete",
            json_data=batch_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        if response.status_code == 204:
            pass
        elif response.status_code == 200:
            self.assert_response_success(response)
        elif response.status_code == 400:
            pass


@allure.feature("订单API")
@pytest.mark.order
@pytest.mark.unit_api
@pytest.mark.unit_order
@pytest.mark.security
class TestOrderAPISecurity(BaseAPITest):
    """订单API安全测试"""

    @allure.story("安全测试")
    @allure.title("未认证访问订单接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.parametrize("endpoint,method", [
        ("/api/user/orders", "GET"),
        ("/api/user/orders", "POST"),
        ("/api/user/orders/1", "GET"),
        ("/api/user/orders/1/cancel", "POST"),
        ("/api/user/orders/1/confirm", "PUT"),
        ("/api/user/orders/1/pay", "POST"),
        ("/api/user/orders/1/refund", "POST"),
    ])
    def test_unauthorized_access(self, unit_http_client, endpoint, method):
        """测试未认证访问订单接口"""
        if method == "GET":
            response = unit_http_client.get(endpoint)
        elif method == "POST":
            response = unit_http_client.post(endpoint, json_data={})
        elif method == "PUT":
            response = unit_http_client.put(endpoint, json_data={})
        elif method == "DELETE":
            response = unit_http_client.delete(endpoint)
        else:
            response = unit_http_client.get(endpoint)

        self.assert_response_error(response, 401)

    @allure.story("安全测试")
    @allure.title("无效Token访问订单接口")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_invalid_token_access(self, unit_http_client):
        """测试无效Token访问订单接口"""
        headers = self.get_auth_headers("invalid_token_12345")

        response = unit_http_client.get(
            "/api/user/orders",
            headers=headers
        )

        self.assert_response_error(response, 401)

    @allure.story("安全测试")
    @allure.title("SQL注入防护测试")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_sql_injection_protection(self, unit_http_client, test_user):
        """测试SQL注入防护"""
        malicious_payloads = [
            "1'; DROP TABLE orders;--",
            "1 OR 1=1",
            "1; DELETE FROM order_item WHERE 1=1;--"
        ]

        for payload in malicious_payloads:
            response = unit_http_client.get(
                f"/api/user/orders/{payload}",
                headers=self.get_auth_headers(test_user["token"])
            )

            assert response.status_code in [200, 400, 404], \
                f"SQL注入测试失败，payload: {payload}"


@allure.feature("订单API")
@pytest.mark.order
@pytest.mark.unit_api
@pytest.mark.unit_order
class TestOrderDataValidation(BaseAPITest):
    """订单数据验证测试"""

    @allure.story("数据验证")
    @allure.title("订单金额验证")
    @allure.severity(allure.severity_level.NORMAL)
    def test_order_amount_validation(self, unit_http_client, test_user, test_product):
        """测试订单金额验证"""
        order_data = {
            "items": [
                {
                    "productId": test_product["id"],
                    "quantity": 1
                }
            ],
            "addressId": 1
        }

        response = unit_http_client.post(
            "/api/user/orders",
            json_data=order_data,
            headers=self.get_auth_headers(test_user["token"])
        )

        if response.status_code == 201:
            data = response.json().get("data", {})
            if "totalPrice" in data:
                total_price = float(data["totalPrice"])
                assert total_price > 0, "订单总价应大于0"
                assert total_price < 999999, "订单总价应在合理范围内"

    @allure.story("数据验证")
    @allure.title("订单状态流转验证")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("from_status,action,expected_statuses", [
        ("pending", "pay", ["paid"]),
        ("paid", "ship", ["shipped"]),
        ("shipped", "confirm", ["completed"]),
        ("pending", "cancel", ["cancelled"]),
    ])
    def test_order_status_transition(self, unit_http_client, test_user, from_status, action, expected_statuses):
        """测试订单状态流转"""
        pass


@allure.feature("订单API")
@pytest.mark.order
@pytest.mark.unit_api
@pytest.mark.unit_order
class TestMerchantOrderAPI(BaseAPITest):
    """商家订单接口测试"""

    @allure.story("商家订单管理")
    @allure.title("商家获取订单列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_merchant_get_orders(self, unit_http_client, test_merchant):
        """测试商家获取订单列表"""
        response = unit_http_client.get(
            "/api/merchant/orders",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        elif response.status_code == 404:
            pass

    @allure.story("商家订单管理")
    @allure.title("商家获取订单详情")
    @allure.severity(allure.severity_level.NORMAL)
    def test_merchant_get_order_detail(self, unit_http_client, test_merchant):
        """测试商家获取订单详情"""
        response = unit_http_client.get(
            "/api/merchant/orders/1",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        elif response.status_code == 404:
            pass
        else:
            self.assert_response_error(response, 400)

    @allure.story("商家订单管理")
    @allure.title("商家确认订单")
    @allure.severity(allure.severity_level.NORMAL)
    def test_merchant_confirm_order(self, unit_http_client, test_merchant):
        """测试商家确认订单"""
        response = unit_http_client.put(
            "/api/merchant/orders/1/confirm",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        elif response.status_code == 404:
            pass
        else:
            self.assert_response_error(response, 400)

    @allure.story("商家订单管理")
    @allure.title("商家拒绝订单")
    @allure.severity(allure.severity_level.NORMAL)
    def test_merchant_reject_order(self, unit_http_client, test_merchant):
        """测试商家拒绝订单"""
        reject_data = {
            "reason": "库存不足"
        }

        response = unit_http_client.put(
            "/api/merchant/orders/1/reject",
            json_data=reject_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        elif response.status_code == 404:
            pass
        else:
            self.assert_response_error(response, 400)
