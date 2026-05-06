"""
测试数据清理工具 - 增强版

提供自动化的测试数据清理功能，支持级联删除、事务回滚和清理日志记录。
"""

import json
import logging
import os
from contextlib import contextmanager
from dataclasses import dataclass, field
from datetime import datetime
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional, Set, Union

from tests.testdata.data_cleanup import (
    cleanup_all as original_cleanup_all,
    cleanup_appointments,
    cleanup_merchants,
    cleanup_orders,
    cleanup_products,
    cleanup_reviews,
    cleanup_services,
    cleanup_users,
)

logger = logging.getLogger(__name__)


@dataclass
class CleanupRecord:
    """清理记录"""
    resource_type: str
    resource_ids: List[int]
    deleted_count: int
    timestamp: datetime = field(default_factory=datetime.now)
    success: bool = True
    error_message: Optional[str] = None

    def to_dict(self) -> Dict[str, Any]:
        """转换为字典"""
        return {
            "resource_type": self.resource_type,
            "resource_ids": self.resource_ids,
            "deleted_count": self.deleted_count,
            "timestamp": self.timestamp.isoformat(),
            "success": self.success,
            "error_message": self.error_message,
        }


@dataclass
class CleanupReport:
    """清理报告"""
    start_time: datetime
    end_time: Optional[datetime] = None
    total_deleted: int = 0
    records: List[CleanupRecord] = field(default_factory=list)
    errors: List[str] = field(default_factory=list)

    def add_record(self, record: CleanupRecord):
        """添加清理记录"""
        self.records.append(record)
        if record.success:
            self.total_deleted += record.deleted_count
        else:
            self.errors.append(record.error_message)

    def get_summary(self) -> Dict[str, Any]:
        """获取清理摘要"""
        return {
            "start_time": self.start_time.isoformat(),
            "end_time": self.end_time.isoformat() if self.end_time else None,
            "duration_seconds": (self.end_time - self.start_time).total_seconds() if self.end_time else None,
            "total_deleted": self.total_deleted,
            "success_count": len([r for r in self.records if r.success]),
            "error_count": len(self.errors),
            "by_type": self._count_by_type(),
        }

    def _count_by_type(self) -> Dict[str, int]:
        """按类型统计"""
        stats = {}
        for record in self.records:
            if record.success:
                stats[record.resource_type] = stats.get(record.resource_type, 0) + record.deleted_count
        return stats

    def to_json(self) -> str:
        """转换为 JSON 字符串"""
        return json.dumps(self.get_summary(), ensure_ascii=False, indent=2)


class CascadeDeleteConfig:
    """级联删除配置"""

    def __init__(self):
        self._cascade_rules: Dict[str, List[str]] = {
            "user": ["pet", "appointment", "order", "review", "address", "favorite", "cart"],
            "merchant": ["service", "product", "appointment", "order", "review"],
            "service": ["appointment", "review"],
            "product": ["order_item", "cart"],
            "appointment": ["review"],
            "order": ["order_item"],
        }

    def get_cascade_tables(self, resource_type: str) -> List[str]:
        """获取级联删除的表列表"""
        return self._cascade_rules.get(resource_type, [])

    def add_cascade_rule(self, resource_type: str, cascade_tables: List[str]):
        """添加级联规则"""
        self._cascade_rules[resource_type] = cascade_tables

    def remove_cascade_rule(self, resource_type: str):
        """移除级联规则"""
        if resource_type in self._cascade_rules:
            del self._cascade_rules[resource_type]


