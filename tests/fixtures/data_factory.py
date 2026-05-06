"""
测试数据工厂类 - 增强版

使用工厂模式生成测试数据，支持链式调用、数据模板、随机数据生成和关联数据生成。
"""

import logging
import random
import string
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from decimal import Decimal
from typing import Any, Callable, Dict, Generic, List, Optional, TypeVar, Union

import pytest

from tests.testdata.data_builder import TestDataBuilder

logger = logging.getLogger(__name__)

T = TypeVar("T")


class RandomDataGenerator:
    """随机数据生成器"""

    @staticmethod
    def generate_string(length: int = 8, prefix: str = "", suffix: str = "") -> str:
        """生成随机字符串"""
        random_str = "".join(random.choices(string.ascii_lowercase + string.digits, k=length))
        return f"{prefix}{random_str}{suffix}"

    @staticmethod
    def generate_email(username: Optional[str] = None, domain: Optional[str] = None) -> str:
        """生成随机邮箱"""
        if not username:
            username = RandomDataGenerator.generate_string(8)
        domains = ["example.com", "test.com", "mail.com", "demo.com", "petshop.com"]
        if not domain:
            domain = random.choice(domains)
        return f"{username}@{domain}"

    @staticmethod
    def generate_phone() -> str:
        """生成随机手机号"""
        prefixes = ["138", "139", "150", "151", "152", "158", "159", "186", "187", "188"]
        return random.choice(prefixes) + "".join(random.choices(string.digits, k=8))

    @staticmethod
    def generate_name(prefix: str = "") -> str:
        """生成随机名称"""
        adjectives = ["快乐的", "聪明的", "可爱的", "勇敢的", "温柔的", "活泼的", "优雅的", "神秘的"]
        nouns = ["小宠", "宝贝", "精灵", "天使", "勇士", "公主", "王子", "明星"]
        prefix_str = random.choice(adjectives) if not prefix else prefix
        return f"{prefix_str}{RandomDataGenerator.generate_string(4, prefix=prefix)}"

    @staticmethod
    def generate_price(min_value: float = 1.0, max_value: float = 999.0) -> Decimal:
        """生成随机价格"""
        return Decimal(str(round(random.uniform(min_value, max_value), 2)))

    @staticmethod
    def generate_date(start_date: datetime = None, end_date: datetime = None) -> datetime:
        """生成随机日期"""
        if not start_date:
            start_date = datetime.now() - timedelta(days=365)
        if not end_date:
            end_date = datetime.now() + timedelta(days=365)

        delta = end_date - start_date
        random_days = random.randint(0, delta.days)
        return start_date + timedelta(days=random_days)

    @staticmethod
    def generate_status(status_list: List[str]) -> str:
        """从列表中随机选择状态"""
        return random.choice(status_list)


@dataclass
class DataTemplate:
    """数据模板"""
    name: str
    data_type: str
    template: Dict[str, Any]
    description: str = ""
    is_active: bool = True


class DataTemplateRegistry:
    """数据模板注册表"""

    _instance = None
    _templates: Dict[str, DataTemplate] = {}

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def register_template(self, template: DataTemplate):
        """注册模板"""
        self._templates[template.name] = template
        logger.info(f"Registered template: {template.name}")

    def get_template(self, name: str) -> Optional[DataTemplate]:
        """获取模板"""
        return self._templates.get(name)

    def get_all_templates(self) -> Dict[str, DataTemplate]:
        """获取所有模板"""
        return self._templates.copy()

    def unregister_template(self, name: str) -> bool:
        """取消注册模板"""
        if name in self._templates:
            del self._templates[name]
            return True
        return False


