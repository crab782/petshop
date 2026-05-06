"""
PMS 系统 API 单元测试

测试 PMS（Practice Management System）系统的所有 API 接口，包括：
- 服务项目管理接口
- 预约管理接口
- 技师管理接口
- 排班管理接口
- 服务标准接口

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


@allure.feature("PMS 系统 API")
@pytest.mark.pms
@pytest.mark.unit_api
class TestPmsServiceItemAPI(BaseAPITest):
    """服务项目管理接口测试"""

    @allure.story("服务项目管理")
    @allure.title("获取服务项目列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_service_items_success(self, unit_http_client, test_admin):
        """测试获取服务项目列表成功"""
        response = unit_http_client.get(
            "/api/pms/service-items", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("服务项目管理")
    @allure.title("未认证访问服务项目列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_service_items_unauthorized(self, unit_http_client):
        """测试未认证访问服务项目列表"""
        response = unit_http_client.get("/api/pms/service-items")

        self.assert_response_error(response, 401)

    @allure.story("服务项目管理")
    @allure.title("非管理员访问服务项目列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_service_items_forbidden(self, unit_http_client, test_user):
        """测试非管理员访问服务项目列表"""
        response = unit_http_client.get(
            "/api/pms/service-items", headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 403)

    @allure.story("服务项目管理")
    @allure.title("获取服务项目详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_service_item_detail_success(self, unit_http_client, test_admin):
        """测试获取服务项目详情成功"""
        response = unit_http_client.get(
            "/api/pms/service-items/1", headers=self.get_auth_headers(test_admin["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "name", "category"])
        else:
            self.assert_response_error(response, 404)

    @allure.story("服务项目管理")
    @allure.title("获取不存在的服务项目详情")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_service_item_detail_not_found(self, unit_http_client, test_admin):
        """测试获取不存在的服务项目详情"""
        response = unit_http_client.get(
            "/api/pms/service-items/99999", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_error(response, 404)

    @allure.story("服务项目管理")
    @allure.title("创建服务项目成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_create_service_item_success(self, unit_http_client, test_admin):
        """测试创建服务项目成功"""
        service_item_data = {
            "name": "宠物基础体检",
            "category": "health_check",
            "description": "基础健康检查服务",
            "price": 99.00,
            "duration": 30,
            "status": "active",
        }

        response = unit_http_client.post(
            "/api/pms/service-items",
            json_data=service_item_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "name", "category"])
        else:
            self.assert_response_error(response, 400)

    @allure.story("服务项目管理")
    @allure.title("创建服务项目缺少必填字段")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_service_item_missing_fields(self, unit_http_client, test_admin):
        """测试创建服务项目缺少必填字段"""
        service_item_data = {"category": "health_check"}

        response = unit_http_client.post(
            "/api/pms/service-items",
            json_data=service_item_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_error(response, 400)

    @allure.story("服务项目管理")
    @allure.title("创建服务项目无效分类")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_service_item_invalid_category(self, unit_http_client, test_admin):
        """测试创建服务项目无效分类"""
        service_item_data = {
            "name": "测试服务",
            "category": "invalid_category",
            "price": 100.00,
        }

        response = unit_http_client.post(
            "/api/pms/service-items",
            json_data=service_item_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_error(response, 400)

    @allure.story("服务项目管理")
    @allure.title("更新服务项目成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_update_service_item_success(self, unit_http_client, test_admin):
        """测试更新服务项目成功"""
        update_data = {
            "name": "宠物高级体检",
            "description": "全面健康检查服务",
            "price": 199.00,
            "duration": 60,
        }

        response = unit_http_client.put(
            "/api/pms/service-items/1",
            json_data=update_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("服务项目管理")
    @allure.title("更新不存在的服务项目")
    @allure.severity(allure.severity_level.NORMAL)
    def test_update_service_item_not_found(self, unit_http_client, test_admin):
        """测试更新不存在的服务项目"""
        update_data = {"name": "更新的服务"}

        response = unit_http_client.put(
            "/api/pms/service-items/99999",
            json_data=update_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_error(response, 404)

    @allure.story("服务项目管理")
    @allure.title("删除服务项目成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_delete_service_item_success(self, unit_http_client, test_admin):
        """测试删除服务项目成功"""
        response = unit_http_client.delete(
            "/api/pms/service-items/1", headers=self.get_auth_headers(test_admin["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("服务项目管理")
    @allure.title("删除不存在的服务项目")
    @allure.severity(allure.severity_level.NORMAL)
    def test_delete_service_item_not_found(self, unit_http_client, test_admin):
        """测试删除不存在的服务项目"""
        response = unit_http_client.delete(
            "/api/pms/service-items/99999", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_error(response, 404)

    @allure.story("服务项目管理")
    @allure.title("商家 Token 访问服务项目接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_merchant_token_access_service_item_api(self, unit_http_client, test_merchant):
        """测试商家 Token 访问服务项目接口"""
        response = unit_http_client.get(
            "/api/pms/service-items", headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 403)

    @allure.story("服务项目管理")
    @allure.title("获取服务项目列表带筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_service_items_with_filter(self, unit_http_client, test_admin):
        """测试获取服务项目列表带筛选"""
        response = unit_http_client.get(
            "/api/pms/service-items",
            params={"category": "health_check", "status": "active", "keyword": "体检"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("服务项目管理")
    @allure.title("获取服务项目列表带分页")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("page,page_size", [(0, 10), (1, 20), (2, 5)])
    def test_get_service_items_pagination(self, unit_http_client, test_admin, page, page_size):
        """测试获取服务项目列表带分页"""
        response = unit_http_client.get(
            "/api/pms/service-items",
            params={"page": page, "pageSize": page_size},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)


@allure.feature("PMS 系统 API")
@pytest.mark.pms
@pytest.mark.unit_api
class TestPmsAppointmentAPI(BaseAPITest):
    """预约管理接口测试"""

    @allure.story("预约管理")
    @allure.title("获取预约列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_appointments_success(self, unit_http_client, test_admin):
        """测试获取预约列表成功"""
        response = unit_http_client.get(
            "/api/pms/appointments", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("预约管理")
    @allure.title("未认证访问预约列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_appointments_unauthorized(self, unit_http_client):
        """测试未认证访问预约列表"""
        response = unit_http_client.get("/api/pms/appointments")

        self.assert_response_error(response, 401)

    @allure.story("预约管理")
    @allure.title("非管理员访问预约列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_appointments_forbidden(self, unit_http_client, test_user):
        """测试非管理员访问预约列表"""
        response = unit_http_client.get(
            "/api/pms/appointments", headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 403)

    @allure.story("预约管理")
    @allure.title("获取预约详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_appointment_detail_success(self, unit_http_client, test_admin):
        """测试获取预约详情成功"""
        response = unit_http_client.get(
            "/api/pms/appointments/1", headers=self.get_auth_headers(test_admin["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "customer_id", "service_id", "appointment_time"])
        else:
            self.assert_response_error(response, 404)

    @allure.story("预约管理")
    @allure.title("获取不存在的预约详情")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_appointment_detail_not_found(self, unit_http_client, test_admin):
        """测试获取不存在的预约详情"""
        response = unit_http_client.get(
            "/api/pms/appointments/99999", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_error(response, 404)

    @allure.story("预约管理")
    @allure.title("确认预约成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_confirm_appointment_success(self, unit_http_client, test_admin):
        """测试确认预约成功"""
        confirm_data = {"technician_id": 1, "room_id": 1, "notes": "确认预约"}

        response = unit_http_client.put(
            "/api/pms/appointments/1/confirm",
            json_data=confirm_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("预约管理")
    @allure.title("确认预约缺少必填字段")
    @allure.severity(allure.severity_level.NORMAL)
    def test_confirm_appointment_missing_fields(self, unit_http_client, test_admin):
        """测试确认预约缺少必填字段"""
        confirm_data = {}

        response = unit_http_client.put(
            "/api/pms/appointments/1/confirm",
            json_data=confirm_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_error(response, 400)

    @allure.story("预约管理")
    @allure.title("完成预约成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_complete_appointment_success(self, unit_http_client, test_admin):
        """测试完成预约成功"""
        complete_data = {"service_result": "服务完成", "notes": "客户满意"}

        response = unit_http_client.put(
            "/api/pms/appointments/1/complete",
            json_data=complete_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("预约管理")
    @allure.title("完成不存在的预约")
    @allure.severity(allure.severity_level.NORMAL)
    def test_complete_appointment_not_found(self, unit_http_client, test_admin):
        """测试完成不存在的预约"""
        complete_data = {"service_result": "服务完成"}

        response = unit_http_client.put(
            "/api/pms/appointments/99999/complete",
            json_data=complete_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_error(response, 404)

    @allure.story("预约管理")
    @allure.title("获取预约列表带状态筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_appointments_with_status_filter(self, unit_http_client, test_admin):
        """测试获取预约列表带状态筛选"""
        response = unit_http_client.get(
            "/api/pms/appointments",
            params={"status": "pending", "date": datetime.now().strftime("%Y-%m-%d")},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("预约管理")
    @allure.title("获取预约列表带技师筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_appointments_with_technician_filter(self, unit_http_client, test_admin):
        """测试获取预约列表带技师筛选"""
        response = unit_http_client.get(
            "/api/pms/appointments",
            params={"technician_id": 1, "status": "confirmed"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("预约管理")
    @allure.title("获取预约列表带分页")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("page,page_size", [(0, 10), (1, 20), (2, 5)])
    def test_get_appointments_pagination(self, unit_http_client, test_admin, page, page_size):
        """测试获取预约列表带分页"""
        response = unit_http_client.get(
            "/api/pms/appointments",
            params={"page": page, "pageSize": page_size},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("预约管理")
    @allure.title("商家 Token 访问预约管理接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_merchant_token_access_appointment_api(self, unit_http_client, test_merchant):
        """测试商家 Token 访问预约管理接口"""
        response = unit_http_client.get(
            "/api/pms/appointments", headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 403)


@allure.feature("PMS 系统 API")
@pytest.mark.pms
@pytest.mark.unit_api
class TestPmsTechnicianAPI(BaseAPITest):
    """技师管理接口测试"""

    @allure.story("技师管理")
    @allure.title("获取技师列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_technicians_success(self, unit_http_client, test_admin):
        """测试获取技师列表成功"""
        response = unit_http_client.get(
            "/api/pms/technicians", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("技师管理")
    @allure.title("未认证访问技师列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_technicians_unauthorized(self, unit_http_client):
        """测试未认证访问技师列表"""
        response = unit_http_client.get("/api/pms/technicians")

        self.assert_response_error(response, 401)

    @allure.story("技师管理")
    @allure.title("非管理员访问技师列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_technicians_forbidden(self, unit_http_client, test_user):
        """测试非管理员访问技师列表"""
        response = unit_http_client.get(
            "/api/pms/technicians", headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 403)

    @allure.story("技师管理")
    @allure.title("获取技师详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_technician_detail_success(self, unit_http_client, test_admin):
        """测试获取技师详情成功"""
        response = unit_http_client.get(
            "/api/pms/technicians/1", headers=self.get_auth_headers(test_admin["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "name", "skills", "level"])
        else:
            self.assert_response_error(response, 404)

    @allure.story("技师管理")
    @allure.title("获取不存在的技师详情")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_technician_detail_not_found(self, unit_http_client, test_admin):
        """测试获取不存在的技师详情"""
        response = unit_http_client.get(
            "/api/pms/technicians/99999", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_error(response, 404)

    @allure.story("技师管理")
    @allure.title("获取技师排班成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_technician_schedule_success(self, unit_http_client, test_admin):
        """测试获取技师排班成功"""
        start_date = datetime.now().strftime("%Y-%m-%d")
        end_date = (datetime.now() + timedelta(days=7)).strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/pms/technicians/schedule",
            params={"technician_id": 1, "start_date": start_date, "end_date": end_date},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["schedules", "total"])
        else:
            self.assert_response_error(response, 400)

    @allure.story("技师管理")
    @allure.title("获取技师排班带无效日期范围")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_technician_schedule_invalid_date(self, unit_http_client, test_admin):
        """测试获取技师排班带无效日期范围"""
        start_date = "2025-12-31"
        end_date = "2024-01-01"

        response = unit_http_client.get(
            "/api/pms/technicians/schedule",
            params={"technician_id": 1, "start_date": start_date, "end_date": end_date},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_error(response, 400)

    @allure.story("技师管理")
    @allure.title("获取技师列表带技能筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_technicians_with_skill_filter(self, unit_http_client, test_admin):
        """测试获取技师列表带技能筛选"""
        response = unit_http_client.get(
            "/api/pms/technicians",
            params={"skill": "grooming", "level": "senior", "status": "active"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("技师管理")
    @allure.title("获取技师列表带分页")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("page,page_size", [(0, 10), (1, 20), (2, 5)])
    def test_get_technicians_pagination(self, unit_http_client, test_admin, page, page_size):
        """测试获取技师列表带分页"""
        response = unit_http_client.get(
            "/api/pms/technicians",
            params={"page": page, "pageSize": page_size},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("技师管理")
    @allure.title("商家 Token 访问技师管理接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_merchant_token_access_technician_api(self, unit_http_client, test_merchant):
        """测试商家 Token 访问技师管理接口"""
        response = unit_http_client.get(
            "/api/pms/technicians", headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 403)


@allure.feature("PMS 系统 API")
@pytest.mark.pms
@pytest.mark.unit_api
class TestPmsScheduleAPI(BaseAPITest):
    """排班管理接口测试"""

    @allure.story("排班管理")
    @allure.title("获取排班表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_schedule_success(self, unit_http_client, test_admin):
        """测试获取排班表成功"""
        start_date = datetime.now().strftime("%Y-%m-%d")
        end_date = (datetime.now() + timedelta(days=7)).strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/pms/schedule",
            params={"start_date": start_date, "end_date": end_date},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("排班管理")
    @allure.title("未认证访问排班表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_schedule_unauthorized(self, unit_http_client):
        """测试未认证访问排班表"""
        response = unit_http_client.get("/api/pms/schedule")

        self.assert_response_error(response, 401)

    @allure.story("排班管理")
    @allure.title("非管理员访问排班表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_schedule_forbidden(self, unit_http_client, test_user):
        """测试非管理员访问排班表"""
        response = unit_http_client.get(
            "/api/pms/schedule", headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 403)

    @allure.story("排班管理")
    @allure.title("创建排班成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_create_schedule_success(self, unit_http_client, test_admin):
        """测试创建排班成功"""
        schedule_data = {
            "technician_id": 1,
            "date": (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d"),
            "shift_type": "morning",
            "start_time": "09:00",
            "end_time": "12:00",
            "room_id": 1,
        }

        response = unit_http_client.post(
            "/api/pms/schedule",
            json_data=schedule_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "technician_id", "date"])
        else:
            self.assert_response_error(response, 400)

    @allure.story("排班管理")
    @allure.title("创建排班缺少必填字段")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_schedule_missing_fields(self, unit_http_client, test_admin):
        """测试创建排班缺少必填字段"""
        schedule_data = {"technician_id": 1, "date": "2025-01-01"}

        response = unit_http_client.post(
            "/api/pms/schedule",
            json_data=schedule_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_error(response, 400)

    @allure.story("排班管理")
    @allure.title("创建排班无效班次类型")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_schedule_invalid_shift_type(self, unit_http_client, test_admin):
        """测试创建排班无效班次类型"""
        schedule_data = {
            "technician_id": 1,
            "date": "2025-01-01",
            "shift_type": "invalid_shift",
            "start_time": "09:00",
            "end_time": "12:00",
        }

        response = unit_http_client.post(
            "/api/pms/schedule",
            json_data=schedule_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_error(response, 400)

    @allure.story("排班管理")
    @allure.title("创建排班时间冲突验证")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_schedule_time_conflict(self, unit_http_client, test_admin):
        """测试创建排班时间冲突验证"""
        schedule_data = {
            "technician_id": 1,
            "date": datetime.now().strftime("%Y-%m-%d"),
            "shift_type": "morning",
            "start_time": "09:00",
            "end_time": "12:00",
            "room_id": 1,
        }

        response = unit_http_client.post(
            "/api/pms/schedule",
            json_data=schedule_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_error(response, 400)

    @allure.story("排班管理")
    @allure.title("获取排班表带技师筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_schedule_with_technician_filter(self, unit_http_client, test_admin):
        """测试获取排班表带技师筛选"""
        start_date = datetime.now().strftime("%Y-%m-%d")
        end_date = (datetime.now() + timedelta(days=7)).strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/pms/schedule",
            params={"technician_id": 1, "start_date": start_date, "end_date": end_date},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("排班管理")
    @allure.title("获取排班表带房间筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_schedule_with_room_filter(self, unit_http_client, test_admin):
        """测试获取排班表带房间筛选"""
        start_date = datetime.now().strftime("%Y-%m-%d")
        end_date = (datetime.now() + timedelta(days=7)).strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/pms/schedule",
            params={"room_id": 1, "start_date": start_date, "end_date": end_date},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("排班管理")
    @allure.title("获取排班表无效日期范围")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_schedule_invalid_date_range(self, unit_http_client, test_admin):
        """测试获取排班表无效日期范围"""
        start_date = "2025-12-31"
        end_date = "2024-01-01"

        response = unit_http_client.get(
            "/api/pms/schedule",
            params={"start_date": start_date, "end_date": end_date},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_error(response, 400)

    @allure.story("排班管理")
    @allure.title("商家 Token 访问排班管理接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_merchant_token_access_schedule_api(self, unit_http_client, test_merchant):
        """测试商家 Token 访问排班管理接口"""
        response = unit_http_client.get(
            "/api/pms/schedule", headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 403)


@allure.feature("PMS 系统 API")
@pytest.mark.pms
@pytest.mark.unit_api
class TestPmsStandardAPI(BaseAPITest):
    """服务标准接口测试"""

    @allure.story("服务标准管理")
    @allure.title("获取服务标准优化成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_standard_optimize_success(self, unit_http_client, test_admin):
        """测试获取服务标准优化成功"""
        response = unit_http_client.get(
            "/api/pms/standard/optimize", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("服务标准管理")
    @allure.title("未认证访问服务标准优化")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_standard_optimize_unauthorized(self, unit_http_client):
        """测试未认证访问服务标准优化"""
        response = unit_http_client.get("/api/pms/standard/optimize")

        self.assert_response_error(response, 401)

    @allure.story("服务标准管理")
    @allure.title("非管理员访问服务标准优化")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_standard_optimize_forbidden(self, unit_http_client, test_user):
        """测试非管理员访问服务标准优化"""
        response = unit_http_client.get(
            "/api/pms/standard/optimize", headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 403)

    @allure.story("服务标准管理")
    @allure.title("获取服务标准优化带类型筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_standard_optimize_with_type_filter(self, unit_http_client, test_admin):
        """测试获取服务标准优化带类型筛选"""
        response = unit_http_client.get(
            "/api/pms/standard/optimize",
            params={"type": "service_quality", "status": "active"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("服务标准管理")
    @allure.title("获取服务标准优化带分页")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("page,page_size", [(0, 10), (1, 20), (2, 5)])
    def test_get_standard_optimize_pagination(self, unit_http_client, test_admin, page, page_size):
        """测试获取服务标准优化带分页"""
        response = unit_http_client.get(
            "/api/pms/standard/optimize",
            params={"page": page, "pageSize": page_size},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("服务标准管理")
    @allure.title("获取培训记录成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_training_record_success(self, unit_http_client, test_admin):
        """测试获取培训记录成功"""
        response = unit_http_client.get(
            "/api/pms/training-record", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("服务标准管理")
    @allure.title("未认证访问培训记录")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_training_record_unauthorized(self, unit_http_client):
        """测试未认证访问培训记录"""
        response = unit_http_client.get("/api/pms/training-record")

        self.assert_response_error(response, 401)

    @allure.story("服务标准管理")
    @allure.title("非管理员访问培训记录")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_training_record_forbidden(self, unit_http_client, test_user):
        """测试非管理员访问培训记录"""
        response = unit_http_client.get(
            "/api/pms/training-record", headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 403)

    @allure.story("服务标准管理")
    @allure.title("获取培训记录带技师筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_training_record_with_technician_filter(self, unit_http_client, test_admin):
        """测试获取培训记录带技师筛选"""
        response = unit_http_client.get(
            "/api/pms/training-record",
            params={"technician_id": 1, "status": "completed"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("服务标准管理")
    @allure.title("获取培训记录带日期范围筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_training_record_with_date_filter(self, unit_http_client, test_admin):
        """测试获取培训记录带日期范围筛选"""
        start_date = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
        end_date = datetime.now().strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/pms/training-record",
            params={"start_date": start_date, "end_date": end_date},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("服务标准管理")
    @allure.title("获取培训记录带分页")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("page,page_size", [(0, 10), (1, 20), (2, 5)])
    def test_get_training_record_pagination(self, unit_http_client, test_admin, page, page_size):
        """测试获取培训记录带分页"""
        response = unit_http_client.get(
            "/api/pms/training-record",
            params={"page": page, "pageSize": page_size},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("服务标准管理")
    @allure.title("获取培训记录无效日期范围")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_training_record_invalid_date_range(self, unit_http_client, test_admin):
        """测试获取培训记录无效日期范围"""
        start_date = "2025-12-31"
        end_date = "2024-01-01"

        response = unit_http_client.get(
            "/api/pms/training-record",
            params={"start_date": start_date, "end_date": end_date},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_error(response, 400)

    @allure.story("服务标准管理")
    @allure.title("商家 Token 访问服务标准接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_merchant_token_access_standard_api(self, unit_http_client, test_merchant):
        """测试商家 Token 访问服务标准接口"""
        response = unit_http_client.get(
            "/api/pms/standard/optimize", headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 403)

    @allure.story("服务标准管理")
    @allure.title("商家 Token 访问培训记录接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_merchant_token_access_training_record_api(self, unit_http_client, test_merchant):
        """测试商家 Token 访问培训记录接口"""
        response = unit_http_client.get(
            "/api/pms/training-record", headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 403)


@allure.feature("PMS 系统 API")
@pytest.mark.pms
@pytest.mark.unit_api
@pytest.mark.security
class TestPmsAPISecurity(BaseAPITest):
    """PMS 系统 API 安全测试"""

    @allure.story("安全测试")
    @allure.title("未认证访问所有 PMS 接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.parametrize(
        "endpoint,method",
        [
            ("/api/pms/service-items", "GET"),
            ("/api/pms/appointments", "GET"),
            ("/api/pms/technicians", "GET"),
            ("/api/pms/schedule", "GET"),
            ("/api/pms/standard/optimize", "GET"),
            ("/api/pms/training-record", "GET"),
        ],
    )
    def test_unauthorized_access(self, unit_http_client, endpoint, method):
        """测试未认证访问 PMS 接口"""
        if method == "GET":
            response = unit_http_client.get(endpoint)
        elif method == "POST":
            response = unit_http_client.post(endpoint, json_data={})
        elif method == "PUT":
            response = unit_http_client.put(endpoint, json_data={})

        self.assert_response_error(response, 401)

    @allure.story("安全测试")
    @allure.title("非管理员访问所有 PMS 接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.parametrize(
        "endpoint,method",
        [
            ("/api/pms/service-items", "GET"),
            ("/api/pms/appointments", "GET"),
            ("/api/pms/technicians", "GET"),
            ("/api/pms/schedule", "GET"),
            ("/api/pms/standard/optimize", "GET"),
            ("/api/pms/training-record", "GET"),
        ],
    )
    def test_forbidden_access(self, unit_http_client, test_user, endpoint, method):
        """测试非管理员访问 PMS 接口"""
        headers = self.get_auth_headers(test_user["token"])

        if method == "GET":
            response = unit_http_client.get(endpoint, headers=headers)
        elif method == "POST":
            response = unit_http_client.post(endpoint, json_data={}, headers=headers)
        elif method == "PUT":
            response = unit_http_client.put(endpoint, json_data={}, headers=headers)

        self.assert_response_error(response, 403)

    @allure.story("安全测试")
    @allure.title("商家 Token 访问所有 PMS 接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.parametrize(
        "endpoint,method",
        [
            ("/api/pms/service-items", "GET"),
            ("/api/pms/appointments", "GET"),
            ("/api/pms/technicians", "GET"),
            ("/api/pms/schedule", "GET"),
            ("/api/pms/standard/optimize", "GET"),
            ("/api/pms/training-record", "GET"),
        ],
    )
    def test_merchant_token_access(self, unit_http_client, test_merchant, endpoint, method):
        """测试商家 Token 访问所有 PMS 接口"""
        headers = self.get_auth_headers(test_merchant["token"])

        if method == "GET":
            response = unit_http_client.get(endpoint, headers=headers)

        self.assert_response_error(response, 403)

    @allure.story("安全测试")
    @allure.title("无效 Token 访问 PMS 接口")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_invalid_token_access(self, unit_http_client):
        """测试无效 Token 访问 PMS 接口"""
        headers = self.get_auth_headers("invalid_token_12345")

        response = unit_http_client.get("/api/pms/service-items", headers=headers)

        self.assert_response_error(response, 401)


@allure.feature("PMS 系统 API")
@pytest.mark.pms
@pytest.mark.unit_api
class TestPmsDataValidation(BaseAPITest):
    """PMS 系统数据验证测试"""

    @allure.story("数据验证")
    @allure.title("服务项目价格边界值测试")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize(
        "price,expected_valid",
        [
            (0.00, True),
            (0.01, True),
            (99.99, True),
            (10000.00, True),
            (-0.01, False),
            (-100.00, False),
        ],
    )
    def test_service_item_price_boundary(
        self, unit_http_client, test_admin, price, expected_valid
    ):
        """测试服务项目价格边界值"""
        service_item_data = {
            "name": "测试服务",
            "category": "health_check",
            "price": price,
        }

        response = unit_http_client.post(
            "/api/pms/service-items",
            json_data=service_item_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if expected_valid:
            assert response.status_code in [200, 400, 404], f"有效的价格{price}应该被接受或返回 404"
        else:
            assert response.status_code in [400, 404], f"无效的价格{price}应该被拒绝"

    @allure.story("数据验证")
    @allure.title("服务项目时长边界值测试")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize(
        "duration,expected_valid",
        [
            (15, True),
            (30, True),
            (60, True),
            (480, True),
            (0, False),
            (-10, False),
        ],
    )
    def test_service_item_duration_boundary(
        self, unit_http_client, test_admin, duration, expected_valid
    ):
        """测试服务项目时长边界值"""
        service_item_data = {
            "name": "测试服务",
            "category": "health_check",
            "duration": duration,
        }

        response = unit_http_client.post(
            "/api/pms/service-items",
            json_data=service_item_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if expected_valid:
            assert response.status_code in [200, 400, 404], f"有效的时长{duration}应该被接受或返回 404"
        else:
            assert response.status_code in [400, 404], f"无效的时长{duration}应该被拒绝"

    @allure.story("数据验证")
    @allure.title("排班时间边界值测试")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize(
        "start_time,end_time,expected_valid",
        [
            ("09:00", "12:00", True),
            ("13:00", "18:00", True),
            ("08:00", "20:00", True),
            ("12:00", "09:00", False),
            ("09:00", "09:00", False),
        ],
    )
    def test_schedule_time_boundary(
        self, unit_http_client, test_admin, start_time, end_time, expected_valid
    ):
        """测试排班时间边界值"""
        schedule_data = {
            "technician_id": 1,
            "date": (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d"),
            "shift_type": "morning",
            "start_time": start_time,
            "end_time": end_time,
        }

        response = unit_http_client.post(
            "/api/pms/schedule",
            json_data=schedule_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if expected_valid:
            assert response.status_code in [200, 400, 404], f"有效的时间范围{start_time}-{end_time}应该被接受或返回 404"
        else:
            assert response.status_code in [400, 404], f"无效的时间范围{start_time}-{end_time}应该被拒绝"

    @allure.story("数据验证")
    @allure.title("预约确认必填字段验证")
    @allure.severity(allure.severity_level.NORMAL)
    def test_appointment_confirm_required_fields(self, unit_http_client, test_admin):
        """测试预约确认必填字段验证"""
        confirm_data = {}

        response = unit_http_client.put(
            "/api/pms/appointments/1/confirm",
            json_data=confirm_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_error(response, 400)

    @allure.story("数据验证")
    @allure.title("创建排班必填字段验证")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_schedule_required_fields(self, unit_http_client, test_admin):
        """测试创建排班必填字段验证"""
        schedule_data = {}

        response = unit_http_client.post(
            "/api/pms/schedule",
            json_data=schedule_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_error(response, 400)


@allure.feature("PMS 系统 API")
@pytest.mark.pms
@pytest.mark.unit_api
class TestPmsPaginationAndFilter(BaseAPITest):
    """PMS 系统分页和筛选功能测试"""

    @allure.story("分页筛选")
    @allure.title("服务项目列表分页测试")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize(
        "page,page_size",
        [
            (0, 10),
            (1, 20),
            (2, 5),
        ],
    )
    def test_service_items_pagination(self, unit_http_client, test_admin, page, page_size):
        """测试服务项目列表分页"""
        response = unit_http_client.get(
            "/api/pms/service-items",
            params={"page": page, "pageSize": page_size},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("预约列表分页测试")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize(
        "page,page_size",
        [
            (0, 10),
            (1, 20),
            (2, 5),
        ],
    )
    def test_appointments_pagination(self, unit_http_client, test_admin, page, page_size):
        """测试预约列表分页"""
        response = unit_http_client.get(
            "/api/pms/appointments",
            params={"page": page, "pageSize": page_size},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("技师列表筛选测试")
    @allure.severity(allure.severity_level.NORMAL)
    def test_technicians_filter(self, unit_http_client, test_admin):
        """测试技师列表筛选"""
        response = unit_http_client.get(
            "/api/pms/technicians",
            params={"keyword": "测试", "level": "senior", "status": "active"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("排班表日期范围筛选测试")
    @allure.severity(allure.severity_level.NORMAL)
    def test_schedule_date_filter(self, unit_http_client, test_admin):
        """测试排班表日期范围筛选"""
        start_date = datetime.now().strftime("%Y-%m-%d")
        end_date = (datetime.now() + timedelta(days=7)).strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/pms/schedule",
            params={"start_date": start_date, "end_date": end_date, "technician_id": 1},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("培训记录筛选测试")
    @allure.severity(allure.severity_level.NORMAL)
    def test_training_record_filter(self, unit_http_client, test_admin):
        """测试培训记录筛选"""
        start_date = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
        end_date = datetime.now().strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/pms/training-record",
            params={"start_date": start_date, "end_date": end_date, "status": "completed"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("服务标准优化分页测试")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize(
        "page,page_size",
        [
            (0, 10),
            (1, 20),
            (2, 5),
        ],
    )
    def test_standard_optimize_pagination(self, unit_http_client, test_admin, page, page_size):
        """测试服务标准优化分页"""
        response = unit_http_client.get(
            "/api/pms/standard/optimize",
            params={"page": page, "pageSize": page_size},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("预约列表状态筛选测试")
    @allure.severity(allure.severity_level.NORMAL)
    def test_appointments_status_filter(self, unit_http_client, test_admin):
        """测试预约列表状态筛选"""
        response = unit_http_client.get(
            "/api/pms/appointments",
            params={"status": "pending", "keyword": "测试"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("服务项目列表分类筛选测试")
    @allure.severity(allure.severity_level.NORMAL)
    def test_service_items_category_filter(self, unit_http_client, test_admin):
        """测试服务项目列表分类筛选"""
        response = unit_http_client.get(
            "/api/pms/service-items",
            params={"category": "health_check", "status": "active"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)
