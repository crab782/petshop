# 测试数据管理工具使用指南

## 概述

本目录提供了完整的测试数据管理解决方案，包括数据管理器、数据工厂、数据清理工具和数据构建器。这些工具帮助测试人员高效地创建、管理和清理测试数据。

## 目录结构

```
tests/testdata/
├── __init__.py                 # 包初始化文件
├── data_manager.py             # 测试数据管理器（基础版）
├── data_builder.py             # 测试数据构建器（基础版）
├── data_cleanup.py             # 测试数据清理工具（基础版）
├── README.md                   # 本文档
└── test_example.py             # 使用示例

tests/fixtures/
├── test_data_manager.py        # 测试数据管理器（增强版）
└── data_factory.py             # 测试数据工厂类

tests/utils/
├── data_cleanup.py             # 数据清理工具（增强版）
└── test_data_builder.py        # 测试数据构建器（增强版）
```

## 核心组件

### 1. 测试数据管理器 (TestDataManager)

**位置**: `tests/fixtures/test_data_manager.py`

**功能**:
- 统一的数据管理接口
- 支持多种数据源（数据库、API、文件）
- 数据版本管理
- 数据隔离机制
- 批量数据操作

**基本使用**:

```python
from tests.fixtures.test_data_manager import TestDataManager

# 创建管理器实例
manager = TestDataManager()

# 准备单个数据
user = manager.prepare_test_data('user', username='test_user')

# 批量准备数据
users = manager.prepare_batch('user', count=5, status='active')

# 获取数据
user_data = manager.get_test_data(user_id)

# 清理单个数据
manager.cleanup_test_data(user_id)

# 清理所有数据
manager.cleanup_all()
```

**使用数据隔离**:

```python
# 使用隔离上下文
with manager.isolation_context("test_user_creation") as ctx:
    user = manager.prepare_test_data('user')
    # 测试代码...
    # 退出上下文时自动清理

# 获取统计信息
stats = manager.get_statistics()
print(f"创建的数据记录数：{stats['total_records']}")
```

**导出/导入数据**:

```python
# 导出数据到文件
manager.export_to_file('test_data.json', format='json')

# 从文件导入数据
count = manager.import_from_file('test_data.json')
```

**Pytest Fixture 使用**:

```python
def test_data_management(test_data_manager):
    """使用 test_data_manager fixture"""
    user = test_data_manager.prepare_test_data('user')
    # 测试代码...

def test_isolated_data(isolated_test_data):
    """使用 isolated_test_data fixture"""
    with isolated_test_data.isolation_context("test_name"):
        user = isolated_test_data.prepare_test_data('user')
        # 测试代码...
```

### 2. 测试数据工厂 (DataFactory)

**位置**: `tests/fixtures/data_factory.py`

**功能**:
- 工厂模式生成测试数据
- 支持链式调用
- 支持数据模板
- 支持随机数据生成
- 支持关联数据生成

**基本使用**:

```python
from tests.fixtures.data_factory import DataFactory

factory = DataFactory()

# 快速创建
user = factory.make('user', username='test')

# 批量创建
users = factory.make_many('user', 5, status='active')
```

**链式调用**:

```python
# 使用构建器
user = (factory
        .create('user')
        .with_data(username='test_user', email='test@example.com')
        .with_data(status='active')
        .build())

# 批量创建
users = (factory
         .create('user')
         .count(5)
         .with_data(status='active')
         .build())
```

**使用模板**:

```python
# 使用内置模板
vip_user = factory.create('user').using_template('vip_user').build()
admin_user = factory.create('user').using_template('admin_user').build()

# 查看可用模板
templates = factory.list_templates()
for template in templates:
    print(f"{template['name']}: {template['description']}")

# 注册自定义模板
factory.register_template(
    name='senior_user',
    data_type='user',
    template={'age': 60, 'status': 'active'},
    description='老年用户模板'
)
```

**随机数据生成**:

```python
# 生成随机数据
random_user = factory.randomize('user')
random_users = factory.randomize('user', count=5)

# 使用随机生成器
from tests.fixtures.data_factory import RandomDataGenerator

email = RandomDataGenerator.generate_email()
phone = RandomDataGenerator.generate_phone()
price = RandomDataGenerator.generate_price(50, 500)
date = RandomDataGenerator.generate_date()
```

**关联数据**:

