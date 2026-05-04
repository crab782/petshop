# Vue 前端转 uni-app 移动端规格

## Why
将现有的 Vue 3 Web 前端（商家端、用户端、平台端）转换为 uni-app 移动端应用，提供原生移动端体验，支持多端发布（iOS、Android、H5、小程序）。

## What Changes
- 创建 uni-app 项目结构
- 使用 Vant 4 移动端 UI 组件库替代 Element Plus
- 迁移用户端页面（首页、服务、商品、订单、预约、保险等）
- 迁移商家端页面（管理、商品、服务、订单、统计等）
- 迁移平台端页面（管理、审核、统计等）
- 迁移金融系统页面（保险、分期、贷款、信用等）
- 适配 API 调用模块
- 配置路由和状态管理
- **BREAKING**: 从 Vue Web 前端迁移到 uni-app 需要重构所有页面组件

## Impact
- **Affected specs**: 
  - 所有前端页面（用户端、商家端、平台端）
  - 金融与保险模块前端
  - API 调用模块
- **Affected code**:
  - 前端：创建新的 uni-app 项目
  - UI：从 Element Plus 迁移到 Vant 4
  - 布局：从 Web 布局迁移到移动端布局

## ADDED Requirements

### Requirement: 用户端移动端页面
The system SHALL provide 用户端移动端页面，包括首页、服务浏览、商品详情、订单管理、预约管理、保险管理等。

#### Scenario: 用户浏览首页
- **WHEN** 用户打开应用
- **THEN** 显示移动端优化的首页，包含服务入口、推荐商品、商家等

### Requirement: 商家端移动端页面
The system SHALL provide 商家端移动端页面，包括店铺管理、商品管理、服务管理、订单管理、统计分析等。

#### Scenario: 商家查看订单
- **WHEN** 商家查看订单列表
- **THEN** 显示移动端优化的订单列表，支持筛选和操作

### Requirement: 平台端移动端页面
The system SHALL provide 平台端移动端页面，包括用户管理、商家管理、审核管理、统计分析等。

#### Scenario: 管理员审核商家
- **WHEN** 管理员查看待审核商家
- **THEN** 显示移动端优化的审核列表，支持通过/拒绝操作

### Requirement: 金融系统移动端页面
The system SHALL provide 金融系统移动端页面，包括保险购买、分期支付、贷款申请、信用评估等。

#### Scenario: 用户购买保险
- **WHEN** 用户选择保险产品
- **THEN** 显示移动端优化的购买流程

## MODIFIED Requirements
- UI 组件：从 Element Plus 修改为 Vant 4
- 布局：从 Web 响应式修改为移动端布局
- 交互：从鼠标交互修改为触摸交互

## REMOVED Requirements
无

## 技术方案

### uni-app 技术栈
- uni-app（Vue 3 版本）
- Vant 4.x（移动端 UI 组件库）
- Vue Router（路由管理）
- Pinia（状态管理）
- TypeScript（类型安全）

### 页面迁移策略
1. **用户端**：核心业务流程优先（首页 → 服务 → 订单 → 支付）
2. **商家端**：管理功能优先（订单 → 商品 → 统计）
3. **平台端**：审核功能优先（商家审核 → 内容审核）
4. **金融系统**：交易功能优先（保险 → 分期 → 贷款）

### 组件映射
- el-table → van-list + van-cell
- el-form → van-form + van-field
- el-dialog → van-popup
- el-message → van-toast
- el-button → van-button
- el-card → van-cell-group
