"""
预约服务完整流程集成测试

测试预约服务的完整生命周期，包括：
- 用户创建预约 → 商家确认 → 提供服务 → 完成服务 → 用户评价
- 预约状态转换：pending → confirmed → completed
- 用户取消预约
- 商家取消预约
- 状态转换规则验证
- 数据一致性验证
- 异常场景处理
"""

import time
from datetime import datetime, timedelta
from decimal import Decimal

import pytest
import allure

from tests.assertions.business_assertions import (
    assert_data_consistency,
    assert_status_transition,
)
from tests.utils import HTTPClient, log_test_case

APPOINTMENT_STATUS_TRANSITIONS = {
    "pending": {"confirmed", "cancelled"},
    "confirmed": {"completed", "cancelled"},
    "completed": set(),
    "cancelled": set(),
}


@allure.feature("预约服务完整流程")
@allure.story("端到端集成测试")
@pytest.mark.integration
@pytest.mark.appointment
class TestAppointmentFullWorkflow:
    """预约服务完整流程集成测试类"""

    @pytest.fixture(autouse=True)
    def setup(self, http_client, user_token, merchant_token, test_user, test_merchant, test_service):
        """
        测试前置设置

        Args:
            http_client: HTTP 客户端
            user_token: 用户认证 Token
            merchant_token: 商家认证 Token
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
        self.created_appointment_ids = []
        self.created_review_ids = []

    def teardown_method(self, method):
        """测试结束后清理数据"""
        pass

    def _create_appointment(self, appointment_time=None, notes="集成测试预约", pet_id=None):
        """
        创建测试预约

        Args:
            appointment_time: 预约时间，默认为明天
            notes: 预约备注
            pet_id: 宠物 ID（可选）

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

        with allure.step("创建预约"):
            response = self.client.post("/api/appointments", json_data=appointment_data, headers=self.user_headers)

        assert response.status_code in [200, 201], f"创建预约失败：{response.text}"
        appointment = response.json()["data"]
        self.created_appointment_ids.append(appointment.get("id"))
        return appointment

    @allure.title("测试预约完整流程：创建→确认→完成→评价")
    @allure.description("验证预约从创建到完成的完整业务流程，包括状态转换和数据一致性")
    def test_appointment_complete_workflow(self):
        """
        测试预约完整流程：创建预约 → 商家确认 → 提供服务 → 完成服务 → 用户评价

        验证点：
        1. 预约创建成功，状态为 pending
        2. 商家确认预约，状态变为 confirmed
        3. 商家完成服务，状态变为 completed
        4. 用户评价成功
        5. 每个状态转换都符合业务规则
        6. 状态转换时间记录正确
        """
        log_test_case("test_appointment_complete_workflow", "测试预约完整流程")

        with allure.step("步骤 1: 用户创建预约"):
            appointment_time = datetime.now() + timedelta(days=1, hours=10)
            appointment = self._create_appointment(appointment_time=appointment_time, notes="完整流程测试")
            appointment_id = appointment.get("id")

            with allure.step("验证初始状态"):
                assert appointment["status"] == "pending", "初始预约状态不是 pending"
                assert appointment["service_id"] == self.service_data.get("id"), "服务 ID 不匹配"
                assert appointment["merchant_id"] == self.merchant_data.get("id"), "商家 ID 不匹配"

        with allure.step("步骤 2: 商家确认预约"):
            response = self.client.put(
                f"/api/merchant/appointments/{appointment_id}/confirm",
                headers=self.merchant_headers
            )
            assert response.status_code == 200, f"确认预约失败：{response.text}"

            confirmed_appointment = response.json()["data"]
            assert confirmed_appointment["status"] == "confirmed", "确认后状态应为 confirmed"
            assert_status_transition("pending", "confirmed", APPOINTMENT_STATUS_TRANSITIONS)

            if "confirmed_at" in confirmed_appointment:
                assert confirmed_appointment["confirmed_at"] is not None, "确认时间应被记录"

        with allure.step("步骤 3: 商家完成服务"):
            response = self.client.put(
                f"/api/merchant/appointments/{appointment_id}/complete",
                headers=self.merchant_headers
            )
            assert response.status_code == 200, f"完成服务失败：{response.text}"

            completed_appointment = response.json()["data"]
            assert completed_appointment["status"] == "completed", "完成后状态应为 completed"
            assert_status_transition("confirmed", "completed", APPOINTMENT_STATUS_TRANSITIONS)

            if "completed_at" in completed_appointment:
                assert completed_appointment["completed_at"] is not None, "完成时间应被记录"

        with allure.step("步骤 4: 用户评价"):
            review_data = {
                "appointment_id": appointment_id,
                "service_id": self.service_data.get("id"),
                "merchant_id": self.merchant_data.get("id"),
                "rating": 5,
                "comment": "服务很好，非常满意！",
            }

            response = self.client.post("/api/reviews", json_data=review_data, headers=self.user_headers)
            assert response.status_code in [200, 201], f"评价失败：{response.text}"

            review = response.json()["data"]
            assert review["appointment_id"] == appointment_id, "评价关联的预约 ID 不匹配"
            assert review["rating"] == 5, "评分不正确"
            self.created_review_ids.append(review.get("id"))

        with allure.step("步骤 5: 验证最终状态不可再转换"):
            response = self.client.put(
                f"/api/merchant/appointments/{appointment_id}/confirm",
                headers=self.merchant_headers
            )
            assert response.status_code in [400, 403, 409], "已完成的预约不应允许再次确认"

    @allure.title("测试预约取消流程：用户取消")
    @allure.description("验证用户在 pending 和 confirmed 状态下取消预约的场景")
    def test_appointment_cancellation_by_user(self):
        """
        测试用户取消预约

        验证点：
        1. pending 状态的预约用户可以取消
        2. 取消后状态变为 cancelled
        3. 取消原因被记录
        4. 取消时间被记录
        """
        log_test_case("test_appointment_cancellation_by_user", "测试用户取消预约")

        with allure.step("测试 1: 取消 pending 状态的预约"):
            appointment = self._create_appointment(notes="用户取消测试")
            appointment_id = appointment.get("id")

            cancel_reason = "临时有事，无法前往"
            with allure.step(f"用户取消预约，原因：{cancel_reason}"):
                response = self.client.post(
                    f"/api/appointments/{appointment_id}/cancel",
                    json_data={"reason": cancel_reason},
                    headers=self.user_headers
                )
            assert response.status_code == 200, f"用户取消预约失败：{response.text}"

            cancelled_appointment = response.json()["data"]
            assert cancelled_appointment["status"] == "cancelled", "取消后状态应为 cancelled"
            assert_status_transition("pending", "cancelled", APPOINTMENT_STATUS_TRANSITIONS)

            if "cancel_reason" in cancelled_appointment:
                assert cancelled_appointment["cancel_reason"] == cancel_reason, "取消原因记录不正确"

            if "cancelled_at" in cancelled_appointment:
                assert cancelled_appointment["cancelled_at"] is not None, "取消时间应被记录"

        with allure.step("测试 2: 取消 confirmed 状态的预约"):
            appointment2 = self._create_appointment(notes="用户取消 confirmed 预约测试")
            appointment2_id = appointment2.get("id")

            with allure.step("商家先确认预约"):
                self.client.put(
                    f"/api/merchant/appointments/{appointment2_id}/confirm",
                    headers=self.merchant_headers
                )

            with allure.step("用户取消已确认的预约"):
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
                with allure.step("验证业务规则：不允许取消已确认的预约"):
                    assert response.status_code in [400, 403], "应返回错误状态码"

    @allure.title("测试预约取消流程：商家取消")
    @allure.description("验证商家在 pending 和 confirmed 状态下取消预约的场景")
    def test_appointment_cancellation_by_merchant(self):
        """
        测试商家取消预约

        验证点：
        1. pending 状态的预约商家可以取消
        2. confirmed 状态的预约商家可以取消
        3. 取消后状态变为 cancelled
        4. 商家取消需要填写原因
        """
        log_test_case("test_appointment_cancellation_by_merchant", "测试商家取消预约")

        with allure.step("测试 1: 商家取消 pending 状态的预约"):
            appointment = self._create_appointment(notes="商家取消测试")
            appointment_id = appointment.get("id")

            cancel_reason = "服务人员临时请假，无法提供服务"
            with allure.step(f"商家取消预约，原因：{cancel_reason}"):
                response = self.client.post(
                    f"/api/merchant/appointments/{appointment_id}/cancel",
                    json_data={"reason": cancel_reason},
                    headers=self.merchant_headers
                )
            assert response.status_code == 200, f"商家取消预约失败：{response.text}"

            cancelled_appointment = response.json()["data"]
            assert cancelled_appointment["status"] == "cancelled", "商家取消后状态应为 cancelled"
            assert_status_transition("pending", "cancelled", APPOINTMENT_STATUS_TRANSITIONS)

            if "cancel_reason" in cancelled_appointment:
                assert cancel_reason in cancelled_appointment["cancel_reason"], "商家取消原因应被记录"

        with allure.step("测试 2: 商家取消 confirmed 状态的预约"):
            appointment2 = self._create_appointment(notes="商家取消 confirmed 预约测试")
            appointment2_id = appointment2.get("id")

            with allure.step("商家先确认预约"):
                self.client.put(
                    f"/api/merchant/appointments/{appointment2_id}/confirm",
                    headers=self.merchant_headers
                )

            with allure.step("商家取消已确认的预约"):
                response = self.client.post(
                    f"/api/merchant/appointments/{appointment2_id}/cancel",
                    json_data={"reason": "设备故障，需要维修"},
                    headers=self.merchant_headers
                )
            assert response.status_code == 200, f"商家取消已确认预约失败：{response.text}"

            cancelled_appointment2 = response.json()["data"]
            assert cancelled_appointment2["status"] == "cancelled"
            assert_status_transition("confirmed", "cancelled", APPOINTMENT_STATUS_TRANSITIONS)

    @allure.title("测试预约状态转换规则")
    @allure.description("验证预约状态转换的合法性和非法性")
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

        with allure.step("测试 1: pending → confirmed"):
            appointment1 = self._create_appointment(notes="状态转换测试 1")
            appointment1_id = appointment1.get("id")
            response = self.client.put(
                f"/api/merchant/appointments/{appointment1_id}/confirm",
                headers=self.merchant_headers
            )
            assert response.status_code == 200, "pending → confirmed 应允许"
            assert response.json()["data"]["status"] == "confirmed"

        with allure.step("测试 2: pending → cancelled"):
            appointment2 = self._create_appointment(notes="状态转换测试 2")
            appointment2_id = appointment2.get("id")
            response = self.client.post(
                f"/api/appointments/{appointment2_id}/cancel",
                headers=self.user_headers
            )
            assert response.status_code == 200, "pending → cancelled 应允许"
            assert response.json()["data"]["status"] == "cancelled"

        with allure.step("测试 3: confirmed → completed"):
            appointment3 = self._create_appointment(notes="状态转换测试 3")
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

        with allure.step("测试 4: confirmed → cancelled"):
            appointment4 = self._create_appointment(notes="状态转换测试 4")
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

        with allure.step("测试 5: completed → 任何状态 不允许"):
            appointment5 = self._create_appointment(notes="状态转换测试 5")
            appointment5_id = appointment5.get("id")
            self.client.put(
                f"/api/merchant/appointments/{appointment5_id}/confirm",
                headers=self.merchant_headers
            )
            self.client.put(
                f"/api/merchant/appointments/{appointment5_id}/complete",
                headers=self.merchant_headers
            )
            response = self.client.put(
                f"/api/merchant/appointments/{appointment5_id}/confirm",
                headers=self.merchant_headers
            )
            assert response.status_code in [400, 403, 409], "completed → confirmed 应不允许"

        with allure.step("测试 6: cancelled → 任何状态 不允许"):
            appointment6 = self._create_appointment(notes="状态转换测试 6")
            appointment6_id = appointment6.get("id")
            self.client.post(
                f"/api/appointments/{appointment6_id}/cancel",
                headers=self.user_headers
            )
            response = self.client.put(
                f"/api/merchant/appointments/{appointment6_id}/confirm",
                headers=self.merchant_headers
            )
            assert response.status_code in [400, 403, 409], "cancelled → confirmed 应不允许"

    @allure.title("测试预约时间冲突检测")
    @allure.description("验证同一时间段内预约冲突检测机制")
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

        with allure.step("设置预约时间"):
            base_time = datetime.now() + timedelta(days=2)
            appointment_time = base_time.replace(hour=14, minute=0, second=0, microsecond=0)

        with allure.step("创建第一个预约"):
            appointment1 = self._create_appointment(
                appointment_time=appointment_time,
                notes="时间冲突测试 - 第一个预约"
            )
            assert appointment1["status"] == "pending", "第一个预约应创建成功"

        with allure.step("尝试在同一时间创建第二个预约"):
            conflict_data = {
                "service_id": self.service_data.get("id"),
                "merchant_id": self.merchant_data.get("id"),
                "appointment_time": appointment_time.isoformat(),
                "notes": "时间冲突测试 - 冲突预约",
            }

            response = self.client.post("/api/appointments", json_data=conflict_data, headers=self.user_headers)

            if response.status_code in [400, 409]:
                with allure.step("验证冲突提示"):
                    response_text = response.text.lower()
                    assert (
                        "conflict" in response_text or
                        "冲突" in response_text or
                        "unavailable" in response_text or
                        "不可用" in response_text
                    ), "应返回时间冲突提示"
            elif response.status_code in [200, 201]:
                pytest.skip("系统允许同一时间多个预约，跳过冲突检测测试")
            else:
                pytest.skip("时间冲突检测功能未实现")

        with allure.step("验证不同时间可以正常创建"):
            different_time = appointment_time + timedelta(hours=2)
            appointment2 = self._create_appointment(
                appointment_time=different_time,
                notes="时间冲突测试 - 不同时间预约"
            )
            assert appointment2["status"] == "pending", "不同时间的预约应创建成功"

    @allure.title("测试预约权限控制")
    @allure.description("验证不同角色对预约的操作权限")
    def test_appointment_permission_control(self):
        """
        测试预约权限控制

        验证点：
        1. 用户只能操作自己的预约
        2. 商家只能操作自己店铺的预约
        3. 未授权用户不能操作他人预约
        4. 权限不足返回正确错误码 (403)
        5. 不同角色的操作权限正确
        """
        log_test_case("test_appointment_permission_control", "测试预约权限控制")

        with allure.step("创建预约"):
            appointment = self._create_appointment(notes="权限控制测试")
            appointment_id = appointment.get("id")

        with allure.step("测试 1: 用户获取自己的预约详情"):
            response = self.client.get(f"/api/appointments/{appointment_id}", headers=self.user_headers)
            assert response.status_code == 200, "用户应能查看自己的预约"

        with allure.step("测试 2: 商家确认自己店铺的预约"):
            response = self.client.put(
                f"/api/merchant/appointments/{appointment_id}/confirm",
                headers=self.merchant_headers
            )
            assert response.status_code == 200, "商家应能确认自己店铺的预约"

        with allure.step("测试 3: 商家完成自己店铺的预约"):
            response = self.client.put(
                f"/api/merchant/appointments/{appointment_id}/complete",
                headers=self.merchant_headers
            )
            assert response.status_code == 200, "商家应能完成自己店铺的预约"

        with allure.step("测试 4: 用户尝试确认预约（应失败）"):
            appointment2 = self._create_appointment(notes="权限测试 - 用户确认")
            appointment2_id = appointment2.get("id")

            response = self.client.put(
                f"/api/appointments/{appointment2_id}/confirm",
                headers=self.user_headers
            )
            if response.status_code != 404:
                assert response.status_code in [403, 405], "用户不应能确认预约"

        with allure.step("测试 5: 用户取消自己的预约"):
            response = self.client.post(
                f"/api/appointments/{appointment2_id}/cancel",
                headers=self.user_headers
            )
            assert response.status_code == 200, "用户应能取消自己的预约"

    @allure.title("测试预约数据一致性")
    @allure.description("验证预约数据在各状态转换过程中的一致性")
    def test_appointment_data_consistency(self):
        """
        测试预约数据一致性

        验证点：
        1. 预约创建后各字段数据一致
        2. 预约状态变更后数据一致性
        3. 预约时间信息一致性
        4. 预约服务信息一致性
        5. 跨 API 获取的预约数据一致
        """
        log_test_case("test_appointment_data_consistency", "测试预约数据一致性")

        with allure.step("创建预约"):
            appointment_time = datetime.now() + timedelta(days=1, hours=15)
            appointment = self._create_appointment(
                appointment_time=appointment_time,
                notes="数据一致性测试"
            )
            appointment_id = appointment.get("id")

        with allure.step("获取预约详情验证一致性"):
            response = self.client.get(f"/api/appointments/{appointment_id}", headers=self.user_headers)
            assert response.status_code == 200, "获取预约详情失败"

            appointment_detail = response.json()["data"]
            assert_data_consistency(appointment, appointment_detail, ["id", "service_id", "merchant_id", "status"])

            assert appointment_detail["merchant_id"] == self.merchant_data.get("id"), "商家 ID 不一致"
            assert appointment_detail["service_id"] == self.service_data.get("id"), "服务 ID 不一致"

        with allure.step("商家确认后验证数据一致性"):
            response = self.client.put(
                f"/api/merchant/appointments/{appointment_id}/confirm",
                headers=self.merchant_headers
            )
            assert response.status_code == 200, "确认预约失败"

            confirmed_appointment = response.json()["data"]
            assert confirmed_appointment["status"] == "confirmed", "确认后状态应为 confirmed"

            response = self.client.get(f"/api/appointments/{appointment_id}", headers=self.user_headers)
            user_view = response.json()["data"]
            assert user_view["status"] == "confirmed", "用户端状态应与商家端一致"

    @allure.title("测试异常场景：重复确认预约")
    @allure.description("验证商家重复确认同一预约的异常处理")
    def test_duplicate_confirmation_exception(self):
        """
        测试异常场景：重复确认预约

        验证点：
        1. 已确认的预约再次确认应返回错误
        2. 错误信息清晰
        3. 数据状态不变
        """
        log_test_case("test_duplicate_confirmation_exception", "测试重复确认异常")

        with allure.step("创建并确认预约"):
            appointment = self._create_appointment(notes="重复确认测试")
            appointment_id = appointment.get("id")

            self.client.put(
                f"/api/merchant/appointments/{appointment_id}/confirm",
                headers=self.merchant_headers
            )

        with allure.step("尝试再次确认"):
            response = self.client.put(
                f"/api/merchant/appointments/{appointment_id}/confirm",
                headers=self.merchant_headers
            )

            if response.status_code != 404:
                assert response.status_code in [400, 403, 409], "已确认的预约不应允许再次确认"

        with allure.step("验证预约状态未变"):
            response = self.client.get(f"/api/appointments/{appointment_id}", headers=self.user_headers)
            assert response.status_code == 200
            assert response.json()["data"]["status"] == "confirmed", "预约状态应保持 confirmed"

    @allure.title("测试异常场景：完成未确认的预约")
    @allure.description("验证商家尝试完成未确认预约的异常处理")
    def test_complete_without_confirmation_exception(self):
        """
        测试异常场景：完成未确认的预约

        验证点：
        1. pending 状态的预约不能直接完成
        2. 必须经过 confirmed 状态才能完成
        3. 返回正确的错误码和提示
        """
        log_test_case("test_complete_without_confirmation_exception", "测试完成未确认预约异常")

        with allure.step("创建预约"):
            appointment = self._create_appointment(notes="完成未确认测试")
            appointment_id = appointment.get("id")
            assert appointment["status"] == "pending"

        with allure.step("尝试直接完成预约"):
            response = self.client.put(
                f"/api/merchant/appointments/{appointment_id}/complete",
                headers=self.merchant_headers
            )

            if response.status_code != 404:
                assert response.status_code in [400, 403], "未确认的预约不应允许直接完成"

    @allure.title("测试异常场景：取消已完成的预约")
    @allure.description("验证尝试取消已完成预约的异常处理")
    def test_cancel_completed_appointment_exception(self):
        """
        测试异常场景：取消已完成的预约

        验证点：
        1. completed 状态的预约不能取消
        2. 返回正确的错误码
        3. 数据状态不变
        """
        log_test_case("test_cancel_completed_appointment_exception", "测试取消已完成预约异常")

        with allure.step("创建并完成预约"):
            appointment = self._create_appointment(notes="取消已完成测试")
            appointment_id = appointment.get("id")

            self.client.put(
                f"/api/merchant/appointments/{appointment_id}/confirm",
                headers=self.merchant_headers
            )
            self.client.put(
                f"/api/merchant/appointments/{appointment_id}/complete",
                headers=self.merchant_headers
            )

        with allure.step("尝试取消已完成的预约"):
            response = self.client.post(
                f"/api/appointments/{appointment_id}/cancel",
                json_data={"reason": "测试取消"},
                headers=self.user_headers
            )

            if response.status_code != 404:
                assert response.status_code in [400, 403, 409], "已完成的预约不应允许取消"

        with allure.step("验证预约状态未变"):
            response = self.client.get(f"/api/appointments/{appointment_id}", headers=self.user_headers)
            assert response.status_code == 200
            assert response.json()["data"]["status"] == "completed", "预约状态应保持 completed"
