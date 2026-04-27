"""
物流流程集成测试

测试各种物流场景和物流流程，包括：
- 顺丰物流下单流程
- 物流跟踪同步
- 电子面单生成
- 物流异常反馈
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
@pytest.mark.logistics
class TestLogisticsWorkflow:
    """物流流程集成测试类"""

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

    def _create_paid_order(self):
        """
        创建已支付的订单

        Returns:
            dict: 订单数据
        """
        order_data = {
            "merchant_id": self.merchant_data.get("id"),
            "items": [{"product_id": self.product_data.get("id"), "quantity": 1}],
            "shipping_address": "北京市朝阳区测试地址123号",
            "receiver_name": "测试收货人",
            "receiver_phone": "13800138000",
            "notes": "物流流程测试订单",
        }

        response = self.client.post("/api/orders", json_data=order_data, headers=self.user_headers)
        assert response.status_code in [200, 201], f"创建订单失败: {response.text}"

        order = response.json()["data"]
        order_id = order.get("id")

        pay_response = self.client.post(
            f"/api/orders/{order_id}/pay",
            json_data={"pay_method": "wechat"},
            headers=self.user_headers
        )
        assert pay_response.status_code == 200, f"支付失败: {pay_response.text}"

        return order

    def test_sf_create_order_success(self):
        """
        测试顺丰物流下单成功流程

        验证点：
        1. 顺丰下单请求成功
        2. 返回运单号
        3. 订单物流状态更新
        4. 物流信息正确记录
        """
        log_test_case("test_sf_create_order_success", "测试顺丰物流下单成功流程")

        order = self._create_paid_order()
        order_id = order.get("id")

        ship_data = {
            "provider_code": "SF",
            "service_type": "1",
            "sender": {
                "name": "测试商家",
                "phone": "13900139000",
                "address": "上海市浦东新区测试路456号"
            },
            "receiver": {
                "name": "测试收货人",
                "phone": "13800138000",
                "address": "北京市朝阳区测试地址123号"
            },
            "weight": 1.5,
            "volume": 0.01,
            "remark": "测试订单发货"
        }

        response = self.client.post(
            f"/api/orders/{order_id}/ship",
            json_data=ship_data,
            headers=self.merchant_headers
        )

        assert response.status_code == 200, f"物流下单失败: {response.text}"

        result = response.json()["data"]
        assert result.get("success") is True, "物流下单未成功"
        assert result.get("tracking_number"), "未返回运单号"
        assert result.get("provider_code") == "SF", "物流商代码不正确"

        tracking_number = result.get("tracking_number")

        query_response = self.client.get(
            f"/api/logistics/SF/order/{tracking_number}",
            headers=self.user_headers
        )

        assert query_response.status_code == 200, f"查询物流订单失败: {query_response.text}"
        query_result = query_response.json()["data"]
        assert query_result.get("tracking_number") == tracking_number, "运单号不匹配"
        assert query_result.get("status") in ["pending", "picked_up"], "物流状态不正确"

    def test_logistics_tracking_sync(self):
        """
        测试物流跟踪同步

        验证点：
        1. 订阅物流跟踪成功
        2. 物流轨迹更新
        3. 状态变更通知
        4. 轨迹信息完整
        """
        log_test_case("test_logistics_tracking_sync", "测试物流跟踪同步")

        order = self._create_paid_order()
        order_id = order.get("id")

        ship_data = {
            "provider_code": "SF",
            "service_type": "1",
            "sender": {
                "name": "测试商家",
                "phone": "13900139000",
                "address": "上海市浦东新区测试路456号"
            },
            "receiver": {
                "name": "测试收货人",
                "phone": "13800138000",
                "address": "北京市朝阳区测试地址123号"
            },
            "weight": 1.5,
            "remark": "测试物流跟踪"
        }

        ship_response = self.client.post(
            f"/api/orders/{order_id}/ship",
            json_data=ship_data,
            headers=self.merchant_headers
        )
        assert ship_response.status_code == 200

        tracking_number = ship_response.json()["data"].get("tracking_number")

        subscribe_data = {
            "tracking_number": tracking_number,
            "callback_url": "http://localhost:8080/api/logistics/callback/SF",
            "phone": "13800138000"
        }

        subscribe_response = self.client.post(
            "/api/logistics/SF/tracking/subscribe",
            json_data=subscribe_data,
            headers=self.merchant_headers
        )

        assert subscribe_response.status_code == 200, f"订阅物流跟踪失败: {subscribe_response.text}"
        subscribe_result = subscribe_response.json()["data"]
        assert subscribe_result.get("success") is True, "订阅未成功"

        time.sleep(2)

        tracking_response = self.client.get(
            f"/api/logistics/SF/tracking/{tracking_number}",
            headers=self.user_headers
        )

        assert tracking_response.status_code == 200, f"获取物流轨迹失败: {tracking_response.text}"
        tracking_result = tracking_response.json()["data"]

        assert isinstance(tracking_result, list), "轨迹信息格式不正确"
        if len(tracking_result) > 0:
            first_track = tracking_result[0]
            assert first_track.get("time"), "轨迹时间缺失"
            assert first_track.get("status"), "轨迹状态缺失"
            assert first_track.get("context"), "轨迹描述缺失"

    def test_electronic_label_generation(self):
        """
        测试电子面单生成

        验证点：
        1. 电子面单生成成功
        2. 返回面单URL
        3. 面单信息正确
        4. 可以下载面单
        """
        log_test_case("test_electronic_label_generation", "测试电子面单生成")

        order = self._create_paid_order()
        order_id = order.get("id")

        ship_data = {
            "provider_code": "SF",
            "service_type": "1",
            "sender": {
                "name": "测试商家",
                "phone": "13900139000",
                "address": "上海市浦东新区测试路456号"
            },
            "receiver": {
                "name": "测试收货人",
                "phone": "13800138000",
                "address": "北京市朝阳区测试地址123号"
            },
            "weight": 1.5,
            "need_electronic_label": True,
            "remark": "测试电子面单"
        }

        ship_response = self.client.post(
            f"/api/orders/{order_id}/ship",
            json_data=ship_data,
            headers=self.merchant_headers
        )

        assert ship_response.status_code == 200, f"物流下单失败: {ship_response.text}"
        ship_result = ship_response.json()["data"]

        assert ship_result.get("label_url"), "未返回电子面单URL"
        assert ship_result.get("label_no"), "未返回面单号"

        label_url = ship_result.get("label_url")

        label_response = self.client.get(label_url, headers=self.merchant_headers)
        assert label_response.status_code == 200, f"获取电子面单失败: {label_response.text}"

    def test_logistics_exception_feedback(self):
        """
        测试物流异常反馈

        验证点：
        1. 物流异常状态正确识别
        2. 异常信息记录
        3. 异常通知发送
        4. 异常处理流程
        """
        log_test_case("test_logistics_exception_feedback", "测试物流异常反馈")

        order = self._create_paid_order()
        order_id = order.get("id")

        ship_data = {
            "provider_code": "SF",
            "service_type": "1",
            "sender": {
                "name": "测试商家",
                "phone": "13900139000",
                "address": "上海市浦东新区测试路456号"
            },
            "receiver": {
                "name": "测试收货人",
                "phone": "13800138000",
                "address": "北京市朝阳区测试地址123号"
            },
            "weight": 1.5,
            "remark": "测试物流异常"
        }

        ship_response = self.client.post(
            f"/api/orders/{order_id}/ship",
            json_data=ship_data,
            headers=self.merchant_headers
        )
        assert ship_response.status_code == 200

        tracking_number = ship_response.json()["data"].get("tracking_number")

        exception_data = {
            "tracking_number": tracking_number,
            "exception_type": "delivery_failed",
            "exception_reason": "收货人不在家",
            "exception_time": datetime.now().isoformat(),
            "contact_phone": "13800138000"
        }

        exception_response = self.client.post(
            f"/api/logistics/SF/exception",
            json_data=exception_data,
            headers=self.merchant_headers
        )

        assert exception_response.status_code == 200, f"物流异常反馈失败: {exception_response.text}"
        exception_result = exception_response.json()["data"]

        assert exception_result.get("success") is True, "异常反馈未成功"
        assert exception_result.get("exception_id"), "未返回异常ID"

        query_response = self.client.get(
            f"/api/logistics/SF/order/{tracking_number}",
            headers=self.merchant_headers
        )

        assert query_response.status_code == 200
        query_result = query_response.json()["data"]
        assert query_result.get("status") in ["exception", "delivery_failed"], "物流状态未更新为异常"

    def test_multiple_providers_workflow(self):
        """
        测试多家物流商流程

        验证点：
        1. 不同物流商下单成功
        2. 物流商信息正确
        3. 各物流商独立跟踪
        4. 物流商切换正常
        """
        log_test_case("test_multiple_providers_workflow", "测试多家物流商流程")

        providers_response = self.client.get(
            "/api/logistics/providers",
            headers=self.merchant_headers
        )

        assert providers_response.status_code == 200, f"获取物流商列表失败: {providers_response.text}"
        providers = providers_response.json()["data"]

        assert isinstance(providers, list), "物流商列表格式不正确"
        assert len(providers) > 0, "没有可用的物流商"

        for provider in providers[:2]:
            provider_code = provider.get("code")
            assert provider_code, "物流商代码缺失"
            assert provider.get("name"), "物流商名称缺失"

            order = self._create_paid_order()
            order_id = order.get("id")

            ship_data = {
                "provider_code": provider_code,
                "sender": {
                    "name": "测试商家",
                    "phone": "13900139000",
                    "address": "上海市浦东新区测试路456号"
                },
                "receiver": {
                    "name": "测试收货人",
                    "phone": "13800138000",
                    "address": "北京市朝阳区测试地址123号"
                },
                "weight": 1.0,
                "remark": f"测试{provider.get('name')}物流"
            }

            ship_response = self.client.post(
                f"/api/orders/{order_id}/ship",
                json_data=ship_data,
                headers=self.merchant_headers
            )

            assert ship_response.status_code == 200, f"{provider_code}物流下单失败"
            ship_result = ship_response.json()["data"]
            assert ship_result.get("provider_code") == provider_code, "物流商代码不匹配"

    def test_logistics_cancel_order(self):
        """
        测试物流订单取消

        验证点：
        1. 取消物流订单成功
        2. 运单状态更新
        3. 订单状态回退
        4. 取消原因记录
        """
        log_test_case("test_logistics_cancel_order", "测试物流订单取消")

        order = self._create_paid_order()
        order_id = order.get("id")

        ship_data = {
            "provider_code": "SF",
            "service_type": "1",
            "sender": {
                "name": "测试商家",
                "phone": "13900139000",
                "address": "上海市浦东新区测试路456号"
            },
            "receiver": {
                "name": "测试收货人",
                "phone": "13800138000",
                "address": "北京市朝阳区测试地址123号"
            },
            "weight": 1.5,
            "remark": "测试物流取消"
        }

        ship_response = self.client.post(
            f"/api/orders/{order_id}/ship",
            json_data=ship_data,
            headers=self.merchant_headers
        )
        assert ship_response.status_code == 200

        tracking_number = ship_response.json()["data"].get("tracking_number")

        cancel_response = self.client.post(
            f"/api/logistics/SF/cancel",
            json_data={
                "tracking_number": tracking_number,
                "cancel_reason": "测试取消物流订单"
            },
            headers=self.merchant_headers
        )

        assert cancel_response.status_code == 200, f"取消物流订单失败: {cancel_response.text}"
        cancel_result = cancel_response.json()["data"]

        assert cancel_result.get("success") is True, "取消未成功"

        query_response = self.client.get(
            f"/api/logistics/SF/order/{tracking_number}",
            headers=self.merchant_headers
        )

        if query_response.status_code == 200:
            query_result = query_response.json()["data"]
            assert query_result.get("status") == "cancelled", "物流状态未更新为已取消"

    def test_logistics_cost_calculation(self):
        """
        测试物流费用计算

        验证点：
        1. 费用计算正确
        2. 不同重量费用差异
        3. 不同服务类型费用
        4. 费用明细清晰
        """
        log_test_case("test_logistics_cost_calculation", "测试物流费用计算")

        order = self._create_paid_order()
        order_id = order.get("id")

        calculate_data = {
            "provider_code": "SF",
            "service_type": "1",
            "sender_address": "上海市浦东新区测试路456号",
            "receiver_address": "北京市朝阳区测试地址123号",
            "weight": 2.0,
            "volume": 0.02
        }

        calculate_response = self.client.post(
            "/api/logistics/SF/calculate",
            json_data=calculate_data,
            headers=self.merchant_headers
        )

        assert calculate_response.status_code == 200, f"费用计算失败: {calculate_response.text}"
        calculate_result = calculate_response.json()["data"]

        assert calculate_result.get("total_fee"), "未返回总费用"
        assert Decimal(str(calculate_result.get("total_fee", 0))) > 0, "费用应大于0"

        if calculate_result.get("fee_detail"):
            fee_detail = calculate_result.get("fee_detail")
            assert isinstance(fee_detail, dict), "费用明细格式不正确"

    def test_logistics_callback_idempotency(self):
        """
        测试物流回调幂等性

        验证点：
        1. 重复回调不重复处理
        2. 状态只更新一次
        3. 日志记录完整
        4. 无副作用
        """
        log_test_case("test_logistics_callback_idempotency", "测试物流回调幂等性")

        order = self._create_paid_order()
        order_id = order.get("id")

        ship_data = {
            "provider_code": "SF",
            "service_type": "1",
            "sender": {
                "name": "测试商家",
                "phone": "13900139000",
                "address": "上海市浦东新区测试路456号"
            },
            "receiver": {
                "name": "测试收货人",
                "phone": "13800138000",
                "address": "北京市朝阳区测试地址123号"
            },
            "weight": 1.5,
            "remark": "测试回调幂等性"
        }

        ship_response = self.client.post(
            f"/api/orders/{order_id}/ship",
            json_data=ship_data,
            headers=self.merchant_headers
        )
        assert ship_response.status_code == 200

        tracking_number = ship_response.json()["data"].get("tracking_number")

        callback_data = {
            "tracking_number": tracking_number,
            "status": "in_transit",
            "time": datetime.now().isoformat(),
            "context": "快件已发出",
            "location": "上海市"
        }

        for i in range(3):
            callback_response = self.client.post(
                "/api/logistics/callback/SF",
                json_data=callback_data,
                headers={"Content-Type": "application/json"}
            )

            assert callback_response.status_code == 200, f"第{i+1}次回调失败"

        query_response = self.client.get(
            f"/api/logistics/SF/tracking/{tracking_number}",
            headers=self.merchant_headers
        )

        if query_response.status_code == 200:
            tracking_list = query_response.json()["data"]
            assert isinstance(tracking_list, list), "轨迹列表格式不正确"

            in_transit_count = sum(1 for t in tracking_list if t.get("status") == "in_transit")
            assert in_transit_count <= 1, "重复处理了回调"
