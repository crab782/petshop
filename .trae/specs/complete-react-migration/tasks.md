# React 前端迁移执行任务列表

## Phase 1: 用户端完成 + 核心基础设施 (P0 - 第 1 周)

### 用户端页面补全
- [x] Task 1.1: 迁移用户端剩余页面 (14 个) ✅
  - [x] SubTask 1.1.1: 迁移 reminder/index.vue - 提醒管理 ✅
  - [x] SubTask 1.1.2: 迁移 finance/installment/* - 分期功能 (5 个文件) ✅
  - [x] SubTask 1.1.3: 迁移 user-merchant/index.vue - 商家详情 ✅
  - [x] SubTask 1.1.4: 迁移 user-shop/index.vue - 店铺详情 ✅
  - [x] SubTask 1.1.5: 迁移 urgent-transfer-* - 紧急转让 (2 个文件) ✅
  - [x] SubTask 1.1.6: 迁移 user-announcements/* - 公告列表 (2 个文件) ✅
  - [x] SubTask 1.1.7: 迁移 appointment-confirm/index.vue - 预约确认 ✅
  - [x] SubTask 1.1.8: 迁移 pet-edit/index.vue - 编辑宠物 ✅
  - [x] SubTask 1.1.9: 迁移 profile-edit/index.vue - 编辑资料 ✅

### API 模块补充
- [x] Task 1.2: 迁移核心 API 模块 (10 个) ✅
  - [x] SubTask 1.2.1: 迁移 tracking.ts - 用户行为追踪 ✅
  - [x] SubTask 1.2.2: 迁移 logistics.ts - 物流查询 ✅
  - [x] SubTask 1.2.3: 迁移 merchant-loan.ts - 商户贷款 ✅
  - [x] SubTask 1.2.4: 迁移 insurance.ts - 保险服务 ✅
  - [x] SubTask 1.2.5: 迁移 finance.ts - 财务管理 ✅
  - [x] SubTask 1.2.6: 迁移 schedule.ts - 排班管理 ✅
  - [x] SubTask 1.2.7: 迁移 announcement.ts - 公告管理 ✅
  - [x] SubTask 1.2.8: 迁移 message.ts - 消息中心 ✅
  - [x] SubTask 1.2.9: 迁移 promotion.ts - 促销活动 ✅
  - [x] SubTask 1.2.10: 迁移 search.ts - 搜索服务 ✅

### 路由配置完善
- [x] Task 1.3: 创建模块化路由配置 ✅
  - [x] SubTask 1.3.1: 创建 router/modules/user.tsx - 用户路由 ✅
  - [x] SubTask 1.3.2: 创建 router/modules/merchant.tsx - 商家路由 ✅
  - [x] SubTask 1.3.3: 创建 router/modules/admin.tsx - 平台路由 ✅
  - [x] SubTask 1.3.4: 完善路由权限守卫 permission.tsx ✅

### Store 模块补充
- [x] Task 1.4: 补充核心 Store 模块
  - [x] SubTask 1.4.1: 创建 useAppointmentStore.ts - 预约状态 ✅
  - [x] SubTask 1.4.2: 创建 useOrderStore.ts - 订单状态 ✅
  - [x] SubTask 1.4.3: 创建 useCartStore.ts - 购物车状态 ✅

## Phase 2: 商家端 HIS 系统 + 高级功能 (P1 - 第 2-3 周)

### HIS 医疗系统迁移
- [x] Task 2.1: 迁移 HIS 系统页面 (20 个) ✅
  - [x] SubTask 2.1.1: 迁移 his/index.vue - HIS 首页 ✅
  - [x] SubTask 2.1.2: 迁移 his/medical-record/* - 病历管理 (3 个文件) ✅
  - [x] SubTask 2.1.3: 迁移 his/examination/* - 检查管理 (3 个文件) ✅
  - [x] SubTask 2.1.4: 迁移 his/treatment/* - 治疗管理 (3 个文件) ✅
  - [x] SubTask 2.1.5: 迁移 his/medicine/* - 药品管理 (4 个文件) ✅
  - [x] SubTask 2.1.6: 迁移 his/hospitalization/* - 住院管理 (3 个文件) ✅
  - [x] SubTask 2.1.7: 迁移 his/operating-room/* - 手术室管理 (3 个文件) ✅

### 商家端高级功能
- [x] Task 2.2: 迁移商家端高级功能页面 (30 个) ✅
  - [x] SubTask 2.2.1: 迁移 auction-manage/* - 拍卖管理 ✅
  - [x] SubTask 2.2.2: 迁移 finance/merchant-loan/* - 商户贷款 (4 个文件) ✅
  - [x] SubTask 2.2.3: 迁移 staff/* - 员工管理 (4 个文件) ✅
  - [x] SubTask 2.2.4: 迁移 roles/* - 角色管理 (2 个文件) ✅
  - [x] SubTask 2.2.5: 迁移 shop-*/* - 店铺管理 (7 个文件) ✅
  - [x] SubTask 2.2.6: 迁移 schedule/* - 排班管理 (2 个文件) ✅
  - [x] SubTask 2.2.7: 迁移 queue/index.vue - 排队叫号 ✅
  - [x] SubTask 2.2.8: 迁移 categories/index.vue - 分类管理 ✅
  - [x] SubTask 2.2.9: 迁移 settings/* - 设置 (3 个文件) ✅
  - [x] SubTask 2.2.10: 迁移 application/* - 入驻申请 (5 个文件) ✅

### 商家端 ERP 扩展
- [x] Task 2.3: 迁移 ERP 扩展功能 (20 个) ✅
  - [x] SubTask 2.3.1: 迁移 erp/inventory/* - 库存扩展 (4 个文件) ✅
  - [x] SubTask 2.3.2: 迁移 erp/purchase/* - 采购扩展 (4 个文件) ✅
  - [x] SubTask 2.3.3: 迁移 erp/sales/* - 销售扩展 (5 个文件) ✅
  - [x] SubTask 2.3.4: 迁移 erp/warehouse/* - 仓库扩展 (4 个文件) ✅

### 商家端 PMS/CRM/OA扩展
- [x] Task 2.4: 迁移 PMS/CRM/OA扩展功能 (25 个) ✅
  - [x] SubTask 2.4.1: 迁移 pms/technicians/* - 技师扩展 (5 个文件) ✅
  - [x] SubTask 2.4.2: 迁移 pms/service-*/* - 服务扩展 (4 个文件) ✅
  - [x] SubTask 2.4.3: 迁移 pms/appointments/* - 预约扩展 (4 个文件) ✅
  - [x] SubTask 2.4.4: 迁移 pms/analysis/* - 数据分析 (6 个文件) ✅
  - [x] SubTask 2.4.5: 迁移 crm/dashboard/index.vue - CRM 仪表板 ✅
  - [x] SubTask 2.4.6: 迁移 oa/*/* - OA 扩展 (5 个文件) ✅

