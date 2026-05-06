"""
持久负载测试场景 (24 小时)
持续 24 小时中等负载运行
监控系统稳定性
检测内存泄漏和性能下降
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


class EnduranceTestUser(HttpUser):
    """
    持久负载测试 - 模拟用户持续访问
    """

    wait_time = between(3, 8)  # 较长的等待时间，模拟真实用户行为

    def on_start(self):
        self.user_credentials = performance_config.TEST_USERS["user"]
        self.token = None
        self.login()

    def login(self):
        payload = {
            "loginIdentifier": self.user_credentials["loginIdentifier"],
            "password": self.user_credentials["password"],
        }

        response = self.client.post("/api/auth/login", json=payload, name="[Endurance] User Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(15)
    def browse_products(self):
        """浏览商品"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "page": random.randint(0, 5),
            "pageSize": random.choice([10, 20, 50]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/user/products",
            params=params,
            headers=headers,
            catch_response=True,
            name="[Endurance] Browse Products",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(10)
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
            name="[Endurance] View Product Detail",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(8)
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
            name="[Endurance] Query Orders",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(5)
    def query_appointments(self):
        """查询预约"""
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
            "/api/user/appointments",
            params=params,
            headers=headers,
            catch_response=True,
            name="[Endurance] Query Appointments",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(3)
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
            "remark": f"Endurance test order - {generate_random_string()}",
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.post(
            "/api/user/orders",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[Endurance] Create Order",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code in [200, 201]:
                data = response.json()
                if data.get("orderId") or data.get("id") or data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Create order failed: {data.get('message')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(2)
    def query_user_profile(self):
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
            name="[Endurance] Query User Profile",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message')}")
            else:
                response.failure(f"HTTP {response.status_code}")


class EnduranceTestMerchantUser(HttpUser):
    """
    持久负载测试 - 商家端
    """

    wait_time = between(5, 10)

    def on_start(self):
        self.merchant_credentials = performance_config.TEST_USERS["merchant"]
        self.token = None
        self.login()

    def login(self):
        payload = {
            "loginIdentifier": self.merchant_credentials["loginIdentifier"],
            "password": self.merchant_credentials["password"],
        }

        response = self.client.post("/api/auth/merchant/login", json=payload, name="[Endurance] Merchant Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(10)
    def query_merchant_orders(self):
        """商家查询订单"""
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
            "/api/merchant/orders",
            params=params,
            headers=headers,
            catch_response=True,
            name="[Endurance] Query Merchant Orders",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(5)
    def process_order(self):
        """处理订单"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        payload = {
            "orderId": random.randint(1, 1000),
            "action": random.choice(["confirm", "ship", "cancel"]),
        }

        start_time = time.time()
        with self.client.post(
            "/api/merchant/orders/process",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[Endurance] Process Order",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code in [200, 201]:
                data = response.json()
                if data.get("success") or data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Process failed: {data.get('message')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(3)
    def query_inventory(self):
        """查询库存"""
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
            "/api/merchant/inventory",
            params=params,
            headers=headers,
            catch_response=True,
            name="[Endurance] Query Inventory",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message')}")
            else:
                response.failure(f"HTTP {response.status_code}")


class EnduranceTestAdminUser(HttpUser):
    """
    持久负载测试 - 管理员端
    """

    wait_time = between(8, 15)

    def on_start(self):
        self.admin_credentials = performance_config.TEST_USERS["admin"]
        self.token = None
        self.login()

    def login(self):
        payload = {
            "loginIdentifier": self.admin_credentials["loginIdentifier"],
            "password": self.admin_credentials["password"],
        }

        response = self.client.post("/api/auth/admin/login", json=payload, name="[Endurance] Admin Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(10)
    def query_dashboard(self):
        """查询仪表盘"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "dateRange": random.choice(["today", "week", "month"]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/admin/dashboard/overview",
            params=params,
            headers=headers,
            catch_response=True,
            name="[Endurance] Query Dashboard",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(5)
    def query_users(self):
        """查询用户列表"""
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
            "/api/admin/users",
            params=params,
            headers=headers,
            catch_response=True,
            name="[Endurance] Query Users",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(3)
    def query_system_logs(self):
        """查询系统日志"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "page": random.randint(0, 5),
            "pageSize": random.choice([10, 20]),
            "level": random.choice(["INFO", "WARN", "ERROR", "ALL"]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/admin/system-logs",
            params=params,
            headers=headers,
            catch_response=True,
            name="[Endurance] Query System Logs",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message')}")
            else:
                response.failure(f"HTTP {response.status_code}")


# 性能指标记录
performance_metrics = {
    "start_time": None,
    "hourly_stats": {},
    "memory_usage": [],
    "response_times": [],
    "error_rates": [],
}


@events.test_start.add_listener
def on_test_start(environment, **kwargs):
    """测试开始事件"""
    performance_metrics["start_time"] = datetime.now()
    
    print("\n" + "=" * 80)
    print("持久负载测试场景 (24 小时) 开始")
    print("=" * 80)
    print(f"API 地址：{performance_config.API_BASE_URL}")
    print(f"测试开始时间：{performance_metrics['start_time'].strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"预计结束时间：{(performance_metrics['start_time'] + timedelta(hours=24)).strftime('%Y-%m-%d %H:%M:%S')}")
    print("\n监控指标:")
    print("  - 响应时间趋势")
    print("  - 错误率趋势")
    print("  - 内存使用情况")
    print("  - 系统稳定性")
    print("\n检测目标:")
    print("  - 内存泄漏")
    print("  - 性能下降")
    print("  - 资源耗尽")
    print("  - 系统崩溃")
    print("=" * 80 + "\n")


@events.test_stop.add_listener
def on_test_stop(environment, **kwargs):
    """测试结束事件"""
    end_time = datetime.now()
    duration = end_time - performance_metrics["start_time"] if performance_metrics["start_time"] else timedelta()
    
    print("\n" + "=" * 80)
    print("持久负载测试场景 (24 小时) 结束")
    print("=" * 80)
    print(f"测试开始时间：{performance_metrics['start_time'].strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"测试结束时间：{end_time.strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"总运行时长：{duration}")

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
                print(f"  失败率：{entry.fail_ratio * 100:.4f}%")
                print(f"  平均响应时间：{entry.avg_response_time:.2f}ms")
                print(f"  最小响应时间：{entry.min_response_time:.2f}ms")
                print(f"  最大响应时间：{entry.max_response_time:.2f}ms")
                print(f"  中位数响应时间：{entry.median_response_time:.2f}ms")
                print(f"  95% 响应时间：{entry.get_response_time_percentile(0.95):.2f}ms")
                print(f"  99% 响应时间：{entry.get_response_time_percentile(0.99):.2f}ms")

        if total_requests > 0:
            overall_error_rate = (total_failures / total_requests) * 100

            print("\n" + "-" * 80)
            print(f"总体统计:")
            print(f"  总请求数：{total_requests:,}")
            print(f"  总失败数：{total_failures:,}")
            print(f"  总失败率：{overall_error_rate:.4f}%")

            print("\n持久负载测试结论:")
            print("-" * 40)
            
            if overall_error_rate < 0.1:
                print("✅ 系统稳定性优秀 (< 0.1% 错误率)")
            elif overall_error_rate < 1:
                print("✅ 系统稳定性良好 (< 1% 错误率)")
            elif overall_error_rate < 5:
                print("⚠️ 系统稳定性可接受 (< 5% 错误率)")
            else:
                print("❌ 系统稳定性不达标 (>= 5% 错误率)")

            print("\n内存泄漏检测:")
            print("-" * 40)
            if len(performance_metrics["memory_usage"]) >= 2:
                initial_memory = performance_metrics["memory_usage"][0]
                final_memory = performance_metrics["memory_usage"][-1]
                memory_growth = ((final_memory - initial_memory) / initial_memory) * 100 if initial_memory > 0 else 0
                
                if memory_growth < 10:
                    print(f"✅ 无明显内存泄漏 (内存增长：{memory_growth:.2f}%)")
                elif memory_growth < 30:
                    print(f"⚠️ 轻微内存增长 (内存增长：{memory_growth:.2f}%)")
                else:
                    print(f"❌ 存在内存泄漏风险 (内存增长：{memory_growth:.2f}%)")
            else:
                print("⚠️ 数据不足，无法判断内存泄漏")

            print("\n性能下降检测:")
            print("-" * 40)
            if len(performance_metrics["response_times"]) >= 2:
                initial_rt = performance_metrics["response_times"][0]
                final_rt = performance_metrics["response_times"][-1]
                rt_growth = ((final_rt - initial_rt) / initial_rt) * 100 if initial_rt > 0 else 0
                
                if rt_growth < 20:
                    print(f"✅ 性能稳定 (响应时间增长：{rt_growth:.2f}%)")
                elif rt_growth < 50:
                    print(f"⚠️ 轻微性能下降 (响应时间增长：{rt_growth:.2f}%)")
                else:
                    print(f"❌ 性能下降明显 (响应时间增长：{rt_growth:.2f}%)")
            else:
                print("⚠️ 数据不足，无法判断性能下降")

    print("=" * 80 + "\n")


# 定时记录性能指标
@events.request.add_listener
def on_request(request_type, name, response_time, response_length, exception, **kwargs):
    """记录每次请求的性能指标"""
    performance_metrics["response_times"].append(response_time)
    
    # 每小时记录一次统计
    current_hour = datetime.now().strftime("%Y-%m-%d %H:00")
    if current_hour not in performance_metrics["hourly_stats"]:
        performance_metrics["hourly_stats"][current_hour] = {
            "requests": 0,
            "failures": 0,
            "total_response_time": 0,
        }
    
    performance_metrics["hourly_stats"][current_hour]["requests"] += 1
    performance_metrics["hourly_stats"][current_hour]["total_response_time"] += response_time
    
    if exception:
        performance_metrics["hourly_stats"][current_hour]["failures"] += 1


# 运行配置说明
if __name__ == "__main__":
    print("=" * 80)
    print("持久负载测试运行配置")
    print("=" * 80)
    print("\n运行命令示例:")
    print("\n1. 运行 24 小时持久负载测试:")
    print("   locust -f tests/performance/test_endurance_test.py --headless -u 100 -r 10 --run-time 24h --host http://localhost:8080")
    print("\n2. 运行 1 小时快速测试 (验证用):")
    print("   locust -f tests/performance/test_endurance_test.py --headless -u 50 -r 5 --run-time 1h --host http://localhost:8080")
    print("\n3. 分布式运行 (主节点):")
    print("   locust -f tests/performance/test_endurance_test.py --master --expect-workers 3 --headless -u 300 -r 30 --run-time 24h --host http://localhost:8080")
    print("\n4. 生成 HTML 报告:")
    print("   locust -f tests/performance/test_endurance_test.py --headless -u 100 -r 10 --run-time 24h --host http://localhost:8080 --html reports/endurance_report.html")
    print("=" * 80)
