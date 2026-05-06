"""
CRM 系统性能测试
CRM(Customer Relationship Management) - 客户关系管理系统
测试客户列表查询、工单处理、会员数据查询等核心功能的性能
"""

import random
import time

from config import performance_config
from locust import HttpUser, between, events, task


def generate_random_string(length=8):
    """生成随机字符串"""
    import string
    return "".join(random.choices(string.ascii_lowercase + string.digits, k=length))


class CRMCustomerQueryUser(HttpUser):
    """
    CRM 客户列表查询性能测试
    测试客户列表、详情、搜索等操作的并发性能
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

        response = self.client.post("/api/auth/merchant/login", json=payload, name="[CRM] Customer Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(20)
    def query_customer_list(self):
        """查询客户列表"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "page": random.randint(0, 10),
            "pageSize": random.choice([10, 20, 50, 100]),
            "level": random.choice(["normal", "vip", "svip", "all"]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/merchant/customers",
            params=params,
            headers=headers,
            catch_response=True,
            name="[CRM] Query Customer List",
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

    @task(15)
    def query_customer_detail(self):
        """查询客户详情"""
        if not self.token:
            self.login()
            if not self.token:
                return

        customer_id = random.randint(1, 1000)
        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.get(
            f"/api/merchant/customers/{customer_id}",
            headers=headers,
            catch_response=True,
            name="[CRM] Query Customer Detail",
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
    def search_customers(self):
        """搜索客户"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "keyword": generate_random_string(3),
            "searchType": random.choice(["name", "phone", "email", "pet_name"]),
            "page": random.randint(0, 5),
            "pageSize": 20,
        }

        start_time = time.time()
        with self.client.get(
            "/api/merchant/customers/search",
            params=params,
            headers=headers,
            catch_response=True,
            name="[CRM] Search Customers",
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
                    response.failure(f"Search failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(5)
    def query_customer_statistics(self):
        """查询客户统计"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "startDate": "2024-01-01",
            "endDate": "2024-12-31",
            "groupBy": random.choice(["month", "quarter", "level"]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/merchant/customers/statistics",
            params=params,
            headers=headers,
            catch_response=True,
            name="[CRM] Query Customer Statistics",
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


class CRMTicketUser(HttpUser):
    """
    CRM 工单处理并发测试
    测试工单创建、处理、流转等操作的并发性能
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

        response = self.client.post("/api/auth/merchant/login", json=payload, name="[CRM] Ticket Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(15)
    def create_ticket(self):
        """创建工单"""
        if not self.token:
            self.login()
            if not self.token:
                return

        payload = {
            "customerId": random.randint(1, 500),
            "petId": random.randint(1, 200),
            "type": random.choice(["complaint", "suggestion", "consultation", "service_request"]),
            "priority": random.choice(["low", "medium", "high", "urgent"]),
            "title": f"CRM Test Ticket - {generate_random_string()}",
            "content": f"This is a test ticket content - {generate_random_string(20)}",
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.post(
            "/api/merchant/tickets",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[CRM] Create Ticket",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code in [200, 201]:
                data = response.json()
                if data.get("success") or data.get("id") or data.get("code") == 200:
                    if response_time < 800:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 800ms")
                else:
                    response.failure(f"Create ticket failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(20)
    def query_tickets(self):
        """查询工单列表"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "page": random.randint(0, 10),
            "pageSize": random.choice([10, 20, 50]),
            "status": random.choice(["pending", "processing", "resolved", "closed"]),
            "priority": random.choice(["low", "medium", "high", "urgent", "all"]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/merchant/tickets",
            params=params,
            headers=headers,
            catch_response=True,
            name="[CRM] Query Tickets",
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
    def process_ticket(self):
        """处理工单"""
        if not self.token:
            self.login()
            if not self.token:
                return

        payload = {
            "ticketId": random.randint(1, 500),
            "action": random.choice(["assign", "process", "resolve", "close"]),
            "assigneeId": random.randint(1, 50),
            "response": f"Ticket response - {generate_random_string(30)}",
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.post(
            "/api/merchant/tickets/process",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[CRM] Process Ticket",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code in [200, 201]:
                data = response.json()
                if data.get("success") or data.get("code") == 200:
                    if response_time < 600:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 600ms")
                else:
                    response.failure(f"Process ticket failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(5)
    def query_ticket_detail(self):
        """查询工单详情"""
        if not self.token:
            self.login()
            if not self.token:
                return

        ticket_id = random.randint(1, 500)
        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.get(
            f"/api/merchant/tickets/{ticket_id}",
            headers=headers,
            catch_response=True,
            name="[CRM] Query Ticket Detail",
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


class CRMMemberDataUser(HttpUser):
    """
    CRM 会员数据查询压力测试
    测试会员信息、积分、等级、消费记录等数据查询的并发性能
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

        response = self.client.post("/api/auth/merchant/login", json=payload, name="[CRM] Member Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(20)
    def query_member_info(self):
        """查询会员信息"""
        if not self.token:
            self.login()
            if not self.token:
                return

        member_id = random.randint(1, 1000)
        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.get(
            f"/api/merchant/members/{member_id}",
            headers=headers,
            catch_response=True,
            name="[CRM] Query Member Info",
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

    @task(15)
    def query_member_points(self):
        """查询会员积分"""
        if not self.token:
            self.login()
            if not self.token:
                return

        member_id = random.randint(1, 1000)
        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.get(
            f"/api/merchant/members/{member_id}/points",
            headers=headers,
            catch_response=True,
            name="[CRM] Query Member Points",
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
    def query_member_consumption(self):
        """查询会员消费记录"""
        if not self.token:
            self.login()
            if not self.token:
                return

        member_id = random.randint(1, 1000)
        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "page": random.randint(0, 5),
            "pageSize": random.choice([10, 20, 50]),
        }

        start_time = time.time()
        with self.client.get(
            f"/api/merchant/members/{member_id}/consumption",
            params=params,
            headers=headers,
            catch_response=True,
            name="[CRM] Query Member Consumption",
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
    def query_member_level(self):
        """查询会员等级"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.get(
            "/api/merchant/member-levels",
            headers=headers,
            catch_response=True,
            name="[CRM] Query Member Levels",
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

    @task(8)
    def query_member_statistics(self):
        """查询会员统计"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "startDate": "2024-01-01",
            "endDate": "2024-12-31",
            "groupBy": random.choice(["month", "quarter", "level", "age"]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/merchant/members/statistics",
            params=params,
            headers=headers,
            catch_response=True,
            name="[CRM] Query Member Statistics",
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


@events.test_start.add_listener
def on_test_start(environment, **kwargs):
    """测试开始事件"""
    print("\n" + "=" * 60)
    print("CRM 系统性能测试开始")
    print("=" * 60)
    print(f"API 地址：{performance_config.API_BASE_URL}")
    print(f"测试商家：{performance_config.TEST_USERS['merchant']['loginIdentifier']}")
    print("=" * 60 + "\n")


@events.test_stop.add_listener
def on_test_stop(environment, **kwargs):
    """测试结束事件"""
    print("\n" + "=" * 60)
    print("CRM 系统性能测试结束")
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
