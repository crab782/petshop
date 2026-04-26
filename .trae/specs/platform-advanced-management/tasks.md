# 平台端高级管理系统 - 任务清单

## 后端任务

### Task 1: 数据库设计和迁移脚本
- **Priority**: P0
- **Depends On**: None
- **Description**:
  - 设计平台管理相关数据库表（约 15 张表）
  - 创建数据库迁移 SQL 脚本
  - 包含表结构、索引、外键约束
  
  **需要创建的表**:
  - 平台信息管理：platform_info, platform_announcement, platform_rule, platform_policy
  - 运营人员管理：operation_user, operation_role, operation_permission, operation_attendance, operation_salary, operation_performance
  - 平台设置：platform_setting, pricing_rule, promotion_rule, appointment_rule, transaction_rule
  - 数据统计：data_statistics, data_export_log, data_warning
  
- **验收标准**: 所有数据库表设计完成，索引和外键正确
- **测试要求**:
  - `programmatic` TR-1.1: 所有表创建成功
  - `programmatic` TR-1.2: 索引和外键正确
  - `programmatic` TR-1.3: 初始化数据正确插入

### [x] Task 2: 实体类和 Mapper 层
- **Priority**: P0
- **Depends On**: Task 1
- **Description**:
  - 创建所有平台管理相关实体类（约 15 个）
  - 创建对应的 Mapper 接口
  - 创建 Mapper XML 映射文件
  - 添加必要的关联查询方法
  
- **验收标准**: 数据访问层完成
- **测试要求**:
  - `programmatic` TR-2.1: 所有实体类编译通过
  - `programmatic` TR-2.2: Mapper 方法可正常调用

### [x] Task 3: 平台信息管理 Service 和 API
- **Priority**: P0
- **Depends On**: Task 2
- **Description**:
  - 创建 PlatformInfoService（平台信息管理）
  - 创建 PlatformAnnouncementService（公告管理）
  - 创建 PlatformRuleService（规则政策管理）
  - 创建 PlatformInfoController（RESTful API）
  - 实现权限验证
  
- **验收标准**: 平台信息管理模块完成
- **测试要求**:
  - `programmatic` TR-3.1: 平台信息 CRUD API 正常
  - `programmatic` TR-3.2: 公告管理 API 正常
  - `programmatic` TR-3.3: 规则政策 API 正常

### [x] Task 4: 运营人员管理 Service 和 API
- **Priority**: P0
- **Depends On**: Task 2
- **Description**:
  - 创建 OperationUserService（运营人员管理）
  - 创建 OperationRoleService（角色权限管理）
  - 创建 OperationAttendanceService（考勤管理）
  - 创建 OperationSalaryService（薪资管理）
  - 创建 OperationPerformanceService（绩效管理）
  - 创建 OperationUserController（RESTful API）
  
- **验收标准**: 运营人员管理模块完成
- **测试要求**:
  - `programmatic` TR-4.1: 运营人员 CRUD API 正常
  - `programmatic` TR-4.2: 角色权限 API 正常
  - `programmatic` TR-4.3: 考勤薪资 API 正常
  - `programmatic` TR-4.4: 绩效考核 API 正常

### [x] Task 5: 平台设置 Service 和 API
- **Priority**: P0
- **Depends On**: Task 2
- **Description**:
  - 创建 PlatformSettingService（平台设置）
  - 创建 PricingRuleService（定价规则）
  - 创建 PromotionRuleService（优惠规则）
  - 创建 AppointmentRuleService（预约规则）
  - 创建 TransactionRuleService（交易规则）
  - 创建 PlatformSettingController（RESTful API）
  
- **验收标准**: 平台设置模块完成
- **测试要求**:
  - `programmatic` TR-5.1: 平台设置 API 正常
  - `programmatic` TR-5.2: 定价规则 API 正常
  - `programmatic` TR-5.3: 优惠规则 API 正常

### [x] Task 6: 数据统计 Service 和 API
- **Priority**: P0
- **Depends On**: Task 2
- **Description**:
  - 创建 DataStatisticsService（数据统计）
  - 创建 DataExportService（数据导出）
  - 创建 DataWarningService（数据预警）
  - 创建 DataStatisticsController（RESTful API）
  - 实现缓存优化（Redis）
  - 实现异步统计（@Async）
  
- **验收标准**: 数据统计模块完成
- **测试要求**:
  - `programmatic` TR-6.1: 数据统计 API 正常
  - `programmatic` TR-6.2: 统计数据准确
  - `programmatic` TR-6.3: 数据导出正常
  - `programmatic` TR-6.4: 数据预警正常

## 前端任务

