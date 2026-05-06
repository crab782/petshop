"""
ERP 系统相关测试数据 Fixtures

提供 ERP（企业资源计划）系统测试数据的创建、管理和清理功能。
"""

from decimal import Decimal
from typing import Any, Dict, List

import pytest

from tests.testdata.data_builder import TestDataBuilder
from tests.testdata.data_cleanup import cleanup_by_condition
from tests.testdata.data_manager import TestDataManager


@pytest.fixture(scope="function")
def test_erp_inventory() -> Dict[str, Any]:
    """
    创建 ERP 库存测试数据（function 作用域）

    每个测试函数都会创建一个新的 ERP 库存记录。

    Returns:
        Dict[str, Any]: 库存数据字典

    使用示例:
        def test_inventory_management(test_erp_inventory):
            assert test_erp_inventory['product_name'] is not None
            assert test_erp_inventory['quantity'] >= 0
    """
    builder = TestDataBuilder()
    inventory_data = {
        "product_id": builder.build_product()["id"] if hasattr(builder, "build_product") else 1,
        "product_name": builder._generate_unique_string("inventory_product"),
        "sku": builder._generate_unique_string("SKU", length=6).upper(),
        "quantity": 100,
        "warehouse_id": 1,
        "warehouse_name": "主仓库",
        "unit_cost": Decimal("25.50"),
        "total_value": Decimal("2550.00"),
        "status": "active",
        "created_at": builder.build_user()["created_at"],
        "updated_at": builder.build_user()["updated_at"],
    }
    return inventory_data


@pytest.fixture(scope="function")
def test_erp_purchase_order() -> Dict[str, Any]:
    """
    创建 ERP 采购订单测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 采购订单数据字典

    使用示例:
        def test_purchase_order_creation(test_erp_purchase_order):
            assert test_erp_purchase_order['order_no'] is not None
            assert test_erp_purchase_order['status'] == 'pending'
    """
    builder = TestDataBuilder()
    purchase_order_data = {
        "order_no": builder._generate_unique_string("PO", length=8).upper(),
        "supplier_id": 1,
        "supplier_name": "测试供应商",
        "total_amount": Decimal("5000.00"),
        "status": "pending",
        "items": [
            {
                "product_id": 1,
                "product_name": "采购商品 1",
                "quantity": 50,
                "unit_price": Decimal("50.00"),
                "subtotal": Decimal("2500.00"),
            },
            {
                "product_id": 2,
                "product_name": "采购商品 2",
                "quantity": 25,
                "unit_price": Decimal("100.00"),
                "subtotal": Decimal("2500.00"),
            },
        ],
        "created_at": builder.build_user()["created_at"],
        "updated_at": builder.build_user()["updated_at"],
    }
    return purchase_order_data


@pytest.fixture(scope="function")
def test_erp_supplier() -> Dict[str, Any]:
    """
    创建 ERP 供应商测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 供应商数据字典

    使用示例:
        def test_supplier_management(test_erp_supplier):
            assert test_erp_supplier['name'] is not None
            assert test_erp_supplier['contact_phone'] is not None
    """
    builder = TestDataBuilder()
    supplier_data = {
        "name": builder._generate_unique_string("supplier"),
        "contact_person": "测试联系人",
        "contact_phone": builder._generate_phone(),
        "contact_email": builder._generate_email("supplier"),
        "address": "供应商地址 123 号",
        "credit_rating": "A",
        "status": "active",
        "created_at": builder.build_user()["created_at"],
        "updated_at": builder.build_user()["updated_at"],
    }
    return supplier_data