class DataCleanupManager:
    """
    数据清理管理器 - 增强版

    功能：
    - 自动清理测试数据
    - 支持级联删除
    - 支持事务回滚
    - 清理日志记录

    使用示例：
        manager = DataCleanupManager(db_connection)

        # 清理指定数据
        manager.cleanup('user', [1, 2, 3])

        # 级联清理
        manager.cleanup_with_cascade('merchant', [1])

        # 使用事务
        with manager.transaction():
            manager.cleanup('user', [1])

        # 获取清理报告
        report = manager.get_cleanup_report()
    """

    def __init__(self, db_connection: Optional[Any] = None, log_dir: Optional[str] = None):
        """
        初始化清理管理器

        Args:
            db_connection: 数据库连接对象
            log_dir: 日志目录
        """
        self.db_connection = db_connection
        self.log_dir = log_dir or "tests/logs/cleanup"
        self._cascade_config = CascadeDeleteConfig()
        self._cleanup_reports: List[CleanupReport] = []
        self._current_report: Optional[CleanupReport] = None
        self._transaction_active = False

        Path(self.log_dir).mkdir(parents=True, exist_ok=True)

        self._cleanup_functions: Dict[str, Callable] = {
            "user": cleanup_users,
            "merchant": cleanup_merchants,
            "service": cleanup_services,
            "product": cleanup_products,
            "appointment": cleanup_appointments,
            "order": cleanup_orders,
            "review": cleanup_reviews,
        }

    def cleanup(self, resource_type: str, resource_ids: List[int]) -> CleanupRecord:
        """
        清理指定资源

        Args:
            resource_type: 资源类型
            resource_ids: 资源 ID 列表

        Returns:
            CleanupRecord: 清理记录
        """
        if not resource_ids:
            return CleanupRecord(
                resource_type=resource_type,
                resource_ids=resource_ids,
                deleted_count=0,
                success=True,
            )

        if not self.db_connection:
            return CleanupRecord(
                resource_type=resource_type,
                resource_ids=resource_ids,
                deleted_count=0,
                success=False,
                error_message="没有数据库连接",
            )

        cleanup_func = self._cleanup_functions.get(resource_type)
        if not cleanup_func:
            return CleanupRecord(
                resource_type=resource_type,
                resource_ids=resource_ids,
                deleted_count=0,
                success=False,
                error_message=f"不支持的资源类型：{resource_type}",
            )

        try:
            deleted_count = cleanup_func(resource_ids, self.db_connection)

            record = CleanupRecord(
                resource_type=resource_type,
                resource_ids=resource_ids,
                deleted_count=deleted_count,
                success=True,
            )

            if self._current_report:
                self._current_report.add_record(record)

            logger.info(f"Cleaned up {deleted_count} {resource_type} records")
            return record

        except Exception as e:
            record = CleanupRecord(
                resource_type=resource_type,
                resource_ids=resource_ids,
                deleted_count=0,
                success=False,
                error_message=str(e),
            )

            if self._current_report:
                self._current_report.add_record(record)

            logger.error(f"Failed to cleanup {resource_type}: {str(e)}")
            return record

    def cleanup_with_cascade(self, resource_type: str, resource_ids: List[int]) -> CleanupReport:
        """
        级联清理资源

        Args:
            resource_type: 资源类型
            resource_ids: 资源 ID 列表

        Returns:
            CleanupReport: 清理报告
        """
        report = CleanupReport(start_time=datetime.now())
        self._current_report = report

        try:
            cascade_tables = self._cascade_config.get_cascade_tables(resource_type)

            for table in cascade_tables:
                ids = self._get_related_ids(resource_type, resource_ids, table)
                if ids:
                    self.cleanup(table, ids)

            self.cleanup(resource_type, resource_ids)

        except Exception as e:
            logger.error(f"Cascade cleanup failed: {str(e)}")
            report.errors.append(str(e))

        finally:
            report.end_time = datetime.now()
            self._cleanup_reports.append(report)
            self._current_report = None

        return report

    def _get_related_ids(self, resource_type: str, resource_ids: List[int], related_table: str) -> List[int]:
        """获取关联数据的 ID"""
        if not self.db_connection:
            return []

        try:
            cursor = self.db_connection.cursor()

            id_field_map = {
                "user": "user_id",
                "merchant": "merchant_id",
                "service": "service_id",
                "product": "product_id",
                "appointment": "appointment_id",
                "order": "order_id",
            }

            foreign_key = id_field_map.get(resource_type)
            if not foreign_key:
                return []

            placeholders = ",".join(["%s"] * len(resource_ids))
            sql = f"SELECT id FROM {related_table} WHERE {foreign_key} IN ({placeholders})"

            cursor.execute(sql, resource_ids)
            related_ids = [row[0] for row in cursor.fetchall()]
            cursor.close()

            return related_ids

        except Exception as e:
            logger.error(f"Failed to get related IDs: {str(e)}")
            return []

    @contextmanager
    def transaction(self):
        """
        事务上下文管理器

        Yields:
            数据库连接对象

        使用示例：
            with manager.transaction():
                manager.cleanup('user', [1])
                # 如果发生异常，自动回滚
        """
        if not self.db_connection:
            raise RuntimeError("没有数据库连接")

        self._transaction_active = True

        try:
            if hasattr(self.db_connection, "begin"):
                self.db_connection.begin()

            yield self.db_connection

            if hasattr(self.db_connection, "commit"):
                self.db_connection.commit()

        except Exception as e:
            if hasattr(self.db_connection, "rollback"):
                self.db_connection.rollback()
                logger.warning("Transaction rolled back")
            raise e

        finally:
            self._transaction_active = False

    def cleanup_all_test_data(self, confirm: bool = False) -> CleanupReport:
        """
        清理所有测试数据

        Args:
            confirm: 确认标志

        Returns:
            CleanupReport: 清理报告
        """
        if not confirm:
            raise ValueError("必须设置 confirm=True 才能执行清理所有数据的操作")

        report = CleanupReport(start_time=datetime.now())
        self._current_report = report

        try:
            total_deleted = original_cleanup_all(self.db_connection, confirm=True)

            record = CleanupRecord(
                resource_type="all",
                resource_ids=[],
                deleted_count=total_deleted,
                success=True,
            )
            report.add_record(record)

        except Exception as e:
            logger.error(f"Failed to cleanup all data: {str(e)}")
            report.errors.append(str(e))

        finally:
            report.end_time = datetime.now()
            self._cleanup_reports.append(report)
            self._current_report = None

        return report

    def save_report(self, report: Optional[CleanupReport] = None, filename: Optional[str] = None) -> str:
        """
        保存清理报告到文件

        Args:
            report: 清理报告（可选，默认保存最后一个报告）
            filename: 文件名（可选）

        Returns:
            str: 保存的文件路径
        """
        if not report:
            if not self._cleanup_reports:
                raise ValueError("没有可保存的清理报告")
            report = self._cleanup_reports[-1]

        if not filename:
            filename = f"cleanup_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"

        file_path = Path(self.log_dir) / filename

        with open(file_path, "w", encoding="utf-8") as f:
            json.dump(report.get_summary(), f, ensure_ascii=False, indent=2)

        logger.info(f"Saved cleanup report to {file_path}")
        return str(file_path)

    def get_cleanup_report(self, index: int = -1) -> Optional[CleanupReport]:
        """获取清理报告"""
        if not self._cleanup_reports:
            return None
        return self._cleanup_reports[index]

    def get_all_reports(self) -> List[CleanupReport]:
        """获取所有清理报告"""
        return self._cleanup_reports.copy()

    def clear_reports(self):
        """清空报告历史"""
        self._cleanup_reports.clear()


