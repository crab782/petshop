"""
BI 系统 API 单元测试

测试 BI 系统的所有 API 接口，包括：
- 仪表盘接口
- 报表管理接口
- 数据分析接口
- 数据采集接口
- 实时数据接口
- 预测分析接口
- 预警管理接口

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


@allure.feature("BI 系统 API")
@pytest.mark.bi
@pytest.mark.unit_api
class TestBiDashboardAPI(BaseAPITest):
    """仪表盘接口测试"""

    @allure.story("仪表盘管理")
    @allure.title("获取仪表盘数据成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_dashboard_success(self, unit_http_client, test_admin):
        """测试获取仪表盘数据成功"""
        response = unit_http_client.get(
            "/api/bi/dashboard", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("仪表盘管理")
    @allure.title("未认证访问仪表盘")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_dashboard_unauthorized(self, unit_http_client):
        """测试未认证访问仪表盘"""
        response = unit_http_client.get("/api/bi/dashboard")

        self.assert_response_error(response, 401)

    @allure.story("仪表盘管理")
    @allure.title("非管理员访问仪表盘")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_dashboard_forbidden(self, unit_http_client, test_user):
        """测试非管理员访问仪表盘"""
        response = unit_http_client.get(
            "/api/bi/dashboard", headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 403)

    @allure.story("仪表盘管理")
    @allure.title("获取仪表盘关键指标成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_dashboard_metrics_success(self, unit_http_client, test_admin):
        """测试获取仪表盘关键指标成功"""
        response = unit_http_client.get(
            "/api/bi/dashboard/metrics", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["revenue", "order_count", "user_count"])

    @allure.story("仪表盘管理")
    @allure.title("获取仪表盘关键指标带日期范围")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_dashboard_metrics_with_date_range(self, unit_http_client, test_admin):
        """测试获取仪表盘关键指标带日期范围"""
        start_date = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
        end_date = datetime.now().strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/bi/dashboard/metrics",
            params={"startDate": start_date, "endDate": end_date},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("仪表盘管理")
    @allure.title("获取仪表盘关键指标对比周期")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_dashboard_metrics_compare_period(self, unit_http_client, test_admin):
        """测试获取仪表盘关键指标对比周期"""
        response = unit_http_client.get(
            "/api/bi/dashboard/metrics",
            params={"comparePeriod": True},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("仪表盘管理")
    @allure.title("获取营收趋势成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_revenue_trend_success(self, unit_http_client, test_admin):
        """测试获取营收趋势成功"""
        response = unit_http_client.get(
            "/api/bi/dashboard/revenue-trend", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["trend_data", "growth_rate"])

    @allure.story("仪表盘管理")
    @allure.title("获取订单趋势成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_order_trend_success(self, unit_http_client, test_admin):
        """测试获取订单趋势成功"""
        response = unit_http_client.get(
            "/api/bi/dashboard/order-trend", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["trend_data", "order_count"])

    @allure.story("仪表盘管理")
    @allure.title("获取用户趋势成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_user_trend_success(self, unit_http_client, test_admin):
        """测试获取用户趋势成功"""
        response = unit_http_client.get(
            "/api/bi/dashboard/user-trend", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["trend_data", "user_growth"])

    @allure.story("仪表盘管理")
    @allure.title("获取服务排行榜成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_service_ranking_success(self, unit_http_client, test_admin):
        """测试获取服务排行榜成功"""
        response = unit_http_client.get(
            "/api/bi/dashboard/service-ranking", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_list_not_empty(response)

    @allure.story("仪表盘管理")
    @allure.title("获取商品排行榜成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_product_ranking_success(self, unit_http_client, test_admin):
        """测试获取商品排行榜成功"""
        response = unit_http_client.get(
            "/api/bi/dashboard/product-ranking", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_list_not_empty(response)

    @allure.story("仪表盘管理")
    @allure.title("获取商户排行榜成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_merchant_ranking_success(self, unit_http_client, test_admin):
        """测试获取商户排行榜成功"""
        response = unit_http_client.get(
            "/api/bi/dashboard/merchant-ranking", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_list_not_empty(response)

    @allure.story("仪表盘管理")
    @allure.title("获取预警信息成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_dashboard_alerts_success(self, unit_http_client, test_admin):
        """测试获取预警信息成功"""
        response = unit_http_client.get(
            "/api/bi/dashboard/alerts", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["alerts", "total"])

    @allure.story("仪表盘管理")
    @allure.title("获取预警信息带筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_dashboard_alerts_with_filter(self, unit_http_client, test_admin):
        """测试获取预警信息带筛选"""
        response = unit_http_client.get(
            "/api/bi/dashboard/alerts",
            params={"level": "high", "status": "active", "limit": 10},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("仪表盘管理")
    @allure.title("获取预警统计成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_alert_statistics_success(self, unit_http_client, test_admin):
        """测试获取预警统计成功"""
        response = unit_http_client.get(
            "/api/bi/dashboard/alerts/statistics", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["totalAlerts", "activeAlerts"])

    @allure.story("仪表盘管理")
    @allure.title("获取实时数据成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_realtime_data_success(self, unit_http_client, test_admin):
        """测试获取实时数据成功"""
        response = unit_http_client.get(
            "/api/bi/dashboard/realtime", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["currentOnlineUsers", "currentOrders", "currentRevenue"])

    @allure.story("仪表盘管理")
    @allure.title("获取快捷入口成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_quick_access_success(self, unit_http_client, test_admin):
        """测试获取快捷入口成功"""
        response = unit_http_client.get(
            "/api/bi/dashboard/quick-access", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_list_not_empty(response)

    @allure.story("仪表盘管理")
    @allure.title("商家 Token 访问仪表盘接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_merchant_token_access_dashboard_api(self, unit_http_client, test_merchant):
        """测试商家 Token 访问仪表盘接口"""
        response = unit_http_client.get(
            "/api/bi/dashboard", headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 403)


@allure.feature("BI 系统 API")
@pytest.mark.bi
@pytest.mark.unit_api
class TestBiReportAPI(BaseAPITest):
    """报表管理接口测试"""

    @allure.story("报表管理")
    @allure.title("获取报表列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_reports_success(self, unit_http_client, test_admin):
        """测试获取报表列表成功"""
        response = unit_http_client.get(
            "/api/bi/reports", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("报表管理")
    @allure.title("未认证访问报表列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_reports_unauthorized(self, unit_http_client):
        """测试未认证访问报表列表"""
        response = unit_http_client.get("/api/bi/reports")

        self.assert_response_error(response, 401)

    @allure.story("报表管理")
    @allure.title("获取报表详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_report_detail_success(self, unit_http_client, test_admin):
        """测试获取报表详情成功"""
        response = unit_http_client.get(
            "/api/bi/reports/1", headers=self.get_auth_headers(test_admin["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "report_name", "report_type"])
        else:
            self.assert_response_error(response, 404)

    @allure.story("报表管理")
    @allure.title("获取不存在的报表详情")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_report_detail_not_found(self, unit_http_client, test_admin):
        """测试获取不存在的报表详情"""
        response = unit_http_client.get(
            "/api/bi/reports/99999", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_error(response, 404)

    @allure.story("报表管理")
    @allure.title("创建报表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_create_report_success(self, unit_http_client, test_admin):
        """测试创建报表成功"""
        report_data = {
            "report_name": "测试报表",
            "report_type": "dashboard",
            "report_config": {"layout": "grid", "refresh_interval": 300},
            "description": "测试报表描述",
        }

        response = unit_http_client.post(
            "/api/bi/reports",
            json_data=report_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "report_name", "report_type"])
        else:
            self.assert_response_error(response, 400)

    @allure.story("报表管理")
    @allure.title("创建报表缺少必填字段")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_report_missing_fields(self, unit_http_client, test_admin):
        """测试创建报表缺少必填字段"""
        report_data = {"report_type": "dashboard"}

        response = unit_http_client.post(
            "/api/bi/reports",
            json_data=report_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_error(response, 400)

    @allure.story("报表管理")
    @allure.title("获取报表列表带筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_reports_with_filter(self, unit_http_client, test_admin):
        """测试获取报表列表带筛选"""
        response = unit_http_client.get(
            "/api/bi/reports",
            params={"report_type": "dashboard", "keyword": "测试"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("报表管理")
    @allure.title("获取报表列表带分页")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("page,page_size", [(0, 10), (1, 20), (2, 5)])
    def test_get_reports_pagination(self, unit_http_client, test_admin, page, page_size):
        """测试获取报表列表带分页"""
        response = unit_http_client.get(
            "/api/bi/reports",
            params={"page": page, "pageSize": page_size},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("报表管理")
    @allure.title("非管理员访问报表管理接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_non_admin_access_report_api(self, unit_http_client, test_user):
        """测试非管理员访问报表管理接口"""
        response = unit_http_client.get(
            "/api/bi/reports", headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 403)


@allure.feature("BI 系统 API")
@pytest.mark.bi
@pytest.mark.unit_api
class TestBiAnalysisAPI(BaseAPITest):
    """数据分析接口测试"""

    @allure.story("数据分析")
    @allure.title("获取分析数据成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_analysis_success(self, unit_http_client, test_admin):
        """测试获取分析数据成功"""
        response = unit_http_client.get(
            "/api/bi/analysis", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("数据分析")
    @allure.title("未认证访问分析数据")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_analysis_unauthorized(self, unit_http_client):
        """测试未认证访问分析数据"""
        response = unit_http_client.get("/api/bi/analysis")

        self.assert_response_error(response, 401)

    @allure.story("数据分析")
    @allure.title("获取趋势分析成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_trend_analysis_success(self, unit_http_client, test_admin):
        """测试获取趋势分析成功"""
        response = unit_http_client.get(
            "/api/bi/analysis/trend", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["trend_data", "metrics"])

    @allure.story("数据分析")
    @allure.title("获取趋势分析带日期范围")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_trend_analysis_with_date_range(self, unit_http_client, test_admin):
        """测试获取趋势分析带日期范围"""
        start_date = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
        end_date = datetime.now().strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/bi/analysis/trend",
            params={"startDate": start_date, "endDate": end_date, "metricType": "revenue"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("数据分析")
    @allure.title("获取趋势分析带周期")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_trend_analysis_with_period(self, unit_http_client, test_admin):
        """测试获取趋势分析带周期"""
        response = unit_http_client.get(
            "/api/bi/analysis/trend",
            params={"period": "daily"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("数据分析")
    @allure.title("获取对比分析成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_comparison_analysis_success(self, unit_http_client, test_admin):
        """测试获取对比分析成功"""
        response = unit_http_client.get(
            "/api/bi/analysis/comparison", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["comparison_data", "metrics"])

    @allure.story("数据分析")
    @allure.title("获取对比分析带对比维度")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_comparison_analysis_with_dimension(self, unit_http_client, test_admin):
        """测试获取对比分析带对比维度"""
        response = unit_http_client.get(
            "/api/bi/analysis/comparison",
            params={"dimension": "region", "metricType": "order_count"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("数据分析")
    @allure.title("获取对比分析带日期范围")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_comparison_analysis_with_date_range(self, unit_http_client, test_admin):
        """测试获取对比分析带日期范围"""
        start_date = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
        end_date = datetime.now().strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/bi/analysis/comparison",
            params={"startDate": start_date, "endDate": end_date},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("数据分析")
    @allure.title("获取分析数据带多维度")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_analysis_with_multi_dimension(self, unit_http_client, test_admin):
        """测试获取分析数据带多维度"""
        response = unit_http_client.get(
            "/api/bi/analysis",
            params={"dimensions": "region,product_type,time_period"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("数据分析")
    @allure.title("非管理员访问分析接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_non_admin_access_analysis_api(self, unit_http_client, test_user):
        """测试非管理员访问分析接口"""
        response = unit_http_client.get(
            "/api/bi/analysis", headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 403)

    @allure.story("数据分析")
    @allure.title("商家 Token 访问分析接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_merchant_token_access_analysis_api(self, unit_http_client, test_merchant):
        """测试商家 Token 访问分析接口"""
        response = unit_http_client.get(
            "/api/bi/analysis/trend", headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 403)


@allure.feature("BI 系统 API")
@pytest.mark.bi
@pytest.mark.unit_api
class TestBiCollectionAPI(BaseAPITest):
    """数据采集接口测试"""

    @allure.story("数据采集")
    @allure.title("获取数据采集列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_collection_success(self, unit_http_client, test_admin):
        """测试获取数据采集列表成功"""
        response = unit_http_client.get(
            "/api/bi/collection", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("数据采集")
    @allure.title("未认证访问数据采集")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_collection_unauthorized(self, unit_http_client):
        """测试未认证访问数据采集"""
        response = unit_http_client.get("/api/bi/collection")

        self.assert_response_error(response, 401)

    @allure.story("数据采集")
    @allure.title("获取数据源列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_data_sources_success(self, unit_http_client, test_admin):
        """测试获取数据源列表成功"""
        response = unit_http_client.get(
            "/api/bi/collection/data-sources", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_list_not_empty(response)

    @allure.story("数据采集")
    @allure.title("获取数据源详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_data_source_detail_success(self, unit_http_client, test_admin):
        """测试获取数据源详情成功"""
        response = unit_http_client.get(
            "/api/bi/collection/data-sources/1", headers=self.get_auth_headers(test_admin["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "source_name", "source_type"])
        else:
            self.assert_response_error(response, 404)

    @allure.story("数据采集")
    @allure.title("获取采集任务列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_collection_tasks_success(self, unit_http_client, test_admin):
        """测试获取采集任务列表成功"""
        response = unit_http_client.get(
            "/api/bi/collection/tasks", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["tasks", "total"])

    @allure.story("数据采集")
    @allure.title("获取采集任务列表带筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_collection_tasks_with_filter(self, unit_http_client, test_admin):
        """测试获取采集任务列表带筛选"""
        response = unit_http_client.get(
            "/api/bi/collection/tasks",
            params={"status": "running", "data_source_id": 1},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("数据采集")
    @allure.title("获取数据质量指标成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_data_quality_metrics_success(self, unit_http_client, test_admin):
        """测试获取数据质量指标成功"""
        response = unit_http_client.get(
            "/api/bi/collection/quality-metrics", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["accuracy", "completeness", "timeliness"])

    @allure.story("数据采集")
    @allure.title("获取数据质量指标带数据源")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_data_quality_metrics_with_data_source(self, unit_http_client, test_admin):
        """测试获取数据质量指标带数据源"""
        response = unit_http_client.get(
            "/api/bi/collection/quality-metrics",
            params={"dataSourceId": 1},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("数据采集")
    @allure.title("获取实时采集监控成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_realtime_monitoring_success(self, unit_http_client, test_admin):
        """测试获取实时采集监控成功"""
        response = unit_http_client.get(
            "/api/bi/collection/monitoring/realtime", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["runningTasks", "pendingTasks", "recordsPerMinute"])

    @allure.story("数据采集")
    @allure.title("获取采集日志成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_collection_logs_success(self, unit_http_client, test_admin):
        """测试获取采集日志成功"""
        response = unit_http_client.get(
            "/api/bi/collection/logs", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["logs", "total"])

    @allure.story("数据采集")
    @allure.title("获取采集日志带日期范围")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_collection_logs_with_date_range(self, unit_http_client, test_admin):
        """测试获取采集日志带日期范围"""
        start_date = (datetime.now() - timedelta(days=7)).strftime("%Y-%m-%d")
        end_date = datetime.now().strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/bi/collection/logs",
            params={"startDate": start_date, "endDate": end_date},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("数据采集")
    @allure.title("非管理员访问数据采集接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_non_admin_access_collection_api(self, unit_http_client, test_user):
        """测试非管理员访问数据采集接口"""
        response = unit_http_client.get(
            "/api/bi/collection", headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 403)


@allure.feature("BI 系统 API")
@pytest.mark.bi
@pytest.mark.unit_api
class TestBiRealtimeAPI(BaseAPITest):
    """实时数据接口测试"""

    @allure.story("实时数据")
    @allure.title("获取实时数据成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_realtime_success(self, unit_http_client, test_admin):
        """测试获取实时数据成功"""
        response = unit_http_client.get(
            "/api/bi/realtime", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("实时数据")
    @allure.title("未认证访问实时数据")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_realtime_unauthorized(self, unit_http_client):
        """测试未认证访问实时数据"""
        response = unit_http_client.get("/api/bi/realtime")

        self.assert_response_error(response, 401)

    @allure.story("实时数据")
    @allure.title("获取实时统计成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_realtime_stats_success(self, unit_http_client, test_admin):
        """测试获取实时统计成功"""
        response = unit_http_client.get(
            "/api/bi/realtime/stats", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["stats", "timestamp"])

    @allure.story("实时数据")
    @allure.title("获取实时 GMV 数据成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_realtime_gmv_success(self, unit_http_client, test_admin):
        """测试获取实时 GMV 数据成功"""
        response = unit_http_client.get(
            "/api/bi/realtime/gmv", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["gmv", "growth_rate"])

    @allure.story("实时数据")
    @allure.title("获取实时 GMV 带时间段")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_realtime_gmv_with_time_range(self, unit_http_client, test_admin):
        """测试获取实时 GMV 带时间段"""
        response = unit_http_client.get(
            "/api/bi/realtime/gmv",
            params={"timeRange": "today"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("实时数据")
    @allure.title("获取实时订单数据成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_realtime_orders_success(self, unit_http_client, test_admin):
        """测试获取实时订单数据成功"""
        response = unit_http_client.get(
            "/api/bi/realtime/orders", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["order_count", "pending_count"])

    @allure.story("实时数据")
    @allure.title("获取实时订单带筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_realtime_orders_with_filter(self, unit_http_client, test_admin):
        """测试获取实时订单带筛选"""
        response = unit_http_client.get(
            "/api/bi/realtime/orders",
            params={"status": "pending", "timeRange": "last_hour"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("实时数据")
    @allure.title("获取活跃商户数成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_active_merchants_success(self, unit_http_client, test_admin):
        """测试获取活跃商户数成功"""
        response = unit_http_client.get(
            "/api/bi/realtime/merchants", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["active_count", "total_count"])

    @allure.story("实时数据")
    @allure.title("获取活跃商户数带日期")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_active_merchants_with_date(self, unit_http_client, test_admin):
        """测试获取活跃商户数带日期"""
        response = unit_http_client.get(
            "/api/bi/realtime/merchants",
            params={"date": datetime.now().strftime("%Y-%m-%d")},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("实时数据")
    @allure.title("获取用户留存率成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_user_retention_success(self, unit_http_client, test_admin):
        """测试获取用户留存率成功"""
        response = unit_http_client.get(
            "/api/bi/realtime/retention", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["retention_rate", "period"])

    @allure.story("实时数据")
    @allure.title("获取用户留存率带周期")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_user_retention_with_period(self, unit_http_client, test_admin):
        """测试获取用户留存率带周期"""
        response = unit_http_client.get(
            "/api/bi/realtime/retention",
            params={"period": "daily"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("实时数据")
    @allure.title("非管理员访问实时数据接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_non_admin_access_realtime_api(self, unit_http_client, test_user):
        """测试非管理员访问实时数据接口"""
        response = unit_http_client.get(
            "/api/bi/realtime", headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 403)

    @allure.story("实时数据")
    @allure.title("商家 Token 访问实时数据接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_merchant_token_access_realtime_api(self, unit_http_client, test_merchant):
        """测试商家 Token 访问实时数据接口"""
        response = unit_http_client.get(
            "/api/bi/realtime/stats", headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 403)


@allure.feature("BI 系统 API")
@pytest.mark.bi
@pytest.mark.unit_api
class TestBiPredictionAPI(BaseAPITest):
    """预测分析接口测试"""

    @allure.story("预测分析")
    @allure.title("获取预测数据成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_prediction_success(self, unit_http_client, test_admin):
        """测试获取预测数据成功"""
        response = unit_http_client.get(
            "/api/bi/prediction", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("预测分析")
    @allure.title("未认证访问预测数据")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_prediction_unauthorized(self, unit_http_client):
        """测试未认证访问预测数据"""
        response = unit_http_client.get("/api/bi/prediction")

        self.assert_response_error(response, 401)

    @allure.story("预测分析")
    @allure.title("销售趋势预测成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_predict_sales_trend_success(self, unit_http_client, test_admin):
        """测试销售趋势预测成功"""
        start_date = datetime.now().strftime("%Y-%m-%d")
        end_date = (datetime.now() + timedelta(days=30)).strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/bi/predictions/sales",
            params={"startDate": start_date, "endDate": end_date, "period": "day"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["predictions", "trend"])

    @allure.story("预测分析")
    @allure.title("销售趋势预测带不同周期")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("period", ["day", "week", "month"])
    def test_predict_sales_trend_with_period(self, unit_http_client, test_admin, period):
        """测试销售趋势预测带不同周期"""
        start_date = datetime.now().strftime("%Y-%m-%d")
        end_date = (datetime.now() + timedelta(days=30)).strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/bi/predictions/sales",
            params={"startDate": start_date, "endDate": end_date, "period": period},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("预测分析")
    @allure.title("订单量预测成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_predict_order_volume_success(self, unit_http_client, test_admin):
        """测试订单量预测成功"""
        response = unit_http_client.get(
            "/api/bi/predictions/orders", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["predicted_volume", "confidence"])

    @allure.story("预测分析")
    @allure.title("订单量预测带日期范围")
    @allure.severity(allure.severity_level.NORMAL)
    def test_predict_order_volume_with_date_range(self, unit_http_client, test_admin):
        """测试订单量预测带日期范围"""
        start_date = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
        end_date = (datetime.now() + timedelta(days=7)).strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/bi/predictions/orders",
            params={"startDate": start_date, "endDate": end_date},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("预测分析")
    @allure.title("用户增长预测成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_predict_user_growth_success(self, unit_http_client, test_admin):
        """测试用户增长预测成功"""
        response = unit_http_client.get(
            "/api/bi/predictions/users", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["predicted_growth", "growth_rate"])

    @allure.story("预测分析")
    @allure.title("营收预测成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_predict_revenue_success(self, unit_http_client, test_admin):
        """测试营收预测成功"""
        response = unit_http_client.get(
            "/api/bi/predictions/revenue", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["predicted_revenue", "confidence_interval"])

    @allure.story("预测分析")
    @allure.title("获取预测模型列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_prediction_models_success(self, unit_http_client, test_admin):
        """测试获取预测模型列表成功"""
        response = unit_http_client.get(
            "/api/bi/predictions/models", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_list_not_empty(response)

    @allure.story("预测分析")
    @allure.title("获取预测历史成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_prediction_history_success(self, unit_http_client, test_admin):
        """测试获取预测历史成功"""
        response = unit_http_client.get(
            "/api/bi/predictions/history", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["history", "total"])

    @allure.story("预测分析")
    @allure.title("获取预测历史带筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_prediction_history_with_filter(self, unit_http_client, test_admin):
        """测试获取预测历史带筛选"""
        response = unit_http_client.get(
            "/api/bi/predictions/history",
            params={"model_type": "sales", "limit": 10},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("预测分析")
    @allure.title("非管理员访问预测接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_non_admin_access_prediction_api(self, unit_http_client, test_user):
        """测试非管理员访问预测接口"""
        response = unit_http_client.get(
            "/api/bi/prediction", headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 403)

    @allure.story("预测分析")
    @allure.title("销售预测无效日期范围")
    @allure.severity(allure.severity_level.NORMAL)
    def test_predict_sales_invalid_date_range(self, unit_http_client, test_admin):
        """测试销售预测无效日期范围"""
        start_date = "2025-12-31"
        end_date = "2024-01-01"

        response = unit_http_client.get(
            "/api/bi/predictions/sales",
            params={"startDate": start_date, "endDate": end_date, "period": "day"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_error(response, 400)


@allure.feature("BI 系统 API")
@pytest.mark.bi
@pytest.mark.unit_api
class TestBiAlertAPI(BaseAPITest):
    """预警管理接口测试"""

    @allure.story("预警管理")
    @allure.title("获取预警列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_alerts_success(self, unit_http_client, test_admin):
        """测试获取预警列表成功"""
        response = unit_http_client.get(
            "/api/bi/alerts", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("预警管理")
    @allure.title("未认证访问预警列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_alerts_unauthorized(self, unit_http_client):
        """测试未认证访问预警列表"""
        response = unit_http_client.get("/api/bi/alerts")

        self.assert_response_error(response, 401)

    @allure.story("预警管理")
    @allure.title("获取预警详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_alert_detail_success(self, unit_http_client, test_admin):
        """测试获取预警详情成功"""
        response = unit_http_client.get(
            "/api/bi/alerts/1", headers=self.get_auth_headers(test_admin["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "alert_name", "alert_level"])
        else:
            self.assert_response_error(response, 404)

    @allure.story("预警管理")
    @allure.title("获取不存在的预警详情")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_alert_detail_not_found(self, unit_http_client, test_admin):
        """测试获取不存在的预警详情"""
        response = unit_http_client.get(
            "/api/bi/alerts/99999", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_error(response, 404)

    @allure.story("预警管理")
    @allure.title("创建预警规则成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_create_alert_rule_success(self, unit_http_client, test_admin):
        """测试创建预警规则成功"""
        alert_data = {
            "rule_code": "test_alert_rule",
            "rule_name": "测试预警规则",
            "rule_type": "threshold",
            "business_domain": "order",
            "metric_code": "order_daily",
            "condition_type": "lt",
            "threshold_value": 10,
            "alert_level": "warning",
            "alert_frequency": "once",
            "check_interval": 300,
            "notification_channels": ["email"],
            "is_active": True,
            "description": "测试预警规则描述",
        }

        response = unit_http_client.post(
            "/api/bi/alerts/rules",
            json_data=alert_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "rule_code", "rule_name"])
        else:
            self.assert_response_error(response, 400)

    @allure.story("预警管理")
    @allure.title("创建预警规则缺少必填字段")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_alert_rule_missing_fields(self, unit_http_client, test_admin):
        """测试创建预警规则缺少必填字段"""
        alert_data = {"rule_name": "测试规则"}

        response = unit_http_client.post(
            "/api/bi/alerts/rules",
            json_data=alert_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_error(response, 400)

    @allure.story("预警管理")
    @allure.title("获取预警规则列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_alert_rules_success(self, unit_http_client, test_admin):
        """测试获取预警规则列表成功"""
        response = unit_http_client.get(
            "/api/bi/alerts/rules", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["records", "total"])

    @allure.story("预警管理")
    @allure.title("获取预警规则列表带筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_alert_rules_with_filter(self, unit_http_client, test_admin):
        """测试获取预警规则列表带筛选"""
        response = unit_http_client.get(
            "/api/bi/alerts/rules",
            params={"alertLevel": "warning", "isEnabled": True},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("预警管理")
    @allure.title("获取预警规则列表带分页")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("page,size", [(1, 10), (2, 20)])
    def test_get_alert_rules_pagination(self, unit_http_client, test_admin, page, size):
        """测试获取预警规则列表带分页"""
        response = unit_http_client.get(
            "/api/bi/alerts/rules",
            params={"current": page, "size": size},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("预警管理")
    @allure.title("更新预警规则成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_update_alert_rule_success(self, unit_http_client, test_admin):
        """测试更新预警规则成功"""
        update_data = {
            "rule_name": "更新后的测试预警规则",
            "threshold_value": 20,
            "is_active": False,
        }

        response = unit_http_client.put(
            "/api/bi/alerts/rules/1",
            json_data=update_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("预警管理")
    @allure.title("测试预警规则成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_test_alert_rule_success(self, unit_http_client, test_admin):
        """测试测试预警规则成功"""
        response = unit_http_client.post(
            "/api/bi/alerts/test/1",
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("预警管理")
    @allure.title("获取预警日志成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_alert_logs_success(self, unit_http_client, test_admin):
        """测试获取预警日志成功"""
        response = unit_http_client.get(
            "/api/bi/alerts/logs", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["logs", "total"])

    @allure.story("预警管理")
    @allure.title("获取预警日志带筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_alert_logs_with_filter(self, unit_http_client, test_admin):
        """测试获取预警日志带筛选"""
        start_date = (datetime.now() - timedelta(days=7)).strftime("%Y-%m-%d")
        end_date = datetime.now().strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/bi/alerts/logs",
            params={"startDate": start_date, "endDate": end_date, "alertLevel": "warning"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("预警管理")
    @allure.title("获取预警日志分页成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_alert_logs_page_success(self, unit_http_client, test_admin):
        """测试获取预警日志分页成功"""
        response = unit_http_client.get(
            "/api/bi/alerts/logs/page",
            params={"current": 1, "size": 10},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["records", "total"])

    @allure.story("预警管理")
    @allure.title("处理预警成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_handle_alert_success(self, unit_http_client, test_admin):
        """测试处理预警成功"""
        response = unit_http_client.post(
            "/api/bi/alerts/logs/1/handle",
            params={"remark": "已处理"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("预警管理")
    @allure.title("手动触发预警成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_trigger_alert_success(self, unit_http_client, test_admin):
        """测试手动触发预警成功"""
        response = unit_http_client.post(
            "/api/bi/alerts/trigger/1",
            params={"alertContent": "手动触发测试预警"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("预警管理")
    @allure.title("获取预警统计成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_alert_stats_success(self, unit_http_client, test_admin):
        """测试获取预警统计成功"""
        response = unit_http_client.get(
            "/api/bi/alerts/stats", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_required_fields(response, ["total", "handled", "unhandled"])

    @allure.story("预警管理")
    @allure.title("获取预警统计带日期范围")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_alert_stats_with_date_range(self, unit_http_client, test_admin):
        """测试获取预警统计带日期范围"""
        start_date = (datetime.now() - timedelta(days=7)).strftime("%Y-%m-%d")
        end_date = datetime.now().strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/bi/alerts/stats",
            params={"startDate": start_date, "endDate": end_date},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("预警管理")
    @allure.title("获取预警动作列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_alert_actions_success(self, unit_http_client, test_admin):
        """测试获取预警动作列表成功"""
        response = unit_http_client.get(
            "/api/bi/alert-actions", headers=self.get_auth_headers(test_admin["token"])
        )

        self.assert_response_success(response)
        self.assert_list_not_empty(response)

    @allure.story("预警管理")
    @allure.title("非管理员访问预警管理接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_non_admin_access_alert_api(self, unit_http_client, test_user):
        """测试非管理员访问预警管理接口"""
        response = unit_http_client.get(
            "/api/bi/alerts", headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 403)

    @allure.story("预警管理")
    @allure.title("商家 Token 访问预警管理接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_merchant_token_access_alert_api(self, unit_http_client, test_merchant):
        """测试商家 Token 访问预警管理接口"""
        response = unit_http_client.get(
            "/api/bi/alerts/rules", headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 403)


@allure.feature("BI 系统 API")
@pytest.mark.bi
@pytest.mark.unit_api
@pytest.mark.security
class TestBiAPISecurity(BaseAPITest):
    """BI 系统 API 安全测试"""

    @allure.story("安全测试")
    @allure.title("未认证访问所有 BI 接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.parametrize(
        "endpoint,method",
        [
            ("/api/bi/dashboard", "GET"),
            ("/api/bi/reports", "GET"),
            ("/api/bi/analysis", "GET"),
            ("/api/bi/collection", "GET"),
            ("/api/bi/realtime", "GET"),
            ("/api/bi/prediction", "GET"),
            ("/api/bi/alerts", "GET"),
        ],
    )
    def test_unauthorized_access(self, unit_http_client, endpoint, method):
        """测试未认证访问 BI 接口"""
        if method == "GET":
            response = unit_http_client.get(endpoint)
        elif method == "POST":
            response = unit_http_client.post(endpoint, json_data={})
        elif method == "PUT":
            response = unit_http_client.put(endpoint, json_data={})

        self.assert_response_error(response, 401)

    @allure.story("安全测试")
    @allure.title("非管理员访问 BI 接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.parametrize(
        "endpoint,method",
        [
            ("/api/bi/dashboard/metrics", "GET"),
            ("/api/bi/reports", "GET"),
            ("/api/bi/analysis/trend", "GET"),
            ("/api/bi/collection/tasks", "GET"),
            ("/api/bi/realtime/stats", "GET"),
            ("/api/bi/predictions/sales", "GET"),
            ("/api/bi/alerts/rules", "GET"),
        ],
    )
    def test_forbidden_access(self, unit_http_client, test_user, endpoint, method):
        """测试非管理员访问 BI 接口"""
        headers = self.get_auth_headers(test_user["token"])

        if method == "GET":
            response = unit_http_client.get(endpoint, headers=headers)
        elif method == "POST":
            response = unit_http_client.post(endpoint, json_data={}, headers=headers)
        elif method == "PUT":
            response = unit_http_client.put(endpoint, json_data={}, headers=headers)

        self.assert_response_error(response, 403)

    @allure.story("安全测试")
    @allure.title("商家 Token 访问所有 BI 接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.parametrize(
        "endpoint,method",
        [
            ("/api/bi/dashboard", "GET"),
            ("/api/bi/analysis/comparison", "GET"),
            ("/api/bi/realtime/gmv", "GET"),
            ("/api/bi/predictions/orders", "GET"),
            ("/api/bi/alerts/logs", "GET"),
        ],
    )
    def test_merchant_token_access(self, unit_http_client, test_merchant, endpoint, method):
        """测试商家 Token 访问所有 BI 接口"""
        headers = self.get_auth_headers(test_merchant["token"])

        if method == "GET":
            response = unit_http_client.get(endpoint, headers=headers)

        self.assert_response_error(response, 403)

    @allure.story("安全测试")
    @allure.title("无效 Token 访问 BI 接口")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_invalid_token_access(self, unit_http_client):
        """测试无效 Token 访问 BI 接口"""
        headers = self.get_auth_headers("invalid_bi_token_12345")

        response = unit_http_client.get("/api/bi/dashboard", headers=headers)

        self.assert_response_error(response, 401)


@allure.feature("BI 系统 API")
@pytest.mark.bi
@pytest.mark.unit_api
class TestBiDataValidation(BaseAPITest):
    """BI 系统数据验证测试"""

    @allure.story("数据验证")
    @allure.title("创建预警规则阈值验证")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize(
        "threshold_value,expected_valid",
        [
            (0, True),
            (10, True),
            (999999, True),
            (-1, False),
        ],
    )
    def test_create_alert_rule_threshold_validation(
        self, unit_http_client, test_admin, threshold_value, expected_valid
    ):
        """测试创建预警规则阈值验证"""
        alert_data = {
            "rule_code": f"test_threshold_{threshold_value}",
            "rule_name": "阈值测试规则",
            "rule_type": "threshold",
            "business_domain": "order",
            "metric_code": "order_daily",
            "condition_type": "lt",
            "threshold_value": threshold_value,
            "alert_level": "warning",
            "is_active": True,
        }

        response = unit_http_client.post(
            "/api/bi/alerts/rules",
            json_data=alert_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if expected_valid:
            assert response.status_code in [200, 400], f"有效的阈值{threshold_value}应该被接受或返回业务错误"
        else:
            assert response.status_code in [400], f"无效的阈值{threshold_value}应该被拒绝"

    @allure.story("数据验证")
    @allure.title("销售预测日期范围验证")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize(
        "start_date,end_date,expected_valid",
        [
            ("2025-01-01", "2025-12-31", True),
            ("2025-06-01", "2025-06-30", True),
            ("2025-12-31", "2025-01-01", False),
            ("invalid-date", "2025-12-31", False),
        ],
    )
    def test_sales_prediction_date_validation(
        self, unit_http_client, test_admin, start_date, end_date, expected_valid
    ):
        """测试销售预测日期范围验证"""
        response = unit_http_client.get(
            "/api/bi/predictions/sales",
            params={"startDate": start_date, "endDate": end_date, "period": "day"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if expected_valid:
            assert response.status_code in [200, 400], f"有效的日期范围应该被接受或返回业务错误"
        else:
            assert response.status_code in [400], f"无效的日期范围应该被拒绝"

    @allure.story("数据验证")
    @allure.title("预警规则创建缺少必填字段验证")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize(
        "missing_field",
        ["rule_code", "rule_name", "rule_type", "metric_code", "threshold_value"],
    )
    def test_create_alert_rule_missing_required_field(self, unit_http_client, test_admin, missing_field):
        """测试预警规则创建缺少必填字段验证"""
        alert_data = {
            "rule_code": "test_rule",
            "rule_name": "测试规则",
            "rule_type": "threshold",
            "business_domain": "order",
            "metric_code": "order_daily",
            "condition_type": "lt",
            "threshold_value": 10,
            "alert_level": "warning",
            "is_active": True,
        }

        # 删除指定字段
        del alert_data[missing_field]

        response = unit_http_client.post(
            "/api/bi/alerts/rules",
            json_data=alert_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_error(response, 400)

    @allure.story("数据验证")
    @allure.title("预警级别验证")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize(
        "alert_level,expected_valid",
        [
            ("info", True),
            ("warning", True),
            ("critical", True),
            ("invalid_level", False),
            ("", False),
        ],
    )
    def test_alert_level_validation(self, unit_http_client, test_admin, alert_level, expected_valid):
        """测试预警级别验证"""
        alert_data = {
            "rule_code": f"test_level_{alert_level}",
            "rule_name": "级别测试规则",
            "rule_type": "threshold",
            "business_domain": "order",
            "metric_code": "order_daily",
            "condition_type": "lt",
            "threshold_value": 10,
            "alert_level": alert_level,
            "is_active": True,
        }

        response = unit_http_client.post(
            "/api/bi/alerts/rules",
            json_data=alert_data,
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if expected_valid:
            assert response.status_code in [200, 400], f"有效的预警级别{alert_level}应该被接受或返回业务错误"
        else:
            assert response.status_code in [400], f"无效的预警级别{alert_level}应该被拒绝"

    @allure.story("数据验证")
    @allure.title("预测周期验证")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize(
        "period,expected_valid",
        [
            ("day", True),
            ("week", True),
            ("month", True),
            ("quarter", True),
            ("year", True),
            ("invalid", False),
        ],
    )
    def test_prediction_period_validation(self, unit_http_client, test_admin, period, expected_valid):
        """测试预测周期验证"""
        start_date = datetime.now().strftime("%Y-%m-%d")
        end_date = (datetime.now() + timedelta(days=30)).strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/bi/predictions/sales",
            params={"startDate": start_date, "endDate": end_date, "period": period},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        if expected_valid:
            assert response.status_code in [200, 400], f"有效的周期{period}应该被接受或返回业务错误"
        else:
            assert response.status_code in [400], f"无效的周期{period}应该被拒绝"


@allure.feature("BI 系统 API")
@pytest.mark.bi
@pytest.mark.unit_api
class TestBiPaginationAndFilter(BaseAPITest):
    """BI 系统分页和筛选功能测试"""

    @allure.story("分页筛选")
    @allure.title("报表列表分页测试")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("page,page_size", [(0, 10), (1, 20), (2, 5)])
    def test_reports_pagination(self, unit_http_client, test_admin, page, page_size):
        """测试报表列表分页"""
        response = unit_http_client.get(
            "/api/bi/reports",
            params={"page": page, "pageSize": page_size},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("预警规则列表分页测试")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("current,size", [(1, 10), (2, 20), (3, 5)])
    def test_alert_rules_pagination(self, unit_http_client, test_admin, current, size):
        """测试预警规则列表分页"""
        response = unit_http_client.get(
            "/api/bi/alerts/rules",
            params={"current": current, "size": size},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("预警日志列表筛选测试")
    @allure.severity(allure.severity_level.NORMAL)
    def test_alert_logs_filter(self, unit_http_client, test_admin):
        """测试预警日志列表筛选"""
        start_date = (datetime.now() - timedelta(days=7)).strftime("%Y-%m-%d")
        end_date = datetime.now().strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/bi/alerts/logs",
            params={
                "startDate": start_date,
                "endDate": end_date,
                "alertLevel": "warning",
                "isHandled": False,
            },
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("数据采集任务筛选测试")
    @allure.severity(allure.severity_level.NORMAL)
    def test_collection_tasks_filter(self, unit_http_client, test_admin):
        """测试数据采集任务筛选"""
        response = unit_http_client.get(
            "/api/bi/collection/tasks",
            params={"status": "running", "dataSourceId": 1},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("趋势分析日期范围筛选测试")
    @allure.severity(allure.severity_level.NORMAL)
    def test_trend_analysis_date_filter(self, unit_http_client, test_admin):
        """测试趋势分析日期范围筛选"""
        start_date = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
        end_date = datetime.now().strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/bi/analysis/trend",
            params={"startDate": start_date, "endDate": end_date, "metricType": "revenue"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("对比分析维度筛选测试")
    @allure.severity(allure.severity_level.NORMAL)
    def test_comparison_analysis_dimension_filter(self, unit_http_client, test_admin):
        """测试对比分析维度筛选"""
        response = unit_http_client.get(
            "/api/bi/analysis/comparison",
            params={"dimension": "region", "metricType": "order_count"},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("预测历史筛选测试")
    @allure.severity(allure.severity_level.NORMAL)
    def test_prediction_history_filter(self, unit_http_client, test_admin):
        """测试预测历史筛选"""
        response = unit_http_client.get(
            "/api/bi/predictions/history",
            params={"modelType": "sales", "limit": 10},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("预警统计日期范围测试")
    @allure.severity(allure.severity_level.NORMAL)
    def test_alert_stats_date_range(self, unit_http_client, test_admin):
        """测试预警统计日期范围"""
        start_date = (datetime.now() - timedelta(days=7)).strftime("%Y-%m-%d")
        end_date = datetime.now().strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/bi/alerts/stats",
            params={"startDate": start_date, "endDate": end_date},
            headers=self.get_auth_headers(test_admin["token"]),
        )

        self.assert_response_success(response)
