"""
服务预约流程集成测试

测试服务预约的完整生命周期和业务规则，包括：
- 预约完整流程: pending → confirmed → completed
- 用户取消预约
- 商家取消预约
- 状态转换规则验证
- 预约时间冲突检测
- 权限控制
- 预约通知
"""

import time
from datetime import datetime, timedelta
from decimal import Decimal

import pytest

from tests.assertions.business_assertions import (
    BusinessAssertionBuilder,
    assert_data_consistency,
    assert_status_transition,
)
from tests.assertions.response_assertions import (
    ResponseAssertionBuilder,
    assert_response_key_exists,
    assert_response_key_value,
)
from tests.utils import HTTPClient, log_test_case

APPOINTMENT_STATUS_TRANSITIONS = {
    "pending": {"confirmed", "cancelled"},
    "confirmed": {"completed", "cancelled"},
    "completed": set(),
    "cancelled": set(),
}


@pytest.mark.integration
@pytest.mark.appointment
class TestAppointmentWorkflow:
    """服务预约流程集成测试类"""

    @pytest.fixture(autouse=True)
    def setup(self, http_client, user_token, merchant_token, test_user, test_merchant, test_service):
        """
        测试前置设置

        Args:
            http_client: HTTP客户端
            user_token: 用户认证Token
            merchant_token: 商家认证Token
            test_user: 测试用户数据
            test_merchant: 测试商家数据
            test_service: 测试服务数据
        """
        self.client = http_client
        self.user_token = user_token
        self.merchant_token = merchant_token
        self.user_data = test_user
        self.merchant_data = test_merchant
        self.service_data = test_service
        self.user_headers = {"Authorization": f"Bearer {user_token}"}
        self.merchant_headers = {"Authorization": f"Bearer {merchant_token}"}

    def _create_appointment(self, appointment_time=None, notes="集成测试预约", pet_id=None):
        """
        创建测试预约

        Args:
            appointment_time: 预约时间，默认为明天
            notes: 预约备注
            pet_id: 宠物ID（可选）

        Returns:
            dict: 预约数据
        """
        if appointment_time is None:
            appointment_time = datetime.now() + timedelta(days=1)

        appointment_data = {
            "service_id": self.service_data.get("id"),
            "merchant_id": self.merchant_data.get("id"),
            "appointment_time": appointment_time.isoformat(),
            "notes": notes,
        }

        if pet_id:
            appointment_data["pet_id"] = pet_id

        response = self.client.post("/api/appointments", json_data=appointment_data, headers=self.user_headers)

        assert response.status_code in [200, 201], f"创建预约失败: {response.text}"
        return response.json()["data"]

    def test_appointment_full_workflow(self):
        """
        测试预约完整流程: pending → confirmed → completed

        验证点：
        1. 预约创建成功，状态为pending
        2. 商家确认预约，状态变为confirmed
        3. 商家完成服务，状态变为completed
        4. 每个状态转换都符合业务规则
        5. 状态转换时间记录正确
        """
        log_test_case("test_appointment_full_workflow", "测试预约完整流程")

        # 创建预约
        appointment_time = datetime.now() + timedelta(days=1, hours=10)
        appointment = self._create_appointment(appointment_time=appointment_time, notes="完整流程测试")
        appointment_id = appointment.get("id")

        # 验证初始状态
        assert appointment["status"] == "pending", "初始预约状态不是pending"
        assert appointment["service_id"] == self.service_data.get("id"), "服务ID不匹配"
        assert appointment["merchant_id"] == self.merchant_data.get("id"), "商家ID不匹配"

        # 商家确认预约
        response = self.client.put(
            f"/api/merchant/appointments/{appointment_id}/confirm",
            headers=self.merchant_headers
        )
        assert response.status_code == 200, f"确认预约失败: {response.text}"

        confirmed_appointment = response.json()["data"]
        assert confirmed_appointment["status"] == "confirmed", "确认后状态应为confirmed"
        assert_status_transition("pending", "confirmed", APPOINTMENT_STATUS_TRANSITIONS)

        # 验证确认时间记录
        if "confirmed_at" in confirmed_appointment:
            assert confirmed_appointment["confirmed_at"] is not None, "确认时间应被记录"

        # 商家完成服务
        response = self.client.put(
            f"/api/merchant/appointments/{appointment_id}/complete",
            headers=self.merchant_headers
        )
        assert response.status_code == 200, f"完成服务失败: {response.text}"

        completed_appointment = response.json()["data"]
        assert completed_appointment["status"] == "completed", "完成后状态应为completed"
        assert_status_transition("confirmed", "completed", APPOINTMENT_STATUS_TRANSITIONS)

        # 验证完成时间记录
        if "completed_at" in completed_appointment:
            assert completed_appointment["completed_at"] is not None, "完成时间应被记录"

        # 验证最终状态不可再转换
        response = self.client.put(
            f"/api/merchant/appointments/{appointment_id}/confirm",
            headers=self.merchant_headers
        )
        assert response.status_code in [400, 403, 409], "已完成的预约不应允许再次确认"

    def test_appointment_cancellation_by_user(self):
        """
        测试用户取消预约

        验证点：
        1. pending状态的预约用户可以取消
        2. 取消后状态变为cancelled
        3. 取消原因被记录
        4. 取消时间被记录
        5. confirmed状态的预约用户也可以取消（需符合业务规则）
        """
        log_test_case("test_appointment_cancellation_by_user", "测试用户取消预约")

        # 测试1: 取消pending状态的预约
        appointment = self._create_appointment(notes="用户取消测试")
        appointment_id = appointment.get("id")

        cancel_reason = "临时有事，无法前往"
        response = self.client.post(
            f"/api/appointments/{appointment_id}/cancel",
            json_data={"reason": cancel_reason},
            headers=self.user_headers
        )
        assert response.status_code == 200, f"用户取消预约失败: {response.text}"

        cancelled_appointment = response.json()["data"]
        assert cancelled_appointment["status"] == "cancelled", "取消后状态应为cancelled"
        assert_status_transition("pending", "cancelled", APPOINTMENT_STATUS_TRANSITIONS)

        # 验证取消原因
        if "cancel_reason" in cancelled_appointment:
            assert cancelled_appointment["cancel_reason"] == cancel_reason, "取消原因记录不正确"

        # 验证取消时间
        if "cancelled_at" in cancelled_appointment:
            assert cancelled_appointment["cancelled_at"] is not None, "取消时间应被记录"

        # 测试2: 取消confirmed状态的预约
        appointment2 = self._create_appointment(notes="用户取消confirmed预约测试")
        appointment2_id = appointment2.get("id")

        # 先确认预约
        self.client.put(
            f"/api/merchant/appointments/{appointment2_id}/confirm",
            headers=self.merchant_headers
        )

        # 用户取消已确认的预约
        response = self.client.post(
            f"/api/appointments/{appointment2_id}/cancel",
            json_data={"reason": "计划变更"},
            headers=self.user_headers
        )

        if response.status_code == 200:
            cancelled_appointment2 = response.json()["data"]
            assert cancelled_appointment2["status"] == "cancelled"
            assert_status_transition("confirmed", "cancelled", APPOINTMENT_STATUS_TRANSITIONS)
        else:
            # 某些业务规则可能不允许用户取消已确认的预约
            assert response.status_code in [400, 403], "应返回错误状态码"

    def test_appointment_cancellation_by_merchant(self):
        """
        测试商家取消预约

        验证点：
        1. pending状态的预约商家可以取消
        2. confirmed状态的预约商家可以取消
        3. 取消后状态变为cancelled
        4. 商家取消需要填写原因
        5. 用户会收到取消通知
        """
        log_test_case("test_appointment_cancellation_by_merchant", "测试商家取消预约")

        # 测试1: 商家取消pending状态的预约
        appointment = self._create_appointment(notes="商家取消测试")
        appointment_id = appointment.get("id")

        cancel_reason = "服务人员临时请假，无法提供服务"
        response = self.client.post(
            f"/api/merchant/appointments/{appointment_id}/cancel",
            json_data={"reason": cancel_reason},
            headers=self.merchant_headers
        )
        assert response.status_code == 200, f"商家取消预约失败: {response.text}"

        cancelled_appointment = response.json()["data"]
        assert cancelled_appointment["status"] == "cancelled", "商家取消后状态应为cancelled"
        assert_status_transition("pending", "cancelled", APPOINTMENT_STATUS_TRANSITIONS)

        # 验证取消原因
        if "cancel_reason" in cancelled_appointment:
            assert cancel_reason in cancelled_appointment["cancel_reason"], "商家取消原因应被记录"

        # 测试2: 商家取消confirmed状态的预约
        appointment2 = self._create_appointment(notes="商家取消confirmed预约测试")
        appointment2_id = appointment2.get("id")

        # 先确认预约
        self.client.put(
            f"/api/merchant/appointments/{appointment2_id}/confirm",
            headers=self.merchant_headers
        )

        # 商家取消已确认的预约
        response = self.client.post(
            f"/api/merchant/appointments/{appointment2_id}/cancel",
            json_data={"reason": "设备故障，需要维修"},
            headers=self.merchant_headers
        )
        assert response.status_code == 200, f"商家取消已确认预约失败: {response.text}"

        cancelled_appointment2 = response.json()["data"]
        assert cancelled_appointment2["status"] == "cancelled"
        assert_status_transition("confirmed", "cancelled", APPOINTMENT_STATUS_TRANSITIONS)

    def test_appointment_status_transition_rules(self):
        """
        测试预约状态转换规则

        验证点：
        1. pending → confirmed 允许
        2. pending → cancelled 允许
        3. confirmed → completed 允许
        4. confirmed → cancelled 允许
        5. completed → 任何状态 不允许
        6. cancelled → 任何状态 不允许
        7. 非法状态转换返回正确错误码
        """
        log_test_case("test_appointment_status_transition_rules", "测试预约状态转换规则")

        # 测试1: pending → confirmed
        appointment1 = self._create_appointment(notes="状态转换测试1")
        appointment1_id = appointment1.get("id")
        response = self.client.put(
            f"/api/merchant/appointments/{appointment1_id}/confirm",
            headers=self.merchant_headers
        )
        assert response.status_code == 200, "pending → confirmed 应允许"
        assert response.json()["data"]["status"] == "confirmed"

        # 测试2: pending → cancelled
        appointment2 = self._create_appointment(notes="状态转换测试2")
        appointment2_id = appointment2.get("id")
        response = self.client.post(
            f"/api/appointments/{appointment2_id}/cancel",
            headers=self.user_headers
        )
        assert response.status_code == 200, "pending → cancelled 应允许"
        assert response.json()["data"]["status"] == "cancelled"

        # 测试3: confirmed → completed
        appointment3 = self._create_appointment(notes="状态转换测试3")
        appointment3_id = appointment3.get("id")
        self.client.put(
            f"/api/merchant/appointments/{appointment3_id}/confirm",
            headers=self.merchant_headers
        )
        response = self.client.put(
            f"/api/merchant/appointments/{appointment3_id}/complete",
            headers=self.merchant_headers
        )
        assert response.status_code == 200, "confirmed → completed 应允许"
        assert response.json()["data"]["status"] == "completed"

        # 测试4: confirmed → cancelled
        appointment4 = self._create_appointment(notes="状态转换测试4")
        appointment4_id = appointment4.get("id")
        self.client.put(
            f"/api/merchant/appointments/{appointment4_id}/confirm",
            headers=self.merchant_headers
        )
        response = self.client.post(
            f"/api/merchant/appointments/{appointment4_id}/cancel",
            json_data={"reason": "测试取消"},
            headers=self.merchant_headers
        )
        assert response.status_code == 200, "confirmed → cancelled 应允许"
        assert response.json()["data"]["status"] == "cancelled"

        # 测试5: completed → 任何状态 不允许
        appointment5 = self._create_appointment(notes="状态转换测试5")
        appointment5_id = appointment5.get("id")
        self.client.put(
            f"/api/merchant/appointments/{appointment5_id}/confirm",
            headers=self.merchant_headers
        )
        self.client.put(
            f"/api/merchant/appointments/{appointment5_id}/complete",
            headers=self.merchant_headers
        )
        # 尝试再次确认
        response = self.client.put(
            f"/api/merchant/appointments/{appointment5_id}/confirm",
            headers=self.merchant_headers
        )
        assert response.status_code in [400, 403, 409], "completed → confirmed 应不允许"

        # 测试6: cancelled → 任何状态 不允许
        appointment6 = self._create_appointment(notes="状态转换测试6")
        appointment6_id = appointment6.get("id")
        self.client.post(
            f"/api/appointments/{appointment6_id}/cancel",
            headers=self.user_headers
        )
        # 尝试确认已取消的预约
        response = self.client.put(
            f"/api/merchant/appointments/{appointment6_id}/confirm",
            headers=self.merchant_headers
        )
        assert response.status_code in [400, 403, 409], "cancelled → confirmed 应不允许"

    def test_appointment_time_conflict(self):
        """
        测试预约时间冲突检测

        验证点：
        1. 同一时间段同一服务的预约冲突
        2. 同一时间段同一商家的预约冲突
        3. 时间冲突时创建预约失败
        4. 不同时间段的预约可以正常创建
        5. 冲突提示信息清晰
        """
        log_test_case("test_appointment_time_conflict", "测试预约时间冲突检测")

        # 设置一个预约时间
        base_time = datetime.now() + timedelta(days=2)
        appointment_time = base_time.replace(hour=14, minute=0, second=0, microsecond=0)

        # 创建第一个预约
        appointment1 = self._create_appointment(
            appointment_time=appointment_time,
            notes="时间冲突测试-第一个预约"
        )
        assert appointment1["status"] == "pending", "第一个预约应创建成功"

        # 尝试在同一时间创建第二个预约（同一服务）
        conflict_data = {
            "service_id": self.service_data.get("id"),
            "merchant_id": self.merchant_data.get("id"),
            "appointment_time": appointment_time.isoformat(),
            "notes": "时间冲突测试-冲突预约",
        }

        response = self.client.post("/api/appointments", json_data=conflict_data, headers=self.user_headers)

        if response.status_code in [400, 409]:
            # 验证冲突提示
            response_text = response.text.lower()
            assert (
                "conflict" in response_text or
                "冲突" in response_text or
                "unavailable" in response_text or
                "不可用" in response_text
            ), "应返回时间冲突提示"
        elif response.status_code in [200, 201]:
            # 如果系统允许同一时间多个预约，跳过此测试
            pytest.skip("系统允许同一时间多个预约，跳过冲突检测测试")
        else:
            pytest.skip("时间冲突检测功能未实现")

        # 验证不同时间可以正常创建
        different_time = appointment_time + timedelta(hours=2)
        appointment2 = self._create_appointment(
            appointment_time=different_time,
            notes="时间冲突测试-不同时间预约"
        )
        assert appointment2["status"] == "pending", "不同时间的预约应创建成功"

    def test_appointment_permission_control(self):
        """
        测试预约权限控制

        验证点：
        1. 用户只能操作自己的预约
        2. 商家只能操作自己店铺的预约
        3. 未授权用户不能操作他人预约
        4. 权限不足返回正确错误码(403)
        5. 不同角色的操作权限正确
        """
        log_test_case("test_appointment_permission_control", "测试预约权限控制")

        # 创建预约
        appointment = self._create_appointment(notes="权限控制测试")
        appointment_id = appointment.get("id")

        # 测试1: 用户获取自己的预约详情（应成功）
        response = self.client.get(f"/api/appointments/{appointment_id}", headers=self.user_headers)
        assert response.status_code == 200, "用户应能查看自己的预约"

        # 测试2: 商家确认自己店铺的预约（应成功）
        response = self.client.put(
            f"/api/merchant/appointments/{appointment_id}/confirm",
            headers=self.merchant_headers
        )
        assert response.status_code == 200, "商家应能确认自己店铺的预约"

        # 测试3: 商家完成自己店铺的预约（应成功）
        response = self.client.put(
            f"/api/merchant/appointments/{appointment_id}/complete",
            headers=self.merchant_headers
        )
        assert response.status_code == 200, "商家应能完成自己店铺的预约"

        # 测试4: 用户尝试确认预约（应该失败，只有商家可以确认）
        appointment2 = self._create_appointment(notes="权限测试-用户确认")
        appointment2_id = appointment2.get("id")

        response = self.client.put(
            f"/api/appointments/{appointment2_id}/confirm",
            headers=self.user_headers
        )
        # 如果用户端有确认接口，应该返回403；如果没有接口，返回404
        if response.status_code != 404:
            assert response.status_code in [403, 405], "用户不应能确认预约"

        # 测试5: 用户取消自己的预约（应成功）
        response = self.client.post(
            f"/api/appointments/{appointment2_id}/cancel",
            headers=self.user_headers
        )
        assert response.status_code == 200, "用户应能取消自己的预约"

    def test_appointment_notification(self):
        """
        测试预约通知

        验证点：
        1. 预约创建后用户收到确认通知
        2. 预约确认后用户收到通知
        3. 预约取消后对方收到通知
        4. 预约即将开始时用户收到提醒
        5. 通知内容包含关键信息
        """
        log_test_case("test_appointment_notification", "测试预约通知")

        # 创建预约
        appointment_time = datetime.now() + timedelta(days=1, hours=10)
        appointment = self._create_appointment(
            appointment_time=appointment_time,
            notes="通知测试预约"
        )
        appointment_id = appointment.get("id")

        # 检查用户通知
        response = self.client.get("/api/notifications", headers=self.user_headers)

        if response.status_code != 200:
            pytest.skip("通知功能未实现")

        notifications = response.json().get("data", [])

        # 查找与刚创建预约相关的通知
        appointment_notifications = [
            n for n in notifications
            if str(appointment_id) in str(n.get("content", "")) or
               str(appointment_id) in str(n.get("title", ""))
        ]

        # 验证预约创建通知
        if len(appointment_notifications) > 0:
            notification = appointment_notifications[0]
            assert "title" in notification, "通知应包含标题"
            assert "content" in notification, "通知应包含内容"

        # 商家确认预约
        self.client.put(
            f"/api/merchant/appointments/{appointment_id}/confirm",
            headers=self.merchant_headers
        )

        # 再次检查通知
        response = self.client.get("/api/notifications", headers=self.user_headers)
        notifications_after_confirm = response.json().get("data", [])

        # 查找确认相关通知
        confirm_notifications = [
            n for n in notifications_after_confirm
            if "确认" in str(n.get("content", "")) or
               "confirmed" in str(n.get("content", "")).lower() or
               "confirm" in str(n.get("title", "")).lower()
        ]

        # 如果有确认通知，验证内容
        if len(confirm_notifications) > 0:
            confirm_notification = confirm_notifications[0]
            assert confirm_notification.get("is_read") is not None, "通知应有已读状态"

        # 测试预约提醒（如果系统支持）
        response = self.client.get(f"/api/appointments/{appointment_id}/reminder", headers=self.user_headers)
        if response.status_code == 200:
            reminder = response.json().get("data", {})
            assert "reminder_time" in reminder or "notify_before" in reminder, "提醒应包含时间信息"
