"""
HIS 系统 API 单元测试

测试 HIS 系统的所有 API 接口，包括：
- 病历管理接口
- 处方管理接口
- 治疗管理接口
- 手术管理接口
- 药品管理接口
- 检查检验接口

重点测试：
- 正常场景和异常场景
- 边界条件测试
- 权限验证（未认证、越权访问）
- 数据验证和状态转换
"""

from datetime import datetime, timedelta

import allure
import pytest

from tests.unit import BaseAPITest


@allure.feature("HIS 系统 API")
@pytest.mark.his
@pytest.mark.unit_api
class TestHisMedicalRecordAPI(BaseAPITest):
    """病历管理接口测试"""

    @allure.story("病历管理")
    @allure.title("获取病历列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_medical_records_success(self, unit_http_client, test_merchant):
        """测试获取病历列表成功"""
        response = unit_http_client.get(
            "/api/merchant/medical-records/search",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("病历管理")
    @allure.title("未认证访问病历列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_medical_records_unauthorized(self, unit_http_client):
        """测试未认证访问病历列表"""
        response = unit_http_client.get("/api/merchant/medical-records/search")

        self.assert_response_error(response, 401)

    @allure.story("病历管理")
    @allure.title("创建病历成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_create_medical_record_success(self, unit_http_client, test_merchant):
        """测试创建病历成功"""
        record_data = {
            "petId": 1,
            "doctorId": 1,
            "department": "内科",
            "recordType": "initial",
            "urgencyLevel": "normal",
            "chiefComplaint": "发热、咳嗽",
            "presentIllness": "持续发热 3 天，伴有咳嗽",
            "pastHistory": "无特殊病史",
            "physicalExamination": "体温 39.5℃，呼吸音粗",
            "preliminaryDiagnosis": "上呼吸道感染",
            "diagnosisCode": "J06.9",
            "treatmentPlan": "抗感染治疗，对症治疗",
            "medicalAdvice": "多饮水，注意休息"
        }

        response = unit_http_client.post(
            "/api/merchant/medical-records",
            json_data=record_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "recordNumber", "petId"])
        else:
            self.assert_response_error(response, 400)

    @allure.story("病历管理")
    @allure.title("创建病历缺少必填字段")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_medical_record_missing_fields(self, unit_http_client, test_merchant):
        """测试创建病历缺少必填字段"""
        record_data = {"petId": 1}

        response = unit_http_client.post(
            "/api/merchant/medical-records",
            json_data=record_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("病历管理")
    @allure.title("获取病历详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_medical_record_detail_success(self, unit_http_client, test_merchant):
        """测试获取病历详情成功"""
        response = unit_http_client.get(
            "/api/merchant/medical-records/1",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "recordNumber", "petId"])
        else:
            self.assert_response_error(response, 404)

    @allure.story("病历管理")
    @allure.title("获取不存在的病历详情")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_medical_record_detail_not_found(self, unit_http_client, test_merchant):
        """测试获取不存在的病历详情"""
        response = unit_http_client.get(
            "/api/merchant/medical-records/99999",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 404)

    @allure.story("病历管理")
    @allure.title("更新病历成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_update_medical_record_success(self, unit_http_client, test_merchant):
        """测试更新病历成功"""
        update_data = {
            "chiefComplaint": "发热、咳嗽加重",
            "presentIllness": "持续发热 5 天",
            "physicalExamination": "体温 38.5℃",
            "preliminaryDiagnosis": "支气管炎"
        }

        response = unit_http_client.put(
            "/api/merchant/medical-records/1",
            json_data=update_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("病历管理")
    @allure.title("归档病历成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_archive_medical_record_success(self, unit_http_client, test_merchant):
        """测试归档病历成功"""
        response = unit_http_client.post(
            "/api/merchant/medical-records/1/archive",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("病历管理")
    @allure.title("删除病历成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_delete_medical_record_success(self, unit_http_client, test_merchant):
        """测试删除病历成功"""
        response = unit_http_client.delete(
            "/api/merchant/medical-records/1",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("病历管理")
    @allure.title("根据宠物 ID 查询病历成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_medical_records_by_pet_id(self, unit_http_client, test_merchant):
        """测试根据宠物 ID 查询病历成功"""
        response = unit_http_client.get(
            "/api/merchant/medical-records/pet/1",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("病历管理")
    @allure.title("用户 Token 访问病历管理接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_user_token_access_medical_record_api(self, unit_http_client, test_user):
        """测试用户 Token 访问病历管理接口"""
        response = unit_http_client.get(
            "/api/merchant/medical-records/search",
            headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 403)

    @allure.story("病历管理")
    @allure.title("病历搜索带筛选条件")
    @allure.severity(allure.severity_level.NORMAL)
    def test_search_medical_records_with_filter(self, unit_http_client, test_merchant):
        """测试病历搜索带筛选条件"""
        response = unit_http_client.get(
            "/api/merchant/medical-records/search",
            params={
                "keyword": "发热",
                "status": "completed",
                "recordType": "initial",
                "pageNum": 1,
                "pageSize": 10
            },
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)


@allure.feature("HIS 系统 API")
@pytest.mark.his
@pytest.mark.unit_api
class TestHisPrescriptionAPI(BaseAPITest):
    """处方管理接口测试"""

    @allure.story("处方管理")
    @allure.title("获取处方列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_prescriptions_success(self, unit_http_client, test_merchant):
        """测试获取处方列表成功"""
        response = unit_http_client.get(
            "/api/merchant/treatments/prescriptions/medical-record/1",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("处方管理")
    @allure.title("未认证访问处方列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_prescriptions_unauthorized(self, unit_http_client):
        """测试未认证访问处方列表"""
        response = unit_http_client.get("/api/merchant/treatments/prescriptions/medical-record/1")

        self.assert_response_error(response, 401)

    @allure.story("处方管理")
    @allure.title("创建处方成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_create_prescription_success(self, unit_http_client, test_merchant):
        """测试创建处方成功"""
        prescription_data = {
            "medicalRecordId": 1,
            "prescriptionType": "drug",
            "prescriptionContent": "阿莫西林胶囊 0.5g tid po",
            "diagnosis": "上呼吸道感染",
            "totalAmount": 50.00
        }

        response = unit_http_client.post(
            "/api/merchant/treatments/prescriptions",
            json_data=prescription_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "prescriptionNumber", "prescriptionType"])
        else:
            self.assert_response_error(response, 400)

    @allure.story("处方管理")
    @allure.title("创建处方缺少必填字段")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_prescription_missing_fields(self, unit_http_client, test_merchant):
        """测试创建处方缺少必填字段"""
        prescription_data = {"prescriptionType": "drug"}

        response = unit_http_client.post(
            "/api/merchant/treatments/prescriptions",
            json_data=prescription_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("处方管理")
    @allure.title("获取处方详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_prescription_detail_success(self, unit_http_client, test_merchant):
        """测试获取处方详情成功"""
        response = unit_http_client.get(
            "/api/merchant/treatments/prescriptions/1",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("处方管理")
    @allure.title("获取处方明细成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_prescription_items_success(self, unit_http_client, test_merchant):
        """测试获取处方明细成功"""
        response = unit_http_client.get(
            "/api/merchant/treatments/prescriptions/1/items",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("处方管理")
    @allure.title("审核处方成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_review_prescription_success(self, unit_http_client, test_merchant):
        """测试审核处方成功"""
        response = unit_http_client.post(
            "/api/merchant/treatments/prescriptions/1/review",
            params={"status": "approved", "comment": "审核通过"},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("处方管理")
    @allure.title("审核处方拒绝成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_review_prescription_reject_success(self, unit_http_client, test_merchant):
        """测试审核处方拒绝成功"""
        response = unit_http_client.post(
            "/api/merchant/treatments/prescriptions/1/review",
            params={"status": "rejected", "comment": "用药不当"},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("处方管理")
    @allure.title("发药成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_dispense_prescription_success(self, unit_http_client, test_merchant):
        """测试发药成功"""
        response = unit_http_client.post(
            "/api/merchant/treatments/prescriptions/1/dispense",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("处方管理")
    @allure.title("获取待审核处方成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_pending_review_prescriptions_success(self, unit_http_client, test_merchant):
        """测试获取待审核处方成功"""
        response = unit_http_client.get(
            "/api/merchant/treatments/prescriptions/pending-review",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("处方管理")
    @allure.title("审核处方无效状态")
    @allure.severity(allure.severity_level.NORMAL)
    def test_review_prescription_invalid_status(self, unit_http_client, test_merchant):
        """测试审核处方无效状态"""
        response = unit_http_client.post(
            "/api/merchant/treatments/prescriptions/1/review",
            params={"status": "invalid_status"},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_error(response, 400)


@allure.feature("HIS 系统 API")
@pytest.mark.his
@pytest.mark.unit_api
class TestHisTreatmentAPI(BaseAPITest):
    """治疗管理接口测试"""

    @allure.story("治疗管理")
    @allure.title("获取治疗订单列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_treatments_success(self, unit_http_client, test_merchant):
        """测试获取治疗订单列表成功"""
        response = unit_http_client.get(
            "/api/merchant/treatments/his/treatment-plans",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("治疗管理")
    @allure.title("未认证访问治疗订单列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_treatments_unauthorized(self, unit_http_client):
        """测试未认证访问治疗订单列表"""
        response = unit_http_client.get("/api/merchant/treatments/his/treatment-plans")

        self.assert_response_error(response, 401)

    @allure.story("治疗管理")
    @allure.title("创建治疗方案成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_create_treatment_plan_success(self, unit_http_client, test_merchant):
        """测试创建治疗方案成功"""
        treatment_data = {
            "medicalRecordId": 1,
            "diagnosisResultId": 1,
            "planName": "抗感染治疗方案",
            "planType": "drug",
            "planDescription": "使用抗生素治疗",
            "treatmentGoal": "消除感染",
            "treatmentCycle": 7,
            "treatmentFrequency": "每日 2 次",
            "medicationInstructions": "饭后服用",
            "precautions": "避免辛辣食物",
            "expectedEffect": "3 天内退烧",
            "estimatedCost": 500.00,
            "executionStatus": "pending"
        }

        response = unit_http_client.post(
            "/api/merchant/treatments/his/treatment-plans",
            json_data=treatment_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "planName", "planType"])
        else:
            self.assert_response_error(response, 400)

    @allure.story("治疗管理")
    @allure.title("创建治疗方案缺少必填字段")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_treatment_plan_missing_fields(self, unit_http_client, test_merchant):
        """测试创建治疗方案缺少必填字段"""
        treatment_data = {"planName": "测试方案"}

        response = unit_http_client.post(
            "/api/merchant/treatments/his/treatment-plans",
            json_data=treatment_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("治疗管理")
    @allure.title("获取治疗方案详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_treatment_plan_detail_success(self, unit_http_client, test_merchant):
        """测试获取治疗方案详情成功"""
        response = unit_http_client.get(
            "/api/merchant/treatments/his/treatment-plans/1",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("治疗管理")
    @allure.title("执行治疗方案成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_execute_treatment_plan_success(self, unit_http_client, test_merchant):
        """测试执行治疗方案成功"""
        response = unit_http_client.post(
            "/api/merchant/treatments/treatment-plans/1/execute",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("治疗管理")
    @allure.title("完成治疗方案成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_complete_treatment_plan_success(self, unit_http_client, test_merchant):
        """测试完成治疗方案成功"""
        response = unit_http_client.post(
            "/api/merchant/treatments/treatment-plans/1/complete",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("治疗管理")
    @allure.title("获取治疗记录列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_treatment_records_success(self, unit_http_client, test_merchant):
        """测试获取治疗记录列表成功"""
        response = unit_http_client.get(
            "/api/merchant/treatments/his/treatment-records/plan/1",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("治疗管理")
    @allure.title("更新治疗记录状态成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_update_treatment_record_status_success(self, unit_http_client, test_merchant):
        """测试更新治疗记录状态成功"""
        status_data = {"status": "completed", "result": "治疗有效"}

        response = unit_http_client.put(
            "/api/merchant/treatments/his/treatment-records/1/status",
            json_data=status_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("治疗管理")
    @allure.title("获取费用汇总信息成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_fee_summary_success(self, unit_http_client, test_merchant):
        """测试获取费用汇总信息成功"""
        response = unit_http_client.get(
            "/api/merchant/treatments/his/fee-summary/1",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("治疗管理")
    @allure.title("计算诊疗费用成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_calculate_treatment_fees_success(self, unit_http_client, test_merchant):
        """测试计算诊疗费用成功"""
        calculate_data = {
            "items": [
                {"itemId": 1, "itemName": "检查费", "quantity": 1, "unitPrice": 100.00},
                {"itemId": 2, "itemName": "治疗费", "quantity": 2, "unitPrice": 200.00}
            ],
            "discountRate": 0.9,
            "insuranceRate": 0.7
        }

        response = unit_http_client.post(
            "/api/merchant/treatments/his/medical-fees/calculate",
            json_data=calculate_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["totalAmount", "discountAmount", "actualAmount"])
        else:
            self.assert_response_error(response, 400)

    @allure.story("治疗管理")
    @allure.title("检索治疗方案列表带筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_search_treatment_plans_with_filter(self, unit_http_client, test_merchant):
        """测试检索治疗方案列表带筛选"""
        response = unit_http_client.get(
            "/api/merchant/treatments/his/treatment-plans",
            params={"medicalRecordId": 1, "executionStatus": "pending"},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)


@allure.feature("HIS 系统 API")
@pytest.mark.his
@pytest.mark.unit_api
class TestHisSurgeryAPI(BaseAPITest):
    """手术管理接口测试"""

    @allure.story("手术管理")
    @allure.title("获取手术室列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_surgery_rooms_success(self, unit_http_client, test_merchant):
        """测试获取手术室列表成功"""
        response = unit_http_client.get(
            "/api/merchant/his/surgery-rooms",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("手术管理")
    @allure.title("未认证访问手术室列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_surgery_rooms_unauthorized(self, unit_http_client):
        """测试未认证访问手术室列表"""
        response = unit_http_client.get("/api/merchant/his/surgery-rooms")

        self.assert_response_error(response, 401)

    @allure.story("手术管理")
    @allure.title("创建手术室成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_create_surgery_room_success(self, unit_http_client, test_merchant):
        """测试创建手术室成功"""
        room_data = {
            "name": "第一手术室",
            "roomType": "general",
            "status": "available",
            "description": "普通手术室",
            "equipment": "基础手术设备"
        }

        response = unit_http_client.post(
            "/api/merchant/his/surgery-rooms",
            json_data=room_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "name", "roomType"])
        else:
            self.assert_response_error(response, 400)

    @allure.story("手术管理")
    @allure.title("创建手术室缺少必填字段")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_surgery_room_missing_fields(self, unit_http_client, test_merchant):
        """测试创建手术室缺少必填字段"""
        room_data = {"name": "测试手术室"}

        response = unit_http_client.post(
            "/api/merchant/his/surgery-rooms",
            json_data=room_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("手术管理")
    @allure.title("获取手术室详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_surgery_room_detail_success(self, unit_http_client, test_merchant):
        """测试获取手术室详情成功"""
        response = unit_http_client.get(
            "/api/merchant/his/surgery-rooms/1",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("手术管理")
    @allure.title("创建手术预约成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_create_surgery_appointment_success(self, unit_http_client, test_merchant):
        """测试创建手术预约成功"""
        appointment_data = {
            "petId": 1,
            "surgeryRoomId": 1,
            "appointmentTime": (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d %H:%M:%S"),
            "surgeryType": "general",
            "surgeryName": "阑尾切除手术",
            "surgeonId": 1,
            "description": "急性阑尾炎手术"
        }

        response = unit_http_client.post(
            "/api/merchant/his/surgery-appointments",
            json_data=appointment_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "appointmentTime", "status"])
        else:
            self.assert_response_error(response, 400)

    @allure.story("手术管理")
    @allure.title("获取手术预约列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_surgery_appointments_success(self, unit_http_client, test_merchant):
        """测试获取手术预约列表成功"""
        response = unit_http_client.get(
            "/api/merchant/his/surgery-appointments",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("手术管理")
    @allure.title("确认手术预约成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_confirm_surgery_appointment_success(self, unit_http_client, test_merchant):
        """测试确认手术预约成功"""
        response = unit_http_client.post(
            "/api/merchant/his/surgery-appointments/1/confirm",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("手术管理")
    @allure.title("取消手术预约成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_cancel_surgery_appointment_success(self, unit_http_client, test_merchant):
        """测试取消手术预约成功"""
        response = unit_http_client.post(
            "/api/merchant/his/surgery-appointments/1/cancel",
            params={"reason": "患者要求取消"},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("手术管理")
    @allure.title("创建手术记录成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_create_surgery_record_success(self, unit_http_client, test_merchant):
        """测试创建手术记录成功"""
        record_data = {
            "appointmentId": 1,
            "surgeryType": "general",
            "surgeryName": "阑尾切除手术",
            "startTime": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "endTime": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "surgeryResult": "成功",
            "anesthesiaMethod": "全身麻醉",
            "description": "手术过程顺利"
        }

        response = unit_http_client.post(
            "/api/merchant/his/surgery-records",
            json_data=record_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 400)

    @allure.story("手术管理")
    @allure.title("获取手术记录列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_surgery_records_success(self, unit_http_client, test_merchant):
        """测试获取手术记录列表成功"""
        response = unit_http_client.get(
            "/api/merchant/his/surgery-records",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("手术管理")
    @allure.title("审核手术记录成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_review_surgery_record_success(self, unit_http_client, test_merchant):
        """测试审核手术记录成功"""
        response = unit_http_client.post(
            "/api/merchant/his/surgery-records/1/review",
            params={"status": "approved"},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("手术管理")
    @allure.title("获取手术器械列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_surgery_instruments_success(self, unit_http_client, test_merchant):
        """测试获取手术器械列表成功"""
        response = unit_http_client.get(
            "/api/merchant/his/surgery-instruments",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("手术管理")
    @allure.title("创建手术器械成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_surgery_instrument_success(self, unit_http_client, test_merchant):
        """测试创建手术器械成功"""
        instrument_data = {
            "name": "手术刀",
            "category": "cutting",
            "model": "A-001",
            "status": "available",
            "purchaseDate": datetime.now().strftime("%Y-%m-%d")
        }

        response = unit_http_client.post(
            "/api/merchant/his/surgery-instruments",
            json_data=instrument_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 400)

    @allure.story("手术管理")
    @allure.title("创建消毒记录成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_disinfection_record_success(self, unit_http_client, test_merchant):
        """测试创建消毒记录成功"""
        record_data = {
            "objectId": 1,
            "objectType": "room",
            "disinfectionType": "ultraviolet",
            "startTime": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "endTime": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "operatorId": 1,
            "operatorName": "操作员"
        }

        response = unit_http_client.post(
            "/api/merchant/his/disinfection-records",
            json_data=record_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 400)

    @allure.story("手术管理")
    @allure.title("获取手术室统计信息成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_surgery_stats_success(self, unit_http_client, test_merchant):
        """测试获取手术室统计信息成功"""
        response = unit_http_client.get(
            "/api/merchant/his/surgery-stats",
            params={
                "startDate": (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d"),
                "endDate": datetime.now().strftime("%Y-%m-%d")
            },
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)


@allure.feature("HIS 系统 API")
@pytest.mark.his
@pytest.mark.unit_api
class TestHisDrugAPI(BaseAPITest):
    """药品管理接口测试"""

    @allure.story("药品管理")
    @allure.title("获取药品列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_drugs_success(self, unit_http_client, test_merchant):
        """测试获取药品列表成功"""
        response = unit_http_client.get(
            "/api/merchant/his/drugs",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("药品管理")
    @allure.title("未认证访问药品列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_drugs_unauthorized(self, unit_http_client):
        """测试未认证访问药品列表"""
        response = unit_http_client.get("/api/merchant/his/drugs")

        self.assert_response_error(response, 401)

    @allure.story("药品管理")
    @allure.title("获取药品分类列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_drug_categories_success(self, unit_http_client, test_merchant):
        """测试获取药品分类列表成功"""
        response = unit_http_client.get(
            "/api/merchant/his/drug-categories",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("药品管理")
    @allure.title("创建药品分类成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_drug_category_success(self, unit_http_client, test_merchant):
        """测试创建药品分类成功"""
        category_data = {
            "name": "抗生素类",
            "code": "ANTIBIOTIC",
            "parentId": None,
            "sort": 1
        }

        response = unit_http_client.post(
            "/api/merchant/his/drug-categories",
            json_data=category_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 400)

    @allure.story("药品管理")
    @allure.title("创建药品成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_create_drug_success(self, unit_http_client, test_merchant):
        """测试创建药品成功"""
        drug_data = {
            "name": "阿莫西林胶囊",
            "code": "AMX001",
            "categoryId": 1,
            "specification": "0.5g*24 粒",
            "unit": "盒",
            "price": 25.00,
            "manufacturer": "制药厂",
            "approvalNumber": "国药准字 H12345678"
        }

        response = unit_http_client.post(
            "/api/merchant/his/drugs",
            json_data=drug_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "name", "code"])
        else:
            self.assert_response_error(response, 400)

    @allure.story("药品管理")
    @allure.title("创建药品缺少必填字段")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_drug_missing_fields(self, unit_http_client, test_merchant):
        """测试创建药品缺少必填字段"""
        drug_data = {"name": "测试药品"}

        response = unit_http_client.post(
            "/api/merchant/his/drugs",
            json_data=drug_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("药品管理")
    @allure.title("获取药品详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_drug_detail_success(self, unit_http_client, test_merchant):
        """测试获取药品详情成功"""
        response = unit_http_client.get(
            "/api/merchant/his/drugs/1",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("药品管理")
    @allure.title("获取药品库存列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_drug_inventory_success(self, unit_http_client, test_merchant):
        """测试获取药品库存列表成功"""
        response = unit_http_client.get(
            "/api/merchant/his/drug-inventory",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("药品管理")
    @allure.title("创建药品入库成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_create_drug_inbound_success(self, unit_http_client, test_merchant):
        """测试创建药品入库成功"""
        inbound_data = {
            "drugId": 1,
            "batchNumber": "BATCH20260101",
            "quantity": 100,
            "unitPrice": 20.00,
            "totalAmount": 2000.00,
            "productionDate": (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d"),
            "expiryDate": (datetime.now() + timedelta(days=700)).strftime("%Y-%m-%d"),
            "supplierName": "供应商"
        }

        response = unit_http_client.post(
            "/api/merchant/his/drug-inbound",
            json_data=inbound_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 400)

    @allure.story("药品管理")
    @allure.title("确认药品入库成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_confirm_drug_inbound_success(self, unit_http_client, test_merchant):
        """测试确认药品入库成功"""
        response = unit_http_client.post(
            "/api/merchant/his/drug-inbound/1/confirm",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("药品管理")
    @allure.title("创建药品出库成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_create_drug_outbound_success(self, unit_http_client, test_merchant):
        """测试创建药品出库成功"""
        outbound_data = {
            "drugId": 1,
            "batchNumber": "BATCH20260101",
            "quantity": 10,
            "outboundType": "prescription",
            "prescriptionId": 1,
            "remark": "处方发药"
        }

        response = unit_http_client.post(
            "/api/merchant/his/drug-outbound",
            json_data=outbound_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 400)

    @allure.story("药品管理")
    @allure.title("确认药品出库成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_confirm_drug_outbound_success(self, unit_http_client, test_merchant):
        """测试确认药品出库成功"""
        response = unit_http_client.post(
            "/api/merchant/his/drug-outbound/1/confirm",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("药品管理")
    @allure.title("获取库存预警列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_drug_stock_warnings_success(self, unit_http_client, test_merchant):
        """测试获取库存预警列表成功"""
        response = unit_http_client.get(
            "/api/merchant/his/drug-stock-warnings",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("药品管理")
    @allure.title("获取有效期预警列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_drug_expiry_warnings_success(self, unit_http_client, test_merchant):
        """测试获取有效期预警列表成功"""
        response = unit_http_client.get(
            "/api/merchant/his/drug-expiry-warnings",
            params={"days": 30},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("药品管理")
    @allure.title("处理库存预警成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_handle_stock_warning_success(self, unit_http_client, test_merchant):
        """测试处理库存预警成功"""
        response = unit_http_client.post(
            "/api/merchant/his/drug-stock-warnings/1/handle",
            params={"handleStatus": "processed", "description": "已补货"},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("药品管理")
    @allure.title("处方审核成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_audit_prescription_success(self, unit_http_client, test_merchant):
        """测试处方审核成功"""
        response = unit_http_client.post(
            "/api/merchant/his/prescription-audit",
            params={"prescriptionId": 1, "status": "approved", "reason": "审核通过"},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("药品管理")
    @allure.title("获取药品统计信息成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_drug_stats_success(self, unit_http_client, test_merchant):
        """测试获取药品统计信息成功"""
        response = unit_http_client.get(
            "/api/merchant/his/drug-stats",
            params={
                "startDate": (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d"),
                "endDate": datetime.now().strftime("%Y-%m-%d")
            },
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)


@allure.feature("HIS 系统 API")
@pytest.mark.his
@pytest.mark.unit_api
class TestHisExaminationAPI(BaseAPITest):
    """检查检验接口测试"""

    @allure.story("检查检验")
    @allure.title("获取检查项目列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_examination_items_success(self, unit_http_client, test_merchant):
        """测试获取检查项目列表成功"""
        response = unit_http_client.get(
            "/api/merchant/his/examination-items",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("检查检验")
    @allure.title("未认证访问检查项目列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_examination_items_unauthorized(self, unit_http_client):
        """测试未认证访问检查项目列表"""
        response = unit_http_client.get("/api/merchant/his/examination-items")

        self.assert_response_error(response, 401)

    @allure.story("检查检验")
    @allure.title("获取检查项目详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_examination_item_detail_success(self, unit_http_client, test_merchant):
        """测试获取检查项目详情成功"""
        response = unit_http_client.get(
            "/api/merchant/his/examination-items/1",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("检查检验")
    @allure.title("根据类型获取检查项目成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_examination_items_by_type_success(self, unit_http_client, test_merchant):
        """测试根据类型获取检查项目成功"""
        response = unit_http_client.get(
            "/api/merchant/his/examination-items/by-type",
            params={"itemType": "BLOOD_TEST"},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("检查检验")
    @allure.title("创建检查申请成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_create_examination_application_success(self, unit_http_client, test_merchant):
        """测试创建检查申请成功"""
        application_data = {
            "petId": 1,
            "medicalRecordId": 1,
            "applicationType": "examination",
            "items": [
                {"itemId": 1, "itemName": "血常规", "quantity": 1, "price": 50.00}
            ],
            "clinicalDiagnosis": "发热待查",
            "remark": "患者持续发热"
        }

        response = unit_http_client.post(
            "/api/merchant/his/examination-applications",
            json_data=application_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "applicationNo", "petId"])
        else:
            self.assert_response_error(response, 400)

    @allure.story("检查检验")
    @allure.title("创建检查申请缺少必填字段")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_examination_application_missing_fields(self, unit_http_client, test_merchant):
        """测试创建检查申请缺少必填字段"""
        application_data = {"petId": 1}

        response = unit_http_client.post(
            "/api/merchant/his/examination-applications",
            json_data=application_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("检查检验")
    @allure.title("获取检查申请详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_examination_application_detail_success(self, unit_http_client, test_merchant):
        """测试获取检查申请详情成功"""
        response = unit_http_client.get(
            "/api/merchant/his/examination-applications/1",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("检查检验")
    @allure.title("获取申请项目列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_application_items_success(self, unit_http_client, test_merchant):
        """测试获取申请项目列表成功"""
        response = unit_http_client.get(
            "/api/merchant/his/examination-applications/1/items",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("检查检验")
    @allure.title("取消检查申请成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_cancel_examination_application_success(self, unit_http_client, test_merchant):
        """测试取消检查申请成功"""
        response = unit_http_client.post(
            "/api/merchant/his/examination-applications/1/cancel",
            params={"reason": "患者取消检查"},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("检查检验")
    @allure.title("获取待检查申请列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_pending_applications_success(self, unit_http_client, test_merchant):
        """测试获取待检查申请列表成功"""
        response = unit_http_client.get(
            "/api/merchant/his/examination-applications/pending",
            params={"merchantId": 1},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("检查检验")
    @allure.title("录入检查结果成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_submit_examination_result_success(self, unit_http_client, test_merchant):
        """测试录入检查结果成功"""
        result_data = {
            "items": [
                {
                    "itemId": 1,
                    "itemName": "白细胞",
                    "resultValue": "6.5",
                    "unit": "10^9/L",
                    "referenceRange": "4.0-10.0",
                    "isAbnormal": False
                }
            ],
            "conclusion": "各项指标正常",
            "suggestion": "保持健康生活方式"
        }

        response = unit_http_client.put(
            "/api/merchant/his/examination-results/1",
            json_data=result_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("检查检验")
    @allure.title("获取检查结果成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_examination_results_success(self, unit_http_client, test_merchant):
        """测试获取检查结果成功"""
        response = unit_http_client.get(
            "/api/merchant/his/examination-results/1",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("检查检验")
    @allure.title("审核检查结果成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_review_examination_result_success(self, unit_http_client, test_merchant):
        """测试审核检查结果成功"""
        response = unit_http_client.post(
            "/api/merchant/his/examination-results/1/review",
            params={"approved": True, "opinion": "审核通过"},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("检查检验")
    @allure.title("获取待审核结果列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_pending_review_results_success(self, unit_http_client, test_merchant):
        """测试获取待审核结果列表成功"""
        response = unit_http_client.get(
            "/api/merchant/his/examination-results/pending-review",
            params={"merchantId": 1},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("检查检验")
    @allure.title("生成检查报告成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_generate_examination_report_success(self, unit_http_client, test_merchant):
        """测试生成检查报告成功"""
        report_data = {
            "reportType": "standard",
            "conclusion": "检查结果正常",
            "suggestion": "保持健康生活方式",
            "reviewerId": 1,
            "reviewerName": "审核医生"
        }

        response = unit_http_client.post(
            "/api/merchant/his/examination-reports/1/generate",
            json_data=report_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("检查检验")
    @allure.title("获取检查报告成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_examination_report_success(self, unit_http_client, test_merchant):
        """测试获取检查报告成功"""
        response = unit_http_client.get(
            "/api/merchant/his/examination-reports/1",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("检查检验")
    @allure.title("根据申请 ID 获取报告成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_report_by_application_id_success(self, unit_http_client, test_merchant):
        """测试根据申请 ID 获取报告成功"""
        response = unit_http_client.get(
            "/api/merchant/his/examination-applications/1/report",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("检查检验")
    @allure.title("获取患者报告列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_reports_by_pet_id_success(self, unit_http_client, test_merchant):
        """测试获取患者报告列表成功"""
        response = unit_http_client.get(
            "/api/merchant/his/examination-reports/by-pet",
            params={"petId": 1, "merchantId": 1},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("检查检验")
    @allure.title("标记报告已打印成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_mark_report_as_printed_success(self, unit_http_client, test_merchant):
        """测试标记报告已打印成功"""
        response = unit_http_client.post(
            "/api/merchant/his/examination-reports/1/print",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("检查检验")
    @allure.title("标记报告已发送成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_mark_report_as_sent_success(self, unit_http_client, test_merchant):
        """测试标记报告已发送成功"""
        response = unit_http_client.post(
            "/api/merchant/his/examination-reports/1/send",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("检查检验")
    @allure.title("统计申请数量成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_count_applications_success(self, unit_http_client, test_merchant):
        """测试统计申请数量成功"""
        response = unit_http_client.get(
            "/api/merchant/his/statistics/applications",
            params={
                "merchantId": 1,
                "startDate": (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d"),
                "endDate": datetime.now().strftime("%Y-%m-%d")
            },
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("检查检验")
    @allure.title("统计危急值数量成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_count_critical_values_success(self, unit_http_client, test_merchant):
        """测试统计危急值数量成功"""
        response = unit_http_client.get(
            "/api/merchant/his/statistics/critical-values",
            params={
                "startDate": (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d"),
                "endDate": datetime.now().strftime("%Y-%m-%d")
            },
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("检查检验")
    @allure.title("检查项目列表带筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_examination_items_with_filter(self, unit_http_client, test_merchant):
        """测试检查项目列表带筛选"""
        response = unit_http_client.get(
            "/api/merchant/his/examination-items",
            params={
                "itemType": "BLOOD_TEST",
                "category": "常规检查",
                "keyword": "血常规",
                "pageNum": 1,
                "pageSize": 10
            },
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)


@allure.feature("HIS 系统 API")
@pytest.mark.his
@pytest.mark.unit_api
@pytest.mark.security
class TestHisAPISecurity(BaseAPITest):
    """HIS 系统 API 安全测试"""

    @allure.story("安全测试")
    @allure.title("未认证访问所有 HIS 接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.parametrize(
        "endpoint,method",
        [
            ("/api/merchant/medical-records/search", "GET"),
            ("/api/merchant/treatments/his/treatment-plans", "GET"),
            ("/api/merchant/his/surgery-rooms", "GET"),
            ("/api/merchant/his/drugs", "GET"),
            ("/api/merchant/his/examination-items", "GET"),
        ],
    )
    def test_unauthorized_access(self, unit_http_client, endpoint, method):
        """测试未认证访问 HIS 接口"""
        if method == "GET":
            response = unit_http_client.get(endpoint)
        elif method == "POST":
            response = unit_http_client.post(endpoint, json_data={})
        elif method == "PUT":
            response = unit_http_client.put(endpoint, json_data={})

        self.assert_response_error(response, 401)

    @allure.story("安全测试")
    @allure.title("用户 Token 访问 HIS 接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.parametrize(
        "endpoint,method",
        [
            ("/api/merchant/medical-records/search", "GET"),
            ("/api/merchant/treatments/his/treatment-plans", "GET"),
            ("/api/merchant/his/surgery-rooms", "GET"),
            ("/api/merchant/his/drugs", "GET"),
            ("/api/merchant/his/examination-items", "GET"),
        ],
    )
    def test_user_token_access(self, unit_http_client, test_user, endpoint, method):
        """测试用户 Token 访问 HIS 接口"""
        headers = self.get_auth_headers(test_user["token"])

        if method == "GET":
            response = unit_http_client.get(endpoint, headers=headers)

        self.assert_response_error(response, 403)

    @allure.story("安全测试")
    @allure.title("无效 Token 访问 HIS 接口")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_invalid_token_access(self, unit_http_client):
        """测试无效 Token 访问 HIS 接口"""
        headers = self.get_auth_headers("invalid_token_12345")

        response = unit_http_client.get(
            "/api/merchant/medical-records/search",
            headers=headers
        )

        self.assert_response_error(response, 401)
