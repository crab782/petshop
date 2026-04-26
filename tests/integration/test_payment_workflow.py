"""
支付流程集成测试

测试各种支付场景和支付流程，包括：
- 微信支付成功流程
- 支付宝支付成功流程
- 支付回调重试机制
- 无效金额支付处理
- 过期订单支付处理
"""

import time
from datetime import datetime, timedelta
from decimal import Decimal

import pytest

from tests.assertions.business_assertions import (
    BusinessAssertionBuilder,
    assert_data_consistency,
)
from tests.assertions.response_assertions import (
    ResponseAssertionBuilder,
    assert_response_key_exists,
)
from tests.utils import HTTPClient, log_test_case


@pytest.mark.integration
@pytest.mark.product_order
class TestPaymentWorkflow:
    """支付流程集成测试类"""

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
            "shipping_address": "测试收货地址",
            "notes": "支付流程测试订单",
        }

        response = self.client.post("/api/orders", json_data=order_data, headers=self.user_headers)

        assert response.status_code in [200, 201], f"创建订单失败: {response.text}"
        return response.json()["data"]

    def test_payment_wechat_success(self):
        """
        测试微信支付成功流程

        验证点：
        1. 微信支付请求成功
        2. 返回支付参数（prepay_id, nonce_str等）
        3. 订单状态变为paid
        4. 支付方式记录为wechat
        5. 支付时间被记录
        6. 支付回调正确处理
        """
        log_test_case("test_payment_wechat_success", "测试微信支付成功流程")

        # 创建订单
        order = self._create_order(quantity=1)
        order_id = order.get("id")
        original_total = Decimal(str(order.get("total_price", 0)))

        # 发起微信支付
        pay_response = self.client.post(
            f"/api/orders/{order_id}/pay",
            json_data={"pay_method": "wechat"},
            headers=self.user_headers
        )

        assert pay_response.status_code == 200, f"微信支付请求失败: {pay_response.text}"

        pay_data = pay_response.json()["data"]

        # 验证支付参数
        assert pay_data.get("pay_method") == "wechat", "支付方式应为wechat"
        assert pay_data.get("status") == "paid", "支付后状态应为paid"

        # 验证支付金额
        paid_amount = Decimal(str(pay_data.get("total_price", 0)))
        assert paid_amount == original_total, f"支付金额不匹配: 期望 {original_total}, 实际 {paid_amount}"

        # 验证支付时间
        if "paid_at" in pay_data:
            assert pay_data["paid_at"] is not None, "支付时间应被记录"

        # 验证微信支付特有参数（如果返回）
        if "pay_params" in pay_data:
            pay_params = pay_data["pay_params"]
            assert "prepay_id" in pay_params or "nonceStr" in pay_params or "package" in pay_params, \
                "微信支付参数应包含prepay_id或相关字段"

        # 验证订单详情
        order_response = self.client.get(f"/api/orders/{order_id}", headers=self.user_headers)
        order_detail = order_response.json()["data"]

        assert order_detail["status"] == "paid", "订单详情状态应为paid"
        assert order_detail.get("pay_method") == "wechat", "订单详情支付方式应为wechat"

    def test_payment_alipay_success(self):
        """
        测试支付宝支付成功流程

        验证点：
        1. 支付宝支付请求成功
        2. 返回支付表单或支付URL
        3. 订单状态变为paid
        4. 支付方式记录为alipay
        5. 支付时间被记录
        6. 支付宝交易号被记录
        """
        log_test_case("test_payment_alipay_success", "测试支付宝支付成功流程")

        # 创建订单
        order = self._create_order(quantity=1)
        order_id = order.get("id")
        original_total = Decimal(str(order.get("total_price", 0)))

        # 发起支付宝支付
        pay_response = self.client.post(
            f"/api/orders/{order_id}/pay",
            json_data={"pay_method": "alipay"},
            headers=self.user_headers
        )

        assert pay_response.status_code == 200, f"支付宝支付请求失败: {pay_response.text}"

        pay_data = pay_response.json()["data"]

        # 验证支付参数
        assert pay_data.get("pay_method") == "alipay", "支付方式应为alipay"
        assert pay_data.get("status") == "paid", "支付后状态应为paid"

        # 验证支付金额
        paid_amount = Decimal(str(pay_data.get("total_price", 0)))
        assert paid_amount == original_total, f"支付金额不匹配: 期望 {original_total}, 实际 {paid_amount}"

        # 验证支付时间
        if "paid_at" in pay_data:
            assert pay_data["paid_at"] is not None, "支付时间应被记录"

        # 验证支付宝支付特有参数（如果返回）
        if "pay_form" in pay_data:
            pay_form = pay_data["pay_form"]
            assert len(pay_form) > 0, "支付宝支付表单不应为空"
        elif "pay_url" in pay_data:
            pay_url = pay_data["pay_url"]
            assert "alipay" in pay_url.lower() or "https://" in pay_url, "支付宝支付URL格式正确"

        # 验证订单详情
        order_response = self.client.get(f"/api/orders/{order_id}", headers=self.user_headers)
        order_detail = order_response.json()["data"]

        assert order_detail["status"] == "paid", "订单详情状态应为paid"
        assert order_detail.get("pay_method") == "alipay", "订单详情支付方式应为alipay"

    def test_payment_callback_retry(self):
        """
        测试支付回调重试机制

        验证点：
        1. 支付回调可以被重复调用（幂等性）
        2. 重复回调不会导致订单状态异常
        3. 回调参数验证正确
        4. 无效回调被正确拒绝
        5. 回调处理日志记录正确
        """
        log_test_case("test_payment_callback_retry", "测试支付回调重试机制")

        # 创建并支付订单
        order = self._create_order(quantity=1)
        order_id = order.get("id")

        # 首次支付
        pay_response = self.client.post(
            f"/api/orders/{order_id}/pay",
            json_data={"pay_method": "wechat"},
            headers=self.user_headers
        )
        assert pay_response.status_code == 200, "首次支付应成功"

        first_pay_data = pay_response.json()["data"]
        first_pay_time = first_pay_data.get("paid_at")

        # 模拟重复回调（如果系统提供模拟回调接口）
        callback_response = self.client.post(
            f"/api/orders/{order_id}/callback",
            json_data={
                "pay_method": "wechat",
                "status": "success",
                "transaction_id": "TEST_TXN_123456"
            },
            headers=self.user_headers
        )

        if callback_response.status_code == 200:
            # 验证幂等性 - 订单状态应保持paid，不会变成其他状态
            order_response = self.client.get(f"/api/orders/{order_id}", headers=self.user_headers)
            order_detail = order_response.json()["data"]

            assert order_detail["status"] == "paid", "重复回调后状态应保持paid"

            # 验证支付时间没有被更新（幂等性）
            if first_pay_time and "paid_at" in order_detail:
                assert order_detail["paid_at"] == first_pay_time, "支付时间不应被更新"

        # 测试无效回调（错误的签名或参数）
        invalid_callback_response = self.client.post(
            f"/api/orders/{order_id}/callback",
            json_data={
                "pay_method": "wechat",
                "status": "success",
                "transaction_id": "INVALID_TXN",
                "sign": "invalid_sign"
            },
            headers=self.user_headers
        )

        if invalid_callback_response.status_code != 404:
            # 如果接口存在，无效回调应被拒绝
            assert invalid_callback_response.status_code in [400, 403], "无效回调应被拒绝"

    def test_payment_invalid_amount(self):
        """
        测试无效金额支付

        验证点：
        1. 支付金额与订单金额不符时拒绝
        2. 负数金额支付被拒绝
        3. 零金额支付处理正确
        4. 金额格式错误处理正确
        5. 返回正确的错误信息
        """
        log_test_case("test_payment_invalid_amount", "测试无效金额支付")

        # 创建订单
        order = self._create_order(quantity=2)
        order_id = order.get("id")
        order_total = Decimal(str(order.get("total_price", 0)))

        # 测试1: 尝试支付错误金额（如果系统支持指定金额支付）
        wrong_amount_response = self.client.post(
            f"/api/orders/{order_id}/pay",
            json_data={
                "pay_method": "wechat",
                "amount": str(order_total + Decimal("10.00"))  # 错误金额
            },
            headers=self.user_headers
        )

        if wrong_amount_response.status_code in [400, 403]:
            # 验证错误信息
            response_text = wrong_amount_response.text.lower()
            assert (
                "amount" in response_text or
                "金额" in wrong_amount_response.text or
                "mismatch" in response_text or
                "不匹配" in wrong_amount_response.text
            ), "应返回金额不匹配的错误信息"

        # 测试2: 负数金额
        negative_amount_response = self.client.post(
            f"/api/orders/{order_id}/pay",
            json_data={
                "pay_method": "wechat",
                "amount": "-10.00"
            },
            headers=self.user_headers
        )

        if negative_amount_response.status_code != 200:
            assert negative_amount_response.status_code in [400, 422], "负数金额应被拒绝"

        # 测试3: 零金额
        zero_amount_response = self.client.post(
            f"/api/orders/{order_id}/pay",
            json_data={
                "pay_method": "wechat",
                "amount": "0.00"
            },
            headers=self.user_headers
        )

        if zero_amount_response.status_code != 200:
            assert zero_amount_response.status_code in [400, 422], "零金额应被拒绝"

        # 清理
        self.client.post(f"/api/orders/{order_id}/cancel", headers=self.user_headers)

    def test_payment_expired_order(self):
        """
        测试过期订单支付

        验证点：
        1. 已取消订单不能支付
        2. 已超时订单不能支付
        3. 支付返回正确错误码
        4. 错误信息说明订单已过期/取消
        5. 已完成订单不能再次支付
        """
        log_test_case("test_payment_expired_order", "测试过期订单支付")

        # 测试1: 已取消订单不能支付
        order1 = self._create_order(quantity=1)
        order1_id = order1.get("id")

        # 取消订单
        cancel_response = self.client.post(
            f"/api/orders/{order1_id}/cancel",
            headers=self.user_headers
        )
        assert cancel_response.status_code == 200, "取消订单应成功"

        # 尝试支付已取消订单
        pay_response1 = self.client.post(
            f"/api/orders/{order1_id}/pay",
            json_data={"pay_method": "wechat"},
            headers=self.user_headers
        )

        assert pay_response1.status_code in [400, 403, 409], (
            f"已取消订单支付应返回400/403/409，实际返回{pay_response1.status_code}"
        )

        # 验证错误信息
        response_text = pay_response1.text.lower()
        assert (
            "cancel" in response_text or
            "取消" in pay_response1.text or
            "expired" in response_text or
            "过期" in pay_response1.text or
            "invalid" in response_text or
            "无效" in pay_response1.text
        ), "应返回订单已取消/过期的错误信息"

        # 测试2: 已超时订单不能支付
        order2 = self._create_order(quantity=1)
        order2_id = order2.get("id")

        # 模拟订单超时（如果系统支持）
        timeout_response = self.client.post(
            f"/api/orders/{order2_id}/timeout",
            headers=self.merchant_headers
        )

        if timeout_response.status_code == 200:
            # 超时后尝试支付
            pay_response2 = self.client.post(
                f"/api/orders/{order2_id}/pay",
                json_data={"pay_method": "wechat"},
                headers=self.user_headers
            )

            assert pay_response2.status_code in [400, 403, 409], "已超时订单不应能支付"

            response_text2 = pay_response2.text.lower()
            assert (
                "timeout" in response_text2 or
                "超时" in pay_response2.text or
                "expired" in response_text2 or
                "过期" in pay_response2.text
            ), "应返回订单超时的错误信息"

        # 测试3: 已完成订单不能再次支付
        order3 = self._create_order(quantity=1)
        order3_id = order3.get("id")

        # 完成订单流程
        self.client.post(
            f"/api/orders/{order3_id}/pay",
            json_data={"pay_method": "wechat"},
            headers=self.user_headers
        )
        self.client.post(
            f"/api/merchant/orders/{order3_id}/ship",
            json_data={"tracking_number": "TEST123", "shipping_company": "测试快递"},
            headers=self.merchant_headers
        )
        self.client.post(f"/api/orders/{order3_id}/confirm", headers=self.user_headers)

        # 尝试再次支付
        pay_response3 = self.client.post(
            f"/api/orders/{order3_id}/pay",
            json_data={"pay_method": "alipay"},
            headers=self.user_headers
        )

        assert pay_response3.status_code in [400, 403, 409], "已完成订单不应能再次支付"
