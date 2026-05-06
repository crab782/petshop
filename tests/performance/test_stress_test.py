"""
压力测试场景
系统负载达到设计峰值 150%
测试系统不崩溃和自动恢复能力
监控性能下降在可接受范围
"""

import random
import time
from datetime import datetime, timedelta

from config import performance_config
from locust import HttpUser, between, events, task


def generate_random_string(length=8):
    """生成随机字符串"""
    import string
    return "".join(random.choices(string.ascii_lowercase + string.digits, k=length))


class StressTestLightUser(HttpUser):
    """
    轻量级压力测试 - 1.5 倍设计负载
    """

    wait_time = between(2, 5)

    def on_start(self):
        self.user_credentials = performance_config.TEST_USERS["user"]
        self.token = None
        self.login()

    def login(self):
        payload = {
            "loginIdentifier": self.user_credentials["loginIdentifier"],
            "password": self.user_credentials["password"],
        }

        response = self.client.post("/api/auth/login", json=payload, name="[Stress] Light Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(10)
    def query_operations(self):
        """查询操作"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "page": random.randint(0, 5),
            "pageSize": random.choice([10, 20]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/user/orders",
            params=params,
            headers=headers,
            catch_response=True,
            name="[Stress] Query Operations",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 1000:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms > 1000ms (acceptable degradation)")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(5)
    def create_operations(self):
        """创建操作"""
        if not self.token:
            self.login()
            if not self.token:
                return

        payload = {
            "items": [{"productId": random.randint(1, 50), "quantity": random.randint(1, 2)}],
            "addressId": 1,
            "remark": f"Stress test - {generate_random_string()}",
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.post(
            "/api/user/orders",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[Stress] Create Operations",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code in [200, 201]:
                data = response.json()
                if data.get("orderId") or data.get("id") or data.get("code") == 200:
                    if response_time < 2000:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms > 2000ms (acceptable degradation)")
            else:
                response.failure(f"HTTP {response.status_code}")


class StressTestMediumUser(HttpUser):
    """
    中等压力测试 - 2 倍设计负载
    """

    wait_time = between(1, 3)

    def on_start(self):
        self.user_credentials = performance_config.TEST_USERS["user"]
        self.token = None
        self.login()

    def login(self):
        payload = {
            "loginIdentifier": self.user_credentials["loginIdentifier"],
            "password": self.user_credentials["password"],
        }

        response = self.client.post("/api/auth/login", json=payload, name="[Stress] Medium Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(8)
    def query_with_filters(self):
        """带过滤条件的查询"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "page": random.randint(0, 10),
            "pageSize": random.choice([10, 20, 50]),
            "status": random.choice(["pending", "paid", "shipped", "completed"]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/user/orders",
            params=params,
            headers=headers,
            catch_response=True,
            name="[Stress] Query With Filters",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 1500:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms > 1500ms (acceptable degradation)")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(5)
    def complex_operations(self):
        """复杂操作"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.get(
            "/api/user/appointments",
            params={"page": 0, "pageSize": 50},
            headers=headers,
            catch_response=True,
            name="[Stress] Complex Operations",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 1500:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms > 1500ms (acceptable degradation)")
            else:
                response.failure(f"HTTP {response.status_code}")


class StressTestHeavyUser(HttpUser):
    """
    重量级压力测试 - 3 倍设计负载
    """

    wait_time = between(0.5, 2)

    def on_start(self):
        self.user_credentials = performance_config.TEST_USERS["user"]
        self.token = None
        self.login()

    def login(self):
        payload = {
            "loginIdentifier": self.user_credentials["loginIdentifier"],
            "password": self.user_credentials["password"],
        }

        response = self.client.post("/api/auth/login", json=payload, name="[Stress] Heavy Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(10)
    def high_frequency_queries(self):
        """高频查询"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.get(
            "/api/user/products",
            params={"page": random.randint(0, 3), "pageSize": 20},
            headers=headers,
            catch_response=True,
            name="[Stress] High Frequency Queries",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 2000:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms > 2000ms (acceptable degradation)")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(5)
    def data_intensive_operations(self):
        """数据密集型操作"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.get(
            "/api/user/orders",
            params={"page": 0, "pageSize": 100},
            headers=headers,
            catch_response=True,
            name="[Stress] Data Intensive Operations",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 2500:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms > 2500ms (acceptable degradation)")
            else:
                response.failure(f"HTTP {response.status_code}")


class StressTestBreakdownUser(HttpUser):
    """
    崩溃点测试 - 超出系统设计负载
    测试系统容错能力和自动恢复
    """

    wait_time = between(0.1, 0.5)

    def on_start(self):
        self.user_credentials = performance_config.TEST_USERS["user"]
        self.token = None
        self.login()

    def login(self):
        payload = {
            "loginIdentifier": self.user_credentials["loginIdentifier"],
            "password": self.user_credentials["password"],
        }

        response = self.client.post("/api/auth/login", json=payload, name="[Stress] Breakdown Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(10)
    def extreme_load_queries(self):
        """极限负载查询"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.get(
            "/api/user/orders",
            headers=headers,
            catch_response=True,
            name="[Stress] Extreme Load Queries",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message')}")
            elif response.status_code == 503:
                response.success()
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(3)
    def recovery_test(self):
        """恢复测试 - 在压力下尝试访问"""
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
            name="[Stress] Recovery Test",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message')}")
            elif response.status_code in [429, 503]:
                response.success()
            else:
                response.failure(f"HTTP {response.status_code}")


class StressTestMerchantUser(HttpUser):
    """
    商家端压力测试
    """

    wait_time = between(1, 3)

    def on_start(self):
        self.merchant_credentials = performance_config.TEST_USERS["merchant"]
        self.token = None
        self.login()

    def login(self):
        payload = {
            "loginIdentifier": self.merchant_credentials["loginIdentifier"],
            "password": self.merchant_credentials["password"],
        }

        response = self.client.post("/api/auth/merchant/login", json=payload, name="[Stress] Merchant Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(10)
    def merchant_queries(self):
        """商家查询"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.get(
            "/api/merchant/orders",
            params={"page": random.randint(0, 5), "pageSize": random.choice([10, 20, 50])},
            headers=headers,
            catch_response=True,
            name="[Stress] Merchant Queries",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 1500:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms > 1500ms (acceptable degradation)")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(5)
    def merchant_operations(self):
        """商家操作"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        payload = {
            "orderId": random.randint(1, 1000),
            "trackingNumber": f"SF{generate_random_string(10)}",
            "carrier": random.choice(["顺丰", "中通", "圆通"]),
        }

        start_time = time.time()
        with self.client.post(
            "/api/merchant/orders/ship",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[Stress] Merchant Operations",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code in [200, 201]:
                data = response.json()
                if data.get("success") or data.get("code") == 200:
                    if response_time < 2000:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms > 2000ms (acceptable degradation)")
            else:
                response.failure(f"HTTP {response.status_code}")


@events.test_start.add_listener
def on_test_start(environment, **kwargs):
    """测试开始事件"""
    print("\n" + "=" * 80)
    print("压力测试场景开始")
    print("=" * 80)
    print(f"API 地址：{performance_config.API_BASE_URL}")
    print("\n压力测试阶段:")
    print("  1. 轻量级压力测试 (1.5x 设计负载)")
    print("  2. 中等压力测试 (2x 设计负载)")
    print("  3. 重量级压力测试 (3x 设计负载)")
    print("  4. 崩溃点测试 (超出设计负载)")
    print("\n性能下降可接受范围:")
    print("  - 1.5x 负载: 响应时间 < 2x 正常值")
    print("  - 2x 负载: 响应时间 < 3x 正常值")
    print("  - 3x 负载: 响应时间 < 5x 正常值")
    print("  - 崩溃点: 系统不应完全崩溃，应有容错能力")
    print("=" * 80 + "\n")


@events.test_stop.add_listener
def on_test_stop(environment, **kwargs):
    """测试结束事件"""
    print("\n" + "=" * 80)
    print("压力测试场景结束")
    print("=" * 80)

    if hasattr(environment, "stats"):
        stats = environment.stats

        print("\n性能测试统计摘要:")
        print("-" * 80)

        total_requests = 0
        total_failures = 0

        for name, entry in stats.entries.items():
            if entry.num_requests > 0:
                total_requests += entry.num_requests
                total_failures += entry.num_failures

                print(f"\n接口：{name}")
                print(f"  总请求数：{entry.num_requests:,}")
                print(f"  失败数：{entry.num_failures:,}")
                print(f"  失败率：{entry.fail_ratio * 100:.2f}%")
                print(f"  平均响应时间：{entry.avg_response_time:.2f}ms")
                print(f"  最大响应时间：{entry.max_response_time:.2f}ms")
                print(f"  95% 响应时间：{entry.get_response_time_percentile(0.95):.2f}ms")
                print(f"  99% 响应时间：{entry.get_response_time_percentile(0.99):.2f}ms")

                # 性能下降分析
                avg_time = entry.avg_response_time
                if avg_time < 500:
                    status = "✅ 正常"
                elif avg_time < 1000:
                    status = "⚠️ 轻微下降"
                elif avg_time < 2000:
                    status = "⚠️ 中度下降"
                elif avg_time < 5000:
                    status = "❌ 严重下降"
                else:
                    status = "❌ 系统瓶颈"
                print(f"  性能状态：{status}")

        if total_requests > 0:
            overall_error_rate = (total_failures / total_requests) * 100

            print("\n" + "-" * 80)
            print(f"总体统计:")
            print(f"  总请求数：{total_requests:,}")
            print(f"  总失败数：{total_failures:,}")
            print(f"  总失败率：{overall_error_rate:.2f}%")

            if overall_error_rate < 1:
                print(f"\n✅ 系统稳定性达标 (< 1% 错误率)")
            elif overall_error_rate < 5:
                print(f"\n⚠️ 系统稳定性可接受 (< 5% 错误率)")
            else:
                print(f"\n❌ 系统稳定性不达标 (>= 5% 错误率)")

            print("\n压力测试结论:")
            print("-" * 40)
            if overall_error_rate < 5:
                print("✅ 系统能够承受设计的 150% 负载")
                print("✅ 系统具有容错能力")
                print("✅ 性能下降在可接受范围内")
            else:
                print("❌ 系统无法承受设计的 150% 负载")
                print("❌ 需要优化系统性能或增加资源")

    print("=" * 80 + "\n")
