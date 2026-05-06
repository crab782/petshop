"""
测试数据构建器 - 增强版

使用 Builder 模式构建复杂数据，支持数据验证、数据转换和数据复制。
"""

import copy
import logging
import re
from dataclasses import dataclass, field
from datetime import datetime
from decimal import Decimal, InvalidOperation
from typing import Any, Callable, Dict, List, Optional, TypeVar, Union

logger = logging.getLogger(__name__)

T = TypeVar("T")


@dataclass
class ValidationError:
    """验证错误"""
    field: str
    message: str
    value: Any = None


@dataclass
class ValidationResult:
    """验证结果"""
    is_valid: bool
    errors: List[ValidationError] = field(default_factory=list)

    def add_error(self, field: str, message: str, value: Any = None):
        """添加验证错误"""
        self.errors.append(ValidationError(field, message, value))
        self.is_valid = False

    def get_error_messages(self) -> List[str]:
        """获取错误消息列表"""
        return [f"{error.field}: {error.message}" for error in self.errors]

    def __bool__(self) -> bool:
        return self.is_valid


class FieldValidator:
    """字段验证器"""

    @staticmethod
    def validate_required(value: Any, field_name: str) -> ValidationResult:
        """验证必填字段"""
        result = ValidationResult(is_valid=True)
        if value is None or value == "":
            result.add_error(field_name, "字段不能为空")
        return result

    @staticmethod
    def validate_string_length(value: str, field_name: str, min_length: int = 0, max_length: Optional[int] = None) -> ValidationResult:
        """验证字符串长度"""
        result = ValidationResult(is_valid=True)
        if not isinstance(value, str):
            return result

        if len(value) < min_length:
            result.add_error(field_name, f"长度不能少于{min_length}个字符", value)
        if max_length and len(value) > max_length:
            result.add_error(field_name, f"长度不能超过{max_length}个字符", value)
        return result

    @staticmethod
    def validate_email(value: str, field_name: str) -> ValidationResult:
        """验证邮箱格式"""
        result = ValidationResult(is_valid=True)
        if not isinstance(value, str):
            return result

        pattern = r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
        if not re.match(pattern, value):
            result.add_error(field_name, "邮箱格式不正确", value)
        return result

    @staticmethod
    def validate_phone(value: str, field_name: str) -> ValidationResult:
        """验证手机号格式"""
        result = ValidationResult(is_valid=True)
        if not isinstance(value, str):
            return result

        pattern = r"^1[3-9]\d{9}$"
        if not re.match(pattern, value):
            result.add_error(field_name, "手机号格式不正确", value)
        return result

    @staticmethod
    def validate_number_range(value: Union[int, float, Decimal], field_name: str, min_value: Optional[Union[int, float, Decimal]] = None, max_value: Optional[Union[int, float, Decimal]] = None) -> ValidationResult:
        """验证数值范围"""
        result = ValidationResult(is_valid=True)
        if not isinstance(value, (int, float, Decimal)):
            return result

        if min_value is not None and value < min_value:
            result.add_error(field_name, f"值不能小于{min_value}", value)
        if max_value is not None and value > max_value:
            result.add_error(field_name, f"值不能大于{max_value}", value)
        return result

    @staticmethod
    def validate_date_format(value: str, field_name: str, date_format: str = "%Y-%m-%d") -> ValidationResult:
        """验证日期格式"""
        result = ValidationResult(is_valid=True)
        if not isinstance(value, str):
            return result

        try:
            datetime.strptime(value, date_format)
        except ValueError:
            result.add_error(field_name, f"日期格式应为{date_format}", value)
        return result

    @staticmethod
    def validate_enum(value: Any, field_name: str, allowed_values: List[Any]) -> ValidationResult:
        """验证枚举值"""
        result = ValidationResult(is_valid=True)
        if value not in allowed_values:
            result.add_error(field_name, f"值必须是{allowed_values}之一", value)
        return result