### HIS API 补充
- [x] Task 2.5: 迁移 HIS 相关 API
  - [x] SubTask 2.5.1: 迁移 his.ts - HIS 系统 API ✅
  - [x] SubTask 2.5.2: 迁移 medical.ts - 医疗服务 API ✅
  - [x] SubTask 2.5.3: 迁移 medical-record.ts - 医疗记录 API ✅

## Phase 3: 平台端核心系统 (P1 - 第 4-5 周)

### BI 商业智能系统
- [ ] Task 3.1: 迁移 BI 系统页面 (15 个)
  - [ ] SubTask 3.1.1: 迁移 bi/dashboard/index.vue - BI 仪表板
  - [ ] SubTask 3.1.2: 迁移 bi/analysis/index.vue - 商业分析
  - [ ] SubTask 3.1.3: 迁移 bi/reports/index.vue - 数据报表
  - [ ] SubTask 3.1.4: 迁移 bi/realtime-dashboard/index.vue - 实时看板
  - [ ] SubTask 3.1.5: 迁移 bi/predictions/index.vue - 预测分析
  - [ ] SubTask 3.1.6: 迁移 bi/alerts/index.vue - 预警管理
  - [ ] SubTask 3.1.7: 迁移 bi/collection/index.vue - 数据采集
  - [ ] SubTask 3.1.8: 迁移 bi/recommendations/index.vue - 智能推荐
  - [ ] SubTask 3.1.9: 迁移 bi/region-heatmap/index.vue - 区域热力图
  - [ ] SubTask 3.1.10: 迁移 bi/merchant-weights/index.vue - 商家权重
  - [ ] SubTask 3.1.11: 迁移 bi/analysis/users/index.vue - 用户分析
  - [ ] SubTask 3.1.12: 迁移 bi/analysis/shops/index.vue - 店铺分析
  - [ ] SubTask 3.1.13: 迁移 bi/analysis/products/index.vue - 商品分析
  - [ ] SubTask 3.1.14: 迁移 bi/analysis/marketing/index.vue - 营销分析
  - [ ] SubTask 3.1.15: 迁移 bi/analysis/multi-dimension/index.vue - 多维度分析

