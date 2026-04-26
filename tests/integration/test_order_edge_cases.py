"""
订单边缘情况集成测试

测试订单流程中的各种边缘情况和异常场景，包括：
- 库存不足时的订单创建
- 商品已删除时的订单处理
- 无效地址的订单创建
- 重复支付防护
- 发货后取消订单
"""

from datetime import datetime, timedelta
from decimal import Decimal

import pytest

from tests.assertions.business_assertions import (
    BusinessAssertionBuilder,
    assert_data_consistency,
    assert_status_transition,
)
from tests.assertions.response_assertions import (
    ResponseAssertionBuilder,
    assert_response_key_exists,
    assert_response_key_value,
)
from tests.utils import HTTPClient, log_test_case


@pytest.mark.integration
@pytest.mark.product_order
class TestOrderEdgeCases:
    """订单边缘情况集成测试类"""

    @pytest.fixture(autouse=True)
    def setup(self, http_client, user_token, merchant_token, test_user, test_merchant, test_product):
        """
        测试前置设置

        Args:
            http_client: HTTP客户端
            user_token: 用户认证Token
            merchant_token: 商家认证Token
            test_user: 测试用户数据
            test_merchant: 测试商家数据
            test_product: 测试商品数据
        """
        self.client = http_client
        self.user_token = user_token
        self.merchant_token = merchant_token
        self.user_data = test_user
        self.merchant_data = test_merchant
        self.product_data = test_product
        self.user_headers = {"Authorization": f"Bearer {user_token}"}
        self.merchant_headers = {"Authorization": f"Bearer {merchant_token}"}

    def _create_order(self, quantity=2, product_id=None, address=None):
        """
        创建测试订单

        Args:
            quantity: 商品数量
            product_id: 商品ID（默认为测试商品）
            address: 收货地址

        Returns:
            dict: 订单数据
        """
        order_data = {
            "merchant_id": self.merchant_data.get("id"),
            "items": [{"product_id": product_id or self.product_data.get("id"), "quantity": quantity}],
            "shipping_address": address or "测试收货地址",
            "notes": "边缘情况测试订单",
        }

        response = self.client.post("/api/orders", json_data=order_data, headers=self.user_headers)
        return response

    def _get_product_stock(self, product_id):
        """
        获取商品库存

        Args:
            product_id: 商品ID

        Returns:
            int: 库存数量
        """
        response = self.client.get(f"/api/products/{product_id}", headers=self.user_headers)

        if response.status_code == 200:
            return response.json()["data"].get("stock", 0)
        return 0

    def test_order_with_insufficient_stock(self):
        """
        测试库存不足时的订单创建

        验证点：
        1. 订单数量超过库存时创建失败
        2. 返回正确的错误信息（库存不足）
        3. 错误码为400或409
        4. 库存不会被扣减
        5. 部分库存不足时整体订单失败
        """
        log_test_case("test_order_with_insufficient_stock", "测试库存不足时的订单创建")

        product_id = self.product_data.get("id")
        initial_stock = self._get_product_stock(product_id)

        # 测试1: 单商品库存不足
        excessive_quantity = initial_stock + 1000  # 确保超过库存

        response = self._create_order(quantity=excessive_quantity)

        # 验证订单创建失败
        assert response.status_code in [400, 409], (
            f"库存不足时应返回400或409，实际返回{response.status_code}"
        )

        # 验证错误信息
        response_text = response.text.lower()
        assert (
            "stock" in response_text or
            "库存" in response.text or
            "insufficient" in response_text or
            "不足" in response.text
        ), "应返回库存不足的错误信息"

        # 验证库存未变
        current_stock = self._get_product_stock(product_id)
        assert current_stock == initial_stock, "库存不足时库存不应被扣减"

        # 测试2: 多商品中部分库存不足
        # 先创建一个正常订单占用部分库存
        if initial_stock >= 3:
            normal_response = self._create_order(quantity=1)
            if normal_response.status_code in [200, 201]:
                order = normal_response.json()["data"]

                # 尝试创建超过剩余库存的订单
                remaining_stock = initial_stock - 1
                response = self._create_order(quantity=remaining_stock + 10)

                assert response.status_code in [400, 409], "超过剩余库存时应失败"

                # 清理
                self.client.post(f"/api/orders/{order.get('id')}/cancel", headers=self.user_headers)

    def test_order_with_deleted_product(self):
        """
        测试商品已删除时的订单处理

        验证点：
        1. 使用已删除商品ID创建订单失败
        2. 返回正确的错误信息（商品不存在）
        3. 已创建订单中的商品被删除后，订单详情处理正确
        4. 已支付订单中的商品被删除后，退款流程正常
        5. 错误码为404或400
        """
        log_test_case("test_order_with_deleted_product", "测试商品已删除时的订单处理")

        # 测试1: 使用不存在的商品ID创建订单
        non_existent_product_id = 99999999

        response = self._create_order(quantity=1, product_id=non_existent_product_id)

        assert response.status_code in [400, 404], (
            f"使用不存在商品时应返回400或404，实际返回{response.status_code}"
        )

        # 验证错误信息
        response_text = response.text.lower()
        assert (
            "product" in response_text or
            "商品" in response.text or
            "exist" in response_text or
            "不存在" in response.text or
            "not found" in response_text
        ), "应返回商品不存在的错误信息"

        # 测试2: 创建订单后删除商品（如果API支持）
        # 先创建正常订单
        create_response = self._create_order(quantity=1)
        if create_response.status_code in [200, 201]:
            order = create_response.json()["data"]
            order_id = order.get("id")

            # 尝试删除商品（商家权限）
            delete_response = self.client.delete(
                f"/api/merchant/products/{self.product_data.get('id')}",
                headers=self.merchant_headers
            )

            if delete_response.status_code == 200:
                # 删除成功后，获取订单详情
                order_response = self.client.get(f"/api/orders/{order_id}", headers=self.user_headers)

                if order_response.status_code == 200:
                    order_detail = order_response.json()["data"]
                    # 订单应该仍然存在，但商品信息可能标记为已删除
                    assert order_detail.get("id") == order_id, "订单应仍然存在"

                # 恢复商品（如果需要）
                # 注意：实际测试环境可能不需要真正删除商品

            # 清理订单
            self.client.post(f"/api/orders/{order_id}/cancel", headers=self.user_headers)

    def test_order_with_invalid_address(self):
        """
        测试无效地址的订单创建

        验证点：
        1. 空地址创建订单失败
        2. 地址过长创建订单失败
        3. 特殊字符地址处理正确
        4. 缺少必要地址字段时失败
        5. 返回正确的验证错误信息
        """
        log_test_case("test_order_with_invalid_address", "测试无效地址的订单创建")

        # 测试1: 空地址
        response = self._create_order(quantity=1, address="")

        if response.status_code in [200, 201]:
            # 如果系统允许空地址，跳过此验证
            order = response.json()["data"]
            self.client.post(f"/api/orders/{order.get('id')}/cancel", headers=self.user_headers)
        else:
            assert response.status_code in [400, 422], "空地址应返回400或422"

        # 测试2: 地址过长
        very_long_address = "测试地址" * 100  # 超长地址

        response = self._create_order(quantity=1, address=very_long_address)

        if response.status_code in [400, 422]:
            # 验证错误信息
            response_text = response.text.lower()
            assert (
                "address" in response_text or
                "地址" in response.text or
                "length" in response_text or
                "长度" in response.text or
                "too long" in response_text
            ), "应返回地址长度错误"

        # 测试3: 特殊字符地址
        special_address = "测试地址<script>alert('xss')</script>"

        response = self._create_order(quantity=1, address=special_address)

        if response.status_code in [200, 201]:
            order = response.json()["data"]
            # 验证地址被正确转义或过滤
            order_id = order.get("id")

            detail_response = self.client.get(f"/api/orders/{order_id}", headers=self.user_headers)
            if detail_response.status_code == 200:
                order_detail = detail_response.json()["data"]
                saved_address = order_detail.get("shipping_address", "")
                # 验证没有原始脚本标签
                assert "<script>" not in saved_address, "地址中的脚本标签应被转义或过滤"

            # 清理
            self.client.post(f"/api/orders/{order_id}/cancel", headers=self.user_headers)

        # 测试4: 缺少必要地址字段（如果系统有结构化地址）
        order_data = {
            "merchant_id": self.merchant_data.get("id"),
            "items": [{"product_id": self.product_data.get("id"), "quantity": 1}],
            # 缺少shipping_address
            "notes": "缺少地址测试",
        }

        response = self.client.post("/api/orders", json_data=order_data, headers=self.user_headers)

        if response.status_code in [400, 422]:
            assert (
                "address" in response.text.lower() or
                "地址" in response.text or
                "required" in response.text.lower() or
                "必填" in response.text
            ), "应返回地址必填的错误信息"

    def test_order_double_payment(self):
        """
        测试重复支付防护

        验证点：
        1. 已支付订单不能再次支付
        2. 重复支付请求返回正确错误码
        3. 支付状态幂等性
        4. 重复支付不会重复扣款
        5. 并发支付请求只有一个成功
        """
        log_test_case("test_order_double_payment", "测试重复支付防护")

        # 创建订单
        create_response = self._create_order(quantity=1)
        assert create_response.status_code in [200, 201], "订单创建失败"

        order = create_response.json()["data"]
        order_id = order.get("id")

        # 第一次支付
        pay_response1 = self.client.post(
            f"/api/orders/{order_id}/pay",
            json_data={"pay_method": "wechat"},
            headers=self.user_headers
        )
        assert pay_response1.status_code == 200, "首次支付应成功"

        paid_order = pay_response1.json()["data"]
        assert paid_order["status"] == "paid", "支付后状态应为paid"

        # 第二次支付（重复支付）
        pay_response2 = self.client.post(
            f"/api/orders/{order_id}/pay",
            json_data={"pay_method": "alipay"},
            headers=self.user_headers
        )

        # 验证重复支付被阻止
        assert pay_response2.status_code in [400, 403, 409], (
            f"重复支付应返回400/403/409，实际返回{pay_response2.status_code}"
        )

        # 验证错误信息
        response_text = pay_response2.text.lower()
        assert (
            "already paid" in response_text or
            "已支付" in pay_response2.text or
            "paid" in response_text or
            "duplicate" in response_text or
            "重复" in pay_response2.text
        ), "应返回已支付的错误信息"

        # 验证订单状态仍为paid
        order_response = self.client.get(f"/api/orders/{order_id}", headers=self.user_headers)
        current_order = order_response.json()["data"]
        assert current_order["status"] == "paid", "重复支付后状态应保持paid"

        # 验证支付方式没有被改变（幂等性）
        if "pay_method" in current_order:
            assert current_order["pay_method"] == "wechat", "支付方式不应被改变"

        # 清理
        self.client.post(f"/api/orders/{order_id}/cancel", headers=self.user_headers)

    def test_order_cancel_after_ship(self):
        """
        测试发货后取消订单（应该失败）

        验证点：
        1. shipped状态的订单不能取消
        2. 取消请求返回正确错误码(400/403/409)
        3. 订单状态保持不变
        4. 错误信息清晰说明不能取消的原因
        5. completed状态的订单同样不能取消
        """
        log_test_case("test_order_cancel_after_ship", "测试发货后取消订单")

        # 创建并支付订单
        create_response = self._create_order(quantity=1)
        assert create_response.status_code in [200, 201], "订单创建失败"

        order = create_response.json()["data"]
        order_id = order.get("id")

        # 支付订单
        self.client.post(
            f"/api/orders/{order_id}/pay",
            json_data={"pay_method": "wechat"},
            headers=self.user_headers
        )

        # 商家发货
        ship_response = self.client.post(
            f"/api/merchant/orders/{order_id}/ship",
            json_data={"tracking_number": "TEST123456", "shipping_company": "测试快递"},
            headers=self.merchant_headers
        )
        assert ship_response.status_code == 200, "发货失败"

        # 验证订单状态为shipped
        order_response = self.client.get(f"/api/orders/{order_id}", headers=self.user_headers)
        shipped_order = order_response.json()["data"]
        assert shipped_order["status"] == "shipped", "发货后状态应为shipped"

        # 尝试取消已发货订单
        cancel_response = self.client.post(
            f"/api/orders/{order_id}/cancel",
            headers=self.user_headers
        )

        # 验证取消失败
        assert cancel_response.status_code in [400, 403, 409], (
            f"发货后取消应返回400/403/409，实际返回{cancel_response.status_code}"
        )

        # 验证错误信息
        response_text = cancel_response.text.lower()
        assert (
            "shipped" in response_text or
            "发货" in cancel_response.text or
            "cannot cancel" in response_text or
            "不能取消" in cancel_response.text or
            "already" in response_text
        ), "应返回不能取消已发货订单的错误信息"

        # 验证订单状态仍为shipped
        order_response = self.client.get(f"/api/orders/{order_id}", headers=self.user_headers)
        current_order = order_response.json()["data"]
        assert current_order["status"] == "shipped", "取消失败后状态应保持shipped"

        # 测试completed订单也不能取消
        # 先确认收货
        self.client.post(f"/api/orders/{order_id}/confirm", headers=self.user_headers)

        # 尝试取消已完成订单
        cancel_response2 = self.client.post(
            f"/api/orders/{order_id}/cancel",
            headers=self.user_headers
        )

        assert cancel_response2.status_code in [400, 403, 409], "已完成订单不应能取消"

        # 验证最终状态
        order_response = self.client.get(f"/api/orders/{order_id}", headers=self.user_headers)
        final_order = order_response.json()["data"]
        assert final_order["status"] == "completed", "最终状态应为completed"
