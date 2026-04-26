# 商家 PMS 系统 - Implementation Plan

## [ ] Task 1: 数据库设计和迁移脚本
- **Priority**: P0
- **Depends On**: None
- **Description**:
  - 设计 PMS 相关数据库表（约 20+ 张表）
  - 创建数据库迁移 SQL 脚本
  - 包含表结构、索引、外键约束
  - 创建初始化数据脚本（服务流程模板、服务标准模板等）
  
  **需要创建的表**:
  - 服务项目管理：service_item, service_process, service_standard, service_package, service_package_item
  - 预约管理：appointment, appointment_queue, appointment_reminder, appointment_exception
  - 服务过程管理：service_record, service_record_item, service_feedback, service_quality_check, service_exception, service_improvement
  - 技师管理：technician, technician_skill, technician_schedule, technician_leave, technician_training, technician_assessment, technician_commission_record
  - 评价管理：service_review, review_tag
  
- **Acceptance Criteria Addressed**: 所有数据库表设计
- **Test Requirements**:
  - `programmatic` TR-1.1: 所有表创建成功
  - `programmatic` TR-1.2: 索引和外键正确
  - `programmatic` TR-1.3: 初始化数据正确插入
- **Notes**: 使用 MySQL 8.0+ 特性，考虑性能优化

## [ ] Task 2: 实体类和 Mapper 层
- **Priority**: P0
- **Depends On**: Task 1
- **Description**:
  - 创建所有 PMS 相关实体类（约 25 个）
  - 创建对应的 Mapper 接口
  - 创建 Mapper XML 映射文件
  - 添加必要的关联查询方法
  
- **Acceptance Criteria Addressed**: 数据访问层
- **Test Requirements**:
  - `programmatic` TR-2.1: 所有实体类编译通过
  - `programmatic` TR-2.2: Mapper 方法可正常调用
  - `programmatic` TR-2.3: 关联查询正确
- **Notes**: 遵循项目现有规范，使用 MyBatis-Plus

## [ ] Task 3: 服务项目管理 Service 和 API
- **Priority**: P0
- **Depends On**: Task 2
- **Description**:
  - 创建 ServiceItemService（服务项目 CRUD）
  - 创建 ServiceProcessService（服务流程管理）
  - 创建 ServiceStandardService（服务标准管理）
  - 创建 ServicePackageService（服务套餐管理）
  - 创建 ServiceItemController（RESTful API）
  - 实现权限验证（@RequirePermission）
  
- **Acceptance Criteria Addressed**: 服务项目管理模块
- **Test Requirements**:
  - `programmatic` TR-3.1: 服务项目 CRUD API 正常
  - `programmatic` TR-3.2: 服务流程配置 API 正常
  - `programmatic` TR-3.3: 服务套餐 API 正常
- **Notes**: 使用@RequirePermission 进行权限控制

## [ ] Task 4: 预约管理 Service 和 API
- **Priority**: P0
- **Depends On**: Task 2
- **Description**:
  - 创建 AppointmentService（预约 CRUD、确认、取消）
  - 创建 AppointmentQueueService（预约排队）
  - 创建 AppointmentReminderService（预约提醒）
  - 创建 AppointmentExceptionService（异常处理）
  - 创建 AppointmentController
  - 实现定时任务（预约提醒）
  - 实现 WebSocket 实时通知
  
- **Acceptance Criteria Addressed**: 预约管理模块
- **Test Requirements**:
  - `programmatic` TR-4.1: 预约 CRUD API 正常
  - `programmatic` TR-4.2: 预约分配 API 正常
  - `programmatic` TR-4.3: 预约提醒定时任务正常
  - `programmatic` TR-4.4: WebSocket 通知正常
- **Notes**: 需要处理并发预约冲突

## [x] Task 5: 服务过程管理 Service 和 API
- **Priority**: P1
- **Depends On**: Task 4
- **Description**:
  - 创建 ServiceRecordService（服务记录）
  - 创建 ServiceFeedbackService（服务反馈）
  - 创建 ServiceQualityService（质量监控）
  - 创建 ServiceExceptionService（异常处理）
  - 创建 ServiceImprovementService（改进方案）
  - 创建 ServiceProcessController
  
- **Acceptance Criteria Addressed**: 服务过程管理模块
- **Test Requirements**:
  - `programmatic` TR-5.1: 服务记录 API 正常
  - `programmatic` TR-5.2: 服务反馈 API 正常
  - `programmatic` TR-5.3: 质量监控 API 正常
