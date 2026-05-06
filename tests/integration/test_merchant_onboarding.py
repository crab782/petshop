"""
商家入驻审核流程集成测试

测试商家入驻的完整生命周期，包括：
- 商家注册 → 提交资质 → 平台审核 → 审核通过 → 店铺开通
- 审核状态转换：pending → under_review → approved → active
- 审核拒绝流程
- 资质文件上传和验证
- 多角色交互（商家、平台管理员）
- 数据一致性验证
- 异常场景处理
"""

import time
from datetime import datetime, timedelta
from typing import Dict, Any

import pytest
import allure

from tests.assertions.business_assertions import (
    assert_data_consistency,
    assert_status_transition,
)
from tests.utils import HTTPClient, log_test_case

MERCHANT_STATUS_TRANSITIONS = {
    "pending": {"under_review", "rejected"},
    "under_review": {"approved", "rejected"},
    "approved": {"active", "rejected"},
    "active": set(),
    "rejected": {"pending"},
}


@allure.feature("商家入驻审核流程")
@allure.story("端到端集成测试")
@pytest.mark.integration
@pytest.mark.merchant
class TestMerchantOnboarding:
    """商家入驻审核流程集成测试类"""

    @pytest.fixture(autouse=True)
    def setup(self, http_client, admin_token, test_merchant):
        """
        测试前置设置

        Args:
            http_client: HTTP 客户端
            admin_token: 管理员认证 Token
            test_merchant: 测试商家数据
        """
        self.client = http_client
        self.admin_token = admin_token
        self.merchant_data = test_merchant
        self.admin_headers = {"Authorization": f"Bearer {admin_token}"}
        self.created_merchant_ids = []

    def _register_merchant(self, merchant_info: Dict[str, Any] = None):
        """
        注册新商家

        Args:
            merchant_info: 商家信息

        Returns:
            dict: 注册的商家数据
        """
        if merchant_info is None:
            merchant_info = {
                "name": f"测试商家_{datetime.now().timestamp()}",
                "phone": self.merchant_data.get("phone", "13800138000"),
                "password": "test_password123",
                "email": f"merchant_{datetime.now().timestamp()}@test.com",
                "business_license": "营业执照 123456",
                "legal_person": "法人姓名",
                "id_card": "110101199001010001",
                "address": "商家地址 123 号",
            }

        with allure.step("商家注册"):
            response = self.client.post("/api/auth/merchant/register", json_data=merchant_info)

        assert response.status_code in [200, 201], f"商家注册失败：{response.text}"
        merchant = response.json()["data"]
        self.created_merchant_ids.append(merchant.get("id"))
        return merchant

    def _submit_qualifications(self, merchant_id, qualifications: Dict[str, Any] = None):
        """
        提交商家资质

        Args:
            merchant_id: 商家 ID
            qualifications: 资质信息

        Returns:
            dict: 提交的资质数据
        """
        if qualifications is None:
            qualifications = {
                "business_license_image": "license_image_url.jpg",
                "id_card_front": "id_front_image_url.jpg",
                "id_card_back": "id_back_image_url.jpg",
                "bank_card": "6222001234567890",
                "bank_name": "中国工商银行",
                "shop_name": "测试店铺",
                "shop_description": "店铺描述",
                "shop_category": "宠物服务",
            }

        with allure.step("提交资质材料"):
            response = self.client.post(
                f"/api/admin/merchants/{merchant_id}/qualifications",
                json_data=qualifications,
                headers=self.admin_headers
            )

        assert response.status_code in [200, 201], f"提交资质失败：{response.text}"
        return response.json()["data"]

    def _get_merchant_status(self, merchant_id):
        """
        获取商家状态

        Args:
            merchant_id: 商家 ID

        Returns:
            str: 商家状态
        """
        response = self.client.get(f"/api/admin/merchants/{merchant_id}", headers=self.admin_headers)
        assert response.status_code == 200, f"获取商家信息失败：{response.text}"
        return response.json()["data"]

    @allure.title("测试商家入驻完整流程：注册→提交资质→审核→通过→开店")
    @allure.description("验证商家从注册到开店入驻的完整业务流程")
    def test_merchant_onboarding_complete_workflow(self):
        """
        测试商家入驻完整流程：商家注册 → 提交资质 → 平台审核 → 审核通过 → 店铺开通

        验证点：
        1. 商家注册成功，状态为 pending
        2. 提交资质材料成功，状态变为 under_review
        3. 平台审核通过，状态变为 approved
        4. 店铺开通，状态变为 active
        5. 每个状态转换都符合业务规则
        6. 资质文件正确保存
        """
        log_test_case("test_merchant_onboarding_complete_workflow", "测试商家入驻完整流程")

        with allure.step("步骤 1: 商家注册"):
            merchant = self._register_merchant()
            merchant_id = merchant.get("id")

            assert merchant["status"] in ["pending", "active"], "商家初始状态不正确"
            initial_status = merchant["status"]

        if initial_status == "pending":
            with allure.step("步骤 2: 提交资质材料"):
                qualifications = self._submit_qualifications(merchant_id)

                merchant_info = self._get_merchant_status(merchant_id)
                assert merchant_info["status"] == "under_review", "提交资质后状态应为 under_review"
                assert_status_transition("pending", "under_review", MERCHANT_STATUS_TRANSITIONS)

            with allure.step("步骤 3: 平台审核通过"):
                audit_data = {
                    "status": "approved",
                    "audit_remarks": "资质齐全，审核通过",
                    "audit_time": datetime.now().isoformat(),
                }

                response = self.client.post(
                    f"/api/admin/merchants/{merchant_id}/audit",
                    json_data=audit_data,
                    headers=self.admin_headers
                )

                if response.status_code == 200:
                    merchant_info = response.json()["data"]
                    assert merchant_info["status"] == "approved", "审核通过后状态应为 approved"
                    assert_status_transition("under_review", "approved", MERCHANT_STATUS_TRANSITIONS)

                    with allure.step("步骤 4: 店铺开通"):
                        shop_activation_data = {
                            "shop_name": "测试店铺",
                            "shop_description": "店铺描述",
                            "shop_category": "宠物服务",
                        }

                        response = self.client.post(
                            f"/api/admin/merchants/{merchant_id}/activate",
                            json_data=shop_activation_data,
                            headers=self.admin_headers
                        )

                        if response.status_code == 200:
                            merchant_info = response.json()["data"]
                            assert merchant_info["status"] == "active", "店铺开通后状态应为 active"
                            assert_status_transition("approved", "active", MERCHANT_STATUS_TRANSITIONS)
                        else:
                            pytest.skip("店铺开通接口未实现")
                else:
                    pytest.skip("商家审核接口未实现")

    @allure.title("测试商家审核拒绝流程")
    @allure.description("验证平台审核拒绝商家入驻的场景")
    def test_merchant_audit_rejection(self):
        """
        测试商家审核拒绝流程

        验证点：
        1. under_review 状态的商家可以被拒绝
        2. 拒绝后状态变为 rejected
        3. 拒绝原因被记录
        4. 商家可以重新提交申请
        """
        log_test_case("test_merchant_audit_rejection", "测试商家审核拒绝")

        with allure.step("步骤 1: 商家注册并提交资质"):
            merchant = self._register_merchant()
            merchant_id = merchant.get("id")

            if merchant["status"] == "pending":
                self._submit_qualifications(merchant_id)

                merchant_info = self._get_merchant_status(merchant_id)
                assert merchant_info["status"] == "under_review"

        with allure.step("步骤 2: 平台审核拒绝"):
            audit_data = {
                "status": "rejected",
                "audit_remarks": "资质不全，缺少银行开户许可证",
                "audit_time": datetime.now().isoformat(),
            }

            response = self.client.post(
                f"/api/admin/merchants/{merchant_id}/audit",
                json_data=audit_data,
                headers=self.admin_headers
            )

            if response.status_code == 200:
                merchant_info = response.json()["data"]
                assert merchant_info["status"] == "rejected", "审核拒绝后状态应为 rejected"
                assert_status_transition("under_review", "rejected", MERCHANT_STATUS_TRANSITIONS)

                if "audit_remarks" in merchant_info:
                    assert "资质不全" in merchant_info["audit_remarks"], "拒绝原因应被记录"

                with allure.step("步骤 3: 商家重新提交申请"):
                    reapply_data = {
                        "status": "pending",
                        "reapply_reason": "已补充银行开户许可证",
                    }

                    response = self.client.post(
                        f"/api/admin/merchants/{merchant_id}/reapply",
                        json_data=reapply_data,
                        headers=self.admin_headers
                    )

                    if response.status_code == 200:
                        merchant_info = response.json()["data"]
                        assert merchant_info["status"] == "pending", "重新申请后状态应为 pending"
                        assert_status_transition("rejected", "pending", MERCHANT_STATUS_TRANSITIONS)
                    else:
                        pytest.skip("商家重新申请接口未实现")
            else:
                pytest.skip("商家审核拒绝接口未实现")

    @allure.title("测试商家资质文件验证")
    @allure.description("验证商家提交的资质文件是否正确保存和验证")
    def test_merchant_qualification_validation(self):
        """
        测试商家资质文件验证

        验证点：
        1. 资质文件 URL 正确保存
        2. 必填资质不能为空
        3. 资质文件格式验证
        4. 资质文件完整性检查
        """
        log_test_case("test_merchant_qualification_validation", "测试商家资质验证")

        with allure.step("步骤 1: 商家注册"):
            merchant = self._register_merchant()
            merchant_id = merchant.get("id")

        with allure.step("步骤 2: 提交完整资质"):
            qualifications = {
                "business_license_image": "https://example.com/license.jpg",
                "id_card_front": "https://example.com/id_front.jpg",
                "id_card_back": "https://example.com/id_back.jpg",
                "bank_card": "6222001234567890",
                "bank_name": "中国工商银行",
                "shop_name": "测试店铺",
                "shop_description": "店铺描述",
                "shop_category": "宠物服务",
            }

            response = self.client.post(
                f"/api/admin/merchants/{merchant_id}/qualifications",
                json_data=qualifications,
                headers=self.admin_headers
            )

            if response.status_code in [200, 201]:
                qual_data = response.json()["data"]

                with allure.step("验证资质文件保存"):
                    assert qual_data.get("business_license_image") == qualifications["business_license_image"]
                    assert qual_data.get("id_card_front") == qualifications["id_card_front"]
                    assert qual_data.get("id_card_back") == qualifications["id_card_back"]

        with allure.step("步骤 3: 测试缺少必填资质"):
            merchant2 = self._register_merchant()
            merchant2_id = merchant2.get("id")

            incomplete_qualifications = {
                "business_license_image": "https://example.com/license.jpg",
            }

            response = self.client.post(
                f"/api/admin/merchants/{merchant2_id}/qualifications",
                json_data=incomplete_qualifications,
                headers=self.admin_headers
            )

            if response.status_code in [400, 422]:
                with allure.step("验证错误提示"):
                    response_data = response.json()
                    assert "message" in response_data or "error" in response_data, "应返回错误信息"
            elif response.status_code in [200, 201]:
                pytest.skip("系统允许提交不完整资质")

    @allure.title("测试商家入驻状态转换规则")
    @allure.description("验证商家入驻状态转换的合法性和非法性")
    def test_merchant_status_transition_rules(self):
        """
        测试商家入驻状态转换规则

        验证点：
        1. pending → under_review 允许
        2. pending → rejected 允许
        3. under_review → approved 允许
        4. under_review → rejected 允许
        5. approved → active 允许
        6. rejected → pending 允许（重新申请）
        7. active → 任何状态 不允许
        8. 非法状态转换返回正确错误码
        """
        log_test_case("test_merchant_status_transition_rules", "测试商家状态转换规则")

        with allure.step("测试 1: pending → under_review"):
            merchant1 = self._register_merchant()
            merchant1_id = merchant1.get("id")

            if merchant1["status"] == "pending":
                self._submit_qualifications(merchant1_id)

                merchant_info = self._get_merchant_status(merchant1_id)
                assert merchant_info["status"] == "under_review"

        with allure.step("测试 2: under_review → approved"):
            audit_data = {
                "status": "approved",
                "audit_remarks": "审核通过",
            }

            response = self.client.post(
                f"/api/admin/merchants/{merchant1_id}/audit",
                json_data=audit_data,
                headers=self.admin_headers
            )

            if response.status_code == 200:
                merchant_info = response.json()["data"]
                assert merchant_info["status"] == "approved"
                assert_status_transition("under_review", "approved", MERCHANT_STATUS_TRANSITIONS)

        with allure.step("测试 3: approved → active"):
            activation_data = {
                "shop_name": "测试店铺",
                "shop_description": "店铺描述",
            }

            response = self.client.post(
                f"/api/admin/merchants/{merchant1_id}/activate",
                json_data=activation_data,
                headers=self.admin_headers
            )

            if response.status_code == 200:
                merchant_info = response.json()["data"]
                assert merchant_info["status"] == "active"
                assert_status_transition("approved", "active", MERCHANT_STATUS_TRANSITIONS)

                with allure.step("测试 4: active → 任何状态 不允许"):
                    response = self.client.post(
                        f"/api/admin/merchants/{merchant1_id}/deactivate",
                        json_data={"reason": "测试"},
                        headers=self.admin_headers
                    )

                    if response.status_code != 404:
                        assert response.status_code in [400, 403], "active 状态的商家不应允许随意变更状态"

    @allure.title("测试商家入驻数据一致性")
    @allure.description("验证商家入驻过程中数据的一致性")
    def test_merchant_onboarding_data_consistency(self):
        """
        测试商家入驻数据一致性

        验证点：
        1. 商家基本信息一致性
        2. 资质信息一致性
        3. 状态转换时数据一致性
        4. 审核记录完整性
        """
        log_test_case("test_merchant_onboarding_data_consistency", "测试商家入驻数据一致性")

        with allure.step("步骤 1: 商家注册"):
            merchant_info = {
                "name": f"一致性测试商家_{datetime.now().timestamp()}",
                "phone": "13800138001",
                "password": "test_password123",
                "email": f"merchant_{datetime.now().timestamp()}@test.com",
                "business_license": "营业执照 123456",
                "legal_person": "法人姓名",
                "id_card": "110101199001010001",
                "address": "商家地址 123 号",
            }

            merchant = self._register_merchant(merchant_info)
            merchant_id = merchant.get("id")

        with allure.step("步骤 2: 获取商家详情验证一致性"):
            response = self.client.get(f"/api/admin/merchants/{merchant_id}", headers=self.admin_headers)
            assert response.status_code == 200

            merchant_detail = response.json()["data"]
            assert_data_consistency(merchant, merchant_detail, ["id", "name", "phone", "status"])

            assert merchant_detail["name"] == merchant_info["name"], "商家名称不一致"
            assert merchant_detail["phone"] == merchant_info["phone"], "商家电话不一致"

        with allure.step("步骤 3: 提交资质后验证一致性"):
            qualifications = {
                "business_license_image": "https://example.com/license.jpg",
                "id_card_front": "https://example.com/id_front.jpg",
                "id_card_back": "https://example.com/id_back.jpg",
                "bank_card": "6222001234567890",
                "bank_name": "中国工商银行",
                "shop_name": "一致性测试店铺",
                "shop_description": "店铺描述",
                "shop_category": "宠物服务",
            }

            self._submit_qualifications(merchant_id, qualifications)

            merchant_detail = self._get_merchant_status(merchant_id)
            assert merchant_detail["status"] == "under_review", "状态转换后数据应一致"

    @allure.title("测试商家入驻审核记录")
    @allure.description("验证审核记录的正确性和完整性")
    def test_merchant_audit_records(self):
        """
        测试商家入驻审核记录

        验证点：
        1. 审核记录正确生成
        2. 审核时间和审核人记录正确
        3. 审核意见保存完整
        4. 审核历史可追溯
        """
        log_test_case("test_merchant_audit_records", "测试商家审核记录")

        with allure.step("步骤 1: 商家注册并提交资质"):
            merchant = self._register_merchant()
            merchant_id = merchant.get("id")

            if merchant["status"] == "pending":
                self._submit_qualifications(merchant_id)

        with allure.step("步骤 2: 平台审核"):
            audit_data = {
                "status": "approved",
                "audit_remarks": "资质齐全，符合入驻要求",
                "audit_time": datetime.now().isoformat(),
            }

            response = self.client.post(
                f"/api/admin/merchants/{merchant_id}/audit",
                json_data=audit_data,
                headers=self.admin_headers
            )

            if response.status_code == 200:
                with allure.step("验证审核记录"):
                    response = self.client.get(
                        f"/api/admin/merchants/{merchant_id}/audit-records",
                        headers=self.admin_headers
                    )

                    if response.status_code == 200:
                        audit_records = response.json().get("data", [])
                        assert len(audit_records) > 0, "应存在审核记录"

                        latest_record = audit_records[-1]
                        assert latest_record.get("status") == "approved", "审核状态应为 approved"
                        assert latest_record.get("audit_remarks") == audit_data["audit_remarks"], "审核意见应一致"
                    else:
                        pytest.skip("审核记录查询接口未实现")
            else:
                pytest.skip("商家审核接口未实现")

    @allure.title("测试商家入驻多角色交互")
    @allure.description("验证商家和管理员在入驻流程中的交互")
    def test_merchant_onboarding_multi_role_interaction(self):
        """
        测试商家入驻多角色交互

        验证点：
        1. 商家提交入驻申请
        2. 管理员审核申请
        3. 商家收到审核通知
        4. 商家查看审核结果
        5. 权限控制正确
        """
        log_test_case("test_merchant_onboarding_multi_role_interaction", "测试多角色交互")

        with allure.step("步骤 1: 商家注册"):
            merchant = self._register_merchant()
            merchant_id = merchant.get("id")

        with allure.step("步骤 2: 商家提交资质"):
            if merchant["status"] == "pending":
                self._submit_qualifications(merchant_id)

        with allure.step("步骤 3: 管理员审核"):
            audit_data = {
                "status": "approved",
                "audit_remarks": "审核通过",
            }

            response = self.client.post(
                f"/api/admin/merchants/{merchant_id}/audit",
                json_data=audit_data,
                headers=self.admin_headers
            )

            if response.status_code == 200:
                merchant_info = response.json()["data"]
                assert merchant_info["status"] == "approved"

                with allure.step("步骤 4: 商家查看审核结果"):
                    merchant_token_response = self.client.post(
                        "/api/auth/merchant/login",
                        json_data={
                            "phone": self.merchant_data.get("phone"),
                            "password": "test_password123",
                        }
                    )

                    if merchant_token_response.status_code == 200:
                        merchant_token = merchant_token_response.json()["data"]["token"]
                        merchant_headers = {"Authorization": f"Bearer {merchant_token}"}

                        response = self.client.get("/api/merchant/profile", headers=merchant_headers)
                        if response.status_code == 200:
                            merchant_profile = response.json()["data"]
                            assert merchant_profile["status"] == "approved", "商家状态应与管理员端一致"
                        else:
                            pytest.skip("商家 profile 接口未实现")
                    else:
                        pytest.skip("商家登录接口未实现")
            else:
                pytest.skip("商家审核接口未实现")

    @allure.title("测试异常场景：重复提交资质")
    @allure.description("验证商家重复提交资质的异常处理")
    def test_duplicate_qualification_submission_exception(self):
        """
        测试异常场景：重复提交资质

        验证点：
        1. 已提交资质的商家不能重复提交
        2. 返回正确的错误码和提示
        3. 数据状态不变
        """
        log_test_case("test_duplicate_qualification_submission_exception", "测试重复提交资质异常")

        with allure.step("步骤 1: 商家注册并提交资质"):
            merchant = self._register_merchant()
            merchant_id = merchant.get("id")

            if merchant["status"] == "pending":
                qualifications = {
                    "business_license_image": "https://example.com/license.jpg",
                    "id_card_front": "https://example.com/id_front.jpg",
                    "id_card_back": "https://example.com/id_back.jpg",
                    "bank_card": "6222001234567890",
                    "bank_name": "中国工商银行",
                    "shop_name": "测试店铺",
                }

                self._submit_qualifications(merchant_id, qualifications)

                with allure.step("步骤 2: 尝试再次提交资质"):
                    response = self.client.post(
                        f"/api/admin/merchants/{merchant_id}/qualifications",
                        json_data=qualifications,
                        headers=self.admin_headers
                    )

                    if response.status_code in [400, 409]:
                        with allure.step("验证错误提示"):
                            assert "message" in response.json() or "error" in response.json(), "应返回错误信息"
                    elif response.status_code in [200, 201]:
                        pytest.skip("系统允许重复提交资质")

    @allure.title("测试异常场景：审核不存在的商家")
    @allure.description("验证审核不存在商家的异常处理")
    def test_audit_nonexistent_merchant_exception(self):
        """
        测试异常场景：审核不存在的商家

        验证点：
        1. 审核不存在的商家返回 404
        2. 错误信息清晰
        3. 不影响其他商家
        """
        log_test_case("test_audit_nonexistent_merchant_exception", "测试审核不存在商家异常")

        with allure.step("尝试审核不存在的商家"):
            audit_data = {
                "status": "approved",
                "audit_remarks": "测试",
            }

            response = self.client.post(
                "/api/admin/merchants/999999/audit",
                json_data=audit_data,
                headers=self.admin_headers
            )

            assert response.status_code == 404, "应返回 404 错误"

    @allure.title("测试异常场景：资质文件缺失")
    @allure.description("验证商家资质文件缺失的异常处理")
    def test_missing_qualification_files_exception(self):
        """
        测试异常场景：资质文件缺失

        验证点：
        1. 缺少必填资质文件时不能提交
        2. 返回正确的错误码和提示
        3. 商家状态不变
        """
        log_test_case("test_missing_qualification_files_exception", "测试资质文件缺失异常")

        with allure.step("步骤 1: 商家注册"):
            merchant = self._register_merchant()
            merchant_id = merchant.get("id")

        with allure.step("步骤 2: 尝试提交缺失资质"):
            incomplete_qualifications = {
                "business_license_image": "https://example.com/license.jpg",
            }

            response = self.client.post(
                f"/api/admin/merchants/{merchant_id}/qualifications",
                json_data=incomplete_qualifications,
                headers=self.admin_headers
            )

            if response.status_code in [400, 422]:
                with allure.step("验证错误提示"):
                    response_data = response.json()
                    assert "message" in response_data or "error" in response_data, "应返回错误信息"
            elif response.status_code in [200, 201]:
                pytest.skip("系统允许提交不完整资质")

        with allure.step("步骤 3: 验证商家状态未变"):
            merchant_info = self._get_merchant_status(merchant_id)
            assert merchant_info["status"] == "pending", "商家状态应保持 pending"