### 平台 CRM 系统
- [ ] Task 3.2: 迁移平台 CRM 页面 (20 个)
  - [ ] SubTask 3.2.1: 迁移 admin/crm/user-management/* - 用户管理 (4 个文件)
  - [ ] SubTask 3.2.2: 迁移 admin/crm/member-management/* - 会员管理 (4 个文件)
  - [ ] SubTask 3.2.3: 迁移 admin/crm/marketing/* - 营销管理 (5 个文件)
  - [ ] SubTask 3.2.4: 迁移 admin/crm/customer-service/* - 客服管理 (4 个文件)
  - [ ] SubTask 3.2.5: 迁移 admin/crm/reputation/* - 评价管理 (3 个文件)

### 平台 OA 系统
- [ ] Task 3.3: 迁移平台 OA 页面 (20 个)
  - [ ] SubTask 3.3.1: 迁移 admin/oa/approval/* - 审批管理 (3 个文件)
  - [ ] SubTask 3.3.2: 迁移 admin/oa/meeting/* - 会议管理 (3 个文件)
  - [ ] SubTask 3.3.3: 迁移 admin/oa/task/* - 任务管理 (4 个文件)
  - [ ] SubTask 3.3.4: 迁移 admin/oa/document/* - 文档管理 (3 个文件)
  - [ ] SubTask 3.3.5: 迁移 admin/oa/material/* - 资料管理 (4 个文件)
  - [ ] SubTask 3.3.6: 迁移 admin/oa/meeting-room/index.vue - 会议室管理

### 平台路由模块
- [ ] Task 3.4: 创建平台端路由模块
  - [ ] SubTask 3.4.1: 创建 router/modules/bi.tsx - BI 路由
  - [ ] SubTask 3.4.2: 创建 router/modules/crm.tsx - CRM 路由
  - [ ] SubTask 3.4.3: 创建 router/modules/oa.tsx - OA 路由
  - [ ] SubTask 3.4.4: 创建 router/modules/erp.tsx - ERP 路由
  - [ ] SubTask 3.4.5: 创建 router/modules/pms.tsx - PMS 路由
  - [ ] SubTask 3.4.6: 创建 router/modules/risk.tsx - 风控路由

### BI Store 模块
- [ ] Task 3.5: 创建 BI 相关 Store
  - [ ] SubTask 3.5.1: 创建 useBIStore.ts - BI 主状态
  - [ ] SubTask 3.5.2: 创建 useBIDashboardStore.ts - BI 仪表板状态
  - [ ] SubTask 3.5.3: 创建 useBIRealtimeStore.ts - BI 实时数据状态
  - [ ] SubTask 3.5.4: 创建 useBIReportsStore.ts - BI 报表状态

## Phase 4: 商家端剩余功能完成 (P2 - 第 6 周)

### 商家端页面收尾
- [ ] Task 4.1: 迁移商家端剩余页面 (30 个)
  - [ ] SubTask 4.1.1: 迁移 merchant-home/index.vue - 商家首页 (新版)
  - [ ] SubTask 4.1.2: 迁移 product-reviews/index.vue - 商品评价
  - [ ] SubTask 4.1.3: 迁移 statistics/revenue.vue - 营收统计
  - [ ] SubTask 4.1.4: 迁移 service-pricing/index.vue - 服务定价
  - [ ] SubTask 4.1.5: 迁移 prescription/* - 处方管理 (2 个文件)
  - [ ] SubTask 4.1.6: 迁移所有 merchant/* 目录下的剩余页面

### 商家端 API 补充
- [ ] Task 4.2: 迁移商家端 API 模块 (10 个)
  - [ ] SubTask 4.2.1: 迁移 merchantStaff.ts - 商家员工 API
  - [ ] SubTask 4.2.2: 迁移 merchantSalary.ts - 商家薪资 API
  - [ ] SubTask 4.2.3: 迁移 merchantRole.ts - 商家角色 API
  - [ ] SubTask 4.2.4: 迁移 merchantAttendance.ts - 商家考勤 API
  - [ ] SubTask 4.2.5: 迁移 merchant-medical.ts - 商家医疗 API
  - [ ] SubTask 4.2.6: 迁移 productCategory.ts - 商品分类 API
  - [ ] SubTask 4.2.7: 迁移 toolIntegration.ts - 工具集成 API
  - [ ] SubTask 4.2.8: 迁移 map.ts - 地图服务 API
  - [ ] SubTask 4.2.9: 迁移 priceMonitor.ts - 价格监控 API
  - [ ] SubTask 4.2.10: 迁移 notification.ts - 通知管理 API

## Phase 5: 平台端剩余功能 + 质量提升 (P2 - 第 7 周)

### 平台运营管理
- [ ] Task 5.1: 迁移平台运营页面 (25 个)
  - [ ] SubTask 5.1.1: 迁移 admin/operation-users/* - 运营人员管理
  - [ ] SubTask 5.1.2: 迁移 admin/platform-info/* - 平台信息管理 (2 个文件)
  - [ ] SubTask 5.1.3: 迁移 admin/pricing-rules/* - 定价规则
  - [ ] SubTask 5.1.4: 迁移 admin/marketing-activity/* - 营销活动
  - [ ] SubTask 5.1.5: 迁移 admin/data-statistics/* - 数据统计 (7 个文件)
  - [ ] SubTask 5.1.6: 迁移 admin/finance/* - 财务管理 (7 个文件)

### 合规与风控
- [ ] Task 5.2: 迁移合规与风控页面 (25 个)
  - [ ] SubTask 5.2.1: 迁移 admin/privacy-config/index.vue - 隐私保护
  - [ ] SubTask 5.2.2: 迁移 admin/compliance-policy/* - 合规政策 (2 个文件)
  - [ ] SubTask 5.2.3: 迁移 admin/compliance-audit/index.vue - 合规审核
  - [ ] SubTask 5.2.4: 迁移 admin/technician-qualification/index.vue - 技师资质
  - [ ] SubTask 5.2.5: 迁移 admin/service-dispute/index.vue - 服务纠纷
  - [ ] SubTask 5.2.6: 迁移 admin/risk/*/* - 风控扩展 (18 个文件)