class DataTransformer:
    """数据转换器"""

    @staticmethod
    def to_string(value: Any) -> str:
        """转换为字符串"""
        if value is None:
            return ""
        return str(value)

    @staticmethod
    def to_int(value: Any, default: int = 0) -> int:
        """转换为整数"""
        try:
            return int(value)
        except (ValueError, TypeError):
            return default

    @staticmethod
    def to_float(value: Any, default: float = 0.0) -> float:
        """转换为浮点数"""
        try:
            return float(value)
        except (ValueError, TypeError):
            return default

    @staticmethod
    def to_decimal(value: Any, default: Decimal = Decimal("0.00")) -> Decimal:
        """转换为 Decimal"""
        try:
            return Decimal(str(value))
        except (InvalidOperation, ValueError, TypeError):
            return default

    @staticmethod
    def to_datetime(value: Any, date_format: str = "%Y-%m-%d %H:%M:%S") -> Optional[datetime]:
        """转换为 datetime"""
        if isinstance(value, datetime):
            return value
        if isinstance(value, str):
            try:
                return datetime.strptime(value, date_format)
            except ValueError:
                return None
        return None

    @staticmethod
    def to_bool(value: Any, default: bool = False) -> bool:
        """转换为布尔值"""
        if isinstance(value, bool):
            return value
        if isinstance(value, str):
            return value.lower() in ("true", "1", "yes")
        return default

    @staticmethod
    def trim_string(value: str) -> str:
        """去除字符串首尾空格"""
        if not isinstance(value, str):
            return value
        return value.strip()

    @staticmethod
    def uppercase_string(value: str) -> str:
        """转换为大写"""
        if not isinstance(value, str):
            return value
        return value.upper()

    @staticmethod
    def lowercase_string(value: str) -> str:
        """转换为小写"""
        if not isinstance(value, str):
            return value
        return value.lower()


@dataclass
class BuildStep:
    """构建步骤"""
    action: str
    field: Optional[str]
    value: Any
    transformer: Optional[Callable] = None
    validator: Optional[Callable] = None


