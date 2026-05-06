"""
CRM 系统相关测试数据 Fixtures

提供 CRM（客户关系管理）系统测试数据的创建、管理和清理功能。
"""

from datetime import datetime, timedelta
from decimal import Decimal
from typing import Any, Dict, List

import pytest

from tests.testdata.data_builder import TestDataBuilder
from tests.testdata.data_cleanup import cleanup_by_condition
from tests.testdata.data_manager import TestDataManager


@pytest.fixture(scope="function")
def test_crm_customer() -> Dict[str, Any]:
    """
    创建 CRM 客户测试数据（function 作用域）

    每个测试函数都会创建一个新的 CRM 客户记录。

    Returns:
        Dict[str, Any]: 客户数据字典

    使用示例:
        def test_customer_management(test_crm_customer):
            assert test_crm_customer['name'] is not None
            assert test_crm_customer['email'] is not None
    """
    builder = TestDataBuilder()
    customer_data = {
        "name": builder._generate_unique_string("customer"),
        "email": builder._generate_email("customer"),
        "phone": builder._generate_phone(),
        "company": "测试公司",
        "position": "经理",
        "source": "website",
        "level": "A",
        "status": "active",
        "owner_id": 1,
        "owner_name": "客户经理",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return customer_data


@pytest.fixture(scope="function")
def test_crm_lead() -> Dict[str, Any]:
    """
    创建 CRM 线索测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 线索数据字典

    使用示例:
        def test_lead_creation(test_crm_lead):
            assert test_crm_lead['name'] is not None
            assert test_crm_lead['status'] == 'new'
    """
    builder = TestDataBuilder()
    lead_data = {
        "name": builder._generate_unique_string("lead"),
        "email": builder._generate_email("lead"),
        "phone": builder._generate_phone(),
        "company": "潜在客户公司",
        "source": "advertisement",
        "interest_level": "medium",
        "status": "new",
        "owner_id": 1,
        "owner_name": "销售专员",
        "description": "潜在客户线索",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return lead_data


@pytest.fixture(scope="function")
def test_crm_opportunity() -> Dict[str, Any]:
    """
    创建 CRM 商机测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 商机数据字典

    使用示例:
        def test_opportunity_management(test_crm_opportunity):
            assert test_crm_opportunity['title'] is not None
            assert test_crm_opportunity['amount'] > 0
    """
    builder = TestDataBuilder()
    opportunity_data = {
        "title": builder._generate_unique_string("opportunity"),
        "description": "商机描述",
        "customer_id": 1,
        "customer_name": "客户名称",
        "amount": Decimal("50000.00"),
        "stage": "discovery",
        "probability": 30,
        "expected_close_date": (datetime.now() + timedelta(days=30)).strftime("%Y-%m-%d"),
        "owner_id": 1,
        "owner_name": "销售专员",
        "status": "open",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return opportunity_data


@pytest.fixture(scope="function")
def test_crm_contact() -> Dict[str, Any]:
    """
    创建 CRM 联系人测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 联系人数据字典

    使用示例:
        def test_contact_creation(test_crm_contact):
            assert test_crm_contact['name'] is not None
            assert test_crm_contact['customer_id'] is not None
    """
    builder = TestDataBuilder()
    contact_data = {
        "name": builder._generate_unique_string("contact"),
        "email": builder._generate_email("contact"),
        "phone": builder._generate_phone(),
        "customer_id": 1,
        "position": "联系人职位",
        "department": "部门名称",
        "is_primary": True,
        "status": "active",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return contact_data


@pytest.fixture(scope="function")
def test_crm_customer_batch() -> List[Dict[str, Any]]:
    """
    批量创建 CRM 客户测试数据（function 作用域）

    Returns:
        List[Dict[str, Any]]: 客户数据列表

    使用示例:
        def test_customer_batch(test_crm_customer_batch):
            assert len(test_crm_customer_batch) == 5
    """
    builder = TestDataBuilder()
    customers = []
    levels = ["A", "B", "C", "D"]
    sources = ["website", "referral", "advertisement", "exhibition"]

    for i in range(5):
        customers.append(
            {
                "name": f"客户_{i + 1}",
                "email": f"customer{i + 1}@example.com",
                "phone": builder._generate_phone(),
                "company": f"客户公司_{i + 1}",
                "level": levels[i % 4],
                "source": sources[i % 4],
                "status": "active",
                "owner_id": 1,
            }
        )
    return customers


@pytest.fixture(scope="function")
def test_crm_lead_batch() -> List[Dict[str, Any]]:
    """
    批量创建 CRM 线索测试数据（function 作用域）

    Returns:
        List[Dict[str, Any]]: 线索数据列表

    使用示例:
        def test_lead_batch(test_crm_lead_batch):
            assert len(test_crm_lead_batch) == 10
    """
    builder = TestDataBuilder()
    leads = []
    statuses = ["new", "contacted", "qualified", "unqualified"]
    interest_levels = ["low", "medium", "high"]

    for i in range(10):
        leads.append(
            {
                "name": f"线索_{i + 1}",
                "email": f"lead{i + 1}@example.com",
                "phone": builder._generate_phone(),
                "company": f"线索公司_{i + 1}",
                "source": "website",
                "interest_level": interest_levels[i % 3],
                "status": statuses[i % 4],
                "owner_id": (i % 3) + 1,
            }
        )
    return leads


@pytest.fixture(scope="function")
def test_crm_new_lead() -> Dict[str, Any]:
    """
    创建新建状态 CRM 线索（function 作用域）

    Returns:
        Dict[str, Any]: 新建线索数据字典
    """
    builder = TestDataBuilder()
    lead_data = {
        "name": builder._generate_unique_string("new_lead"),
        "email": builder._generate_email("new_lead"),
        "phone": builder._generate_phone(),
        "company": "新客户公司",
        "source": "website",
        "interest_level": "low",
        "status": "new",
        "owner_id": 1,
        "description": "新建线索",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return lead_data


@pytest.fixture(scope="function")
def test_crm_contacted_lead() -> Dict[str, Any]:
    """
    创建已联系状态 CRM 线索（function 作用域）

    Returns:
        Dict[str, Any]: 已联系线索数据字典
    """
    builder = TestDataBuilder()
    lead_data = {
        "name": builder._generate_unique_string("contacted_lead"),
        "email": builder._generate_email("contacted_lead"),
        "phone": builder._generate_phone(),
        "company": "已联系公司",
        "source": "referral",
        "interest_level": "medium",
        "status": "contacted",
        "owner_id": 1,
        "contacted_at": (datetime.now() - timedelta(days=2)).strftime("%Y-%m-%d"),
        "contact_notes": "已初步联系，客户有兴趣",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return lead_data


@pytest.fixture(scope="function")
def test_crm_qualified_lead() -> Dict[str, Any]:
    """
    创建已确认 CRM 线索（function 作用域）

    Returns:
        Dict[str, Any]: 已确认线索数据字典
    """
    builder = TestDataBuilder()
    lead_data = {
        "name": builder._generate_unique_string("qualified_lead"),
        "email": builder._generate_email("qualified_lead"),
        "phone": builder._generate_phone(),
        "company": "已确认公司",
        "source": "exhibition",
        "interest_level": "high",
        "status": "qualified",
        "owner_id": 1,
        "budget": Decimal("100000.00"),
        "requirement": "明确的需求描述",
        "qualified_at": (datetime.now() - timedelta(days=5)).strftime("%Y-%m-%d"),
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return lead_data


@pytest.fixture(scope="function")
def test_crm_vip_customer() -> Dict[str, Any]:
    """
    创建 CRM VIP 客户测试数据（function 作用域）

    Returns:
        Dict[str, Any]: VIP 客户数据字典
    """
    builder = TestDataBuilder()
    customer_data = {
        "name": builder._generate_unique_string("vip_customer"),
        "email": builder._generate_email("vip"),
        "phone": builder._generate_phone(),
        "company": "VIP 大客户公司",
        "position": "CEO",
        "source": "referral",
        "level": "S",
        "status": "active",
        "owner_id": 1,
        "owner_name": "大客户经理",
        "vip_since": (datetime.now() - timedelta(days=365)).strftime("%Y-%m-%d"),
        "total_consumption": Decimal("500000.00"),
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return customer_data


@pytest.fixture(scope="function")
def test_crm_inactive_customer() -> Dict[str, Any]:
    """
    创建 CRM 非活跃客户测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 非活跃客户数据字典
    """
    builder = TestDataBuilder()
    customer_data = {
        "name": builder._generate_unique_string("inactive_customer"),
        "email": builder._generate_email("inactive"),
        "phone": builder._generate_phone(),
        "company": "非活跃客户公司",
        "source": "website",
        "level": "C",
        "status": "inactive",
        "owner_id": 1,
        "last_contact_date": (datetime.now() - timedelta(days=180)).strftime("%Y-%m-%d"),
        "inactive_reason": "长期未联系",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return customer_data


@pytest.fixture(scope="function")
def test_crm_discovery_opportunity() -> Dict[str, Any]:
    """
    创建初步接触阶段 CRM 商机（function 作用域）

    Returns:
        Dict[str, Any]: 初步接触阶段商机数据字典
    """
    builder = TestDataBuilder()
    opportunity_data = {
        "title": builder._generate_unique_string("discovery_opp"),
        "description": "初步接触的商机",
        "customer_id": 1,
        "amount": Decimal("30000.00"),
        "stage": "discovery",
        "probability": 20,
        "expected_close_date": (datetime.now() + timedelta(days=45)).strftime("%Y-%m-%d"),
        "owner_id": 1,
        "status": "open",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return opportunity_data


@pytest.fixture(scope="function")
def test_crm_proposal_opportunity() -> Dict[str, Any]:
    """
    创建方案阶段 CRM 商机（function 作用域）

    Returns:
        Dict[str, Any]: 方案阶段商机数据字典
    """
    builder = TestDataBuilder()
    opportunity_data = {
        "title": builder._generate_unique_string("proposal_opp"),
        "description": "方案阶段的商机",
        "customer_id": 1,
        "amount": Decimal("80000.00"),
        "stage": "proposal",
        "probability": 50,
        "expected_close_date": (datetime.now() + timedelta(days=20)).strftime("%Y-%m-%d"),
        "owner_id": 1,
        "status": "open",
        "proposal_sent_date": (datetime.now() - timedelta(days=5)).strftime("%Y-%m-%d"),
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return opportunity_data


@pytest.fixture(scope="function")
def test_crm_negotiation_opportunity() -> Dict[str, Any]:
    """
    创建谈判阶段 CRM 商机（function 作用域）

    Returns:
        Dict[str, Any]: 谈判阶段商机数据字典
    """
    builder = TestDataBuilder()
    opportunity_data = {
        "title": builder._generate_unique_string("negotiation_opp"),
        "description": "谈判阶段的商机",
        "customer_id": 1,
        "amount": Decimal("120000.00"),
        "stage": "negotiation",
        "probability": 70,
        "expected_close_date": (datetime.now() + timedelta(days=10)).strftime("%Y-%m-%d"),
        "owner_id": 1,
        "status": "open",
        "negotiation_notes": "价格谈判中",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return opportunity_data


@pytest.fixture(scope="function")
def test_crm_won_opportunity() -> Dict[str, Any]:
    """
    创建已赢单 CRM 商机（function 作用域）

    Returns:
        Dict[str, Any]: 已赢单商机数据字典
    """
    builder = TestDataBuilder()
    opportunity_data = {
        "title": builder._generate_unique_string("won_opp"),
        "description": "已赢单的商机",
        "customer_id": 1,
        "amount": Decimal("95000.00"),
        "stage": "closed_won",
        "probability": 100,
        "expected_close_date": (datetime.now() - timedelta(days=5)).strftime("%Y-%m-%d"),
        "actual_close_date": (datetime.now() - timedelta(days=5)).strftime("%Y-%m-%d"),
        "owner_id": 1,
        "status": "won",
        "won_reason": "方案优势明显",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return opportunity_data


@pytest.fixture(scope="function")
def test_crm_lost_opportunity() -> Dict[str, Any]:
    """
    创建已输单 CRM 商机（function 作用域）

    Returns:
        Dict[str, Any]: 已输单商机数据字典
    """
    builder = TestDataBuilder()
    opportunity_data = {
        "title": builder._generate_unique_string("lost_opp"),
        "description": "已输单的商机",
        "customer_id": 1,
        "amount": Decimal("60000.00"),
        "stage": "closed_lost",
        "probability": 0,
        "expected_close_date": (datetime.now() - timedelta(days=10)).strftime("%Y-%m-%d"),
        "actual_close_date": (datetime.now() - timedelta(days=10)).strftime("%Y-%m-%d"),
        "owner_id": 1,
        "status": "lost",
        "lost_reason": "价格竞争力不足",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return opportunity_data


@pytest.fixture(scope="function")
def test_crm_customer_with_cleanup(db_connection, test_crm_customer) -> Dict[str, Any]:
    """
    创建 CRM 客户并自动清理（function 作用域）

    Args:
        db_connection: 数据库连接 fixture
        test_crm_customer: 测试客户 fixture

    Returns:
        Dict[str, Any]: 客户数据字典
    """
    yield test_crm_customer

    if db_connection and "id" in test_crm_customer:
        cleanup_by_condition("customer", f"id = {test_crm_customer['id']}", db_connection)


@pytest.fixture(scope="function")
def test_crm_data_manager() -> TestDataManager:
    """
    获取 CRM 数据管理器（function 作用域）

    Returns:
        TestDataManager: 数据管理器实例

    使用示例:
        def test_complex_crm_scenario(test_crm_data_manager):
            customer = test_crm_data_manager.prepare_test_data('crm_customer')
            test_crm_data_manager.cleanup_all_test_data()
    """
    manager = TestDataManager()
    return manager


@pytest.fixture(scope="function")
def test_crm_builder() -> TestDataBuilder:
    """
    获取 CRM 数据构建器（function 作用域）

    Returns:
        TestDataBuilder: 数据构建器实例

    使用示例:
        def test_custom_crm_data(test_crm_builder):
            customer = {
                'name': 'custom_customer',
                'level': 'A',
                'status': 'active'
            }
            assert customer['level'] == 'A'
    """
    return TestDataBuilder()


@pytest.fixture(scope="function")
def test_crm_follow_up() -> Dict[str, Any]:
    """
    创建 CRM 跟进记录测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 跟进记录数据字典
    """
    builder = TestDataBuilder()
    follow_up_data = {
        "customer_id": 1,
        "lead_id": None,
        "opportunity_id": None,
        "follow_up_type": "call",
        "content": "电话跟进记录",
        "next_follow_up_date": (datetime.now() + timedelta(days=7)).strftime("%Y-%m-%d"),
        "owner_id": 1,
        "owner_name": "跟进人",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return follow_up_data


@pytest.fixture(scope="function")
def test_crm_activity() -> Dict[str, Any]:
    """
    创建 CRM 活动记录测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 活动记录数据字典
    """
    builder = TestDataBuilder()
    activity_data = {
        "customer_id": 1,
        "activity_type": "meeting",
        "title": builder._generate_unique_string("activity"),
        "description": "客户活动记录",
        "start_time": datetime.now().isoformat(),
        "end_time": (datetime.now() + timedelta(hours=2)).isoformat(),
        "location": "会议室",
        "participants": ["客户代表", "销售经理"],
        "status": "completed",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return activity_data


@pytest.fixture(scope="function")
def test_crm_contract() -> Dict[str, Any]:
    """
    创建 CRM 合同测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 合同数据字典
    """
    builder = TestDataBuilder()
    contract_data = {
        "contract_no": builder._generate_unique_string("CNT", length=8).upper(),
        "customer_id": 1,
        "customer_name": "客户名称",
        "opportunity_id": 1,
        "amount": Decimal("150000.00"),
        "type": "sales",
        "status": "draft",
        "start_date": datetime.now().strftime("%Y-%m-%d"),
        "end_date": (datetime.now() + timedelta(days=365)).strftime("%Y-%m-%d"),
        "owner_id": 1,
        "description": "销售合同",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return contract_data
