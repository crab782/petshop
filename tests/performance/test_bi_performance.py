"""
BI 系统性能测试
BI(Business Intelligence) - 商业智能系统
测试仪表盘数据查询、报表生成、实时数据等核心功能的性能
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


def generate_date_range(days=30):
    """生成日期范围"""
    end_date = datetime.now()
    start_date = end_date - timedelta(days=days)
    return start_date.strftime("%Y-%m-%d"), end_date.strftime("%Y-%m-%d")


class BIDashboardUser(HttpUser):
    """
    BI 仪表盘数据查询性能测试
    测试仪表盘各项数据指标查询的并发性能
    """

    wait_time = between(1, 3)

    def on_start(self):
        """初始化登录"""
        self.admin_credentials = performance_config.TEST_USERS["admin"]
        self.token = None
        self.login()

    def login(self):
        """管理员登录获取 token"""
        payload = {
            "loginIdentifier": self.admin_credentials["loginIdentifier"],
            "password": self.admin_credentials["password"],
        }

        response = self.client.post("/api/auth/admin/login", json=payload, name="[BI] Admin Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(20)
    def query_dashboard_overview(self):
        """查询仪表盘概览数据"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "dateRange": random.choice(["today", "week", "month", "quarter", "year"]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/admin/dashboard/overview",
            params=params,
            headers=headers,
            catch_response=True,
            name="[BI] Query Dashboard Overview",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 500:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 500ms")
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(15)
    def query_sales_dashboard(self):
        """查询销售仪表盘"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        start_date, end_date = generate_date_range(random.randint(7, 90))

        params = {
            "startDate": start_date,
            "endDate": end_date,
            "groupBy": random.choice(["day", "week", "month"]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/admin/dashboard/sales",
            params=params,
            headers=headers,
            catch_response=True,
            name="[BI] Query Sales Dashboard",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 600:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 600ms")
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(10)
    def query_customer_dashboard(self):
        """查询客户仪表盘"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        start_date, end_date = generate_date_range(random.randint(7, 90))

        params = {
            "startDate": start_date,
            "endDate": end_date,
            "metrics": random.choice(["new_customers", "active_customers", "customer_retention", "all"]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/admin/dashboard/customers",
            params=params,
            headers=headers,
            catch_response=True,
            name="[BI] Query Customer Dashboard",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 500:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 500ms")
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(12)
    def query_inventory_dashboard(self):
        """查询库存仪表盘"""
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
            "/api/admin/dashboard/inventory",
            params=params,
            headers=headers,
            catch_response=True,
            name="[BI] Query Inventory Dashboard",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 400:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 400ms")
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(8)
    def query_performance_metrics(self):
        """查询业绩指标"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        start_date, end_date = generate_date_range(30)

        params = {
            "startDate": start_date,
            "endDate": end_date,
            "metrics": random.choice(["revenue", "profit", "order_count", "avg_order_value"]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/admin/dashboard/performance",
            params=params,
            headers=headers,
            catch_response=True,
            name="[BI] Query Performance Metrics",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 500:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 500ms")
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")


class BIReportUser(HttpUser):
    """
    BI 报表生成并发测试
    测试各类报表生成、导出、查询等操作的并发性能
    """

    wait_time = between(2, 5)

    def on_start(self):
        """初始化登录"""
        self.admin_credentials = performance_config.TEST_USERS["admin"]
        self.token = None
        self.login()

    def login(self):
        """管理员登录获取 token"""
        payload = {
            "loginIdentifier": self.admin_credentials["loginIdentifier"],
            "password": self.admin_credentials["password"],
        }

        response = self.client.post("/api/auth/admin/login", json=payload, name="[BI] Report Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(15)
    def generate_sales_report(self):
        """生成销售报表"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        start_date, end_date = generate_date_range(random.randint(7, 90))

        payload = {
            "reportType": "sales",
            "startDate": start_date,
            "endDate": end_date,
            "format": random.choice(["pdf", "excel", "csv"]),
            "groupBy": random.choice(["day", "week", "month", "product", "category"]),
        }

        start_time = time.time()
        with self.client.post(
            "/api/admin/reports/generate",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[BI] Generate Sales Report",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code in [200, 201]:
                data = response.json()
                if data.get("success") or data.get("reportId") or data.get("code") == 200:
                    if response_time < 2000:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 2000ms")
                else:
                    response.failure(f"Generate report failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(20)
    def query_report_list(self):
        """查询报表列表"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "page": random.randint(0, 10),
            "pageSize": random.choice([10, 20, 50]),
            "reportType": random.choice(["sales", "inventory", "customer", "financial", "all"]),
            "status": random.choice(["pending", "completed", "failed"]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/admin/reports",
            params=params,
            headers=headers,
            catch_response=True,
            name="[BI] Query Report List",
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

    @task(10)
    def download_report(self):
        """下载报表"""
        if not self.token:
            self.login()
            if not self.token:
                return

        report_id = random.randint(1, 500)
        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.get(
            f"/api/admin/reports/{report_id}/download",
            headers=headers,
            catch_response=True,
            name="[BI] Download Report",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                if response_time < 3000:
                    response.success()
                else:
                    response.failure(f"Response time {response_time:.2f}ms exceeds threshold 3000ms")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(5)
    def schedule_report(self):
        """定时生成报表"""
        if not self.token:
            self.login()
            if not self.token:
                return

        payload = {
            "reportType": random.choice(["sales", "inventory", "customer"]),
            "scheduleType": random.choice(["daily", "weekly", "monthly"]),
            "recipients": [f"user{random.randint(1, 100)}@example.com"],
            "format": random.choice(["pdf", "excel"]),
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.post(
            "/api/admin/reports/schedule",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[BI] Schedule Report",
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
                    response.failure(f"Schedule report failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")


class BIRealtimeDataUser(HttpUser):
    """
    BI 实时数据接口压力测试
    测试实时数据推送、实时监控、实时统计等操作的并发性能
    """

    wait_time = between(0.5, 2)

    def on_start(self):
        """初始化登录"""
        self.admin_credentials = performance_config.TEST_USERS["admin"]
        self.token = None
        self.login()

    def login(self):
        """管理员登录获取 token"""
        payload = {
            "loginIdentifier": self.admin_credentials["loginIdentifier"],
            "password": self.admin_credentials["password"],
        }

        response = self.client.post("/api/auth/admin/login", json=payload, name="[BI] Realtime Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(25)
    def query_realtime_orders(self):
        """查询实时订单数据"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "limit": random.choice([10, 20, 50, 100]),
            "status": random.choice(["all", "pending", "paid", "shipped"]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/admin/realtime/orders",
            params=params,
            headers=headers,
            catch_response=True,
            name="[BI] Query Realtime Orders",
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

    @task(20)
    def query_realtime_revenue(self):
        """查询实时营收数据"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "timeRange": random.choice(["1h", "6h", "12h", "24h"]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/admin/realtime/revenue",
            params=params,
            headers=headers,
            catch_response=True,
            name="[BI] Query Realtime Revenue",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 150:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 150ms")
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(15)
    def query_realtime_traffic(self):
        """查询实时流量数据"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "timeRange": random.choice(["1h", "6h", "12h", "24h"]),
            "metrics": random.choice(["pv", "uv", "ip", "all"]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/admin/realtime/traffic",
            params=params,
            headers=headers,
            catch_response=True,
            name="[BI] Query Realtime Traffic",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 150:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 150ms")
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(10)
    def query_realtime_inventory(self):
        """查询实时库存数据"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "warehouseId": random.randint(1, 10),
            "alertType": random.choice(["low_stock", "out_of_stock", "overstock", "all"]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/admin/realtime/inventory",
            params=params,
            headers=headers,
            catch_response=True,
            name="[BI] Query Realtime Inventory",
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

    @task(5)
    def query_system_health(self):
        """查询系统健康状态"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.get(
            "/api/admin/realtime/system-health",
            headers=headers,
            catch_response=True,
            name="[BI] Query System Health",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 100:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 100ms")
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")


@events.test_start.add_listener
def on_test_start(environment, **kwargs):
    """测试开始事件"""
    print("\n" + "=" * 60)
    print("BI 系统性能测试开始")
    print("=" * 60)
    print(f"API 地址：{performance_config.API_BASE_URL}")
    print(f"测试管理员：{performance_config.TEST_USERS['admin']['loginIdentifier']}")
    print("=" * 60 + "\n")


@events.test_stop.add_listener
def on_test_stop(environment, **kwargs):
    """测试结束事件"""
    print("\n" + "=" * 60)
    print("BI 系统性能测试结束")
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