- **Notes**: 支持多媒体文件上传

## [x] Task 6: 技师/兽医管理 Service 和 API
- **Priority**: P1
- **Depends On**: Task 2
- **Description**:
  - 创建 TechnicianService（技师信息管理）
  - 创建 TechnicianSkillService（技能等级）
  - 创建 TechnicianScheduleService（排班管理）
  - 创建 TechnicianLeaveService（请假管理）
  - 创建 TechnicianTrainingService（培训记录）
  - 创建 TechnicianAssessmentService（考核记录）
  - 创建 TechnicianCommissionService（佣金结算）
  - 创建 TechnicianController
  
- **Acceptance Criteria Addressed**: 技师/兽医管理模块
- **Test Requirements**:
  - `programmatic` TR-6.1: 技师信息 API 正常
  - `programmatic` TR-6.2: 排班管理 API 正常
  - `programmatic` TR-6.3: 佣金结算 API 正常
- **Notes**: 排班使用日历组件

## [ ] Task 7: 项目数据分析 Service 和 API
- **Priority**: P1
- **Depends On**: Task 3, Task 4, Task 5, Task 6
- **Description**:
  - 创建 PmsAnalysisService（数据分析服务）
  - 实现服务量分析
  - 实现服务营收分析
  - 实现服务满意度分析
  - 实现技师绩效分析
  - 实现项目热度分析
  - 实现优化建议生成
  - 创建 PmsAnalysisController
  
- **Acceptance Criteria Addressed**: 项目数据分析模块
- **Test Requirements**:
  - `programmatic` TR-7.1: 数据分析 API 正常
  - `programmatic` TR-7.2: 统计数据准确
  - `programmatic` TR-7.3: 报表导出正常
- **Notes**: 使用缓存优化查询性能

## [ ] Task 8: 前端 - 服务项目管理页面
- **Priority**: P1
- **Depends On**: Task 3
- **Description**:
  - 创建 service-items/index.vue（服务项目列表）
  - 创建 service-items/edit.vue（服务项目编辑）
  - 创建 service-process/index.vue（服务流程管理）
  - 创建 service-standard/index.vue（服务标准管理）
  - 创建 service-package/index.vue（服务套餐管理）
  - 创建 API 调用模块 serviceItem.js
  
- **Acceptance Criteria Addressed**: 服务项目管理前端
- **Test Requirements**:
  - `programmatic` TR-8.1: 页面可正常访问
  - `programmatic` TR-8.2: CRUD 操作正常
  - `programmatic` TR-8.3: 表单验证正常
- **Notes**: 使用 Element Plus 组件

## [ ] Task 9: 前端 - 预约管理页面
- **Priority**: P1
- **Depends On**: Task 4
- **Description**:
  - 创建 appointments/index.vue（预约列表）
  - 创建 appointments/calendar.vue（预约日历）
  - 创建 appointments/edit.vue（预约编辑）
  - 创建 appointments/queue.vue（预约排队）
  - 创建 appointments/allocation.vue（预约分配）
  - 创建 API 调用模块 appointment.js
  
- **Acceptance Criteria Addressed**: 预约管理前端
- **Test Requirements**:
  - `programmatic` TR-9.1: 预约列表正常
  - `programmatic` TR-9.2: 日历视图正常
  - `programmatic` TR-9.3: 预约操作正常
- **Notes**: 使用日历组件展示预约

## [ ] Task 10: 前端 - 服务过程管理页面
- **Priority**: P1
- **Depends On**: Task 5
- **Description**:
  - 创建 service-records/index.vue（服务记录列表）
  - 创建 service-records/detail.vue（服务记录详情）
  - 创建 service-feedback/index.vue（服务反馈）
  - 创建 service-quality/index.vue（质量监控）
  - 创建 API 调用模块 serviceRecord.js
  
- **Acceptance Criteria Addressed**: 服务过程管理前端
- **Test Requirements**:
  - `programmatic` TR-10.1: 服务记录页面正常
  - `programmatic` TR-10.2: 反馈管理正常
  - `programmatic` TR-10.3: 质量监控正常
- **Notes**: 支持图片/视频预览

