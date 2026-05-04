"""
BI 实时数据 API 性能测试文件
包含实时指标、地域数据等接口的性能测试
"""

import json
import random
from datetime import datetime, timedelta

from config import performance_config
from locust import HttpUser, between, events, task


class BILoginUser(HttpUser):
    """
    BI 管理员登录性能测试
    响应时间基准 < 500ms
    """

    wait_time = between(1, 3)

    def on_start(self):
        self.admin_credentials = performance_config.TEST_USERS.get("admin", {
            "loginIdentifier": "admin",
            "password": "admin123"
        })
        self.thresholds = performance_config.PERFORMANCE_THRESHOLDS.get("login", {
            "avg_response_time": 500,
            "max_response_time": 1000,
            "error_rate": 0.01
        })

    @task(10)
    def admin_login(self):
        payload = {
            "loginIdentifier": self.admin_credentials["loginIdentifier"],
            "password": self.admin_credentials["password"],
        }

        with self.client.post(
            "/api/auth/admin/login", 
            json=payload, 
            catch_response=True, 
            name="[BI] Admin Login"
        ) as response:
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Login failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")


class BIRealtimeMetricsUser(HttpUser):
    """
    BI 实时指标 API 性能测试
    响应时间基准 < 200ms
    """

    wait_time = between(0.5, 2)

    def on_start(self):
        self.admin_credentials = performance_config.TEST_USERS.get("admin", {
            "loginIdentifier": "admin",
            "password": "admin123"
        })
        self.token = None
        self.login()

    def login(self):
        payload = {
            "loginIdentifier": self.admin_credentials["loginIdentifier"],
            "password": self.admin_credentials["password"],
        }

        response = self.client.post(
            "/api/auth/admin/login", 
            json=payload, 
            name="[BI Metrics] Login"
        )

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(10)
    def get_realtime_metrics(self):
        """获取实时指标 - 核心接口"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        with self.client.get(
            "/api/admin/bi/realtime/metrics",
            headers=headers,
            catch_response=True,
            name="[BI] Get Realtime Metrics",
        ) as response:
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(8)
    def get_realtime_gmv(self):
        """获取实时 GMV"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        with self.client.get(
            "/api/admin/bi/realtime/gmv",
            headers=headers,
            catch_response=True,
            name="[BI] Get Realtime GMV",
        ) as response:
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(8)
    def get_realtime_orders(self):
        """获取实时订单"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        with self.client.get(
            "/api/admin/bi/realtime/orders",
            headers=headers,
            catch_response=True,
            name="[BI] Get Realtime Orders",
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
    def get_active_merchants(self):
        """获取活跃商户"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        today = datetime.now().strftime("%Y-%m-%d")

        with self.client.get(
            f"/api/admin/bi/realtime/merchants?date={today}",
            headers=headers,
            catch_response=True,
            name="[BI] Get Active Merchants",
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
    def get_user_retention(self):
        """获取用户留存"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        today = datetime.now().strftime("%Y-%m-%d")
        week_ago = (datetime.now() - timedelta(days=7)).strftime("%Y-%m-%d")

        with self.client.get(
            f"/api/admin/bi/realtime/users?startDate={week_ago}&endDate={today}",
            headers=headers,
            catch_response=True,
            name="[BI] Get User Retention",
        ) as response:
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")


class BIRegionDataUser(HttpUser):
    """
    BI 地域数据 API 性能测试
    响应时间基准 < 300ms
    """

    wait_time = between(1, 3)

    def on_start(self):
        self.admin_credentials = performance_config.TEST_USERS.get("admin", {
            "loginIdentifier": "admin",
            "password": "admin123"
        })
        self.token = None
        self.login()

    def login(self):
        payload = {
            "loginIdentifier": self.admin_credentials["loginIdentifier"],
            "password": self.admin_credentials["password"],
        }

        response = self.client.post(
            "/api/auth/admin/login", 
            json=payload, 
            name="[BI Region] Login"
        )

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(10)
    def get_region_stats(self):
        """获取地域统计"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        region_level = random.choice(["province", "city", "district"])

        with self.client.get(
            f"/api/admin/bi/regions/stats?regionLevel={region_level}",
            headers=headers,
            catch_response=True,
            name="[BI] Get Region Stats",
        ) as response:
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(8)
    def get_heatmap_data(self):
        """获取热力图数据"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        metric_type = random.choice(["gmv", "order", "user", "merchant"])
        region_level = random.choice(["province", "city"])

        with self.client.get(
            f"/api/admin/bi/regions/heatmap?metricType={metric_type}&regionLevel={region_level}",
            headers=headers,
            catch_response=True,
            name="[BI] Get Heatmap Data",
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
    def get_region_anomalies(self):
        """获取地域异常"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        with self.client.get(
            "/api/admin/bi/regions/anomalies",
            headers=headers,
            catch_response=True,
            name="[BI] Get Region Anomalies",
        ) as response:
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(3)
    def drill_down_region(self):
        """地域下钻查询"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        
        payload = {
            "regionCode": random.choice(["110000", "310000", "440000", "330000"]),
            "regionLevel": "province",
            "targetLevel": "city",
            "metricType": "gmv"
        }

        with self.client.post(
            "/api/admin/bi/regions/drill-down",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[BI] Drill Down Region",
        ) as response:
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")


class BIConcurrentUser(HttpUser):
    """
    BI 并发查询测试
    模拟多个管理员同时查询 BI 数据
    响应时间基准 < 200ms
    错误率 < 0.1%
    """

    wait_time = between(0.1, 0.5)

    def on_start(self):
        self.admin_credentials = performance_config.TEST_USERS.get("admin", {
            "loginIdentifier": "admin",
            "password": "admin123"
        })
        self.token = None
        self.login()

    def login(self):
        payload = {
            "loginIdentifier": self.admin_credentials["loginIdentifier"],
            "password": self.admin_credentials["password"],
        }

        response = self.client.post(
            "/api/auth/admin/login", 
            json=payload, 
            name="[BI Concurrent] Login"
        )

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(5)
    def concurrent_metrics_query(self):
        """并发查询实时指标"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        endpoints = [
            "/api/admin/bi/realtime/metrics",
            "/api/admin/bi/realtime/gmv",
            "/api/admin/bi/realtime/orders",
        ]

        endpoint = random.choice(endpoints)

        with self.client.get(
            endpoint,
            headers=headers,
            catch_response=True,
            name="[BI Concurrent] Query Metrics",
        ) as response:
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(3)
    def concurrent_region_query(self):
        """并发查询地域数据"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        endpoints = [
            "/api/admin/bi/regions/stats?regionLevel=province",
            "/api/admin/bi/regions/heatmap?metricType=gmv&regionLevel=province",
        ]

        endpoint = random.choice(endpoints)

        with self.client.get(
            endpoint,
            headers=headers,
            catch_response=True,
            name="[BI Concurrent] Query Region",
        ) as response:
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")


class BIMixedScenarioUser(HttpUser):
    """
    BI 混合场景性能测试
    模拟真实管理员行为，包含查看指标、地域分析、异常检测等操作
    权重比例：
    - 查看实时指标: 40% (10)
    - 查看地域数据: 30% (8)
    - 查看异常数据: 15% (4)
    - 刷新缓存: 5% (1)
    - 导出报告: 10% (3)
    """

    wait_time = between(2, 5)

    def on_start(self):
        self.admin_credentials = performance_config.TEST_USERS.get("admin", {
            "loginIdentifier": "admin",
            "password": "admin123"
        })
        self.token = None
        self.login()

    def login(self):
        payload = {
            "loginIdentifier": self.admin_credentials["loginIdentifier"],
            "password": self.admin_credentials["password"],
        }

        response = self.client.post(
            "/api/auth/admin/login", 
            json=payload, 
            name="[BI Mixed] Login"
        )

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(10)
    def view_realtime_metrics(self):
        """查看实时指标"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        with self.client.get(
            "/api/admin/bi/realtime/metrics",
            headers=headers,
            catch_response=True,
            name="[BI Mixed] View Metrics",
        ) as response:
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(8)
    def view_region_data(self):
        """查看地域数据"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        region_level = random.choice(["province", "city"])
        metric_type = random.choice(["gmv", "order", "user"])

        with self.client.get(
            f"/api/admin/bi/regions/stats?regionLevel={region_level}",
            headers=headers,
            catch_response=True,
            name="[BI Mixed] View Region",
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
    def view_anomalies(self):
        """查看异常数据"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        with self.client.get(
            "/api/admin/bi/regions/anomalies",
            headers=headers,
            catch_response=True,
            name="[BI Mixed] View Anomalies",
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
    def refresh_cache(self):
        """刷新缓存"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        with self.client.post(
            "/api/admin/bi/realtime/cache/refresh",
            headers=headers,
            catch_response=True,
            name="[BI Mixed] Refresh Cache",
        ) as response:
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Refresh failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(3)
    def view_heatmap(self):
        """查看热力图"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        with self.client.get(
            "/api/admin/bi/regions/heatmap?metricType=gmv&regionLevel=province",
            headers=headers,
            catch_response=True,
            name="[BI Mixed] View Heatmap",
        ) as response:
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    response.success()
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")


@events.test_start.add_listener
def on_test_start(environment, **kwargs):
    print("\n" + "=" * 60)
    print("BI 实时数据性能测试开始")
    print("=" * 60)
    print(f"API地址: {performance_config.API_BASE_URL}")
    print(f"测试管理员: admin")
    print("=" * 60 + "\n")


@events.test_stop.add_listener
def on_test_stop(environment, **kwargs):
    print("\n" + "=" * 60)
    print("BI 实时数据性能测试结束")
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
