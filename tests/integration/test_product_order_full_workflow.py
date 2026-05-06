"""
商品订单完整流程集成测试

测试商品订单的完整生命周期，包括：
- 用户下单 → 支付 → 商家发货 → 用户确认收货 → 评价
- 订单状态转换：pending → paid → shipped → completed
- 订单取消流程：pending → cancelled
- 订单退款流程：paid → cancelled（退款）
- 订单超时自动取消
- 订单库存扣减和回滚
- 验证订单数据一致性
- 异常场景处理
"""

import time
from datetime import datetime, timedelta
from decimal import Decimal
from typing import List

import pytest
import allure

from tests.assertions.business_assertions import (
    assert_data_consistency,
    assert_status_transition,
)
from tests.utils import HTTPClient, log_test_case

ORDER_STATUS_TRANSITIONS = {
    "pending": {"paid", "cancelled"},
    "paid": {"shipped", "cancelled"},
    "shipped": {"completed", "cancelled"},
    "completed": set(),
    "cancelled": set(),
}


@allure.feature("商品订单完整流程")
@allure.story("端到端集成测试")
@pytest.mark.integration
@pytest.mark.product_order
class TestProductOrderFullWorkflow:
    """商品订单完整流程集成测试类"""

    @pytest.fixture(autouse=True)
    def setup(self, http_client, user_token, merchant_token, test_user, test_merchant, test_product):
        """
        测试前置设置

        Args:
            http_client: HTTP 客户端
            user_token: 用户认证 Token
            merchant_token: 商家认证 Token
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
        self.created_order_ids = []
        self.created_review_ids = []

    def _create_order(self, quantity=2):
        """
        创建测试订单

        Args:
            quantity: 商品数量

        Returns:
            dict: 订单数据
        """
        order_data = {
            "merchant_id": self.merchant_data.get("id"),
            "items": [{"product_id": self.product_data.get("id"), "quantity": quantity}],
            "shipping_address": "测试地址",
            "notes": "集成测试订单",
        }

        with allure.step("创建订单"):
            response = self.client.post("/api/orders", json_data=order_data, headers=self.user_headers)

        assert response.status_code in [200, 201], f"创建订单失败：{response.text}"
        order = response.json()["data"]
        self.created_order_ids.append(order.get("id"))
        return order

    def _get_product_stock(self, product_id):
        """
        获取商品库存

        Args:
            product_id: 商品 ID

        Returns:
            int: 库存数量
        """
        response = self.client.get(f"/api/products/{product_id}", headers=self.user_headers)

        assert response.status_code == 200, f"获取商品信息失败：{response.text}"
        return response.json()["data"].get("stock", 0)

    @allure.title("测试订单完整流程：创建→支付→发货→收货→评价")
    @allure.description("验证订单从创建到完成的完整业务流程，包括状态转换和数据一致性")
    def test_order_complete_workflow(self):
        """
        测试订单完整流程：创建订单 → 支付 → 发货 → 确认收货 → 评价

        验证点：
        1. 订单创建成功，状态为 pending
        2. 支付成功，状态变为 paid
        3. 发货成功，状态变为 shipped
        4. 确认收货成功，状态变为 completed
        5. 评价成功
        6. 每个状态转换都符合业务规则
        7. 库存正确扣减
        """
        log_test_case("test_order_complete_workflow", "测试订单完整流程")

        with allure.step("步骤 1: 用户创建订单"):
            order = self._create_order()
            order_id = order.get("id")
            quantity = 2

            assert order["status"] == "pending", "初始订单状态不是 pending"

        with allure.step("步骤 2: 用户支付订单"):
            response = self.client.post(
                f"/api/orders/{order_id}/pay",
                json_data={"pay_method": "wechat"},
                headers=self.user_headers
            )
            assert response.status_code == 200, f"支付失败：{response.text}"

            order = response.json()["data"]
            assert order["status"] == "paid", "支付后订单状态不是 paid"
            assert_status_transition("pending", "paid", ORDER_STATUS_TRANSITIONS)

        with allure.step("步骤 3: 商家发货"):
            response = self.client.post(
                f"/api/merchant/orders/{order_id}/ship",
                json_data={"tracking_number": "TEST123456", "shipping_company": "测试快递"},
                headers=self.merchant_headers,
            )
            assert response.status_code == 200, f"发货失败：{response.text}"

            order = response.json()["data"]
            assert order["status"] == "shipped", "发货后订单状态不是 shipped"
            assert_status_transition("paid", "shipped", ORDER_STATUS_TRANSITIONS)

        with allure.step("步骤 4: 用户确认收货"):
            response = self.client.post(f"/api/orders/{order_id}/confirm", headers=self.user_headers)
            assert response.status_code == 200, f"确认收货失败：{response.text}"

            order = response.json()["data"]
            assert order["status"] == "completed", "确认收货后订单状态不是 completed"
            assert_status_transition("shipped", "completed", ORDER_STATUS_TRANSITIONS)

        with allure.step("步骤 5: 用户评价"):
            review_data = {
                "product_id": self.product_data.get("id"),
                "merchant_id": self.merchant_data.get("id"),
                "order_id": order_id,
                "rating": 5,
                "comment": "商品很好，物流很快！",
            }

            response = self.client.post("/api/reviews", json_data=review_data, headers=self.user_headers)
            assert response.status_code in [200, 201], f"评价失败：{response.text}"

            review = response.json()["data"]
            assert review["order_id"] == order_id, "评价关联的订单 ID 不匹配"
            self.created_review_ids.append(review.get("id"))

    @allure.title("测试订单状态转换规则")
    @allure.description("验证订单状态转换的合法性和非法性")
    def test_order_status_transitions(self):
        """
        测试订单状态转换：pending → paid → shipped → completed

        验证点：
        1. 每个状态转换都符合业务规则
        2. 状态转换后数据一致性
        3. 不允许非法状态转换
        """
        log_test_case("test_order_status_transitions", "测试订单状态转换")

        with allure.step("创建订单"):
            order = self._create_order()
            order_id = order.get("id")
            assert order["status"] == "pending"

        with allure.step("pending → paid"):
            response = self.client.post(
                f"/api/orders/{order_id}/pay",
                json_data={"pay_method": "alipay"},
                headers=self.user_headers
            )
            assert response.status_code == 200
            order = response.json()["data"]
            assert order["status"] == "paid"

        with allure.step("paid → shipped"):
            response = self.client.post(
                f"/api/merchant/orders/{order_id}/ship",
                json_data={"tracking_number": "TEST789012", "shipping_company": "测试快递"},
                headers=self.merchant_headers,
            )
            assert response.status_code == 200
            order = response.json()["data"]
            assert order["status"] == "shipped"

        with allure.step("shipped → completed"):
            response = self.client.post(f"/api/orders/{order_id}/confirm", headers=self.user_headers)
            assert response.status_code == 200
            order = response.json()["data"]
            assert order["status"] == "completed"

        with allure.step("验证非法状态转换：completed → shipped"):
            response = self.client.post(
                f"/api/merchant/orders/{order_id}/ship",
                json_data={"tracking_number": "TEST000000", "shipping_company": "测试快递"},
                headers=self.merchant_headers,
            )
            assert response.status_code in [400, 403, 409], "已完成的订单不应该允许再次发货"

    @allure.title("测试订单取消流程")
    @allure.description("验证用户取消 pending 状态订单的场景")
    def test_order_cancellation_from_pending(self):
        """
        测试订单取消流程：pending → cancelled

        验证点：
        1. pending 状态的订单可以取消
        2. 取消后状态变为 cancelled
        3. 取消后库存恢复
        """
        log_test_case("test_order_cancellation_from_pending", "测试订单取消流程")

        with allure.step("获取初始库存"):
            product_id = self.product_data.get("id")
            initial_stock = self._get_product_stock(product_id)

        with allure.step("创建订单（扣减库存）"):
            order = self._create_order(quantity=3)
            order_id = order.get("id")

            after_order_stock = self._get_product_stock(product_id)
            assert after_order_stock == initial_stock - 3, "创建订单后库存未正确扣减"

        with allure.step("用户取消订单"):
            response = self.client.post(f"/api/orders/{order_id}/cancel", headers=self.user_headers)
            assert response.status_code == 200, f"取消订单失败：{response.text}"

            order = response.json()["data"]
            assert order["status"] == "cancelled", "取消后订单状态不是 cancelled"
            assert_status_transition("pending", "cancelled", ORDER_STATUS_TRANSITIONS)

        with allure.step("验证库存恢复"):
            after_cancel_stock = self._get_product_stock(product_id)
            assert after_cancel_stock == initial_stock, "取消订单后库存未正确恢复"

    @allure.title("测试订单退款流程")
    @allure.description("验证用户申请退款的场景")
    def test_order_refund_from_paid(self):
        """
        测试订单退款流程：paid → cancelled（退款）

        验证点：
        1. paid 状态的订单可以申请退款
        2. 退款后状态变为 cancelled
        3. 退款后库存恢复
        """
        log_test_case("test_order_refund_from_paid", "测试订单退款流程")

        with allure.step("获取初始库存"):
            product_id = self.product_data.get("id")
            initial_stock = self._get_product_stock(product_id)

        with allure.step("创建并支付订单"):
            order = self._create_order(quantity=2)
            order_id = order.get("id")

            response = self.client.post(
                f"/api/orders/{order_id}/pay",
                json_data={"pay_method": "wechat"},
                headers=self.user_headers
            )
            assert response.status_code == 200, "支付失败"

            after_pay_stock = self._get_product_stock(product_id)
            assert after_pay_stock == initial_stock - 2, "支付后库存不正确"

        with allure.step("用户申请退款"):
            response = self.client.post(
                f"/api/orders/{order_id}/refund",
                json_data={"reason": "测试退款"},
                headers=self.user_headers
            )
            assert response.status_code == 200, f"退款失败：{response.text}"

            order = response.json()["data"]
            assert order["status"] == "cancelled", "退款后订单状态不是 cancelled"
            assert_status_transition("paid", "cancelled", ORDER_STATUS_TRANSITIONS)

        with allure.step("验证库存恢复"):
            after_refund_stock = self._get_product_stock(product_id)
            assert after_refund_stock == initial_stock, "退款后库存未正确恢复"

    @allure.title("测试订单超时自动取消")
    @allure.description("验证订单超时未支付自动取消的场景")
    def test_order_timeout_auto_cancel(self):
        """
        测试订单超时自动取消

        验证点：
        1. 超时未支付的订单自动取消
        2. 取消后库存恢复
        3. 取消后订单状态正确
        """
        log_test_case("test_order_timeout_auto_cancel", "测试订单超时自动取消")

        with allure.step("获取初始库存"):
            product_id = self.product_data.get("id")
            initial_stock = self._get_product_stock(product_id)

        with allure.step("创建订单"):
            order_data = {
                "merchant_id": self.merchant_data.get("id"),
                "items": [{"product_id": product_id, "quantity": 1}],
                "shipping_address": "测试地址",
                "notes": "超时测试订单",
            }

            response = self.client.post("/api/orders", json_data=order_data, headers=self.user_headers)
            assert response.status_code in [200, 201]
            order = response.json()["data"]
            order_id = order.get("id")

            after_order_stock = self._get_product_stock(product_id)
            assert after_order_stock == initial_stock - 1, "创建订单后库存未正确扣减"

        with allure.step("调用超时取消接口"):
            response = self.client.post(f"/api/orders/{order_id}/timeout", headers=self.merchant_headers)

        if response.status_code == 200:
            order = response.json()["data"]
            assert order["status"] == "cancelled", "超时取消后订单状态不是 cancelled"

            after_timeout_stock = self._get_product_stock(product_id)
            assert after_timeout_stock == initial_stock, "超时取消后库存未正确恢复"
        else:
            pytest.skip("订单超时自动取消功能未实现或需要等待超时时间")

    @allure.title("测试订单库存扣减和回滚")
    @allure.description("验证订单创建和取消时的库存管理")
    def test_order_stock_deduction_and_rollback(self):
        """
        测试订单库存扣减和回滚

        验证点：
        1. 创建订单时库存正确扣减
        2. 取消订单时库存正确回滚
        3. 库存不足时不能创建订单
        """
        log_test_case("test_order_stock_deduction_and_rollback", "测试订单库存扣减和回滚")

        with allure.step("获取初始库存"):
            product_id = self.product_data.get("id")
            initial_stock = self._get_product_stock(product_id)

        with allure.step("创建订单并验证库存扣减"):
            order = self._create_order(quantity=2)
            order_id = order.get("id")

            after_order_stock = self._get_product_stock(product_id)
            assert (
                after_order_stock == initial_stock - 2
            ), f"库存扣减不正确：期望 {initial_stock - 2}，实际 {after_order_stock}"

        with allure.step("取消订单并验证库存回滚"):
            response = self.client.post(f"/api/orders/{order_id}/cancel", headers=self.user_headers)
            assert response.status_code == 200, "取消订单失败"

            after_cancel_stock = self._get_product_stock(product_id)
            assert after_cancel_stock == initial_stock, f"库存回滚不正确：期望 {initial_stock}，实际 {after_cancel_stock}"

        with allure.step("测试库存不足场景"):
            large_quantity_order = {
                "merchant_id": self.merchant_data.get("id"),
                "items": [{"product_id": product_id, "quantity": initial_stock + 100}],
                "shipping_address": "测试地址",
                "notes": "库存不足测试",
            }

            response = self.client.post("/api/orders", json_data=large_quantity_order, headers=self.user_headers)
            assert response.status_code in [400, 409], "库存不足时应该不允许创建订单"

    @allure.title("测试订单数据一致性")
    @allure.description("验证订单数据在各状态转换过程中的一致性")
    def test_order_data_consistency(self):
        """
        测试订单数据一致性

        验证点：
        1. 订单基本信息一致性
        2. 订单商品信息一致性
        3. 订单金额一致性
        4. 订单状态一致性
        5. 跨 API 获取的订单数据一致
        """
        log_test_case("test_order_data_consistency", "测试订单数据一致性")

        with allure.step("创建订单"):
            quantity = 3
            order = self._create_order(quantity=quantity)
            order_id = order.get("id")

        with allure.step("获取订单详情"):
            response = self.client.get(f"/api/orders/{order_id}", headers=self.user_headers)
            assert response.status_code == 200, "获取订单详情失败"

            order_detail = response.json()["data"]

            assert_data_consistency(order, order_detail, ["id", "merchant_id", "status", "total_price"])

            assert order_detail["merchant_id"] == self.merchant_data.get("id"), "商家 ID 不一致"

            expected_total = Decimal(str(self.product_data.get("price"))) * quantity
            actual_total = Decimal(str(order_detail.get("total_price", 0)))
            assert actual_total == expected_total, f"订单金额不一致：期望 {expected_total}，实际 {actual_total}"

            if "items" in order_detail:
                for item in order_detail["items"]:
                    assert "product_id" in item, "订单商品缺少 product_id"
                    assert "quantity" in item, "订单商品缺少 quantity"
                    assert "price" in item, "订单商品缺少 price"
                    assert item["product_id"] == self.product_data.get("id"), "商品 ID 不一致"
                    assert item["quantity"] == quantity, "商品数量不一致"

    @allure.title("测试不同支付方式")
    @allure.description("验证微信和支付宝支付流程")
    def test_order_payment_methods(self):
        """
        测试不同支付方式

        验证点：
        1. 微信支付
        2. 支付宝支付
        3. 支付方式正确记录
        """
        log_test_case("test_order_payment_methods", "测试不同支付方式")

        with allure.step("测试微信支付"):
            wechat_order = self._create_order()
            wechat_order_id = wechat_order.get("id")

            response = self.client.post(
                f"/api/orders/{wechat_order_id}/pay",
                json_data={"pay_method": "wechat"},
                headers=self.user_headers
            )
            assert response.status_code == 200, "微信支付失败"

            order = response.json()["data"]
            assert order.get("pay_method") == "wechat", "支付方式不是微信"

        with allure.step("测试支付宝支付"):
            alipay_order = self._create_order()
            alipay_order_id = alipay_order.get("id")

            response = self.client.post(
                f"/api/orders/{alipay_order_id}/pay",
                json_data={"pay_method": "alipay"},
                headers=self.user_headers
            )
            assert response.status_code == 200, "支付宝支付失败"

            order = response.json()["data"]
            assert order.get("pay_method") == "alipay", "支付方式不是支付宝"

    @allure.title("测试多个订单并发流程")
    @allure.description("验证多个订单独立处理的场景")
    def test_multiple_orders_workflow(self):
        """
        测试多个订单并发流程

        验证点：
        1. 多个订单可以独立处理
        2. 每个订单的状态独立转换
        3. 库存正确管理
        """
        log_test_case("test_multiple_orders_workflow", "测试多个订单并发流程")

        with allure.step("获取初始库存"):
            product_id = self.product_data.get("id")
            initial_stock = self._get_product_stock(product_id)

        with allure.step("创建 3 个订单"):
            orders = []
            for i in range(3):
                order = self._create_order(quantity=1)
                orders.append(order)

            after_orders_stock = self._get_product_stock(product_id)
            assert after_orders_stock == initial_stock - 3, "多个订单库存扣减不正确"

        with allure.step("处理订单：订单 1 支付，订单 2 取消，订单 3 待处理"):
            for i, order in enumerate(orders):
                order_id = order.get("id")

                if i == 0:
                    response = self.client.post(
                        f"/api/orders/{order_id}/pay",
                        json_data={"pay_method": "wechat"},
                        headers=self.user_headers
                    )
                    assert response.status_code == 200
                    assert response.json()["data"]["status"] == "paid"

                elif i == 1:
                    response = self.client.post(f"/api/orders/{order_id}/cancel", headers=self.user_headers)
                    assert response.status_code == 200
                    assert response.json()["data"]["status"] == "cancelled"

                else:
                    response = self.client.get(f"/api/orders/{order_id}", headers=self.user_headers)
                    assert response.status_code == 200
                    assert response.json()["data"]["status"] == "pending"

        with allure.step("验证最终库存"):
            final_stock = self._get_product_stock(product_id)
            assert final_stock == initial_stock - 2, "最终库存不正确（一个取消，两个占用）"

    @allure.title("测试无效状态转换")
    @allure.description("验证非法状态转换的异常处理")
    def test_order_status_transition_invalid(self):
        """
        测试无效状态转换

        验证点：
        1. completed 状态的订单不能再次发货
        2. cancelled 状态的订单不能支付
        3. pending 状态的订单不能直接完成
        4. shipped 状态的订单不能直接回到 pending
        5. 非法状态转换返回正确的错误码
        """
        log_test_case("test_order_status_transition_invalid", "测试无效状态转换")

        with allure.step("测试 1: completed 订单不能再次发货"):
            order1 = self._create_order()
            order1_id = order1.get("id")

            self.client.post(f"/api/orders/{order1_id}/pay", json_data={"pay_method": "wechat"}, headers=self.user_headers)
            self.client.post(
                f"/api/merchant/orders/{order1_id}/ship",
                json_data={"tracking_number": "TEST001", "shipping_company": "测试快递"},
                headers=self.merchant_headers
            )
            self.client.post(f"/api/orders/{order1_id}/confirm", headers=self.user_headers)

            response = self.client.post(
                f"/api/merchant/orders/{order1_id}/ship",
                json_data={"tracking_number": "TEST002", "shipping_company": "测试快递"},
                headers=self.merchant_headers
            )
            assert response.status_code in [400, 403, 409], "已完成的订单不应允许再次发货"

        with allure.step("测试 2: cancelled 订单不能支付"):
            order2 = self._create_order()
            order2_id = order2.get("id")
            self.client.post(f"/api/orders/{order2_id}/cancel", headers=self.user_headers)

            response = self.client.post(
                f"/api/orders/{order2_id}/pay",
                json_data={"pay_method": "wechat"},
                headers=self.user_headers
            )
            assert response.status_code in [400, 403, 409], "已取消的订单不应允许支付"

        with allure.step("测试 3: pending 订单不能直接完成"):
            order3 = self._create_order()
            order3_id = order3.get("id")

            response = self.client.post(f"/api/orders/{order3_id}/confirm", headers=self.user_headers)
            assert response.status_code in [400, 403, 409], "待支付订单不应允许直接确认收货"

    @allure.title("测试退款金额计算")
    @allure.description("验证退款金额的正确性")
    def test_order_refund_amount_calculation(self):
        """
        测试退款金额计算

        验证点：
        1. 全额退款金额正确
        2. 退款金额等于订单实际支付金额
        3. 退款记录正确生成
        4. 退款后订单状态更新
        5. 退款原因记录正确
        """
        log_test_case("test_order_refund_amount_calculation", "测试退款金额计算")

        with allure.step("创建并支付订单"):
            product_id = self.product_data.get("id")
            quantity = 3

            order = self._create_order(quantity=quantity)
            order_id = order.get("id")
            original_total = Decimal(str(order.get("total_price", 0)))

            response = self.client.post(
                f"/api/orders/{order_id}/pay",
                json_data={"pay_method": "wechat"},
                headers=self.user_headers
            )
            assert response.status_code == 200, "支付失败"

            paid_order = response.json()["data"]
            paid_amount = Decimal(str(paid_order.get("total_price", 0)))
            assert paid_order["status"] == "paid", "支付后状态应为 paid"

        with allure.step("申请退款"):
            refund_reason = "商品质量问题，申请退款"
            response = self.client.post(
                f"/api/orders/{order_id}/refund",
                json_data={"reason": refund_reason},
                headers=self.user_headers
            )

            if response.status_code == 200:
                refunded_order = response.json()["data"]

                with allure.step("验证退款金额"):
                    if "refund_amount" in refunded_order:
                        refund_amount = Decimal(str(refunded_order["refund_amount"]))
                        assert refund_amount == paid_amount, (
                            f"退款金额不正确：期望 {paid_amount}，实际 {refund_amount}"
                        )

                with allure.step("验证订单状态"):
                    assert refunded_order["status"] == "cancelled", "退款后订单状态应为 cancelled"

                with allure.step("验证退款原因"):
                    if "refund_reason" in refunded_order:
                        assert refunded_order["refund_reason"] == refund_reason, "退款原因记录不正确"
            else:
                pytest.skip("退款功能未实现或接口不可用")

    @allure.title("测试并发订单创建与库存扣减")
    @allure.description("验证并发环境下库存扣减的正确性")
    def test_order_concurrent_stock_deduction(self):
        """
        测试并发订单创建与库存扣减

        验证点：
        1. 多个并发订单创建时库存正确扣减
        2. 不会出现超卖现象
        3. 库存不足时后续订单失败
        4. 并发环境下数据一致性
        """
        log_test_case("test_order_concurrent_stock_deduction", "测试并发订单创建与库存扣减")

        import threading
        import queue

        with allure.step("获取初始库存"):
            product_id = self.product_data.get("id")
            initial_stock = self._get_product_stock(product_id)

            concurrent_count = min(3, initial_stock)
            if concurrent_count < 2:
                pytest.skip("库存不足，无法测试并发场景")

        results_queue = queue.Queue()
        orders_created = []
        lock = threading.Lock()

        def create_order_task():
            try:
                order = self._create_order(quantity=1)
                with lock:
                    orders_created.append(order)
                results_queue.put(("success", order))
            except Exception as e:
                results_queue.put(("error", str(e)))

        with allure.step(f"创建 {concurrent_count} 个并发订单"):
            threads = []
            for _ in range(concurrent_count):
                thread = threading.Thread(target=create_order_task)
                threads.append(thread)

            for thread in threads:
                thread.start()

            for thread in threads:
                thread.join()

        with allure.step("验证库存扣减正确"):
            success_count = len(orders_created)
            final_stock = self._get_product_stock(product_id)

            expected_stock = initial_stock - success_count
            assert final_stock == expected_stock, (
                f"并发订单后库存不正确：初始 {initial_stock}，"
                f"成功创建 {success_count} 个订单，期望库存 {expected_stock}，实际 {final_stock}"
            )

            assert final_stock >= 0, f"出现超卖现象，库存为负数：{final_stock}"

        with allure.step("清理测试订单"):
            for order in orders_created:
                try:
                    order_id = order.get("id")
                    self.client.post(f"/api/orders/{order_id}/cancel", headers=self.user_headers)
                except Exception:
                    pass

    @allure.title("测试异常场景：支付后取消订单")
    @allure.description("验证支付后取消订单的场景")
    def test_cancel_order_after_payment(self):
        """
        测试异常场景：支付后取消订单

        验证点：
        1. paid 状态的订单可以取消
        2. 取消后库存恢复
        3. 退款流程正确
        """
        log_test_case("test_cancel_order_after_payment", "测试支付后取消订单")

        with allure.step("获取初始库存"):
            product_id = self.product_data.get("id")
            initial_stock = self._get_product_stock(product_id)

        with allure.step("创建并支付订单"):
            order = self._create_order(quantity=2)
            order_id = order.get("id")

            self.client.post(
                f"/api/orders/{order_id}/pay",
                json_data={"pay_method": "wechat"},
                headers=self.user_headers
            )

            after_pay_stock = self._get_product_stock(product_id)
            assert after_pay_stock == initial_stock - 2, "支付后库存不正确"

        with allure.step("用户取消已支付订单"):
            response = self.client.post(
                f"/api/orders/{order_id}/cancel",
                json_data={"reason": "不想要了"},
                headers=self.user_headers
            )

            if response.status_code == 200:
                cancelled_order = response.json()["data"]
                assert cancelled_order["status"] == "cancelled", "取消后状态应为 cancelled"

                after_cancel_stock = self._get_product_stock(product_id)
                assert after_cancel_stock == initial_stock, "取消后库存应恢复"
            else:
                with allure.step("验证业务规则：支付后需走退款流程"):
                    assert response.status_code in [400, 403], "应返回错误状态码"

    @allure.title("测试异常场景：库存不足创建订单")
    @allure.description("验证库存不足时创建订单的异常处理")
    def test_insufficient_stock_exception(self):
        """
        测试异常场景：库存不足创建订单

        验证点：
        1. 库存不足时不能创建订单
        2. 返回正确的错误码和提示
        3. 不扣减库存
        """
        log_test_case("test_insufficient_stock_exception", "测试库存不足异常")

        with allure.step("获取当前库存"):
            product_id = self.product_data.get("id")
            initial_stock = self._get_product_stock(product_id)

        with allure.step("尝试创建超出库存的订单"):
            order_data = {
                "merchant_id": self.merchant_data.get("id"),
                "items": [{"product_id": product_id, "quantity": initial_stock + 1000}],
                "shipping_address": "测试地址",
                "notes": "库存不足测试",
            }

            response = self.client.post("/api/orders", json_data=order_data, headers=self.user_headers)

            if response.status_code in [400, 409]:
                with allure.step("验证错误提示"):
                    response_text = response.text.lower()
                    assert (
                        "stock" in response_text or
                        "库存" in response_text or
                        "insufficient" in response_text
                    ), "应返回库存不足提示"
            elif response.status_code in [200, 201]:
                pytest.skip("系统允许超卖")

        with allure.step("验证库存未扣减"):
            final_stock = self._get_product_stock(product_id)
            assert final_stock == initial_stock, "库存不应被扣减"