## [ ] Task 11: 前端 - 技师/兽医管理页面
- **Priority**: P1
- **Depends On**: Task 6
- **Description**:
  - 创建 technicians/index.vue（技师列表）
  - 创建 technicians/edit.vue（技师编辑）
  - 创建 technicians/schedule.vue（排班管理）
  - 创建 technicians/leave.vue（请假管理）
  - 创建 technicians/assessment.vue（考核管理）
  - 创建 technicians/commission.vue（佣金管理）
  - 创建 API 调用模块 technician.js
  
- **Acceptance Criteria Addressed**: 技师管理前端
- **Test Requirements**:
  - `programmatic` TR-11.1: 技师列表正常
  - `programmatic` TR-11.2: 排班界面正常
  - `programmatic` TR-11.3: 佣金管理正常
- **Notes**: 使用可视化排班组件

## [ ] Task 12: 前端 - 项目数据分析页面
- **Priority**: P1
- **Depends On**: Task 7
- **Description**:
  - 创建 pms-analysis/index.vue（数据分析首页）
  - 创建 pms-analysis/service-volume.vue（服务量分析）
  - 创建 pms-analysis/revenue.vue（营收分析）
  - 创建 pms-analysis/satisfaction.vue（满意度分析）
  - 创建 pms-analysis/performance.vue（绩效分析）
  - 创建 pms-analysis/popularity.vue（热度分析）
  - 创建 API 调用模块 pmsAnalysis.js
  
- **Acceptance Criteria Addressed**: 项目数据分析前端
- **Test Requirements**:
  - `programmatic` TR-12.1: 数据展示正常
  - `programmatic` TR-12.2: 图表渲染正常
  - `programmatic` TR-12.3: 数据导出正常
- **Notes**: 使用 ECharts 图表库

## [ ] Task 13: 前端 - 路由和导航配置
- **Priority**: P0
- **Depends On**: Task 8, Task 9, Task 10, Task 11, Task 12
- **Description**:
  - 修改 router/index.ts 添加 PMS 相关路由
  - 修改 MerchantLayout.vue 添加 PMS 导航菜单
  - 配置路由权限
  - 配置菜单权限
  
- **Acceptance Criteria Addressed**: 导航集成
- **Test Requirements**:
  - `programmatic` TR-13.1: 路由可正常访问
  - `programmatic` TR-13.2: 导航菜单显示正常
  - `programmatic` TR-13.3: 权限验证正常
- **Notes**: 左侧导航新增 PMS 系统入口

## [ ] Task 14: 集成测试
- **Priority**: P0
- **Depends On**: Task 3, Task 4, Task 5, Task 6, Task 7
- **Description**:
  - 创建后端集成测试类
  - 测试服务项目管理流程
  - 测试预约管理全流程
  - 测试服务过程管理流程
  - 测试技师管理流程
  - 测试数据分析准确性
  
- **Acceptance Criteria Addressed**: 所有模块集成测试
- **Test Requirements**:
  - `programmatic` TR-14.1: 集成测试通过率 100%
  - `programmatic` TR-14.2: 业务流程测试通过
  - `programmatic` TR-14.3: 性能测试达标
- **Notes**: 使用@Transactional 回滚测试数据

## [ ] Task 15: 前端集成测试
- **Priority**: P1
- **Depends On**: Task 8, Task 9, Task 10, Task 11, Task 12
- **Description**:
  - 创建前端测试文件
  - 测试页面组件渲染
  - 测试用户交互
  - 测试 API 调用
  - 测试权限控制
  
- **Acceptance Criteria Addressed**: 前端集成测试
- **Test Requirements**:
  - `programmatic` TR-15.1: 组件测试通过
  - `programmatic` TR-15.2: 交互测试通过
  - `programmatic` TR-15.3: E2E 测试通过
- **Notes**: 使用 Vitest + Playwright

# Task Dependencies
- Task 2 depends on Task 1
- Task 3 depends on Task 2
- Task 4 depends on Task 2
- Task 5 depends on Task 4
- Task 6 depends on Task 2
- Task 7 depends on Task 3, Task 4, Task 5, Task 6
- Task 8 depends on Task 3
- Task 9 depends on Task 4
- Task 10 depends on Task 5
- Task 11 depends on Task 6
- Task 12 depends on Task 7
- Task 13 depends on Task 8, Task 9, Task 10, Task 11, Task 12
- Task 14 depends on Task 3, Task 4, Task 5, Task 6, Task 7
- Task 15 depends on Task 8, Task 9, Task 10, Task 11, Task 12
