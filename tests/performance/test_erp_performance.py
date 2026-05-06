"""
ERP 系统性能测试
测试销售订单、库存查询、采购订单等核心接口的性能
"""

import json
import random
import time
from datetime import datetime

from config import performance_config
from locust import HttpUser, between, events, task
from locust.runners import MasterRunner, WorkerRunner


def generate_random_string(length=8):
    """生成随机字符串"""
    import string
    return "".join(random.choices(string.ascii_lowercase + string.digits, k=length))


class ERPSalesOrderUser(HttpUser):
    """
    ERP 销售订单接口性能测试
    测试销售订单创建、查询、审核等操作的并发性能
    """

    wait_time = between(1, 3)

    def on_start(self):
        """初始化登录"""
        self.merchant_credentials = performance_config.TEST_USERS["merchant"]
        self.token = None
        self.login()

    def login(self):
        """商家登录获取 token"""
        payload = {
            "loginIdentifier": self.merchant_credentials["loginIdentifier"],
            "password": self.merchant_credentials["password"],
        }

        response = self.client.post("/api/auth/merchant/login", json=payload, name="[ERP] Merchant Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(10)
    def create_sales_order(self):
        """创建销售订单"""
        if not self.token:
            self.login()
            if not self.token:
                return

        payload = {
            "customerId": random.randint(1, 100),
            "items": [
                {
                    "productId": random.randint(1, 50),
                    "quantity": random.randint(1, 10),
                    "price": round(random.uniform(10, 500), 2)
                }
            ],
            "remark": f"ERP Sales Order - {generate_random_string()}",
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.post(
            "/api/merchant/sales-orders",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[ERP] Create Sales Order",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code in [200, 201]:
                data = response.json()
                if data.get("success") or data.get("id") or data.get("code") == 200:
                    if response_time < 1000:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 1000ms")
                else:
                    response.failure(f"Create sales order failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(15)
    def query_sales_orders(self):
        """查询销售订单列表"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "page": random.randint(0, 10),
            "pageSize": random.choice([10, 20, 50]),
            "status": random.choice(["pending", "confirmed", "processing", "completed", "cancelled"]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/merchant/sales-orders",
            params=params,
            headers=headers,
            catch_response=True,
            name="[ERP] Query Sales Orders",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 300:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 300ms")
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(5)
    def approve_sales_order(self):
        """审核销售订单"""
        if not self.token:
            self.login()
            if not self.token:
                return

        order_id = random.randint(1, 1000)
        payload = {
            "orderId": order_id,
            "approved": random.choice([True, False]),
            "remark": f"Approval remark - {generate_random_string()}",
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.post(
            "/api/merchant/sales-orders/approve",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[ERP] Approve Sales Order",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code in [200, 201]:
                data = response.json()
                if data.get("success") or data.get("code") == 200:
                    if response_time < 500:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 500ms")
                else:
                    response.failure(f"Approve failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")


class ERPInventoryUser(HttpUser):
    """
    ERP 库存查询接口性能测试
    测试库存查询、库存调整等操作的并发性能
    """

    wait_time = between(0.5, 2)

    def on_start(self):
        """初始化登录"""
        self.merchant_credentials = performance_config.TEST_USERS["merchant"]
        self.token = None
        self.login()

    def login(self):
        """商家登录获取 token"""
        payload = {
            "loginIdentifier": self.merchant_credentials["loginIdentifier"],
            "password": self.merchant_credentials["password"],
        }

        response = self.client.post("/api/auth/merchant/login", json=payload, name="[ERP] Inventory Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(20)
    def query_inventory(self):
        """查询库存"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "productId": random.randint(1, 100),
            "warehouseId": random.randint(1, 10),
            "page": random.randint(0, 5),
            "pageSize": random.choice([20, 50, 100]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/merchant/inventory",
            params=params,
            headers=headers,
            catch_response=True,
            name="[ERP] Query Inventory",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 200:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 200ms")
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(10)
    def query_inventory_summary(self):
        """查询库存汇总"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "warehouseId": random.randint(1, 10),
            "category": random.choice(["all", "pet_food", "pet_supplies", "pet_services"]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/merchant/inventory/summary",
            params=params,
            headers=headers,
            catch_response=True,
            name="[ERP] Query Inventory Summary",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 300:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 300ms")
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(5)
    def adjust_inventory(self):
        """库存调整"""
        if not self.token:
            self.login()
            if not self.token:
                return

        payload = {
            "productId": random.randint(1, 100),
            "warehouseId": random.randint(1, 10),
            "adjustmentQuantity": random.randint(-50, 50),
            "reason": random.choice(["damage", "return", "correction", "transfer"]),
            "remark": f"Inventory adjustment - {generate_random_string()}",
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.post(
            "/api/merchant/inventory/adjust",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[ERP] Adjust Inventory",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code in [200, 201]:
                data = response.json()
                if data.get("success") or data.get("code") == 200:
                    if response_time < 500:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 500ms")
                else:
                    response.failure(f"Adjust failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")


class ERPPurchaseOrderUser(HttpUser):
    """
    ERP 采购订单接口压力测试
    测试采购订单创建、审核、入库等操作的并发性能
    """

    wait_time = between(2, 5)

    def on_start(self):
        """初始化登录"""
        self.merchant_credentials = performance_config.TEST_USERS["merchant"]
        self.token = None
        self.login()

    def login(self):
        """商家登录获取 token"""
        payload = {
            "loginIdentifier": self.merchant_credentials["loginIdentifier"],
            "password": self.merchant_credentials["password"],
        }

        response = self.client.post("/api/auth/merchant/login", json=payload, name="[ERP] Purchase Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(10)
    def create_purchase_order(self):
        """创建采购订单"""
        if not self.token:
            self.login()
            if not self.token:
                return

        payload = {
            "supplierId": random.randint(1, 50),
            "items": [
                {
                    "productId": random.randint(1, 100),
                    "quantity": random.randint(10, 100),
                    "unitPrice": round(random.uniform(5, 200), 2),
                }
            ],
            "expectedDeliveryDate": datetime.now().strftime("%Y-%m-%d"),
            "remark": f"Purchase order - {generate_random_string()}",
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.post(
            "/api/merchant/purchase-orders",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[ERP] Create Purchase Order",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code in [200, 201]:
                data = response.json()
                if data.get("success") or data.get("id") or data.get("code") == 200:
                    if response_time < 1000:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 1000ms")
                else:
                    response.failure(f"Create failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(15)
    def query_purchase_orders(self):
        """查询采购订单列表"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "page": random.randint(0, 10),
            "pageSize": random.choice([10, 20, 50]),
            "status": random.choice(["pending", "approved", "received", "cancelled"]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/merchant/purchase-orders",
            params=params,
            headers=headers,
            catch_response=True,
            name="[ERP] Query Purchase Orders",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 300:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 300ms")
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(5)
    def receive_purchase_order(self):
        """采购订单入库"""
        if not self.token:
            self.login()
            if not self.token:
                return

        payload = {
            "orderId": random.randint(1, 500),
            "warehouseId": random.randint(1, 10),
            "receivedItems": [
                {
                    "productId": random.randint(1, 100),
                    "receivedQuantity": random.randint(10, 100),
                }
            ],
            "remark": f"Receive order - {generate_random_string()}",
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.post(
            "/api/merchant/purchase-orders/receive",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[ERP] Receive Purchase Order",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code in [200, 201]:
                data = response.json()
                if data.get("success") or data.get("code") == 200:
                    if response_time < 800:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 800ms")
                else:
                    response.failure(f"Receive failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")


@events.test_start.add_listener
def on_test_start(environment, **kwargs):
    """测试开始事件"""
    print("\n" + "=" * 60)
    print("ERP 系统性能测试开始")
    print("=" * 60)
    print(f"API 地址：{performance_config.API_BASE_URL}")
    print(f"测试用户：{performance_config.TEST_USERS['merchant']['loginIdentifier']}")
    print("=" * 60 + "\n")


@events.test_stop.add_listener
def on_test_stop(environment, **kwargs):
    """测试结束事件"""
    print("\n" + "=" * 60)
    print("ERP 系统性能测试结束")
    print("=" * 60)

    if hasattr(environment, "stats"):
        stats = environment.stats

        print("\n性能测试统计摘要:")
        print("-" * 60)

        for name, entry in stats.entries.items():
            if entry.num_requests > 0:
                print(f"\n接口：{name}")
                print(f"  总请求数：{entry.num_requests}")
                print(f"  失败数：{entry.num_failures}")
                print(f"  失败率：{entry.fail_ratio * 100:.2f}%")
                print(f"  平均响应时间：{entry.avg_response_time:.2f}ms")
                print(f"  最小响应时间：{entry.min_response_time:.2f}ms")
                print(f"  最大响应时间：{entry.max_response_time:.2f}ms")
                print(f"  中位数响应时间：{entry.median_response_time:.2f}ms")
                print(f"  95% 响应时间：{entry.get_response_time_percentile(0.95):.2f}ms")
                print(f"  RPS: {entry.total_rps:.2f}")

        print("\n" + "-" * 60)
        print(f"总请求数：{stats.total.num_requests}")
        print(f"总失败数：{stats.total.num_failures}")
        print(f"总失败率：{stats.total.fail_ratio * 100:.2f}%")
        print(f"总平均响应时间：{stats.total.avg_response_time:.2f}ms")
        print(f"总 RPS: {stats.total.total_rps:.2f}")

    print("=" * 60 + "\n")