class TestDataBuilder:
    """
    测试数据构建器 - 增强版

    功能：
    - Builder 模式构建复杂数据
    - 支持数据验证
    - 支持数据转换
    - 支持数据复制

    使用示例：
        builder = TestDataBuilder()

        # 链式构建
        user = (builder
                .create('user')
                .set('username', 'test_user')
                .set('email', 'test@example.com')
                .transform('email', DataTransformer.lowercase_string)
                .validate('email', FieldValidator.validate_email)
                .build())

        # 复制并修改
        user2 = builder.copy(user).set('username', 'test_user2').build()

        # 验证数据
        result = builder.validate_data(user)
        if result.is_valid:
            # 数据有效
        else:
            # 处理错误
    """

    def __init__(self):
        self._current_data: Optional[Dict[str, Any]] = None
        self._data_type: Optional[str] = None
        self._build_steps: List[BuildStep] = []
        self._validators: Dict[str, List[Callable]] = {}
        self._transformers: Dict[str, List[Callable]] = {}

    def create(self, data_type: str, **kwargs) -> "TestDataBuilder":
        """
        创建新的数据类型

        Args:
            data_type: 数据类型
            **kwargs: 初始字段值

        Returns:
            TestDataBuilder: 当前构建器实例
        """
        self._data_type = data_type
        self._current_data = dict(kwargs)
        self._build_steps.clear()
        self._validators.clear()
        self._transformers.clear()

        return self

    def set(self, field_name: str, value: Any) -> "TestDataBuilder":
        """
        设置字段值

        Args:
            field_name: 字段名
            value: 字段值

        Returns:
            TestDataBuilder: 当前构建器实例
        """
        if self._current_data is None:
            self._current_data = {}

        self._current_data[field_name] = value
        self._build_steps.append(BuildStep("set", field_name, value))

        return self

    def set_if_missing(self, field_name: str, value: Any) -> "TestDataBuilder":
        """
        仅在字段不存在时设置值

        Args:
            field_name: 字段名
            value: 字段值

        Returns:
            TestDataBuilder: 当前构建器实例
        """
        if self._current_data is None:
            self._current_data = {}

        if field_name not in self._current_data:
            self._current_data[field_name] = value
            self._build_steps.append(BuildStep("set_if_missing", field_name, value))

        return self

    def transform(self, field_name: str, transformer: Callable[[Any], Any]) -> "TestDataBuilder":
        """
        设置字段转换器

        Args:
            field_name: 字段名
            transformer: 转换函数

        Returns:
            TestDataBuilder: 当前构建器实例
        """
        if field_name not in self._transformers:
            self._transformers[field_name] = []
        self._transformers[field_name].append(transformer)
        self._build_steps.append(BuildStep("transform", field_name, None, transformer))

        return self

    def validate(self, field_name: str, validator: Callable[[Any, str], ValidationResult]) -> "TestDataBuilder":
        """
        设置字段验证器

        Args:
            field_name: 字段名
            validator: 验证函数

        Returns:
            TestDataBuilder: 当前构建器实例
        """
        if field_name not in self._validators:
            self._validators[field_name] = []
        self._validators[field_name].append(validator)
        self._build_steps.append(BuildStep("validate", field_name, None, validator))

        return self

    def remove(self, field_name: str) -> "TestDataBuilder":
        """
        移除字段

        Args:
            field_name: 字段名

        Returns:
            TestDataBuilder: 当前构建器实例
        """
        if self._current_data and field_name in self._current_data:
            del self._current_data[field_name]
            self._build_steps.append(BuildStep("remove", field_name, None))

        return self

    def merge(self, data: Dict[str, Any], overwrite: bool = True) -> "TestDataBuilder":
        """
        合并数据

        Args:
            data: 要合并的数据
            overwrite: 是否覆盖已有字段

        Returns:
            TestDataBuilder: 当前构建器实例
        """
        if self._current_data is None:
            self._current_data = {}

        for key, value in data.items():
            if overwrite or key not in self._current_data:
                self._current_data[key] = value

        self._build_steps.append(BuildStep("merge", None, data))

        return self

    def copy(self, data: Dict[str, Any]) -> "TestDataBuilder":
        """
        复制现有数据

        Args:
            data: 要复制的数据

        Returns:
            TestDataBuilder: 当前构建器实例
        """
        self._current_data = copy.deepcopy(data)
        self._build_steps.append(BuildStep("copy", None, data))

        return self

    def apply_defaults(self, defaults: Dict[str, Any]) -> "TestDataBuilder":
        """
        应用默认值

        Args:
            defaults: 默认值字典

        Returns:
            TestDataBuilder: 当前构建器实例
        """
        if self._current_data is None:
            self._current_data = {}

        for key, value in defaults.items():
            if key not in self._current_data:
                self._current_data[key] = value

        self._build_steps.append(BuildStep("apply_defaults", None, defaults))

        return self

    def build(self, validate: bool = True) -> Dict[str, Any]:
        """
        构建数据

        Args:
            validate: 是否验证数据

        Returns:
            Dict[str, Any]: 构建的数据

        Raises:
            ValueError: 数据验证失败
        """
        if self._current_data is None:
            raise ValueError("没有可构建的数据")

        result = copy.deepcopy(self._current_data)

        for field_name, transformers in self._transformers.items():
            if field_name in result:
                for transformer in transformers:
                    result[field_name] = transformer(result[field_name])

        if validate:
            validation_result = self.validate_data(result)
            if not validation_result.is_valid:
                error_msg = "; ".join(validation_result.get_error_messages())
                raise ValueError(f"数据验证失败：{error_msg}")

        logger.info(f"Built {self._data_type or 'data'}: {len(result)} fields")

        return result

    def build_and_get(self, field_name: str, validate: bool = True) -> Any:
        """
        构建并获取指定字段

        Args:
            field_name: 字段名
            validate: 是否验证数据

        Returns:
            Any: 字段值
        """
        data = self.build(validate)
        return data.get(field_name)

    def validate_data(self, data: Optional[Dict[str, Any]] = None) -> ValidationResult:
        """
        验证数据

        Args:
            data: 要验证的数据（可选，默认验证当前数据）

        Returns:
            ValidationResult: 验证结果
        """
        if data is None:
            data = self._current_data

        if data is None:
            return ValidationResult(is_valid=False, errors=[ValidationError("", "数据为空")])

        result = ValidationResult(is_valid=True)

        for field_name, validators in self._validators.items():
            value = data.get(field_name)
            for validator in validators:
                validation = validator(value, field_name)
                if not validation.is_valid:
                    result.errors.extend(validation.errors)
                    result.is_valid = False

        return result

    def get_build_steps(self) -> List[BuildStep]:
        """获取构建步骤"""
        return self._build_steps.copy()

    def get_current_data(self) -> Optional[Dict[str, Any]]:
        """获取当前数据"""
        return self._current_data

    def reset(self) -> "TestDataBuilder":
        """重置构建器"""
        self._current_data = None
        self._data_type = None
        self._build_steps.clear()
        self._validators.clear()
        self._transformers.clear()

        return self

    def clone(self) -> "TestDataBuilder":
        """克隆构建器"""
        new_builder = TestDataBuilder()
        new_builder._data_type = self._data_type
        new_builder._current_data = copy.deepcopy(self._current_data) if self._current_data else None
        new_builder._build_steps = copy.deepcopy(self._build_steps)

        return new_builder