class DataFactoryBuilder(Generic[T]):
    """数据工厂构建器 - 支持链式调用"""

    def __init__(self, factory: "DataFactory", data_type: str):
        self.factory = factory
        self.data_type = data_type
        self._overrides: Dict[str, Any] = {}
        self._count: int = 1
        self._use_template: Optional[str] = None
        self._with_relations: Dict[str, Any] = {}

    def with_data(self, **kwargs) -> "DataFactoryBuilder":
        """
        设置数据字段（覆盖默认值）

        Args:
            **kwargs: 字段名和值

        Returns:
            DataFactoryBuilder: 当前构建器实例（支持链式调用）

        使用示例：
            factory.create('user').with_data(username='test', email='test@example.com').build()
        """
        self._overrides.update(kwargs)
        return self

    def count(self, n: int) -> "DataFactoryBuilder":
        """
        设置生成数量

        Args:
            n: 生成数量

        Returns:
            DataFactoryBuilder: 当前构建器实例（支持链式调用）

        使用示例：
            factory.create('user').count(5).build()
        """
        self._count = n
        return self

    def using_template(self, template_name: str) -> "DataFactoryBuilder":
        """
        使用指定模板

        Args:
            template_name: 模板名称

        Returns:
            DataFactoryBuilder: 当前构建器实例（支持链式调用）

        使用示例：
            factory.create('user').using_template('vip_user').build()
        """
        self._use_template = template_name
        return self

    def with_relation(self, relation_type: str, data: Any) -> "DataFactoryBuilder":
        """
        设置关联数据

        Args:
            relation_type: 关联类型（merchant, service, product 等）
            data: 关联数据

        Returns:
            DataFactoryBuilder: 当前构建器实例（支持链式调用）

        使用示例：
            factory.create('service').with_relation('merchant', merchant_data).build()
        """
        self._with_relations[relation_type] = data
        return self

    def build(self) -> Union[Dict[str, Any], List[Dict[str, Any]]]:
        """
        构建数据

        Returns:
            Union[Dict[str, Any], List[Dict[str, Any]]]: 构建的数据（单个或列表）
        """
        build_method = getattr(self.factory.builder, f"build_{self.data_type}", None)
        if not build_method:
            raise ValueError(f"不支持的数据类型：{self.data_type}")

        results = []
        for i in range(self._count):
            data = build_method(**self._overrides)

            if self._use_template:
                template = self.factory.get_template(self._use_template)
                if template:
                    data = {**template.template, **data}

            for relation_type, relation_data in self._with_relations.items():
                if isinstance(relation_data, dict) and "id" in relation_data:
                    data[f"{relation_type}_id"] = relation_data["id"]

            results.append(data)

        if self._count == 1:
            return results[0]
        return results


