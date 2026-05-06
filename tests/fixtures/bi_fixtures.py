"""
BI 系统相关测试数据 Fixtures

提供 BI（商业智能）系统测试数据的创建、管理和清理功能。
"""

from datetime import datetime, timedelta
from decimal import Decimal
from typing import Any, Dict, List

import pytest

from tests.testdata.data_builder import TestDataBuilder
from tests.testdata.data_cleanup import cleanup_by_condition
from tests.testdata.data_manager import TestDataManager


@pytest.fixture(scope="function")
def test_bi_report() -> Dict[str, Any]:
    """
    创建 BI 报表测试数据（function 作用域）

    每个测试函数都会创建一个新的 BI 报表记录。

    Returns:
        Dict[str, Any]: 报表数据字典

    使用示例:
        def test_report_creation(test_bi_report):
            assert test_bi_report['name'] is not None
            assert test_bi_report['type'] in ['daily', 'weekly', 'monthly']
    """
    builder = TestDataBuilder()
    report_data = {
        "name": builder._generate_unique_string("report"),
        "code": builder._generate_unique_string("RPT", length=6).upper(),
        "description": "这是一个测试报表",
        "type": "daily",
        "category": "sales",
        "owner_id": 1,
        "owner_name": "报表负责人",
        "data_source": "database",
        "refresh_frequency": "daily",
        "last_refresh_time": (datetime.now() - timedelta(hours=1)).isoformat(),
        "status": "active",
        "is_public": True,
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return report_data


@pytest.fixture(scope="function")
def test_bi_dashboard() -> Dict[str, Any]:
    """
    创建 BI 仪表盘测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 仪表盘数据字典

    使用示例:
        def test_dashboard_creation(test_bi_dashboard):
            assert test_bi_dashboard['name'] is not None
            assert test_bi_dashboard['layout'] is not None
    """
    builder = TestDataBuilder()
    dashboard_data = {
        "name": builder._generate_unique_string("dashboard"),
        "code": builder._generate_unique_string("DASH", length=6).upper(),
        "description": "测试仪表盘",
        "owner_id": 1,
        "owner_name": "仪表盘负责人",
        "layout": {
            "rows": 3,
            "cols": 4,
            "widgets": [
                {"id": 1, "type": "chart", "position": {"row": 0, "col": 0, "width": 2, "height": 1}},
                {"id": 2, "type": "table", "position": {"row": 1, "col": 0, "width": 4, "height": 2}},
            ],
        },
        "status": "active",
        "is_public": True,
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return dashboard_data


@pytest.fixture(scope="function")
def test_bi_chart() -> Dict[str, Any]:
    """
    创建 BI 图表测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 图表数据字典

    使用示例:
        def test_chart_creation(test_bi_chart):
            assert test_bi_chart['name'] is not None
            assert test_bi_chart['chart_type'] in ['bar', 'line', 'pie']
    """
    builder = TestDataBuilder()
    chart_data = {
        "name": builder._generate_unique_string("chart"),
        "code": builder._generate_unique_string("CHT", length=6).upper(),
        "description": "测试图表",
        "chart_type": "bar",
        "data_source": "sales_data",
        "x_axis": "date",
        "y_axis": "amount",
        "dimensions": ["region", "product"],
        "metrics": ["total_sales", "order_count"],
        "filter_conditions": {"date_range": "last_30_days", "status": "completed"},
        "config": {"show_legend": True, "show_grid": True, "color_scheme": "default"},
        "status": "active",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return chart_data


@pytest.fixture(scope="function")
def test_bi_data_source() -> Dict[str, Any]:
    """
    创建 BI 数据源测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 数据源数据字典

    使用示例:
        def test_data_source_creation(test_bi_data_source):
            assert test_bi_data_source['name'] is not None
            assert test_bi_data_source['type'] in ['mysql', 'postgresql', 'api']
    """
    builder = TestDataBuilder()
    data_source_data = {
        "name": builder._generate_unique_string("datasource"),
        "code": builder._generate_unique_string("DS", length=4).upper(),
        "description": "测试数据源",
        "type": "mysql",
        "host": "localhost",
        "port": 3306,
        "database": "petshop",
        "username": "bi_user",
        "password": "encrypted_password",
        "connection_string": "mysql://localhost:3306/petshop",
        "status": "active",
        "last_test_time": (datetime.now() - timedelta(days=1)).isoformat(),
        "test_result": "success",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return data_source_data


@pytest.fixture(scope="function")
def test_bi_report_batch() -> List[Dict[str, Any]]:
    """
    批量创建 BI 报表测试数据（function 作用域）

    Returns:
        List[Dict[str, Any]]: 报表数据列表

    使用示例:
        def test_report_batch(test_bi_report_batch):
            assert len(test_bi_report_batch) == 5
    """
    builder = TestDataBuilder()
    reports = []
    types = ["daily", "weekly", "monthly", "quarterly", "yearly"]
    categories = ["sales", "inventory", "customer", "finance", "operation"]

    for i in range(5):
        reports.append(
            {
                "name": f"测试报表_{i + 1}",
                "code": f"RPT{i+1:06d}",
                "description": f"报表描述_{i + 1}",
                "type": types[i],
                "category": categories[i],
                "owner_id": 1,
                "refresh_frequency": "daily",
                "status": "active",
                "is_public": i % 2 == 0,
            }
        )
    return reports


@pytest.fixture(scope="function")
def test_bi_daily_report() -> Dict[str, Any]:
    """
    创建 BI 日报表测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 日报表数据字典
    """
    builder = TestDataBuilder()
    report_data = {
        "name": builder._generate_unique_string("daily_report"),
        "code": builder._generate_unique_string("DRPT", length=6).upper(),
        "description": "每日销售报表",
        "type": "daily",
        "category": "sales",
        "owner_id": 1,
        "data_source": "sales_database",
        "refresh_frequency": "daily",
        "schedule_time": "08:00",
        "recipients": ["manager@example.com", "director@example.com"],
        "status": "active",
        "is_public": True,
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return report_data


@pytest.fixture(scope="function")
def test_bi_weekly_report() -> Dict[str, Any]:
    """
    创建 BI 周报表测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 周报表数据字典
    """
    builder = TestDataBuilder()
    report_data = {
        "name": builder._generate_unique_string("weekly_report"),
        "code": builder._generate_unique_string("WRPT", length=6).upper(),
        "description": "每周运营报表",
        "type": "weekly",
        "category": "operation",
        "owner_id": 1,
        "data_source": "operation_database",
        "refresh_frequency": "weekly",
        "schedule_day": "monday",
        "schedule_time": "09:00",
        "recipients": ["ceo@example.com", "coo@example.com"],
        "status": "active",
        "is_public": False,
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return report_data


@pytest.fixture(scope="function")
def test_bi_monthly_report() -> Dict[str, Any]:
    """
    创建 BI 月报表测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 月报表数据字典
    """
    builder = TestDataBuilder()
    report_data = {
        "name": builder._generate_unique_string("monthly_report"),
        "code": builder._generate_unique_string("MRPT", length=6).upper(),
        "description": "每月财务报表",
        "type": "monthly",
        "category": "finance",
        "owner_id": 1,
        "data_source": "finance_database",
        "refresh_frequency": "monthly",
        "schedule_day": 1,
        "schedule_time": "10:00",
        "recipients": ["cfo@example.com", "finance@example.com"],
        "status": "active",
        "is_public": False,
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return report_data


@pytest.fixture(scope="function")
def test_bi_bar_chart() -> Dict[str, Any]:
    """
    创建 BI 柱状图测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 柱状图数据字典
    """
    builder = TestDataBuilder()
    chart_data = {
        "name": builder._generate_unique_string("bar_chart"),
        "code": builder._generate_unique_string("BCHT", length=6).upper(),
        "description": "销售柱状图",
        "chart_type": "bar",
        "data_source": "sales_data",
        "x_axis": "product_name",
        "y_axis": "sales_amount",
        "dimensions": ["category"],
        "metrics": ["total_sales", "profit"],
        "config": {"orientation": "vertical", "show_value": True, "color_scheme": "blue"},
        "status": "active",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return chart_data


@pytest.fixture(scope="function")
def test_bi_line_chart() -> Dict[str, Any]:
    """
    创建 BI 折线图测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 折线图数据字典
    """
    builder = TestDataBuilder()
    chart_data = {
        "name": builder._generate_unique_string("line_chart"),
        "code": builder._generate_unique_string("LCHT", length=6).upper(),
        "description": "趋势折线图",
        "chart_type": "line",
        "data_source": "trend_data",
        "x_axis": "date",
        "y_axis": "value",
        "dimensions": ["region"],
        "metrics": ["daily_sales"],
        "config": {"show_points": True, "smooth": True, "color_scheme": "green"},
        "status": "active",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return chart_data


@pytest.fixture(scope="function")
def test_bi_pie_chart() -> Dict[str, Any]:
    """
    创建 BI 饼图测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 饼图数据字典
    """
    builder = TestDataBuilder()
    chart_data = {
        "name": builder._generate_unique_string("pie_chart"),
        "code": builder._generate_unique_string("PCHT", length=6).upper(),
        "description": "占比饼图",
        "chart_type": "pie",
        "data_source": "distribution_data",
        "dimension": "category",
        "metric": "percentage",
        "dimensions": ["product_category"],
        "metrics": ["sales_ratio"],
        "config": {"show_percentage": True, "show_legend": True, "color_scheme": "rainbow"},
        "status": "active",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return chart_data


@pytest.fixture(scope="function")
def test_bi_kpi_indicator() -> Dict[str, Any]:
    """
    创建 BI KPI 指标测试数据（function 作用域）

    Returns:
        Dict[str, Any]: KPI 指标数据字典
    """
    builder = TestDataBuilder()
    kpi_data = {
        "name": builder._generate_unique_string("kpi"),
        "code": builder._generate_unique_string("KPI", length=6).upper(),
        "description": "关键绩效指标",
        "category": "sales",
        "definition": "销售额 / 目标销售额 * 100%",
        "target_value": Decimal("1000000.00"),
        "actual_value": Decimal("850000.00"),
        "unit": "元",
        "calculation_frequency": "daily",
        "warning_threshold": Decimal("80.00"),
        "critical_threshold": Decimal("60.00"),
        "current_value": Decimal("85.00"),
        "status": "active",
        "owner_id": 1,
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return kpi_data


@pytest.fixture(scope="function")
def test_bi_sales_kpi() -> Dict[str, Any]:
    """
    创建 BI 销售 KPI 测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 销售 KPI 数据字典
    """
    builder = TestDataBuilder()
    kpi_data = {
        "name": "销售完成率",
        "code": "KPI_SALES_001",
        "description": "月度销售目标完成率",
        "category": "sales",
        "definition": "实际销售额 / 计划销售额 * 100%",
        "target_value": Decimal("100.00"),
        "actual_value": Decimal("92.50"),
        "unit": "%",
        "calculation_frequency": "monthly",
        "warning_threshold": Decimal("80.00"),
        "critical_threshold": Decimal("60.00"),
        "current_value": Decimal("92.50"),
        "trend": "up",
        "status": "active",
        "owner_id": 1,
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return kpi_data


@pytest.fixture(scope="function")
def test_bi_dashboard_with_cleanup(db_connection, test_bi_dashboard) -> Dict[str, Any]:
    """
    创建 BI 仪表盘并自动清理（function 作用域）

    Args:
        db_connection: 数据库连接 fixture
        test_bi_dashboard: 测试仪表盘 fixture

    Returns:
        Dict[str, Any]: 仪表盘数据字典
    """
    yield test_bi_dashboard

    if db_connection and "id" in test_bi_dashboard:
        cleanup_by_condition("dashboard", f"id = {test_bi_dashboard['id']}", db_connection)


@pytest.fixture(scope="function")
def test_bi_data_manager() -> TestDataManager:
    """
    获取 BI 数据管理器（function 作用域）

    Returns:
        TestDataManager: 数据管理器实例

    使用示例:
        def test_complex_bi_scenario(test_bi_data_manager):
            report = test_bi_data_manager.prepare_test_data('bi_report')
            test_bi_data_manager.cleanup_all_test_data()
    """
    manager = TestDataManager()
    return manager


@pytest.fixture(scope="function")
def test_bi_builder() -> TestDataBuilder:
    """
    获取 BI 数据构建器（function 作用域）

    Returns:
        TestDataBuilder: 数据构建器实例

    使用示例:
        def test_custom_bi_data(test_bi_builder):
            report = {
                'name': 'custom_report',
                'type': 'daily',
                'status': 'active'
            }
            assert report['type'] == 'daily'
    """
    return TestDataBuilder()


@pytest.fixture(scope="function")
def test_bi_etl_job() -> Dict[str, Any]:
    """
    创建 BI ETL 任务测试数据（function 作用域）

    Returns:
        Dict[str, Any]: ETL 任务数据字典
    """
    builder = TestDataBuilder()
    etl_data = {
        "job_name": builder._generate_unique_string("etl_job"),
        "job_code": builder._generate_unique_string("ETL", length=6).upper(),
        "description": "ETL 数据抽取任务",
        "source_type": "mysql",
        "source_config": {"host": "localhost", "database": "source_db", "table": "orders"},
        "target_type": "postgresql",
        "target_config": {"host": "localhost", "database": "dw_db", "table": "fact_orders"},
        "schedule_type": "cron",
        "schedule_expression": "0 2 * * *",
        "last_run_time": (datetime.now() - timedelta(hours=24)).isoformat(),
        "last_run_status": "success",
        "next_run_time": (datetime.now() + timedelta(hours=1)).isoformat(),
        "status": "active",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return etl_data


@pytest.fixture(scope="function")
def test_bi_data_warehouse_table() -> Dict[str, Any]:
    """
    创建 BI 数据仓库表测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 数据仓库表数据字典
    """
    builder = TestDataBuilder()
    table_data = {
        "table_name": builder._generate_unique_string("dw_table"),
        "table_code": builder._generate_unique_string("DWT", length=6).upper(),
        "description": "数据仓库表",
        "table_type": "fact",
        "schema_name": "dw_sales",
        "columns": [
            {"name": "id", "type": "bigint", "nullable": False, "is_primary_key": True},
            {"name": "order_id", "type": "varchar(50)", "nullable": False},
            {"name": "amount", "type": "decimal(18,2)", "nullable": False},
            {"name": "create_time", "type": "timestamp", "nullable": False},
        ],
        "partition_key": "create_time",
        "partition_type": "range",
        "retention_days": 365,
        "row_count": 1000000,
        "size_mb": 512,
        "last_update_time": (datetime.now() - timedelta(hours=1)).isoformat(),
        "status": "active",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return table_data


@pytest.fixture(scope="function")
def test_bi_user_access() -> Dict[str, Any]:
    """
    创建 BI 用户访问权限测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 用户访问权限数据字典
    """
    builder = TestDataBuilder()
    access_data = {
        "user_id": 1,
        "user_name": "测试用户",
        "resource_type": "report",
        "resource_id": 1,
        "resource_name": "测试报表",
        "permissions": ["view", "export", "share"],
        "granted_by": 1,
        "granted_by_name": "管理员",
        "grant_date": datetime.now().strftime("%Y-%m-%d"),
        "expiry_date": (datetime.now() + timedelta(days=365)).strftime("%Y-%m-%d"),
        "status": "active",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return access_data


@pytest.fixture(scope="function")
def test_bi_alert_rule() -> Dict[str, Any]:
    """
    创建 BI 预警规则测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 预警规则数据字典
    """
    builder = TestDataBuilder()
    alert_data = {
        "rule_name": builder._generate_unique_string("alert"),
        "rule_code": builder._generate_unique_string("ALT", length=6).upper(),
        "description": "销售预警规则",
        "kpi_id": 1,
        "kpi_name": "销售完成率",
        "condition_type": "less_than",
        "threshold_value": Decimal("70.00"),
        "check_frequency": "hourly",
        "notification_channels": ["email", "sms", "dingtalk"],
        "recipients": ["manager@example.com", "supervisor@example.com"],
        "message_template": "销售完成率低于 70%，请及时关注！",
        "status": "active",
        "last_trigger_time": None,
        "trigger_count": 0,
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return alert_data
