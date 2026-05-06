# 前端 UniApp 迁移完整性检查 Spec

## Why
需要以 petshop-vue 作为参考标准，全面检查 petshop-uniapp 是否完成了从 Vue Web 到 UniApp 移动端的完整迁移，识别缺失的功能模块、页面组件和 API 接口，确保 UniApp 项目功能完整性。

## What Changes
- 详细对比两个项目的所有页面组件
- 对比 API 调用模块的完整性
- 对比路由配置的完整性
- 对比状态管理 (stores) 的完整性
- 对比业务功能的覆盖度
- 生成详细的迁移状态报告

## Impact
- Affected specs: 无直接影响
- Affected code: petshop-vue (参考), petshop-uniapp (被检查)

## ADDED Requirements

### Requirement: 全面页面组件对比
The system SHALL compare all page components between petshop-vue and petshop-uniapp:
- 用户端 (user) 所有页面对比
- 商家端 (merchant) 所有页面对比
- 平台管理端 (admin) 所有页面对比
- 识别缺失的页面组件
- 考虑 UniApp 的页面结构差异 (pages.json 配置)

#### Scenario: 页面对比
- **WHEN** 对比页面组件
- **THEN** 列出每个 Vue 页面对应的 UniApp 页面，标记缺失的页面

### Requirement: API 模块完整性对比
The system SHALL compare all API modules:
- 对比所有 API 调用文件
- 识别缺失的 API 模块
- 对比 API 方法的完整性
- 检查请求封装适配 (axios vs uni.request)

#### Scenario: API 对比
- **WHEN** 对比 API 模块
- **THEN** 识别 UniApp 项目中缺失的 API 接口定义

### Requirement: 路由配置对比
The system SHALL compare routing configurations:
- Vue Router vs UniApp pages.json
- 对比路由模块配置
- 识别缺失的路由
- 对比路由结构 (导航守卫、路由元信息)

#### Scenario: 路由对比
- **WHEN** 对比路由配置
- **THEN** 识别缺失的路由配置

### Requirement: 状态管理对比
The system SHALL compare state management (stores):
- 对比所有 store 模块
- 识别缺失的 store
- 对比 store 中的 state/getters/actions
- Pinia vs UniApp 状态管理适配

#### Scenario: Store 对比
- **WHEN** 对比状态管理
- **THEN** 识别缺失的 store 模块

### Requirement: 组件库对比
The system SHALL compare component libraries:
- 对比通用组件
- 对比业务组件
- 评估 UniApp 组件适配情况

#### Scenario: 组件对比
- **WHEN** 对比组件库
- **THEN** 识别缺失的组件和适配问题

### Requirement: 功能模块覆盖度分析
The system SHALL analyze feature coverage:
- 核心电商功能 (商品、订单、购物车)
- 预约服务功能 (PMS)
- CRM 功能
- 支付功能
- 用户中心功能
- 消息通知功能
- 地址管理功能
- 收藏功能
- 评价功能

#### Scenario: 功能覆盖度分析
- **WHEN** 分析功能模块
- **THEN** 评估每个功能模块的迁移完成度

### Requirement: 生成详细迁移报告
The system SHALL generate a comprehensive migration report:
- 总体迁移完成度百分比
- 按模块分类的迁移状态
- 缺失功能详细列表
- 迁移质量评估
- 后续工作建议
- UniApp 特有问题和建议

#### Scenario: 生成报告
- **WHEN** 生成迁移报告
- **THEN** 提供可操作的迁移状态分析和改进建议

## MODIFIED Requirements
无

## REMOVED Requirements
无
