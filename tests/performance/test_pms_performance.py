"""
PMS 系统性能测试
PMS(Pet Management System) - 宠物预约管理系统
测试预约接口、服务项目查询、排班接口等核心功能的性能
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


def generate_future_datetime(days_offset=1):
    """生成未来的日期时间"""
    future_date = datetime.now() + timedelta(days=days_offset)
    future_date = future_date.replace(
        hour=random.randint(9, 18),
        minute=random.choice([0, 15, 30, 45]),
        second=0,
        microsecond=0
    )
    return future_date.strftime("%Y-%m-%dT%H:%M:%S")


class PMSAppointmentUser(HttpUser):
    """
    PMS 预约接口并发测试
    测试预约创建、查询、取消等操作的并发性能
    """

    wait_time = between(1, 3)

    def on_start(self):
        """初始化登录"""
        self.user_credentials = performance_config.TEST_USERS["user"]
        self.token = None
        self.login()

    def login(self):
        """用户登录获取 token"""
        payload = {
            "loginIdentifier": self.user_credentials["loginIdentifier"],
            "password": self.user_credentials["password"],
        }

        response = self.client.post("/api/auth/login", json=payload, name="[PMS] User Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(15)
    def create_appointment(self):
        """创建预约"""
        if not self.token:
            self.login()
            if not self.token:
                return

        payload = {
            "serviceId": random.randint(1, 20),
            "petId": random.randint(1, 10),
            "appointmentTime": generate_future_datetime(random.randint(1, 7)),
            "merchantId": random.randint(1, 50),
            "remark": f"PMS Appointment - {generate_random_string()}",
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.post(
            "/api/user/appointments",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[PMS] Create Appointment",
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
                    response.failure(f"Create appointment failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(20)
    def query_appointments(self):
        """查询预约列表"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "page": random.randint(0, 10),
            "pageSize": random.choice([10, 20, 50]),
            "status": random.choice(["pending", "confirmed", "completed", "cancelled"]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/user/appointments",
            params=params,
            headers=headers,
            catch_response=True,
            name="[PMS] Query Appointments",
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
    def query_appointment_detail(self):
        """查询预约详情"""
        if not self.token:
            self.login()
            if not self.token:
                return

        appointment_id = random.randint(1, 1000)
        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.get(
            f"/api/user/appointments/{appointment_id}",
            headers=headers,
            catch_response=True,
            name="[PMS] Query Appointment Detail",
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
    def cancel_appointment(self):
        """取消预约"""
        if not self.token:
            self.login()
            if not self.token:
                return

        appointment_id = random.randint(1, 500)
        payload = {
            "appointmentId": appointment_id,
            "cancelReason": random.choice([
                "时间不合适",
                "宠物身体不适",
                "已有其他安排",
                "重复预约"
            ]),
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.post(
            "/api/user/appointments/cancel",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[PMS] Cancel Appointment",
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
                    response.failure(f"Cancel failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(8)
    def modify_appointment(self):
        """修改预约"""
        if not self.token:
            self.login()
            if not self.token:
                return

        payload = {
            "appointmentId": random.randint(1, 500),
            "appointmentTime": generate_future_datetime(random.randint(1, 7)),
            "remark": f"Modified appointment - {generate_random_string()}",
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.put(
            "/api/user/appointments",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[PMS] Modify Appointment",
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
                    response.failure(f"Modify failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")


class PMSServiceQueryUser(HttpUser):
    """
    PMS 服务项目查询性能测试
    测试服务项目列表、详情、分类查询等操作的并发性能
    """

    wait_time = between(0.5, 2)

    def on_start(self):
        """初始化登录"""
        self.user_credentials = performance_config.TEST_USERS["user"]
        self.token = None
        self.login()

    def login(self):
        """用户登录获取 token"""
        payload = {
            "loginIdentifier": self.user_credentials["loginIdentifier"],
            "password": self.user_credentials["password"],
        }

        response = self.client.post("/api/auth/login", json=payload, name="[PMS] Service Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(20)
    def query_services(self):
        """查询服务项目列表"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "page": random.randint(0, 5),
            "pageSize": random.choice([10, 20, 50]),
            "category": random.choice(["grooming", "medical", "training", "boarding", "all"]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/user/services",
            params=params,
            headers=headers,
            catch_response=True,
            name="[PMS] Query Services",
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
    def query_service_detail(self):
        """查询服务项目详情"""
        if not self.token:
            self.login()
            if not self.token:
                return

        service_id = random.randint(1, 100)
        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.get(
            f"/api/user/services/{service_id}",
            headers=headers,
            catch_response=True,
            name="[PMS] Query Service Detail",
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
    def query_service_categories(self):
        """查询服务分类"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.get(
            "/api/user/service-categories",
            headers=headers,
            catch_response=True,
            name="[PMS] Query Service Categories",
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


class PMSScheduleUser(HttpUser):
    """
    PMS 排班接口压力测试
    测试排班查询、预约时段可用性等操作的并发性能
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

        response = self.client.post("/api/auth/merchant/login", json=payload, name="[PMS] Schedule Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(15)
    def query_merchant_schedule(self):
        """查询商家排班"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        start_date = datetime.now().strftime("%Y-%m-%d")
        end_date = (datetime.now() + timedelta(days=7)).strftime("%Y-%m-%d")

        params = {
            "startDate": start_date,
            "endDate": end_date,
            "staffId": random.randint(1, 20),
        }

        start_time = time.time()
        with self.client.get(
            "/api/merchant/schedule",
            params=params,
            headers=headers,
            catch_response=True,
            name="[PMS] Query Merchant Schedule",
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

    @task(20)
    def query_available_slots(self):
        """查询可预约时段"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "serviceId": random.randint(1, 20),
            "merchantId": random.randint(1, 50),
            "date": (datetime.now() + timedelta(days=random.randint(1, 7))).strftime("%Y-%m-%d"),
        }

        start_time = time.time()
        with self.client.get(
            "/api/user/schedule/available-slots",
            params=params,
            headers=headers,
            catch_response=True,
            name="[PMS] Query Available Slots",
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
    def create_schedule(self):
        """创建排班"""
        if not self.token:
            self.login()
            if not self.token:
                return

        payload = {
            "staffId": random.randint(1, 20),
            "date": (datetime.now() + timedelta(days=random.randint(1, 14))).strftime("%Y-%m-%d"),
            "shiftType": random.choice(["morning", "afternoon", "evening", "full"]),
            "maxAppointments": random.randint(10, 30),
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.post(
            "/api/merchant/schedule",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[PMS] Create Schedule",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code in [200, 201]:
                data = response.json()
                if data.get("success") or data.get("id") or data.get("code") == 200:
                    if response_time < 500:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 500ms")
                else:
                    response.failure(f"Create schedule failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(5)
    def update_schedule(self):
        """更新排班"""
        if not self.token:
            self.login()
            if not self.token:
                return

        payload = {
            "scheduleId": random.randint(1, 200),
            "maxAppointments": random.randint(10, 30),
            "status": random.choice(["available", "unavailable", "partial"]),
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.put(
            "/api/merchant/schedule",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[PMS] Update Schedule",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code in [200, 201]:
                data = response.json()
                if data.get("success") or data.get("code") == 200:
                    if response_time < 400:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 400ms")
                else:
                    response.failure(f"Update schedule failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")


@events.test_start.add_listener
def on_test_start(environment, **kwargs):
    """测试开始事件"""
    print("\n" + "=" * 60)
    print("PMS 系统性能测试开始")
    print("=" * 60)
    print(f"API 地址：{performance_config.API_BASE_URL}")
    print(f"测试用户：{performance_config.TEST_USERS['user']['loginIdentifier']}")
    print(f"测试商家：{performance_config.TEST_USERS['merchant']['loginIdentifier']}")
    print("=" * 60 + "\n")


@events.test_stop.add_listener
def on_test_stop(environment, **kwargs):
    """测试结束事件"""
    print("\n" + "=" * 60)
    print("PMS 系统性能测试结束")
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