@pytest.fixture(scope="function")
def test_erp_inventory_batch() -> List[Dict[str, Any]]:
    """
    批量创建 ERP 库存测试数据（function 作用域）

    Returns:
        List[Dict[str, Any]]: 库存数据列表

    使用示例:
        def test_inventory_batch(test_erp_inventory_batch):
            assert len(test_erp_inventory_batch) == 5
    """
    builder = TestDataBuilder()
    inventories = []
    for i in range(5):
        inventories.append(
            {
                "product_id": i + 1,
                "product_name": f"库存商品_{i + 1}",
                "sku": f"SKU{i+1:06d}",
                "quantity": 100 + i * 20,
                "warehouse_id": 1,
                "warehouse_name": "主仓库",
                "unit_cost": Decimal(f"{20.0 + i * 5:.2f}"),
                "status": "active",
            }
        )
    return inventories


@pytest.fixture(scope="function")
def test_erp_warehouse() -> Dict[str, Any]:
    """
    创建 ERP 仓库测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 仓库数据字典

    使用示例:
        def test_warehouse_management(test_erp_warehouse):
            assert test_erp_warehouse['name'] is not None
            assert test_erp_warehouse['capacity'] > 0
    """
    builder = TestDataBuilder()
    warehouse_data = {
        "name": builder._generate_unique_string("warehouse"),
        "code": builder._generate_unique_string("WH", length=4).upper(),
        "address": "仓库地址 456 号",
        "manager": "仓库管理员",
        "manager_phone": builder._generate_phone(),
        "capacity": 10000,
        "current_usage": 5000,
        "status": "active",
        "created_at": builder.build_user()["created_at"],
        "updated_at": builder.build_user()["updated_at"],
    }
    return warehouse_data


@pytest.fixture(scope="function")
def test_erp_pending_purchase_order() -> Dict[str, Any]:
    """
    创建待处理状态 ERP 采购订单（function 作用域）

    Returns:
        Dict[str, Any]: 待处理采购订单数据字典
    """
    builder = TestDataBuilder()
    purchase_order_data = {
        "order_no": builder._generate_unique_string("PO", length=8).upper(),
        "supplier_id": 1,
        "supplier_name": "测试供应商",
        "total_amount": Decimal("3000.00"),
        "status": "pending",
        "items": [],
        "created_at": builder.build_user()["created_at"],
        "updated_at": builder.build_user()["updated_at"],
    }
    return purchase_order_data


@pytest.fixture(scope="function")
def test_erp_approved_purchase_order() -> Dict[str, Any]:
    """
    创建已批准状态 ERP 采购订单（function 作用域）

    Returns:
        Dict[str, Any]: 已批准采购订单数据字典
    """
    builder = TestDataBuilder()
    purchase_order_data = {
        "order_no": builder._generate_unique_string("PO", length=8).upper(),
        "supplier_id": 1,
        "supplier_name": "测试供应商",
        "total_amount": Decimal("8000.00"),
        "status": "approved",
        "items": [],
        "approved_at": builder.build_user()["created_at"],
        "approved_by": 1,
        "created_at": builder.build_user()["created_at"],
        "updated_at": builder.build_user()["updated_at"],
    }
    return purchase_order_data


@pytest.fixture(scope="function")
def test_erp_completed_purchase_order() -> Dict[str, Any]:
    """
    创建已完成状态 ERP 采购订单（function 作用域）

    Returns:
        Dict[str, Any]: 已完成采购订单数据字典
    """
    builder = TestDataBuilder()
    purchase_order_data = {
        "order_no": builder._generate_unique_string("PO", length=8).upper(),
        "supplier_id": 1,
        "supplier_name": "测试供应商",
        "total_amount": Decimal("6000.00"),
        "status": "completed",
        "items": [],
        "received_at": builder.build_user()["created_at"],
        "created_at": builder.build_user()["created_at"],
        "updated_at": builder.build_user()["updated_at"],
    }
    return purchase_order_data


@pytest.fixture(scope="function")
def test_erp_low_stock_inventory() -> Dict[str, Any]:
    """
    创建低库存 ERP 库存测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 低库存数据字典
    """
    builder = TestDataBuilder()
    inventory_data = {
        "product_id": 1,
        "product_name": "低库存商品",
        "sku": builder._generate_unique_string("SKU", length=6).upper(),
        "quantity": 5,
        "min_quantity": 10,
        "warehouse_id": 1,
        "warehouse_name": "主仓库",
        "unit_cost": Decimal("30.00"),
        "status": "low_stock",
        "created_at": builder.build_user()["created_at"],
        "updated_at": builder.build_user()["updated_at"],
    }
    return inventory_data


