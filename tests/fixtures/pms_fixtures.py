"""
PMS 系统相关测试数据 Fixtures

提供 PMS（项目管理系统）测试数据的创建、管理和清理功能。
"""

from datetime import datetime, timedelta
from decimal import Decimal
from typing import Any, Dict, List

import pytest

from tests.testdata.data_builder import TestDataBuilder
from tests.testdata.data_cleanup import cleanup_by_condition
from tests.testdata.data_manager import TestDataManager


@pytest.fixture(scope="function")
def test_pms_project() -> Dict[str, Any]:
    """
    创建 PMS 项目测试数据（function 作用域）

    每个测试函数都会创建一个新的 PMS 项目记录。

    Returns:
        Dict[str, Any]: 项目数据字典

    使用示例:
        def test_project_management(test_pms_project):
            assert test_pms_project['name'] is not None
            assert test_pms_project['status'] in ['planning', 'active', 'completed']
    """
    builder = TestDataBuilder()
    project_data = {
        "name": builder._generate_unique_string("project"),
        "code": builder._generate_unique_string("PRJ", length=6).upper(),
        "description": "这是一个测试项目描述",
        "manager_id": 1,
        "manager_name": "项目经理",
        "start_date": datetime.now().strftime("%Y-%m-%d"),
        "end_date": (datetime.now() + timedelta(days=90)).strftime("%Y-%m-%d"),
        "budget": Decimal("100000.00"),
        "status": "planning",
        "priority": "high",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return project_data


@pytest.fixture(scope="function")
def test_pms_task() -> Dict[str, Any]:
    """
    创建 PMS 任务测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 任务数据字典

    使用示例:
        def test_task_creation(test_pms_task):
            assert test_pms_task['title'] is not None
            assert test_pms_task['status'] == 'todo'
    """
    builder = TestDataBuilder()
    task_data = {
        "title": builder._generate_unique_string("task"),
        "description": "这是一个测试任务描述",
        "project_id": 1,
        "assignee_id": 1,
        "assignee_name": "任务负责人",
        "priority": "medium",
        "status": "todo",
        "start_date": datetime.now().strftime("%Y-%m-%d"),
        "due_date": (datetime.now() + timedelta(days=7)).strftime("%Y-%m-%d"),
        "estimated_hours": 8.0,
        "actual_hours": 0.0,
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return task_data


@pytest.fixture(scope="function")
def test_pms_member() -> Dict[str, Any]:
    """
    创建 PMS 项目成员测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 项目成员数据字典

    使用示例:
        def test_member_management(test_pms_member):
            assert test_pms_member['name'] is not None
            assert test_pms_member['role'] is not None
    """
    builder = TestDataBuilder()
    member_data = {
        "name": builder._generate_unique_string("member"),
        "email": builder._generate_email("member"),
        "phone": builder._generate_phone(),
        "role": "developer",
        "project_id": 1,
        "join_date": datetime.now().strftime("%Y-%m-%d"),
        "status": "active",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return member_data


@pytest.fixture(scope="function")
def test_pms_project_batch() -> List[Dict[str, Any]]:
    """
    批量创建 PMS 项目测试数据（function 作用域）

    Returns:
        List[Dict[str, Any]]: 项目数据列表

    使用示例:
        def test_project_batch(test_pms_project_batch):
            assert len(test_pms_project_batch) == 5
    """
    builder = TestDataBuilder()
    projects = []
    statuses = ["planning", "active", "completed"]
    priorities = ["low", "medium", "high"]

    for i in range(5):
        projects.append(
            {
                "name": f"测试项目_{i + 1}",
                "code": f"PRJ{i+1:06d}",
                "description": f"项目描述_{i + 1}",
                "manager_id": 1,
                "start_date": datetime.now().strftime("%Y-%m-%d"),
                "end_date": (datetime.now() + timedelta(days=30 * (i + 1))).strftime("%Y-%m-%d"),
                "budget": Decimal(f"{50000 + i * 20000:.2f}"),
                "status": statuses[i % 3],
                "priority": priorities[i % 3],
            }
        )
    return projects


@pytest.fixture(scope="function")
def test_pms_task_batch() -> List[Dict[str, Any]]:
    """
    批量创建 PMS 任务测试数据（function 作用域）

    Returns:
        List[Dict[str, Any]]: 任务数据列表

    使用示例:
        def test_task_batch(test_pms_task_batch):
            assert len(test_pms_task_batch) == 10
    """
    builder = TestDataBuilder()
    tasks = []
    statuses = ["todo", "in_progress", "done"]
    priorities = ["low", "medium", "high", "urgent"]

    for i in range(10):
        tasks.append(
            {
                "title": f"测试任务_{i + 1}",
                "description": f"任务描述_{i + 1}",
                "project_id": 1,
                "assignee_id": (i % 3) + 1,
                "priority": priorities[i % 4],
                "status": statuses[i % 3],
                "due_date": (datetime.now() + timedelta(days=i + 1)).strftime("%Y-%m-%d"),
                "estimated_hours": 4.0 + (i % 8),
            }
        )
    return tasks


@pytest.fixture(scope="function")
def test_pms_planning_project() -> Dict[str, Any]:
    """
    创建规划中状态 PMS 项目（function 作用域）

    Returns:
        Dict[str, Any]: 规划中项目数据字典
    """
    builder = TestDataBuilder()
    project_data = {
        "name": builder._generate_unique_string("planning_project"),
        "code": builder._generate_unique_string("PRJ", length=6).upper(),
        "description": "规划中的项目",
        "manager_id": 1,
        "start_date": (datetime.now() + timedelta(days=30)).strftime("%Y-%m-%d"),
        "end_date": (datetime.now() + timedelta(days=120)).strftime("%Y-%m-%d"),
        "budget": Decimal("80000.00"),
        "status": "planning",
        "priority": "medium",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return project_data


@pytest.fixture(scope="function")
def test_pms_active_project() -> Dict[str, Any]:
    """
    创建进行中状态 PMS 项目（function 作用域）

    Returns:
        Dict[str, Any]: 进行中项目数据字典
    """
    builder = TestDataBuilder()
    project_data = {
        "name": builder._generate_unique_string("active_project"),
        "code": builder._generate_unique_string("PRJ", length=6).upper(),
        "description": "进行中的项目",
        "manager_id": 1,
        "start_date": (datetime.now() - timedelta(days=15)).strftime("%Y-%m-%d"),
        "end_date": (datetime.now() + timedelta(days=75)).strftime("%Y-%m-%d"),
        "budget": Decimal("150000.00"),
        "status": "active",
        "priority": "high",
        "progress": 20,
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return project_data


@pytest.fixture(scope="function")
def test_pms_completed_project() -> Dict[str, Any]:
    """
    创建已完成状态 PMS 项目（function 作用域）

    Returns:
        Dict[str, Any]: 已完成项目数据字典
    """
    builder = TestDataBuilder()
    project_data = {
        "name": builder._generate_unique_string("completed_project"),
        "code": builder._generate_unique_string("PRJ", length=6).upper(),
        "description": "已完成的项目",
        "manager_id": 1,
        "start_date": (datetime.now() - timedelta(days=90)).strftime("%Y-%m-%d"),
        "end_date": (datetime.now() - timedelta(days=5)).strftime("%Y-%m-%d"),
        "budget": Decimal("120000.00"),
        "actual_cost": Decimal("115000.00"),
        "status": "completed",
        "priority": "high",
        "progress": 100,
        "completed_at": (datetime.now() - timedelta(days=5)).strftime("%Y-%m-%d"),
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return project_data


@pytest.fixture(scope="function")
def test_pms_todo_task() -> Dict[str, Any]:
    """
    创建待办状态 PMS 任务（function 作用域）

    Returns:
        Dict[str, Any]: 待办任务数据字典
    """
    builder = TestDataBuilder()
    task_data = {
        "title": builder._generate_unique_string("todo_task"),
        "description": "待办任务",
        "project_id": 1,
        "assignee_id": 1,
        "priority": "medium",
        "status": "todo",
        "due_date": (datetime.now() + timedelta(days=14)).strftime("%Y-%m-%d"),
        "estimated_hours": 8.0,
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return task_data


@pytest.fixture(scope="function")
def test_pms_in_progress_task() -> Dict[str, Any]:
    """
    创建进行中状态 PMS 任务（function 作用域）

    Returns:
        Dict[str, Any]: 进行中任务数据字典
    """
    builder = TestDataBuilder()
    task_data = {
        "title": builder._generate_unique_string("in_progress_task"),
        "description": "进行中的任务",
        "project_id": 1,
        "assignee_id": 1,
        "priority": "high",
        "status": "in_progress",
        "start_date": (datetime.now() - timedelta(days=3)).strftime("%Y-%m-%d"),
        "due_date": (datetime.now() + timedelta(days=4)).strftime("%Y-%m-%d"),
        "estimated_hours": 16.0,
        "actual_hours": 8.0,
        "progress": 50,
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return task_data


@pytest.fixture(scope="function")
def test_pms_done_task() -> Dict[str, Any]:
    """
    创建已完成状态 PMS 任务（function 作用域）

    Returns:
        Dict[str, Any]: 已完成任务数据字典
    """
    builder = TestDataBuilder()
    task_data = {
        "title": builder._generate_unique_string("done_task"),
        "description": "已完成的任务",
        "project_id": 1,
        "assignee_id": 1,
        "priority": "medium",
        "status": "done",
        "start_date": (datetime.now() - timedelta(days=10)).strftime("%Y-%m-%d"),
        "due_date": (datetime.now() - timedelta(days=3)).strftime("%Y-%m-%d"),
        "completed_date": (datetime.now() - timedelta(days=3)).strftime("%Y-%m-%d"),
        "estimated_hours": 12.0,
        "actual_hours": 10.0,
        "progress": 100,
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return task_data


@pytest.fixture(scope="function")
def test_pms_urgent_task() -> Dict[str, Any]:
    """
    创建紧急 PMS 任务（function 作用域）

    Returns:
        Dict[str, Any]: 紧急任务数据字典
    """
    builder = TestDataBuilder()
    task_data = {
        "title": builder._generate_unique_string("urgent_task"),
        "description": "紧急任务 - 需要立即处理",
        "project_id": 1,
        "assignee_id": 1,
        "priority": "urgent",
        "status": "todo",
        "due_date": (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d"),
        "estimated_hours": 4.0,
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return task_data


@pytest.fixture(scope="function")
def test_pms_project_with_cleanup(db_connection, test_pms_project) -> Dict[str, Any]:
    """
    创建 PMS 项目并自动清理（function 作用域）

    Args:
        db_connection: 数据库连接 fixture
        test_pms_project: 测试项目 fixture

    Returns:
        Dict[str, Any]: 项目数据字典
    """
    yield test_pms_project

    if db_connection and "id" in test_pms_project:
        cleanup_by_condition("project", f"id = {test_pms_project['id']}", db_connection)


@pytest.fixture(scope="function")
def test_pms_data_manager() -> TestDataManager:
    """
    获取 PMS 数据管理器（function 作用域）

    Returns:
        TestDataManager: 数据管理器实例

    使用示例:
        def test_complex_pms_scenario(test_pms_data_manager):
            project = test_pms_data_manager.prepare_test_data('pms_project')
            test_pms_data_manager.cleanup_all_test_data()
    """
    manager = TestDataManager()
    return manager


@pytest.fixture(scope="function")
def test_pms_builder() -> TestDataBuilder:
    """
    获取 PMS 数据构建器（function 作用域）

    Returns:
        TestDataBuilder: 数据构建器实例

    使用示例:
        def test_custom_pms_data(test_pms_builder):
            project = {
                'name': 'custom_project',
                'budget': Decimal('200000.00'),
                'status': 'active'
            }
            assert project['budget'] == Decimal('200000.00')
    """
    return TestDataBuilder()


@pytest.fixture(scope="function")
def test_pms_milestone() -> Dict[str, Any]:
    """
    创建 PMS 里程碑测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 里程碑数据字典
    """
    builder = TestDataBuilder()
    milestone_data = {
        "name": builder._generate_unique_string("milestone"),
        "description": "项目里程碑",
        "project_id": 1,
        "target_date": (datetime.now() + timedelta(days=45)).strftime("%Y-%m-%d"),
        "status": "pending",
        "progress": 0,
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return milestone_data


@pytest.fixture(scope="function")
def test_pms_time_log() -> Dict[str, Any]:
    """
    创建 PMS 工时记录测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 工时记录数据字典
    """
    builder = TestDataBuilder()
    time_log_data = {
        "task_id": 1,
        "user_id": 1,
        "user_name": "工时记录人",
        "work_date": datetime.now().strftime("%Y-%m-%d"),
        "hours": 4.5,
        "description": "工时记录描述",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return time_log_data


@pytest.fixture(scope="function")
def test_pms_project_risk() -> Dict[str, Any]:
    """
    创建 PMS 项目风险测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 项目风险数据字典
    """
    builder = TestDataBuilder()
    risk_data = {
        "project_id": 1,
        "title": builder._generate_unique_string("risk"),
        "description": "项目风险描述",
        "probability": "medium",
        "impact": "high",
        "risk_level": "high",
        "mitigation_plan": "风险缓解计划",
        "status": "open",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    return risk_data