```python
# 创建商家
merchant = factory.create('merchant').build()

# 创建带商家的服务
service = (factory
           .create('service')
           .with_relation('merchant', merchant)
           .build())
```

**Pytest Fixture 使用**:

```python
def test_data_factory(data_factory):
    """使用 data_factory fixture"""
    user = data_factory.create('user').build()
    assert user['username'] is not None

def test_factory_with_templates(data_factory_with_templates):
    """使用带模板的 factory"""
    user = data_factory_with_templates.create('user')
                              .using_template('test_user')
                              .build()
```

### 3. 数据清理工具 (DataCleanupManager)

**位置**: `tests/utils/data_cleanup.py`

**功能**:
- 自动清理测试数据
- 支持级联删除
- 支持事务回滚
- 清理日志记录

**基本使用**:

```python
from tests.utils.data_cleanup import DataCleanupManager

# 创建清理管理器
manager = DataCleanupManager(db_connection)

# 清理指定数据
record = manager.cleanup('user', [1, 2, 3])
print(f"删除了 {record.deleted_count} 条记录")

# 级联清理
report = manager.cleanup_with_cascade('merchant', [1])
print(f"总共删除了 {report.total_deleted} 条记录")
```

**使用事务**:

```python
with manager.transaction():
    manager.cleanup('user', [1])
    manager.cleanup('order', [2])
    # 如果发生异常，自动回滚
```

**获取清理报告**:

```python
# 获取最后一次清理报告
report = manager.get_cleanup_report()
summary = report.get_summary()
print(f"删除总数：{summary['total_deleted']}")
print(f"按类型统计：{summary['by_type']}")

# 保存报告到文件
manager.save_report(filename='cleanup_report.json')

# 查看所有报告
all_reports = manager.get_all_reports()
```

**便捷函数**:

```python
from tests.utils.data_cleanup import cleanup_test_data

# 简单清理
deleted_count = cleanup_test_data('user', [1, 2, 3], db_connection)

# 级联清理
deleted_count = cleanup_test_data(
    'merchant', 
    [1], 
    db_connection, 
    cascade=True
)
```

**使用上下文管理器**:

```python
from tests.utils.data_cleanup import cleanup_context

with cleanup_context(db_connection) as cleanup:
    cleanup.cleanup('user', [1, 2])
    cleanup.cleanup('order', [3, 4])
    # 退出时自动记录报告
```

**Pytest Fixture 集成**:

```python
import pytest
from tests.utils.data_cleanup import DataCleanupManager

@pytest.fixture(scope="function")
def cleanup_manager(db_connection):
    """创建清理管理器 fixture"""
    manager = DataCleanupManager(db_connection)
    yield manager
    # 测试结束后自动清理

def test_with_cleanup(cleanup_manager):
    """使用清理管理器"""
    cleanup_manager.cleanup('user', [1])
```

### 4. 测试数据构建器 (TestDataBuilder)

**位置**: `tests/utils/test_data_builder.py`

**功能**:
- Builder 模式构建复杂数据
- 支持数据验证
- 支持数据转换
- 支持数据复制

**基本使用**:

```python
from tests.utils.test_data_builder import TestDataBuilder

builder = TestDataBuilder()

# 链式构建
user = (builder
        .create('user')
        .set('username', 'test_user')
        .set('email', 'test@example.com')
        .set('status', 'active')
        .build())
```

**数据验证**:

```python
from tests.utils.test_data_builder import FieldValidator

# 设置验证器
builder = TestDataBuilder()
user = (builder
        .create('user')
        .set('username', 'test')
        .set('email', 'test@example.com')
        .validate('email', FieldValidator.validate_email)
        .validate('username', lambda v, f: FieldValidator.validate_string_length(v, f, min_length=3))
        .build())

# 单独验证数据
result = builder.validate_data(user)
if not result.is_valid:
    for error in result.errors:
        print(f"{error.field}: {error.message}")
```

**数据转换**:

```python
from tests.utils.test_data_builder import DataTransformer

# 设置转换器
builder = TestDataBuilder()
user = (builder
        .create('user')
        .set('email', 'TEST@EXAMPLE.COM')
        .transform('email', DataTransformer.lowercase_string)
        .set('username', '  test  ')
        .transform('username', DataTransformer.trim_string)
        .build())

# 使用内置转换器
DataTransformer.to_int("123")      # 123
DataTransformer.to_decimal("99.9") # Decimal('99.9')
DataTransformer.to_bool("true")    # True
```