class AutoCleanupManager:
    """
    自动清理管理器

    用于在测试结束后自动清理数据。

    使用示例：
        @AutoCleanupManager.auto_cleanup
        def test_something():
            # 创建测试数据
            # 测试结束后自动清理
    """

    _cleanup_managers: List[DataCleanupManager] = []

    @classmethod
    def register_cleanup(cls, manager: DataCleanupManager):
        """注册清理管理器"""
        cls._cleanup_managers.append(manager)

    @classmethod
    def cleanup_all(cls):
        """执行所有注册的清理操作"""
        for manager in cls._cleanup_managers:
            try:
                manager.cleanup_all()
            except Exception as e:
                logger.error(f"Auto cleanup failed: {str(e)}")
        cls._cleanup_managers.clear()

    @classmethod
    def auto_cleanup(cls, func: Callable) -> Callable:
        """
        自动清理装饰器

        Args:
            func: 测试函数

        Returns:
            Callable: 包装后的函数
        """
        def wrapper(*args, **kwargs):
            try:
                return func(*args, **kwargs)
            finally:
                cls.cleanup_all()
        return wrapper


@contextmanager
def cleanup_context(db_connection: Optional[Any] = None):
    """
    清理上下文管理器

    Args:
        db_connection: 数据库连接对象

    Yields:
        DataCleanupManager: 清理管理器

    使用示例：
        with cleanup_context(db_connection) as cleanup:
            cleanup.cleanup('user', [1, 2, 3])
            # 退出时自动记录报告
    """
    manager = DataCleanupManager(db_connection)
    try:
        yield manager
    finally:
        if manager._current_report:
            manager._current_report.end_time = datetime.now()
            manager._cleanup_reports.append(manager._current_report)


def cleanup_test_data(
    resource_type: str,
    resource_ids: List[int],
    db_connection: Any,
    cascade: bool = False
) -> int:
    """
    清理测试数据的便捷函数

    Args:
        resource_type: 资源类型
        resource_ids: 资源 ID 列表
        db_connection: 数据库连接对象
        cascade: 是否级联删除

    Returns:
        int: 删除的记录数

    使用示例：
        cleanup_test_data('user', [1, 2, 3], db_connection)
    """
    manager = DataCleanupManager(db_connection)

    if cascade:
        report = manager.cleanup_with_cascade(resource_type, resource_ids)
        return report.total_deleted
    else:
        record = manager.cleanup(resource_type, resource_ids)
        return record.deleted_count
