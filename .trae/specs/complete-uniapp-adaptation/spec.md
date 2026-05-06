# UniApp 适配实施 Spec

## Why
基于迁移状态报告（总体完成度 45%），需要系统性地完成剩余的 UniApp 适配工作，包括缺失的 API 模块、状态管理、组件库和页面功能，确保 petshop-uniapp 达到与 petshop-vue 相当的功能完整性。

## What Changes
- 补充缺失的核心 API 模块（address, appointment, review, message, payment 等）
- 完善状态管理（merchant store, appointment store, member store 等）
- 建立基础 UI 组件库（Button, Card, Input, Select 等）
- 补充用户端缺失的特色功能页面（医疗记录、领养、提醒等）
- 补充商家端核心管理功能（CRM、PMS 基础功能）
- 补充平台端基础监管功能
- 建立 UniApp 专用工具库（request 封装、路由封装、存储封装）

## Impact
- Affected specs: check-uniapp-migration-completion
- Affected code: petshop-uniapp/src 下所有目录

## ADDED Requirements

### Requirement: 补充核心 API 模块
The system SHALL provide complete API modules for:
- address: 地址管理 API
- appointment: 预约管理 API
- review: 评价管理 API
- message: 消息通知 API
- payment: 支付相关 API
- notification: 系统通知 API
- finance: 金融服务 API
- insurance: 保险服务 API

#### Scenario: API 模块结构
- **WHEN** 创建 API 模块
- **THEN** 每个模块包含完整的 CRUD 方法，使用 uni.request 封装

### Requirement: 完善状态管理
The system SHALL provide complete Pinia stores:
- merchant: 商家状态管理
- appointment: 预约状态管理
- member: 会员状态管理
- admin: 管理员状态管理（可选）

#### Scenario: Store 使用
- **WHEN** 使用 store
- **THEN** 包含 state, getters, actions，支持持久化

### Requirement: 建立 UI 组件库
The system SHALL provide basic UI components:
- Button: 按钮组件
- Card: 卡片组件
- Input: 输入框组件
- Select: 选择器组件
- Table: 表格组件
- Dialog: 对话框组件
- Badge: 徽章组件
- Avatar: 头像组件
- Tabs: 标签页组件

#### Scenario: 组件使用
- **WHEN** 使用组件
- **THEN** 符合 UniApp 组件规范，支持 props, events, slots

### Requirement: 补充用户端特色功能
The system SHALL provide missing user features:
- 医疗记录模块（列表/详情）
- 提醒服务模块
- 宠物领养模块（列表/详情/申请）
- 会员中心模块
- 公告详情模块
- 我的服务模块

#### Scenario: 页面功能
- **WHEN** 访问特色功能
- **THEN** 页面功能完整，数据交互正常

### Requirement: 补充商家端核心功能
The system SHALL provide basic merchant features:
- CRM 客户管理基础（客户列表/详情）
- PMS 服务管理基础（服务记录/技师管理）
- 员工管理基础
- 统计分析基础

#### Scenario: 商家功能
- **WHEN** 商家使用管理功能
- **THEN** 核心管理功能可用

### Requirement: 补充平台端基础功能
The system SHALL provide basic admin features:
- BI 数据分析基础（数据概览）
- 风险控制基础（风险列表）
- ERP 监管基础（监管列表）

#### Scenario: 平台功能
- **WHEN** 平台管理员使用监管功能
- **THEN** 基础监管功能可用

### Requirement: 建立工具库
The system SHALL provide utility libraries:
- request.ts: 封装 uni.request，支持拦截器
- router.ts: 封装路由跳转
- storage.ts: 封装本地存储
- utils.ts: 常用工具函数

#### Scenario: 工具使用
- **WHEN** 使用工具库
- **THEN** API 简洁，功能完整，错误处理完善

## MODIFIED Requirements

### Requirement: pages.json 配置
**MODIFIED**: 需要添加所有新增页面的路由配置到 pages.json

**Migration**: 每创建一个新页面，立即更新 pages.json

## REMOVED Requirements
无
