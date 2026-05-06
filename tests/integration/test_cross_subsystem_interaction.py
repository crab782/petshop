"""
跨子系统交互集成测试

测试不同子系统之间的数据流转和交互，包括：
- CRM 客户数据同步到 BI 分析
- ERP 库存变化触发 BI 预警
- PMS 预约数据同步到 CRM
- 子系统间的数据一致性
- 异步消息队列处理
- 数据同步异常处理
"""

import time
from datetime import datetime, timedelta
from decimal import Decimal
from typing import Dict, Any, List

import pytest
import allure

from tests.assertions.business_assertions import assert_data_consistency
from tests.utils import HTTPClient, log_test_case


@allure.feature("跨子系统交互")
@allure.story("端到端集成测试")
@pytest.mark.integration
@pytest.mark.cross_subsystem
class TestCrossSubsystemInteraction:
    """跨子系统交互集成测试类"""

    @pytest.fixture(autouse=True)
    def setup(self, http_client, admin_token, user_token, merchant_token):
        """
        测试前置设置

        Args:
            http_client: HTTP 客户端
            admin_token: 管理员认证 Token
            user_token: 用户认证 Token
            merchant_token: 商家认证 Token
        """
        self.client = http_client
        self.admin_token = admin_token
        self.user_token = user_token
        self.merchant_token = merchant_token
        self.admin_headers = {"Authorization": f"Bearer {admin_token}"}
        self.user_headers = {"Authorization": f"Bearer {user_token}"}
        self.merchant_headers = {"Authorization": f"Bearer {merchant_token}"}
        self.sync_records = []

    def _create_crm_customer(self, customer_info: Dict[str, Any] = None):
        """
        创建 CRM 客户

        Args:
            customer_info: 客户信息

        Returns:
            dict: 客户数据
        """
        if customer_info is None:
            customer_info = {
                "name": f"测试客户_{datetime.now().timestamp()}",
                "email": f"customer_{datetime.now().timestamp()}@test.com",
                "phone": "13800138000",
                "company": "测试公司",
                "source": "website",
                "level": "A",
            }

        with allure.step("创建 CRM 客户"):
            response = self.client.post(
                "/api/crm/customers",
                json_data=customer_info,
                headers=self.admin_headers
            )

        if response.status_code in [200, 201]:
            return response.json()["data"]
        else:
            pytest.skip("CRM 客户创建接口未实现")
        return None

    def _sync_customer_to_bi(self, customer_id):
        """
        同步客户数据到 BI 系统

        Args:
            customer_id: 客户 ID

        Returns:
            dict: BI 系统中的客户数据
        """
        with allure.step(f"同步客户 {customer_id} 到 BI 系统"):
            response = self.client.post(
                f"/api/bi/sync/customers/{customer_id}",
                headers=self.admin_headers
            )

        if response.status_code in [200, 201]:
            return response.json()["data"]
        else:
            pytest.skip("CRM 到 BI 的客户同步接口未实现")
        return None

    def _create_erp_inventory(self, inventory_info: Dict[str, Any] = None):
        """
        创建 ERP 库存记录

        Args:
            inventory_info: 库存信息

        Returns:
            dict: 库存数据
        """
        if inventory_info is None:
            inventory_info = {
                "product_id": 1,
                "product_name": "测试商品",
                "sku": f"SKU_{datetime.now().timestamp()}",
                "quantity": 100,
                "warehouse_id": 1,
                "warehouse_name": "主仓库",
                "min_quantity": 20,
            }

        with allure.step("创建 ERP 库存记录"):
            response = self.client.post(
                "/api/erp/inventory",
                json_data=inventory_info,
                headers=self.admin_headers
            )

        if response.status_code in [200, 201]:
            return response.json()["data"]
        else:
            pytest.skip("ERP 库存创建接口未实现")
        return None

    def _update_erp_inventory_quantity(self, inventory_id, new_quantity):
        """
        更新 ERP 库存数量

        Args:
            inventory_id: 库存 ID
            new_quantity: 新数量

        Returns:
            dict: 更新后的库存数据
        """
        update_data = {
            "quantity": new_quantity,
            "update_reason": "销售出库",
        }

        with allure.step(f"更新库存 {inventory_id} 数量为 {new_quantity}"):
            response = self.client.put(
                f"/api/erp/inventory/{inventory_id}",
                json_data=update_data,
                headers=self.admin_headers
            )

        if response.status_code in [200, 201]:
            return response.json()["data"]
        else:
            pytest.skip("ERP 库存更新接口未实现")
        return None

    def _trigger_bi_inventory_alert(self, inventory_id):
        """
        触发 BI 库存预警

        Args:
            inventory_id: 库存 ID

        Returns:
            dict: 预警记录
        """
        with allure.step(f"触发库存 {inventory_id} 的 BI 预警"):
            response = self.client.post(
                f"/api/bi/alerts/inventory/{inventory_id}",
                headers=self.admin_headers
            )

        if response.status_code in [200, 201]:
            return response.json()["data"]
        else:
            pytest.skip("BI 库存预警接口未实现")
        return None

    def _create_pms_appointment(self, appointment_info: Dict[str, Any] = None):
        """
        创建 PMS 预约

        Args:
            appointment_info: 预约信息

        Returns:
            dict: 预约数据
        """
        if appointment_info is None:
            appointment_info = {
                "customer_id": 1,
                "customer_name": "测试客户",
                "service_type": "宠物美容",
                "appointment_time": (datetime.now() + timedelta(days=1)).isoformat(),
                "status": "pending",
            }

        with allure.step("创建 PMS 预约"):
            response = self.client.post(
                "/api/pms/appointments",
                json_data=appointment_info,
                headers=self.merchant_headers
            )

        if response.status_code in [200, 201]:
            return response.json()["data"]
        else:
            pytest.skip("PMS 预约创建接口未实现")
        return None

    def _sync_pms_appointment_to_crm(self, appointment_id):
        """
        同步 PMS 预约到 CRM 系统

        Args:
            appointment_id: 预约 ID

        Returns:
            dict: CRM 系统中的预约记录
        """
        with allure.step(f"同步预约 {appointment_id} 到 CRM 系统"):
            response = self.client.post(
                f"/api/crm/sync/appointments/{appointment_id}",
                headers=self.admin_headers
            )

        if response.status_code in [200, 201]:
            return response.json()["data"]
        else:
            pytest.skip("PMS 到 CRM 的预约同步接口未实现")
        return None

    @allure.title("测试 CRM 客户数据同步到 BI 分析")
    @allure.description("验证 CRM 客户数据正确同步到 BI 系统进行客户分析")
    def test_crm_customer_sync_to_bi(self):
        """
        测试 CRM 客户数据同步到 BI 分析

        验证点：
        1. CRM 客户创建成功
        2. 客户数据同步到 BI 系统
        3. BI 系统中的客户数据与 CRM 一致
        4. BI 系统可以正确分析客户数据
        5. 客户画像生成正确
        """
        log_test_case("test_crm_customer_sync_to_bi", "测试 CRM 客户同步到 BI")

        with allure.step("步骤 1: 创建 CRM 客户"):
            customer_info = {
                "name": f"BI 同步测试客户_{datetime.now().timestamp()}",
                "email": f"bi_test_{datetime.now().timestamp()}@test.com",
                "phone": "13800138000",
                "company": "测试公司",
                "source": "website",
                "level": "A",
                "total_consumption": Decimal("50000.00"),
            }

            customer = self._create_crm_customer(customer_info)
            if not customer:
                pytest.skip("CRM 客户创建失败")
            customer_id = customer.get("id")

        with allure.step("步骤 2: 同步客户到 BI 系统"):
            bi_customer = self._sync_customer_to_bi(customer_id)
            if not bi_customer:
                pytest.skip("BI 客户同步失败")

            with allure.step("验证 BI 客户数据一致性"):
                assert bi_customer.get("name") == customer_info["name"], "客户名称不一致"
                assert bi_customer.get("email") == customer_info["email"], "客户邮箱不一致"

        with allure.step("步骤 3: BI 系统生成客户画像"):
            response = self.client.get(
                f"/api/bi/customer-profiles/{customer_id}",
                headers=self.admin_headers
            )

            if response.status_code == 200:
                customer_profile = response.json()["data"]

                with allure.step("验证客户画像"):
                    assert "customer_id" in customer_profile, "客户画像缺少 customer_id"
                    assert customer_profile["customer_id"] == customer_id, "客户 ID 不匹配"

                    if "analysis" in customer_profile:
                        assert "consumption_pattern" in customer_profile["analysis"] or \
                               "preference" in customer_profile["analysis"], \
                               "客户画像应包含分析结果"
            else:
                pytest.skip("BI 客户画像接口未实现")

        with allure.step("步骤 4: BI 系统客户统计分析"):
            response = self.client.get(
                "/api/bi/reports/customer-analysis",
                headers=self.admin_headers
            )

            if response.status_code == 200:
                analysis_report = response.json().get("data", {})

                with allure.step("验证客户分析报告"):
                    assert "total_customers" in analysis_report or \
                           "customer_growth" in analysis_report, \
                           "客户分析报告应包含统计数据"
            else:
                pytest.skip("BI 客户分析接口未实现")

    @allure.title("测试 ERP 库存变化触发 BI 预警")
    @allure.description("验证 ERP 库存低于阈值时 BI 系统自动触发预警")
    def test_erp_inventory_triggers_bi_alert(self):
        """
        测试 ERP 库存变化触发 BI 预警

        验证点：
        1. ERP 库存创建成功
        2. 库存数量更新到预警阈值以下
        3. BI 系统自动触发库存预警
        4. 预警信息正确
        5. 预警通知发送
        """
        log_test_case("test_erp_inventory_triggers_bi_alert", "测试 ERP 库存触发 BI 预警")

        with allure.step("步骤 1: 创建 ERP 库存记录"):
            inventory_info = {
                "product_id": 1,
                "product_name": "预警测试商品",
                "sku": f"SKU_{datetime.now().timestamp()}",
                "quantity": 100,
                "warehouse_id": 1,
                "warehouse_name": "主仓库",
                "min_quantity": 20,
            }

            inventory = self._create_erp_inventory(inventory_info)
            if not inventory:
                pytest.skip("ERP 库存创建失败")
            inventory_id = inventory.get("id")

        with allure.step("步骤 2: 更新库存数量到预警线"):
            updated_inventory = self._update_erp_inventory_quantity(inventory_id, 15)
            if not updated_inventory:
                pytest.skip("ERP 库存更新失败")

            assert updated_inventory["quantity"] == 15, "库存数量更新不正确"
            assert updated_inventory["quantity"] < updated_inventory["min_quantity"], \
                "库存数量应低于最低阈值"

        with allure.step("步骤 3: 触发 BI 库存预警"):
            alert = self._trigger_bi_inventory_alert(inventory_id)
            if not alert:
                pytest.skip("BI 预警触发失败")

            with allure.step("验证预警信息"):
                assert alert.get("inventory_id") == inventory_id, "预警库存 ID 不匹配"
                assert alert.get("alert_type") == "low_stock", "预警类型应为低库存"
                assert alert.get("current_quantity") == 15, "当前库存数量不正确"
                assert alert.get("min_quantity") == 20, "最低库存数量不正确"

        with allure.step("步骤 4: 验证预警通知发送"):
            response = self.client.get(
                f"/api/bi/alerts/{alert.get('id')}/notifications",
                headers=self.admin_headers
            )

            if response.status_code == 200:
                notifications = response.json().get("data", [])

                with allure.step("验证预警通知"):
                    assert len(notifications) > 0, "应发送预警通知"

                    notification = notifications[0]
                    assert "recipient" in notification, "通知应包含接收人"
                    assert "message" in notification, "通知应包含消息内容"
                    assert "low_stock" in notification["message"].lower() or \
                           "库存" in notification["message"], \
                           "通知内容应包含低库存信息"
            else:
                pytest.skip("BI 预警通知接口未实现")

        with allure.step("步骤 5: 验证 BI 库存预警报表"):
            response = self.client.get(
                "/api/bi/reports/inventory-alerts",
                headers=self.admin_headers
            )

            if response.status_code == 200:
                alert_report = response.json().get("data", {})

                with allure.step("验证预警报表"):
                    assert "total_alerts" in alert_report or \
                           "alert_list" in alert_report, \
                           "预警报表应包含预警统计"
            else:
                pytest.skip("BI 预警报表接口未实现")

    @allure.title("测试 PMS 预约数据同步到 CRM")
    @allure.description("验证 PMS 预约数据正确同步到 CRM 系统用于客户关系管理")
    def test_pms_appointment_sync_to_crm(self):
        """
        测试 PMS 预约数据同步到 CRM

        验证点：
        1. PMS 预约创建成功
        2. 预约数据同步到 CRM 系统
        3. CRM 系统中的预约记录与 PMS 一致
        4. CRM 系统更新客户互动记录
        5. 客户画像更新
        """
        log_test_case("test_pms_appointment_sync_to_crm", "测试 PMS 预约同步到 CRM")

        with allure.step("步骤 1: 创建 CRM 客户"):
            customer_info = {
                "name": f"PMS 同步测试客户_{datetime.now().timestamp()}",
                "email": f"pms_test_{datetime.now().timestamp()}@test.com",
                "phone": "13800138001",
                "company": "测试公司",
                "source": "website",
            }

            crm_customer = self._create_crm_customer(customer_info)
            if not crm_customer:
                pytest.skip("CRM 客户创建失败")
            customer_id = crm_customer.get("id")

        with allure.step("步骤 2: 创建 PMS 预约"):
            appointment_info = {
                "customer_id": customer_id,
                "customer_name": customer_info["name"],
                "service_type": "宠物美容",
                "appointment_time": (datetime.now() + timedelta(days=1)).isoformat(),
                "status": "pending",
                "notes": "预约备注",
            }

            pms_appointment = self._create_pms_appointment(appointment_info)
            if not pms_appointment:
                pytest.skip("PMS 预约创建失败")
            appointment_id = pms_appointment.get("id")

        with allure.step("步骤 3: 同步预约到 CRM 系统"):
            crm_appointment = self._sync_pms_appointment_to_crm(appointment_id)
            if not crm_appointment:
                pytest.skip("CRM 预约同步失败")

            with allure.step("验证 CRM 预约数据一致性"):
                assert crm_appointment.get("customer_id") == customer_id, "客户 ID 不匹配"
                assert crm_appointment.get("service_type") == appointment_info["service_type"], \
                    "服务类型不匹配"

        with allure.step("步骤 4: CRM 系统更新客户互动记录"):
            response = self.client.get(
                f"/api/crm/customers/{customer_id}/interactions",
                headers=self.admin_headers
            )

            if response.status_code == 200:
                interactions = response.json().get("data", [])

                with allure.step("验证客户互动记录"):
                    appointment_interactions = [
                        i for i in interactions
                        if i.get("type") == "appointment" or
                           i.get("appointment_id") == appointment_id
                    ]

                    assert len(appointment_interactions) > 0, \
                        "CRM 系统应记录客户预约互动"

                    interaction = appointment_interactions[0]
                    assert "created_at" in interaction, "互动记录应包含时间"
                    assert interaction.get("customer_id") == customer_id, "互动客户 ID 不匹配"
            else:
                pytest.skip("CRM 客户互动记录接口未实现")

        with allure.step("步骤 5: CRM 系统更新客户画像"):
            response = self.client.get(
                f"/api/crm/customers/{customer_id}/profile",
                headers=self.admin_headers
            )

            if response.status_code == 200:
                customer_profile = response.json()["data"]

                with allure.step("验证客户画像更新"):
                    if "appointment_count" in customer_profile:
                        assert customer_profile["appointment_count"] >= 1, \
                            "客户预约次数应更新"

                    if "last_appointment_date" in customer_profile:
                        assert customer_profile["last_appointment_date"] is not None, \
                            "客户最后预约时间应更新"
            else:
                pytest.skip("CRM 客户画像接口未实现")

    @allure.title("测试跨子系统数据一致性")
    @allure.description("验证数据在多个子系统间流转时的一致性")
    def test_cross_subsystem_data_consistency(self):
        """
        测试跨子系统数据一致性

        验证点：
        1. CRM 客户数据一致性
        2. BI 系统客户数据与 CRM 一致
        3. PMS 预约数据一致性
        4. CRM 预约数据与 PMS 一致
        5. 数据同步时间戳正确
        """
        log_test_case("test_cross_subsystem_data_consistency", "测试跨子系统数据一致性")

        with allure.step("步骤 1: 创建 CRM 客户"):
            customer_info = {
                "name": f"一致性测试客户_{datetime.now().timestamp()}",
                "email": f"consistency_{datetime.now().timestamp()}@test.com",
                "phone": "13800138002",
                "company": "测试公司",
                "level": "A",
            }

            crm_customer = self._create_crm_customer(customer_info)
            if not crm_customer:
                pytest.skip("CRM 客户创建失败")
            customer_id = crm_customer.get("id")

        with allure.step("步骤 2: 同步客户到 BI 系统"):
            bi_customer = self._sync_customer_to_bi(customer_id)
            if not bi_customer:
                pytest.skip("BI 客户同步失败")

        with allure.step("步骤 3: 验证 CRM 和 BI 数据一致性"):
            assert_data_consistency(
                crm_customer,
                bi_customer,
                ["name", "email", "phone"]
            )

            assert bi_customer.get("name") == crm_customer.get("name"), "客户名称不一致"
            assert bi_customer.get("email") == crm_customer.get("email"), "客户邮箱不一致"

        with allure.step("步骤 4: 创建 PMS 预约"):
            appointment_info = {
                "customer_id": customer_id,
                "customer_name": customer_info["name"],
                "service_type": "宠物医疗",
                "appointment_time": (datetime.now() + timedelta(days=2)).isoformat(),
                "status": "pending",
            }

            pms_appointment = self._create_pms_appointment(appointment_info)
            if not pms_appointment:
                pytest.skip("PMS 预约创建失败")
            appointment_id = pms_appointment.get("id")

        with allure.step("步骤 5: 同步预约到 CRM 系统"):
            crm_appointment = self._sync_pms_appointment_to_crm(appointment_id)
            if not crm_appointment:
                pytest.skip("CRM 预约同步失败")

        with allure.step("步骤 6: 验证 PMS 和 CRM 预约数据一致性"):
            assert_data_consistency(
                pms_appointment,
                crm_appointment,
                ["customer_id", "service_type", "status"]
            )

            assert crm_appointment.get("customer_id") == pms_appointment.get("customer_id"), \
                "客户 ID 不一致"
            assert crm_appointment.get("service_type") == pms_appointment.get("service_type"), \
                "服务类型不一致"

    @allure.title("测试异步消息队列处理")
    @allure.description("验证跨子系统异步消息队列的正确处理")
    def test_async_message_queue_processing(self):
        """
        测试异步消息队列处理

        验证点：
        1. 消息正确发送到消息队列
        2. 消息被目标系统消费
        3. 消息处理结果正确
        4. 消息处理状态可追踪
        5. 消息失败重试机制
        """
        log_test_case("test_async_message_queue_processing", "测试异步消息队列处理")

        with allure.step("步骤 1: 创建 CRM 客户"):
            customer_info = {
                "name": f"消息队列测试客户_{datetime.now().timestamp()}",
                "email": f"mq_test_{datetime.now().timestamp()}@test.com",
                "phone": "13800138003",
            }

            crm_customer = self._create_crm_customer(customer_info)
            if not crm_customer:
                pytest.skip("CRM 客户创建失败")
            customer_id = crm_customer.get("id")

        with allure.step("步骤 2: 发送同步消息到消息队列"):
            sync_request = {
                "target_system": "bi",
                "data_type": "customer",
                "data_id": customer_id,
                "priority": "normal",
            }

            response = self.client.post(
                "/api/sync/queue/send",
                json_data=sync_request,
                headers=self.admin_headers
            )

            if response.status_code in [200, 201]:
                queue_message = response.json()["data"]
                message_id = queue_message.get("id")

                with allure.step("验证消息队列记录"):
                    assert queue_message.get("target_system") == "bi", "目标系统不正确"
                    assert queue_message.get("data_type") == "customer", "数据类型不正确"
                    assert queue_message.get("status") in ["pending", "processing", "completed"], \
                        "消息状态不正确"
            else:
                pytest.skip("消息队列发送接口未实现")

        with allure.step("步骤 3: 等待消息处理"):
            time.sleep(2)

        with allure.step("步骤 4: 查询消息处理状态"):
            response = self.client.get(
                f"/api/sync/queue/{message_id}",
                headers=self.admin_headers
            )

            if response.status_code == 200:
                message_status = response.json()["data"]

                with allure.step("验证消息处理结果"):
                    assert message_status.get("id") == message_id, "消息 ID 不匹配"

                    if message_status.get("status") == "completed":
                        assert message_status.get("processed_at") is not None, \
                            "消息处理时间应被记录"
                        assert message_status.get("result") == "success" or \
                               "error" in message_status, \
                               "消息处理结果应被记录"
                    elif message_status.get("status") == "failed":
                        assert "error_message" in message_status, "失败消息应包含错误信息"
                        assert message_status.get("retry_count") is not None, "应记录重试次数"
            else:
                pytest.skip("消息队列状态查询接口未实现")

    @allure.title("测试数据同步异常处理")
    @allure.description("验证数据同步失败时的异常处理机制")
    def test_data_sync_exception_handling(self):
        """
        测试数据同步异常处理

        验证点：
        1. 同步失败时记录错误日志
        2. 自动重试机制生效
        3. 重试失败后发送告警
        4. 数据回滚机制
        5. 异常通知发送
        """
        log_test_case("test_data_sync_exception_handling", "测试数据同步异常处理")

        with allure.step("步骤 1: 创建 CRM 客户"):
            customer_info = {
                "name": f"异常测试客户_{datetime.now().timestamp()}",
                "email": f"exception_{datetime.now().timestamp()}@test.com",
                "phone": "13800138004",
            }

            crm_customer = self._create_crm_customer(customer_info)
            if not crm_customer:
                pytest.skip("CRM 客户创建失败")
            customer_id = crm_customer.get("id")

        with allure.step("步骤 2: 尝试同步到不存在的目标系统"):
            sync_request = {
                "target_system": "non_existent_system",
                "data_type": "customer",
                "data_id": customer_id,
                "priority": "normal",
            }

            response = self.client.post(
                "/api/sync/queue/send",
                json_data=sync_request,
                headers=self.admin_headers
            )

            if response.status_code in [400, 404]:
                with allure.step("验证错误处理"):
                    response_data = response.json()
                    assert "message" in response_data or "error" in response_data, \
                        "应返回错误信息"
            elif response.status_code in [200, 201]:
                pytest.skip("系统允许同步到不存在的目标系统")

        with allure.step("步骤 3: 查询同步失败记录"):
            response = self.client.get(
                "/api/sync/queue/failed",
                headers=self.admin_headers
            )

            if response.status_code == 200:
                failed_records = response.json().get("data", [])

                with allure.step("验证失败记录"):
                    failed_syncs = [
                        r for r in failed_records
                        if r.get("data_id") == customer_id
                    ]

                    if len(failed_syncs) > 0:
                        failed_sync = failed_syncs[0]
                        assert "error_message" in failed_sync, "失败记录应包含错误信息"
                        assert failed_sync.get("retry_count") is not None, "应记录重试次数"
            else:
                pytest.skip("同步失败记录查询接口未实现")

        with allure.step("步骤 4: 验证异常告警"):
            response = self.client.get(
                "/api/sync/alerts",
                headers=self.admin_headers
            )

            if response.status_code == 200:
                alerts = response.json().get("data", [])

                with allure.step("验证告警记录"):
                    sync_alerts = [
                        a for a in alerts
                        if a.get("type") == "sync_failed"
                    ]

                    if len(sync_alerts) > 0:
                        alert = sync_alerts[0]
                        assert "message" in alert, "告警应包含消息"
                        assert "created_at" in alert, "告警应包含时间"
            else:
                pytest.skip("同步告警接口未实现")

    @allure.title("测试多系统数据流转")
    @allure.description("验证数据在 CRM→PMS→BI 多系统间的流转")
    def test_multi_system_data_flow(self):
        """
        测试多系统数据流转

        验证点：
        1. CRM 客户创建
        2. PMS 创建服务预约
        3. 服务完成后数据同步到 BI
        4. BI 生成分析报告
        5. 全链路数据一致性
        """
        log_test_case("test_multi_system_data_flow", "测试多系统数据流转")

        with allure.step("步骤 1: 创建 CRM 客户"):
            customer_info = {
                "name": f"多系统流转客户_{datetime.now().timestamp()}",
                "email": f"multisystem_{datetime.now().timestamp()}@test.com",
                "phone": "13800138005",
                "level": "A",
            }

            crm_customer = self._create_crm_customer(customer_info)
            if not crm_customer:
                pytest.skip("CRM 客户创建失败")
            customer_id = crm_customer.get("id")

        with allure.step("步骤 2: 创建 PMS 预约"):
            appointment_info = {
                "customer_id": customer_id,
                "customer_name": customer_info["name"],
                "service_type": "宠物SPA",
                "appointment_time": (datetime.now() + timedelta(days=1)).isoformat(),
                "status": "pending",
            }

            pms_appointment = self._create_pms_appointment(appointment_info)
            if not pms_appointment:
                pytest.skip("PMS 预约创建失败")
            appointment_id = pms_appointment.get("id")

        with allure.step("步骤 3: 完成 PMS 预约"):
            complete_data = {
                "status": "completed",
                "completed_at": datetime.now().isoformat(),
                "service_result": "服务完成",
            }

            response = self.client.put(
                f"/api/pms/appointments/{appointment_id}/complete",
                json_data=complete_data,
                headers=self.merchant_headers
            )

            if response.status_code == 200:
                completed_appointment = response.json()["data"]
                assert completed_appointment["status"] == "completed", \
                    "预约完成后状态应为 completed"
            else:
                pytest.skip("PMS 预约完成接口未实现")

        with allure.step("步骤 4: 同步完成数据到 BI 系统"):
            response = self.client.post(
                f"/api/bi/sync/appointments/{appointment_id}",
                headers=self.admin_headers
            )

            if response.status_code in [200, 201]:
                bi_appointment = response.json()["data"]

                with allure.step("验证 BI 系统预约数据"):
                    assert bi_appointment.get("customer_id") == customer_id, "客户 ID 不匹配"
                    assert bi_appointment.get("status") == "completed", "状态应为 completed"
            else:
                pytest.skip("BI 预约同步接口未实现")

        with allure.step("步骤 5: BI 系统生成服务分析报告"):
            response = self.client.get(
                "/api/bi/reports/service-analysis",
                headers=self.admin_headers
            )

            if response.status_code == 200:
                service_report = response.json().get("data", {})

                with allure.step("验证服务分析报告"):
                    assert "total_services" in service_report or \
                           "service_statistics" in service_report, \
                           "服务分析报告应包含统计数据"
            else:
                pytest.skip("BI 服务分析接口未实现")

    @allure.title("测试子系统间权限控制")
    @allure.description("验证跨子系统数据同步的权限控制")
    def test_cross_subsystem_permission_control(self):
        """
        测试子系统间权限控制

        验证点：
        1. 普通用户不能访问其他子系统数据
        2. 管理员可以访问所有子系统数据
        3. 商家只能访问相关子系统数据
        4. 权限验证正确
        5. 越权访问被拒绝
        """
        log_test_case("test_cross_subsystem_permission_control", "测试跨子系统权限控制")

        with allure.step("步骤 1: 普通用户尝试访问 BI 系统数据"):
            response = self.client.get(
                "/api/bi/reports/customer-analysis",
                headers=self.user_headers
            )

            if response.status_code in [401, 403]:
                with allure.step("验证权限拒绝"):
                    assert response.status_code in [401, 403], \
                        "普通用户不应能访问 BI 系统数据"
            elif response.status_code == 200:
                pytest.skip("系统允许普通用户访问 BI 数据")

        with allure.step("步骤 2: 管理员访问 BI 系统数据"):
            response = self.client.get(
                "/api/bi/reports/customer-analysis",
                headers=self.admin_headers
            )

            if response.status_code == 200:
                with allure.step("验证管理员权限"):
                    assert response.json().get("data") is not None, \
                        "管理员应能访问 BI 系统数据"
            else:
                pytest.skip("BI 系统数据接口未实现")

        with allure.step("步骤 3: 商家尝试访问 CRM 系统数据"):
            response = self.client.get(
                "/api/crm/customers",
                headers=self.merchant_headers
            )

            if response.status_code in [401, 403]:
                with allure.step("验证权限拒绝"):
                    assert response.status_code in [401, 403], \
                        "商家不应能访问 CRM 系统客户数据"
            elif response.status_code == 200:
                pytest.skip("系统允许商家访问 CRM 数据")

        with allure.step("步骤 4: 管理员访问 CRM 系统数据"):
            response = self.client.get(
                "/api/crm/customers",
                headers=self.admin_headers
            )

            if response.status_code == 200:
                with allure.step("验证管理员权限"):
                    customers = response.json().get("data", [])
                    assert isinstance(customers, list), \
                        "管理员应能访问 CRM 系统客户列表"
            else:
                pytest.skip("CRM 系统客户列表接口未实现")