**数据复制**:

```python
builder = TestDataBuilder()

# 创建基础用户
user1 = builder.create('user').set('username', 'user1').build()

# 复制并修改
user2 = builder.copy(user1).set('username', 'user2').build()

# 克隆构建器
new_builder = builder.clone()
```

**应用默认值**:

```python
defaults = {
    'status': 'active',
    'created_at': datetime.now().isoformat(),
}

user = (builder
        .create('user')
        .set('username', 'test')
        .apply_defaults(defaults)
        .build())
```

**复杂数据构建**:

```python
from tests.utils.test_data_builder import ComplexDataBuilder

complex_builder = ComplexDataBuilder()

order = (complex_builder
         .create_complex('order')
         .set('order_no', 'ORD123')
         .add_nested('user', TestDataBuilder().create('user').set('username', 'test'))
         .add_list('items', [
             {'product_id': 1, 'quantity': 2},
             {'product_id': 2, 'quantity': 1}
         ])
         .build())
```

**Pytest Fixture 使用**:

```python
def test_builder(test_data_builder):
    """使用 test_data_builder fixture"""
    user = test_data_builder.create('user').set('username', 'test').build()
    assert user['username'] == 'test'

def test_complex_builder(complex_data_builder):
    """使用 complex_data_builder fixture"""
    order = complex_data_builder.create_complex('order').build()
    assert order is not None
```

## 数据模板说明

### 用户模板

| 模板名称 | 描述 | 默认字段 |
|---------|------|---------|
| basic_user | 基础用户 | username, email, password, status |
| vip_user | VIP 用户 | username, email, password, status, membership |
| admin_user | 管理员用户 | username, email, password, status, role |

### 商家模板

| 模板名称 | 描述 | 默认字段 |
|---------|------|---------|
| basic_merchant | 基础商家 | name, contact_person, email, status |
| premium_merchant | 优质商家 | name, contact_person, email, status, rating |

### 服务模板

| 模板名称 | 描述 | 默认字段 |
|---------|------|---------|
| basic_service | 基础服务 | name, description, price, duration, status |
| premium_service | 高端服务 | name, description, price, duration, status |

### 商品模板

| 模板名称 | 描述 | 默认字段 |
|---------|------|---------|
| basic_product | 基础商品 | name, description, price, stock, status |
| hot_product | 热销商品 | name, description, price, stock, status, sales_count |

### 预约模板

| 模板名称 | 描述 | 默认字段 |
|---------|------|---------|
| pending_appointment | 待处理预约 | status, notes |
| confirmed_appointment | 已确认预约 | status, notes |

### 订单模板

| 模板名称 | 描述 | 默认字段 |
|---------|------|---------|
| pending_order | 待支付订单 | status, pay_method |
| paid_order | 已支付订单 | status, pay_method |

### 评价模板

| 模板名称 | 描述 | 默认字段 |
|---------|------|---------|
| five_star_review | 五星好评 | rating, comment, status |
| one_star_review | 一星差评 | rating, comment, status |

## 数据生成指南

### 1. 使用数据工厂

```python
from tests.fixtures.data_factory import DataFactory

factory = DataFactory()

# 方法 1: 快速创建
user = factory.make('user', username='test')

# 方法 2: 链式创建
user = factory.create('user').with_data(username='test').build()

# 方法 3: 使用模板
user = factory.create('user').using_template('vip_user').build()

# 方法 4: 随机生成
user = factory.randomize('user')
```

### 2. 使用构建器

```python
from tests.utils.test_data_builder import TestDataBuilder

builder = TestDataBuilder()

# 链式构建
user = (builder
        .create('user')
        .set('username', 'test')
        .set('email', 'test@example.com')
        .build())
```

### 3. 使用管理器

```python
from tests.fixtures.test_data_manager import TestDataManager

manager = TestDataManager()

# 准备数据
user = manager.prepare_test_data('user', username='test')

# 批量准备
users = manager.prepare_batch('user', 5)
```

## 数据清理指南

### 1. 简单清理

```python
from tests.utils.data_cleanup import DataCleanupManager

manager = DataCleanupManager(db_connection)
manager.cleanup('user', [1, 2, 3])
```

### 2. 级联清理