### Task 7: 前端 - 平台信息管理页面
- **Priority**: P1
- **Depends On**: Task 3
- **Description**:
  - 创建 platform-info/index.vue（平台信息）
  - 创建 platform-announcement/index.vue（公告管理）
  - 创建 platform-rule/index.vue（规则政策）
  - 创建 API 调用模块 platformInfo.js
  
- **验收标准**: 平台信息管理前端完成
- **测试要求**:
  - `programmatic` TR-7.1: 页面可正常访问
  - `programmatic` TR-7.2: CRUD 操作正常

### Task 8: 前端 - 运营人员管理页面
- **Priority**: P1
- **Depends On**: Task 4
- **Description**:
  - 创建 operation-users/index.vue（运营人员列表）
  - 创建 operation-users/edit.vue（编辑人员）
  - 创建 operation-roles/index.vue（角色管理）
  - 创建 operation-attendance/index.vue（考勤管理）
  - 创建 operation-salary/index.vue（薪资管理）
  - 创建 operation-performance/index.vue（绩效考核）
  - 创建 API 调用模块 operationUser.js
  
- **验收标准**: 运营人员管理前端完成
- **测试要求**:
  - `programmatic` TR-8.1: 人员管理页面正常
  - `programmatic` TR-8.2: 考勤薪资页面正常
  - `programmatic` TR-8.3: 绩效考核页面正常

### Task 9: 前端 - 平台设置页面
- **Priority**: P1
- **Depends On**: Task 5
- **Description**:
  - 创建 platform-settings/index.vue（平台设置）
  - 创建 pricing-rules/index.vue（定价规则）
  - 创建 promotion-rules/index.vue（优惠规则）
  - 创建 appointment-rules/index.vue（预约规则）
  - 创建 transaction-rules/index.vue（交易规则）
  - 创建 API 调用模块 platformSetting.js
  
- **验收标准**: 平台设置前端完成
- **测试要求**:
  - `programmatic` TR-9.1: 设置页面正常
  - `programmatic` TR-9.2: 规则配置正常

### Task 10: 前端 - 数据统计页面
- **Priority**: P1
- **Depends On**: Task 6
- **Description**:
  - 创建 data-statistics/index.vue（数据统计首页）
  - 创建 data-statistics/revenue.vue（营收统计）
  - 创建 data-statistics/orders.vue（订单统计）
  - 创建 data-statistics/users.vue（用户统计）
  - 创建 data-statistics/shops.vue（店铺统计）
  - 创建 data-statistics/products.vue（商品统计）
  - 创建 data-statistics/warning.vue（数据预警）
  - 创建 API 调用模块 dataStatistics.js
  - 使用 ECharts 图表库
  
- **验收标准**: 数据统计前端完成
- **测试要求**:
  - `programmatic` TR-10.1: 数据展示正常
  - `programmatic` TR-10.2: 图表渲染正常
  - `programmatic` TR-10.3: 数据导出正常

### [x] Task 11: 前端 - 路由和导航配置
- **Priority**: P0
- **Depends On**: Task 7, Task 8, Task 9, Task 10
- **Description**:
  - 修改 router/index.ts 添加平台管理相关路由
  - 修改 AdminLayout.vue 添加导航菜单
  - 配置路由权限
  
- **验收标准**: 导航集成完成
- **测试要求**:
  - `programmatic` TR-11.1: 路由可正常访问
  - `programmatic` TR-11.2: 导航菜单显示正常

### Task 12: 集成测试
- **Priority**: P0
- **Depends On**: Task 3, Task 4, Task 5, Task 6
- **Description**:
  - 创建后端集成测试类
  - 测试平台信息管理流程
  - 测试运营人员管理流程
  - 测试平台设置流程
  - 测试数据统计准确性
  
- **验收标准**: 所有模块集成测试完成
- **测试要求**:
  - `programmatic` TR-12.1: 集成测试通过率 100%
  - `programmatic` TR-12.2: 业务流程测试通过

### [x] Task 13: 前端集成测试
- **Priority**: P1
- **Depends On**: Task 7, Task 8, Task 9, Task 10
- **Description**:
  - 创建前端测试文件
  - 测试页面组件渲染
  - 测试用户交互
  - 测试 API 调用
  
- **验收标准**: 前端集成测试完成
- **测试要求**:
  - `programmatic` TR-13.1: 组件测试通过
  - `programmatic` TR-13.2: 交互测试通过

# Task Dependencies
- Task 2 depends on Task 1
- Task 3 depends on Task 2
- Task 4 depends on Task 2
- Task 5 depends on Task 2
- Task 6 depends on Task 2
- Task 7 depends on Task 3
- Task 8 depends on Task 4
- Task 9 depends on Task 5
- Task 10 depends on Task 6
- Task 11 depends on Task 7, Task 8, Task 9, Task 10
- Task 12 depends on Task 3, Task 4, Task 5, Task 6
- Task 13 depends on Task 7, Task 8, Task 9, Task 10
