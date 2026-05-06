"""
HIS 系统性能测试
HIS(Hospital Information System) - 宠物医疗信息系统
测试病历查询、处方接口、检查检验等核心功能的性能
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


def generate_past_date(days_ago=30):
    """生成过去的日期"""
    past_date = datetime.now() - timedelta(days=random.randint(1, days_ago))
    return past_date.strftime("%Y-%m-%d")


class HISMedicalRecordUser(HttpUser):
    """
    HIS 病历查询性能测试
   测试病历创建、查询、更新等操作的并发性能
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

        response = self.client.post("/api/auth/merchant/login", json=payload, name="[HIS] Medical Record Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(15)
    def query_medical_records(self):
        """查询病历列表"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "page": random.randint(0, 10),
            "pageSize": random.choice([10, 20, 50]),
            "petId": random.randint(1, 500),
            "startDate": generate_past_date(90),
            "endDate": datetime.now().strftime("%Y-%m-%d"),
        }

        start_time = time.time()
        with self.client.get(
            "/api/merchant/medical-records",
            params=params,
            headers=headers,
            catch_response=True,
            name="[HIS] Query Medical Records",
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
    def query_medical_record_detail(self):
        """查询病历详情"""
        if not self.token:
            self.login()
            if not self.token:
                return

        record_id = random.randint(1, 1000)
        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.get(
            f"/api/merchant/medical-records/{record_id}",
            headers=headers,
            catch_response=True,
            name="[HIS] Query Medical Record Detail",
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
    def create_medical_record(self):
        """创建病历"""
        if not self.token:
            self.login()
            if not self.token:
                return

        payload = {
            "petId": random.randint(1, 500),
            "diagnosis": random.choice([
                "上呼吸道感染",
                "肠胃炎",
                "皮肤过敏",
                "耳部感染",
                "牙齿疾病"
            ]),
            "symptoms": f"Symptoms description - {generate_random_string(20)}",
            "treatment": f"Treatment plan - {generate_random_string(30)}",
            "visitDate": datetime.now().strftime("%Y-%m-%d"),
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.post(
            "/api/merchant/medical-records",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[HIS] Create Medical Record",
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
                    response.failure(f"Create medical record failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(5)
    def update_medical_record(self):
        """更新病历"""
        if not self.token:
            self.login()
            if not self.token:
                return

        payload = {
            "recordId": random.randint(1, 500),
            "diagnosis": f"Updated diagnosis - {generate_random_string()}",
            "status": random.choice(["ongoing", "recovered", "transferred"]),
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.put(
            "/api/merchant/medical-records",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[HIS] Update Medical Record",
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
                    response.failure(f"Update medical record failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")


class HISPrescriptionUser(HttpUser):
    """
    HIS 处方接口并发测试
   测试处方创建、查询、审核等操作的并发性能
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

        response = self.client.post("/api/auth/merchant/login", json=payload, name="[HIS] Prescription Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(15)
    def create_prescription(self):
        """创建处方"""
        if not self.token:
            self.login()
            if not self.token:
                return

        payload = {
            "recordId": random.randint(1, 500),
            "medications": [
                {
                    "medicineId": random.randint(1, 100),
                    "dosage": f"{random.randint(1, 3)}片/次",
                    "frequency": random.choice(["每日 1 次", "每日 2 次", "每日 3 次", "必要时"]),
                    "duration": f"{random.randint(3, 14)}天"
                }
            ],
            "usage": f"Usage instructions - {generate_random_string(20)}",
            "notes": f"Special notes - {generate_random_string()}",
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.post(
            "/api/merchant/prescriptions",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[HIS] Create Prescription",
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
                    response.failure(f"Create prescription failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(20)
    def query_prescriptions(self):
        """查询处方列表"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "page": random.randint(0, 10),
            "pageSize": random.choice([10, 20, 50]),
            "status": random.choice(["pending", "approved", "dispensed", "completed"]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/merchant/prescriptions",
            params=params,
            headers=headers,
            catch_response=True,
            name="[HIS] Query Prescriptions",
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
    def query_prescription_detail(self):
        """查询处方详情"""
        if not self.token:
            self.login()
            if not self.token:
                return

        prescription_id = random.randint(1, 500)
        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.get(
            f"/api/merchant/prescriptions/{prescription_id}",
            headers=headers,
            catch_response=True,
            name="[HIS] Query Prescription Detail",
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
    def approve_prescription(self):
        """审核处方"""
        if not self.token:
            self.login()
            if not self.token:
                return

        payload = {
            "prescriptionId": random.randint(1, 500),
            "approved": random.choice([True, False]),
            "reviewComment": f"Review comment - {generate_random_string()}",
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.post(
            "/api/merchant/prescriptions/approve",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[HIS] Approve Prescription",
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
                    response.failure(f"Approve prescription failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")


class HISExaminationUser(HttpUser):
    """
    HIS 检查检验接口压力测试
   测试检查检验申请、结果查询、报告生成等操作的并发性能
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

        response = self.client.post("/api/auth/merchant/login", json=payload, name="[HIS] Examination Login")

        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200 and data.get("data"):
                self.token = data["data"].get("token")

    @task(15)
    def create_examination_request(self):
        """创建检查检验申请"""
        if not self.token:
            self.login()
            if not self.token:
                return

        payload = {
            "recordId": random.randint(1, 500),
            "examinationType": random.choice([
                "blood_test",
                "x_ray",
                "ultrasound",
                "urine_test",
                "fecal_test"
            ]),
            "priority": random.choice(["normal", "urgent", "stat"]),
            "clinicalNotes": f"Clinical notes - {generate_random_string(30)}",
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.post(
            "/api/merchant/examinations",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[HIS] Create Examination Request",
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
                    response.failure(f"Create examination failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(20)
    def query_examinations(self):
        """查询检查检验列表"""
        if not self.token:
            self.login()
            if not self.token:
                return

        headers = {"Authorization": f"Bearer {self.token}"}
        params = {
            "page": random.randint(0, 10),
            "pageSize": random.choice([10, 20, 50]),
            "type": random.choice(["blood_test", "x_ray", "ultrasound", "urine_test", "all"]),
            "status": random.choice(["pending", "in_progress", "completed", "cancelled"]),
        }

        start_time = time.time()
        with self.client.get(
            "/api/merchant/examinations",
            params=params,
            headers=headers,
            catch_response=True,
            name="[HIS] Query Examinations",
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
    def query_examination_result(self):
        """查询检查检验结果"""
        if not self.token:
            self.login()
            if not self.token:
                return

        examination_id = random.randint(1, 500)
        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.get(
            f"/api/merchant/examinations/{examination_id}/results",
            headers=headers,
            catch_response=True,
            name="[HIS] Query Examination Result",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    if response_time < 250:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 250ms")
                else:
                    response.failure(f"Query failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(5)
    def submit_examination_result(self):
        """提交检查检验结果"""
        if not self.token:
            self.login()
            if not self.token:
                return

        payload = {
            "examinationId": random.randint(1, 500),
            "results": {
                "items": [
                    {
                        "itemName": f"Test Item {random.randint(1, 20)}",
                        "value": f"{random.uniform(1, 100):.2f}",
                        "unit": random.choice(["mg/dL", "U/L", "%", "10^9/L"]),
                        "referenceRange": f"{random.uniform(1, 10):.2f} - {random.uniform(10, 100):.2f}"
                    }
                ],
                "conclusion": f"Examination conclusion - {generate_random_string(30)}",
            },
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.post(
            "/api/merchant/examinations/results",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[HIS] Submit Examination Result",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code in [200, 201]:
                data = response.json()
                if data.get("success") or data.get("code") == 200:
                    if response_time < 1000:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 1000ms")
                else:
                    response.failure(f"Submit examination result failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")

    @task(8)
    def generate_examination_report(self):
        """生成检查检验报告"""
        if not self.token:
            self.login()
            if not self.token:
                return

        payload = {
            "examinationId": random.randint(1, 500),
            "reportType": random.choice(["pdf", "html", "print"]),
        }

        headers = {"Authorization": f"Bearer {self.token}"}

        start_time = time.time()
        with self.client.post(
            "/api/merchant/examinations/report",
            json=payload,
            headers=headers,
            catch_response=True,
            name="[HIS] Generate Examination Report",
        ) as response:
            response_time = (time.time() - start_time) * 1000

            if response.status_code in [200, 201]:
                data = response.json()
                if data.get("success") or data.get("code") == 200:
                    if response_time < 1500:
                        response.success()
                    else:
                        response.failure(f"Response time {response_time:.2f}ms exceeds threshold 1500ms")
                else:
                    response.failure(f"Generate report failed: {data.get('message', 'Unknown error')}")
            else:
                response.failure(f"HTTP {response.status_code}")


@events.test_start.add_listener
def on_test_start(environment, **kwargs):
    """测试开始事件"""
    print("\n" + "=" * 60)
    print("HIS 系统性能测试开始")
    print("=" * 60)
    print(f"API 地址：{performance_config.API_BASE_URL}")
    print(f"测试商家：{performance_config.TEST_USERS['merchant']['loginIdentifier']}")
    print("=" * 60 + "\n")


@events.test_stop.add_listener
def on_test_stop(environment, **kwargs):
    """测试结束事件"""
    print("\n" + "=" * 60)
    print("HIS 系统性能测试结束")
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
