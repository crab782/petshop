# Tasks

## Phase 1: 数据库和基础架构 (Database & Infrastructure)

- [x] Task 1: 创建数据库迁移脚本
  - [x] Task 1.1: 创建 CRM 相关表的 SQL 迁移文件
  - [x] Task 1.2: 初始化会员等级默认数据
  - [x] Task 1.3: 验证数据库表创建成功

## Phase 2: 后端实体层和数据访问层 (Backend Entity & Mapper Layer)

- [x] Task 2: 创建 CRM Entity 类
  - [x] Task 2.1: 创建 CrmCustomer 实体类
  - [x] Task 2.2: 创建 CrmCustomerTag、CrmCustomerFollowup 实体类
  - [x] Task 2.3: 创建 CrmMemberLevel、CrmMember 实体类
  - [x] Task 2.4: 创建 CrmMarketingCampaign、CrmCoupon、CrmCouponInstance 实体类
  - [x] Task 2.5: 创建 CrmServiceRequest、CrmSatisfactionSurvey、CrmReferral 实体类

- [x] Task 3: 创建 Mapper 接口
  - [x] Task 3.1: 创建所有 CRM 实体的 Mapper 接口
  - [x] Task 3.2: 配置 MyBatis-Plus 支持

## Phase 3: 后端服务层 (Backend Service Layer)

- [x] Task 4: 创建 CRM Service 层
  - [x] Task 4.1: 创建 CustomerService 接口和实现（客户管理）
  - [x] Task 4.2: 创建 MemberService 接口和实现（会员管理）
  - [x] Task 4.3: 创建 MarketingService 接口和实现（营销管理）
  - [x] Task 4.4: 创建 CrmServiceRequestService 接口和实现（客户服务）
  - [x] Task 4.5: 创建 RepurchaseService 接口和实现（复购管理）
  - [x] Task 4.6: 实现客户自动归档逻辑
  - [x] Task 4.7: 实现会员等级自动升级逻辑
  - [x] Task 4.8: 实现积分计算逻辑

## Phase 4: 后端控制器层 (Backend Controller Layer)

- [x] Task 5: 创建 CRM Controller 层
  - [x] Task 5.1: 创建 CustomerController（客户管理 API）
  - [x] Task 5.2: 创建 MemberController（会员管理 API）
  - [x] Task 5.3: 创建 MarketingController（营销管理 API）
  - [x] Task 5.4: 创建 ServiceRequestController（客户服务 API）
  - [x] Task 5.5: 创建 RepurchaseController（复购管理 API）
  - [x] Task 5.6: 添加 API 文档注解（SpringDoc）

## Phase 5: 后端 DTO 和工具类 (Backend DTO & Utils)

- [x] Task 6: 创建 CRM DTO 类
  - [x] Task 6.1: 创建客户相关 DTO（CustomerDTO, CustomerStatsDTO）
  - [x] Task 6.2: 创建会员相关 DTO（MemberDTO, MemberLevelDTO, PointsLogDTO）
  - [x] Task 6.3: 创建营销相关 DTO（CampaignDTO, CouponDTO）
  - [ ] Task 6.4: 创建服务请求相关 DTO（ServiceRequestDTO）
  - [ ] Task 6.5: 创建统计类 DTO（CustomerPortraitDTO, MarketingStatsDTO）

## Phase 6: 前端 API 调用层 (Frontend API Layer)

- [x] Task 7: 创建前端 CRM API 模块
  - [x] Task 7.1: 在 src/api/ 创建 crm.ts 文件
  - [x] Task 7.2: 实现客户管理 API 调用函数
  - [x] Task 7.3: 实现会员管理 API 调用函数
  - [x] Task 7.4: 实现营销管理 API 调用函数
  - [x] Task 7.5: 实现客户服务 API 调用函数
  - [x] Task 7.6: 实现复购管理 API 调用函数

## Phase 7: 前端页面组件 - 客户管理 (Frontend - Customer Management)