class DataFactory:
    """
    测试数据工厂类

    功能：
    - 工厂模式生成测试数据
    - 支持链式调用
    - 支持数据模板
    - 支持随机数据生成
    - 支持关联数据生成

    使用示例：
        factory = DataFactory()

        # 基础使用
        user = factory.create('user').build()

        # 链式调用
        user = factory.create('user')
                    .with_data(username='test_user')
                    .with_data(email='test@example.com')
                    .build()

        # 批量创建
        users = factory.create('user').count(5).build()

        # 使用模板
        vip_user = factory.create('user').using_template('vip_user').build()

        # 关联数据
        service = factory.create('service')
                    .with_relation('merchant', merchant_data)
                    .build()
    """

    def __init__(self):
        self.builder = TestDataBuilder()
        self.random = RandomDataGenerator()
        self._template_registry = DataTemplateRegistry()
        self._register_default_templates()

    def _register_default_templates(self):
        """注册默认模板"""
        default_templates = [
            DataTemplate(
                name="basic_user",
                data_type="user",
                template={
                    "username": "test_user",
                    "email": "test@example.com",
                    "password": "password123",
                    "status": "active",
                },
                description="基础用户模板",
            ),
            DataTemplate(
                name="vip_user",
                data_type="user",
                template={
                    "username": "vip_user",
                    "email": "vip@example.com",
                    "password": "password123",
                    "status": "active",
                    "membership": "vip",
                },
                description="VIP 用户模板",
            ),
            DataTemplate(
                name="admin_user",
                data_type="user",
                template={
                    "username": "admin",
                    "email": "admin@example.com",
                    "password": "admin123",
                    "status": "active",
                    "role": "admin",
                },
                description="管理员用户模板",
            ),
            DataTemplate(
                name="basic_merchant",
                data_type="merchant",
                template={
                    "name": "测试商家",
                    "contact_person": "联系人",
                    "email": "merchant@example.com",
                    "status": "approved",
                },
                description="基础商家模板",
            ),
            DataTemplate(
                name="premium_merchant",
                data_type="merchant",
                template={
                    "name": "优质商家",
                    "contact_person": "联系人",
                    "email": "premium@example.com",
                    "status": "approved",
                    "rating": 5.0,
                },
                description="优质商家模板",
            ),
            DataTemplate(
                name="basic_service",
                data_type="service",
                template={
                    "name": "基础服务",
                    "description": "这是一个基础服务",
                    "price": Decimal("99.00"),
                    "duration": 60,
                    "status": "enabled",
                },
                description="基础服务模板",
            ),
            DataTemplate(
                name="premium_service",
                data_type="service",
                template={
                    "name": "高端服务",
                    "description": "这是一个高端服务",
                    "price": Decimal("299.00"),
                    "duration": 120,
                    "status": "enabled",
                },
                description="高端服务模板",
            ),
            DataTemplate(
                name="basic_product",
                data_type="product",
                template={
                    "name": "基础商品",
                    "description": "这是一个基础商品",
                    "price": Decimal("49.99"),
                    "stock": 100,
                    "status": "enabled",
                },
                description="基础商品模板",
            ),
            DataTemplate(
                name="hot_product",
                data_type="product",
                template={
                    "name": "热销商品",
                    "description": "这是一个热销商品",
                    "price": Decimal("99.99"),
                    "stock": 50,
                    "status": "enabled",
                    "sales_count": 1000,
                },
                description="热销商品模板",
            ),
            DataTemplate(
                name="pending_appointment",
                data_type="appointment",
                template={
                    "status": "pending",
                    "notes": "测试预约",
                },
                description="待处理预约模板",
            ),
            DataTemplate(
                name="confirmed_appointment",
                data_type="appointment",
                template={
                    "status": "confirmed",
                    "notes": "已确认预约",
                },
                description="已确认预约模板",
            ),
            DataTemplate(
                name="pending_order",
                data_type="order",
                template={
                    "status": "pending",
                    "pay_method": "wechat",
                },
                description="待支付订单模板",
            ),
            DataTemplate(
                name="paid_order",
                data_type="order",
                template={
                    "status": "paid",
                    "pay_method": "alipay",
                },
                description="已支付订单模板",
            ),
            DataTemplate(
                name="five_star_review",
                data_type="review",
                template={
                    "rating": 5,
                    "comment": "非常满意！",
                    "status": "approved",
                },
                description="五星好评模板",
            ),
            DataTemplate(
                name="one_star_review",
                data_type="review",
                template={
                    "rating": 1,
                    "comment": "非常不满意",
                    "status": "pending",
                },
                description="一星差评模板",
            ),
        ]

        for template in default_templates:
            self._template_registry.register_template(template)

    def create(self, data_type: str) -> DataFactoryBuilder:
        """
        创建数据工厂构建器

        Args:
            data_type: 数据类型（user, merchant, service, product 等）

        Returns:
            DataFactoryBuilder: 数据工厂构建器

        使用示例：
            factory.create('user')
        """
        return DataFactoryBuilder(self, data_type)

    def make(self, data_type: str, **kwargs) -> Dict[str, Any]:
        """
        快速创建单个数据（不保存）

        Args:
            data_type: 数据类型
            **kwargs: 自定义字段

        Returns:
            Dict[str, Any]: 数据字典

        使用示例：
            user = factory.make('user', username='test')
        """
        build_method = getattr(self.builder, f"build_{data_type}", None)
        if not build_method:
            raise ValueError(f"不支持的数据类型：{data_type}")
        return build_method(**kwargs)

    def make_many(self, data_type: str, count: int, **kwargs) -> List[Dict[str, Any]]:
        """
        快速批量创建数据（不保存）

        Args:
            data_type: 数据类型
            count: 数量
            **kwargs: 自定义字段

        Returns:
            List[Dict[str, Any]]: 数据列表

        使用示例：
            users = factory.make_many('user', 5, status='active')
        """
        return [self.make(data_type, **kwargs) for _ in range(count)]

    def register_template(self, name: str, data_type: str, template: Dict[str, Any], description: str = ""):
        """
        注册自定义模板

        Args:
            name: 模板名称
            data_type: 数据类型
            template: 模板字典
            description: 模板描述

        使用示例：
            factory.register_template(
                name='senior_user',
                data_type='user',
                template={'age': 60, 'status': 'active'},
                description='老年用户模板'
            )
        """
        data_template = DataTemplate(
            name=name,
            data_type=data_type,
            template=template,
            description=description,
        )
        self._template_registry.register_template(data_template)

    def get_template(self, name: str) -> Optional[DataTemplate]:
        """
        获取模板

        Args:
            name: 模板名称

        Returns:
            Optional[DataTemplate]: 模板对象
        """
        return self._template_registry.get_template(name)

    def list_templates(self) -> List[Dict[str, str]]:
        """
        列出所有可用模板

        Returns:
            List[Dict[str, str]]: 模板信息列表
        """
        templates = self._template_registry.get_all_templates()
        return [
            {
                "name": template.name,
                "data_type": template.data_type,
                "description": template.description,
            }
            for template in templates.values()
        ]

    def randomize(self, data_type: str, count: int = 1, **kwargs) -> Union[Dict[str, Any], List[Dict[str, Any]]]:
        """
        生成随机数据

        Args:
            data_type: 数据类型
            count: 数量
            **kwargs: 固定字段

        Returns:
            Union[Dict[str, Any], List[Dict[str, Any]]]: 随机数据

        使用示例：
            random_user = factory.randomize('user')
            random_users = factory.randomize('user', count=5)
        """
        results = []
        for _ in range(count):
            data = self.make(data_type, **kwargs)

            if data_type == "user":
                data["username"] = self.random.generate_name()
                data["email"] = self.random.generate_email(data["username"])
                data["phone"] = self.random.generate_phone()
            elif data_type == "merchant":
                data["name"] = self.random.generate_name()
                data["email"] = self.random.generate_email(data["name"])
            elif data_type == "service":
                data["name"] = self.random.generate_name("服务_")
                data["price"] = self.random.generate_price(50, 500)
            elif data_type == "product":
                data["name"] = self.random.generate_name("商品_")
                data["price"] = self.random.generate_price(10, 200)
                data["stock"] = random.randint(10, 100)

            results.append(data)

        if count == 1:
            return results[0]
        return results


@pytest.fixture(scope="function")
def data_factory() -> DataFactory:
    """
    创建数据工厂实例（function 作用域）

    Returns:
        DataFactory: 数据工厂实例

    使用示例：
        def test_data_factory(data_factory):
            user = data_factory.create('user').build()
            assert user['username'] is not None
    """
    return DataFactory()


@pytest.fixture(scope="function")
def data_factory_with_templates(data_factory) -> DataFactory:
    """
    创建带自定义模板的数据工厂（function 作用域）

    Args:
        data_factory: 数据工厂 fixture

    Returns:
        DataFactory: 数据工厂实例
    """
    data_factory.register_template(
        name="test_user",
        data_type="user",
        template={
            "username": "test_user",
            "email": "test@test.com",
            "password": "test123",
            "status": "active",
        },
        description="测试用户模板",
    )
    return data_factory
