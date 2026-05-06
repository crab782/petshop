# Tasks

## 第一阶段：基础设施完善（预计 5 天）

- [x] Task 1: 建立 UniApp 工具库
  - [x] SubTask 1.1: 创建 request.ts 封装 uni.request（支持请求/响应拦截器）
  - [x] SubTask 1.2: 创建 router.ts 封装路由跳转（uni.navigateTo 等）
  - [x] SubTask 1.3: 创建 storage.ts 封装本地存储（uni.setStorage/getStorage）
  - [x] SubTask 1.4: 创建 utils.ts 常用工具函数
  - [x] SubTask 1.5: 测试工具库功能完整性

- [x] Task 2: 补充核心 API 模块（高优先级）
  - [x] SubTask 2.1: 创建 address.ts 地址管理 API
  - [x] SubTask 2.2: 创建 appointment.ts 预约管理 API
  - [x] SubTask 2.3: 创建 review.ts 评价管理 API
  - [x] SubTask 2.4: 创建 message.ts 消息通知 API
  - [x] SubTask 2.5: 创建 payment.ts 支付相关 API
  - [x] SubTask 2.6: 创建 notification.ts 系统通知 API
  - [x] SubTask 2.7: 更新 api/index.ts 导出所有模块

- [x] Task 3: 完善状态管理（Stores）
  - [x] SubTask 3.1: 创建 merchant.ts 商家状态管理
  - [x] SubTask 3.2: 创建 appointment.ts 预约状态管理
  - [x] SubTask 3.3: 创建 member.ts 会员状态管理
  - [x] SubTask 3.4: 更新 stores/index.ts 导出所有模块

## 第二阶段：UI 组件库建设（预计 3 天）

- [x] Task 4: 建立基础 UI 组件库
  - [x] SubTask 4.1: 创建 Button.vue 按钮组件
  - [x] SubTask 4.2: 创建 Card.vue 卡片组件
  - [x] SubTask 4.3: 创建 Input.vue 输入框组件
  - [x] SubTask 4.4: 创建 Select.vue 选择器组件
  - [x] SubTask 4.5: 创建 Tabs.vue 标签页组件
  - [x] SubTask 4.6: 创建 Badge.vue 徽章组件
  - [x] SubTask 4.7: 创建 Avatar.vue 头像组件
  - [x] SubTask 4.8: 创建 components/index.ts 统一导出

- [x] Task 5: 创建业务组件
  - [x] SubTask 5.1: 创建 ReviewCard.vue 评价卡片组件
  - [x] SubTask 5.2: 创建 ImageGallery.vue 图片画廊组件
  - [x] SubTask 5.3: 创建 MerchantCard.vue 商家卡片组件
  - [x] SubTask 5.4: 创建 ProductTypeTag.vue 商品类型标签组件

## 第三阶段：用户端功能完善（预计 5 天）

- [x] Task 6: 补充用户端缺失页面
  - [x] SubTask 6.1: 创建 medical-record/list.vue 医疗记录列表
  - [x] SubTask 6.2: 创建 medical-record/detail.vue 医疗记录详情
  - [x] SubTask 6.3: 创建 reminder/index.vue 提醒服务
  - [x] SubTask 6.4: 创建 membership/index.vue 会员中心
  - [x] SubTask 6.5: 创建 user-book/index.vue 预约记录
  - [x] SubTask 6.6: 创建 notifications/index.vue 通知列表
  - [x] SubTask 6.7: 更新 pages.json 添加路由配置

- [x] Task 7: 创建宠物领养功能
  - [x] SubTask 7.1: 创建 adoption/list.vue 领养列表
  - [x] SubTask 7.2: 创建 adoption/detail.vue 领养详情
  - [x] SubTask 7.3: 创建 adoption/apply.vue 领养申请
  - [x] SubTask 7.4: 创建 adoption.ts API 模块

## 第四阶段：商家端功能补充（预计 8 天）

- [ ] Task 8: 商家 CRM 客户管理基础
  - [ ] SubTask 8.1: 创建 merchant/customer/list.vue 客户列表
  - [ ] SubTask 8.2: 创建 merchant/customer/detail.vue 客户详情
  - [ ] SubTask 8.3: 创建 merchant-crm.ts API 模块
  - [ ] SubTask 8.4: 更新 pages.json 添加路由

