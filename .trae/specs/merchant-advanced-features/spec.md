# 商家端高级功能模块 Spec

## Why
用户请求为商家端添加完整的服务管理、商品管理、订单管理、营销活动和客户反馈功能。虽然现有系统已有部分基础功能（PMS、CRM、ERP 等），但需要整合和优化以提供完整的商业闭环管理能力。

## What Changes
- **服务管理增强**：整合现有 PMS 系统，完善服务项目展示、定价、预约管控、技师/兽医排班、服务过程监控、评价回复功能
- **商品管理增强**：完善商品上架/下架/编辑流程，添加商品分类、规格设置、库存管控、促销活动、评价管理
- **订单管理增强**：统一管理线上/线下订单，完善订单接收、处理、发货、完成全流程，添加异常处理和统计导出功能
- **营销活动模块**：新增平台活动参与、店铺自有活动设置，实现优惠券、满减、折扣、拼团、秒杀等营销工具
- **客户反馈模块**：整合 CRM 客服功能，完善咨询、投诉、建议处理流程，添加反馈记录、处理结果跟踪、满意度分析

## Impact
- **Affected specs**: 
  - merchant-pms-system（服务管理）
  - merchant-shop-management（商品和订单管理）
  - merchant-crm-system（客户反馈）
  - add-merchant-sidebar-menu-items（菜单集成）
- **Affected code**: 
  - 后端：Service/Product/Order/Marketing/Feedback 相关 Controller 和 Service
  - 前端：商家端 views 组件和 API 调用模块
  - 数据库：现有表结构优化和新功能表

## ADDED Requirements

### Requirement: 服务管理模块
The system SHALL provide comprehensive service management capabilities including:
- Service catalog with pricing and scheduling
- Technician/veterinarian shift management
- Service process monitoring and quality control
- Service review responses and customer feedback handling

#### Scenario: 服务项目管理
- **WHEN** merchant views service list
- **THEN** they can see all services with status, pricing, and booking count
- **AND** they can edit service details, pricing, and availability

#### Scenario: 技师排班管理
- **WHEN** merchant accesses schedule management
- **THEN** they can view technician availability calendar
- **AND** they can assign shifts and manage time-off requests

### Requirement: 商品管理模块
The system SHALL provide complete product lifecycle management:
- Product listing with categories and specifications
- Inventory tracking and low-stock alerts
- Promotional pricing and campaign management
- Product review monitoring and responses

#### Scenario: 商品上下架
- **WHEN** merchant creates/edits a product
- **THEN** they can set categories, specifications, pricing, and inventory
- **AND** they can publish or unpublish products instantly

#### Scenario: 库存管控
- **WHEN** product stock falls below threshold
- **THEN** system generates low-stock alert
- **AND** merchant can view inventory reports

### Requirement: 订单管理模块
The system SHALL unify online and offline order management:
- Order receiving and processing workflow
- Shipping and completion tracking
- Exception handling and customer communication
- Order statistics and export capabilities

#### Scenario: 订单处理流程
- **WHEN** new order is received
- **THEN** merchant gets notification
- **AND** they can process, ship, and complete the order

#### Scenario: 订单异常处理
- **WHEN** order has issues (refund, cancellation, dispute)
- **THEN** merchant can flag as exception
- **AND** track resolution progress

### Requirement: 营销活动模块
The system SHALL provide marketing campaign tools:
- Platform campaign participation
- Store-owned campaign creation
- Coupon, discount, group-buying, flash-sale management
- Campaign performance analytics

#### Scenario: 优惠券管理
- **WHEN** merchant creates coupons
- **THEN** they can set value, conditions, validity period
- **AND** track usage statistics

#### Scenario: 活动效果统计
- **WHEN** campaign ends
- **THEN** system generates performance report
- **AND** shows ROI, conversion rate, revenue impact

### Requirement: 客户反馈模块
The system SHALL handle customer communications:
- Customer inquiries, complaints, and suggestions
- Feedback tracking and resolution management
- Customer satisfaction analysis and reporting

#### Scenario: 客户咨询处理
- **WHEN** customer submits inquiry
- **THEN** merchant receives notification
- **AND** can respond and track resolution

#### Scenario: 满意度分析
- **WHEN** feedback is collected
- **THEN** system calculates satisfaction scores
- **AND** generates trend analysis reports

## MODIFIED Requirements

### Requirement: 商家端菜单结构
**Original**: Basic menu items for services, products, orders
**Modified**: Enhanced menu structure with sub-categories:
- 服务管理（Service Management）
  - 服务项目（Service Items）
  - 服务排班（Service Scheduling）
  - 服务过程监控（Service Monitoring）
  - 服务评价回复（Service Reviews）
- 商品管理（Product Management）
  - 商品列表（Product List）
  - 商品分类（Product Categories）
  - 库存管理（Inventory Management）
  - 促销活动（Promotions）
  - 商品评价（Product Reviews）
- 订单管理（Order Management）
  - 线上订单（Online Orders）
  - 线下订单（Offline Orders）
  - 异常订单（Exception Orders）
  - 订单统计（Order Statistics）
- 营销活动（Marketing）
  - 平台活动（Platform Campaigns）
  - 店铺活动（Store Campaigns）
  - 优惠券管理（Coupons）
  - 活动统计（Campaign Analytics）
- 客户反馈（Customer Feedback）
  - 客户咨询（Inquiries）
  - 客户投诉（Complaints）
  - 客户建议（Suggestions）
  - 满意度分析（Satisfaction Analysis）

## REMOVED Requirements
无

## Technical Constraints
- 必须与现有 PMS、CRM、ERP 系统无缝集成
- 保持 API 接口向后兼容
- 前端组件复用现有 Element Plus 组件库
- 数据库变更需提供迁移脚本
- 所有新增功能需包含单元测试和集成测试

## Success Metrics
- 服务管理：技师排班冲突率 < 1%，服务响应时间 < 2 小时
- 商品管理：库存准确率 > 98%，缺货率 < 2%
- 订单管理：订单处理及时率 > 95%，客户满意度 > 4.5 星
- 营销活动：活动参与率提升 > 30%，转化率提升 > 20%
- 客户反馈：响应时间 < 1 小时，解决率 > 90%，满意度 > 4.5 星
