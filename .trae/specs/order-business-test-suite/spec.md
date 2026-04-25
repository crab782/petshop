# 订单业务逻辑API测试方案 Spec

## Why
基于 `业务逻辑.md` 中描述的完整订单业务流程（服务订单和商品订单），需要设计并实现一套完整的API接口测试方案。该方案需模拟从用户下单到商家完成订单的完整业务流程，验证各环节API接口的正确性、数据一致性及错误处理能力，确保测试代码可维护、可重复执行。

## What Changes
- 创建订单业务逻辑测试套件，完整覆盖服务订单和商品订单业务流程
- 实现详细的测试用例设计（正向流程+异常场景）
- 规范接口调用顺序和请求参数构造
- 实现响应结果验证及完整断言逻辑
- 添加测试数据管理和环境隔离机制
- 支持可维护、可重复执行的自动化测试

## Impact
- Affected specs: 扩展现有 `automated-api-testing` 和 `comprehensive-api-test-framework` 规范
- Affected code:
  - `tests/` 新增订单业务逻辑测试目录
  - `tests/business_flow/` 新增业务流程测试模块
  - `tests/testdata/` 扩展测试数据管理
  - `tests/conftest.py` 添加pytest配置

## ADDED Requirements
### Requirement: 商品订单完整业务流程测试
The system SHALL provide automated testing for the complete product order business workflow.

#### Scenario: 商品订单正向流程
- **WHEN** 用户浏览商品 → 选择商品 → 提交订单 → 支付订单 → 商家接单 → 商家发货 → 用户确认收货
- **THEN** 验证完整流程：pending → paid → shipped → completed
- **AND** 验证每个环节的状态转换正确
- **AND** 验证订单数据完整性

#### Scenario: 库存不足场景
- **WHEN** 用户尝试购买库存不足的商品
- **THEN** 返回库存不足错误信息
- **AND** 订单创建失败

#### Scenario: 支付失败场景
- **WHEN** 用户支付订单时发生异常
- **THEN** 订单状态保持pending
- **AND** 返回支付错误信息

#### Scenario: 订单取消场景
- **WHEN** 用户在支付前取消订单 / 商家因缺货取消已支付订单
- **THEN** 订单状态变为cancelled
- **AND** 库存恢复（如已扣减）

### Requirement: 服务订单完整业务流程测试
The system SHALL provide automated testing for the complete service appointment workflow.

#### Scenario: 服务预约正向流程
- **WHEN** 用户选择服务 → 提交预约 → 商家确认 → 完成服务
- **THEN** 验证完整流程：pending → confirmed → completed
- **AND** 验证每个环节的状态转换正确

#### Scenario: 预约取消场景
- **WHEN** 用户在商家确认前取消预约 / 商家确认后取消预约
- **THEN** 订单状态变为cancelled
- **AND** 验证取消时间记录正确

### Requirement: 异常状态转换验证
The system SHALL validate illegal status transitions are properly rejected.

#### Scenario: 非法状态转换 - 已完成订单
- **WHEN** 尝试修改已完成订单的状态（发货/取消等）
- **THEN** 返回错误：订单已完成，无法修改

#### Scenario: 非法状态转换 - 已取消订单
- **WHEN** 尝试对已取消订单进行操作（支付/发货等）
- **THEN** 返回错误：订单已取消，无法操作

#### Scenario: 跳过状态转换
- **WHEN** 尝试从pending直接跳转到completed（跳过支付和发货）
- **THEN** 返回错误：无效的状态转换

### Requirement: 数据一致性验证
The system SHALL verify data consistency throughout the order lifecycle.

#### Scenario: 订单金额计算一致性
- **WHEN** 创建订单并完成支付
- **THEN** 订单总金额 = 商品单价 × 数量之和 + 运费

#### Scenario: 库存扣减一致性
- **WHEN** 订单支付成功后
- **AND** 商品库存相应扣减
- **THEN** 库存扣减数量 = 订单商品数量之和

#### Scenario: 订单状态与时间戳一致性
- **WHEN** 订单状态变更时
- **THEN** 相应时间戳字段被正确设置（paidAt, shippedAt, completedAt, cancelledAt）

### Requirement: 接口调用顺序验证
The system SHALL verify the correct order of API calls.

#### Scenario: 必须按顺序调用接口
- **WHEN** 尝试在支付前发货
- **THEN** 返回错误：订单未支付，无法发货
- **AND** 商家无法在用户支付前确认收货

#### Scenario: 接口依赖关系验证
- **WHEN** 创建订单时未提供必要参数
- **THEN** 返回字段验证错误
- **AND** 不创建订单记录

### Requirement: 测试数据管理和隔离
The system SHALL provide test data management and isolation mechanisms.

#### Scenario: 测试数据准备
- **WHEN** 执行测试前
- **THEN** 自动创建测试用户、商家、商品、地址等数据
- **AND** 数据使用唯一标识避免冲突

#### Scenario: 测试数据清理
- **WHEN** 测试完成后
- **AND** 自动清理测试数据
- **AND** 恢复被修改的数据（如库存）

#### Scenario: 测试环境隔离
- **WHEN** 并行执行多个测试
- **AND** 每个测试使用独立的测试数据
- **THEN** 测试之间互不干扰

## MODIFIED Requirements
### Requirement: 扩展现有测试框架
保持与 `automated-api-testing` 规范一致，增强订单业务流程测试能力。

## REMOVED Requirements
### Requirement: None
**Reason**: 无需移除任何需求，所有需求都是新增
**Migration**: N/A
