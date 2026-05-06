"""
测试数据管理器 - 增强版

提供统一的测试数据管理接口，支持多种数据源、数据版本管理、数据隔离和批量操作。
"""

import json
import logging
import os
import uuid
from contextlib import contextmanager
from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional, Union

import pytest

from tests.testdata.data_builder import TestDataBuilder
from tests.testdata.data_cleanup import (
    cleanup_all,
    cleanup_appointments,
    cleanup_merchants,
    cleanup_orders,
    cleanup_products,
    cleanup_reviews,
    cleanup_services,
    cleanup_users,
)

logger = logging.getLogger(__name__)


class DataSourceType(Enum):
    """数据源类型"""
    DATABASE = "database"
    API = "api"
    FILE = "file"
    MEMORY = "memory"


class DataVersion:
    """数据版本管理"""

    def __init__(self, version: str = "1.0.0"):
        self.version = version
        self.created_at = datetime.now()
        self.changes: List[str] = []

    def add_change(self, change: str):
        """添加变更记录"""
        self.changes.append(change)

    def to_dict(self) -> Dict[str, Any]:
        """转换为字典"""
        return {
            "version": self.version,
            "created_at": self.created_at.isoformat(),
            "changes": self.changes,
        }


@dataclass
class DataIsolationContext:
    """数据隔离上下文"""
    test_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    test_name: str = ""
    created_data: Dict[str, List[Dict[str, Any]]] = field(default_factory=dict)
    start_time: datetime = field(default_factory=datetime.now)
    end_time: Optional[datetime] = None

    def add_created_data(self, data_type: str, data: Dict[str, Any]):
        """添加创建的数据记录"""
        if data_type not in self.created_data:
            self.created_data[data_type] = []
        self.created_data[data_type].append(data)

    def get_created_data(self, data_type: str) -> List[Dict[str, Any]]:
        """获取指定类型的数据"""
        return self.created_data.get(data_type, [])

    def get_all_created_data(self) -> Dict[str, List[Dict[str, Any]]]:
        """获取所有创建的数据"""
        return self.created_data

    def mark_complete(self):
        """标记测试完成"""
        self.end_time = datetime.now()

    def get_duration(self) -> float:
        """获取测试持续时间（秒）"""
        if self.end_time:
            return (self.end_time - self.start_time).total_seconds()
        return (datetime.now() - self.start_time).total_seconds()