- [ ] Task 9: 商家 PMS 服务管理基础
  - [ ] SubTask 9.1: 创建 merchant/service-record/list.vue 服务记录列表
  - [ ] SubTask 9.2: 创建 merchant/technician/list.vue 技师列表
  - [ ] SubTask 9.3: 创建 merchant-pms.ts API 模块
  - [ ] SubTask 9.4: 更新 pages.json 添加路由

- [ ] Task 10: 商家员工管理
  - [ ] SubTask 10.1: 创建 merchant/staff/list.vue 员工列表
  - [ ] SubTask 10.2: 创建 merchant/staff/edit.vue 员工编辑
  - [ ] SubTask 10.3: 创建 merchant-staff.ts API 模块
  - [ ] SubTask 10.4: 更新 pages.json 添加路由

- [ ] Task 11: 商家统计分析
  - [ ] SubTask 11.1: 创建 merchant/stats/revenue.vue 营收统计
  - [ ] SubTask 11.2: 创建 merchant/stats/appointment.vue 预约统计
  - [ ] SubTask 11.3: 创建 merchant-stats.ts API 模块

## 第五阶段：平台端功能补充（预计 5 天）

- [ ] Task 12: 平台 BI 数据分析基础
  - [ ] SubTask 12.1: 创建 admin/bi/overview.vue 数据概览
  - [ ] SubTask 12.2: 创建 admin-bi.ts API 模块
  - [ ] SubTask 12.3: 更新 pages.json 添加路由

- [ ] Task 13: 平台风险控制基础
  - [ ] SubTask 13.1: 创建 admin/risk/list.vue 风险列表
  - [ ] SubTask 13.2: 创建 admin-risk.ts API 模块
  - [ ] SubTask 13.3: 更新 pages.json 添加路由

- [ ] Task 14: 平台 ERP 监管基础
  - [ ] SubTask 14.1: 创建 admin/erp/monitor.vue 监管列表
  - [ ] SubTask 14.2: 创建 admin-erp.ts API 模块
  - [ ] SubTask 14.3: 更新 pages.json 添加路由

## 第六阶段：测试与优化（预计 2 天）

- [ ] Task 15: 功能测试
  - [ ] SubTask 15.1: 测试所有新增 API 模块
  - [ ] SubTask 15.2: 测试所有新增页面功能
  - [ ] SubTask 15.3: 测试所有新增组件
  - [ ] SubTask 15.4: 测试所有 stores 功能

- [ ] Task 16: 性能优化
  - [ ] SubTask 16.1: 优化图片加载（懒加载）
  - [ ] SubTask 16.2: 优化列表渲染（分页/虚拟列表）
  - [ ] SubTask 16.3: 优化包体积（按需加载）
  - [ ] SubTask 16.4: 真机测试主流设备

# Task Dependencies

## 依赖关系
- [Task 2] depends on [Task 1] (API 模块依赖工具库)
- [Task 3] depends on [Task 1] (Stores 依赖工具库)
- [Task 4] depends on [] (可并行)
- [Task 5] depends on [Task 4] (业务组件依赖基础组件)
- [Task 6] depends on [Task 2, Task 3] (页面依赖 API 和 Store)
- [Task 7] depends on [Task 2] (领养功能依赖 API)
- [Task 8] depends on [Task 2, Task 3] (CRM 依赖 API 和 Store)
- [Task 9] depends on [Task 2, Task 3] (PMS 依赖 API 和 Store)
- [Task 10] depends on [Task 2] (员工管理依赖 API)
- [Task 11] depends on [Task 2] (统计依赖 API)
- [Task 12] depends on [Task 2] (BI 依赖 API)
- [Task 13] depends on [Task 2] (风控依赖 API)
- [Task 14] depends on [Task 2] (ERP 依赖 API)
- [Task 15] depends on [Task 6, Task 7, Task 8, Task 9, Task 10, Task 11, Task 12, Task 13, Task 14]
- [Task 16] depends on [Task 15]

## 可并行任务
- Task 4, Task 5 可并行
- Task 6, Task 7 可并行
- Task 8, Task 9, Task 10, Task 11 可并行
- Task 12, Task 13, Task 14 可并行