- [x] Task 8: 创建客户管理页面
  - [x] Task 8.1: 创建 merchant/crm/customers/index.vue（客户列表页）
  - [x] Task 8.2: 创建 merchant/crm/customers/detail.vue（客户详情页）
  - [x] Task 8.3: 创建 merchant/crm/customers/edit.vue（客户编辑页）
  - [x] Task 8.4: 创建 merchant/crm/tags/index.vue（标签管理页）
  - [x] Task 8.5: 创建 merchant/crm/followups/index.vue（跟进记录页）

## Phase 8: 前端页面组件 - 会员管理 (Frontend - Member Management)

- [x] Task 9: 创建会员管理页面
  - [x] Task 9.1: 创建 merchant/crm/members/index.vue（会员列表页）
  - [x] Task 9.2: 创建 merchant/crm/members/detail.vue（会员详情页）
  - [x] Task 9.3: 创建 merchant/crm/levels/index.vue（会员等级管理页）
  - [x] Task 9.4: 创建 merchant/crm/points/index.vue（积分管理页）
  - [x] Task 9.5: 创建 merchant/crm/members/expiring.vue（即将过期会员页）

## Phase 9: 前端页面组件 - 营销管理 (Frontend - Marketing Management)

- [x] Task 10: 创建营销管理页面
  - [x] Task 10.1: 创建 merchant/crm/marketing/campaigns/index.vue（活动列表页）
  - [x] Task 10.2: 创建 merchant/crm/marketing/campaigns/edit.vue（活动编辑页）
  - [x] Task 10.3: 创建 merchant/crm/marketing/coupons/index.vue（优惠券列表页）
  - [x] Task 10.4: 创建 merchant/crm/marketing/coupons/edit.vue（优惠券编辑页）
  - [x] Task 10.5: 创建 merchant/crm/marketing/stats/index.vue（营销统计页）

## Phase 10: 前端页面组件 - 客户服务 (Frontend - Customer Service)

- [x] Task 11: 创建客户服务页面
  - [x] Task 11.1: 创建 merchant/crm/service/requests/index.vue（服务请求列表页）
  - [x] Task 11.2: 创建 merchant/crm/service/requests/detail.vue（请求详情页）
  - [x] Task 11.3: 创建 merchant/crm/service/surveys/index.vue（满意度调查页）
  - [x] Task 11.4: 创建 merchant/crm/service/complaints/index.vue（投诉处理页）

## Phase 11: 前端页面组件 - 复购管理 (Frontend - Repurchase Management)

- [x] Task 12: 创建复购管理页面
  - [x] Task 12.1: 创建 merchant/crm/repurchase/index.vue（复购管理页）
  - [x] Task 12.2: 创建 merchant/crm/repurchase/reminders/index.vue（复购提醒页）
  - [x] Task 12.3: 创建 merchant/crm/repurchase/referrals/index.vue（推荐管理页）
  - [x] Task 12.4: 创建 merchant/crm/dashboard/index.vue（CRM 数据看板页）

## Phase 12: 路由和菜单集成 (Routing & Menu Integration)

- [ ] Task 13: 集成到商家端
  - [ ] Task 13.1: 在 router/index.ts 添加 CRM 相关路由配置
  - [ ] Task 13.2: 在 MerchantLayout.vue 添加 CRM 菜单项
  - [ ] Task 13.3: 配置路由权限和守卫
  - [ ] Task 13.4: 测试路由跳转

## Phase 13: 定时任务和自动化 (Scheduled Tasks & Automation)

- [ ] Task 14: 实现定时任务
  - [ ] Task 14.1: 创建会员过期检查定时任务
  - [ ] Task 14.2: 创建优惠券过期检查定时任务
  - [ ] Task 14.3: 创建复购提醒定时任务
  - [ ] Task 14.4: 创建会员等级自动升级定时任务

## Phase 14: 数据同步和集成 (Data Sync & Integration)

- [ ] Task 15: 实现数据同步
  - [ ] Task 15.1: 订单完成时同步客户数据
  - [ ] Task 15.2: 消费完成后更新会员积分
  - [ ] Task 15.3: 评价数据同步到 CRM
  - [ ] Task 15.4: 实现客户自动归档功能