class TestDataManager:
    """
    测试数据管理器 - 增强版

    功能：
    - 统一的数据管理接口
    - 支持多种数据源（数据库、API、文件）
    - 数据版本管理
    - 数据隔离机制
    - 批量数据操作

    使用示例：
        manager = TestDataManager()

        # 准备测试数据
        user = manager.prepare_test_data('user', username="test_user")

        # 批量准备数据
        users = manager.prepare_batch('user', 5)

        # 使用数据隔离
        with manager.isolation_context("test_user_creation"):
            user = manager.create_user()
            # 测试代码...
            # 退出上下文时自动清理

        # 清理数据
        manager.cleanup_all()
    """

    def __init__(self, data_source: DataSourceType = DataSourceType.MEMORY):
        """
        初始化数据管理器

        Args:
            data_source: 数据源类型，默认 MEMORY
        """
        self._builder = TestDataBuilder()
        self._data_source = data_source
        self._data_registry: Dict[str, Dict[str, Any]] = {}
        self._isolation_contexts: Dict[str, DataIsolationContext] = {}
        self._version = DataVersion()
        self._current_context: Optional[DataIsolationContext] = None

        self._cleanup_functions = {
            "user": cleanup_users,
            "merchant": cleanup_merchants,
            "service": cleanup_services,
            "product": cleanup_products,
            "appointment": cleanup_appointments,
            "order": cleanup_orders,
            "review": cleanup_reviews,
        }

        self._data_type_mapping = {
            "user": {"table": "user", "id_field": "id"},
            "merchant": {"table": "merchant", "id_field": "id"},
            "service": {"table": "service", "id_field": "id"},
            "product": {"table": "product", "id_field": "id"},
            "appointment": {"table": "appointment", "id_field": "id"},
            "order": {"table": "product_order", "id_field": "id"},
            "review": {"table": "review", "id_field": "id"},
        }

    def prepare_test_data(
        self,
        data_type: str,
        use_db: bool = False,
        db_connection: Optional[Any] = None,
        api_client: Optional[Any] = None,
        **kwargs
    ) -> Dict[str, Any]:
        """
        准备测试数据

        Args:
            data_type: 数据类型（user, merchant, service, product 等）
            use_db: 是否插入数据库
            db_connection: 数据库连接对象
            api_client: API 客户端对象
            **kwargs: 传递给数据构建器的参数

        Returns:
            Dict[str, Any]: 测试数据字典

        Raises:
            ValueError: 不支持的数据类型
            RuntimeError: 数据准备失败
        """
        build_method = getattr(self._builder, f"build_{data_type}", None)
        if not build_method:
            raise ValueError(f"不支持的数据类型：{data_type}")

        data = build_method(**kwargs)
        data_id = str(uuid.uuid4())

        if use_db:
            if self._data_source == DataSourceType.DATABASE:
                data = self._insert_to_db(data_type, data, db_connection)
            elif self._data_source == DataSourceType.API:
                data = self._create_via_api(data_type, data, api_client)

        data_id = str(data.get("id", data_id))
        self._data_registry[data_id] = {
            "data_type": data_type,
            "data": data,
            "source": self._data_source.value,
            "created_at": datetime.now(),
        }

        if self._current_context:
            self._current_context.add_created_data(data_type, data)

        self._version.add_change(f"Created {data_type}: {data_id}")
        logger.info(f"Prepared test data: {data_type} - {data_id}")

        return data

    def _insert_to_db(self, data_type: str, data: Dict[str, Any], db_connection: Any) -> Dict[str, Any]:
        """将数据插入数据库"""
        if data_type not in self._data_type_mapping:
            return data

        mapping = self._data_type_mapping[data_type]
        table = mapping["table"]

        try:
            cursor = db_connection.cursor()
            columns = ", ".join(data.keys())
            placeholders = ", ".join(["%s"] * len(data))
            sql = f"INSERT INTO {table} ({columns}) VALUES ({placeholders})"

            cursor.execute(sql, list(data.values()))
            db_connection.commit()

            if hasattr(cursor, "lastrowid") and cursor.lastrowid:
                data["id"] = cursor.lastrowid

            cursor.close()
        except Exception as e:
            if hasattr(db_connection, "rollback"):
                db_connection.rollback()
            raise RuntimeError(f"插入数据库失败：{str(e)}")

        return data

    def _create_via_api(self, data_type: str, data: Dict[str, Any], api_client: Any) -> Dict[str, Any]:
        """通过 API 创建数据"""
        if not api_client:
            raise RuntimeError("API 客户端未提供")

        endpoint_map = {
            "user": "/api/user/register",
            "merchant": "/api/merchant/register",
            "service": "/api/merchant/services",
            "product": "/api/merchant/products",
            "appointment": "/api/user/appointments",
            "order": "/api/user/orders",
        }

        endpoint = endpoint_map.get(data_type)
        if not endpoint:
            raise ValueError(f"不支持的 API 数据类型：{data_type}")

        try:
            response = api_client.post(endpoint, json=data)
            response.raise_for_status()
            result = response.json()
            return result.get("data", data)
        except Exception as e:
            raise RuntimeError(f"通过 API 创建数据失败：{str(e)}")

    def prepare_batch(
        self,
        data_type: str,
        count: int,
        use_db: bool = False,
        db_connection: Optional[Any] = None,
        **kwargs
    ) -> List[Dict[str, Any]]:
        """
        批量准备测试数据

        Args:
            data_type: 数据类型
            count: 数量
            use_db: 是否插入数据库
            db_connection: 数据库连接对象
            **kwargs: 构建参数

        Returns:
            List[Dict[str, Any]]: 测试数据列表
        """
        results = []
        for i in range(count):
            data = self.prepare_test_data(
                data_type,
                use_db=use_db,
                db_connection=db_connection,
                **kwargs
            )
            results.append(data)

        logger.info(f"Prepared batch of {count} {data_type} records")
        return results

    def get_test_data(self, data_id: str) -> Optional[Dict[str, Any]]:
        """获取测试数据"""
        registry_entry = self._data_registry.get(data_id)
        if registry_entry:
            return registry_entry["data"]
        return None

    def get_all_test_data(self) -> Dict[str, Dict[str, Any]]:
        """获取所有测试数据"""
        return self._data_registry.copy()

    def cleanup_test_data(self, data_id: str, db_connection: Optional[Any] = None) -> bool:
        """清理指定的测试数据"""
        registry_entry = self._data_registry.get(data_id)
        if not registry_entry:
            return False

        data_type = registry_entry["data_type"]
        data = registry_entry["data"]

        if db_connection and "id" in data:
            cleanup_func = self._cleanup_functions.get(data_type)
            if cleanup_func:
                cleanup_func([data["id"]], db_connection)
                logger.info(f"Cleaned up {data_type}: {data['id']}")

        del self._data_registry[data_id]
        return True

    def cleanup_all(self, db_connection: Optional[Any] = None) -> int:
        """
        清理所有测试数据

        Args:
            db_connection: 数据库连接对象

        Returns:
            int: 清理的数据数量
        """
        count = 0
        for data_id in list(self._data_registry.keys()):
            if self.cleanup_test_data(data_id, db_connection):
                count += 1

        logger.info(f"Cleaned up {count} test data records")
        return count

    @contextmanager
    def isolation_context(self, test_name: str = ""):
        """
        数据隔离上下文管理器

        Args:
            test_name: 测试名称

        Yields:
            DataIsolationContext: 隔离上下文对象

        使用示例：
            with manager.isolation_context("test_user_creation") as ctx:
                user = manager.prepare_test_data('user')
                # 测试代码...
                # 退出时自动清理
        """
        context = DataIsolationContext(test_name=test_name)
        self._isolation_contexts[context.test_id] = context
        self._current_context = context

        try:
            yield context
        except Exception as e:
            logger.error(f"Test failed in isolation context: {test_name}, error: {str(e)}")
            raise
        finally:
            context.mark_complete()
            self._current_context = None

    def export_to_file(self, file_path: Union[str, Path], format: str = "json") -> bool:
        """
        导出测试数据到文件

        Args:
            file_path: 文件路径
            format: 导出格式（json, csv）

        Returns:
            bool: 是否成功导出
        """
        try:
            path = Path(file_path)
            path.parent.mkdir(parents=True, exist_ok=True)

            if format == "json":
                with open(path, "w", encoding="utf-8") as f:
                    json.dump(self._data_registry, f, ensure_ascii=False, indent=2, default=str)
            else:
                raise ValueError(f"不支持的导出格式：{format}")

            logger.info(f"Exported test data to {file_path}")
            return True
        except Exception as e:
            logger.error(f"Failed to export test data: {str(e)}")
            return False

    def import_from_file(self, file_path: Union[str, Path]) -> int:
        """
        从文件导入测试数据

        Args:
            file_path: 文件路径

        Returns:
            int: 导入的数据数量
        """
        try:
            with open(file_path, "r", encoding="utf-8") as f:
                imported_data = json.load(f)

            count = 0
            for data_id, entry in imported_data.items():
                self._data_registry[data_id] = entry
                count += 1

            logger.info(f"Imported {count} test data records from {file_path}")
            return count
        except Exception as e:
            logger.error(f"Failed to import test data: {str(e)}")
            return 0

    def get_version_info(self) -> Dict[str, Any]:
        """获取版本信息"""
        return self._version.to_dict()

    def get_statistics(self) -> Dict[str, Any]:
        """获取统计数据"""
        stats = {
            "total_records": len(self._data_registry),
            "by_type": {},
            "by_source": {},
        }

        for entry in self._data_registry.values():
            data_type = entry["data_type"]
            source = entry["source"]

            stats["by_type"][data_type] = stats["by_type"].get(data_type, 0) + 1
            stats["by_source"][source] = stats["by_source"].get(source, 0) + 1

        return stats

    def __enter__(self):
        """上下文管理器入口"""
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        """上下文管理器退出，自动清理所有数据"""
        self.cleanup_all()
        return False


