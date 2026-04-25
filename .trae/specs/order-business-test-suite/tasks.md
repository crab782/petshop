# 订单业务逻辑API测试方案 - Tasks

## Task 1: 创建测试框架配置和环境准备
- **Priority**: P0
- **Depends On**: None
- **Description**:
  - 更新 `tests/conftest.py` 添加pytest配置
  - 创建测试环境变量配置
  - 配置测试数据库连接
  - 添加测试日志配置
- **Acceptance Criteria Addressed**: 测试环境准备

## Task 2: 创建测试数据管理模块
- **Priority**: P0
- **Depends On**: Task 1
- **Description**:
  - 创建 `tests/testdata/business_test_data.py`
  - 实现测试用户数据创建和清理
  - 实现测试商家数据创建和清理
  - 实现测试商品数据创建和清理（包含不同库存状态）
  - 实现测试地址数据创建和清理
  - 实现测试服务数据创建和清理
- **Acceptance Criteria Addressed**: 测试数据管理

## Task 3: 创建HTTP请求封装和工具类
- **Priority**: P0
- **Depends On**: Task 1
- **Description**:
  - 扩展 `tests/utils.py` 添加订单专用方法
  - 创建订单状态验证辅助函数
  - 创建时间戳验证辅助函数
  - 创建金额计算验证辅助函数
- **Acceptance Criteria Addressed**: 工具函数

## Task 4: 实现商品订单正向流程测试
- **Priority**: P0
- **Depends On**: Task 2, Task 3
- **Description**:
  - 创建 `tests/business_flow/test_product_order_flow.py`
  - 测试用例：用户浏览商品列表
  - 测试用例：用户选择商品并查看详情
  - 测试用例：用户创建订单（pending状态）
  - 测试用例：用户支付订单（pending → paid）
  - 测试用例：商家接单/确认订单
  - 测试用例：商家发货（paid → shipped）
  - 测试用例：用户确认收货（shipped → completed）
- **Acceptance Criteria Addressed**: 商品订单正向流程

## Task 5: 实现商品订单异常场景测试
- **Priority**: P0
- **Depends On**: Task 4
- **Description**:
  - 测试用例：库存不足
  - 测试用例：支付失败
  - 测试用例：订单取消 - 用户取消pending订单
  - 测试用例：订单取消 - 商家取消paid订单（退款）
  - 测试用例：库存恢复验证
- **Acceptance Criteria Addressed**: 异常场景

## Task 6: 实现服务订单正向流程测试
- **Priority**: P0
- **Depends On**: Task 2, Task 3
- **Description**:
  - 创建 `tests/business_flow/test_service_order_flow.py`
  - 测试用例：用户浏览服务列表
  - 测试用例：用户选择服务并查看详情
  - 测试用例：用户创建预约（pending状态）
  - 测试用例：商家确认预约（pending → confirmed）
  - 测试用例：商家完成服务（confirmed → completed）
- **Acceptance Criteria Addressed**: 服务订单正向流程

## Task 7: 实现服务订单异常场景测试
- **Priority**: P0
- **Depends On**: Task 6
- **Description**:
  - 测试用例：用户取消pending预约
  - 测试用例：商家取消confirmed预约
  - 测试用例：非法状态转换 - 已完成无法修改
  - 测试用例：非法状态转换 - 已取消无法操作
- **Acceptance Criteria Addressed**: 异常场景

## Task 8: 实现数据一致性验证测试
- **Priority**: P1
- **Depends On**: Task 4, Task 6
- **Description**:
  - 测试用例：订单金额计算一致性
  - 测试用例：库存扣减一致性
  - 测试用例：订单状态与时间戳一致性
  - 测试用例：订单明细数据完整性
- **Acceptance Criteria Addressed**: 数据一致性

## Task 9: 实现接口调用顺序验证测试
- **Priority**: P1
- **Depends On**: Task 4, Task 6
- **Description**:
  - 测试用例：支付前发货应失败
  - 测试用例：未支付确认收货应失败
  - 测试用例：缺少必填参数创建订单应失败
  - 测试用例：状态转换验证
- **Acceptance Criteria Addressed**: 接口顺序

## Task 10: 实现数据隔离验证测试
- **Priority**: P1
- **Depends On**: Task 4, Task 6
- **Description**:
  - 测试用例：用户无法操作他人订单
  - 测试用例：商家无法操作他人店铺订单
  - 测试用例：未认证用户无法访问接口
  - 测试用例：越权访问验证
- **Acceptance Criteria Addressed**: 数据隔离

## Task 11: 创建集成测试执行入口
- **Priority**: P0
- **Depends On**: Task 4, Task 5, Task 6, Task 7, Task 8, Task 9, Task 10
- **Description**:
  - 创建 `tests/business_flow/test_suite.py`
  - 实现测试套件分组执行
  - 添加测试标记（smoke, regression, critical）
  - 配置测试执行顺序
- **Acceptance Criteria Addressed**: 测试执行

## Task 12: 创建测试报告生成器
- **Priority**: P2
- **Depends On**: Task 11
- **Description**:
  - 扩展 `tests/report/generator.py`
  - 添加业务流程测试报告模板
  - 生成测试执行摘要
  - 生成详细测试结果
- **Acceptance Criteria Addressed**: 测试报告

# Task Dependencies
- Task 2 depends on Task 1
- Task 3 depends on Task 1
- Task 4 depends on Task 2, Task 3
- Task 5 depends on Task 4
- Task 6 depends on Task 2, Task 3
- Task 7 depends on Task 6
- Task 8 depends on Task 4, Task 6
- Task 9 depends on Task 4, Task 6
- Task 10 depends on Task 4, Task 6
- Task 11 depends on Task 4, Task 5, Task 6, Task 7, Task 8, Task 9, Task 10
- Task 12 depends on Task 11