@pytest.fixture(scope="function")
def test_erp_out_of_stock_inventory() -> Dict[str, Any]:
    """
    创建缺货 ERP 库存测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 缺货库存数据字典
    """
    builder = TestDataBuilder()
    inventory_data = {
        "product_id": 2,
        "product_name": "缺货商品",
        "sku": builder._generate_unique_string("SKU", length=6).upper(),
        "quantity": 0,
        "min_quantity": 10,
        "warehouse_id": 1,
        "warehouse_name": "主仓库",
        "unit_cost": Decimal("45.00"),
        "status": "out_of_stock",
        "created_at": builder.build_user()["created_at"],
        "updated_at": builder.build_user()["updated_at"],
    }
    return inventory_data


@pytest.fixture(scope="function")
def test_erp_supplier_with_cleanup(db_connection, test_erp_supplier) -> Dict[str, Any]:
    """
    创建 ERP 供应商并自动清理（function 作用域）

    Args:
        db_connection: 数据库连接 fixture
        test_erp_supplier: 测试供应商 fixture

    Returns:
        Dict[str, Any]: 供应商数据字典
    """
    yield test_erp_supplier

    if db_connection and "id" in test_erp_supplier:
        cleanup_by_condition("supplier", f"id = {test_erp_supplier['id']}", db_connection)


@pytest.fixture(scope="function")
def test_erp_data_manager() -> TestDataManager:
    """
    获取 ERP 数据管理器（function 作用域）

    Returns:
        TestDataManager: 数据管理器实例

    使用示例:
        def test_complex_erp_scenario(test_erp_data_manager):
            inventory = test_erp_data_manager.prepare_test_data('erp_inventory')
            test_erp_data_manager.cleanup_all_test_data()
    """
    manager = TestDataManager()
    return manager


@pytest.fixture(scope="function")
def test_erp_builder() -> TestDataBuilder:
    """
    获取 ERP 数据构建器（function 作用域）

    Returns:
        TestDataBuilder: 数据构建器实例

    使用示例:
        def test_custom_erp_data(test_erp_builder):
            inventory = {
                'product_name': 'custom_product',
                'quantity': 500,
                'status': 'active'
            }
            assert inventory['quantity'] == 500
    """
    return TestDataBuilder()


@pytest.fixture(scope="function")
def test_erp_inventory_alert() -> Dict[str, Any]:
    """
    创建 ERP 库存预警测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 库存预警数据字典
    """
    builder = TestDataBuilder()
    alert_data = {
        "inventory_id": 1,
        "product_name": "预警商品",
        "current_quantity": 3,
        "min_quantity": 10,
        "alert_level": "high",
        "alert_message": "库存低于最低阈值，请及时补货",
        "created_at": builder.build_user()["created_at"],
    }
    return alert_data


@pytest.fixture(scope="function")
def test_erp_transfer_order() -> Dict[str, Any]:
    """
    创建 ERP 调拨订单测试数据（function 作用域）

    Returns:
        Dict[str, Any]: 调拨订单数据字典
    """
    builder = TestDataBuilder()
    transfer_data = {
        "transfer_no": builder._generate_unique_string("TO", length=8).upper(),
        "from_warehouse_id": 1,
        "from_warehouse_name": "主仓库",
        "to_warehouse_id": 2,
        "to_warehouse_name": "分仓库",
        "items": [
            {"product_id": 1, "product_name": "调拨商品 1", "quantity": 20},
            {"product_id": 2, "product_name": "调拨商品 2", "quantity": 15},
        ],
        "status": "pending",
        "created_at": builder.build_user()["created_at"],
        "updated_at": builder.build_user()["updated_at"],
    }
    return transfer_data
