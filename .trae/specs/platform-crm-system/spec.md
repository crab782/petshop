# 平台端 CRM 系统规范

## Why
为平台端添加完整的 CRM（客户关系管理）系统，使平台能够对全平台用户、会员、营销活动、客户服务和口碑进行全面管理和数据分析，提升平台运营效率和管理能力。

## What Changes
- 添加用户管理模块：用户信息归档、标签分类、画像分析、行为监控、违规处理、账号冻结/解封、流失预警、召回
- 添加会员管理模块：会员体系管控、等级权益积分规则、续费召回、数据统计分析、投诉处理
- 添加营销管理模块：营销活动策划执行、优惠券满减拼团秒杀直播带货统筹、效果统计分析、方案优化
- 添加客户服务模块：用户咨询投诉建议处理、客服团队管理、话术管理、绩效统计、满意度调查
- 添加口碑管理模块：用户评价店铺评价管控、好评激励差评处理、口碑数据统计分析、优化建议

## Impact
- **Affected specs**: 平台端路由系统、AdminLayout 布局组件、后端 API 架构
- **Affected code**: 
  - 前端：`petshop-vue/src/views/admin/crm/` 目录下所有模块
  - 后端：`src/main/java/com/petshop/controller/admin/crm/` 目录下所有控制器
  - 数据库：新增 CRM 相关数据表

## ADDED Requirements

### Requirement: 用户管理模块
The system SHALL provide 全平台用户信息管理功能

#### Scenario: 用户信息管理
- **WHEN** 平台管理员进入用户管理页面
- **THEN** 可以查看全平台用户列表、搜索用户、查看用户详情、添加标签、冻结/解封账号

#### Scenario: 用户画像分析
- **WHEN** 平台管理员查看用户画像
- **THEN** 可以看到用户基本信息、消费行为、偏好分析、活跃度统计

#### Scenario: 用户流失预警
- **WHEN** 用户活跃度下降到设定阈值
- **THEN** 系统自动生成流失预警，并提供召回建议

### Requirement: 会员管理模块
The system SHALL provide 平台会员体系管理功能

#### Scenario: 会员等级管理
- **WHEN** 平台管理员配置会员等级
- **THEN** 可以设置等级名称、权益、升级条件、积分规则

#### Scenario: 会员数据统计
- **WHEN** 平台管理员查看会员数据
- **THEN** 可以看到会员总数、各等级分布、续费 rate、活跃度分析

### Requirement: 营销管理模块
The system SHALL provide 全平台营销活动管理功能

#### Scenario: 营销活动创建
- **WHEN** 平台管理员创建营销活动
- **THEN** 可以设置活动类型（优惠券、满减、拼团、秒杀、直播）、时间、规则、参与条件

#### Scenario: 营销效果分析
- **WHEN** 平台管理员查看营销效果
- **THEN** 可以看到活动参与人数、转化率、ROI、订单增长等数据

### Requirement: 客户服务模块
The system SHALL provide 全平台客户服务管理功能

#### Scenario: 客服工单处理
- **WHEN** 用户提交咨询/投诉/建议
- **THEN** 客服可以接收、处理、分配工单，并记录处理结果

#### Scenario: 客服绩效管理
- **WHEN** 平台管理员查看客服绩效
- **THEN** 可以看到客服接待量、响应时间、满意度、解决率等指标

### Requirement: 口碑管理模块
The system SHALL provide 全平台口碑管理功能

#### Scenario: 评价管理
- **WHEN** 平台管理员查看评价管理
- **THEN** 可以审核评价、处理差评、设置好评激励

#### Scenario: 口碑数据分析
- **WHEN** 平台管理员查看口碑数据
- **THEN** 可以看到好评率、差评分布、口碑趋势、优化建议

## MODIFIED Requirements

### Requirement: AdminLayout 布局组件
在左侧菜单添加 CRM 系统入口，包含 5 个主要功能模块的访问入口。

## REMOVED Requirements
无

## 技术架构

### 前端技术栈
- Vue 3.5 + TypeScript
- Element Plus 2.13
- Pinia 状态管理
- Vue Router 路由管理
- ECharts 数据可视化

### 后端技术栈
- Spring Boot 3.2.0
- MyBatis-Plus 3.5.5
- Spring Security + JWT
- RESTful API

### 数据库设计
- 用户管理相关表：`crm_user_profile`, `crm_user_tag`, `crm_user_behavior`, `crm_user_risk`
- 会员管理相关表：`crm_member_level`, `crm_member_benefit`, `crm_member_points`, `crm_member_statistics`
- 营销管理相关表：`crm_marketing_campaign`, `crm_marketing_coupon`, `crm_marketing_activity`, `crm_marketing_statistics`
- 客户服务相关表：`crm_customer_service_ticket`, `crm_customer_service_agent`, `crm_customer_service_script`, `crm_customer_service_satisfaction`
- 口碑管理相关表：`crm_reputation_review`, `crm_reputation_statistics`, `crm_reputation_incentive`

## 非功能性要求
- 响应时间：页面加载 < 2 秒，API 响应 < 500ms
- 并发支持：支持 50+ 管理员同时在线操作
- 数据安全：敏感数据加密存储，操作日志完整记录
- 可扩展性：模块化设计，便于后续功能扩展
