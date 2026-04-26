# 商品订单完整业务流程测试方案 Spec

## Why
现有测试框架缺乏针对商品订单完整业务流程的专项测试。需要设计并实现一套完整的API接口测试方案，覆盖从用户下单到商家完成订单的完整业务流程，包含正向流程及异常场景，确保测试代码可维护、可重复执行。

## What Changes
- 创建商品订单完整业务流程测试用例设计
- 实现订单各环节API接口测试代码
- 实现正向流程测试（创建→支付→发货→收货→评价）
- 实现异常场景测试（库存不足、支付失败、订单取消、退款等）
- 实现测试数据管理机制，支持自动化测试

## Impact
- Affected specs: 扩展现有 `automated-api-testing` 规范
- Affected code:
  - `tests/integration/test_product_order_flow.py` - 商品订单流程测试
  - `tests/integration/test_product_order_exceptions.py` - 异常场景测试
  - `tests/testdata/product_order_fixtures.py` - 订单测试数据

## ADDED Requirements

### Requirement: 商品订单正向流程测试
The system SHALL provide automated testing for complete product order flow.

#### Scenario: 完整订单流程测试
- **WHEN** 执行商品订单完整流程测试
- **THEN** 覆盖：浏览商品 → 选择商品 → 提交订单 → 支付订单 → 商家接单 → 商家发货 → 用户确认收货 → 订单完成

#### Scenario: 用户浏览商品
- **WHEN** 用户浏览商品列表和商品详情
- **THEN** 返回商品信息（名称、价格、库存、图片、描述）

#### Scenario: 用户选择商品并提交订单
- **WHEN** 用户选择商品并提交订单
- **THEN** 订单状态为 pending（待支付），订单包含正确的商品、价格、收货地址

#### Scenario: 用户支付订单
- **WHEN** 用户对 pending 状态订单进行支付
- **THEN** 订单状态变为 paid（已支付），支付记录正确

#### Scenario: 商家发货
- **WHEN** 商家对 paid 状态订单进行发货
- **THEN** 订单状态变为 shipped（已发货），物流信息正确记录

#### Scenario: 用户确认收货
- **WHEN** 用户对 shipped 状态订单进行确认收货
- **THEN** 订单状态变为 completed（已完成）

### Requirement: 商品订单异常场景测试
The system SHALL provide automated testing for product order exception scenarios.

#### Scenario: 库存不足场景
- **WHEN** 用户下单时商品库存不足
- **THEN** 系统返回库存不足错误，订单创建失败

#### Scenario: 支付失败场景
- **WHEN** 用户支付时支付方式无效或余额不足
- **THEN** 系统返回支付失败错误，订单状态保持 pending

#### Scenario: 订单取消-用户取消
- **WHEN** 用户在 pending 状态取消订单
- **THEN** 订单状态变为 cancelled，库存恢复

#### Scenario: 订单取消-支付超时
- **WHEN** 订单支付超过时限
- **THEN** 订单自动变为 cancelled 状态

#### Scenario: 退款取消
- **WHEN** 商家对 paid 状态订单执行退款
- **THEN** 订单状态变为 cancelled，订单金额原路退回

#### Scenario: 重复确认收货
- **WHEN** 用户对已 completed 状态订单再次确认收货
- **THEN** 系统返回错误，订单状态保持 completed

#### Scenario: 非法状态转换
- **WHEN** 商家尝试对 pending 状态订单直接发货
- **THEN** 系统返回状态转换错误

### Requirement: 订单数据一致性验证
The system SHALL verify data consistency throughout order lifecycle.

#### Scenario: 订单金额计算
- **WHEN** 计算订单总金额
- **THEN** 订单总金额 = Σ(商品单价 × 数量)，与订单明细一致

#### Scenario: 订单状态转换规则
- **WHEN** 执行订单状态转换
- **THEN** 状态转换符合：pending → paid → shipped → completed 或 pending → cancelled 或 paid → cancelled

#### Scenario: 库存扣减与恢复
- **WHEN** 下单成功/取消/退款时
- **THEN** 商品库存正确扣减/恢复

#### Scenario: 订单日志完整性
- **WHEN** 订单状态变更时
- **THEN** 订单历史记录完整，包含所有状态变更时间戳

### Requirement: 测试数据管理
The system SHALL provide test data management for order flow testing.

#### Scenario: 测试商品数据准备
- **WHEN** 准备订单测试数据
- **THEN** 创建测试商品（名称、价格、足够库存）

#### Scenario: 测试用户数据准备
- **WHEN** 准备订单测试数据
- **THEN** 创建测试用户（含收货地址、支付方式）

#### Scenario: 测试商家数据准备
- **WHEN** 准备订单测试数据
- **THEN** 创建测试商家（含商品）

#### Scenario: 测试数据清理
- **WHEN** 测试完成后
- **THEN** 自动清理创建的测试数据

## MODIFIED Requirements

### Requirement: None
无修改需求

## REMOVED Requirements
### Requirement: None
无删除需求