```python
# 级联删除商家及其关联数据
report = manager.cleanup_with_cascade('merchant', [1])
```

### 3. 事务清理

```python
with manager.transaction():
    manager.cleanup('user', [1])
    manager.cleanup('order', [2])
```

### 4. 自动清理

```python
# 使用上下文管理器
with cleanup_context(db_connection) as cleanup:
    cleanup.cleanup('user', [1])
```

### 5. 使用便捷函数

```python
from tests.utils.data_cleanup import cleanup_test_data

cleanup_test_data('user', [1, 2, 3], db_connection, cascade=True)
```

## 最佳实践

### 1. 选择合适的工具

- **简单数据创建**: 使用 `DataFactory.make()`
- **复杂数据构建**: 使用 `TestDataBuilder`
- **数据管理**: 使用 `TestDataManager`
- **数据清理**: 使用 `DataCleanupManager`

### 2. 使用 Pytest Fixtures

```python
def test_example(test_data_manager, data_factory, test_data_builder):
    # 组合使用多个工具
    user = data_factory.create('user').build()
    # 测试代码...
```

### 3. 数据隔离

```python
def test_isolated(isolated_test_data):
    with isolated_test_data.isolation_context("test_name"):
        # 创建的数据会在退出时自动清理
        user = isolated_test_data.prepare_test_data('user')
```

### 4. 使用模板

```python
def test_with_template(data_factory):
    # 使用预定义模板，提高代码复用性
    user = data_factory.create('user').using_template('vip_user').build()
```

### 5. 验证数据

```python
def test_validation(test_data_builder):
    user = (test_data_builder
            .create('user')
            .validate('email', FieldValidator.validate_email)
            .build())
```

### 6. 记录清理报告

```python
def test_cleanup(cleanup_manager):
    cleanup_manager.cleanup('user', [1])
    # 保存报告
    cleanup_manager.save_report('cleanup_report.json')
```

## 错误处理

### 1. 数据验证错误

```python
from tests.utils.test_data_builder import FieldValidator

try:
    user = (TestDataBuilder()
            .create('user')
            .set('email', 'invalid_email')
            .validate('email', FieldValidator.validate_email)
            .build())
except ValueError as e:
    print(f"验证失败：{e}")
```

### 2. 清理错误

```python
record = manager.cleanup('user', [1])
if not record.success:
    print(f"清理失败：{record.error_message}")
```

### 3. 数据源错误

```python
try:
    manager.prepare_test_data('user', use_db=True, db_connection=None)
except RuntimeError as e:
    print(f"数据源错误：{e}")
```

## 性能优化

### 1. 批量操作

```python
# 推荐：批量创建
users = manager.prepare_batch('user', 100)

# 不推荐：循环创建
users = []
for i in range(100):
    users.append(manager.prepare_test_data('user'))
```

### 2. 复用构建器

```python
# 推荐：克隆构建器
builder = TestDataBuilder()
user1 = builder.create('user').set('status', 'active').build()
user2 = builder.clone().set('username', 'user2').build()

# 不推荐：重复创建
builder1 = TestDataBuilder()
user1 = builder1.create('user').build()
builder2 = TestDataBuilder()
user2 = builder2.create('user').build()
```

### 3. 延迟清理

```python
# 推荐：测试结束后统一清理
def test_batch():
    users = manager.prepare_batch('user', 10)
    # 测试代码...
    manager.cleanup_all()

# 不推荐：每条测试都清理
def test_single():
    user = manager.prepare_test_data('user')
    # 测试代码...
    manager.cleanup_test_data(user['id'])
```

## 常见问题

### Q: 如何选择数据作用域？

A: 
- **function**: 每个测试独立数据
- **session**: 整个测试会话共享数据
- **module**: 模块内共享数据

### Q: 如何确保数据隔离？

A: 使用 `isolation_context` 上下文管理器，测试结束后自动清理。

### Q: 如何处理大量测试数据？

A: 使用批量操作和延迟清理策略，避免频繁的数据库操作。

### Q: 如何自定义数据模板？

A: 使用 `factory.register_template()` 注册自定义模板。

## 相关文档

- [pytest fixture 文档](https://docs.pytest.org/en/stable/fixture.html)
- [Python dataclasses 文档](https://docs.python.org/3/library/dataclasses.html)
- [项目测试规则](../../.trae/rules/project_rules.md)
