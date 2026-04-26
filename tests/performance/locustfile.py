"""
Locust性能测试文件
包含登录、订单创建、订单查询、订单支付、订单发货、订单确认等接口的性能测试
"""

import json
import random
import string
import time
from datetime import datetime, timedelta

from config import performance_config
from locust import HttpUser, between, events, task
from locust.runners import MasterRunner, WorkerRunner


def generate_random_string(length=8):
    return "".join(random.choices(string.ascii_lowercase + string.digits, k=length))


def generate_future_datetime():
    future_date = datetime.now() + timedelta(days=random.randint(1, 30))
    future_date = future_date.replace(
        hour=random.randint(9, 18), minute=random.choice([0, 15, 30, 45]), second=0, microsecond=0
    )
    return future_date.strftime("%Y-%m-%dT%H:%M:%S")


class UserLoginUser(HttpUser):
    """
    用户登录接口性能测试
    响应时间基准 < 500ms
    """

    wait_time = between(1, 3)

    def on_start(self):
        self.user_credentials = performance_config.TEST_USERS["user"]
        self.thresholds = performance_config.PERFORMANCE_THRESHOLDS["login"]

    @task(10)
    def login(self):
        payload = {
            "loginIdentifier": self.user_credentials["loginIdentifier"],
            "password": self.user_credentials["password"],
        }

        with self.client.post("/api/auth/login", json=payload, catch_response=True, name="[User] Login") as response:
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Login failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")


class MerchantLoginUser(HttpUser):
    """
    商家登录接口性能测试
    响应时间基准 < 500ms
    """

    wait_time = between(1, 3)

    def on_start(self):
        self.merchant_credentials = performance_config.TEST_USERS["merchant"]
        self.thresholds = performance_config.PERFORMANCE_THRESHOLDS["login"]

    @task(10)
    def merchant_login(self):
        payload = {
            "loginIdentifier": self.merchant_credentials["loginIdentifier"],
            "password": self.merchant_credentials["password"],
        }

        with self.client.post(
            "/api/auth/merchant/login", json=payload, catch_response=True, name="[Merchant] Login"
        ) as response:
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Login failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")