### 工作流与开放平台
- [ ] Task 5.3: 迁移工作流与开放平台 (10 个)
  - [ ] SubTask 5.3.1: 迁移 admin/workflow/* - 工作流 (4 个文件)
  - [ ] SubTask 5.3.2: 迁移 admin/admin-api-*/* - 开放平台 (4 个文件)
  - [ ] SubTask 5.3.3: 迁移 admin/admin-audit-*/* - 审计日志 (6 个文件)

### 基础管理页面
- [ ] Task 5.4: 迁移基础管理页面 (20 个)
  - [ ] SubTask 5.4.1: 迁移 admin/admin-users/index.vue - 用户管理
  - [ ] SubTask 5.4.2: 迁移 admin/admin-merchants/index.vue - 商家管理
  - [ ] SubTask 5.4.3: 迁移 admin/admin-products/index.vue - 商品管理
  - [ ] SubTask 5.4.4: 迁移 admin/admin-services/index.vue - 服务管理
  - [ ] SubTask 5.4.5: 迁移 admin/admin-announcements/index.vue - 公告管理
  - [ ] SubTask 5.4.6: 迁移 admin/admin-activities/index.vue - 活动管理
  - [ ] SubTask 5.4.7: 迁移 admin/admin-reviews/index.vue - 评价管理
  - [ ] SubTask 5.4.8: 迁移 admin/*-config/* - 配置管理 (6 个文件)

### 平台端 API 补充
- [ ] Task 5.5: 迁移平台端 API 模块 (8 个)
  - [ ] SubTask 5.5.1: 迁移 riskControl.ts - 风险控制 API
  - [ ] SubTask 5.5.2: 迁移 riskRule.ts - 风控规则 API
  - [ ] SubTask 5.5.3: 迁移 riskAuditLog.ts - 风控审计 API
  - [ ] SubTask 5.5.4: 迁移 platform-operations.ts - 平台运营 API
  - [ ] SubTask 5.5.5: 迁移 workflow.ts - 工作流 API
  - [ ] SubTask 5.5.6: 迁移 audit.ts - 审计日志 API
  - [ ] SubTask 5.5.7: 迁移 brushOrder.ts - 刷单检测 API
  - [ ] SubTask 5.5.8: 迁移 imageAudit.ts - 图片审核 API

### 质量提升
- [ ] Task 5.6: 代码质量提升
  - [ ] SubTask 5.6.1: 添加组件单元测试
  - [ ] SubTask 5.6.2: 性能优化（懒加载、预加载）
  - [ ] SubTask 5.6.3: 代码审查和重构
  - [ ] SubTask 5.6.4: 文档完善

# Task Dependencies

## Phase 1 Dependencies
- [Task 1.1] 无依赖，可并行执行
- [Task 1.2] 无依赖，可并行执行
- [Task 1.3] 依赖 [Task 1.1] 完成
- [Task 1.4] 无依赖，可并行执行

## Phase 2 Dependencies
- [Task 2.1] 依赖 [Task 1.2] HIS API 完成
- [Task 2.2] 依赖 [Task 1.3] 路由配置完成
- [Task 2.3] 依赖 [Task 1.2] ERP API 完成
- [Task 2.4] 依赖 [Task 1.3] 路由配置完成
- [Task 2.5] 无依赖，可并行执行

## Phase 3 Dependencies
- [Task 3.1] 依赖 [Task 3.5] BI Store 完成
- [Task 3.2] 依赖 [Task 3.4] CRM 路由完成
- [Task 3.3] 依赖 [Task 3.4] OA 路由完成
- [Task 3.4] 依赖 [Phase 1] 完成
- [Task 3.5] 依赖 [Phase 1] 完成

## Phase 4 Dependencies
- [Task 4.1] 依赖 [Task 2.2] 完成
- [Task 4.2] 无依赖，可并行执行

## Phase 5 Dependencies
- [Task 5.1] 依赖 [Phase 3] 完成
- [Task 5.2] 依赖 [Phase 3] 完成
- [Task 5.3] 依赖 [Phase 3] 完成
- [Task 5.4] 依赖 [Phase 3] 完成
- [Task 5.5] 无依赖，可并行执行
- [Task 5.6] 依赖所有页面迁移完成