## Phase 15: 测试和优化 (Testing & Optimization)

- [ ] Task 16: 后端测试
  - [ ] Task 16.1: 编写客户管理 API 测试
  - [ ] Task 16.2: 编写会员管理 API 测试
  - [ ] Task 16.3: 编写营销管理 API 测试
  - [ ] Task 16.4: 编写客户服务 API 测试

- [ ] Task 17: 前端测试
  - [ ] Task 17.1: 测试客户管理页面功能
  - [ ] Task 17.2: 测试会员管理页面功能
  - [ ] Task 17.3: 测试营销管理页面功能
  - [ ] Task 17.4: 测试路由和菜单

- [ ] Task 18: 性能优化
  - [ ] Task 18.1: 优化大数据量查询
  - [ ] Task 18.2: 添加统计缓存
  - [ ] Task 18.3: 优化图片上传

## Phase 16: 文档和部署 (Documentation & Deployment)

- [ ] Task 19: 文档编写
  - [ ] Task 19.1: 更新 API 文档
  - [ ] Task 19.2: 编写用户使用手册
  - [ ] Task 19.3: 编写部署文档

- [ ] Task 20: 部署准备
  - [ ] Task 20.1: 执行数据库迁移
  - [ ] Task 20.2: 验证生产环境配置
  - [ ] Task 20.3: 准备初始化数据

# Task Dependencies

## 依赖关系说明

### 基础依赖
- Task 1 (数据库) → Task 2-5 (后端所有任务)
- Task 2-3 (Entity/Mapper) → Task 4 (Service)
- Task 4 (Service) → Task 5 (Controller)
- Task 5 (Controller) → Task 6 (DTO)

### 前后端依赖
- Task 7 (前端 API) → Task 8-12 (前端页面)
- Task 5 (后端 API) → Task 7 (前端 API 调用)

### 集成依赖
- Task 8-12 (页面组件) → Task 13 (路由菜单集成)
- Task 2-5 (后端基础) → Task 14 (定时任务)
- Task 4 (Service) → Task 15 (数据同步)

### 测试依赖
- Task 5 (Controller 完成) → Task 16 (后端测试)
- Task 13 (路由完成) → Task 17 (前端测试)
- Task 16-17 (测试完成) → Task 18 (性能优化)

## 并行执行建议

### 可并行执行的任务组

**组 1 - 后端基础层** (可并行):
- Task 2 (Entity 类) - 可分 5 个子任务并行
- Task 3 (Mapper 接口) - 可在 Entity 完成后立即执行

**组 2 - 后端服务层** (可并行):
- Task 4.1-4.5 (各模块 Service) - 可并行开发
- Task 6 (DTO 类) - 可分 5 个子任务并行

**组 3 - 前端 API 和页面** (可并行):
- Task 7 (API 模块) - 可在后端 API 设计确定后开始
- Task 8-12 (前端页面) - 各模块页面可并行开发
  - Task 8 (客户管理页面)
  - Task 9 (会员管理页面)
  - Task 10 (营销管理页面)
  - Task 11 (客户服务页面)
  - Task 12 (复购管理页面)

**组 4 - 测试** (可并行):
- Task 16 (后端测试) - 各模块测试可并行
- Task 17 (前端测试) - 各页面测试可并行

### 推荐执行顺序

1. **阶段 1** (串行): Task 1 → Task 2 → Task 3
2. **阶段 2** (并行): Task 4 (Service) + Task 6 (DTO)
3. **阶段 3** (串行): Task 5 (Controller)
4. **阶段 4** (并行): Task 7 (前端 API) + Task 14 (定时任务) + Task 15 (数据同步)
5. **阶段 5** (并行): Task 8-12 (前端页面，5 个模块并行)
6. **阶段 6** (串行): Task 13 (路由集成)
7. **阶段 7** (并行): Task 16-17 (测试)
8. **阶段 8** (串行): Task 18-20 (优化和部署)