@pytest.fixture(scope="function")
def test_data_manager() -> TestDataManager:
    """
    创建测试数据管理器实例（function 作用域）

    Returns:
        TestDataManager: 数据管理器实例

    使用示例：
        def test_data_management(test_data_manager):
            user = test_data_manager.prepare_test_data('user')
            # 测试代码...
            test_data_manager.cleanup_all()
    """
    manager = TestDataManager()
    return manager


@pytest.fixture(scope="function")
def test_data_manager_with_db(db_connection) -> TestDataManager:
    """
    创建带数据库连接的测试数据管理器（function 作用域）

    Args:
        db_connection: 数据库连接 fixture

    Returns:
        TestDataManager: 数据管理器实例
    """
    manager = TestDataManager(data_source=DataSourceType.DATABASE)
    return manager


@pytest.fixture(scope="function")
def isolated_test_data(test_data_manager) -> TestDataManager:
    """
    创建带数据隔离的测试数据管理器（function 作用域）

    Args:
        test_data_manager: 数据管理器 fixture

    Returns:
        TestDataManager: 数据管理器实例

    使用示例：
        def test_isolated_data(isolated_test_data):
            with isolated_test_data.isolation_context("test_name"):
                user = isolated_test_data.prepare_test_data('user')
                # 测试代码...
                # 退出时自动清理
    """
    return test_data_manager
