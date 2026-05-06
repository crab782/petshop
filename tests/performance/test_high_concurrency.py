"""
高并发测试场景 (1000+ 并发)
模拟 1000 并发用户访问核心接口
测试系统稳定性和响应时间
监控错误率 (< 0.1%)
"""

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


class HighConcurrencyLoginUser(HttpUser):
    """
    高并发登录场景 - 模拟 1000+ 用户同时登录
    """

    wait_time = between(0.1, 0.5)  # 非常短的等待时间，模拟高并发
    min_wait = 100
    max_wait = 500

    def on_start(self):
        self.user_credentials = performance_config.TEST_USERS["user"]
        self.merchant_credentials = performance_config.TEST_USERS["merchant"]
        self.admin_credentials = performance_config.TEST_USERS["admin"]

    @task(3)
    def user_login(self):
        """用户登录"""
        payload = {
            "loginIdentifier": self.user_credentials["loginIdentifier"],
            "password": self.user_credentials["password"],
        }

        start_time = time.time()
        with self.client.post(
            "/api/auth/login",
            json=payload,
            catch_response=True,
            name="[HighConcurrency] User Login",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 1000:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms > 1000ms")
                else:
                    response.failure(f"Login failed: {data.get('message')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(2)
    def merchant_login(self):
        """商家登录"""
        payload = {
            "loginIdentifier": self.merchant_credentials["loginIdentifier"],
            "password": self.merchant_credentials["password"],
        }

        start_time = time.time()
        with self.client.post(
            "/api/auth/merchant/login",
            json=payload,
            catch_response=True,
            name="[HighConcurrency] Merchant Login",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 1000:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms > 1000ms")
                else:
                    response.failure(f"Login failed: {data.get('message')}")
            else:
                response.failure(f"HTTP {response.status_code}")


class HighConcurrencyQueryUser(HttpUser):
    """
    高并发查询场景 - 模拟 1000+ 用户同时查询
    """

    wait_time = between(0.1, 0.3)
    min_wait = 100
    max_wait = 300

    def on_start(self):
        self.user_credentials = performance_config.TEST_USERS["user"]
        self.token = None
        self.login()

    def login(self):
        payload = {
            "loginIdentifier": self.user_credentials["loginIdentifier"],
            "password": self.user_credentials["password"],
        }

        response = self.client.post("/api/auth/login", json=payload, name="[HighConcurrency] Query Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(10)
    def query_orders(self):
        """查询订单"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "page": random.randint(0, 10),
            "pageSize": random.choice([10, 20, 50]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/user/orders",
            params=params,
            headers=headers,
            catch_response=True,
            name="[HighConcurrency] Query Orders",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 500:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms > 500ms")
                else:
                    response.failure(f"Query failed: {data.get('message')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(10)
    def query_products(self):
        """查询商品"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "page": random.randint(0, 10),
            "pageSize": random.choice([20, 50, 100]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/user/products",
            params=params,
            headers=headers,
            catch_response=True,
            name="[HighConcurrency] Query Products",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 300:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms > 300ms")
                else:
                    response.failure(f"Query failed: {data.get('message')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(8)
    def query_appointments(self):
        """查询预约"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "page": random.randint(0, 10),
            "pageSize": random.choice([10, 20, 50]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/user/appointments",
            params=params,
            headers=headers,
            catch_response=True,
            name="[HighConcurrency] Query Appointments",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 400:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms > 400ms")
                else:
                    response.failure(f"Query failed: {data.get('message')}")
            else:
                response.failure(f"HTTP {response.status_code}")


class HighConcurrencyCreateOrderUser(HttpUser):
    """
    高并发创建订单场景 - 模拟 1000+ 用户同时下单
    """

    wait_time = between(0.5, 1)
    min_wait = 500
    max_wait = 1000

    def on_start(self):
        self.user_credentials = performance_config.TEST_USERS["user"]
        self.token = None
        self.login()

    def login(self):
        payload = {
            "loginIdentifier": self.user_credentials["loginIdentifier"],
            "password": self.user_credentials["password"],
        }

        response = self.client.post("/api/auth/login", json=payload, name="[HighConcurrency] Order Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(5)
    def create_order(self):
        """创建订单"""
        if not self.token:
            self.login()
            if not self.token:
                return

        payload = {
            "items": [
                {
                    "productId": random.randint(1, 50),
                    "quantity": random.randint(1, 3)
                }
            ],
            "addressId": random.randint(1, 10),
            "remark": f"High concurrency order - {generate_random_string()}",
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.post(
            "/api/user/orders",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[HighConcurrency] Create Order",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code in [200, 201]:
                data = response.json()
                if data.get("orderId") or data.get("id") or data.get("code") == 200:
                    if response_time < 1500:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms > 1500ms")
                else:
                    response.failure(f"Create order failed: {data.get('message')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(3)
    def create_appointment(self):
        """创建预约"""
        if not self.token:
            self.login()
            if not self.token:
                return

        from datetime import datetime, timedelta
        appointment_time = datetime.now() + timedelta(days=random.randint(1, 7))
        appointment_time = appointment_time.replace(
            hour=random.randint(9, 18),
            minute=random.choice([0, 15, 30, 45])
        )

        payload = {
            "serviceId": random.randint(1, 20),
            "petId": random.randint(1, 10),
            "appointmentTime": appointment_time.strftime("%Y-%m-%dT%H:%M:%S"),
            "merchantId": random.randint(1, 50),
            "remark": f"High concurrency appointment - {generate_random_string()}",
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.post(
            "/api/user/appointments",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[HighConcurrency] Create Appointment",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code in [200, 201]:
                data = response.json()
                if data.get("success") or data.get("id") or data.get("code") == 200:
                    if response_time < 1500:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms > 1500ms")
                else:
                    response.failure(f"Create appointment failed: {data.get('message')}")
            else:
                response.failure(f"HTTP {response.status_code}")


class HighConcurrencyMixedScenarioUser(HttpUser):
    """
    高并发混合场景 - 模拟真实用户行为的混合操作
    """

    wait_time = between(0.3, 1)
    min_wait = 300
    max_wait = 1000

    def on_start(self):
        self.user_credentials = performance_config.TEST_USERS["user"]
        self.token = None
        self.login()

    def login(self):
        payload = {
            "loginIdentifier": self.user_credentials["loginIdentifier"],
            "password": self.user_credentials["password"],
        }

        response = self.client.post("/api/auth/login", json=payload, name="[HighConcurrency] Mixed Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(5)
    def browse_products(self):
        """浏览商品"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "page": random.randint(0, 5),
            "pageSize": random.choice([20, 50]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/user/products",
            params=params,
            headers=headers,
            catch_response=True,
            name="[HighConcurrency] Browse Products",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                if data.get("code") == 200:
                    response.success() if response_time < 400 else response.failure(f"Response time {response_time:.2f}ms > 400ms")
                else:
                    response.failure(f"Query failed: {data.get('message')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(3)
    def view_product_detail(self):
        """查看商品详情"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        product_id = random.randint(1, 100)

        start_time = time.time()
        with self.client.get(
            f"/api/user/products/{product_id}",
            headers=headers,
            catch_response=True,
            name="[HighConcurrency] View Product Detail",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 300:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms > 300ms")
                else:
                    response.failure(f"Query failed: {data.get('message')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(2)
    def query_user_info(self):
        """查询用户信息"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.get(
            "/api/user/profile",
            headers=headers,
            catch_response=True,
            name="[HighConcurrency] Query User Info",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 200:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms > 200ms")
                else:
                    response.failure(f"Query failed: {data.get('message')}")
            else:
                response.failure(f"HTTP {response.status_code}")


@events.test_start.add_listener
def on_test_start(environment, **kwargs):
    """测试开始事件"""
    print("\n" + "=" * 80)
    print("高并发测试场景 (1000+ 并发) 开始")
    print("=" * 80)
    print(f"API 地址：{performance_config.API_BASE_URL}")
    print(f"目标并发数：1000+")
    print(f"错误率目标：< 0.1%")
    print(f"响应时间目标：")
    print(f"  - 登录接口：< 1000ms")
    print(f"  - 查询接口：< 500ms")
    print(f"  - 创建订单：< 1500ms")
    print("=" * 80 + "\n")


@events.test_stop.add_listener
def on_test_stop(environment, **kwargs):
    """测试结束事件"""
    print("\n" + "=" * 80)
    print("高并发测试场景 (1000+ 并发) 结束")
    print("=" * 80)

    if hasattr(environment, "stats"):
        stats = environment.stats

        print("\n性能测试统计摘要:")
        print("-" * 80)

        total_requests = 0
        total_failures = 0
        total_avg_response_time = 0

        for name, entry in stats.entries.items():
            if entry.num_requests > 0:
                total_requests += entry.num_requests
                total_failures += entry.num_failures
                total_avg_response_time += entry.avg_response_time * entry.num_requests

                print(f"\n接口：{name}")
                print(f"  总请求数：{entry.num_requests:,}")
                print(f"  失败数：{entry.num_failures:,}")
                print(f"  失败率：{entry.fail_ratio * 100:.4f}%")
                print(f"  平均响应时间：{entry.avg_response_time:.2f}ms")
                print(f"  最小响应时间：{entry.min_response_time:.2f}ms")
                print(f"  最大响应时间：{entry.max_response_time:.2f}ms")
                print(f"  中位数响应时间：{entry.median_response_time:.2f}ms")
                print(f"  95% 响应时间：{entry.get_response_time_percentile(0.95):.2f}ms")
                print(f"  99% 响应时间：{entry.get_response_time_percentile(0.99):.2f}ms")
                print(f"  RPS: {entry.total_rps:.2f}")

                # 检查错误率是否达标
                if entry.fail_ratio > 0.001:  # 0.1%
                    print(f"  ⚠️  警告：错误率超过 0.1% 目标！")

        if total_requests > 0:
            overall_error_rate = (total_failures / total_requests) * 100
            overall_avg_response_time = total_avg_response_time / total_requests

            print("\n" + "-" * 80)
            print(f"总体统计:")
            print(f"  总请求数：{total_requests:,}")
            print(f"  总失败数：{total_failures:,}")
            print(f"  总失败率：{overall_error_rate:.4f}%")
            print(f"  总平均响应时间：{overall_avg_response_time:.2f}ms")

            if overall_error_rate < 0.1:
                print(f"\n✅ 错误率达标 (< 0.1%)")
            else:
                print(f"\n❌ 错误率未达标 (>= 0.1%)")

    print("=" * 80 + "\n")


# 分布式运行配置
if __name__ == "__main__":
    import os

    print("=" * 80)
    print("高并发测试运行配置")
    print("=" * 80)
    print("\n运行命令示例:")
    print("\n1. 单机运行 (1000 并发):")
    print("   locust -f tests/performance/test_high_concurrency.py --headless -u 1000 -r 100 --run-time 10m --host http://localhost:8080")
    print("\n2. 分布式运行 (主节点):")
    print("   locust -f tests/performance/test_high_concurrency.py --master --expect-workers 5 --headless -u 1000 -r 100 --run-time 10m --host http://localhost:8080")
    print("\n3. 分布式运行 (工作节点):")
    print("   locust -f tests/performance/test_high_concurrency.py --worker --master-host=localhost")
    print("=" * 80)