class ComplexDataBuilder:
    """
    复杂数据构建器

    用于构建具有嵌套结构的复杂数据。

    使用示例：
        builder = ComplexDataBuilder()

        order = (builder
                .create_complex('order')
                .add_nested('user', TestDataBuilder().create('user').set('username', 'test'))
                .add_list('items', [
                    {'product_id': 1, 'quantity': 2},
                    {'product_id': 2, 'quantity': 1}
                ])
                .build())
    """

    def __init__(self):
        self._builder = TestDataBuilder()
        self._nested_data: Dict[str, Any] = {}
        self._list_data: Dict[str, List[Any]] = {}

    def create_complex(self, data_type: str) -> "ComplexDataBuilder":
        """创建复杂数据类型"""
        self._builder.create(data_type)
        self._nested_data.clear()
        self._list_data.clear()
        return self

    def set(self, field_name: str, value: Any) -> "ComplexDataBuilder":
        """设置字段值"""
        self._builder.set(field_name, value)
        return self

    def add_nested(self, field_name: str, builder: TestDataBuilder) -> "ComplexDataBuilder":
        """添加嵌套数据"""
        self._nested_data[field_name] = builder.build()
        return self

    def add_list(self, field_name: str, items: List[Any]) -> "ComplexDataBuilder":
        """添加列表数据"""
        self._list_data[field_name] = items
        return self

    def build(self) -> Dict[str, Any]:
        """构建复杂数据"""
        data = self._builder.build()

        for key, value in self._nested_data.items():
            data[key] = value

        for key, value in self._list_data.items():
            data[key] = value

        return data


@pytest.fixture(scope="function")
def test_data_builder() -> TestDataBuilder:
    """
    创建测试数据构建器实例（function 作用域）

    Returns:
        TestDataBuilder: 构建器实例

    使用示例：
        def test_builder(test_data_builder):
            user = test_data_builder.create('user').set('username', 'test').build()
            assert user['username'] == 'test'
    """
    return TestDataBuilder()


@pytest.fixture(scope="function")
def complex_data_builder() -> ComplexDataBuilder:
    """
    创建复杂数据构建器实例（function 作用域）

    Returns:
        ComplexDataBuilder: 构建器实例

    使用示例：
        def test_complex_builder(complex_data_builder):
            order = complex_data_builder.create_complex('order').build()
            assert order is not None
    """
    return ComplexDataBuilder()