class CreateAppointmentUser(HttpUser):
    """
    创建服务预约接口性能测试
    响应时间基准 < 1000ms
    """

    wait_time = between(2, 5)

    def on_start(self):
        self.user_credentials = performance_config.TEST_USERS["user"]
        self.test_data = performance_config.TEST_DATA
        self.thresholds = performance_config.PERFORMANCE_THRESHOLDS["create_order"]
        self.token = None
        self.login()

    def login(self):
        payload = {
            "loginIdentifier": self.user_credentials["loginIdentifier"],
            "password": self.user_credentials["password"],
        }

        response = self.client.post("/api/auth/login", json=payload, name="[CreateAppointment] Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(5)
    def create_appointment(self):
        if not self.token:
            self.login()
            if not self.token:
                return

        payload = {
            "serviceId": self.test_data["service_id"],
            "petId": self.test_data["pet_id"],
            "appointmentTime": generate_future_datetime(),
            "remark": f"Performance test appointment - {generate_random_string()}",
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        with self.client.post(
            "/api/user/appointments",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[User] Create Appointment",
        ) as response:
            if response.status_code in [200, 201]:
                data = response.json()
                if data.get("success") or data.get("id"):
                    response.success()
                else:
                    response.failure(f"Create appointment failed: {data.get('error', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")


class CreateProductOrderUser(HttpUser):
    """
    创建商品订单接口性能测试
    响应时间基准 < 1000ms
    """

    wait_time = between(2, 5)

    def on_start(self):
        self.user_credentials = performance_config.TEST_USERS["user"]
        self.test_data = performance_config.TEST_DATA
        self.thresholds = performance_config.PERFORMANCE_THRESHOLDS["create_order"]
        self.token = None
        self.login()

    def login(self):
        payload = {
            "loginIdentifier": self.user_credentials["loginIdentifier"],
            "password": self.user_credentials["password"],
        }

        response = self.client.post("/api/auth/login", json=payload, name="[CreateProductOrder] Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(5)
    def create_order(self):
        if not self.token:
            self.login()
            if not self.token:
                return

        payload = {
            "items": [{"productId": self.test_data["product_id"], "quantity": random.randint(1, 3)}],
            "addressId": 1,
            "remark": f"Performance test order - {generate_random_string()}",
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        with self.client.post(
            "/api/user/orders", json=payload, headers=headers, catch_response=True, name="[User] Create Product Order"
        ) as response:
            if response.status_code in [200, 201]:
                data = response.json()
                if data.get("orderId") or data.get("success"):
                    response.success()
                else:
                    response.failure(f"Create order failed: {data.get('error', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")


class QueryAppointmentsUser(HttpUser):
    """
    查询预约列表接口性能测试
    响应时间基准 < 300ms
    """

    wait_time = between(1, 2)

    def on_start(self):
        self.user_credentials = performance_config.TEST_USERS["user"]
        self.thresholds = performance_config.PERFORMANCE_THRESHOLDS["query_list"]
        self.token = None
        self.login()

    def login(self):
        payload = {
            "loginIdentifier": self.user_credentials["loginIdentifier"],
            "password": self.user_credentials["password"],
        }

        response = self.client.post("/api/auth/login", json=payload, name="[QueryAppointments] Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(10)
    def query_appointments(self):
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        params = {"page": random.randint(0, 5), "pageSize": random.choice([10, 20, 50])}

        with self.client.get(
            "/api/user/appointments",
            params=params,
            headers=headers,
            catch_response=True,
            name="[User] Query Appointments",
        ) as response:
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(5)
    def query_appointments_with_filter(self):
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        params = {
            "status": random.choice(["pending", "confirmed", "completed", "cancelled"]),
            "page": random.randint(0, 3),
            "pageSize": 10,
        }

        with self.client.get(
            "/api/user/appointments",
            params=params,
            headers=headers,
            catch_response=True,
            name="[User] Query Appointments with Filter",
        ) as response:
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")


class QueryProductOrdersUser(HttpUser):
    """
    查询商品订单列表接口性能测试
    响应时间基准 < 300ms
    """

    wait_time = between(1, 2)

    def on_start(self):
        self.user_credentials = performance_config.TEST_USERS["user"]
        self.thresholds = performance_config.PERFORMANCE_THRESHOLDS["query_list"]
        self.token = None
        self.login()

    def login(self):
        payload = {
            "loginIdentifier": self.user_credentials["loginIdentifier"],
            "password": self.user_credentials["password"],
        }

        response = self.client.post("/api/auth/login", json=payload, name="[QueryProductOrders] Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(10)
    def query_orders(self):
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        params = {"page": random.randint(1, 5), "pageSize": random.choice([10, 20, 50])}

        with self.client.get(
            "/api/user/orders", params=params, headers=headers, catch_response=True, name="[User] Query Product Orders"
        ) as response:
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(5)
    def query_orders_with_filter(self):
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        params = {
            "status": random.choice(["pending", "paid", "shipped", "completed", "cancelled"]),
            "page": random.randint(1, 3),
            "pageSize": 10,
        }

        with self.client.get(
            "/api/user/orders",
            params=params,
            headers=headers,
            catch_response=True,
            name="[User] Query Product Orders with Filter",
        ) as response:
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")


class OrderPaymentUser(HttpUser):
    """
    订单支付性能测试
    响应时间基准 < 1000ms
    错误率 < 1%
    """

    wait_time = between(1, 3)

    def on_start(self):
        self.user_credentials = performance_config.TEST_USERS["user"]
        self.test_data = performance_config.TEST_DATA
        self.thresholds = performance_config.PERFORMANCE_THRESHOLDS["pay_order"]
        self.token = None
        self.created_orders = []
        self.login()

    def login(self):
        payload = {
            "loginIdentifier": self.user_credentials["loginIdentifier"],
            "password": self.user_credentials["password"],
        }

        response = self.client.post("/api/auth/login", json=payload, name="[OrderPayment] Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    def create_order_for_payment(self):
        """创建待支付订单"""
        if not self.token:
            self.login()
            if not self.token:
                return None

        payload = {
            "items": [{"productId": self.test_data["product_id"], "quantity": random.randint(1, 2)}],
            "addressId": 1,
            "remark": f"Payment test order - {generate_random_string()}",
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        response = self.client.post(
            "/api/user/orders", json=payload, headers=headers, name="[OrderPayment] Create Order"
        )

        if response.status_code in [200, 201]:
            data = response.json()
            order_id = data.get("orderId") or data.get("id") or data.get("data", {}).get("id")
            if order_id:
                self.created_orders.append(order_id)
                return order_id
        return None

    @task(3)
    def pay_order(self):
        """支付订单 - 创建订单并支付"""
        # 1. 先创建订单
        order_id = self.create_order_for_payment()
        if not order_id:
            return

        # 2. 支付订单
        payload = {
            "orderId": order_id,
            "paymentMethod": random.choice(["wechat", "alipay", "card"]),
            "amount": random.uniform(10, 500),
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.post(
            "/api/user/orders/pay",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[OrderPayment] Pay Order",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code in [200, 201]:
                data = response.json()
                if data.get("success") or data.get("code") == 200:
                    # 3. 验证响应时间 < 1000ms
                    if response_time < 1000:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 1000ms")
                else:
                    response.failure(f"Payment failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(1)
    def query_order_after_pay(self):
        """支付后查询订单"""
        if not self.token:
            self.login()
            if not self.token:
                return

        if not self.created_orders:
            return

        order_id = random.choice(self.created_orders)
        headers = {"Authorization": f"Bearer {self.token}"}

        with self.client.get(
            f"/api/user/orders/{order_id}",
            headers=headers,
            catch_response=True,
            name="[OrderPayment] Query Order After Pay",
        ) as response:
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    def on_stop(self):
        """清理测试数据"""
        if self.token and self.created_orders:
            headers = {"Authorization": f"Bearer {self.token}"}
            for order_id in self.created_orders[:10]:  # 最多清理10个订单
                try:
                    self.client.delete(
                        f"/api/user/orders/{order_id}",
                        headers=headers,
                        name="[OrderPayment] Cleanup Order"
                    )
                except:
                    pass


class OrderShipmentUser(HttpUser):
    """
    订单发货性能测试
    响应时间基准 < 800ms
    错误率 < 1%
    """

    wait_time = between(2, 5)

    def on_start(self):
        self.merchant_credentials = performance_config.TEST_USERS["merchant"]
        self.thresholds = performance_config.PERFORMANCE_THRESHOLDS["ship_order"]
        self.token = None
        self.shipped_orders = []
        self.login()

    def login(self):
        payload = {
            "loginIdentifier": self.merchant_credentials["loginIdentifier"],
            "password": self.merchant_credentials["password"],
        }

        response = self.client.post("/api/auth/merchant/login", json=payload, name="[OrderShipment] Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    def get_paid_orders(self):
        """获取已支付的订单列表"""
        if not self.token:
            self.login()
            if not self.token:
                return []

        headers = {"Authorization": f"Bearer {self.token}"}

        params = {"status": "paid", "page": 0, "pageSize": 20}

        response = self.client.get(
            "/api/merchant/orders",
            params=params,
            headers=headers,
            name="[OrderShipment] Get Paid Orders"
        )

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                orders = data["data"].get("content", [])
                return [order.get("id") for order in orders if order.get("id")]
        return []

    @task
    def ship_order(self):
        """商家发货"""
        # 1. 获取已支付订单
        paid_orders = self.get_paid_orders()
        if not paid_orders:
            return

        order_id = random.choice(paid_orders)

        # 2. 发货
        payload = {
            "orderId": order_id,
            "trackingNumber": f"SF{generate_random_string(10).upper()}",
            "carrier": random.choice(["顺丰", "中通", "圆通", "韵达"]),
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.post(
            "/api/merchant/orders/ship",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[OrderShipment] Ship Order",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code in [200, 201]:
                data = response.json()
                if data.get("success") or data.get("code") == 200:
                    self.shipped_orders.append(order_id)
                    # 3. 验证响应时间 < 800ms
                    if response_time < 800:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 800ms")
                else:
                    response.failure(f"Ship failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")


class OrderConfirmationUser(HttpUser):
    """
    订单确认收货性能测试
    响应时间基准 < 500ms
    错误率 < 1%
    """

    wait_time = between(1, 2)

    def on_start(self):
        self.user_credentials = performance_config.TEST_USERS["user"]
        self.thresholds = performance_config.PERFORMANCE_THRESHOLDS["confirm_order"]
        self.token = None
        self.login()

    def login(self):
        payload = {
            "loginIdentifier": self.user_credentials["loginIdentifier"],
            "password": self.user_credentials["password"],
        }

        response = self.client.post("/api/auth/login", json=payload, name="[OrderConfirmation] Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    def get_shipped_orders(self):
        """获取已发货的订单列表"""
        if not self.token:
            self.login()
            if not self.token:
                return []

        headers = {"Authorization": f"Bearer {self.token}"}

        params = {"status": "shipped", "page": 0, "pageSize": 20}

        response = self.client.get(
            "/api/user/orders",
            params=params,
            headers=headers,
            name="[OrderConfirmation] Get Shipped Orders"
        )

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                orders = data["data"].get("content", [])
                return [order.get("id") for order in orders if order.get("id")]
        return []

    @task
    def confirm_order(self):
        """确认收货"""
        shipped_orders = self.get_shipped_orders()
        if not shipped_orders:
            return

        order_id = random.choice(shipped_orders)

        payload = {"orderId": order_id}
        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.post(
            "/api/user/orders/confirm",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[OrderConfirmation] Confirm Order",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code in [200, 201]:
                data = response.json()
                if data.get("success") or data.get("code") == 200:
                    # 验证响应时间 < 500ms
                    if response_time < 500:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 500ms")
                else:
                    response.failure(f"Confirm failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")


class ConcurrentOrderUser(HttpUser):
    """
    并发订单创建测试
    测试并发订单创建和库存一致性
    响应时间基准 < 1000ms
    错误率 < 1%
    """

    wait_time = between(0.5, 1)

    def on_start(self):
        self.user_credentials = performance_config.TEST_USERS["user"]
        self.test_data = performance_config.TEST_DATA
        self.thresholds = performance_config.PERFORMANCE_THRESHOLDS["create_order"]
        self.token = None
        self.created_orders = []
        self.login()

    def login(self):
        payload = {
            "loginIdentifier": self.user_credentials["loginIdentifier"],
            "password": self.user_credentials["password"],
        }

        response = self.client.post("/api/auth/login", json=payload, name="[ConcurrentOrder] Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    def get_product_stock(self, product_id):
        """获取商品库存"""
        headers = {"Authorization": f"Bearer {self.token}"}

        response = self.client.get(
            f"/api/user/products/{product_id}",
            headers=headers,
            name="[ConcurrentOrder] Get Product Stock"
        )

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                return data["data"].get("stock", 0)
        return None

    @task(5)
    def create_order_concurrent(self):
        """并发创建订单"""
        if not self.token:
            self.login()
            if not self.token:
                return

        product_id = self.test_data["product_id"]
        quantity = random.randint(1, 3)

        # 获取创建订单前的库存
        stock_before = self.get_product_stock(product_id)

        payload = {
            "items": [{"productId": product_id, "quantity": quantity}],
            "addressId": 1,
            "remark": f"Concurrent test order - {generate_random_string()}",
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        with self.client.post(
            "/api/user/orders",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[ConcurrentOrder] Create Order Concurrent",
        ) as response:
            if response.status_code in [200, 201]:
                data = response.json()
                order_id = data.get("orderId") or data.get("id") or data.get("data", {}).get("id")
                if order_id:
                    self.created_orders.append(order_id)

                    # 验证库存一致性（如果创建前获取到了库存）
                    if stock_before is not None:
                        stock_after = self.get_product_stock(product_id)
                        if stock_after is not None:
                            expected_stock = stock_before - quantity
                            if stock_after != expected_stock:
                                response.failure(
                                    f"Stock inconsistency: before={stock_before}, "
                                    f"after={stock_after}, expected={expected_stock}"
                                )
                                return
                    response.success()
                else:
                    response.failure(f"Create order failed: {data.get('error', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(1)
    def verify_stock_consistency(self):
        """验证库存一致性"""
        if not self.token:
            return

        product_id = self.test_data["product_id"]
        headers = {"Authorization": f"Bearer {self.token}"}

        with self.client.get(
            f"/api/user/products/{product_id}",
            headers=headers,
            catch_response=True,
            name="[ConcurrentOrder] Verify Stock",
        ) as response:
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200 and data.get("data"):
                    stock = data["data"].get("stock")
                    if stock is not None and stock >= 0:
                        response.success()
                    else:
                        response.failure(f"Invalid stock value: {stock}")
                else:
                    response.failure(f"Failed to get product: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    def on_stop(self):
        """清理测试数据"""
        if self.token and self.created_orders:
            headers = {"Authorization": f"Bearer {self.token}"}
            for order_id in self.created_orders[:20]:  # 最多清理20个订单
                try:
                    self.client.delete(
                        f"/api/user/orders/{order_id}",
                        headers=headers,
                        name="[ConcurrentOrder] Cleanup Order"
                    )
                except:
                    pass


class MixedOrderScenarioUser(HttpUser):
    """
    混合场景性能测试 - 订单工作流
    模拟真实用户行为，包含浏览商品、创建订单、支付订单、查询订单、取消订单等操作
    权重比例：
    - 浏览商品: 40% (10)
    - 创建订单: 20% (5)
    - 支付订单: 12% (3)
    - 查询订单: 8% (2)
    - 取消订单: 4% (1)
    - 查看商品详情: 16% (4)
    """

    wait_time = between(1, 5)

    def on_start(self):
        self.user_credentials = performance_config.TEST_USERS["user"]
        self.test_data = performance_config.TEST_DATA
        self.token = None
        self.created_orders = []
        self.login()

    def login(self):
        payload = {
            "loginIdentifier": self.user_credentials["loginIdentifier"],
            "password": self.user_credentials["password"],
        }

        response = self.client.post("/api/auth/login", json=payload, name="[MixedOrder] Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(10)
    def browse_products(self):
        """浏览商品列表"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        params = {"page": random.randint(0, 5), "pageSize": random.choice([10, 20, 50])}

        with self.client.get(
            "/api/user/products",
            params=params,
            headers=headers,
            catch_response=True,
            name="[MixedOrder] Browse Products",
        ) as response:
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(4)
    def view_product_detail(self):
        """查看商品详情"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        with self.client.get(
            f"/api/user/products/{self.test_data['product_id']}",
            headers=headers,
            catch_response=True,
            name="[MixedOrder] View Product Detail",
        ) as response:
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(5)
    def create_order(self):
        """创建订单"""
        if not self.token:
            self.login()
            if not self.token:
                return

        payload = {
            "items": [{"productId": self.test_data["product_id"], "quantity": random.randint(1, 3)}],
            "addressId": 1,
            "remark": f"Mixed scenario test - {generate_random_string()}",
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        with self.client.post(
            "/api/user/orders",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[MixedOrder] Create Order",
        ) as response:
            if response.status_code in [200, 201]:
                data = response.json()
                order_id = data.get("orderId") or data.get("id") or data.get("data", {}).get("id")
                if order_id:
                    self.created_orders.append(order_id)
                    response.success()
                else:
                    response.failure(f"Create order failed: {data.get('error', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(3)
    def pay_order(self):
        """支付订单"""
        if not self.token:
            self.login()
            if not self.token:
                return

        # 获取待支付订单
        headers = {"Authorization": f"Bearer {self.token}"}

        params = {"status": "pending", "page": 0, "pageSize": 10}

        response = self.client.get(
            "/api/user/orders",
            params=params,
            headers=headers,
            name="[MixedOrder] Get Pending Orders"
        )

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                orders = data["data"].get("content", [])
                pending_orders = [o.get("id") for o in orders if o.get("id")]

                if pending_orders:
                    order_id = random.choice(pending_orders)

                    payload = {
                        "orderId": order_id,
                        "paymentMethod": random.choice(["wechat", "alipay"]),
                        "amount": random.uniform(10, 500),
                    }

                    with self.client.post(
                        "/api/user/orders/pay",
                        json=payload,
                        headers=headers,
                        catch_response=True,
                        name="[MixedOrder] Pay Order",
                    ) as pay_response:
                        if pay_response.status_code in [200, 201]:
                            pay_data = pay_response.json()
                            if pay_data.get("success") or pay_data.get("code") == 200:
                                pay_response.success()
                            else:
                                pay_response.failure(f"Payment failed: {pay_data.get('message', 'Unknown error')}")
                        else:
                            pay_response.failure(f"HTTP {pay_response.status_code}")

    @task(2)
    def query_orders(self):
        """查询订单"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        params = {"page": random.randint(0, 5), "pageSize": random.choice([10, 20])}

        with self.client.get(
            "/api/user/orders",
            params=params,
            headers=headers,
            catch_response=True,
            name="[MixedOrder] Query Orders",
        ) as response:
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(1)
    def cancel_order(self):
        """取消订单"""
        if not self.token:
            self.login()
            if not self.token:
                return

        # 获取待支付订单
        headers = {"Authorization": f"Bearer {self.token}"}

        params = {"status": "pending", "page": 0, "pageSize": 10}

        response = self.client.get(
            "/api/user/orders",
            params=params,
            headers=headers,
            name="[MixedOrder] Get Orders For Cancel"
        )

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                orders = data["data"].get("content", [])
                cancelable_orders = [o.get("id") for o in orders if o.get("id")]

                if cancelable_orders:
                    order_id = random.choice(cancelable_orders)

                    with self.client.post(
                        f"/api/user/orders/{order_id}/cancel",
                        headers=headers,
                        catch_response=True,
                        name="[MixedOrder] Cancel Order",
                    ) as cancel_response:
                        if cancel_response.status_code in [200, 201]:
                            cancel_data = cancel_response.json()
                            if cancel_data.get("success") or cancel_data.get("code") == 200:
                                cancel_response.success()
                            else:
                                cancel_response.failure(f"Cancel failed: {cancel_data.get('message', 'Unknown error')}")
                        else:
                            cancel_response.failure(f"HTTP {cancel_response.status_code}")

    def on_stop(self):
        """清理测试数据"""
        if self.token and self.created_orders:
            headers = {"Authorization": f"Bearer {self.token}"}
            for order_id in self.created_orders[:10]:
                try:
                    self.client.delete(
                        f"/api/user/orders/{order_id}",
                        headers=headers,
                        name="[MixedOrder] Cleanup Order"
                    )
                except:
                    pass


@events.test_start.add_listener
def on_test_start(environment, **kwargs):
    print("\n" + "=" * 60)
    print("性能测试开始")
    print("=" * 60)
    print(f"API地址: {performance_config.API_BASE_URL}")
    print(f"测试用户: {performance_config.TEST_USERS['user']['loginIdentifier']}")
    print(f"测试商家: {performance_config.TEST_USERS['merchant']['loginIdentifier']}")
    print("=" * 60 + "\n")


@events.test_stop.add_listener
def on_test_stop(environment, **kwargs):
    print("\n" + "=" * 60)
    print("性能测试结束")
    print("=" * 60)

    if hasattr(environment, "stats"):
        stats = environment.stats

        print("\n性能测试统计摘要:")
        print("-" * 60)

        for name, entry in stats.entries.items():
            if entry.num_requests > 0:
                print(f"\n接口: {name}")
                print(f"  总请求数: {entry.num_requests}")
                print(f"  失败数: {entry.num_failures}")
                print(f"  失败率: {entry.fail_ratio * 100:.2f}%")
                print(f"  平均响应时间: {entry.avg_response_time:.2f}ms")
                print(f"  最小响应时间: {entry.min_response_time:.2f}ms")
                print(f"  最大响应时间: {entry.max_response_time:.2f}ms")
                print(f"  中位数响应时间: {entry.median_response_time:.2f}ms")
                print(f"  95%响应时间: {entry.get_response_time_percentile(0.95):.2f}ms")
                print(f"  RPS: {entry.total_rps:.2f}")

        print("\n" + "-" * 60)
        print(f"总请求数: {stats.total.num_requests}")
        print(f"总失败数: {stats.total.num_failures}")
        print(f"总失败率: {stats.total.fail_ratio * 100:.2f}%")
        print(f"总平均响应时间: {stats.total.avg_response_time:.2f}ms")
        print(f"总RPS: {stats.total.total_rps:.2f}")

    print("=" * 60 + "\n")
