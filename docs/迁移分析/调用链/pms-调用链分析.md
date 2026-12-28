# pms（服务/预约(PMS)）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/pms-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

## 1. 范围与口径

- 本模块接口数：**173**（来自接口清单；相同 URL 不同 Method 分行；多路径映射分行）。
- 追踪范围：Controller 方法 → 注入的 Service/Component（接口按全部实现展开）→ Mapper/Repository 数据访问；同步追踪辅助方法、跨模块 Service、事务注解、缓存注解/直接缓存调用、事件/消息、WebSocket 推送、第三方 HTTP/SDK 调用、数据修改与返回组装。
- 静态分析边界：未运行应用，不执行反射/动态代理；接口多实现按全部展开并在“尚未确认的问题”中注明运行时选择；`@Async`、事件监听器、`@TransactionalEventListener` 的后续执行不继续展开；XML 动态 SQL 静态展开摘要。
- 全局约定：
  - 事务：以 `@Transactional` 注解为准；项目未发现 `TransactionTemplate`；自调用/同类调用绕过 Spring 代理时不生效，文档按注解位置标注并提示。
  - 缓存：`CacheConfig` 的 Caffeine `CacheManager` 为 `@Primary`，`RedisConfig` 另有 Redis `CacheManager`；`@Cacheable/@CacheEvict/@CachePut` 默认落 Caffeine 本地缓存（待运行确认）。业务代码未发现直接 `RedisTemplate` 读写；`DataCacheManager` 为进程内 `ConcurrentHashMap` 缓存（未发现调用方）。
  - 消息/事件：未发现 Kafka/RabbitMQ/RocketMQ 等消息队列调用；事件发布仅见 `ApplicationEventPublisher`（`WebhookEventPublisher`）；站内推送见 `BiMessageBroker`/WebSocket `session.sendMessage`。
  - 第三方调用：HTTP 主要使用 `RestTemplate`（地图/物流/支付/Webhook/数据适配器）；支付宝使用阿里 SDK `AlipayClient`；未发现 `WebClient`、Feign、OkHttp、`HttpUtil`。
  - 逻辑删除与乐观锁：实体字段 `@TableLogic` 由 MyBatis-Plus 生效（BaseMapper delete/deleteById 变为逻辑删除）；`@Version` 字段存在（如 BiMerchantWeight、BiAlertAction），但 `MybatisPlusConfig` 仅注册分页插件、未注册 `OptimisticLockerInnerInterceptor`，乐观锁是否生效标为待确认。
  - 唯一约束：合并解析仓库根目录/`migrations/`/`数据库备份/` 的 SQL 建表与 ALTER 唯一约束，仅作静态参考，实际数据库约束需以运行库为准。

## 2. 模块统计

| 指标 | 数值 |
|---|---:|
| Controller 数 | 28 |
| 接口数 | 173 |
| 有数据库读取的接口 | 42 |
| 有数据库写入（INSERT/UPDATE/DELETE）的接口 | 0 |
| 调用链带 @Transactional 的接口 | 10 |
| 调用链带缓存注解/缓存访问的接口 | 10 |
| 有第三方 HTTP/SDK 调用的接口 | 0 |
| 有事件发布/消息/WebSocket 推送的接口 | 2 |
| 调用链分析失败的接口 | 0 |

## 3. 接口调用链索引

| # | 接口 | Controller.方法 | 调用链摘要 | 数据表 | 事务 | 副作用 | 待确认项数 |
|---:|---|---|---|---|---|---|---:|
| 1 | `GET /api/merchant/pms/analysis/overview` | `PmsAnalysisController.getOverview` | PmsAnalysisController.getOverview → PmsAnalysisController.getCurrentMerchant → PmsAnalysisService.getOverview → 等 4 个方法 → MerchantMapper.selectOne[READ] | merchant、service、appointment、review | — | DB读、缓存 | 1 |
| 2 | `GET /api/merchant/pms/analysis/service-volume` | `PmsAnalysisController.getServiceVolume` | PmsAnalysisController.getServiceVolume → PmsAnalysisController.getCurrentMerchant → PmsAnalysisService.getServiceVolumeStats → 等 7 个方法 → MerchantMapper.selectOne[READ] | merchant、appointment、service | — | DB读、缓存 | 1 |
| 3 | `GET /api/merchant/pms/analysis/revenue` | `PmsAnalysisController.getRevenue` | PmsAnalysisController.getRevenue → PmsAnalysisController.getCurrentMerchant → PmsAnalysisService.getRevenueAnalysis → 等 7 个方法 → MerchantMapper.selectOne[READ] | merchant、appointment、service | — | DB读、缓存 | 1 |
| 4 | `GET /api/merchant/pms/analysis/satisfaction` | `PmsAnalysisController.getSatisfaction` | PmsAnalysisController.getSatisfaction → PmsAnalysisController.getCurrentMerchant → PmsAnalysisService.getSatisfactionAnalysis → 等 5 个方法 → MerchantMapper.selectOne[READ] | merchant、review、service | — | DB读、缓存 | 1 |
| 5 | `GET /api/merchant/pms/analysis/performance` | `PmsAnalysisController.getPerformance` | PmsAnalysisController.getPerformance → PmsAnalysisController.getCurrentMerchant → PmsAnalysisService.getTechnicianPerformance → 等 4 个方法 → MerchantMapper.selectOne[READ] | merchant、appointment、review | — | DB读、缓存 | 1 |
| 6 | `GET /api/merchant/pms/analysis/popularity` | `PmsAnalysisController.getPopularity` | PmsAnalysisController.getPopularity → PmsAnalysisController.getCurrentMerchant → PmsAnalysisService.getPopularityAnalysis → 等 4 个方法 → MerchantMapper.selectOne[READ] | merchant、appointment、service | — | DB读、缓存 | 1 |
| 7 | `GET /api/merchant/pms/analysis/trends` | `PmsAnalysisController.getTrends` | PmsAnalysisController.getTrends → PmsAnalysisController.getCurrentMerchant → PmsAnalysisService.getTrendAnalysis → 等 4 个方法 → MerchantMapper.selectOne[READ] | merchant、appointment | — | DB读、缓存 | 1 |
| 8 | `POST /api/merchant/pms/analysis/export` | `PmsAnalysisController.exportAnalysis` | PmsAnalysisController.exportAnalysis → PmsAnalysisController.getCurrentMerchant → PmsAnalysisService.exportAnalysisReport → 等 11 个方法 → MerchantMapper.selectOne[READ] | merchant、service、appointment、review | — | DB读、缓存 | 1 |
| 9 | `GET /api/merchant/pms/analysis/suggestions` | `PmsAnalysisController.getSuggestions` | PmsAnalysisController.getSuggestions → PmsAnalysisController.getCurrentMerchant → PmsAnalysisService.generateSuggestions → 等 5 个方法 → MerchantMapper.selectOne[READ] | merchant、service、appointment、review | — | DB读、事件/推送、缓存、异步 | 1 |
| 10 | `GET /api/merchant/pms/analysis/comprehensive` | `PmsAnalysisController.getComprehensiveAnalysis` | PmsAnalysisController.getComprehensiveAnalysis → PmsAnalysisController.getCurrentMerchant → PmsAnalysisService.getOverview → 等 19 个方法 → MerchantMapper.selectOne[READ] | merchant、service、appointment、review | — | DB读、事件/推送、缓存、异步 | 1 |
| 11 | `GET /api/merchant/pms/appointments` | `PmsAppointmentController.getAppointmentList` | PmsAppointmentController.getAppointmentList → PmsAppointmentController.getCurrentMerchant → PmsAppointmentServiceImpl.getAppointmentList → MerchantMapper.selectOne[READ] | merchant | — | DB读 | 1 |
| 12 | `GET /api/merchant/pms/appointments/{id}` | `PmsAppointmentController.getAppointmentDetail` | PmsAppointmentController.getAppointmentDetail → PmsAppointmentController.getCurrentMerchant → PmsAppointmentServiceImpl.getAppointmentById → MerchantMapper.selectOne[READ] | merchant | — | DB读 | 1 |
| 13 | `POST /api/merchant/pms/appointments` | `PmsAppointmentController.createAppointment` | PmsAppointmentController.createAppointment → PmsAppointmentController.getCurrentMerchant → PmsAppointmentServiceImpl.createAppointment → MerchantMapper.selectOne[READ] | merchant | — | DB读 | 1 |
| 14 | `PUT /api/merchant/pms/appointments/{id}` | `PmsAppointmentController.updateAppointment` | PmsAppointmentController.updateAppointment → PmsAppointmentController.getCurrentMerchant → PmsAppointmentServiceImpl.updateAppointment → MerchantMapper.selectOne[READ] | merchant | — | DB读 | 1 |
| 15 | `DELETE /api/merchant/pms/appointments/{id}` | `PmsAppointmentController.cancelAppointment` | PmsAppointmentController.cancelAppointment → PmsAppointmentController.getCurrentMerchant → PmsAppointmentServiceImpl.cancelAppointment → MerchantMapper.selectOne[READ] | merchant | — | DB读 | 1 |
| 16 | `PUT /api/merchant/pms/appointments/{id}/confirm` | `PmsAppointmentController.confirmAppointment` | PmsAppointmentController.confirmAppointment → PmsAppointmentController.getCurrentMerchant → PmsAppointmentServiceImpl.confirmAppointment → MerchantMapper.selectOne[READ] | merchant | — | DB读 | 1 |
| 17 | `PUT /api/merchant/pms/appointments/{id}/allocate` | `PmsAppointmentController.allocateTechnician` | PmsAppointmentController.allocateTechnician → PmsAppointmentController.getCurrentMerchant → PmsAppointmentServiceImpl.allocateTechnician → MerchantMapper.selectOne[READ] | merchant | — | DB读 | 1 |
| 18 | `GET /api/merchant/pms/appointments/queue` | `PmsAppointmentController.getAppointmentQueue` | PmsAppointmentController.getAppointmentQueue → PmsAppointmentController.getCurrentMerchant → PmsAppointmentQueueServiceImpl.getQueueList → MerchantMapper.selectOne[READ] | merchant | — | DB读 | 1 |
| 19 | `PUT /api/merchant/pms/appointments/{id}/remind` | `PmsAppointmentController.sendReminder` | PmsAppointmentController.sendReminder → PmsAppointmentController.getCurrentMerchant → PmsAppointmentReminderServiceImpl.sendReminder → MerchantMapper.selectOne[READ] | merchant | — | DB读 | 1 |
| 20 | `GET /api/merchant/pms/appointments/exceptions` | `PmsAppointmentController.getExceptions` | PmsAppointmentController.getExceptions → PmsAppointmentController.getCurrentMerchant → PmsAppointmentExceptionServiceImpl.getExceptions → MerchantMapper.selectOne[READ] | merchant | — | DB读 | 1 |
| 21 | `POST /api/merchant/pms/appointments/{id}/exception` | `PmsAppointmentController.reportException` | PmsAppointmentController.reportException → PmsAppointmentController.getCurrentMerchant → PmsAppointmentExceptionServiceImpl.reportException → MerchantMapper.selectOne[READ] | merchant | — | DB读 | 1 |
| 22 | `GET /api/merchant/pms/appointments/calendar` | `PmsAppointmentController.getCalendarData` | PmsAppointmentController.getCalendarData → PmsAppointmentController.getCurrentMerchant → PmsAppointmentServiceImpl.getCalendarData → MerchantMapper.selectOne[READ] | merchant | — | DB读 | 1 |
| 23 | `GET /api/merchant/pms/appointments/stats` | `PmsAppointmentController.getAppointmentStats` | PmsAppointmentController.getAppointmentStats → PmsAppointmentController.getCurrentMerchant → PmsAppointmentServiceImpl.getAppointmentStats → MerchantMapper.selectOne[READ] | merchant | — | DB读 | 1 |
| 24 | `GET /api/merchant/pms/service-items` | `PmsServiceItemController.getServiceItems` | PmsServiceItemController.getServiceItems → PmsServiceItemController.getCurrentMerchant → PmsServiceItemServiceImpl.findByMerchantIdAndStatus → 等 4 个方法 → MerchantMapper.selectOne[READ] | merchant | — | DB读 | 1 |
| 25 | `GET /api/merchant/pms/service-items/{id}` | `PmsServiceItemController.getServiceItemDetail` | PmsServiceItemController.getServiceItemDetail → PmsServiceItemController.getCurrentMerchant → PmsServiceItemServiceImpl.findByIdWithMerchant → MerchantMapper.selectOne[READ] | merchant | — | DB读 | 1 |
| 26 | `POST /api/merchant/pms/service-items` | `PmsServiceItemController.createServiceItem` | PmsServiceItemController.createServiceItem → PmsServiceItemController.getCurrentMerchant → PmsServiceItemServiceImpl.create → MerchantMapper.selectOne[READ] | merchant | 有 | DB读 | 2 |
| 27 | `PUT /api/merchant/pms/service-items/{id}` | `PmsServiceItemController.updateServiceItem` | PmsServiceItemController.updateServiceItem → PmsServiceItemController.getCurrentMerchant → PmsServiceItemServiceImpl.update → MerchantMapper.selectOne[READ] | merchant | 有 | DB读 | 2 |
| 28 | `DELETE /api/merchant/pms/service-items/{id}` | `PmsServiceItemController.deleteServiceItem` | PmsServiceItemController.deleteServiceItem → PmsServiceItemController.getCurrentMerchant → PmsServiceItemServiceImpl.delete → MerchantMapper.selectOne[READ] | merchant | 有 | DB读 | 2 |
| 29 | `PUT /api/merchant/pms/service-items/batch/status` | `PmsServiceItemController.batchUpdateServiceItemsStatus` | PmsServiceItemController.batchUpdateServiceItemsStatus → PmsServiceItemController.getCurrentMerchant → PmsServiceItemServiceImpl.batchUpdateStatus → MerchantMapper.selectOne[READ] | merchant | 有 | DB读 | 1 |
| 30 | `DELETE /api/merchant/pms/service-items/batch` | `PmsServiceItemController.batchDeleteServiceItems` | PmsServiceItemController.batchDeleteServiceItems → PmsServiceItemController.getCurrentMerchant → PmsServiceItemServiceImpl.batchDelete → MerchantMapper.selectOne[READ] | merchant | 有 | DB读 | 2 |
| 31 | `GET /api/merchant/pms/service-processes` | `PmsServiceItemController.getServiceProcesses` | PmsServiceItemController.getServiceProcesses → PmsServiceItemController.getCurrentMerchant → PmsServiceProcessServiceImpl.listByServiceItemId → 等 4 个方法 → MerchantMapper.selectOne[READ] | merchant | — | DB读 | 1 |
| 32 | `POST /api/merchant/pms/service-items/{id}/processes` | `PmsServiceItemController.addServiceProcess` | PmsServiceItemController.addServiceProcess → PmsServiceItemController.getCurrentMerchant → PmsServiceItemServiceImpl.findByIdWithMerchant → MerchantMapper.selectOne[READ] | merchant | 有 | DB读 | 2 |
| 33 | `PUT /api/merchant/pms/service-items/{id}/standards` | `PmsServiceItemController.updateServiceStandard` | PmsServiceItemController.updateServiceStandard → PmsServiceItemController.getCurrentMerchant → PmsServiceItemServiceImpl.findByIdWithMerchant → 等 6 个方法 → MerchantMapper.selectOne[READ] | merchant | 有 | DB读 | 2 |
| 34 | `GET /api/merchant/pms/service-packages` | `PmsServiceItemController.getServicePackages` | PmsServiceItemController.getServicePackages → PmsServiceItemController.getCurrentMerchant → PmsServicePackageServiceImpl.findByMerchantId → MerchantMapper.selectOne[READ] | merchant | — | DB读 | 1 |
| 35 | `POST /api/merchant/pms/service-packages` | `PmsServiceItemController.createServicePackage` | PmsServiceItemController.createServicePackage → PmsServiceItemController.getCurrentMerchant → PmsServicePackageServiceImpl.create → MerchantMapper.selectOne[READ] | merchant | 有 | DB读 | 2 |
| 36 | `PUT /api/merchant/pms/service-packages/{id}` | `PmsServiceItemController.updateServicePackage` | PmsServiceItemController.updateServicePackage → PmsServiceItemController.getCurrentMerchant → PmsServicePackageServiceImpl.update → MerchantMapper.selectOne[READ] | merchant | 有 | DB读 | 2 |
| 37 | `DELETE /api/merchant/pms/service-packages/{id}` | `PmsServiceItemController.deleteServicePackage` | PmsServiceItemController.deleteServicePackage → PmsServiceItemController.getCurrentMerchant → PmsServicePackageServiceImpl.delete → MerchantMapper.selectOne[READ] | merchant | 有 | DB读 | 2 |
| 38 | `GET /api/merchant/pms/service-records` | `PmsServiceProcessController.getServiceRecords` | PmsServiceProcessController.getServiceRecords → PmsServiceProcessController.getCurrentMerchantId → PmsServiceRecordServiceImpl.list | — | — | — | 1 |
| 39 | `POST /api/merchant/pms/service-records` | `PmsServiceProcessController.createServiceRecord` | PmsServiceProcessController.createServiceRecord → PmsServiceProcessController.getCurrentMerchantId → PmsServiceRecordServiceImpl.create | — | — | — | 1 |
| 40 | `GET /api/merchant/pms/service-records/{id}` | `PmsServiceProcessController.getServiceRecordDetail` | PmsServiceProcessController.getServiceRecordDetail → PmsServiceProcessController.getCurrentMerchantId → PmsServiceRecordServiceImpl.getById | — | — | — | 1 |
| 41 | `PUT /api/merchant/pms/service-records/{id}` | `PmsServiceProcessController.updateServiceRecord` | PmsServiceProcessController.updateServiceRecord → PmsServiceProcessController.getCurrentMerchantId → PmsServiceRecordServiceImpl.update | — | — | — | 1 |
| 42 | `POST /api/merchant/pms/service-records/{id}/feedback` | `PmsServiceProcessController.addServiceFeedback` | PmsServiceProcessController.addServiceFeedback → PmsServiceProcessController.getCurrentMerchantId → MerchantUserDetails.getId → 等 4 个方法 | — | — | — | 1 |
| 43 | `GET /api/merchant/pms/service-records/{id}/quality` | `PmsServiceProcessController.getQualityChecks` | PmsServiceProcessController.getQualityChecks → PmsServiceProcessController.getCurrentMerchantId → PmsServiceQualityServiceImpl.listByRecordId | — | — | — | 1 |
| 44 | `POST /api/merchant/pms/service-records/{id}/quality` | `PmsServiceProcessController.createQualityCheck` | PmsServiceProcessController.createQualityCheck → PmsServiceProcessController.getCurrentMerchantId → MerchantUserDetails.getId → 等 4 个方法 | — | — | — | 1 |
| 45 | `GET /api/merchant/pms/service-exceptions` | `PmsServiceProcessController.getServiceExceptions` | PmsServiceProcessController.getServiceExceptions → PmsServiceProcessController.getCurrentMerchantId → PmsServiceExceptionServiceImpl.list | — | — | — | 1 |
| 46 | `POST /api/merchant/pms/service-exceptions` | `PmsServiceProcessController.reportServiceException` | PmsServiceProcessController.reportServiceException → PmsServiceProcessController.getCurrentMerchantId → MerchantUserDetails.getId → 等 4 个方法 | — | — | — | 1 |
| 47 | `PUT /api/merchant/pms/service-exceptions/{id}` | `PmsServiceProcessController.handleServiceException` | PmsServiceProcessController.handleServiceException → PmsServiceProcessController.getCurrentMerchantId → PmsServiceExceptionServiceImpl.handle | — | — | — | 1 |
| 48 | `GET /api/merchant/pms/service-improvements` | `PmsServiceProcessController.getServiceImprovements` | PmsServiceProcessController.getServiceImprovements → PmsServiceProcessController.getCurrentMerchantId → PmsServiceImprovementServiceImpl.list | — | — | — | 1 |
| 49 | `POST /api/merchant/pms/service-improvements` | `PmsServiceProcessController.createServiceImprovement` | PmsServiceProcessController.createServiceImprovement → PmsServiceProcessController.getCurrentMerchantId → PmsServiceImprovementServiceImpl.create | — | — | — | 1 |
| 50 | `PUT /api/merchant/pms/service-improvements/{id}` | `PmsServiceProcessController.updateServiceImprovement` | PmsServiceProcessController.updateServiceImprovement → PmsServiceProcessController.getCurrentMerchantId → PmsServiceImprovementServiceImpl.update | — | — | — | 1 |
| 51 | `GET /api/merchant/pms/service-process/{recordId}/stats` | `PmsServiceProcessController.getServiceProcessStats` | PmsServiceProcessController.getServiceProcessStats → PmsServiceProcessController.getCurrentMerchantId → PmsServiceProcessServiceImpl.getServiceProcessStats | — | — | — | 1 |
| 52 | `GET /api/merchant/pms/technicians` | `PmsTechnicianController.getTechnicians` | PmsTechnicianController.getTechnicians → PmsTechnicianController.getCurrentUser → PmsTechnicianServiceImpl.findByMerchantId | — | — | — | 1 |
| 53 | `GET /api/merchant/pms/technicians/{id}` | `PmsTechnicianController.getTechnicianDetail` | PmsTechnicianController.getTechnicianDetail → PmsTechnicianController.getCurrentUser → PmsTechnicianServiceImpl.findById | — | — | — | 1 |
| 54 | `POST /api/merchant/pms/technicians` | `PmsTechnicianController.createTechnician` | PmsTechnicianController.createTechnician → PmsTechnicianController.getCurrentUser → PmsTechnicianServiceImpl.create | — | — | — | 1 |
| 55 | `PUT /api/merchant/pms/technicians/{id}` | `PmsTechnicianController.updateTechnician` | PmsTechnicianController.updateTechnician → PmsTechnicianController.getCurrentUser → PmsTechnicianServiceImpl.update | — | — | — | 1 |
| 56 | `DELETE /api/merchant/pms/technicians/{id}` | `PmsTechnicianController.deleteTechnician` | PmsTechnicianController.deleteTechnician → PmsTechnicianController.getCurrentUser → PmsTechnicianServiceImpl.delete | — | — | — | 1 |
| 57 | `GET /api/merchant/pms/technicians/{id}/skills` | `PmsTechnicianController.getTechnicianSkills` | PmsTechnicianController.getTechnicianSkills → PmsTechnicianController.getCurrentUser → PmsTechnicianServiceImpl.getTechnicianSkills | — | — | — | 1 |
| 58 | `PUT /api/merchant/pms/technicians/{id}/skills` | `PmsTechnicianController.updateTechnicianSkills` | PmsTechnicianController.updateTechnicianSkills → PmsTechnicianController.getCurrentUser → PmsTechnicianServiceImpl.updateTechnicianSkills | — | — | — | 1 |
| 59 | `GET /api/merchant/pms/technicians/schedules` | `PmsTechnicianController.getSchedules` | PmsTechnicianController.getSchedules → PmsTechnicianController.getCurrentUser → PmsTechnicianScheduleServiceImpl.findByTechnicianId → 等 5 个方法 | — | — | — | 1 |
| 60 | `POST /api/merchant/pms/technicians/schedules` | `PmsTechnicianController.createSchedule` | PmsTechnicianController.createSchedule → PmsTechnicianController.getCurrentUser → PmsTechnicianScheduleServiceImpl.create | — | — | — | 1 |
| 61 | `DELETE /api/merchant/pms/technicians/schedules/{id}` | `PmsTechnicianController.deleteSchedule` | PmsTechnicianController.deleteSchedule → PmsTechnicianController.getCurrentUser → PmsTechnicianScheduleServiceImpl.delete | — | — | — | 1 |
| 62 | `GET /api/merchant/pms/technicians/leaves` | `PmsTechnicianController.getLeaves` | PmsTechnicianController.getLeaves → PmsTechnicianController.getCurrentUser → PmsTechnicianLeaveServiceImpl.findByTechnicianId → 等 4 个方法 | — | — | — | 1 |
| 63 | `POST /api/merchant/pms/technicians/leaves` | `PmsTechnicianController.createLeave` | PmsTechnicianController.createLeave → PmsTechnicianController.getCurrentUser → PmsTechnicianLeaveServiceImpl.create | — | — | — | 1 |
| 64 | `PUT /api/merchant/pms/technicians/leaves/{id}` | `PmsTechnicianController.approveLeave` | PmsTechnicianController.approveLeave → PmsTechnicianController.getCurrentUser → PmsTechnicianLeaveServiceImpl.approve | — | — | — | 1 |
| 65 | `GET /api/merchant/pms/technicians/trainings` | `PmsTechnicianController.getTrainings` | PmsTechnicianController.getTrainings → PmsTechnicianController.getCurrentUser → PmsTechnicianTrainingServiceImpl.findByTechnicianId → 等 4 个方法 | — | — | — | 1 |
| 66 | `POST /api/merchant/pms/technicians/trainings` | `PmsTechnicianController.createTraining` | PmsTechnicianController.createTraining → PmsTechnicianController.getCurrentUser → PmsTechnicianTrainingServiceImpl.create | — | — | — | 1 |
| 67 | `GET /api/merchant/pms/technicians/assessments` | `PmsTechnicianController.getAssessments` | PmsTechnicianController.getAssessments → PmsTechnicianController.getCurrentUser → PmsTechnicianAssessmentServiceImpl.findByTechnicianId → 等 4 个方法 | — | — | — | 1 |
| 68 | `POST /api/merchant/pms/technicians/assessments` | `PmsTechnicianController.createAssessment` | PmsTechnicianController.createAssessment → PmsTechnicianController.getCurrentUser → PmsTechnicianAssessmentServiceImpl.create | — | — | — | 1 |
| 69 | `GET /api/merchant/pms/technicians/commissions` | `PmsTechnicianController.getCommissions` | PmsTechnicianController.getCommissions → PmsTechnicianController.getCurrentUser → PmsTechnicianCommissionServiceImpl.findByTechnicianId → 等 4 个方法 | — | — | — | 1 |
| 70 | `POST /api/merchant/pms/technicians/commissions` | `PmsTechnicianController.createCommission` | PmsTechnicianController.createCommission → PmsTechnicianController.getCurrentUser → PmsTechnicianCommissionServiceImpl.create | — | — | — | 1 |
| 71 | `GET /api/services` | `ServiceController.getServices` | ServiceController.getServices → PetServiceService.searchServices → PetServiceMapper.selectPage[READ] | service | — | DB读 | 1 |
| 72 | `GET /api/services/{id}` | `ServiceController.getServiceById` | ServiceController.getServiceById → PetServiceService.findById → PetServiceMapper.selectById[READ] | service | — | DB读 | 1 |
| 73 | `GET /api/services/search` | `ServiceController.searchServices` | ServiceController.searchServices → PetServiceService.searchServices → PetServiceMapper.selectPage[READ] | service | — | DB读 | 1 |
| 74 | `GET /api/services/recommended` | `ServiceController.getRecommendedServices` | ServiceController.getRecommendedServices → PetServiceService.getRecommendedServices → PetServiceMapper.selectList[READ] | service | — | DB读 | 1 |
| 75 | `GET /api/services/by-category/{categoryId}` | `ServiceController.getServicesByCategory` | ServiceController.getServicesByCategory → ServiceCategoryServiceImpl.findById → PetServiceService.findAll → PetServiceMapper.selectList[READ] | service | — | DB读 | 1 |
| 76 | `GET /api/services/types` | `ServiceController.getServiceTypes` | ServiceController.getServiceTypes | — | — | — | 1 |
| 77 | `GET /api/admin/pms/appointment/exceptions` | `PmsAppointmentExceptionController.getExceptionList` | PmsAppointmentExceptionController.getExceptionList | — | — | — | 1 |
| 78 | `GET /api/admin/pms/appointment/exceptions/{id}` | `PmsAppointmentExceptionController.getExceptionDetail` | PmsAppointmentExceptionController.getExceptionDetail | — | — | — | 1 |
| 79 | `POST /api/admin/pms/appointment/exceptions/{id}/handle` | `PmsAppointmentExceptionController.handleException` | PmsAppointmentExceptionController.handleException | — | — | — | 1 |
| 80 | `GET /api/admin/pms/appointment/monitor/realtime` | `PmsAppointmentMonitorController.getRealtimeMonitor` | PmsAppointmentMonitorController.getRealtimeMonitor | — | — | — | 1 |
| 81 | `GET /api/admin/pms/appointment/monitor/trend` | `PmsAppointmentMonitorController.getTrendAnalysis` | PmsAppointmentMonitorController.getTrendAnalysis | — | — | — | 1 |
| 82 | `GET /api/admin/pms/appointment/monitor/rates` | `PmsAppointmentMonitorController.getAppointmentRates` | PmsAppointmentMonitorController.getAppointmentRates | — | — | — | 1 |
| 83 | `GET /api/admin/pms/appointment/overview` | `PmsAppointmentOverviewController.getAppointmentOverview` | PmsAppointmentOverviewController.getAppointmentOverview | — | — | — | 1 |
| 84 | `GET /api/admin/pms/appointment/statistics` | `PmsAppointmentOverviewController.getAppointmentStatistics` | PmsAppointmentOverviewController.getAppointmentStatistics | — | — | — | 1 |
| 85 | `POST /api/admin/pms/appointment/export` | `PmsAppointmentOverviewController.exportAppointmentData` | PmsAppointmentOverviewController.exportAppointmentData | — | — | — | 1 |
| 86 | `GET /api/admin/pms/dashboard/stats` | `PmsDashboardController.getDashboardStats` | PmsDashboardController.getDashboardStats | — | — | — | 1 |
| 87 | `GET /api/admin/pms/dashboard/service-items/trend` | `PmsDashboardController.getServiceItemTrend` | PmsDashboardController.getServiceItemTrend | — | — | — | 1 |
| 88 | `GET /api/admin/pms/dashboard/appointments/trend` | `PmsDashboardController.getAppointmentTrend` | PmsDashboardController.getAppointmentTrend | — | — | — | 1 |
| 89 | `GET /api/admin/pms/dashboard/revenue/trend` | `PmsDashboardController.getRevenueTrend` | PmsDashboardController.getRevenueTrend | — | — | — | 1 |
| 90 | `GET /api/admin/pms/dashboard/quality/trend` | `PmsDashboardController.getQualityTrend` | PmsDashboardController.getQualityTrend | — | — | — | 1 |
| 91 | `GET /api/admin/pms/dashboard/merchant/ranking` | `PmsDashboardController.getMerchantRanking` | PmsDashboardController.getMerchantRanking | — | — | — | 1 |
| 92 | `GET /api/admin/pms/dashboard/notifications` | `PmsDashboardController.getDashboardNotifications` | PmsDashboardController.getDashboardNotifications | — | — | — | 1 |
| 93 | `GET /api/admin/pms/service/suggestions` | `PmsImprovementSuggestionController.getSuggestionList` | PmsImprovementSuggestionController.getSuggestionList | — | — | — | 1 |
| 94 | `GET /api/admin/pms/service/suggestions/{id}` | `PmsImprovementSuggestionController.getSuggestionDetail` | PmsImprovementSuggestionController.getSuggestionDetail | — | — | — | 1 |
| 95 | `POST /api/admin/pms/service/suggestions/{id}/handle` | `PmsImprovementSuggestionController.handleSuggestion` | PmsImprovementSuggestionController.handleSuggestion | — | — | — | 1 |
| 96 | `GET /api/admin/pms/service/suggestions/statistics` | `PmsImprovementSuggestionController.getSuggestionStatistics` | PmsImprovementSuggestionController.getSuggestionStatistics | — | — | — | 1 |
| 97 | `GET /api/admin/pms/projects` | `PmsOperationProjectController.getProjectList` | PmsOperationProjectController.getProjectList | — | — | — | 1 |
| 98 | `POST /api/admin/pms/projects` | `PmsOperationProjectController.createProject` | PmsOperationProjectController.createProject | — | — | — | 1 |
| 99 | `GET /api/admin/pms/projects/{id}` | `PmsOperationProjectController.getProjectDetail` | PmsOperationProjectController.getProjectDetail | — | — | — | 1 |
| 100 | `PUT /api/admin/pms/projects/{id}` | `PmsOperationProjectController.updateProject` | PmsOperationProjectController.updateProject | — | — | — | 1 |
| 101 | `DELETE /api/admin/pms/projects/{id}` | `PmsOperationProjectController.deleteProject` | PmsOperationProjectController.deleteProject | — | — | — | 1 |
| 102 | `GET /api/admin/pms/service/price-guides` | `PmsPriceGuideController.getPriceGuideList` | PmsPriceGuideController.getPriceGuideList | — | — | — | 1 |
| 103 | `POST /api/admin/pms/service/price-guides` | `PmsPriceGuideController.createPriceGuide` | PmsPriceGuideController.createPriceGuide | — | — | — | 1 |
| 104 | `PUT /api/admin/pms/service/price-guides/{id}` | `PmsPriceGuideController.updatePriceGuide` | PmsPriceGuideController.updatePriceGuide | — | — | — | 1 |
| 105 | `DELETE /api/admin/pms/service/price-guides/{id}` | `PmsPriceGuideController.deletePriceGuide` | PmsPriceGuideController.deletePriceGuide | — | — | — | 1 |
| 106 | `GET /api/admin/pms/service/price-guides/statistics` | `PmsPriceGuideController.getPriceStatistics` | PmsPriceGuideController.getPriceStatistics | — | — | — | 1 |
| 107 | `GET /api/admin/pms/projects/statistics` | `PmsProjectStatisticsController.getProjectStatistics` | PmsProjectStatisticsController.getProjectStatistics | — | — | — | 1 |
| 108 | `GET /api/admin/pms/projects/{id}/report` | `PmsProjectStatisticsController.getProjectReport` | PmsProjectStatisticsController.getProjectReport | — | — | — | 1 |
| 109 | `POST /api/admin/pms/projects/export` | `PmsProjectStatisticsController.exportProjectReport` | PmsProjectStatisticsController.exportProjectReport | — | — | — | 1 |
| 110 | `GET /api/admin/pms/projects/{projectId}/tasks` | `PmsProjectTaskController.getTaskList` | PmsProjectTaskController.getTaskList | — | — | — | 1 |
| 111 | `POST /api/admin/pms/projects/{projectId}/tasks` | `PmsProjectTaskController.createTask` | PmsProjectTaskController.createTask | — | — | — | 1 |
| 112 | `PUT /api/admin/pms/projects/tasks/{id}` | `PmsProjectTaskController.updateTask` | PmsProjectTaskController.updateTask | — | — | — | 1 |
| 113 | `DELETE /api/admin/pms/projects/tasks/{id}` | `PmsProjectTaskController.deleteTask` | PmsProjectTaskController.deleteTask | — | — | — | 1 |
| 114 | `GET /api/admin/pms/quality/control` | `PmsQualityControlController.getQualityCheckList` | PmsQualityControlController.getQualityCheckList | — | — | — | 1 |
| 115 | `GET /api/admin/pms/quality/control/{id}` | `PmsQualityControlController.getQualityCheckDetail` | PmsQualityControlController.getQualityCheckDetail | — | — | — | 1 |
| 116 | `POST /api/admin/pms/quality/control` | `PmsQualityControlController.createQualityCheck` | PmsQualityControlController.createQualityCheck | — | — | — | 1 |
| 117 | `PUT /api/admin/pms/quality/control/{id}` | `PmsQualityControlController.updateQualityCheck` | PmsQualityControlController.updateQualityCheck | — | — | — | 1 |
| 118 | `DELETE /api/admin/pms/quality/control/{id}` | `PmsQualityControlController.deleteQualityCheck` | PmsQualityControlController.deleteQualityCheck | — | — | — | 1 |
| 119 | `POST /api/admin/pms/quality/control/{id}/approve` | `PmsQualityControlController.approveQualityCheck` | PmsQualityControlController.approveQualityCheck | — | — | — | 1 |
| 120 | `POST /api/admin/pms/quality/control/{id}/reject` | `PmsQualityControlController.rejectQualityCheck` | PmsQualityControlController.rejectQualityCheck | — | — | — | 1 |
| 121 | `GET /api/admin/pms/quality/control/merchant/{merchantId}/summary` | `PmsQualityControlController.getMerchantQualitySummary` | PmsQualityControlController.getMerchantQualitySummary | — | — | — | 1 |
| 122 | `GET /api/admin/pms/quality/control/statistics` | `PmsQualityControlController.getQualityStatistics` | PmsQualityControlController.getQualityStatistics | — | — | — | 1 |
| 123 | `GET /api/admin/pms/quality/exceptions` | `PmsQualityExceptionController.getQualityExceptionList` | PmsQualityExceptionController.getQualityExceptionList | — | — | — | 1 |
| 124 | `POST /api/admin/pms/quality/exceptions/{id}/handle` | `PmsQualityExceptionController.handleQualityException` | PmsQualityExceptionController.handleQualityException | — | — | — | 1 |
| 125 | `GET /api/admin/pms/quality/scores` | `PmsQualityScoreController.getQualityScoreList` | PmsQualityScoreController.getQualityScoreList | — | — | — | 1 |
| 126 | `GET /api/admin/pms/quality/scores/trend` | `PmsQualityScoreController.getQualityScoreTrend` | PmsQualityScoreController.getQualityScoreTrend | — | — | — | 1 |
| 127 | `GET /api/admin/pms/quality/scores/ranking` | `PmsQualityScoreController.getQualityScoreRanking` | PmsQualityScoreController.getQualityScoreRanking | — | — | — | 1 |
| 128 | `GET /api/admin/pms/resources/schedules` | `PmsResourceScheduleController.getResourceSchedules` | PmsResourceScheduleController.getResourceSchedules | — | — | — | 1 |
| 129 | `POST /api/admin/pms/resources/schedules` | `PmsResourceScheduleController.createResourceSchedule` | PmsResourceScheduleController.createResourceSchedule | — | — | — | 1 |
| 130 | `GET /api/admin/pms/resources/available` | `PmsResourceScheduleController.getAvailableResources` | PmsResourceScheduleController.getAvailableResources | — | — | — | 1 |
| 131 | `GET /api/admin/pms/resources/utilization` | `PmsResourceScheduleController.getResourceUtilization` | PmsResourceScheduleController.getResourceUtilization | — | — | — | 1 |
| 132 | `GET /api/admin/pms/quality/reviews` | `PmsReviewSummaryController.getReviewList` | PmsReviewSummaryController.getReviewList | — | — | — | 1 |
| 133 | `GET /api/admin/pms/quality/reviews/analysis` | `PmsReviewSummaryController.getReviewAnalysis` | PmsReviewSummaryController.getReviewAnalysis | — | — | — | 1 |
| 134 | `GET /api/admin/pms/quality/reviews/export` | `PmsReviewSummaryController.exportReviewData` | PmsReviewSummaryController.exportReviewData | — | — | — | 1 |
| 135 | `GET /api/admin/pms/service/audits` | `PmsServiceAuditController.getAuditList` | PmsServiceAuditController.getAuditList | — | — | — | 1 |
| 136 | `GET /api/admin/pms/service/audits/{id}` | `PmsServiceAuditController.getAuditDetail` | PmsServiceAuditController.getAuditDetail | — | — | — | 1 |
| 137 | `POST /api/admin/pms/service/audits/{id}/approve` | `PmsServiceAuditController.approveAudit` | PmsServiceAuditController.approveAudit | — | — | — | 1 |
| 138 | `POST /api/admin/pms/service/audits/{id}/reject` | `PmsServiceAuditController.rejectAudit` | PmsServiceAuditController.rejectAudit | — | — | — | 1 |
| 139 | `GET /api/admin/pms/service/categories` | `PmsServiceCategoryController.getCategoryList` | PmsServiceCategoryController.getCategoryList | — | — | — | 1 |
| 140 | `POST /api/admin/pms/service/categories` | `PmsServiceCategoryController.createCategory` | PmsServiceCategoryController.createCategory | — | — | — | 1 |
| 141 | `PUT /api/admin/pms/service/categories/{id}` | `PmsServiceCategoryController.updateCategory` | PmsServiceCategoryController.updateCategory | — | — | — | 1 |
| 142 | `DELETE /api/admin/pms/service/categories/{id}` | `PmsServiceCategoryController.deleteCategory` | PmsServiceCategoryController.deleteCategory | — | — | — | 1 |
| 143 | `PUT /api/admin/pms/service/categories/sort` | `PmsServiceCategoryController.sortCategories` | PmsServiceCategoryController.sortCategories | — | — | — | 1 |
| 144 | `GET /api/admin/pms/service/quality/monitor` | `PmsServiceQualityMonitorController.getQualityMonitor` | PmsServiceQualityMonitorController.getQualityMonitor | — | — | — | 1 |
| 145 | `GET /api/admin/pms/service/quality/trend` | `PmsServiceQualityMonitorController.getQualityTrend` | PmsServiceQualityMonitorController.getQualityTrend | — | — | — | 1 |
| 146 | `GET /api/admin/pms/service/quality/alerts` | `PmsServiceQualityMonitorController.getQualityAlerts` | PmsServiceQualityMonitorController.getQualityAlerts | — | — | — | 1 |
| 147 | `GET /api/admin/pms/service/standards` | `PmsServiceStandardController.getStandardList` | PmsServiceStandardController.getStandardList | — | — | — | 1 |
| 148 | `POST /api/admin/pms/service/standards` | `PmsServiceStandardController.createStandard` | PmsServiceStandardController.createStandard | — | — | — | 1 |
| 149 | `PUT /api/admin/pms/service/standards/{id}` | `PmsServiceStandardController.updateStandard` | PmsServiceStandardController.updateStandard | — | — | — | 1 |
| 150 | `DELETE /api/admin/pms/service/standards/{id}` | `PmsServiceStandardController.deleteStandard` | PmsServiceStandardController.deleteStandard | — | — | — | 1 |
| 151 | `POST /api/admin/pms/service/standards/{id}/publish` | `PmsServiceStandardController.publishStandard` | PmsServiceStandardController.publishStandard | — | — | — | 1 |
| 152 | `POST /api/admin/pms/service/standards/{id}/archive` | `PmsServiceStandardController.archiveStandard` | PmsServiceStandardController.archiveStandard | — | — | — | 1 |
| 153 | `GET /api/admin/pms/service/trainings` | `PmsServiceTrainingController.getTrainingList` | PmsServiceTrainingController.getTrainingList | — | — | — | 1 |
| 154 | `GET /api/admin/pms/service/trainings/{id}` | `PmsServiceTrainingController.getTrainingDetail` | PmsServiceTrainingController.getTrainingDetail | — | — | — | 1 |
| 155 | `POST /api/admin/pms/service/trainings` | `PmsServiceTrainingController.createTraining` | PmsServiceTrainingController.createTraining | — | — | — | 1 |
| 156 | `PUT /api/admin/pms/service/trainings/{id}` | `PmsServiceTrainingController.updateTraining` | PmsServiceTrainingController.updateTraining | — | — | — | 1 |
| 157 | `DELETE /api/admin/pms/service/trainings/{id}` | `PmsServiceTrainingController.deleteTraining` | PmsServiceTrainingController.deleteTraining | — | — | — | 1 |
| 158 | `POST /api/admin/pms/service/trainings/{id}/publish` | `PmsServiceTrainingController.publishTraining` | PmsServiceTrainingController.publishTraining | — | — | — | 1 |
| 159 | `POST /api/admin/pms/service/trainings/{id}/cancel` | `PmsServiceTrainingController.cancelTraining` | PmsServiceTrainingController.cancelTraining | — | — | — | 1 |
| 160 | `GET /api/admin/pms/service/trainings/{id}/participants` | `PmsServiceTrainingController.getParticipants` | PmsServiceTrainingController.getParticipants | — | — | — | 1 |
| 161 | `GET /api/admin/pms/quality/optimizations` | `PmsStandardOptimizeController.getOptimizationSuggestions` | PmsStandardOptimizeController.getOptimizationSuggestions | — | — | — | 1 |
| 162 | `PUT /api/admin/pms/quality/standards/{id}` | `PmsStandardOptimizeController.updateQualityStandard` | PmsStandardOptimizeController.updateQualityStandard | — | — | — | 1 |
| 163 | `GET /api/admin/pms/training/records` | `PmsTrainingRecordController.getTrainingRecordList` | PmsTrainingRecordController.getTrainingRecordList | — | — | — | 1 |
| 164 | `GET /api/admin/pms/training/records/{id}` | `PmsTrainingRecordController.getTrainingRecordDetail` | PmsTrainingRecordController.getTrainingRecordDetail | — | — | — | 1 |
| 165 | `PUT /api/admin/pms/training/records/{id}/score` | `PmsTrainingRecordController.updateTrainingScore` | PmsTrainingRecordController.updateTrainingScore | — | — | — | 1 |
| 166 | `PUT /api/admin/pms/training/records/{id}/certificate` | `PmsTrainingRecordController.issueCertificate` | PmsTrainingRecordController.issueCertificate | — | — | — | 1 |
| 167 | `POST /api/admin/pms/training/records/batch-import` | `PmsTrainingRecordController.batchImportRecords` | PmsTrainingRecordController.batchImportRecords | — | — | — | 1 |
| 168 | `GET /api/admin/pms/training/records/merchant/{merchantId}` | `PmsTrainingRecordController.getMerchantTrainingRecords` | PmsTrainingRecordController.getMerchantTrainingRecords | — | — | — | 1 |
| 169 | `GET /api/admin/pms/training/records/participant/{participantId}` | `PmsTrainingRecordController.getParticipantTrainingRecords` | PmsTrainingRecordController.getParticipantTrainingRecords | — | — | — | 1 |
| 170 | `GET /api/admin/pms/service/violations` | `PmsViolationRecordController.getViolationList` | PmsViolationRecordController.getViolationList | — | — | — | 1 |
| 171 | `GET /api/admin/pms/service/violations/{id}` | `PmsViolationRecordController.getViolationDetail` | PmsViolationRecordController.getViolationDetail | — | — | — | 1 |
| 172 | `POST /api/admin/pms/service/violations/{id}/handle` | `PmsViolationRecordController.handleViolation` | PmsViolationRecordController.handleViolation | — | — | — | 1 |
| 173 | `GET /api/admin/pms/service/violations/statistics` | `PmsViolationRecordController.getViolationStatistics` | PmsViolationRecordController.getViolationStatistics | — | — | — | 1 |

## 4. 逐接口调用链明细

### 1. `GET /api/merchant/pms/analysis/overview` — 获取概览数据 GET /api/merchant/pms/analysis/overview 获取商家 PMS 系统的整体概览数据，包括服务数量、预约统计、营收、评分等关键指标

- **接口标识**：`GET /api/merchant/pms/analysis/overview`（Controller：`PmsAnalysisController.getOverview`，`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:62`；方法头行 `63`）
- **模块/用途**：`pms`；获取概览数据 GET /api/merchant/pms/analysis/overview 获取商家 PMS 系统的整体概览数据，包括服务数量、预约统计、营收、评分等关键指标
- **返回类型**：`ResponseEntity<ApiResponse<PmsAnalysisOverviewDTO>>`

**主要调用链**

- `PmsAnalysisController.getOverview`（`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:63`）
  - `PmsAnalysisController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:34`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAnalysisService.getOverview`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:42`）
    - `PetServiceMapper.selectList` **[READ]** 表 `service`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<PetService>().eq(PetService::getMerchantId, merchantId)`（来源 `src/main/java/com/petshop/mapper/PetServiceMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`）
      - `AppointmentMapper.selectList` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`） — 已展开（见前）
    - `ReviewMapper.selectList` **[READ]** 表 `review`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Review>().eq(Review::getMerchantId, merchantId)`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ReviewMapper.selectList` **[READ]** 表 `review`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Review>().eq(Review::getMerchantId, merchantId)`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsAnalysisController.getCurrentMerchant:35 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authen…
- **关联数据表**：`merchant`、`service`、`appointment`、`review`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：`PmsAnalysisService.getOverview`：读缓存 `@Cacheable(value = "pms:analysis:overview", key = "#merchantId + ':' + #startDate + ':' + #endDate")`（命中直接返回，未命中执行方法并写缓存）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsAnalysisController.getOverview` → `PmsAnalysisController.getCurrentMerchant` [遗留核心业务]（PmsAnalysisController:66）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantMapper.selectOne` 查 `merchant`：Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)；`PetServiceMapper.selectList` 查 `service`：Wrapper/条件对象：new LambdaQueryWrapper<PetService>().eq(PetService::getMerchantId, merchantId)；`AppointmentMapper.selectList` 查 `appointment`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(Appointment::getMerchantId, merchantId)；`ReviewMapper.selectList` 查 `review`：Wrapper/条件对象：new LambdaQueryWrapper<Review>().eq(Review::getMerchantId, merchantId)。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsAnalysisController.getCurrentMerchant:36）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsAnalysisController.getCurrentMerchant:46）。
  - 处理分支规则：当 `appointments.size() > 0` 时 → `dto.setAppointmentCompletionRate(Math.round((double) completedCount / appointments.size() * 100 * 10) / 10.0)`（PmsAnalysisService.getOverview:92）；当 `else（前面条件均不满足）` 时 → `dto.setAppointmentCompletionRate(0.0)`（PmsAnalysisService.getOverview:94）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PmsAnalysisController.getOverview:68` `startDate == null` → `startDate = LocalDate.now().minusDays(30)`
  - [分支] `PmsAnalysisController.getOverview:71` `endDate == null` → `endDate = LocalDate.now()`
  - [拒绝/异常] `PmsAnalysisController.getCurrentMerchant:36` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsAnalysisController.getCurrentMerchant:40` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsAnalysisController.getCurrentMerchant:46` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsAnalysisController.getCurrentMerchant:42` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
  - [分支] `PmsAnalysisService.getOverview:92` `appointments.size() > 0` → `dto.setAppointmentCompletionRate(Math.round((double) completedCount / appointments.size() * 100 * 10) / 10.0)`
  - [分支] `PmsAnalysisService.getOverview:94` `else（前面条件均不满足）` → `dto.setAppointmentCompletionRate(0.0)`
- **异常触发条件**：
  - `PmsAnalysisController.getCurrentMerchant:37` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsAnalysisController.getCurrentMerchant:47` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
  - `PmsAnalysisController.getOverview:79` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取概览数据失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsAnalysisController.getCurrentMerchant:35 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
  - 缓存副作用：`PmsAnalysisService.getOverview`：读缓存 `@Cacheable(value = "pms:analysis:overview", key = "#merchantId + ':' + #startDate + ':' + #endDate")`（命中直接返回，未命中执行方法并写缓存）
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 77 行）：`return ResponseEntity.ok(ApiResponse.success(overview));`
  - Controller 返回（第 79 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取概览数据失败：" + e.getMessage()));`
  - 组装/转换：`PmsAnalysisService.getOverview` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.getAppointmentsInDateRange` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = getCurrentMerchant();

        if (startDate == null) {
            startDate = LocalDate.now().minusDays(30);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }

        try {
            PmsAnalysisOverviewDTO overview = pmsAnalysisService.getOverview(merchant.getId(), startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(overview));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取概览数据失败：" + e.getMessage()));
        }
```

`PmsAnalysisService.getOverview`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:42`；方法体共 56 行）：

```java
        PmsAnalysisOverviewDTO dto = new PmsAnalysisOverviewDTO();

        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        List<PetService> services = petServiceMapper.selectList(
            new LambdaQueryWrapper<PetService>().eq(PetService::getMerchantId, merchantId)
        );
        dto.setTotalServices(services.size());

        List<Appointment> appointments = getAppointmentsInDateRange(merchantId, start, end);
        dto.setTotalAppointments(appointments.size());

        long pendingCount = appointments.stream().filter(a -> "pending".equals(a.getStatus())).count();
        long completedCount = appointments.stream().filter(a -> "completed".equals(a.getStatus())).count();

    // …（已截断，共 56 行，其余见源码）
```

`PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`；方法体共 6 行）：

```java
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Appointment::getMerchantId, merchantId);
        return appointmentMapper.selectList(wrapper).stream()
            .filter(a -> a.getAppointmentTime() != null)
            .filter(a -> !a.getAppointmentTime().isBefore(start) && !a.getAppointmentTime().isAfter(end))
            .collect(Collectors.toList());
```

- **尚未确认的问题**：
  - 缓存实现：项目同时存在 Caffeine CacheManager(@Primary) 与 Redis CacheManager；@Cache* 默认落到 @Primary Caffeine 本地缓存（需运行确认），多实例部署时本地缓存一致性待确认

### 2. `GET /api/merchant/pms/analysis/service-volume` — 获取服务量分析 GET /api/merchant/pms/analysis/service-volume 分析服务量数据，支持按日/周/月统计，可按服务项目或技师分组

- **接口标识**：`GET /api/merchant/pms/analysis/service-volume`（Controller：`PmsAnalysisController.getServiceVolume`，`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:95`；方法头行 `96`）
- **模块/用途**：`pms`；获取服务量分析 GET /api/merchant/pms/analysis/service-volume 分析服务量数据，支持按日/周/月统计，可按服务项目或技师分组
- **返回类型**：`ResponseEntity<ApiResponse<ServiceVolumeStatsDTO>>`

**主要调用链**

- `PmsAnalysisController.getServiceVolume`（`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:96`）
  - `PmsAnalysisController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:34`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAnalysisService.getServiceVolumeStats`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:102`）
    - `PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`）
      - `AppointmentMapper.selectList` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PmsAnalysisService.calculateServiceBreakdown`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:535`）
      - `PetServiceMapper.selectById` **[READ]** 表 `service`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/PetServiceMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PmsAnalysisService.calculateTechnicianBreakdown`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:554`）
    - `PmsAnalysisService.calculateDailyVolume`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:571`）
    - `PmsAnalysisService.calculateDailyVolume`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:571`） — 已展开（见前）
    - `PmsAnalysisService.calculateDailyVolume`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:571`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsAnalysisController.getCurrentMerchant:35 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authen…
- **关联数据表**：`merchant`、`appointment`、`service`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：`PmsAnalysisService.getServiceVolumeStats`：读缓存 `@Cacheable(value = "pms:analysis:service-volume", key = "#merchantId + ':' + #startDate + ':' + #endDate + ':' + #groupBy")`（命中直接返回，未命中执行方法并写缓存）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsAnalysisController.getServiceVolume` → `PmsAnalysisController.getCurrentMerchant` [遗留核心业务]（PmsAnalysisController:100）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantMapper.selectOne` 查 `merchant`：Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)；`AppointmentMapper.selectList` 查 `appointment`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(Appointment::getMerchantId, merchantId)；`PetServiceMapper.selectById` 查 `service`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsAnalysisController.getCurrentMerchant:36）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsAnalysisController.getCurrentMerchant:46）。
  - 处理分支规则：当 `"service".equals(groupBy) || groupBy == null` 时 → `dto.setServiceBreakdown(calculateServiceBreakdown(appointments))`（PmsAnalysisService.getServiceVolumeStats:120）；当 `"technician".equals(groupBy) || groupBy == null` 时 → `dto.setTechnicianBreakdown(calculateTechnicianBreakdown(appointments))`（PmsAnalysisService.getServiceVolumeStats:124）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PmsAnalysisController.getServiceVolume:102` `startDate == null` → `startDate = LocalDate.now().minusDays(30)`
  - [分支] `PmsAnalysisController.getServiceVolume:105` `endDate == null` → `endDate = LocalDate.now()`
  - [拒绝/异常] `PmsAnalysisController.getCurrentMerchant:36` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsAnalysisController.getCurrentMerchant:40` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsAnalysisController.getCurrentMerchant:46` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsAnalysisController.getCurrentMerchant:42` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
  - [分支] `PmsAnalysisService.getServiceVolumeStats:120` `"service".equals(groupBy) || groupBy == null` → `dto.setServiceBreakdown(calculateServiceBreakdown(appointments))`
  - [分支] `PmsAnalysisService.getServiceVolumeStats:124` `"technician".equals(groupBy) || groupBy == null` → `dto.setTechnicianBreakdown(calculateTechnicianBreakdown(appointments))`
  - [分支] `PmsAnalysisService.calculateDailyVolume:576` `"week".equals(periodType)` → `key = appt.getAppointmentTime().format(WEEK_FORMATTER)`
  - [分支] `PmsAnalysisService.calculateDailyVolume:578` `"month".equals(periodType)` → `key = appt.getAppointmentTime().format(MONTH_FORMATTER)`
  - [分支] `PmsAnalysisService.calculateDailyVolume:580` `else（前面条件均不满足）` → `key = appt.getAppointmentTime().format(DATE_FORMATTER)`
- **异常触发条件**：
  - `PmsAnalysisController.getCurrentMerchant:37` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsAnalysisController.getCurrentMerchant:47` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
  - `PmsAnalysisController.getServiceVolume:113` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取服务量分析失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsAnalysisController.getCurrentMerchant:35 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
  - 缓存副作用：`PmsAnalysisService.getServiceVolumeStats`：读缓存 `@Cacheable(value = "pms:analysis:service-volume", key = "#merchantId + ':' + #startDate + ':' + #endDate + ':' + #groupBy")`（命中直接返回，未命中执行方法并写缓存）
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 111 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - Controller 返回（第 113 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取服务量分析失败：" + e.getMessage()));`
  - 组装/转换：`PmsAnalysisService.getServiceVolumeStats` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.getAppointmentsInDateRange` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.calculateServiceBreakdown` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.calculateTechnicianBreakdown` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.calculateDailyVolume` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = getCurrentMerchant();

        if (startDate == null) {
            startDate = LocalDate.now().minusDays(30);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }

        try {
            ServiceVolumeStatsDTO stats = pmsAnalysisService.getServiceVolumeStats(merchant.getId(), startDate, endDate, groupBy);
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取服务量分析失败：" + e.getMessage()));
        }
```

`PmsAnalysisService.getServiceVolumeStats`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:102`；方法体共 29 行）：

```java
        ServiceVolumeStatsDTO dto = new ServiceVolumeStatsDTO();

        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        List<Appointment> appointments = getAppointmentsInDateRange(merchantId, start, end);

        int totalVolume = appointments.size();
        int completedVolume = (int) appointments.stream().filter(a -> "completed".equals(a.getStatus())).count();
        int cancelledVolume = (int) appointments.stream().filter(a -> "cancelled".equals(a.getStatus())).count();

        dto.setTotalVolume(totalVolume);
        dto.setCompletedVolume(completedVolume);
        dto.setCancelledVolume(cancelledVolume);
        dto.setCompletionRate(totalVolume > 0 ? Math.round((double) completedVolume / totalVolume * 100 * 10) / 10.0 : 0.0);

    // …（已截断，共 29 行，其余见源码）
```

`PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`；方法体共 6 行）：

```java
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Appointment::getMerchantId, merchantId);
        return appointmentMapper.selectList(wrapper).stream()
            .filter(a -> a.getAppointmentTime() != null)
            .filter(a -> !a.getAppointmentTime().isBefore(start) && !a.getAppointmentTime().isAfter(end))
            .collect(Collectors.toList());
```

`PmsAnalysisService.calculateServiceBreakdown`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:535`；方法体共 16 行）：

```java
        Map<Integer, Long> serviceCounts = appointments.stream()
            .collect(Collectors.groupingBy(Appointment::getServiceId, Collectors.counting()));

        int total = appointments.size();

        return serviceCounts.entrySet().stream().map(entry -> {
            ServiceVolumeStatsDTO.ServiceVolumeItemDTO item = new ServiceVolumeStatsDTO.ServiceVolumeItemDTO();
            item.setServiceId(entry.getKey());

            PetService service = petServiceMapper.selectById(entry.getKey());
            item.setServiceName(service != null ? service.getName() : "未知服务");
            item.setVolume(entry.getValue().intValue());
            item.setPercentage(total > 0 ? Math.round((double) entry.getValue() / total * 100 * 10) / 10.0 : 0.0);

            return item;
        }).sorted((a, b) -> b.getVolume() - a.getVolume()).collect(Collectors.toList());
```

`PmsAnalysisService.calculateTechnicianBreakdown`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:554`；方法体共 14 行）：

```java
        Map<Integer, Long> technicianCounts = appointments.stream()
            .collect(Collectors.groupingBy(Appointment::getScheduleId, Collectors.counting()));

        int total = appointments.size();

        return technicianCounts.entrySet().stream().map(entry -> {
            ServiceVolumeStatsDTO.TechnicianVolumeItemDTO item = new ServiceVolumeStatsDTO.TechnicianVolumeItemDTO();
            item.setTechnicianId(entry.getKey());
            item.setTechnicianName("技师-" + entry.getKey());
            item.setVolume(entry.getValue().intValue());
            item.setPercentage(total > 0 ? Math.round((double) entry.getValue() / total * 100 * 10) / 10.0 : 0.0);

            return item;
        }).sorted((a, b) -> b.getVolume() - a.getVolume()).collect(Collectors.toList());
```

`PmsAnalysisService.calculateDailyVolume`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:571`；方法体共 16 行）：

```java
        Map<String, Integer> volumeMap = new TreeMap<>();

        for (Appointment appt : appointments) {
            String key;
            if ("week".equals(periodType)) {
                key = appt.getAppointmentTime().format(WEEK_FORMATTER);
            } else if ("month".equals(periodType)) {
                key = appt.getAppointmentTime().format(MONTH_FORMATTER);
            } else {
                key = appt.getAppointmentTime().format(DATE_FORMATTER);
            }

            volumeMap.put(key, volumeMap.getOrDefault(key, 0) + 1);
        }

        return volumeMap;
```

- **尚未确认的问题**：
  - 缓存实现：项目同时存在 Caffeine CacheManager(@Primary) 与 Redis CacheManager；@Cache* 默认落到 @Primary Caffeine 本地缓存（需运行确认），多实例部署时本地缓存一致性待确认

### 3. `GET /api/merchant/pms/analysis/revenue` — 获取营收分析 GET /api/merchant/pms/analysis/revenue 分析营收数据，包括服务收入、商品收入、平均客单价等，支持按时间段、服务项目、技师分组

- **接口标识**：`GET /api/merchant/pms/analysis/revenue`（Controller：`PmsAnalysisController.getRevenue`，`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:128`；方法头行 `129`）
- **模块/用途**：`pms`；获取营收分析 GET /api/merchant/pms/analysis/revenue 分析营收数据，包括服务收入、商品收入、平均客单价等，支持按时间段、服务项目、技师分组
- **返回类型**：`ResponseEntity<ApiResponse<RevenueAnalysisDTO>>`

**主要调用链**

- `PmsAnalysisController.getRevenue`（`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:129`）
  - `PmsAnalysisController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:34`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAnalysisService.getRevenueAnalysis`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:136`）
    - `PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`）
      - `AppointmentMapper.selectList` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PmsAnalysisService.calculateServiceRevenueBreakdown`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:590`）
      - `PetServiceMapper.selectById` **[READ]** 表 `service`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/PetServiceMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PmsAnalysisService.calculateTechnicianRevenueBreakdown`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:621`）
    - `PmsAnalysisService.calculateDailyRevenue`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:650`）
    - `PmsAnalysisService.calculateDailyRevenue`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:650`） — 已展开（见前）
    - `PmsAnalysisService.calculateDailyRevenue`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:650`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsAnalysisController.getCurrentMerchant:35 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authen…
- **关联数据表**：`merchant`、`appointment`、`service`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：`PmsAnalysisService.getRevenueAnalysis`：读缓存 `@Cacheable(value = "pms:analysis:revenue", key = "#merchantId + ':' + #startDate + ':' + #endDate")`（命中直接返回，未命中执行方法并写缓存）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsAnalysisController.getRevenue` → `PmsAnalysisController.getCurrentMerchant` [遗留核心业务]（PmsAnalysisController:132）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantMapper.selectOne` 查 `merchant`：Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)；`AppointmentMapper.selectList` 查 `appointment`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(Appointment::getMerchantId, merchantId)；`PetServiceMapper.selectById` 查 `service`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsAnalysisController.getCurrentMerchant:36）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsAnalysisController.getCurrentMerchant:46）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PmsAnalysisController.getRevenue:134` `startDate == null` → `startDate = LocalDate.now().minusDays(30)`
  - [分支] `PmsAnalysisController.getRevenue:137` `endDate == null` → `endDate = LocalDate.now()`
  - [拒绝/异常] `PmsAnalysisController.getCurrentMerchant:36` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsAnalysisController.getCurrentMerchant:40` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsAnalysisController.getCurrentMerchant:46` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsAnalysisController.getCurrentMerchant:42` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
  - [分支] `PmsAnalysisService.calculateDailyRevenue:654` `!"completed".equals(appt.getStatus()) || appt.getTotalPrice() == null` → `continue`
  - [分支] `PmsAnalysisService.calculateDailyRevenue:659` `"week".equals(periodType)` → `key = appt.getAppointmentTime().format(WEEK_FORMATTER)`
  - [分支] `PmsAnalysisService.calculateDailyRevenue:661` `"month".equals(periodType)` → `key = appt.getAppointmentTime().format(MONTH_FORMATTER)`
  - [分支] `PmsAnalysisService.calculateDailyRevenue:663` `else（前面条件均不满足）` → `key = appt.getAppointmentTime().format(DATE_FORMATTER)`
- **异常触发条件**：
  - `PmsAnalysisController.getCurrentMerchant:37` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsAnalysisController.getCurrentMerchant:47` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
  - `PmsAnalysisController.getRevenue:145` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取营收分析失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsAnalysisController.getCurrentMerchant:35 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
  - 缓存副作用：`PmsAnalysisService.getRevenueAnalysis`：读缓存 `@Cacheable(value = "pms:analysis:revenue", key = "#merchantId + ':' + #startDate + ':' + #endDate")`（命中直接返回，未命中执行方法并写缓存）
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 143 行）：`return ResponseEntity.ok(ApiResponse.success(analysis));`
  - Controller 返回（第 145 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取营收分析失败：" + e.getMessage()));`
  - 组装/转换：`PmsAnalysisService.getRevenueAnalysis` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.getAppointmentsInDateRange` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.calculateServiceRevenueBreakdown` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.calculateTechnicianRevenueBreakdown` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.calculateDailyRevenue` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = getCurrentMerchant();

        if (startDate == null) {
            startDate = LocalDate.now().minusDays(30);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }

        try {
            RevenueAnalysisDTO analysis = pmsAnalysisService.getRevenueAnalysis(merchant.getId(), startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(analysis));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取营收分析失败：" + e.getMessage()));
        }
```

`PmsAnalysisService.getRevenueAnalysis`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:136`；方法体共 28 行）：

```java
        RevenueAnalysisDTO dto = new RevenueAnalysisDTO();

        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        List<Appointment> appointments = getAppointmentsInDateRange(merchantId, start, end);

        BigDecimal serviceRevenue = appointments.stream()
            .filter(a -> "completed".equals(a.getStatus()))
            .map(a -> a.getTotalPrice() != null ? a.getTotalPrice() : BigDecimal.ZERO)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        dto.setServiceRevenue(serviceRevenue);
        dto.setProductRevenue(BigDecimal.ZERO);
        dto.setTotalRevenue(serviceRevenue);

    // …（已截断，共 28 行，其余见源码）
```

`PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`；方法体共 6 行）：

```java
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Appointment::getMerchantId, merchantId);
        return appointmentMapper.selectList(wrapper).stream()
            .filter(a -> a.getAppointmentTime() != null)
            .filter(a -> !a.getAppointmentTime().isBefore(start) && !a.getAppointmentTime().isAfter(end))
            .collect(Collectors.toList());
```

`PmsAnalysisService.calculateServiceRevenueBreakdown`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:590`；方法体共 28 行）：

```java
        Map<Integer, BigDecimal> serviceRevenue = appointments.stream()
            .filter(a -> "completed".equals(a.getStatus()))
            .collect(Collectors.groupingBy(
                Appointment::getServiceId,
                Collectors.mapping(a -> a.getTotalPrice() != null ? a.getTotalPrice() : BigDecimal.ZERO,
                    Collectors.reducing(BigDecimal.ZERO, BigDecimal::add))
            ));

        BigDecimal total = serviceRevenue.values().stream().reduce(BigDecimal.ZERO, BigDecimal::add);

        return serviceRevenue.entrySet().stream().map(entry -> {
            RevenueAnalysisDTO.RevenueBreakdownDTO dto = new RevenueAnalysisDTO.RevenueBreakdownDTO();
            dto.setId(entry.getKey());

            PetService service = petServiceMapper.selectById(entry.getKey());
            dto.setName(service != null ? service.getName() : "未知服务");
    // …（已截断，共 28 行，其余见源码）
```

`PmsAnalysisService.calculateTechnicianRevenueBreakdown`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:621`；方法体共 26 行）：

```java
        Map<Integer, BigDecimal> technicianRevenue = appointments.stream()
            .filter(a -> "completed".equals(a.getStatus()))
            .collect(Collectors.groupingBy(
                Appointment::getScheduleId,
                Collectors.mapping(a -> a.getTotalPrice() != null ? a.getTotalPrice() : BigDecimal.ZERO,
                    Collectors.reducing(BigDecimal.ZERO, BigDecimal::add))
            ));

        BigDecimal total = technicianRevenue.values().stream().reduce(BigDecimal.ZERO, BigDecimal::add);

        return technicianRevenue.entrySet().stream().map(entry -> {
            RevenueAnalysisDTO.RevenueBreakdownDTO dto = new RevenueAnalysisDTO.RevenueBreakdownDTO();
            dto.setId(entry.getKey());
            dto.setName("技师-" + entry.getKey());
            dto.setRevenue(entry.getValue());
            dto.setPercentage(total.compareTo(BigDecimal.ZERO) > 0 ?
    // …（已截断，共 26 行，其余见源码）
```

`PmsAnalysisService.calculateDailyRevenue`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:650`；方法体共 20 行）：

```java
        Map<String, BigDecimal> revenueMap = new TreeMap<>();

        for (Appointment appt : appointments) {
            if (!"completed".equals(appt.getStatus()) || appt.getTotalPrice() == null) {
                continue;
            }

            String key;
            if ("week".equals(periodType)) {
                key = appt.getAppointmentTime().format(WEEK_FORMATTER);
            } else if ("month".equals(periodType)) {
                key = appt.getAppointmentTime().format(MONTH_FORMATTER);
            } else {
                key = appt.getAppointmentTime().format(DATE_FORMATTER);
            }

    // …（已截断，共 20 行，其余见源码）
```

- **尚未确认的问题**：
  - 缓存实现：项目同时存在 Caffeine CacheManager(@Primary) 与 Redis CacheManager；@Cache* 默认落到 @Primary Caffeine 本地缓存（需运行确认），多实例部署时本地缓存一致性待确认

### 4. `GET /api/merchant/pms/analysis/satisfaction` — 获取满意度分析 GET /api/merchant/pms/analysis/satisfaction 分析客户满意度数据，包括平均评分、评分分布、评价标签分布、各服务/技师评分等

- **接口标识**：`GET /api/merchant/pms/analysis/satisfaction`（Controller：`PmsAnalysisController.getSatisfaction`，`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:158`；方法头行 `159`）
- **模块/用途**：`pms`；获取满意度分析 GET /api/merchant/pms/analysis/satisfaction 分析客户满意度数据，包括平均评分、评分分布、评价标签分布、各服务/技师评分等
- **返回类型**：`ResponseEntity<ApiResponse<SatisfactionAnalysisDTO>>`

**主要调用链**

- `PmsAnalysisController.getSatisfaction`（`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:159`）
  - `PmsAnalysisController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:34`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAnalysisService.getSatisfactionAnalysis`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:168`）
    - `ReviewMapper.selectList` **[READ]** 表 `review`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Review>().eq(Review::getMerchantId, merchantId)`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PmsAnalysisService.calculateServiceRatings`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:673`）
      - `PetServiceMapper.selectList` **[READ]** 表 `service`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<PetService>().eq(PetService::getMerchantId, merchantId)`（来源 `src/main/java/com/petshop/mapper/PetServiceMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ReviewMapper.selectList` **[READ]** 表 `review`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Review>() .eq(Review::getMerchantId, merchantId) .eq(Review::getServiceId, service.getId())`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PmsAnalysisService.calculateTechnicianRatings`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:701`）
      - `ReviewMapper.selectList` **[READ]** 表 `review`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Review>().eq(Review::getMerchantId, merchantId)`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsAnalysisController.getCurrentMerchant:35 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authen…
- **关联数据表**：`merchant`、`review`、`service`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：`PmsAnalysisService.getSatisfactionAnalysis`：读缓存 `@Cacheable(value = "pms:analysis:satisfaction", key = "#merchantId")`（命中直接返回，未命中执行方法并写缓存）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsAnalysisController.getSatisfaction` → `PmsAnalysisController.getCurrentMerchant` [遗留核心业务]（PmsAnalysisController:160）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantMapper.selectOne` 查 `merchant`：Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)；`ReviewMapper.selectList` 查 `review`：Wrapper/条件对象：new LambdaQueryWrapper<Review>().eq(Review::getMerchantId, merchantId)；`PetServiceMapper.selectList` 查 `service`：Wrapper/条件对象：new LambdaQueryWrapper<PetService>().eq(PetService::getMerchantId, merchantId)；`ReviewMapper.selectList` 查 `review`：Wrapper/条件对象：new LambdaQueryWrapper<Review>() .eq(Review::getMerchantId, merchantId) .eq(Review::getServiceId, service.getId())。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsAnalysisController.getCurrentMerchant:36）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsAnalysisController.getCurrentMerchant:46）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsAnalysisController.getCurrentMerchant:36` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsAnalysisController.getCurrentMerchant:40` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsAnalysisController.getCurrentMerchant:46` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsAnalysisController.getCurrentMerchant:42` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsAnalysisController.getCurrentMerchant:37` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsAnalysisController.getCurrentMerchant:47` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
  - `PmsAnalysisController.getSatisfaction:166` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取满意度分析失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsAnalysisController.getCurrentMerchant:35 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
  - 缓存副作用：`PmsAnalysisService.getSatisfactionAnalysis`：读缓存 `@Cacheable(value = "pms:analysis:satisfaction", key = "#merchantId")`（命中直接返回，未命中执行方法并写缓存）
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 164 行）：`return ResponseEntity.ok(ApiResponse.success(analysis));`
  - Controller 返回（第 166 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取满意度分析失败：" + e.getMessage()));`
  - 组装/转换：`PmsAnalysisService.getSatisfactionAnalysis` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.calculateServiceRatings` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.calculateTechnicianRatings` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = getCurrentMerchant();

        try {
            SatisfactionAnalysisDTO analysis = pmsAnalysisService.getSatisfactionAnalysis(merchant.getId());
            return ResponseEntity.ok(ApiResponse.success(analysis));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取满意度分析失败：" + e.getMessage()));
        }
```

`PmsAnalysisService.getSatisfactionAnalysis`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:168`；方法体共 26 行）：

```java
        SatisfactionAnalysisDTO dto = new SatisfactionAnalysisDTO();

        List<Review> reviews = reviewMapper.selectList(
            new LambdaQueryWrapper<Review>().eq(Review::getMerchantId, merchantId)
        );

        dto.setTotalReviews(reviews.size());

        Double avgRating = reviews.stream()
            .mapToInt(Review::getRating)
            .average()
            .orElse(0.0);
        dto.setAverageRating(Math.round(avgRating * 10) / 10.0);

        Map<Integer, Integer> ratingDist = new HashMap<>();
        for (int i = 1; i <= 5; i++) {
    // …（已截断，共 26 行，其余见源码）
```

`PmsAnalysisService.calculateServiceRatings`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:673`；方法体共 25 行）：

```java
        List<PetService> services = petServiceMapper.selectList(
            new LambdaQueryWrapper<PetService>().eq(PetService::getMerchantId, merchantId)
        );

        return services.stream().map(service -> {
            SatisfactionAnalysisDTO.ServiceRatingDTO dto = new SatisfactionAnalysisDTO.ServiceRatingDTO();
            dto.setServiceId(service.getId());
            dto.setServiceName(service.getName());

            List<Review> serviceReviews = reviewMapper.selectList(
                new LambdaQueryWrapper<Review>()
                    .eq(Review::getMerchantId, merchantId)
                    .eq(Review::getServiceId, service.getId())
            );

            dto.setReviewCount(serviceReviews.size());
    // …（已截断，共 25 行，其余见源码）
```

`PmsAnalysisService.calculateTechnicianRatings`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:701`；方法体共 19 行）：

```java
        List<Review> reviews = reviewMapper.selectList(
            new LambdaQueryWrapper<Review>().eq(Review::getMerchantId, merchantId)
        );

        Map<Integer, List<Review>> technicianReviews = reviews.stream()
            .collect(Collectors.groupingBy(r -> r.getAppointmentId()));

        return technicianReviews.entrySet().stream().map(entry -> {
            SatisfactionAnalysisDTO.TechnicianRatingDTO dto = new SatisfactionAnalysisDTO.TechnicianRatingDTO();
            dto.setTechnicianId(entry.getKey());
            dto.setTechnicianName("技师-" + entry.getKey());
            dto.setReviewCount(entry.getValue().size());
            dto.setAverageRating(entry.getValue().stream()
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0));
    // …（已截断，共 19 行，其余见源码）
```

- **尚未确认的问题**：
  - 缓存实现：项目同时存在 Caffeine CacheManager(@Primary) 与 Redis CacheManager；@Cache* 默认落到 @Primary Caffeine 本地缓存（需运行确认），多实例部署时本地缓存一致性待确认

### 5. `GET /api/merchant/pms/analysis/performance` — 获取技师绩效分析 GET /api/merchant/pms/analysis/performance 分析技师绩效数据，包括服务量、收入贡献、客户评分、佣金结算等

- **接口标识**：`GET /api/merchant/pms/analysis/performance`（Controller：`PmsAnalysisController.getPerformance`，`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:181`；方法头行 `182`）
- **模块/用途**：`pms`；获取技师绩效分析 GET /api/merchant/pms/analysis/performance 分析技师绩效数据，包括服务量、收入贡献、客户评分、佣金结算等
- **返回类型**：`ResponseEntity<ApiResponse<TechnicianPerformanceDTO>>`

**主要调用链**

- `PmsAnalysisController.getPerformance`（`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:182`）
  - `PmsAnalysisController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:34`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAnalysisService.getTechnicianPerformance`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:198`）
    - `PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`）
      - `AppointmentMapper.selectList` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ReviewMapper.selectList` **[READ]** 表 `review`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Review>() .eq(Review::getMerchantId, merchantId) .in(Review::getAppointmentId, techAppointments.stream().map(Appointment::getId).toList())`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsAnalysisController.getCurrentMerchant:35 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authen…
- **关联数据表**：`merchant`、`appointment`、`review`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：`PmsAnalysisService.getTechnicianPerformance`：读缓存 `@Cacheable(value = "pms:analysis:performance", key = "#merchantId + ':' + #startDate + ':' + #endDate")`（命中直接返回，未命中执行方法并写缓存）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsAnalysisController.getPerformance` → `PmsAnalysisController.getCurrentMerchant` [遗留核心业务]（PmsAnalysisController:185）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantMapper.selectOne` 查 `merchant`：Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)；`AppointmentMapper.selectList` 查 `appointment`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(Appointment::getMerchantId, merchantId)；`ReviewMapper.selectList` 查 `review`：Wrapper/条件对象：new LambdaQueryWrapper<Review>() .eq(Review::getMerchantId, merchantId) .in(Review::getAppointmentId, techAppointments.stream().map(Appointment::getId).toLi…。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsAnalysisController.getCurrentMerchant:36）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsAnalysisController.getCurrentMerchant:46）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PmsAnalysisController.getPerformance:187` `startDate == null` → `startDate = LocalDate.now().minusDays(30)`
  - [分支] `PmsAnalysisController.getPerformance:190` `endDate == null` → `endDate = LocalDate.now()`
  - [拒绝/异常] `PmsAnalysisController.getCurrentMerchant:36` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsAnalysisController.getCurrentMerchant:40` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsAnalysisController.getCurrentMerchant:46` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsAnalysisController.getCurrentMerchant:42` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsAnalysisController.getCurrentMerchant:37` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsAnalysisController.getCurrentMerchant:47` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
  - `PmsAnalysisController.getPerformance:198` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取技师绩效分析失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsAnalysisController.getCurrentMerchant:35 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
  - 缓存副作用：`PmsAnalysisService.getTechnicianPerformance`：读缓存 `@Cacheable(value = "pms:analysis:performance", key = "#merchantId + ':' + #startDate + ':' + #endDate")`（命中直接返回，未命中执行方法并写缓存）
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 196 行）：`return ResponseEntity.ok(ApiResponse.success(performance));`
  - Controller 返回（第 198 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取技师绩效分析失败：" + e.getMessage()));`
  - 组装/转换：`PmsAnalysisService.getTechnicianPerformance` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.getAppointmentsInDateRange` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = getCurrentMerchant();

        if (startDate == null) {
            startDate = LocalDate.now().minusDays(30);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }

        try {
            TechnicianPerformanceDTO performance = pmsAnalysisService.getTechnicianPerformance(merchant.getId(), startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(performance));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取技师绩效分析失败：" + e.getMessage()));
        }
```

`PmsAnalysisService.getTechnicianPerformance`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:198`；方法体共 59 行）：

```java
        TechnicianPerformanceDTO dto = new TechnicianPerformanceDTO();

        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        List<Appointment> appointments = getAppointmentsInDateRange(merchantId, start, end);

        Map<Integer, List<Appointment>> technicianGroups = appointments.stream()
            .collect(Collectors.groupingBy(Appointment::getScheduleId));

        List<TechnicianPerformanceDTO.TechnicianStatsDTO> technicianStats = new ArrayList<>();

        for (Map.Entry<Integer, List<Appointment>> entry : technicianGroups.entrySet()) {
            TechnicianPerformanceDTO.TechnicianStatsDTO stats = new TechnicianPerformanceDTO.TechnicianStatsDTO();
            stats.setTechnicianId(entry.getKey());
            stats.setTechnicianName("技师-" + entry.getKey());
    // …（已截断，共 59 行，其余见源码）
```

`PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`；方法体共 6 行）：

```java
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Appointment::getMerchantId, merchantId);
        return appointmentMapper.selectList(wrapper).stream()
            .filter(a -> a.getAppointmentTime() != null)
            .filter(a -> !a.getAppointmentTime().isBefore(start) && !a.getAppointmentTime().isAfter(end))
            .collect(Collectors.toList());
```

- **尚未确认的问题**：
  - 缓存实现：项目同时存在 Caffeine CacheManager(@Primary) 与 Redis CacheManager；@Cache* 默认落到 @Primary Caffeine 本地缓存（需运行确认），多实例部署时本地缓存一致性待确认

### 6. `GET /api/merchant/pms/analysis/popularity` — 获取项目热度分析 GET /api/merchant/pms/analysis/popularity 分析各服务项目的热度，包括预约量、收入、复购率、热度评分和排名

- **接口标识**：`GET /api/merchant/pms/analysis/popularity`（Controller：`PmsAnalysisController.getPopularity`，`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:213`；方法头行 `214`）
- **模块/用途**：`pms`；获取项目热度分析 GET /api/merchant/pms/analysis/popularity 分析各服务项目的热度，包括预约量、收入、复购率、热度评分和排名
- **返回类型**：`ResponseEntity<ApiResponse<PopularityAnalysisDTO>>`

**主要调用链**

- `PmsAnalysisController.getPopularity`（`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:214`）
  - `PmsAnalysisController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:34`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAnalysisService.getPopularityAnalysis`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:263`）
    - `PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`）
      - `AppointmentMapper.selectList` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PetServiceMapper.selectList` **[READ]** 表 `service`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<PetService>().eq(PetService::getMerchantId, merchantId)`（来源 `src/main/java/com/petshop/mapper/PetServiceMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsAnalysisController.getCurrentMerchant:35 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authen…
- **关联数据表**：`merchant`、`appointment`、`service`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：`PmsAnalysisService.getPopularityAnalysis`：读缓存 `@Cacheable(value = "pms:analysis:popularity", key = "#merchantId + ':' + #startDate + ':' + #endDate")`（命中直接返回，未命中执行方法并写缓存）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsAnalysisController.getPopularity` → `PmsAnalysisController.getCurrentMerchant` [遗留核心业务]（PmsAnalysisController:217）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantMapper.selectOne` 查 `merchant`：Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)；`AppointmentMapper.selectList` 查 `appointment`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(Appointment::getMerchantId, merchantId)；`PetServiceMapper.selectList` 查 `service`：Wrapper/条件对象：new LambdaQueryWrapper<PetService>().eq(PetService::getMerchantId, merchantId)。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsAnalysisController.getCurrentMerchant:36）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsAnalysisController.getCurrentMerchant:46）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PmsAnalysisController.getPopularity:219` `startDate == null` → `startDate = LocalDate.now().minusDays(30)`
  - [分支] `PmsAnalysisController.getPopularity:222` `endDate == null` → `endDate = LocalDate.now()`
  - [拒绝/异常] `PmsAnalysisController.getCurrentMerchant:36` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsAnalysisController.getCurrentMerchant:40` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsAnalysisController.getCurrentMerchant:46` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsAnalysisController.getCurrentMerchant:42` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsAnalysisController.getCurrentMerchant:37` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsAnalysisController.getCurrentMerchant:47` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
  - `PmsAnalysisController.getPopularity:230` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取项目热度分析失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsAnalysisController.getCurrentMerchant:35 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
  - 缓存副作用：`PmsAnalysisService.getPopularityAnalysis`：读缓存 `@Cacheable(value = "pms:analysis:popularity", key = "#merchantId + ':' + #startDate + ':' + #endDate")`（命中直接返回，未命中执行方法并写缓存）
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 228 行）：`return ResponseEntity.ok(ApiResponse.success(analysis));`
  - Controller 返回（第 230 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取项目热度分析失败：" + e.getMessage()));`
  - 组装/转换：`PmsAnalysisService.getPopularityAnalysis` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.getAppointmentsInDateRange` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = getCurrentMerchant();

        if (startDate == null) {
            startDate = LocalDate.now().minusDays(30);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }

        try {
            PopularityAnalysisDTO analysis = pmsAnalysisService.getPopularityAnalysis(merchant.getId(), startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(analysis));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取项目热度分析失败：" + e.getMessage()));
        }
```

`PmsAnalysisService.getPopularityAnalysis`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:263`；方法体共 50 行）：

```java
        PopularityAnalysisDTO dto = new PopularityAnalysisDTO();

        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        List<Appointment> appointments = getAppointmentsInDateRange(merchantId, start, end);

        List<PetService> services = petServiceMapper.selectList(
            new LambdaQueryWrapper<PetService>().eq(PetService::getMerchantId, merchantId)
        );

        Map<Integer, PetService> serviceMap = services.stream()
            .collect(Collectors.toMap(PetService::getId, s -> s));

        Map<Integer, List<Appointment>> serviceGroups = appointments.stream()
            .collect(Collectors.groupingBy(Appointment::getServiceId));
    // …（已截断，共 50 行，其余见源码）
```

`PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`；方法体共 6 行）：

```java
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Appointment::getMerchantId, merchantId);
        return appointmentMapper.selectList(wrapper).stream()
            .filter(a -> a.getAppointmentTime() != null)
            .filter(a -> !a.getAppointmentTime().isBefore(start) && !a.getAppointmentTime().isAfter(end))
            .collect(Collectors.toList());
```

- **尚未确认的问题**：
  - 缓存实现：项目同时存在 Caffeine CacheManager(@Primary) 与 Redis CacheManager；@Cache* 默认落到 @Primary Caffeine 本地缓存（需运行确认），多实例部署时本地缓存一致性待确认

### 7. `GET /api/merchant/pms/analysis/trends` — 获取趋势分析 GET /api/merchant/pms/analysis/trends 分析业务趋势，包括预约趋势、营收趋势、同比/环比分析，预测未来趋势

- **接口标识**：`GET /api/merchant/pms/analysis/trends`（Controller：`PmsAnalysisController.getTrends`，`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:244`；方法头行 `245`）
- **模块/用途**：`pms`；获取趋势分析 GET /api/merchant/pms/analysis/trends 分析业务趋势，包括预约趋势、营收趋势、同比/环比分析，预测未来趋势
- **返回类型**：`ResponseEntity<ApiResponse<TrendAnalysisDTO>>`

**主要调用链**

- `PmsAnalysisController.getTrends`（`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:245`）
  - `PmsAnalysisController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:34`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAnalysisService.getTrendAnalysis`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:319`）
    - `PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`）
      - `AppointmentMapper.selectList` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsAnalysisController.getCurrentMerchant:35 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authen…
- **关联数据表**：`merchant`、`appointment`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：`PmsAnalysisService.getTrendAnalysis`：读缓存 `@Cacheable(value = "pms:analysis:trends", key = "#merchantId + ':' + #period")`（命中直接返回，未命中执行方法并写缓存）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsAnalysisController.getTrends` → `PmsAnalysisController.getCurrentMerchant` [遗留核心业务]（PmsAnalysisController:247）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantMapper.selectOne` 查 `merchant`：Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)；`AppointmentMapper.selectList` 查 `appointment`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(Appointment::getMerchantId, merchantId)。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsAnalysisController.getCurrentMerchant:36）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsAnalysisController.getCurrentMerchant:46）。
  - 处理分支规则：当 `prevCount != null && prevCount > 0` 时 → `apptTrend.setGrowthRate(Math.round((double)(appointments.size() - prevCount) / prevCount * 100 * 10) / 10.0)`（PmsAnalysisService.getTrendAnalysis:364）；当 `prevRevenue != null && prevRevenue.compareTo(BigDecimal.ZERO) > 0` 时 → `revTrend.setGrowthRate(Math.round(revenue.subtract(prevRevenue).doubleValue() / prevRevenue.doubleValue() * 100 * 10) / 10.0)`（PmsAnalysisService.getTrendAnalysis:381）；当 `appointmentTrends.size() >= 2` 时 → `comp.setAppointmentGrowth(appointmentTrends.get(appointmentTrends.size() - 1).getGrowthRate()); comp.setRevenueGrowth(revenueTrends.get(revenueTrends…`（PmsAnalysisService.getTrendAnalysis:406）；当 `appointmentTrends.size() > 0 && appointmentTrends.get(appointmentTrends.size() - 1).getGrowthRate() > 10` 时 → `dto.setTrendPrediction("预计未来业务将持续增长，建议增加服务人员和设备投入")`（PmsAnalysisService.getTrendAnalysis:416）；当 `appointmentTrends.size() > 0 && appointmentTrends.get(appointmentTrends.size() - 1).getGrowthRate() < -10` 时 → `dto.setTrendPrediction("业务呈现下滑趋势，建议加强营销活动和客户维护")`（PmsAnalysisService.getTrendAnalysis:418）；当 `else（前面条件均不满足）` 时 → `apptTrend.setGrowthRate(0.0)`（PmsAnalysisService.getTrendAnalysis:366）；当 `else（前面条件均不满足）` 时 → `revTrend.setGrowthRate(0.0)`（PmsAnalysisService.getTrendAnalysis:383）；当 `else（前面条件均不满足）` 时 → `dto.setTrendPrediction("业务保持稳定，建议继续优化服务质量")`（PmsAnalysisService.getTrendAnalysis:420）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsAnalysisController.getCurrentMerchant:36` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsAnalysisController.getCurrentMerchant:40` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsAnalysisController.getCurrentMerchant:46` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsAnalysisController.getCurrentMerchant:42` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
  - [分支] `PmsAnalysisService.getTrendAnalysis:325` `"month".equals(period)` → `startDate = endDate.minusMonths(12)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:327` `"week".equals(period)` → `startDate = endDate.minusWeeks(12)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:342` `"month".equals(period)` → `periodEnd = current.plusMonths(1).minusDays(1)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:344` `"week".equals(period)` → `periodEnd = current.plusWeeks(1).minusDays(1)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:350` `periodEnd.isAfter(endDate)` → `periodEnd = endDate`
  - [分支] `PmsAnalysisService.getTrendAnalysis:364` `prevCount != null && prevCount > 0` → `apptTrend.setGrowthRate(Math.round((double)(appointments.size() - prevCount) / prevCount * 100 * 10) / 10.0)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:381` `prevRevenue != null && prevRevenue.compareTo(BigDecimal.ZERO) > 0` → `revTrend.setGrowthRate(Math.round(revenue.subtract(prevRevenue).doubleValue() / prevRevenue.doubleValue() * 100 * 10) / 10.0)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:392` `"month".equals(period)` → `current = current.plusMonths(1)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:394` `"week".equals(period)` → `current = current.plusWeeks(1)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:406` `appointmentTrends.size() >= 2` → `comp.setAppointmentGrowth(appointmentTrends.get(appointmentTrends.size() - 1).getGrowthRate()); comp.setRevenueGrowth(revenueTrends.get(revenueTrends.size() - 1).getGrowthRate())`
  - [分支] `PmsAnalysisService.getTrendAnalysis:416` `appointmentTrends.size() > 0 && appointmentTrends.get(appointmentTrends.size() - 1).getGrowthRate() > 10` → `dto.setTrendPrediction("预计未来业务将持续增长，建议增加服务人员和设备投入")`
  - [分支] `PmsAnalysisService.getTrendAnalysis:418` `appointmentTrends.size() > 0 && appointmentTrends.get(appointmentTrends.size() - 1).getGrowthRate() < -10` → `dto.setTrendPrediction("业务呈现下滑趋势，建议加强营销活动和客户维护")`
  - [分支] `PmsAnalysisService.getTrendAnalysis:329` `else（前面条件均不满足）` → `startDate = endDate.minusDays(30)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:346` `else（前面条件均不满足）` → `periodEnd = current.plusDays(1)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:366` `else（前面条件均不满足）` → `apptTrend.setGrowthRate(0.0)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:383` `else（前面条件均不满足）` → `revTrend.setGrowthRate(0.0)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:396` `else（前面条件均不满足）` → `current = current.plusDays(1)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:420` `else（前面条件均不满足）` → `dto.setTrendPrediction("业务保持稳定，建议继续优化服务质量")`
- **异常触发条件**：
  - `PmsAnalysisController.getCurrentMerchant:37` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsAnalysisController.getCurrentMerchant:47` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
  - `PmsAnalysisController.getTrends:253` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取趋势分析失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsAnalysisController.getCurrentMerchant:35 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
  - 缓存副作用：`PmsAnalysisService.getTrendAnalysis`：读缓存 `@Cacheable(value = "pms:analysis:trends", key = "#merchantId + ':' + #period")`（命中直接返回，未命中执行方法并写缓存）
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 251 行）：`return ResponseEntity.ok(ApiResponse.success(analysis));`
  - Controller 返回（第 253 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取趋势分析失败：" + e.getMessage()));`
  - 组装/转换：`PmsAnalysisService.getTrendAnalysis` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.getAppointmentsInDateRange` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = getCurrentMerchant();

        try {
            TrendAnalysisDTO analysis = pmsAnalysisService.getTrendAnalysis(merchant.getId(), period);
            return ResponseEntity.ok(ApiResponse.success(analysis));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取趋势分析失败：" + e.getMessage()));
        }
```

`PmsAnalysisService.getTrendAnalysis`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:319`；方法体共 105 行）：

```java
        TrendAnalysisDTO dto = new TrendAnalysisDTO();

        LocalDate endDate = LocalDate.now();
        LocalDate startDate;

        if ("month".equals(period)) {
            startDate = endDate.minusMonths(12);
        } else if ("week".equals(period)) {
            startDate = endDate.minusWeeks(12);
        } else {
            startDate = endDate.minusDays(30);
        }

        List<TrendAnalysisDTO.TrendDataDTO> appointmentTrends = new ArrayList<>();
        List<TrendAnalysisDTO.TrendDataDTO> revenueTrends = new ArrayList<>();

    // …（已截断，共 105 行，其余见源码）
```

`PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`；方法体共 6 行）：

```java
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Appointment::getMerchantId, merchantId);
        return appointmentMapper.selectList(wrapper).stream()
            .filter(a -> a.getAppointmentTime() != null)
            .filter(a -> !a.getAppointmentTime().isBefore(start) && !a.getAppointmentTime().isAfter(end))
            .collect(Collectors.toList());
```

- **尚未确认的问题**：
  - 缓存实现：项目同时存在 Caffeine CacheManager(@Primary) 与 Redis CacheManager；@Cache* 默认落到 @Primary Caffeine 本地缓存（需运行确认），多实例部署时本地缓存一致性待确认

### 8. `POST /api/merchant/pms/analysis/export` — 导出分析报表 POST /api/merchant/pms/analysis/export 导出 PMS 项目数据分析报表为 Excel 文件

- **接口标识**：`POST /api/merchant/pms/analysis/export`（Controller：`PmsAnalysisController.exportAnalysis`，`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:267`；方法头行 `268`）
- **模块/用途**：`pms`；导出分析报表 POST /api/merchant/pms/analysis/export 导出 PMS 项目数据分析报表为 Excel 文件
- **返回类型**：`ResponseEntity<byte[]>`

**主要调用链**

- `PmsAnalysisController.exportAnalysis`（`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:268`）
  - `PmsAnalysisController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:34`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAnalysisService.exportAnalysisReport`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:427`）
    - `PmsAnalysisService.getOverview`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:42`）
      - `PetServiceMapper.selectList` **[READ]** 表 `service`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<PetService>().eq(PetService::getMerchantId, merchantId)`（来源 `src/main/java/com/petshop/mapper/PetServiceMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`）
        - `AppointmentMapper.selectList` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`） — 已展开（见前）
      - `ReviewMapper.selectList` **[READ]** 表 `review`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Review>().eq(Review::getMerchantId, merchantId)`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ReviewMapper.selectList` **[READ]** 表 `review`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Review>().eq(Review::getMerchantId, merchantId)`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PmsAnalysisService.getServiceVolumeStats`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:102`）
      - `PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`） — 已展开（见前）
      - `PmsAnalysisService.calculateServiceBreakdown`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:535`）
        - `PetServiceMapper.selectById` **[READ]** 表 `service`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/PetServiceMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `PmsAnalysisService.calculateTechnicianBreakdown`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:554`）
      - `PmsAnalysisService.calculateDailyVolume`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:571`）
      - `PmsAnalysisService.calculateDailyVolume`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:571`） — 已展开（见前）
      - `PmsAnalysisService.calculateDailyVolume`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:571`） — 已展开（见前）
    - `PmsAnalysisService.getTechnicianPerformance`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:198`）
      - `PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`） — 已展开（见前）
      - `ReviewMapper.selectList` **[READ]** 表 `review`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Review>() .eq(Review::getMerchantId, merchantId) .in(Review::getAppointmentId, techAppointments.stream().map(Appointment::getId).toList())`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PmsAnalysisService.getTrendAnalysis`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:319`）
      - `PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsAnalysisController.getCurrentMerchant:35 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authen…
- **关联数据表**：`merchant`、`service`、`appointment`、`review`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：`PmsAnalysisService.getOverview`：读缓存 `@Cacheable(value = "pms:analysis:overview", key = "#merchantId + ':' + #startDate + ':' + #endDate")`（命中直接返回，未命中执行方法并写缓存）；`PmsAnalysisService.getServiceVolumeStats`：读缓存 `@Cacheable(value = "pms:analysis:service-volume", key = "#merchantId + ':' + #startDate + ':' + #endDate + ':' + #groupBy")`（命中直接返回，未命中执行方法并写缓存）；`PmsAnalysisService.getTechnicianPerformance`：读缓存 `@Cacheable(value = "pms:analysis:performance", key = "#merchantId + ':' + #startDate + ':' + #endDate")`（命中直接返回，未命中执行方法并写缓存）；`PmsAnalysisService.getTrendAnalysis`：读缓存 `@Cacheable(value = "pms:analysis:trends", key = "#merchantId + ':' + #period")`（命中直接返回，未命中执行方法并写缓存）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsAnalysisController.exportAnalysis` → `PmsAnalysisController.getCurrentMerchant` [遗留核心业务]（PmsAnalysisController:270）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsAnalysisController.getCurrentMerchant:36）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsAnalysisController.getCurrentMerchant:46）。
  - 处理分支规则：当 `exportParams.getStartDate() == null` 时 → `exportParams.setStartDate(LocalDate.now().minusDays(30))`（PmsAnalysisController.exportAnalysis:272）；当 `exportParams.getEndDate() == null` 时 → `exportParams.setEndDate(LocalDate.now())`（PmsAnalysisController.exportAnalysis:275）；当 `appointments.size() > 0` 时 → `dto.setAppointmentCompletionRate(Math.round((double) completedCount / appointments.size() * 100 * 10) / 10.0)`（PmsAnalysisService.getOverview:92）；当 `else（前面条件均不满足）` 时 → `dto.setAppointmentCompletionRate(0.0)`（PmsAnalysisService.getOverview:94）；当 `"service".equals(groupBy) || groupBy == null` 时 → `dto.setServiceBreakdown(calculateServiceBreakdown(appointments))`（PmsAnalysisService.getServiceVolumeStats:120）；当 `"technician".equals(groupBy) || groupBy == null` 时 → `dto.setTechnicianBreakdown(calculateTechnicianBreakdown(appointments))`（PmsAnalysisService.getServiceVolumeStats:124）；当 `prevCount != null && prevCount > 0` 时 → `apptTrend.setGrowthRate(Math.round((double)(appointments.size() - prevCount) / prevCount * 100 * 10) / 10.0)`（PmsAnalysisService.getTrendAnalysis:364）；当 `prevRevenue != null && prevRevenue.compareTo(BigDecimal.ZERO) > 0` 时 → `revTrend.setGrowthRate(Math.round(revenue.subtract(prevRevenue).doubleValue() / prevRevenue.doubleValue() * 100 * 10) / 10.0)`（PmsAnalysisService.getTrendAnalysis:381）；当 `appointmentTrends.size() >= 2` 时 → `comp.setAppointmentGrowth(appointmentTrends.get(appointmentTrends.size() - 1).getGrowthRate()); comp.setRevenueGrowth(revenueTrends.get(revenueTrends…`（PmsAnalysisService.getTrendAnalysis:406）；当 `appointmentTrends.size() > 0 && appointmentTrends.get(appointmentTrends.size() - 1).getGrowthRate() > 10` 时 → `dto.setTrendPrediction("预计未来业务将持续增长，建议增加服务人员和设备投入")`（PmsAnalysisService.getTrendAnalysis:416）；…（其余见关键分支条件）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PmsAnalysisController.exportAnalysis:272` `exportParams.getStartDate() == null` → `exportParams.setStartDate(LocalDate.now().minusDays(30))`
  - [分支] `PmsAnalysisController.exportAnalysis:275` `exportParams.getEndDate() == null` → `exportParams.setEndDate(LocalDate.now())`
  - [拒绝/异常] `PmsAnalysisController.getCurrentMerchant:36` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsAnalysisController.getCurrentMerchant:40` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsAnalysisController.getCurrentMerchant:46` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsAnalysisController.getCurrentMerchant:42` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
  - [分支] `PmsAnalysisService.exportAnalysisReport:442` `exportParams.getIncludeServiceBreakdown()` → `ServiceVolumeStatsDTO volumeStats = getServiceVolumeStats(merchantId,; exportParams.getStartDate(), exportParams.getEndDate(), "service")`
  - [分支] `PmsAnalysisService.exportAnalysisReport:451` `exportParams.getIncludeTechnicianBreakdown()` → `TechnicianPerformanceDTO performance = getTechnicianPerformance(merchantId,; exportParams.getStartDate(), exportParams.getEndDate())`
  - [分支] `PmsAnalysisService.exportAnalysisReport:464` `exportParams.getIncludeTrendAnalysis()` → `TrendAnalysisDTO trends = getTrendAnalysis(merchantId, "month"); sb.append("=== 趋势分析 ===\n")`
  - [分支] `PmsAnalysisService.getOverview:92` `appointments.size() > 0` → `dto.setAppointmentCompletionRate(Math.round((double) completedCount / appointments.size() * 100 * 10) / 10.0)`
  - [分支] `PmsAnalysisService.getOverview:94` `else（前面条件均不满足）` → `dto.setAppointmentCompletionRate(0.0)`
  - [分支] `PmsAnalysisService.getServiceVolumeStats:120` `"service".equals(groupBy) || groupBy == null` → `dto.setServiceBreakdown(calculateServiceBreakdown(appointments))`
  - [分支] `PmsAnalysisService.getServiceVolumeStats:124` `"technician".equals(groupBy) || groupBy == null` → `dto.setTechnicianBreakdown(calculateTechnicianBreakdown(appointments))`
  - [分支] `PmsAnalysisService.calculateDailyVolume:576` `"week".equals(periodType)` → `key = appt.getAppointmentTime().format(WEEK_FORMATTER)`
  - [分支] `PmsAnalysisService.calculateDailyVolume:578` `"month".equals(periodType)` → `key = appt.getAppointmentTime().format(MONTH_FORMATTER)`
  - [分支] `PmsAnalysisService.calculateDailyVolume:580` `else（前面条件均不满足）` → `key = appt.getAppointmentTime().format(DATE_FORMATTER)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:325` `"month".equals(period)` → `startDate = endDate.minusMonths(12)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:327` `"week".equals(period)` → `startDate = endDate.minusWeeks(12)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:342` `"month".equals(period)` → `periodEnd = current.plusMonths(1).minusDays(1)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:344` `"week".equals(period)` → `periodEnd = current.plusWeeks(1).minusDays(1)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:350` `periodEnd.isAfter(endDate)` → `periodEnd = endDate`
  - [分支] `PmsAnalysisService.getTrendAnalysis:364` `prevCount != null && prevCount > 0` → `apptTrend.setGrowthRate(Math.round((double)(appointments.size() - prevCount) / prevCount * 100 * 10) / 10.0)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:381` `prevRevenue != null && prevRevenue.compareTo(BigDecimal.ZERO) > 0` → `revTrend.setGrowthRate(Math.round(revenue.subtract(prevRevenue).doubleValue() / prevRevenue.doubleValue() * 100 * 10) / 10.0)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:392` `"month".equals(period)` → `current = current.plusMonths(1)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:394` `"week".equals(period)` → `current = current.plusWeeks(1)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:406` `appointmentTrends.size() >= 2` → `comp.setAppointmentGrowth(appointmentTrends.get(appointmentTrends.size() - 1).getGrowthRate()); comp.setRevenueGrowth(revenueTrends.get(revenueTrends.size() - 1).getGrowthRate())`
  - [分支] `PmsAnalysisService.getTrendAnalysis:416` `appointmentTrends.size() > 0 && appointmentTrends.get(appointmentTrends.size() - 1).getGrowthRate() > 10` → `dto.setTrendPrediction("预计未来业务将持续增长，建议增加服务人员和设备投入")`
  - [分支] `PmsAnalysisService.getTrendAnalysis:418` `appointmentTrends.size() > 0 && appointmentTrends.get(appointmentTrends.size() - 1).getGrowthRate() < -10` → `dto.setTrendPrediction("业务呈现下滑趋势，建议加强营销活动和客户维护")`
  - [分支] `PmsAnalysisService.getTrendAnalysis:329` `else（前面条件均不满足）` → `startDate = endDate.minusDays(30)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:346` `else（前面条件均不满足）` → `periodEnd = current.plusDays(1)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:366` `else（前面条件均不满足）` → `apptTrend.setGrowthRate(0.0)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:383` `else（前面条件均不满足）` → `revTrend.setGrowthRate(0.0)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:396` `else（前面条件均不满足）` → `current = current.plusDays(1)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:420` `else（前面条件均不满足）` → `dto.setTrendPrediction("业务保持稳定，建议继续优化服务质量")`
- **异常触发条件**：
  - `PmsAnalysisController.getCurrentMerchant:37` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsAnalysisController.getCurrentMerchant:47` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
  - `PmsAnalysisController.exportAnalysis:289` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsAnalysisController.getCurrentMerchant:35 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
  - 缓存副作用：`PmsAnalysisService.getOverview`：读缓存 `@Cacheable(value = "pms:analysis:overview", key = "#merchantId + ':' + #startDate + ':' + #endDate")`（命中直接返回，未命中执行方法并写缓存）；`PmsAnalysisService.getServiceVolumeStats`：读缓存 `@Cacheable(value = "pms:analysis:service-volume", key = "#merchantId + ':' + #startDate + ':' + #endDate + ':' + #groupBy")`（命中直接返回，未命中执行方法并写缓存）；`PmsAnalysisService.getTechnicianPerformance`：读缓存 `@Cacheable(value = "pms:analysis:performance", key = "#merchantId + ':' + #startDate + ':' + #endDate")`（命中直接返回，未命中执行方法并写缓存）；`PmsAnalysisService.getTrendAnalysis`：读缓存 `@Cacheable(value = "pms:analysis:trends", key = "#merchantId + ':' + #period")`（命中直接返回，未命中执行方法并写缓存）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 287 行）：`return new ResponseEntity<>(fileContent, headers, HttpStatus.OK);`
  - Controller 返回（第 289 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();`
  - 组装/转换：`PmsAnalysisService.getOverview` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.getAppointmentsInDateRange` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.getServiceVolumeStats` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.calculateServiceBreakdown` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.calculateTechnicianBreakdown` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.calculateDailyVolume` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.getTechnicianPerformance` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.getTrendAnalysis` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = getCurrentMerchant();

        if (exportParams.getStartDate() == null) {
            exportParams.setStartDate(LocalDate.now().minusDays(30));
        }
        if (exportParams.getEndDate() == null) {
            exportParams.setEndDate(LocalDate.now());
        }

        try {
            byte[] fileContent = pmsAnalysisService.exportAnalysisReport(merchant.getId(), exportParams);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment",
                "pms-analysis-" + exportParams.getStartDate() + "-" + exportParams.getEndDate() + ".txt");

            return new ResponseEntity<>(fileContent, headers, HttpStatus.OK);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
```

`PmsAnalysisService.exportAnalysisReport`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:427`；方法体共 44 行）：

```java
        StringBuilder sb = new StringBuilder();
        sb.append("PMS 项目数据分析报告\n");
        sb.append("报告期间：").append(exportParams.getStartDate())
          .append(" 至 ").append(exportParams.getEndDate()).append("\n\n");

        PmsAnalysisOverviewDTO overview = getOverview(merchantId,
            exportParams.getStartDate(), exportParams.getEndDate());

        sb.append("=== 概览数据 ===\n");
        sb.append("总服务项目：").append(overview.getTotalServices()).append("\n");
        sb.append("总预约数：").append(overview.getTotalAppointments()).append("\n");
        sb.append("总收入：").append(overview.getTotalRevenue()).append("\n");
        sb.append("平均评分：").append(overview.getAverageRating()).append("\n\n");

        if (exportParams.getIncludeServiceBreakdown()) {
            ServiceVolumeStatsDTO volumeStats = getServiceVolumeStats(merchantId,
    // …（已截断，共 44 行，其余见源码）
```

`PmsAnalysisService.getOverview`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:42`；方法体共 56 行）：

```java
        PmsAnalysisOverviewDTO dto = new PmsAnalysisOverviewDTO();

        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        List<PetService> services = petServiceMapper.selectList(
            new LambdaQueryWrapper<PetService>().eq(PetService::getMerchantId, merchantId)
        );
        dto.setTotalServices(services.size());

        List<Appointment> appointments = getAppointmentsInDateRange(merchantId, start, end);
        dto.setTotalAppointments(appointments.size());

        long pendingCount = appointments.stream().filter(a -> "pending".equals(a.getStatus())).count();
        long completedCount = appointments.stream().filter(a -> "completed".equals(a.getStatus())).count();

    // …（已截断，共 56 行，其余见源码）
```

`PmsAnalysisService.getServiceVolumeStats`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:102`；方法体共 29 行）：

```java
        ServiceVolumeStatsDTO dto = new ServiceVolumeStatsDTO();

        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        List<Appointment> appointments = getAppointmentsInDateRange(merchantId, start, end);

        int totalVolume = appointments.size();
        int completedVolume = (int) appointments.stream().filter(a -> "completed".equals(a.getStatus())).count();
        int cancelledVolume = (int) appointments.stream().filter(a -> "cancelled".equals(a.getStatus())).count();

        dto.setTotalVolume(totalVolume);
        dto.setCompletedVolume(completedVolume);
        dto.setCancelledVolume(cancelledVolume);
        dto.setCompletionRate(totalVolume > 0 ? Math.round((double) completedVolume / totalVolume * 100 * 10) / 10.0 : 0.0);

    // …（已截断，共 29 行，其余见源码）
```

`PmsAnalysisService.getTechnicianPerformance`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:198`；方法体共 59 行）：

```java
        TechnicianPerformanceDTO dto = new TechnicianPerformanceDTO();

        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        List<Appointment> appointments = getAppointmentsInDateRange(merchantId, start, end);

        Map<Integer, List<Appointment>> technicianGroups = appointments.stream()
            .collect(Collectors.groupingBy(Appointment::getScheduleId));

        List<TechnicianPerformanceDTO.TechnicianStatsDTO> technicianStats = new ArrayList<>();

        for (Map.Entry<Integer, List<Appointment>> entry : technicianGroups.entrySet()) {
            TechnicianPerformanceDTO.TechnicianStatsDTO stats = new TechnicianPerformanceDTO.TechnicianStatsDTO();
            stats.setTechnicianId(entry.getKey());
            stats.setTechnicianName("技师-" + entry.getKey());
    // …（已截断，共 59 行，其余见源码）
```

`PmsAnalysisService.getTrendAnalysis`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:319`；方法体共 105 行）：

```java
        TrendAnalysisDTO dto = new TrendAnalysisDTO();

        LocalDate endDate = LocalDate.now();
        LocalDate startDate;

        if ("month".equals(period)) {
            startDate = endDate.minusMonths(12);
        } else if ("week".equals(period)) {
            startDate = endDate.minusWeeks(12);
        } else {
            startDate = endDate.minusDays(30);
        }

        List<TrendAnalysisDTO.TrendDataDTO> appointmentTrends = new ArrayList<>();
        List<TrendAnalysisDTO.TrendDataDTO> revenueTrends = new ArrayList<>();

    // …（已截断，共 105 行，其余见源码）
```

`PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`；方法体共 6 行）：

```java
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Appointment::getMerchantId, merchantId);
        return appointmentMapper.selectList(wrapper).stream()
            .filter(a -> a.getAppointmentTime() != null)
            .filter(a -> !a.getAppointmentTime().isBefore(start) && !a.getAppointmentTime().isAfter(end))
            .collect(Collectors.toList());
```

`PmsAnalysisService.calculateServiceBreakdown`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:535`；方法体共 16 行）：

```java
        Map<Integer, Long> serviceCounts = appointments.stream()
            .collect(Collectors.groupingBy(Appointment::getServiceId, Collectors.counting()));

        int total = appointments.size();

        return serviceCounts.entrySet().stream().map(entry -> {
            ServiceVolumeStatsDTO.ServiceVolumeItemDTO item = new ServiceVolumeStatsDTO.ServiceVolumeItemDTO();
            item.setServiceId(entry.getKey());

            PetService service = petServiceMapper.selectById(entry.getKey());
            item.setServiceName(service != null ? service.getName() : "未知服务");
            item.setVolume(entry.getValue().intValue());
            item.setPercentage(total > 0 ? Math.round((double) entry.getValue() / total * 100 * 10) / 10.0 : 0.0);

            return item;
        }).sorted((a, b) -> b.getVolume() - a.getVolume()).collect(Collectors.toList());
```

> 另有 2 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 缓存实现：项目同时存在 Caffeine CacheManager(@Primary) 与 Redis CacheManager；@Cache* 默认落到 @Primary Caffeine 本地缓存（需运行确认），多实例部署时本地缓存一致性待确认

### 9. `GET /api/merchant/pms/analysis/suggestions` — 获取优化建议 GET /api/merchant/pms/analysis/suggestions 基于数据自动生成经营优化建议

- **接口标识**：`GET /api/merchant/pms/analysis/suggestions`（Controller：`PmsAnalysisController.getSuggestions`，`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:303`；方法头行 `304`）
- **模块/用途**：`pms`；获取优化建议 GET /api/merchant/pms/analysis/suggestions 基于数据自动生成经营优化建议
- **返回类型**：`ResponseEntity<ApiResponse<OptimizationSuggestionDTO>>`

**主要调用链**

- `PmsAnalysisController.getSuggestions`（`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:304`）
  - `PmsAnalysisController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:34`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAnalysisService.generateSuggestions`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:475`）
    - `PmsAnalysisService.getOverview`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:42`）
      - `PetServiceMapper.selectList` **[READ]** 表 `service`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<PetService>().eq(PetService::getMerchantId, merchantId)`（来源 `src/main/java/com/petshop/mapper/PetServiceMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`）
        - `AppointmentMapper.selectList` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`） — 已展开（见前）
      - `ReviewMapper.selectList` **[READ]** 表 `review`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Review>().eq(Review::getMerchantId, merchantId)`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ReviewMapper.selectList` **[READ]** 表 `review`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Review>().eq(Review::getMerchantId, merchantId)`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsAnalysisController.getCurrentMerchant:35 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authen…；异步方法：`PmsAnalysisService.generateSuggestions`
- **关联数据表**：`merchant`、`service`、`appointment`、`review`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：`PmsAnalysisService.getOverview`：读缓存 `@Cacheable(value = "pms:analysis:overview", key = "#merchantId + ':' + #startDate + ':' + #endDate")`（命中直接返回，未命中执行方法并写缓存）
- **消息发送和事件发布**：异步方法 `@Async`：`PmsAnalysisService.generateSuggestions`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:475`）
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsAnalysisController.getSuggestions` → `PmsAnalysisController.getCurrentMerchant` [遗留核心业务]（PmsAnalysisController:307）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantMapper.selectOne` 查 `merchant`：Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)；`PetServiceMapper.selectList` 查 `service`：Wrapper/条件对象：new LambdaQueryWrapper<PetService>().eq(PetService::getMerchantId, merchantId)；`AppointmentMapper.selectList` 查 `appointment`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(Appointment::getMerchantId, merchantId)；`ReviewMapper.selectList` 查 `review`：Wrapper/条件对象：new LambdaQueryWrapper<Review>().eq(Review::getMerchantId, merchantId)。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsAnalysisController.getCurrentMerchant:36）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsAnalysisController.getCurrentMerchant:46）。
  - 处理分支规则：当 `overview.getAppointmentCompletionRate() < 80` 时 → `OptimizationSuggestionDTO.SuggestionItemDTO suggestion = new OptimizationSuggestionDTO.SuggestionItemDTO(); suggestion.setCategory("预约管理")`（PmsAnalysisService.generateSuggestions:483）；当 `overview.getAverageRating() < 4.0` 时 → `OptimizationSuggestionDTO.SuggestionItemDTO suggestion = new OptimizationSuggestionDTO.SuggestionItemDTO(); suggestion.setCategory("服务质量")`（PmsAnalysisService.generateSuggestions:493）；当 `overview.getTotalRevenue().compareTo(BigDecimal.valueOf(10000)) < 0` 时 → `OptimizationSuggestionDTO.SuggestionItemDTO suggestion = new OptimizationSuggestionDTO.SuggestionItemDTO(); suggestion.setCategory("营收增长")`（PmsAnalysisService.generateSuggestions:503）；当 `appointments.size() > 0` 时 → `dto.setAppointmentCompletionRate(Math.round((double) completedCount / appointments.size() * 100 * 10) / 10.0)`（PmsAnalysisService.getOverview:92）；当 `else（前面条件均不满足）` 时 → `dto.setAppointmentCompletionRate(0.0)`（PmsAnalysisService.getOverview:94）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PmsAnalysisController.getSuggestions:309` `startDate == null` → `startDate = LocalDate.now().minusDays(30)`
  - [分支] `PmsAnalysisController.getSuggestions:312` `endDate == null` → `endDate = LocalDate.now()`
  - [拒绝/异常] `PmsAnalysisController.getCurrentMerchant:36` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsAnalysisController.getCurrentMerchant:40` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsAnalysisController.getCurrentMerchant:46` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsAnalysisController.getCurrentMerchant:42` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
  - [分支] `PmsAnalysisService.generateSuggestions:483` `overview.getAppointmentCompletionRate() < 80` → `OptimizationSuggestionDTO.SuggestionItemDTO suggestion = new OptimizationSuggestionDTO.SuggestionItemDTO(); suggestion.setCategory("预约管理")`
  - [分支] `PmsAnalysisService.generateSuggestions:493` `overview.getAverageRating() < 4.0` → `OptimizationSuggestionDTO.SuggestionItemDTO suggestion = new OptimizationSuggestionDTO.SuggestionItemDTO(); suggestion.setCategory("服务质量")`
  - [分支] `PmsAnalysisService.generateSuggestions:503` `overview.getTotalRevenue().compareTo(BigDecimal.valueOf(10000)) < 0` → `OptimizationSuggestionDTO.SuggestionItemDTO suggestion = new OptimizationSuggestionDTO.SuggestionItemDTO(); suggestion.setCategory("营收增长")`
  - [分支] `PmsAnalysisService.getOverview:92` `appointments.size() > 0` → `dto.setAppointmentCompletionRate(Math.round((double) completedCount / appointments.size() * 100 * 10) / 10.0)`
  - [分支] `PmsAnalysisService.getOverview:94` `else（前面条件均不满足）` → `dto.setAppointmentCompletionRate(0.0)`
- **异常触发条件**：
  - `PmsAnalysisController.getCurrentMerchant:37` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsAnalysisController.getCurrentMerchant:47` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
  - `PmsAnalysisController.getSuggestions:323` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取优化建议失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsAnalysisController.getCurrentMerchant:35 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
  - 缓存副作用：`PmsAnalysisService.getOverview`：读缓存 `@Cacheable(value = "pms:analysis:overview", key = "#merchantId + ':' + #startDate + ':' + #endDate")`（命中直接返回，未命中执行方法并写缓存）
  - 消息/事件副作用：异步方法 `@Async`：`PmsAnalysisService.generateSuggestions`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:475`）
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 321 行）：`return ResponseEntity.ok(ApiResponse.success(suggestions));`
  - Controller 返回（第 323 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取优化建议失败：" + e.getMessage()));`
  - 组装/转换：`PmsAnalysisService.generateSuggestions` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.getOverview` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.getAppointmentsInDateRange` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = getCurrentMerchant();

        if (startDate == null) {
            startDate = LocalDate.now().minusDays(30);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }

        try {
            CompletableFuture<OptimizationSuggestionDTO> future =
                pmsAnalysisService.generateSuggestions(merchant.getId(), startDate, endDate);

            OptimizationSuggestionDTO suggestions = future.get();
            return ResponseEntity.ok(ApiResponse.success(suggestions));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取优化建议失败：" + e.getMessage()));
        }
```

`PmsAnalysisService.generateSuggestions`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:475`；方法体共 46 行）：

```java
        OptimizationSuggestionDTO dto = new OptimizationSuggestionDTO();
        List<OptimizationSuggestionDTO.SuggestionItemDTO> suggestions = new ArrayList<>();

        PmsAnalysisOverviewDTO overview = getOverview(merchantId, startDate, endDate);

        if (overview.getAppointmentCompletionRate() < 80) {
            OptimizationSuggestionDTO.SuggestionItemDTO suggestion = new OptimizationSuggestionDTO.SuggestionItemDTO();
            suggestion.setCategory("预约管理");
            suggestion.setTitle("提高预约完成率");
            suggestion.setDescription("当前预约完成率较低，建议加强预约确认和提醒机制，减少客户爽约");
            suggestion.setPriority("high");
            suggestion.setExpectedImpact("预计可提升完成率 10-15%");
            suggestions.add(suggestion);
        }

        if (overview.getAverageRating() < 4.0) {
    // …（已截断，共 46 行，其余见源码）
```

`PmsAnalysisService.getOverview`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:42`；方法体共 56 行）：

```java
        PmsAnalysisOverviewDTO dto = new PmsAnalysisOverviewDTO();

        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        List<PetService> services = petServiceMapper.selectList(
            new LambdaQueryWrapper<PetService>().eq(PetService::getMerchantId, merchantId)
        );
        dto.setTotalServices(services.size());

        List<Appointment> appointments = getAppointmentsInDateRange(merchantId, start, end);
        dto.setTotalAppointments(appointments.size());

        long pendingCount = appointments.stream().filter(a -> "pending".equals(a.getStatus())).count();
        long completedCount = appointments.stream().filter(a -> "completed".equals(a.getStatus())).count();

    // …（已截断，共 56 行，其余见源码）
```

`PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`；方法体共 6 行）：

```java
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Appointment::getMerchantId, merchantId);
        return appointmentMapper.selectList(wrapper).stream()
            .filter(a -> a.getAppointmentTime() != null)
            .filter(a -> !a.getAppointmentTime().isBefore(start) && !a.getAppointmentTime().isAfter(end))
            .collect(Collectors.toList());
```

- **尚未确认的问题**：
  - 缓存实现：项目同时存在 Caffeine CacheManager(@Primary) 与 Redis CacheManager；@Cache* 默认落到 @Primary Caffeine 本地缓存（需运行确认），多实例部署时本地缓存一致性待确认

### 10. `GET /api/merchant/pms/analysis/comprehensive` — 获取综合分析数据 GET /api/merchant/pms/analysis/comprehensive 一次性获取所有分析数据（概览、服务量、营收、满意度等） 使用异步执行优化性能

- **接口标识**：`GET /api/merchant/pms/analysis/comprehensive`（Controller：`PmsAnalysisController.getComprehensiveAnalysis`，`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:339`；方法头行 `340`）
- **模块/用途**：`pms`；获取综合分析数据 GET /api/merchant/pms/analysis/comprehensive 一次性获取所有分析数据（概览、服务量、营收、满意度等） 使用异步执行优化性能
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PmsAnalysisController.getComprehensiveAnalysis`（`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:340`）
  - `PmsAnalysisController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsAnalysisController.java:34`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAnalysisService.getOverview`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:42`）
    - `PetServiceMapper.selectList` **[READ]** 表 `service`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<PetService>().eq(PetService::getMerchantId, merchantId)`（来源 `src/main/java/com/petshop/mapper/PetServiceMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`）
      - `AppointmentMapper.selectList` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`） — 已展开（见前）
    - `ReviewMapper.selectList` **[READ]** 表 `review`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Review>().eq(Review::getMerchantId, merchantId)`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ReviewMapper.selectList` **[READ]** 表 `review`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Review>().eq(Review::getMerchantId, merchantId)`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAnalysisService.getServiceVolumeStats`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:102`）
    - `PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`） — 已展开（见前）
    - `PmsAnalysisService.calculateServiceBreakdown`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:535`）
      - `PetServiceMapper.selectById` **[READ]** 表 `service`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/PetServiceMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PmsAnalysisService.calculateTechnicianBreakdown`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:554`）
    - `PmsAnalysisService.calculateDailyVolume`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:571`）
    - `PmsAnalysisService.calculateDailyVolume`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:571`） — 已展开（见前）
    - `PmsAnalysisService.calculateDailyVolume`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:571`） — 已展开（见前）
  - `PmsAnalysisService.getRevenueAnalysis`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:136`）
    - `PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`） — 已展开（见前）
    - `PmsAnalysisService.calculateServiceRevenueBreakdown`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:590`）
      - `PetServiceMapper.selectById` **[READ]** 表 `service`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/PetServiceMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PmsAnalysisService.calculateTechnicianRevenueBreakdown`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:621`）
    - `PmsAnalysisService.calculateDailyRevenue`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:650`）
    - `PmsAnalysisService.calculateDailyRevenue`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:650`） — 已展开（见前）
    - `PmsAnalysisService.calculateDailyRevenue`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:650`） — 已展开（见前）
  - `PmsAnalysisService.getSatisfactionAnalysis`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:168`）
    - `ReviewMapper.selectList` **[READ]** 表 `review`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Review>().eq(Review::getMerchantId, merchantId)`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PmsAnalysisService.calculateServiceRatings`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:673`）
      - `PetServiceMapper.selectList` **[READ]** 表 `service`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<PetService>().eq(PetService::getMerchantId, merchantId)`（来源 `src/main/java/com/petshop/mapper/PetServiceMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ReviewMapper.selectList` **[READ]** 表 `review`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Review>() .eq(Review::getMerchantId, merchantId) .eq(Review::getServiceId, service.getId())`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PmsAnalysisService.calculateTechnicianRatings`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:701`）
      - `ReviewMapper.selectList` **[READ]** 表 `review`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Review>().eq(Review::getMerchantId, merchantId)`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAnalysisService.getTechnicianPerformance`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:198`）
    - `PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`） — 已展开（见前）
    - `ReviewMapper.selectList` **[READ]** 表 `review`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Review>() .eq(Review::getMerchantId, merchantId) .in(Review::getAppointmentId, techAppointments.stream().map(Appointment::getId).toList())`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAnalysisService.getPopularityAnalysis`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:263`）
    - `PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`） — 已展开（见前）
    - `PetServiceMapper.selectList` **[READ]** 表 `service`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<PetService>().eq(PetService::getMerchantId, merchantId)`（来源 `src/main/java/com/petshop/mapper/PetServiceMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAnalysisService.getTrendAnalysis`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:319`）
    - `PmsAnalysisService.getAppointmentsInDateRange`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:526`） — 已展开（见前）
  - `PmsAnalysisService.generateSuggestions`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:475`）
    - `PmsAnalysisService.getOverview`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:42`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：异步/线程：PmsAnalysisController.getComprehensiveAnalysis:357 CompletableFuture.supplyAsync(() -> pmsAnalysisService.getOverview(merchantId, f；异步/线程：PmsAnalysisController.getComprehensiveAnalysis:360 CompletableFuture.supplyAsync(() -> pmsAnalysisService.getServiceVolumeStats(mer；异步/线程：PmsAnalysisController.getComprehensiveAnalysis:363 CompletableFuture.supplyAsync(() -> pmsAnalysisService.getRevenueAnalysis(mercha；异步/线程：PmsAnalysisController.getComprehensiveAnalysis:366 CompletableFuture.supplyAsync(() -> pmsAnalysisService.getSatisfactionAnalysis(m；异步/线程：PmsAnalysisController.getComprehensiveAnalysis:369 CompletableFuture.supplyAsync(() -> pmsAnalysisService.getTechnicianPerformance(；异步方法：`PmsAnalysisService.generateSuggestions`
- **关联数据表**：`merchant`、`service`、`appointment`、`review`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：`PmsAnalysisService.getOverview`：读缓存 `@Cacheable(value = "pms:analysis:overview", key = "#merchantId + ':' + #startDate + ':' + #endDate")`（命中直接返回，未命中执行方法并写缓存）；`PmsAnalysisService.getServiceVolumeStats`：读缓存 `@Cacheable(value = "pms:analysis:service-volume", key = "#merchantId + ':' + #startDate + ':' + #endDate + ':' + #groupBy")`（命中直接返回，未命中执行方法并写缓存）；`PmsAnalysisService.getRevenueAnalysis`：读缓存 `@Cacheable(value = "pms:analysis:revenue", key = "#merchantId + ':' + #startDate + ':' + #endDate")`（命中直接返回，未命中执行方法并写缓存）；`PmsAnalysisService.getSatisfactionAnalysis`：读缓存 `@Cacheable(value = "pms:analysis:satisfaction", key = "#merchantId")`（命中直接返回，未命中执行方法并写缓存）；`PmsAnalysisService.getTechnicianPerformance`：读缓存 `@Cacheable(value = "pms:analysis:performance", key = "#merchantId + ':' + #startDate + ':' + #endDate")`（命中直接返回，未命中执行方法并写缓存）；`PmsAnalysisService.getPopularityAnalysis`：读缓存 `@Cacheable(value = "pms:analysis:popularity", key = "#merchantId + ':' + #startDate + ':' + #endDate")`（命中直接返回，未命中执行方法并写缓存）；`PmsAnalysisService.getTrendAnalysis`：读缓存 `@Cacheable(value = "pms:analysis:trends", key = "#merchantId + ':' + #period")`（命中直接返回，未命中执行方法并写缓存）
- **消息发送和事件发布**：异步方法 `@Async`：`PmsAnalysisService.generateSuggestions`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:475`）
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsAnalysisController.getComprehensiveAnalysis` → `PmsAnalysisController.getCurrentMerchant` [遗留核心业务]（PmsAnalysisController:343）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantMapper.selectOne` 查 `merchant`：Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)；`PetServiceMapper.selectList` 查 `service`：Wrapper/条件对象：new LambdaQueryWrapper<PetService>().eq(PetService::getMerchantId, merchantId)；`AppointmentMapper.selectList` 查 `appointment`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(Appointment::getMerchantId, merchantId)；`ReviewMapper.selectList` 查 `review`：Wrapper/条件对象：new LambdaQueryWrapper<Review>().eq(Review::getMerchantId, merchantId)；`PetServiceMapper.selectById` 查 `service`：主键 id = 入参；`ReviewMapper.selectList` 查 `review`：Wrapper/条件对象：new LambdaQueryWrapper<Review>() .eq(Review::getMerchantId, merchantId) .eq(Review::getServiceId, service.getId())；`ReviewMapper.selectList` 查 `review`：Wrapper/条件对象：new LambdaQueryWrapper<Review>() .eq(Review::getMerchantId, merchantId) .in(Review::getAppointmentId, techAppointments.stream().map(Appointment::getId).toLi…。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsAnalysisController.getCurrentMerchant:36）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsAnalysisController.getCurrentMerchant:46）。
  - 处理分支规则：当 `appointments.size() > 0` 时 → `dto.setAppointmentCompletionRate(Math.round((double) completedCount / appointments.size() * 100 * 10) / 10.0)`（PmsAnalysisService.getOverview:92）；当 `else（前面条件均不满足）` 时 → `dto.setAppointmentCompletionRate(0.0)`（PmsAnalysisService.getOverview:94）；当 `"service".equals(groupBy) || groupBy == null` 时 → `dto.setServiceBreakdown(calculateServiceBreakdown(appointments))`（PmsAnalysisService.getServiceVolumeStats:120）；当 `"technician".equals(groupBy) || groupBy == null` 时 → `dto.setTechnicianBreakdown(calculateTechnicianBreakdown(appointments))`（PmsAnalysisService.getServiceVolumeStats:124）；当 `prevCount != null && prevCount > 0` 时 → `apptTrend.setGrowthRate(Math.round((double)(appointments.size() - prevCount) / prevCount * 100 * 10) / 10.0)`（PmsAnalysisService.getTrendAnalysis:364）；当 `prevRevenue != null && prevRevenue.compareTo(BigDecimal.ZERO) > 0` 时 → `revTrend.setGrowthRate(Math.round(revenue.subtract(prevRevenue).doubleValue() / prevRevenue.doubleValue() * 100 * 10) / 10.0)`（PmsAnalysisService.getTrendAnalysis:381）；当 `appointmentTrends.size() >= 2` 时 → `comp.setAppointmentGrowth(appointmentTrends.get(appointmentTrends.size() - 1).getGrowthRate()); comp.setRevenueGrowth(revenueTrends.get(revenueTrends…`（PmsAnalysisService.getTrendAnalysis:406）；当 `appointmentTrends.size() > 0 && appointmentTrends.get(appointmentTrends.size() - 1).getGrowthRate() > 10` 时 → `dto.setTrendPrediction("预计未来业务将持续增长，建议增加服务人员和设备投入")`（PmsAnalysisService.getTrendAnalysis:416）；当 `appointmentTrends.size() > 0 && appointmentTrends.get(appointmentTrends.size() - 1).getGrowthRate() < -10` 时 → `dto.setTrendPrediction("业务呈现下滑趋势，建议加强营销活动和客户维护")`（PmsAnalysisService.getTrendAnalysis:418）；当 `else（前面条件均不满足）` 时 → `apptTrend.setGrowthRate(0.0)`（PmsAnalysisService.getTrendAnalysis:366）；…（其余见关键分支条件）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PmsAnalysisController.getComprehensiveAnalysis:346` `startDate == null` → `startDate = LocalDate.now().minusDays(30)`
  - [分支] `PmsAnalysisController.getComprehensiveAnalysis:349` `endDate == null` → `endDate = LocalDate.now()`
  - [拒绝/异常] `PmsAnalysisController.getCurrentMerchant:36` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsAnalysisController.getCurrentMerchant:40` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsAnalysisController.getCurrentMerchant:46` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsAnalysisController.getCurrentMerchant:42` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
  - [分支] `PmsAnalysisService.getOverview:92` `appointments.size() > 0` → `dto.setAppointmentCompletionRate(Math.round((double) completedCount / appointments.size() * 100 * 10) / 10.0)`
  - [分支] `PmsAnalysisService.getOverview:94` `else（前面条件均不满足）` → `dto.setAppointmentCompletionRate(0.0)`
  - [分支] `PmsAnalysisService.getServiceVolumeStats:120` `"service".equals(groupBy) || groupBy == null` → `dto.setServiceBreakdown(calculateServiceBreakdown(appointments))`
  - [分支] `PmsAnalysisService.getServiceVolumeStats:124` `"technician".equals(groupBy) || groupBy == null` → `dto.setTechnicianBreakdown(calculateTechnicianBreakdown(appointments))`
  - [分支] `PmsAnalysisService.calculateDailyVolume:576` `"week".equals(periodType)` → `key = appt.getAppointmentTime().format(WEEK_FORMATTER)`
  - [分支] `PmsAnalysisService.calculateDailyVolume:578` `"month".equals(periodType)` → `key = appt.getAppointmentTime().format(MONTH_FORMATTER)`
  - [分支] `PmsAnalysisService.calculateDailyVolume:580` `else（前面条件均不满足）` → `key = appt.getAppointmentTime().format(DATE_FORMATTER)`
  - [分支] `PmsAnalysisService.calculateDailyRevenue:654` `!"completed".equals(appt.getStatus()) || appt.getTotalPrice() == null` → `continue`
  - [分支] `PmsAnalysisService.calculateDailyRevenue:659` `"week".equals(periodType)` → `key = appt.getAppointmentTime().format(WEEK_FORMATTER)`
  - [分支] `PmsAnalysisService.calculateDailyRevenue:661` `"month".equals(periodType)` → `key = appt.getAppointmentTime().format(MONTH_FORMATTER)`
  - [分支] `PmsAnalysisService.calculateDailyRevenue:663` `else（前面条件均不满足）` → `key = appt.getAppointmentTime().format(DATE_FORMATTER)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:325` `"month".equals(period)` → `startDate = endDate.minusMonths(12)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:327` `"week".equals(period)` → `startDate = endDate.minusWeeks(12)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:342` `"month".equals(period)` → `periodEnd = current.plusMonths(1).minusDays(1)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:344` `"week".equals(period)` → `periodEnd = current.plusWeeks(1).minusDays(1)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:350` `periodEnd.isAfter(endDate)` → `periodEnd = endDate`
  - [分支] `PmsAnalysisService.getTrendAnalysis:364` `prevCount != null && prevCount > 0` → `apptTrend.setGrowthRate(Math.round((double)(appointments.size() - prevCount) / prevCount * 100 * 10) / 10.0)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:381` `prevRevenue != null && prevRevenue.compareTo(BigDecimal.ZERO) > 0` → `revTrend.setGrowthRate(Math.round(revenue.subtract(prevRevenue).doubleValue() / prevRevenue.doubleValue() * 100 * 10) / 10.0)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:392` `"month".equals(period)` → `current = current.plusMonths(1)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:394` `"week".equals(period)` → `current = current.plusWeeks(1)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:406` `appointmentTrends.size() >= 2` → `comp.setAppointmentGrowth(appointmentTrends.get(appointmentTrends.size() - 1).getGrowthRate()); comp.setRevenueGrowth(revenueTrends.get(revenueTrends.size() - 1).getGrowthRate())`
  - [分支] `PmsAnalysisService.getTrendAnalysis:416` `appointmentTrends.size() > 0 && appointmentTrends.get(appointmentTrends.size() - 1).getGrowthRate() > 10` → `dto.setTrendPrediction("预计未来业务将持续增长，建议增加服务人员和设备投入")`
  - [分支] `PmsAnalysisService.getTrendAnalysis:418` `appointmentTrends.size() > 0 && appointmentTrends.get(appointmentTrends.size() - 1).getGrowthRate() < -10` → `dto.setTrendPrediction("业务呈现下滑趋势，建议加强营销活动和客户维护")`
  - [分支] `PmsAnalysisService.getTrendAnalysis:329` `else（前面条件均不满足）` → `startDate = endDate.minusDays(30)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:346` `else（前面条件均不满足）` → `periodEnd = current.plusDays(1)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:366` `else（前面条件均不满足）` → `apptTrend.setGrowthRate(0.0)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:383` `else（前面条件均不满足）` → `revTrend.setGrowthRate(0.0)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:396` `else（前面条件均不满足）` → `current = current.plusDays(1)`
  - [分支] `PmsAnalysisService.getTrendAnalysis:420` `else（前面条件均不满足）` → `dto.setTrendPrediction("业务保持稳定，建议继续优化服务质量")`
  - …（其余 3 条分支见源码/实现摘录）
- **异常触发条件**：
  - `PmsAnalysisController.getCurrentMerchant:37` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsAnalysisController.getCurrentMerchant:47` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
  - `PmsAnalysisController.getComprehensiveAnalysis:395` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取综合分析数据失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 异步/线程：PmsAnalysisController.getComprehensiveAnalysis:357 CompletableFuture.supplyAsync(() -> pmsAnalysisService.getOverview(merchantId, f
  - 异步/线程：PmsAnalysisController.getComprehensiveAnalysis:360 CompletableFuture.supplyAsync(() -> pmsAnalysisService.getServiceVolumeStats(mer
  - 异步/线程：PmsAnalysisController.getComprehensiveAnalysis:363 CompletableFuture.supplyAsync(() -> pmsAnalysisService.getRevenueAnalysis(mercha
  - 异步/线程：PmsAnalysisController.getComprehensiveAnalysis:366 CompletableFuture.supplyAsync(() -> pmsAnalysisService.getSatisfactionAnalysis(m
  - 异步/线程：PmsAnalysisController.getComprehensiveAnalysis:369 CompletableFuture.supplyAsync(() -> pmsAnalysisService.getTechnicianPerformance(
  - 异步/线程：PmsAnalysisController.getComprehensiveAnalysis:372 CompletableFuture.supplyAsync(() -> pmsAnalysisService.getPopularityAnalysis(mer
  - 异步/线程：PmsAnalysisController.getComprehensiveAnalysis:375 CompletableFuture.supplyAsync(() -> pmsAnalysisService.getTrendAnalysis(merchant
  - 安全上下文/登录态操作：PmsAnalysisController.getCurrentMerchant:35 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
  - 缓存副作用：`PmsAnalysisService.getOverview`：读缓存 `@Cacheable(value = "pms:analysis:overview", key = "#merchantId + ':' + #startDate + ':' + #endDate")`（命中直接返回，未命中执行方法并写缓存）；`PmsAnalysisService.getServiceVolumeStats`：读缓存 `@Cacheable(value = "pms:analysis:service-volume", key = "#merchantId + ':' + #startDate + ':' + #endDate + ':' + #groupBy")`（命中直接返回，未命中执行方法并写缓存）；`PmsAnalysisService.getRevenueAnalysis`：读缓存 `@Cacheable(value = "pms:analysis:revenue", key = "#merchantId + ':' + #startDate + ':' + #endDate")`（命中直接返回，未命中执行方法并写缓存）；`PmsAnalysisService.getSatisfactionAnalysis`：读缓存 `@Cacheable(value = "pms:analysis:satisfaction", key = "#merchantId")`（命中直接返回，未命中执行方法并写缓存）
  - 消息/事件副作用：异步方法 `@Async`：`PmsAnalysisService.generateSuggestions`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:475`）
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 393 行）：`return ResponseEntity.ok(ApiResponse.success(comprehensiveData));`
  - Controller 返回（第 395 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取综合分析数据失败：" + e.getMessage()));`
  - 组装/转换：`PmsAnalysisController.getComprehensiveAnalysis` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.getOverview` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.getAppointmentsInDateRange` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.getServiceVolumeStats` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.calculateServiceBreakdown` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.calculateTechnicianBreakdown` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.calculateDailyVolume` 存在集合/流式/属性拷贝聚合；`PmsAnalysisService.getRevenueAnalysis` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = getCurrentMerchant();
        final Integer merchantId = merchant.getId();

        if (startDate == null) {
            startDate = LocalDate.now().minusDays(30);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }
        final LocalDate finalStartDate = startDate;
        final LocalDate finalEndDate = endDate;

        try {
            CompletableFuture<PmsAnalysisOverviewDTO> overviewFuture =
                CompletableFuture.supplyAsync(() -> pmsAnalysisService.getOverview(merchantId, finalStartDate, finalEndDate));

            CompletableFuture<ServiceVolumeStatsDTO> volumeFuture =
                CompletableFuture.supplyAsync(() -> pmsAnalysisService.getServiceVolumeStats(merchantId, finalStartDate, finalEndDate, "service"));

            CompletableFuture<RevenueAnalysisDTO> revenueFuture =
                CompletableFuture.supplyAsync(() -> pmsAnalysisService.getRevenueAnalysis(merchantId, finalStartDate, finalEndDate));

            CompletableFuture<SatisfactionAnalysisDTO> satisfactionFuture =
                CompletableFuture.supplyAsync(() -> pmsAnalysisService.getSatisfactionAnalysis(merchantId));
    // …（已截断，共 55 行，其余见源码）
```

`PmsAnalysisService.getOverview`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:42`；方法体共 56 行）：

```java
        PmsAnalysisOverviewDTO dto = new PmsAnalysisOverviewDTO();

        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        List<PetService> services = petServiceMapper.selectList(
            new LambdaQueryWrapper<PetService>().eq(PetService::getMerchantId, merchantId)
        );
        dto.setTotalServices(services.size());

        List<Appointment> appointments = getAppointmentsInDateRange(merchantId, start, end);
        dto.setTotalAppointments(appointments.size());

        long pendingCount = appointments.stream().filter(a -> "pending".equals(a.getStatus())).count();
        long completedCount = appointments.stream().filter(a -> "completed".equals(a.getStatus())).count();

    // …（已截断，共 56 行，其余见源码）
```

`PmsAnalysisService.getServiceVolumeStats`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:102`；方法体共 29 行）：

```java
        ServiceVolumeStatsDTO dto = new ServiceVolumeStatsDTO();

        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        List<Appointment> appointments = getAppointmentsInDateRange(merchantId, start, end);

        int totalVolume = appointments.size();
        int completedVolume = (int) appointments.stream().filter(a -> "completed".equals(a.getStatus())).count();
        int cancelledVolume = (int) appointments.stream().filter(a -> "cancelled".equals(a.getStatus())).count();

        dto.setTotalVolume(totalVolume);
        dto.setCompletedVolume(completedVolume);
        dto.setCancelledVolume(cancelledVolume);
        dto.setCompletionRate(totalVolume > 0 ? Math.round((double) completedVolume / totalVolume * 100 * 10) / 10.0 : 0.0);

    // …（已截断，共 29 行，其余见源码）
```

`PmsAnalysisService.getRevenueAnalysis`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:136`；方法体共 28 行）：

```java
        RevenueAnalysisDTO dto = new RevenueAnalysisDTO();

        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        List<Appointment> appointments = getAppointmentsInDateRange(merchantId, start, end);

        BigDecimal serviceRevenue = appointments.stream()
            .filter(a -> "completed".equals(a.getStatus()))
            .map(a -> a.getTotalPrice() != null ? a.getTotalPrice() : BigDecimal.ZERO)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        dto.setServiceRevenue(serviceRevenue);
        dto.setProductRevenue(BigDecimal.ZERO);
        dto.setTotalRevenue(serviceRevenue);

    // …（已截断，共 28 行，其余见源码）
```

`PmsAnalysisService.getSatisfactionAnalysis`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:168`；方法体共 26 行）：

```java
        SatisfactionAnalysisDTO dto = new SatisfactionAnalysisDTO();

        List<Review> reviews = reviewMapper.selectList(
            new LambdaQueryWrapper<Review>().eq(Review::getMerchantId, merchantId)
        );

        dto.setTotalReviews(reviews.size());

        Double avgRating = reviews.stream()
            .mapToInt(Review::getRating)
            .average()
            .orElse(0.0);
        dto.setAverageRating(Math.round(avgRating * 10) / 10.0);

        Map<Integer, Integer> ratingDist = new HashMap<>();
        for (int i = 1; i <= 5; i++) {
    // …（已截断，共 26 行，其余见源码）
```

`PmsAnalysisService.getTechnicianPerformance`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:198`；方法体共 59 行）：

```java
        TechnicianPerformanceDTO dto = new TechnicianPerformanceDTO();

        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        List<Appointment> appointments = getAppointmentsInDateRange(merchantId, start, end);

        Map<Integer, List<Appointment>> technicianGroups = appointments.stream()
            .collect(Collectors.groupingBy(Appointment::getScheduleId));

        List<TechnicianPerformanceDTO.TechnicianStatsDTO> technicianStats = new ArrayList<>();

        for (Map.Entry<Integer, List<Appointment>> entry : technicianGroups.entrySet()) {
            TechnicianPerformanceDTO.TechnicianStatsDTO stats = new TechnicianPerformanceDTO.TechnicianStatsDTO();
            stats.setTechnicianId(entry.getKey());
            stats.setTechnicianName("技师-" + entry.getKey());
    // …（已截断，共 59 行，其余见源码）
```

`PmsAnalysisService.getPopularityAnalysis`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:263`；方法体共 50 行）：

```java
        PopularityAnalysisDTO dto = new PopularityAnalysisDTO();

        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        List<Appointment> appointments = getAppointmentsInDateRange(merchantId, start, end);

        List<PetService> services = petServiceMapper.selectList(
            new LambdaQueryWrapper<PetService>().eq(PetService::getMerchantId, merchantId)
        );

        Map<Integer, PetService> serviceMap = services.stream()
            .collect(Collectors.toMap(PetService::getId, s -> s));

        Map<Integer, List<Appointment>> serviceGroups = appointments.stream()
            .collect(Collectors.groupingBy(Appointment::getServiceId));
    // …（已截断，共 50 行，其余见源码）
```

`PmsAnalysisService.getTrendAnalysis`（`src/main/java/com/petshop/service/pms/PmsAnalysisService.java:319`；方法体共 105 行）：

```java
        TrendAnalysisDTO dto = new TrendAnalysisDTO();

        LocalDate endDate = LocalDate.now();
        LocalDate startDate;

        if ("month".equals(period)) {
            startDate = endDate.minusMonths(12);
        } else if ("week".equals(period)) {
            startDate = endDate.minusWeeks(12);
        } else {
            startDate = endDate.minusDays(30);
        }

        List<TrendAnalysisDTO.TrendDataDTO> appointmentTrends = new ArrayList<>();
        List<TrendAnalysisDTO.TrendDataDTO> revenueTrends = new ArrayList<>();

    // …（已截断，共 105 行，其余见源码）
```

> 另有 10 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 缓存实现：项目同时存在 Caffeine CacheManager(@Primary) 与 Redis CacheManager；@Cache* 默认落到 @Primary Caffeine 本地缓存（需运行确认），多实例部署时本地缓存一致性待确认

### 11. `GET /api/merchant/pms/appointments` — 获取预约列表 GET /api/merchant/pms/appointments

- **接口标识**：`GET /api/merchant/pms/appointments`（Controller：`PmsAppointmentController.getAppointmentList`，`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:70`；方法头行 `71`）
- **模块/用途**：`pms`；获取预约列表 GET /api/merchant/pms/appointments
- **返回类型**：`ResponseEntity<ApiResponse<List<PmsAppointment>>>`

**主要调用链**

- `PmsAppointmentController.getAppointmentList`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:71`）
  - `PmsAppointmentController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:48`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAppointmentServiceImpl.getAppointmentList`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…
- **关联数据表**：`merchant`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsAppointmentController.getAppointmentList` → `PmsAppointmentController.getCurrentMerchant` [遗留核心业务]（PmsAppointmentController:83）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantMapper.selectOne` 查 `merchant`：Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsAppointmentController.getCurrentMerchant:50）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsAppointmentController.getCurrentMerchant:60）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:50` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:54` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:60` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:56` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsAppointmentController.getCurrentMerchant:51` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsAppointmentController.getCurrentMerchant:61` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 98 行）：`return ResponseEntity.ok(ApiResponse.success(appointments));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = getCurrentMerchant();

        AppointmentListQuery query = new AppointmentListQuery();
        query.setPage(page);
        query.setPageSize(pageSize);
        query.setStatus(status);
        query.setSource(source);
        query.setTechnicianId(technicianId);
        query.setServiceItemId(serviceItemId);
        query.setUserId(userId);
        query.setKeyword(keyword);
        query.setStartDate(startDate);
        query.setEndDate(endDate);

        List<PmsAppointment> appointments = appointmentService.getAppointmentList(merchant.getId(), query);
        return ResponseEntity.ok(ApiResponse.success(appointments));
```

`PmsAppointmentServiceImpl.getAppointmentList`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:19`；方法体共 1 行）：

```java
 return java.util.Collections.emptyList();
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 12. `GET /api/merchant/pms/appointments/{id}` — 获取预约详情 GET /api/merchant/pms/appointments/{id}

- **接口标识**：`GET /api/merchant/pms/appointments/{id}`（Controller：`PmsAppointmentController.getAppointmentDetail`，`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:105`；方法头行 `106`）
- **模块/用途**：`pms`；获取预约详情 GET /api/merchant/pms/appointments/{id}
- **返回类型**：`ResponseEntity<ApiResponse<PmsAppointment>>`

**主要调用链**

- `PmsAppointmentController.getAppointmentDetail`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:106`）
  - `PmsAppointmentController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:48`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAppointmentServiceImpl.getAppointmentById`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsAppointmentController.getAppointmentDetail` → `PmsAppointmentController.getCurrentMerchant` [遗留核心业务]（PmsAppointmentController:107）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsAppointmentServiceImpl.getAppointmentById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 真实查询条件：`MerchantMapper.selectOne` 查 `merchant`：Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsAppointmentController.getCurrentMerchant:50）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsAppointmentController.getCurrentMerchant:60）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:50` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:54` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:60` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:56` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsAppointmentController.getCurrentMerchant:51` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsAppointmentController.getCurrentMerchant:61` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 109 行）：`return ResponseEntity.ok(ApiResponse.success(appointment));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = getCurrentMerchant();
        PmsAppointment appointment = appointmentService.getAppointmentById(merchant.getId(), id);
        return ResponseEntity.ok(ApiResponse.success(appointment));
```

`PmsAppointmentServiceImpl.getAppointmentById`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:20`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 13. `POST /api/merchant/pms/appointments` — 创建预约 POST /api/merchant/pms/appointments

- **接口标识**：`POST /api/merchant/pms/appointments`（Controller：`PmsAppointmentController.createAppointment`，`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:116`；方法头行 `117`）
- **模块/用途**：`pms`；创建预约 POST /api/merchant/pms/appointments
- **返回类型**：`ResponseEntity<ApiResponse<PmsAppointment>>`

**主要调用链**

- `PmsAppointmentController.createAppointment`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:117`）
  - `PmsAppointmentController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:48`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAppointmentServiceImpl.createAppointment`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsAppointmentController.createAppointment` → `PmsAppointmentController.getCurrentMerchant` [遗留核心业务]（PmsAppointmentController:119）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsAppointmentServiceImpl.createAppointment`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsAppointmentController.getCurrentMerchant:50）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsAppointmentController.getCurrentMerchant:60）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:50` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:54` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:60` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:56` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsAppointmentController.getCurrentMerchant:51` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsAppointmentController.getCurrentMerchant:61` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 121 行）：`return ResponseEntity.ok(ApiResponse.success("预约创建成功", appointment));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = getCurrentMerchant();
        PmsAppointment appointment = appointmentService.createAppointment(merchant.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("预约创建成功", appointment));
```

`PmsAppointmentServiceImpl.createAppointment`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:21`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 14. `PUT /api/merchant/pms/appointments/{id}` — 更新预约 PUT /api/merchant/pms/appointments/{id}

- **接口标识**：`PUT /api/merchant/pms/appointments/{id}`（Controller：`PmsAppointmentController.updateAppointment`，`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:128`；方法头行 `129`）
- **模块/用途**：`pms`；更新预约 PUT /api/merchant/pms/appointments/{id}
- **返回类型**：`ResponseEntity<ApiResponse<PmsAppointment>>`

**主要调用链**

- `PmsAppointmentController.updateAppointment`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:129`）
  - `PmsAppointmentController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:48`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAppointmentServiceImpl.updateAppointment`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:22`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsAppointmentController.updateAppointment` → `PmsAppointmentController.getCurrentMerchant` [遗留核心业务]（PmsAppointmentController:132）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsAppointmentServiceImpl.updateAppointment`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsAppointmentController.getCurrentMerchant:50）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsAppointmentController.getCurrentMerchant:60）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:50` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:54` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:60` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:56` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsAppointmentController.getCurrentMerchant:51` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsAppointmentController.getCurrentMerchant:61` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 134 行）：`return ResponseEntity.ok(ApiResponse.success("预约更新成功", appointment));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = getCurrentMerchant();
        PmsAppointment appointment = appointmentService.updateAppointment(merchant.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("预约更新成功", appointment));
```

`PmsAppointmentServiceImpl.updateAppointment`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:22`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 15. `DELETE /api/merchant/pms/appointments/{id}` — 取消预约 DELETE /api/merchant/pms/appointments/{id}

- **接口标识**：`DELETE /api/merchant/pms/appointments/{id}`（Controller：`PmsAppointmentController.cancelAppointment`，`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:141`；方法头行 `142`）
- **模块/用途**：`pms`；取消预约 DELETE /api/merchant/pms/appointments/{id}
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `PmsAppointmentController.cancelAppointment`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:142`）
  - `PmsAppointmentController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:48`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAppointmentServiceImpl.cancelAppointment`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:23`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsAppointmentController.cancelAppointment` → `PmsAppointmentController.getCurrentMerchant` [遗留核心业务]（PmsAppointmentController:145）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsAppointmentServiceImpl.cancelAppointment`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsAppointmentController.getCurrentMerchant:50）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsAppointmentController.getCurrentMerchant:60）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:50` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:54` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:60` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:56` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsAppointmentController.getCurrentMerchant:51` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsAppointmentController.getCurrentMerchant:61` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 148 行）：`return ResponseEntity.ok(ApiResponse.success("预约取消成功", null));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = getCurrentMerchant();
        String reason = request.get("reason");
        appointmentService.cancelAppointment(merchant.getId(), id, reason);
        return ResponseEntity.ok(ApiResponse.success("预约取消成功", null));
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 16. `PUT /api/merchant/pms/appointments/{id}/confirm` — 确认预约 PUT /api/merchant/pms/appointments/{id}/confirm

- **接口标识**：`PUT /api/merchant/pms/appointments/{id}/confirm`（Controller：`PmsAppointmentController.confirmAppointment`，`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:155`；方法头行 `156`）
- **模块/用途**：`pms`；确认预约 PUT /api/merchant/pms/appointments/{id}/confirm
- **返回类型**：`ResponseEntity<ApiResponse<PmsAppointment>>`

**主要调用链**

- `PmsAppointmentController.confirmAppointment`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:156`）
  - `PmsAppointmentController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:48`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAppointmentServiceImpl.confirmAppointment`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsAppointmentController.confirmAppointment` → `PmsAppointmentController.getCurrentMerchant` [遗留核心业务]（PmsAppointmentController:157）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsAppointmentServiceImpl.confirmAppointment`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsAppointmentController.getCurrentMerchant:50）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsAppointmentController.getCurrentMerchant:60）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:50` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:54` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:60` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:56` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsAppointmentController.getCurrentMerchant:51` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsAppointmentController.getCurrentMerchant:61` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 159 行）：`return ResponseEntity.ok(ApiResponse.success("预约确认成功", appointment));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = getCurrentMerchant();
        PmsAppointment appointment = appointmentService.confirmAppointment(merchant.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("预约确认成功", appointment));
```

`PmsAppointmentServiceImpl.confirmAppointment`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:24`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 17. `PUT /api/merchant/pms/appointments/{id}/allocate` — 分配技师/兽医 PUT /api/merchant/pms/appointments/{id}/allocate

- **接口标识**：`PUT /api/merchant/pms/appointments/{id}/allocate`（Controller：`PmsAppointmentController.allocateTechnician`，`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:166`；方法头行 `167`）
- **模块/用途**：`pms`；分配技师/兽医 PUT /api/merchant/pms/appointments/{id}/allocate
- **返回类型**：`ResponseEntity<ApiResponse<PmsAppointment>>`

**主要调用链**

- `PmsAppointmentController.allocateTechnician`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:167`）
  - `PmsAppointmentController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:48`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAppointmentServiceImpl.allocateTechnician`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:25`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsAppointmentController.allocateTechnician` → `PmsAppointmentController.getCurrentMerchant` [遗留核心业务]（PmsAppointmentController:170）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsAppointmentServiceImpl.allocateTechnician`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsAppointmentController.getCurrentMerchant:50）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsAppointmentController.getCurrentMerchant:60）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:50` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:54` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:60` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:56` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsAppointmentController.getCurrentMerchant:51` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsAppointmentController.getCurrentMerchant:61` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 172 行）：`return ResponseEntity.ok(ApiResponse.success("技师分配成功", appointment));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = getCurrentMerchant();
        PmsAppointment appointment = appointmentService.allocateTechnician(merchant.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("技师分配成功", appointment));
```

`PmsAppointmentServiceImpl.allocateTechnician`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:25`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 18. `GET /api/merchant/pms/appointments/queue` — 获取预约排队 GET /api/merchant/pms/appointments/queue

- **接口标识**：`GET /api/merchant/pms/appointments/queue`（Controller：`PmsAppointmentController.getAppointmentQueue`，`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:179`；方法头行 `180`）
- **模块/用途**：`pms`；获取预约排队 GET /api/merchant/pms/appointments/queue
- **返回类型**：`ResponseEntity<ApiResponse<List<QueueInfoVO>>>`

**主要调用链**

- `PmsAppointmentController.getAppointmentQueue`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:180`）
  - `PmsAppointmentController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:48`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAppointmentQueueServiceImpl.getQueueList`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentQueueServiceImpl.java:12`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsAppointmentController.getAppointmentQueue` → `PmsAppointmentController.getCurrentMerchant` [遗留核心业务]（PmsAppointmentController:181）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsAppointmentQueueServiceImpl.getQueueList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 真实查询条件：`MerchantMapper.selectOne` 查 `merchant`：Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsAppointmentController.getCurrentMerchant:50）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsAppointmentController.getCurrentMerchant:60）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:50` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:54` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:60` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:56` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsAppointmentController.getCurrentMerchant:51` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsAppointmentController.getCurrentMerchant:61` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 183 行）：`return ResponseEntity.ok(ApiResponse.success(queue));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = getCurrentMerchant();
        List<QueueInfoVO> queue = queueService.getQueueList(merchant.getId());
        return ResponseEntity.ok(ApiResponse.success(queue));
```

`PmsAppointmentQueueServiceImpl.getQueueList`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentQueueServiceImpl.java:12`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 19. `PUT /api/merchant/pms/appointments/{id}/remind` — 发送预约提醒 PUT /api/merchant/pms/appointments/{id}/remind

- **接口标识**：`PUT /api/merchant/pms/appointments/{id}/remind`（Controller：`PmsAppointmentController.sendReminder`，`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:190`；方法头行 `191`）
- **模块/用途**：`pms`；发送预约提醒 PUT /api/merchant/pms/appointments/{id}/remind
- **返回类型**：`ResponseEntity<ApiResponse<PmsAppointmentReminder>>`

**主要调用链**

- `PmsAppointmentController.sendReminder`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:191`）
  - `PmsAppointmentController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:48`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAppointmentReminderServiceImpl.sendReminder`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentReminderServiceImpl.java:18`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsAppointmentController.sendReminder` → `PmsAppointmentController.getCurrentMerchant` [遗留核心业务]（PmsAppointmentController:194）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsAppointmentReminderServiceImpl.sendReminder`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsAppointmentController.getCurrentMerchant:50）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsAppointmentController.getCurrentMerchant:60）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:50` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:54` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:60` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:56` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsAppointmentController.getCurrentMerchant:51` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsAppointmentController.getCurrentMerchant:61` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 196 行）：`return ResponseEntity.ok(ApiResponse.success("提醒发送成功", reminder));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = getCurrentMerchant();
        PmsAppointmentReminder reminder = reminderService.sendReminder(merchant.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("提醒发送成功", reminder));
```

`PmsAppointmentReminderServiceImpl.sendReminder`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentReminderServiceImpl.java:18`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 20. `GET /api/merchant/pms/appointments/exceptions` — 获取异常预约 GET /api/merchant/pms/appointments/exceptions

- **接口标识**：`GET /api/merchant/pms/appointments/exceptions`（Controller：`PmsAppointmentController.getExceptions`，`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:203`；方法头行 `204`）
- **模块/用途**：`pms`；获取异常预约 GET /api/merchant/pms/appointments/exceptions
- **返回类型**：`ResponseEntity<ApiResponse<List<ExceptionInfoVO>>>`

**主要调用链**

- `PmsAppointmentController.getExceptions`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:204`）
  - `PmsAppointmentController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:48`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAppointmentExceptionServiceImpl.getExceptions`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentExceptionServiceImpl.java:85`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsAppointmentController.getExceptions` → `PmsAppointmentController.getCurrentMerchant` [遗留核心业务]（PmsAppointmentController:206）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsAppointmentExceptionServiceImpl.getExceptions`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 真实查询条件：`MerchantMapper.selectOne` 查 `merchant`：Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsAppointmentController.getCurrentMerchant:50）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsAppointmentController.getCurrentMerchant:60）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:50` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:54` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:60` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:56` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsAppointmentController.getCurrentMerchant:51` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsAppointmentController.getCurrentMerchant:61` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 208 行）：`return ResponseEntity.ok(ApiResponse.success(exceptions));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = getCurrentMerchant();
        List<ExceptionInfoVO> exceptions = exceptionService.getExceptions(merchant.getId(), status);
        return ResponseEntity.ok(ApiResponse.success(exceptions));
```

`PmsAppointmentExceptionServiceImpl.getExceptions`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentExceptionServiceImpl.java:85`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 21. `POST /api/merchant/pms/appointments/{id}/exception` — 上报预约异常 POST /api/merchant/pms/appointments/{id}/exception

- **接口标识**：`POST /api/merchant/pms/appointments/{id}/exception`（Controller：`PmsAppointmentController.reportException`，`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:215`；方法头行 `216`）
- **模块/用途**：`pms`；上报预约异常 POST /api/merchant/pms/appointments/{id}/exception
- **返回类型**：`ResponseEntity<ApiResponse<PmsAppointmentException>>`

**主要调用链**

- `PmsAppointmentController.reportException`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:216`）
  - `PmsAppointmentController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:48`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAppointmentExceptionServiceImpl.reportException`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentExceptionServiceImpl.java:90`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsAppointmentController.reportException` → `PmsAppointmentController.getCurrentMerchant` [遗留核心业务]（PmsAppointmentController:219）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsAppointmentExceptionServiceImpl.reportException`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsAppointmentController.getCurrentMerchant:50）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsAppointmentController.getCurrentMerchant:60）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:50` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:54` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:60` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:56` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsAppointmentController.getCurrentMerchant:51` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsAppointmentController.getCurrentMerchant:61` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 221 行）：`return ResponseEntity.ok(ApiResponse.success("异常上报成功", exception));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = getCurrentMerchant();
        PmsAppointmentException exception = exceptionService.reportException(merchant.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("异常上报成功", exception));
```

`PmsAppointmentExceptionServiceImpl.reportException`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentExceptionServiceImpl.java:90`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 22. `GET /api/merchant/pms/appointments/calendar` — 获取日历视图数据 GET /api/merchant/pms/appointments/calendar

- **接口标识**：`GET /api/merchant/pms/appointments/calendar`（Controller：`PmsAppointmentController.getCalendarData`，`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:228`；方法头行 `229`）
- **模块/用途**：`pms`；获取日历视图数据 GET /api/merchant/pms/appointments/calendar
- **返回类型**：`ResponseEntity<ApiResponse<List<PmsAppointment>>>`

**主要调用链**

- `PmsAppointmentController.getCalendarData`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:229`）
  - `PmsAppointmentController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:48`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAppointmentServiceImpl.getCalendarData`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:27`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…
- **关联数据表**：`merchant`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsAppointmentController.getCalendarData` → `PmsAppointmentController.getCurrentMerchant` [遗留核心业务]（PmsAppointmentController:235）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantMapper.selectOne` 查 `merchant`：Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsAppointmentController.getCurrentMerchant:50）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsAppointmentController.getCurrentMerchant:60）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:50` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:54` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:60` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:56` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsAppointmentController.getCurrentMerchant:51` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsAppointmentController.getCurrentMerchant:61` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 244 行）：`return ResponseEntity.ok(ApiResponse.success(appointments));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = getCurrentMerchant();

        AppointmentCalendarQuery query = new AppointmentCalendarQuery();
        query.setStartDate(startDate);
        query.setEndDate(endDate);
        query.setTechnicianId(technicianId);
        query.setStatus(status);

        List<PmsAppointment> appointments = appointmentService.getCalendarData(merchant.getId(), query);
        return ResponseEntity.ok(ApiResponse.success(appointments));
```

`PmsAppointmentServiceImpl.getCalendarData`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:27`；方法体共 1 行）：

```java
 return java.util.Collections.emptyList();
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 23. `GET /api/merchant/pms/appointments/stats` — 获取预约统计 GET /api/merchant/pms/appointments/stats

- **接口标识**：`GET /api/merchant/pms/appointments/stats`（Controller：`PmsAppointmentController.getAppointmentStats`，`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:251`；方法头行 `252`）
- **模块/用途**：`pms`；获取预约统计 GET /api/merchant/pms/appointments/stats
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PmsAppointmentController.getAppointmentStats`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:252`）
  - `PmsAppointmentController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsAppointmentController.java:48`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsAppointmentServiceImpl.getAppointmentStats`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…
- **关联数据表**：`merchant`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsAppointmentController.getAppointmentStats` → `PmsAppointmentController.getCurrentMerchant` [遗留核心业务]（PmsAppointmentController:256）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantMapper.selectOne` 查 `merchant`：Wrapper/条件对象：new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone)。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsAppointmentController.getCurrentMerchant:50）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsAppointmentController.getCurrentMerchant:60）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:50` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:54` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsAppointmentController.getCurrentMerchant:60` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsAppointmentController.getCurrentMerchant:56` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsAppointmentController.getCurrentMerchant:51` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsAppointmentController.getCurrentMerchant:61` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsAppointmentController.getCurrentMerchant:49 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 261 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = getCurrentMerchant();
        LocalDate start = startDate != null ? startDate : LocalDate.now().withDayOfMonth(1);
        LocalDate end = endDate != null ? endDate : LocalDate.now();

        Map<String, Object> stats = appointmentService.getAppointmentStats(merchant.getId(), start, end);
        return ResponseEntity.ok(ApiResponse.success(stats));
```

`PmsAppointmentServiceImpl.getAppointmentStats`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:28`；方法体共 1 行）：

```java
 return java.util.Collections.emptyMap();
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 24. `GET /api/merchant/pms/service-items` — 获取服务项目列表：获取当前商家的所有服务项目

- **接口标识**：`GET /api/merchant/pms/service-items`（Controller：`PmsServiceItemController.getServiceItems`，`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:78`；方法头行 `80`）
- **模块/用途**：`pms`；获取服务项目列表：获取当前商家的所有服务项目
- **返回类型**：`ResponseEntity<ApiResponse<List<PmsServiceItem>>>`

**主要调用链**

- `PmsServiceItemController.getServiceItems`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:80`）
  - `PmsServiceItemController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:57`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Merchant>().eq(Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsServiceItemServiceImpl.findByMerchantIdAndStatus`（`src/main/java/com/petshop/service/pms/impl/PmsServiceItemServiceImpl.java:18`）
  - `PmsServiceItemServiceImpl.findByMerchantId`（`src/main/java/com/petshop/service/pms/impl/PmsServiceItemServiceImpl.java:13`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceItemController.getServiceItems` → `PmsServiceItemController.getCurrentMerchant` [遗留核心业务]（PmsServiceItemController:83）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServiceItemServiceImpl.findByMerchantIdAndStatus`、`PmsServiceItemServiceImpl.findByMerchantId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:service-item:view"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`MerchantMapper.selectOne` 查 `merchant`：Wrapper/条件对象：new LambdaQueryWrapper<Merchant>().eq(Merchant::getPhone, phone)。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceItemController.getCurrentMerchant:59）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsServiceItemController.getCurrentMerchant:69）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PmsServiceItemController.getServiceItems:87` `status != null` → `serviceItems = pmsServiceItemService.findByMerchantIdAndStatus(merchant.getId(), status)`
  - [分支] `PmsServiceItemController.getServiceItems:89` `else（前面条件均不满足）` → `serviceItems = pmsServiceItemService.findByMerchantId(merchant.getId())`
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:59` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:63` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:69` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:65` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsServiceItemController.getCurrentMerchant:60` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceItemController.getCurrentMerchant:70` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
  - `PmsServiceItemController.getServiceItems:96` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取服务项目列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 93 行）：`return ResponseEntity.ok(ApiResponse.success(serviceItems));`
  - Controller 返回（第 96 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取服务项目列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Merchant merchant = getCurrentMerchant();

            List<PmsServiceItem> serviceItems;
            if (status != null) {
                serviceItems = pmsServiceItemService.findByMerchantIdAndStatus(merchant.getId(), status);
            } else {
                serviceItems = pmsServiceItemService.findByMerchantId(merchant.getId());
            }

            return ResponseEntity.ok(ApiResponse.success(serviceItems));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取服务项目列表失败：" + e.getMessage()));
        }
```

`PmsServiceItemServiceImpl.findByMerchantIdAndStatus`（`src/main/java/com/petshop/service/pms/impl/PmsServiceItemServiceImpl.java:18`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 25. `GET /api/merchant/pms/service-items/{id}` — 获取服务项目详情：根据服务项目 ID 获取详细信息

- **接口标识**：`GET /api/merchant/pms/service-items/{id}`（Controller：`PmsServiceItemController.getServiceItemDetail`，`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:102`；方法头行 `104`）
- **模块/用途**：`pms`；获取服务项目详情：根据服务项目 ID 获取详细信息
- **返回类型**：`ResponseEntity<ApiResponse<PmsServiceItem>>`

**主要调用链**

- `PmsServiceItemController.getServiceItemDetail`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:104`）
  - `PmsServiceItemController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:57`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Merchant>().eq(Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsServiceItemServiceImpl.findByIdWithMerchant`（`src/main/java/com/petshop/service/pms/impl/PmsServiceItemServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceItemController.getServiceItemDetail` → `PmsServiceItemController.getCurrentMerchant` [遗留核心业务]（PmsServiceItemController:106）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServiceItemServiceImpl.findByIdWithMerchant`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:service-item:view"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`MerchantMapper.selectOne` 查 `merchant`：Wrapper/条件对象：new LambdaQueryWrapper<Merchant>().eq(Merchant::getPhone, phone)。
  - 拒绝/异常业务规则：当 `serviceItem == null` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "服务项目不存在"))`（PmsServiceItemController.getServiceItemDetail:110）；当 `!serviceItem.getMerchantId().equals(merchant.getId())` 时 → `return ResponseEntity.status(HttpStatus.FORBIDDEN); .body(ApiResponse.error(403, "无权访问其他商家的服务项目"))`（PmsServiceItemController.getServiceItemDetail:115）；当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceItemController.getCurrentMerchant:59）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsServiceItemController.getCurrentMerchant:69）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceItemController.getServiceItemDetail:110` `serviceItem == null` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "服务项目不存在"))`
  - [拒绝/异常] `PmsServiceItemController.getServiceItemDetail:115` `!serviceItem.getMerchantId().equals(merchant.getId())` → `return ResponseEntity.status(HttpStatus.FORBIDDEN); .body(ApiResponse.error(403, "无权访问其他商家的服务项目"))`
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:59` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:63` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:69` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:65` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsServiceItemController.getCurrentMerchant:60` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceItemController.getCurrentMerchant:70` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
  - `PmsServiceItemController.getServiceItemDetail:111` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "服务项目不存在"));`
  - `PmsServiceItemController.getServiceItemDetail:116` 错误返回：`return ResponseEntity.status(HttpStatus.FORBIDDEN) .body(ApiResponse.error(403, "无权访问其他商家的服务项目"));`
  - `PmsServiceItemController.getServiceItemDetail:123` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取服务项目详情失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 111 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "服务项目不存在"));`
  - Controller 返回（第 116 行）：`return ResponseEntity.status(HttpStatus.FORBIDDEN) .body(ApiResponse.error(403, "无权访问其他商家的服务项目"));`
  - Controller 返回（第 120 行）：`return ResponseEntity.ok(ApiResponse.success(serviceItem));`
  - Controller 返回（第 123 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取服务项目详情失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Merchant merchant = getCurrentMerchant();

            PmsServiceItem serviceItem = pmsServiceItemService.findByIdWithMerchant(id);
            if (serviceItem == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "服务项目不存在"));
            }

            if (!serviceItem.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权访问其他商家的服务项目"));
            }

            return ResponseEntity.ok(ApiResponse.success(serviceItem));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取服务项目详情失败：" + e.getMessage()));
        }
```

`PmsServiceItemServiceImpl.findByIdWithMerchant`（`src/main/java/com/petshop/service/pms/impl/PmsServiceItemServiceImpl.java:28`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 26. `POST /api/merchant/pms/service-items` — 创建服务项目：创建新的服务项目

- **接口标识**：`POST /api/merchant/pms/service-items`（Controller：`PmsServiceItemController.createServiceItem`，`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:129`；方法头行 `132`）
- **模块/用途**：`pms`；创建服务项目：创建新的服务项目
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PmsServiceItemController.createServiceItem`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:132`）
  - `PmsServiceItemController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:57`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Merchant>().eq(Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsServiceItemServiceImpl.create`（`src/main/java/com/petshop/service/pms/impl/PmsServiceItemServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：
  - `PmsServiceItemController.createServiceItem`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:132`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceItemController.createServiceItem` → `PmsServiceItemController.getCurrentMerchant` [遗留核心业务]（PmsServiceItemController:135）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServiceItemServiceImpl.create`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:service-item:create"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceItemController.getCurrentMerchant:59）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsServiceItemController.getCurrentMerchant:69）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:59` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:63` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:69` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:65` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsServiceItemController.getCurrentMerchant:60` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceItemController.getCurrentMerchant:70` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
  - `PmsServiceItemController.createServiceItem:145` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("服务项目创建成功", response));`
  - `PmsServiceItemController.createServiceItem:149` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `PmsServiceItemController.createServiceItem:153` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "创建服务项目失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 145 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("服务项目创建成功", response));`
  - Controller 返回（第 149 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 153 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "创建服务项目失败：" + e.getMessage()));`
  - 组装/转换：`PmsServiceItemController.createServiceItem` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            Merchant merchant = getCurrentMerchant();

            PmsServiceItem serviceItem = pmsServiceItemService.create(request, merchant.getId());

            Map<String, Object> response = new HashMap<>();
            response.put("id", serviceItem.getId());
            response.put("name", serviceItem.getName());
            response.put("code", serviceItem.getCode());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("服务项目创建成功", response));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建服务项目失败：" + e.getMessage()));
        }
```

`PmsServiceItemServiceImpl.create`（`src/main/java/com/petshop/service/pms/impl/PmsServiceItemServiceImpl.java:33`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - PmsServiceItemController.createServiceItem:147 捕获 `BadRequestException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - PmsServiceItemController.createServiceItem:151 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 27. `PUT /api/merchant/pms/service-items/{id}` — 更新服务项目：修改服务项目的信息

- **接口标识**：`PUT /api/merchant/pms/service-items/{id}`（Controller：`PmsServiceItemController.updateServiceItem`，`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:159`；方法头行 `162`）
- **模块/用途**：`pms`；更新服务项目：修改服务项目的信息
- **返回类型**：`ResponseEntity<ApiResponse<PmsServiceItem>>`

**主要调用链**

- `PmsServiceItemController.updateServiceItem`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:162`）
  - `PmsServiceItemController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:57`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Merchant>().eq(Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsServiceItemServiceImpl.update`（`src/main/java/com/petshop/service/pms/impl/PmsServiceItemServiceImpl.java:38`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：
  - `PmsServiceItemController.updateServiceItem`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:162`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceItemController.updateServiceItem` → `PmsServiceItemController.getCurrentMerchant` [遗留核心业务]（PmsServiceItemController:166）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServiceItemServiceImpl.update`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:service-item:edit"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceItemController.getCurrentMerchant:59）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsServiceItemController.getCurrentMerchant:69）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:59` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:63` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:69` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:65` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsServiceItemController.getCurrentMerchant:60` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceItemController.getCurrentMerchant:70` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
  - `PmsServiceItemController.updateServiceItem:173` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `PmsServiceItemController.updateServiceItem:177` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "更新服务项目失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 170 行）：`return ResponseEntity.ok(ApiResponse.success("服务项目更新成功", serviceItem));`
  - Controller 返回（第 173 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 177 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "更新服务项目失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Merchant merchant = getCurrentMerchant();

            PmsServiceItem serviceItem = pmsServiceItemService.update(id, request, merchant.getId());
            return ResponseEntity.ok(ApiResponse.success("服务项目更新成功", serviceItem));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新服务项目失败：" + e.getMessage()));
        }
```

`PmsServiceItemServiceImpl.update`（`src/main/java/com/petshop/service/pms/impl/PmsServiceItemServiceImpl.java:38`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - PmsServiceItemController.updateServiceItem:171 捕获 `BadRequestException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - PmsServiceItemController.updateServiceItem:175 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 28. `DELETE /api/merchant/pms/service-items/{id}` — 删除服务项目：根据 ID 删除服务项目

- **接口标识**：`DELETE /api/merchant/pms/service-items/{id}`（Controller：`PmsServiceItemController.deleteServiceItem`，`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:183`；方法头行 `186`）
- **模块/用途**：`pms`；删除服务项目：根据 ID 删除服务项目
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `PmsServiceItemController.deleteServiceItem`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:186`）
  - `PmsServiceItemController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:57`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Merchant>().eq(Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsServiceItemServiceImpl.delete`（`src/main/java/com/petshop/service/pms/impl/PmsServiceItemServiceImpl.java:43`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：
  - `PmsServiceItemController.deleteServiceItem`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:186`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceItemController.deleteServiceItem` → `PmsServiceItemController.getCurrentMerchant` [遗留核心业务]（PmsServiceItemController:188）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServiceItemServiceImpl.delete`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:service-item:delete"}, roles = {"owner"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceItemController.getCurrentMerchant:59）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsServiceItemController.getCurrentMerchant:69）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:59` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:63` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:69` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:65` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsServiceItemController.getCurrentMerchant:60` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceItemController.getCurrentMerchant:70` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
  - `PmsServiceItemController.deleteServiceItem:195` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `PmsServiceItemController.deleteServiceItem:199` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "删除服务项目失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 192 行）：`return ResponseEntity.ok(ApiResponse.success("服务项目删除成功", null));`
  - Controller 返回（第 195 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 199 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "删除服务项目失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Merchant merchant = getCurrentMerchant();

            pmsServiceItemService.delete(id, merchant.getId());
            return ResponseEntity.ok(ApiResponse.success("服务项目删除成功", null));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除服务项目失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - PmsServiceItemController.deleteServiceItem:193 捕获 `BadRequestException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - PmsServiceItemController.deleteServiceItem:197 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 29. `PUT /api/merchant/pms/service-items/batch/status` — 批量更新服务项目状态：批量启用/禁用服务项目

- **接口标识**：`PUT /api/merchant/pms/service-items/batch/status`（Controller：`PmsServiceItemController.batchUpdateServiceItemsStatus`，`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:205`；方法头行 `208`）
- **模块/用途**：`pms`；批量更新服务项目状态：批量启用/禁用服务项目
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PmsServiceItemController.batchUpdateServiceItemsStatus`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:208`）
  - `PmsServiceItemController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:57`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Merchant>().eq(Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsServiceItemServiceImpl.batchUpdateStatus`（`src/main/java/com/petshop/service/pms/impl/PmsServiceItemServiceImpl.java:53`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：
  - `PmsServiceItemController.batchUpdateServiceItemsStatus`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:208`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceItemController.batchUpdateServiceItemsStatus` → `PmsServiceItemController.getCurrentMerchant` [遗留核心业务]（PmsServiceItemController:211）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServiceItemServiceImpl.batchUpdateStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:service-item:edit"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `ids == null || ids.isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "服务项目 ID 列表不能为空"))`（PmsServiceItemController.batchUpdateServiceItemsStatus:216）；当 `status == null || (status != 0 && status != 1)` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "状态值无效，只能是 0 或 1"))`（PmsServiceItemController.batchUpdateServiceItemsStatus:221）；当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceItemController.getCurrentMerchant:59）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsServiceItemController.getCurrentMerchant:69）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceItemController.batchUpdateServiceItemsStatus:216` `ids == null || ids.isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "服务项目 ID 列表不能为空"))`
  - [拒绝/异常] `PmsServiceItemController.batchUpdateServiceItemsStatus:221` `status == null || (status != 0 && status != 1)` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "状态值无效，只能是 0 或 1"))`
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:59` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:63` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:69` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:65` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsServiceItemController.getCurrentMerchant:60` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceItemController.getCurrentMerchant:70` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
  - `PmsServiceItemController.batchUpdateServiceItemsStatus:217` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "服务项目 ID 列表不能为空"));`
  - `PmsServiceItemController.batchUpdateServiceItemsStatus:222` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "状态值无效，只能是 0 或 1"));`
  - `PmsServiceItemController.batchUpdateServiceItemsStatus:234` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "批量更新服务项目状态失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 217 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "服务项目 ID 列表不能为空"));`
  - Controller 返回（第 222 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "状态值无效，只能是 0 或 1"));`
  - Controller 返回（第 231 行）：`return ResponseEntity.ok(ApiResponse.success("批量更新服务项目状态成功", result));`
  - Controller 返回（第 234 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "批量更新服务项目状态失败：" + e.getMessage()));`
  - 组装/转换：`PmsServiceItemController.batchUpdateServiceItemsStatus` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            Merchant merchant = getCurrentMerchant();
            @SuppressWarnings("unchecked")
            List<Integer> ids = (List<Integer>) request.get("ids");
            Integer status = (Integer) request.get("status");

            if (ids == null || ids.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "服务项目 ID 列表不能为空"));
            }

            if (status == null || (status != 0 && status != 1)) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "状态值无效，只能是 0 或 1"));
            }

            int updatedCount = pmsServiceItemService.batchUpdateStatus(ids, status, merchant.getId());
            Map<String, Object> result = new HashMap<>();
            result.put("updatedCount", updatedCount);
            result.put("requestedCount", ids.size());

            return ResponseEntity.ok(ApiResponse.success("批量更新服务项目状态成功", result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
    // …（已截断，共 26 行，其余见源码）
```

`PmsServiceItemServiceImpl.batchUpdateStatus`（`src/main/java/com/petshop/service/pms/impl/PmsServiceItemServiceImpl.java:53`；方法体共 1 行）：

```java
        return 0;
```

- **尚未确认的问题**：
  - PmsServiceItemController.batchUpdateServiceItemsStatus:232 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 30. `DELETE /api/merchant/pms/service-items/batch` — 批量删除服务项目：批量删除服务项目

- **接口标识**：`DELETE /api/merchant/pms/service-items/batch`（Controller：`PmsServiceItemController.batchDeleteServiceItems`，`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:240`；方法头行 `243`）
- **模块/用途**：`pms`；批量删除服务项目：批量删除服务项目
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PmsServiceItemController.batchDeleteServiceItems`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:243`）
  - `PmsServiceItemController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:57`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Merchant>().eq(Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsServiceItemServiceImpl.batchDelete`（`src/main/java/com/petshop/service/pms/impl/PmsServiceItemServiceImpl.java:48`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：
  - `PmsServiceItemController.batchDeleteServiceItems`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:243`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceItemController.batchDeleteServiceItems` → `PmsServiceItemController.getCurrentMerchant` [遗留核心业务]（PmsServiceItemController:246）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServiceItemServiceImpl.batchDelete`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:service-item:delete"}, roles = {"owner"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `ids == null || ids.isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "服务项目 ID 列表不能为空"))`（PmsServiceItemController.batchDeleteServiceItems:250）；当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceItemController.getCurrentMerchant:59）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsServiceItemController.getCurrentMerchant:69）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceItemController.batchDeleteServiceItems:250` `ids == null || ids.isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "服务项目 ID 列表不能为空"))`
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:59` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:63` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:69` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:65` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsServiceItemController.getCurrentMerchant:60` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceItemController.getCurrentMerchant:70` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
  - `PmsServiceItemController.batchDeleteServiceItems:251` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "服务项目 ID 列表不能为空"));`
  - `PmsServiceItemController.batchDeleteServiceItems:263` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `PmsServiceItemController.batchDeleteServiceItems:267` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "批量删除服务项目失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 251 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "服务项目 ID 列表不能为空"));`
  - Controller 返回（第 260 行）：`return ResponseEntity.ok(ApiResponse.success("批量删除服务项目成功", result));`
  - Controller 返回（第 263 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 267 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "批量删除服务项目失败：" + e.getMessage()));`
  - 组装/转换：`PmsServiceItemController.batchDeleteServiceItems` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            Merchant merchant = getCurrentMerchant();
            @SuppressWarnings("unchecked")
            List<Integer> ids = (List<Integer>) request.get("ids");

            if (ids == null || ids.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "服务项目 ID 列表不能为空"));
            }

            pmsServiceItemService.batchDelete(ids, merchant.getId());
            Map<String, Object> result = new HashMap<>();
            result.put("deletedCount", ids.size());
            result.put("ids", ids);

            return ResponseEntity.ok(ApiResponse.success("批量删除服务项目成功", result));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "批量删除服务项目失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - PmsServiceItemController.batchDeleteServiceItems:261 捕获 `BadRequestException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - PmsServiceItemController.batchDeleteServiceItems:265 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 31. `GET /api/merchant/pms/service-processes` — 获取服务流程列表：获取当前商家的所有服务流程

- **接口标识**：`GET /api/merchant/pms/service-processes`（Controller：`PmsServiceItemController.getServiceProcesses`，`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:275`；方法头行 `277`）
- **模块/用途**：`pms`；获取服务流程列表：获取当前商家的所有服务流程
- **返回类型**：`ResponseEntity<ApiResponse<List<PmsServiceProcess>>>`

**主要调用链**

- `PmsServiceItemController.getServiceProcesses`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:277`）
  - `PmsServiceItemController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:57`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Merchant>().eq(Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsServiceProcessServiceImpl.listByServiceItemId`（`src/main/java/com/petshop/service/pms/impl/PmsServiceProcessServiceImpl.java:71`）
  - `PmsServiceProcessServiceImpl.listByMerchantId`（`src/main/java/com/petshop/service/pms/impl/PmsServiceProcessServiceImpl.java:76`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceItemController.getServiceProcesses` → `PmsServiceItemController.getCurrentMerchant` [遗留核心业务]（PmsServiceItemController:280）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServiceProcessServiceImpl.listByServiceItemId`、`PmsServiceProcessServiceImpl.listByMerchantId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:service-process:view"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`MerchantMapper.selectOne` 查 `merchant`：Wrapper/条件对象：new LambdaQueryWrapper<Merchant>().eq(Merchant::getPhone, phone)。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceItemController.getCurrentMerchant:59）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsServiceItemController.getCurrentMerchant:69）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PmsServiceItemController.getServiceProcesses:284` `serviceItemId != null` → `processes = pmsServiceProcessService.listByServiceItemId(serviceItemId)`
  - [分支] `PmsServiceItemController.getServiceProcesses:286` `else（前面条件均不满足）` → `processes = pmsServiceProcessService.listByMerchantId(merchant.getId())`
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:59` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:63` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:69` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:65` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsServiceItemController.getCurrentMerchant:60` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceItemController.getCurrentMerchant:70` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
  - `PmsServiceItemController.getServiceProcesses:293` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取服务流程列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 290 行）：`return ResponseEntity.ok(ApiResponse.success(processes));`
  - Controller 返回（第 293 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取服务流程列表失败：" + e.getMessage()));`
  - 组装/转换：`PmsServiceItemController.getServiceProcesses` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            Merchant merchant = getCurrentMerchant();

            List<PmsServiceProcess> processes = new ArrayList<>();
            if (serviceItemId != null) {
                processes = pmsServiceProcessService.listByServiceItemId(serviceItemId);
            } else {
                processes = pmsServiceProcessService.listByMerchantId(merchant.getId());
            }

            return ResponseEntity.ok(ApiResponse.success(processes));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取服务流程列表失败：" + e.getMessage()));
        }
```

`PmsServiceProcessServiceImpl.listByServiceItemId`（`src/main/java/com/petshop/service/pms/impl/PmsServiceProcessServiceImpl.java:71`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 32. `POST /api/merchant/pms/service-items/{id}/processes` — 添加服务流程：为服务项目添加服务流程

- **接口标识**：`POST /api/merchant/pms/service-items/{id}/processes`（Controller：`PmsServiceItemController.addServiceProcess`，`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:299`；方法头行 `302`）
- **模块/用途**：`pms`；添加服务流程：为服务项目添加服务流程
- **返回类型**：`ResponseEntity<ApiResponse<PmsServiceProcess>>`

**主要调用链**

- `PmsServiceItemController.addServiceProcess`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:302`）
  - `PmsServiceItemController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:57`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Merchant>().eq(Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsServiceItemServiceImpl.findByIdWithMerchant`（`src/main/java/com/petshop/service/pms/impl/PmsServiceItemServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：
  - `PmsServiceItemController.addServiceProcess`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:302`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceItemController.addServiceProcess` → `PmsServiceItemController.getCurrentMerchant` [遗留核心业务]（PmsServiceItemController:306）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServiceItemServiceImpl.findByIdWithMerchant`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:service-process:create"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `serviceItem == null` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "服务项目不存在"))`（PmsServiceItemController.addServiceProcess:310）；当 `!serviceItem.getMerchantId().equals(merchant.getId())` 时 → `return ResponseEntity.status(HttpStatus.FORBIDDEN); .body(ApiResponse.error(403, "无权操作此服务项目"))`（PmsServiceItemController.addServiceProcess:315）；当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceItemController.getCurrentMerchant:59）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsServiceItemController.getCurrentMerchant:69）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceItemController.addServiceProcess:310` `serviceItem == null` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "服务项目不存在"))`
  - [拒绝/异常] `PmsServiceItemController.addServiceProcess:315` `!serviceItem.getMerchantId().equals(merchant.getId())` → `return ResponseEntity.status(HttpStatus.FORBIDDEN); .body(ApiResponse.error(403, "无权操作此服务项目"))`
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:59` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:63` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:69` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:65` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsServiceItemController.getCurrentMerchant:60` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceItemController.getCurrentMerchant:70` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
  - `PmsServiceItemController.addServiceProcess:311` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "服务项目不存在"));`
  - `PmsServiceItemController.addServiceProcess:316` 错误返回：`return ResponseEntity.status(HttpStatus.FORBIDDEN) .body(ApiResponse.error(403, "无权操作此服务项目"));`
  - `PmsServiceItemController.addServiceProcess:323` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("服务流程添加成功", process));`
  - `PmsServiceItemController.addServiceProcess:327` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `PmsServiceItemController.addServiceProcess:331` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "添加服务流程失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 311 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "服务项目不存在"));`
  - Controller 返回（第 316 行）：`return ResponseEntity.status(HttpStatus.FORBIDDEN) .body(ApiResponse.error(403, "无权操作此服务项目"));`
  - Controller 返回（第 323 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("服务流程添加成功", process));`
  - Controller 返回（第 327 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 331 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "添加服务流程失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Merchant merchant = getCurrentMerchant();

            PmsServiceItem serviceItem = pmsServiceItemService.findByIdWithMerchant(id);
            if (serviceItem == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "服务项目不存在"));
            }

            if (!serviceItem.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此服务项目"));
            }

            PmsServiceProcess process = new PmsServiceProcess();
            process.setServiceItemId(id);
            process.setMerchantId(merchant.getId());
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("服务流程添加成功", process));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
    // …（已截断，共 26 行，其余见源码）
```

`PmsServiceItemServiceImpl.findByIdWithMerchant`（`src/main/java/com/petshop/service/pms/impl/PmsServiceItemServiceImpl.java:28`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - PmsServiceItemController.addServiceProcess:325 捕获 `BadRequestException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - PmsServiceItemController.addServiceProcess:329 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 33. `PUT /api/merchant/pms/service-items/{id}/standards` — 更新服务标准：更新服务项目的服务标准

- **接口标识**：`PUT /api/merchant/pms/service-items/{id}/standards`（Controller：`PmsServiceItemController.updateServiceStandard`，`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:337`；方法头行 `340`）
- **模块/用途**：`pms`；更新服务标准：更新服务项目的服务标准
- **返回类型**：`ResponseEntity<ApiResponse<PmsServiceStandard>>`

**主要调用链**

- `PmsServiceItemController.updateServiceStandard`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:340`）
  - `PmsServiceItemController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:57`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Merchant>().eq(Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsServiceItemServiceImpl.findByIdWithMerchant`（`src/main/java/com/petshop/service/pms/impl/PmsServiceItemServiceImpl.java:28`）
  - `PmsServiceStandardServiceImpl.listByServiceItemId`（`src/main/java/com/petshop/service/pms/impl/PmsServiceStandardServiceImpl.java:56`）
  - `PmsServiceStandardServiceImpl.update`（`src/main/java/com/petshop/service/pms/impl/PmsServiceStandardServiceImpl.java:36`）
  - `PmsServiceStandardServiceImpl.create`（`src/main/java/com/petshop/service/pms/impl/PmsServiceStandardServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：
  - `PmsServiceItemController.updateServiceStandard`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:340`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceItemController.updateServiceStandard` → `PmsServiceItemController.getCurrentMerchant` [遗留核心业务]（PmsServiceItemController:344）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServiceItemServiceImpl.findByIdWithMerchant`、`PmsServiceStandardServiceImpl.listByServiceItemId`、`PmsServiceStandardServiceImpl.update`、`PmsServiceStandardServiceImpl.create`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:service-standard:edit"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `serviceItem == null` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "服务项目不存在"))`（PmsServiceItemController.updateServiceStandard:348）；当 `!serviceItem.getMerchantId().equals(merchant.getId())` 时 → `return ResponseEntity.status(HttpStatus.FORBIDDEN); .body(ApiResponse.error(403, "无权操作此服务项目"))`（PmsServiceItemController.updateServiceStandard:353）；当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceItemController.getCurrentMerchant:59）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsServiceItemController.getCurrentMerchant:69）。
  - 处理分支规则：当 `standards != null && !standards.isEmpty()` 时 → `standard = pmsServiceStandardService.update(standards.get(0).getId(), standardRequest)`（PmsServiceItemController.updateServiceStandard:360）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceItemController.updateServiceStandard:348` `serviceItem == null` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "服务项目不存在"))`
  - [拒绝/异常] `PmsServiceItemController.updateServiceStandard:353` `!serviceItem.getMerchantId().equals(merchant.getId())` → `return ResponseEntity.status(HttpStatus.FORBIDDEN); .body(ApiResponse.error(403, "无权操作此服务项目"))`
  - [分支] `PmsServiceItemController.updateServiceStandard:360` `standards != null && !standards.isEmpty()` → `standard = pmsServiceStandardService.update(standards.get(0).getId(), standardRequest)`
  - [分支] `PmsServiceItemController.updateServiceStandard:363` `else（前面条件均不满足）` → `ServiceStandardRequest standardRequest = new ServiceStandardRequest(); standard = pmsServiceStandardService.create(standardRequest, merchant.getId())`
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:59` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:63` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:69` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:65` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsServiceItemController.getCurrentMerchant:60` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceItemController.getCurrentMerchant:70` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
  - `PmsServiceItemController.updateServiceStandard:349` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "服务项目不存在"));`
  - `PmsServiceItemController.updateServiceStandard:354` 错误返回：`return ResponseEntity.status(HttpStatus.FORBIDDEN) .body(ApiResponse.error(403, "无权操作此服务项目"));`
  - `PmsServiceItemController.updateServiceStandard:371` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `PmsServiceItemController.updateServiceStandard:375` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "更新服务标准失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 349 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "服务项目不存在"));`
  - Controller 返回（第 354 行）：`return ResponseEntity.status(HttpStatus.FORBIDDEN) .body(ApiResponse.error(403, "无权操作此服务项目"));`
  - Controller 返回（第 368 行）：`return ResponseEntity.ok(ApiResponse.success("服务标准更新成功", standard));`
  - Controller 返回（第 371 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 375 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "更新服务标准失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Merchant merchant = getCurrentMerchant();

            PmsServiceItem serviceItem = pmsServiceItemService.findByIdWithMerchant(id);
            if (serviceItem == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "服务项目不存在"));
            }

            if (!serviceItem.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此服务项目"));
            }

            List<PmsServiceStandard> standards = pmsServiceStandardService.listByServiceItemId(id);
            PmsServiceStandard standard;
            if (standards != null && !standards.isEmpty()) {
                ServiceStandardRequest standardRequest = new ServiceStandardRequest();
                standard = pmsServiceStandardService.update(standards.get(0).getId(), standardRequest);
            } else {
                ServiceStandardRequest standardRequest = new ServiceStandardRequest();
                standard = pmsServiceStandardService.create(standardRequest, merchant.getId());
            }

    // …（已截断，共 32 行，其余见源码）
```

`PmsServiceItemServiceImpl.findByIdWithMerchant`（`src/main/java/com/petshop/service/pms/impl/PmsServiceItemServiceImpl.java:28`；方法体共 1 行）：

```java
        return null;
```

> 另有 3 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - PmsServiceItemController.updateServiceStandard:369 捕获 `BadRequestException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - PmsServiceItemController.updateServiceStandard:373 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 34. `GET /api/merchant/pms/service-packages` — 获取服务套餐列表：获取当前商家的所有服务套餐

- **接口标识**：`GET /api/merchant/pms/service-packages`（Controller：`PmsServiceItemController.getServicePackages`，`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:383`；方法头行 `385`）
- **模块/用途**：`pms`；获取服务套餐列表：获取当前商家的所有服务套餐
- **返回类型**：`ResponseEntity<ApiResponse<List<PmsServicePackage>>>`

**主要调用链**

- `PmsServiceItemController.getServicePackages`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:385`）
  - `PmsServiceItemController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:57`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Merchant>().eq(Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsServicePackageServiceImpl.findByMerchantId`（`src/main/java/com/petshop/service/pms/impl/PmsServicePackageServiceImpl.java:13`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceItemController.getServicePackages` → `PmsServiceItemController.getCurrentMerchant` [遗留核心业务]（PmsServiceItemController:387）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServicePackageServiceImpl.findByMerchantId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:service-package:view"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`MerchantMapper.selectOne` 查 `merchant`：Wrapper/条件对象：new LambdaQueryWrapper<Merchant>().eq(Merchant::getPhone, phone)。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceItemController.getCurrentMerchant:59）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsServiceItemController.getCurrentMerchant:69）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:59` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:63` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:69` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:65` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsServiceItemController.getCurrentMerchant:60` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceItemController.getCurrentMerchant:70` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
  - `PmsServiceItemController.getServicePackages:394` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取服务套餐列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 391 行）：`return ResponseEntity.ok(ApiResponse.success(packages));`
  - Controller 返回（第 394 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取服务套餐列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Merchant merchant = getCurrentMerchant();

            List<PmsServicePackage> packages = pmsServicePackageService.findByMerchantId(merchant.getId());
            return ResponseEntity.ok(ApiResponse.success(packages));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取服务套餐列表失败：" + e.getMessage()));
        }
```

`PmsServicePackageServiceImpl.findByMerchantId`（`src/main/java/com/petshop/service/pms/impl/PmsServicePackageServiceImpl.java:13`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 35. `POST /api/merchant/pms/service-packages` — 创建服务套餐：创建新的服务套餐

- **接口标识**：`POST /api/merchant/pms/service-packages`（Controller：`PmsServiceItemController.createServicePackage`，`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:400`；方法头行 `403`）
- **模块/用途**：`pms`；创建服务套餐：创建新的服务套餐
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PmsServiceItemController.createServicePackage`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:403`）
  - `PmsServiceItemController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:57`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Merchant>().eq(Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsServicePackageServiceImpl.create`（`src/main/java/com/petshop/service/pms/impl/PmsServicePackageServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：
  - `PmsServiceItemController.createServicePackage`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:403`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceItemController.createServicePackage` → `PmsServiceItemController.getCurrentMerchant` [遗留核心业务]（PmsServiceItemController:406）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServicePackageServiceImpl.create`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:service-package:create"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceItemController.getCurrentMerchant:59）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsServiceItemController.getCurrentMerchant:69）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:59` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:63` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:69` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:65` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsServiceItemController.getCurrentMerchant:60` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceItemController.getCurrentMerchant:70` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
  - `PmsServiceItemController.createServicePackage:416` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("服务套餐创建成功", response));`
  - `PmsServiceItemController.createServicePackage:420` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `PmsServiceItemController.createServicePackage:424` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "创建服务套餐失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 416 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("服务套餐创建成功", response));`
  - Controller 返回（第 420 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 424 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "创建服务套餐失败：" + e.getMessage()));`
  - 组装/转换：`PmsServiceItemController.createServicePackage` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            Merchant merchant = getCurrentMerchant();

            PmsServicePackage pkg = pmsServicePackageService.create(request, merchant.getId());

            Map<String, Object> response = new HashMap<>();
            response.put("id", pkg.getId());
            response.put("name", pkg.getName());
            response.put("packagePrice", pkg.getPackagePrice());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("服务套餐创建成功", response));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建服务套餐失败：" + e.getMessage()));
        }
```

`PmsServicePackageServiceImpl.create`（`src/main/java/com/petshop/service/pms/impl/PmsServicePackageServiceImpl.java:28`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - PmsServiceItemController.createServicePackage:418 捕获 `BadRequestException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - PmsServiceItemController.createServicePackage:422 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 36. `PUT /api/merchant/pms/service-packages/{id}` — 更新服务套餐：修改服务套餐的信息

- **接口标识**：`PUT /api/merchant/pms/service-packages/{id}`（Controller：`PmsServiceItemController.updateServicePackage`，`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:430`；方法头行 `433`）
- **模块/用途**：`pms`；更新服务套餐：修改服务套餐的信息
- **返回类型**：`ResponseEntity<ApiResponse<PmsServicePackage>>`

**主要调用链**

- `PmsServiceItemController.updateServicePackage`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:433`）
  - `PmsServiceItemController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:57`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Merchant>().eq(Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsServicePackageServiceImpl.update`（`src/main/java/com/petshop/service/pms/impl/PmsServicePackageServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：
  - `PmsServiceItemController.updateServicePackage`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:433`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceItemController.updateServicePackage` → `PmsServiceItemController.getCurrentMerchant` [遗留核心业务]（PmsServiceItemController:437）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServicePackageServiceImpl.update`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:service-package:edit"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceItemController.getCurrentMerchant:59）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsServiceItemController.getCurrentMerchant:69）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:59` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:63` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:69` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:65` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsServiceItemController.getCurrentMerchant:60` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceItemController.getCurrentMerchant:70` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
  - `PmsServiceItemController.updateServicePackage:444` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `PmsServiceItemController.updateServicePackage:448` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "更新服务套餐失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 441 行）：`return ResponseEntity.ok(ApiResponse.success("服务套餐更新成功", pkg));`
  - Controller 返回（第 444 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 448 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "更新服务套餐失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Merchant merchant = getCurrentMerchant();

            PmsServicePackage pkg = pmsServicePackageService.update(id, request, merchant.getId());
            return ResponseEntity.ok(ApiResponse.success("服务套餐更新成功", pkg));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新服务套餐失败：" + e.getMessage()));
        }
```

`PmsServicePackageServiceImpl.update`（`src/main/java/com/petshop/service/pms/impl/PmsServicePackageServiceImpl.java:33`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - PmsServiceItemController.updateServicePackage:442 捕获 `BadRequestException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - PmsServiceItemController.updateServicePackage:446 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 37. `DELETE /api/merchant/pms/service-packages/{id}` — 删除服务套餐：根据 ID 删除服务套餐

- **接口标识**：`DELETE /api/merchant/pms/service-packages/{id}`（Controller：`PmsServiceItemController.deleteServicePackage`，`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:454`；方法头行 `457`）
- **模块/用途**：`pms`；删除服务套餐：根据 ID 删除服务套餐
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `PmsServiceItemController.deleteServicePackage`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:457`）
  - `PmsServiceItemController.getCurrentMerchant`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:57`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Merchant>().eq(Merchant::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PmsServicePackageServiceImpl.delete`（`src/main/java/com/petshop/service/pms/impl/PmsServicePackageServiceImpl.java:38`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !aut…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：
  - `PmsServiceItemController.deleteServicePackage`（`src/main/java/com/petshop/controller/api/PmsServiceItemController.java:457`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceItemController.deleteServicePackage` → `PmsServiceItemController.getCurrentMerchant` [遗留核心业务]（PmsServiceItemController:459）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServicePackageServiceImpl.delete`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:service-package:delete"}, roles = {"owner"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceItemController.getCurrentMerchant:59）；当 `merchant == null` 时 → `throw new UnauthorizedException("商家不存在")`（PmsServiceItemController.getCurrentMerchant:69）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:59` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:63` `authentication.getPrincipal() instanceof UserDetails` → `phone = ((UserDetails) authentication.getPrincipal()).getUsername()`
  - [拒绝/异常] `PmsServiceItemController.getCurrentMerchant:69` `merchant == null` → `throw new UnauthorizedException("商家不存在")`
  - [分支] `PmsServiceItemController.getCurrentMerchant:65` `else（前面条件均不满足）` → `phone = authentication.getPrincipal().toString()`
- **异常触发条件**：
  - `PmsServiceItemController.getCurrentMerchant:60` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceItemController.getCurrentMerchant:70` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("商家不存在")`
  - `PmsServiceItemController.deleteServicePackage:466` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `PmsServiceItemController.deleteServicePackage:470` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "删除服务套餐失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceItemController.getCurrentMerchant:58 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 463 行）：`return ResponseEntity.ok(ApiResponse.success("服务套餐删除成功", null));`
  - Controller 返回（第 466 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 470 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "删除服务套餐失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Merchant merchant = getCurrentMerchant();

            pmsServicePackageService.delete(id, merchant.getId());
            return ResponseEntity.ok(ApiResponse.success("服务套餐删除成功", null));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除服务套餐失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - PmsServiceItemController.deleteServicePackage:464 捕获 `BadRequestException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - PmsServiceItemController.deleteServicePackage:468 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 38. `GET /api/merchant/pms/service-records` — 获取服务记录列表 GET /api/merchant/pms/service-records

- **接口标识**：`GET /api/merchant/pms/service-records`（Controller：`PmsServiceProcessController.getServiceRecords`，`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:73`；方法头行 `75`）
- **模块/用途**：`pms`；获取服务记录列表 GET /api/merchant/pms/service-records
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PmsServiceProcessController.getServiceRecords`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:75`）
  - `PmsServiceProcessController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:52`）
  - `PmsServiceRecordServiceImpl.list`（`src/main/java/com/petshop/service/pms/impl/PmsServiceRecordServiceImpl.java:32`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null ||…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceProcessController.getServiceRecords` → `PmsServiceProcessController.getCurrentMerchantId` [遗留核心业务]（PmsServiceProcessController:83）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServiceRecordServiceImpl.list`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:record:list"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceProcessController.getCurrentMerchantId:54）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceProcessController.getCurrentMerchantId:54` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceProcessController.getCurrentMerchantId:59` `principal instanceof MerchantUserDetails` → `return userDetails.getMerchantId()`
- **异常触发条件**：
  - `PmsServiceProcessController.getCurrentMerchantId:55` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceProcessController.getCurrentMerchantId:64` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("用户类型不正确")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 95 行）：`return ResponseEntity.ok(ApiResponse.success(response));`
  - 组装/转换：`PmsServiceProcessController.getServiceRecords` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<ServiceRecordDTO> result = serviceRecordService.list(merchantId, status, keyword, pageable);

        Map<String, Object> response = new HashMap<>();
        response.put("list", result.getContent());
        response.put("total", result.getTotalElements());
        response.put("page", result.getNumber());
        response.put("pageSize", result.getSize());

        return ResponseEntity.ok(ApiResponse.success(response));
```

`PmsServiceRecordServiceImpl.list`（`src/main/java/com/petshop/service/pms/impl/PmsServiceRecordServiceImpl.java:32`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsServiceRecordServiceImpl.list），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 39. `POST /api/merchant/pms/service-records` — 创建服务记录 POST /api/merchant/pms/service-records

- **接口标识**：`POST /api/merchant/pms/service-records`（Controller：`PmsServiceProcessController.createServiceRecord`，`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:102`；方法头行 `104`）
- **模块/用途**：`pms`；创建服务记录 POST /api/merchant/pms/service-records
- **返回类型**：`ResponseEntity<ApiResponse<ServiceRecordDTO>>`

**主要调用链**

- `PmsServiceProcessController.createServiceRecord`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:104`）
  - `PmsServiceProcessController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:52`）
  - `PmsServiceRecordServiceImpl.create`（`src/main/java/com/petshop/service/pms/impl/PmsServiceRecordServiceImpl.java:17`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null ||…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceProcessController.createServiceRecord` → `PmsServiceProcessController.getCurrentMerchantId` [遗留核心业务]（PmsServiceProcessController:107）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServiceRecordServiceImpl.create`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:record:create"}, roles = {"owner", "manager", "staff"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceProcessController.getCurrentMerchantId:54）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceProcessController.getCurrentMerchantId:54` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceProcessController.getCurrentMerchantId:59` `principal instanceof MerchantUserDetails` → `return userDetails.getMerchantId()`
- **异常触发条件**：
  - `PmsServiceProcessController.getCurrentMerchantId:55` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceProcessController.getCurrentMerchantId:64` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("用户类型不正确")`
  - `PmsServiceProcessController.createServiceRecord:109` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("服务记录创建成功", record));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 109 行）：`return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("服务记录创建成功", record));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();
        ServiceRecordDTO record = serviceRecordService.create(request, merchantId);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("服务记录创建成功", record));
```

`PmsServiceRecordServiceImpl.create`（`src/main/java/com/petshop/service/pms/impl/PmsServiceRecordServiceImpl.java:17`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsServiceRecordServiceImpl.create），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 40. `GET /api/merchant/pms/service-records/{id}` — 获取服务记录详情 GET /api/merchant/pms/service-records/{id}

- **接口标识**：`GET /api/merchant/pms/service-records/{id}`（Controller：`PmsServiceProcessController.getServiceRecordDetail`，`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:116`；方法头行 `118`）
- **模块/用途**：`pms`；获取服务记录详情 GET /api/merchant/pms/service-records/{id}
- **返回类型**：`ResponseEntity<ApiResponse<ServiceRecordDTO>>`

**主要调用链**

- `PmsServiceProcessController.getServiceRecordDetail`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:118`）
  - `PmsServiceProcessController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:52`）
  - `PmsServiceRecordServiceImpl.getById`（`src/main/java/com/petshop/service/pms/impl/PmsServiceRecordServiceImpl.java:27`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null ||…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceProcessController.getServiceRecordDetail` → `PmsServiceProcessController.getCurrentMerchantId` [遗留核心业务]（PmsServiceProcessController:119）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServiceRecordServiceImpl.getById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:record:view"}, roles = {"owner", "manager", "staff"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceProcessController.getCurrentMerchantId:54）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceProcessController.getCurrentMerchantId:54` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceProcessController.getCurrentMerchantId:59` `principal instanceof MerchantUserDetails` → `return userDetails.getMerchantId()`
- **异常触发条件**：
  - `PmsServiceProcessController.getCurrentMerchantId:55` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceProcessController.getCurrentMerchantId:64` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("用户类型不正确")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 121 行）：`return ResponseEntity.ok(ApiResponse.success(record));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();
        ServiceRecordDTO record = serviceRecordService.getById(id, merchantId);
        return ResponseEntity.ok(ApiResponse.success(record));
```

`PmsServiceRecordServiceImpl.getById`（`src/main/java/com/petshop/service/pms/impl/PmsServiceRecordServiceImpl.java:27`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsServiceRecordServiceImpl.getById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 41. `PUT /api/merchant/pms/service-records/{id}` — 更新服务记录 PUT /api/merchant/pms/service-records/{id}

- **接口标识**：`PUT /api/merchant/pms/service-records/{id}`（Controller：`PmsServiceProcessController.updateServiceRecord`，`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:128`；方法头行 `130`）
- **模块/用途**：`pms`；更新服务记录 PUT /api/merchant/pms/service-records/{id}
- **返回类型**：`ResponseEntity<ApiResponse<ServiceRecordDTO>>`

**主要调用链**

- `PmsServiceProcessController.updateServiceRecord`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:130`）
  - `PmsServiceProcessController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:52`）
  - `PmsServiceRecordServiceImpl.update`（`src/main/java/com/petshop/service/pms/impl/PmsServiceRecordServiceImpl.java:22`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null ||…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceProcessController.updateServiceRecord` → `PmsServiceProcessController.getCurrentMerchantId` [遗留核心业务]（PmsServiceProcessController:134）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServiceRecordServiceImpl.update`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:record:update"}, roles = {"owner", "manager", "staff"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceProcessController.getCurrentMerchantId:54）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceProcessController.getCurrentMerchantId:54` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceProcessController.getCurrentMerchantId:59` `principal instanceof MerchantUserDetails` → `return userDetails.getMerchantId()`
- **异常触发条件**：
  - `PmsServiceProcessController.getCurrentMerchantId:55` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceProcessController.getCurrentMerchantId:64` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("用户类型不正确")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 136 行）：`return ResponseEntity.ok(ApiResponse.success("服务记录更新成功", record));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();
        ServiceRecordDTO record = serviceRecordService.update(id, request, merchantId);
        return ResponseEntity.ok(ApiResponse.success("服务记录更新成功", record));
```

`PmsServiceRecordServiceImpl.update`（`src/main/java/com/petshop/service/pms/impl/PmsServiceRecordServiceImpl.java:22`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsServiceRecordServiceImpl.update），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 42. `POST /api/merchant/pms/service-records/{id}/feedback` — 添加服务反馈 POST /api/merchant/pms/service-records/{id}/feedback

- **接口标识**：`POST /api/merchant/pms/service-records/{id}/feedback`（Controller：`PmsServiceProcessController.addServiceFeedback`，`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:143`；方法头行 `145`）
- **模块/用途**：`pms`；添加服务反馈 POST /api/merchant/pms/service-records/{id}/feedback
- **返回类型**：`ResponseEntity<ApiResponse<PmsServiceFeedback>>`

**主要调用链**

- `PmsServiceProcessController.addServiceFeedback`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:145`）
  - `PmsServiceProcessController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:52`）
  - `MerchantUserDetails.getId`（`src/main/java/com/petshop/security/model/MerchantUserDetails.java:97`）
  - `PmsServiceFeedbackServiceImpl.create`（`src/main/java/com/petshop/service/pms/impl/PmsServiceFeedbackServiceImpl.java:16`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsServiceProcessController.addServiceFeedback:150 SecurityContextHolder.getContext().getAuthentication(); MerchantUserDetails userDetail…；安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null ||…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceProcessController.addServiceFeedback` → `PmsServiceProcessController.getCurrentMerchantId` [遗留核心业务]（PmsServiceProcessController:149）；`PmsServiceProcessController.addServiceFeedback` → `MerchantUserDetails.getId` [认证鉴权]（PmsServiceProcessController:152）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServiceFeedbackServiceImpl.create`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:feedback:create"}, roles = {"owner", "manager", "staff"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceProcessController.getCurrentMerchantId:54）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceProcessController.getCurrentMerchantId:54` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceProcessController.getCurrentMerchantId:59` `principal instanceof MerchantUserDetails` → `return userDetails.getMerchantId()`
- **异常触发条件**：
  - `PmsServiceProcessController.getCurrentMerchantId:55` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceProcessController.getCurrentMerchantId:64` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("用户类型不正确")`
  - `PmsServiceProcessController.addServiceFeedback:155` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("反馈添加成功", feedback));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceProcessController.addServiceFeedback:150 SecurityContextHolder.getContext().getAuthentication(); MerchantUserDetails userDetails = (MerchantUserDe
  - 安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 155 行）：`return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("反馈添加成功", feedback));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        MerchantUserDetails userDetails = (MerchantUserDetails) authentication.getPrincipal();
        Integer userId = userDetails.getId();

        PmsServiceFeedback feedback = feedbackService.create(id, request, merchantId, userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("反馈添加成功", feedback));
```

`MerchantUserDetails.getId`（`src/main/java/com/petshop/security/model/MerchantUserDetails.java:97`；方法体共 1 行）：

```java
        return userId;
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsServiceFeedbackServiceImpl.create），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 43. `GET /api/merchant/pms/service-records/{id}/quality` — 获取质量检查结果 GET /api/merchant/pms/service-records/{id}/quality

- **接口标识**：`GET /api/merchant/pms/service-records/{id}/quality`（Controller：`PmsServiceProcessController.getQualityChecks`，`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:162`；方法头行 `164`）
- **模块/用途**：`pms`；获取质量检查结果 GET /api/merchant/pms/service-records/{id}/quality
- **返回类型**：`ResponseEntity<ApiResponse<List<PmsServiceQualityCheck>>>`

**主要调用链**

- `PmsServiceProcessController.getQualityChecks`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:164`）
  - `PmsServiceProcessController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:52`）
  - `PmsServiceQualityServiceImpl.listByRecordId`（`src/main/java/com/petshop/service/pms/impl/PmsServiceQualityServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null ||…
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceProcessController.getQualityChecks` → `PmsServiceProcessController.getCurrentMerchantId` [遗留核心业务]（PmsServiceProcessController:165）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@RequirePermission(value = {"pms:quality:view"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceProcessController.getCurrentMerchantId:54）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceProcessController.getCurrentMerchantId:54` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceProcessController.getCurrentMerchantId:59` `principal instanceof MerchantUserDetails` → `return userDetails.getMerchantId()`
- **异常触发条件**：
  - `PmsServiceProcessController.getCurrentMerchantId:55` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceProcessController.getCurrentMerchantId:64` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("用户类型不正确")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 167 行）：`return ResponseEntity.ok(ApiResponse.success(checks));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();
        List<PmsServiceQualityCheck> checks = qualityService.listByRecordId(id, merchantId);
        return ResponseEntity.ok(ApiResponse.success(checks));
```

`PmsServiceQualityServiceImpl.listByRecordId`（`src/main/java/com/petshop/service/pms/impl/PmsServiceQualityServiceImpl.java:20`；方法体共 1 行）：

```java
 return java.util.Collections.emptyList();
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 44. `POST /api/merchant/pms/service-records/{id}/quality` — 创建质量检查 POST /api/merchant/pms/service-records/{id}/quality

- **接口标识**：`POST /api/merchant/pms/service-records/{id}/quality`（Controller：`PmsServiceProcessController.createQualityCheck`，`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:174`；方法头行 `176`）
- **模块/用途**：`pms`；创建质量检查 POST /api/merchant/pms/service-records/{id}/quality
- **返回类型**：`ResponseEntity<ApiResponse<PmsServiceQualityCheck>>`

**主要调用链**

- `PmsServiceProcessController.createQualityCheck`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:176`）
  - `PmsServiceProcessController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:52`）
  - `MerchantUserDetails.getId`（`src/main/java/com/petshop/security/model/MerchantUserDetails.java:97`）
  - `PmsServiceQualityServiceImpl.create`（`src/main/java/com/petshop/service/pms/impl/PmsServiceQualityServiceImpl.java:17`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsServiceProcessController.createQualityCheck:181 SecurityContextHolder.getContext().getAuthentication(); MerchantUserDetails userDetail…；安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null ||…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceProcessController.createQualityCheck` → `PmsServiceProcessController.getCurrentMerchantId` [遗留核心业务]（PmsServiceProcessController:180）；`PmsServiceProcessController.createQualityCheck` → `MerchantUserDetails.getId` [认证鉴权]（PmsServiceProcessController:183）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServiceQualityServiceImpl.create`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:quality:create"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceProcessController.getCurrentMerchantId:54）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceProcessController.getCurrentMerchantId:54` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceProcessController.getCurrentMerchantId:59` `principal instanceof MerchantUserDetails` → `return userDetails.getMerchantId()`
- **异常触发条件**：
  - `PmsServiceProcessController.getCurrentMerchantId:55` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceProcessController.getCurrentMerchantId:64` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("用户类型不正确")`
  - `PmsServiceProcessController.createQualityCheck:186` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("质量检查创建成功", check));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceProcessController.createQualityCheck:181 SecurityContextHolder.getContext().getAuthentication(); MerchantUserDetails userDetails = (MerchantUserDe
  - 安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 186 行）：`return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("质量检查创建成功", check));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        MerchantUserDetails userDetails = (MerchantUserDetails) authentication.getPrincipal();
        Integer inspectorId = userDetails.getId();

        PmsServiceQualityCheck check = qualityService.create(id, request, inspectorId, merchantId);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("质量检查创建成功", check));
```

`MerchantUserDetails.getId`（`src/main/java/com/petshop/security/model/MerchantUserDetails.java:97`；方法体共 1 行）：

```java
        return userId;
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsServiceQualityServiceImpl.create），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 45. `GET /api/merchant/pms/service-exceptions` — 获取服务异常列表 GET /api/merchant/pms/service-exceptions

- **接口标识**：`GET /api/merchant/pms/service-exceptions`（Controller：`PmsServiceProcessController.getServiceExceptions`，`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:195`；方法头行 `197`）
- **模块/用途**：`pms`；获取服务异常列表 GET /api/merchant/pms/service-exceptions
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PmsServiceProcessController.getServiceExceptions`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:197`）
  - `PmsServiceProcessController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:52`）
  - `PmsServiceExceptionServiceImpl.list`（`src/main/java/com/petshop/service/pms/impl/PmsServiceExceptionServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null ||…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceProcessController.getServiceExceptions` → `PmsServiceProcessController.getCurrentMerchantId` [遗留核心业务]（PmsServiceProcessController:206）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServiceExceptionServiceImpl.list`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:exception:list"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceProcessController.getCurrentMerchantId:54）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceProcessController.getCurrentMerchantId:54` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceProcessController.getCurrentMerchantId:59` `principal instanceof MerchantUserDetails` → `return userDetails.getMerchantId()`
- **异常触发条件**：
  - `PmsServiceProcessController.getCurrentMerchantId:55` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceProcessController.getCurrentMerchantId:64` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("用户类型不正确")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 218 行）：`return ResponseEntity.ok(ApiResponse.success(response));`
  - 组装/转换：`PmsServiceProcessController.getServiceExceptions` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<PmsServiceException> result = exceptionService.list(merchantId, exceptionType, severityLevel, status, pageable);

        Map<String, Object> response = new HashMap<>();
        response.put("list", result.getContent());
        response.put("total", result.getTotalElements());
        response.put("page", result.getNumber());
        response.put("pageSize", result.getSize());

        return ResponseEntity.ok(ApiResponse.success(response));
```

`PmsServiceExceptionServiceImpl.list`（`src/main/java/com/petshop/service/pms/impl/PmsServiceExceptionServiceImpl.java:26`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsServiceExceptionServiceImpl.list），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 46. `POST /api/merchant/pms/service-exceptions` — 上报服务异常 POST /api/merchant/pms/service-exceptions

- **接口标识**：`POST /api/merchant/pms/service-exceptions`（Controller：`PmsServiceProcessController.reportServiceException`，`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:225`；方法头行 `227`）
- **模块/用途**：`pms`；上报服务异常 POST /api/merchant/pms/service-exceptions
- **返回类型**：`ResponseEntity<ApiResponse<PmsServiceException>>`

**主要调用链**

- `PmsServiceProcessController.reportServiceException`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:227`）
  - `PmsServiceProcessController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:52`）
  - `MerchantUserDetails.getId`（`src/main/java/com/petshop/security/model/MerchantUserDetails.java:97`）
  - `PmsServiceExceptionServiceImpl.report`（`src/main/java/com/petshop/service/pms/impl/PmsServiceExceptionServiceImpl.java:16`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsServiceProcessController.reportServiceException:231 SecurityContextHolder.getContext().getAuthentication(); MerchantUserDetails userDe…；安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null ||…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceProcessController.reportServiceException` → `PmsServiceProcessController.getCurrentMerchantId` [遗留核心业务]（PmsServiceProcessController:230）；`PmsServiceProcessController.reportServiceException` → `MerchantUserDetails.getId` [认证鉴权]（PmsServiceProcessController:233）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServiceExceptionServiceImpl.report`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:exception:report"}, roles = {"owner", "manager", "staff"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceProcessController.getCurrentMerchantId:54）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceProcessController.getCurrentMerchantId:54` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceProcessController.getCurrentMerchantId:59` `principal instanceof MerchantUserDetails` → `return userDetails.getMerchantId()`
- **异常触发条件**：
  - `PmsServiceProcessController.getCurrentMerchantId:55` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceProcessController.getCurrentMerchantId:64` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("用户类型不正确")`
  - `PmsServiceProcessController.reportServiceException:236` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("异常上报成功", exception));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceProcessController.reportServiceException:231 SecurityContextHolder.getContext().getAuthentication(); MerchantUserDetails userDetails = (MerchantUserDe
  - 安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 236 行）：`return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("异常上报成功", exception));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        MerchantUserDetails userDetails = (MerchantUserDetails) authentication.getPrincipal();
        Integer reporterId = userDetails.getId();

        PmsServiceException exception = exceptionService.report(request, reporterId, merchantId);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("异常上报成功", exception));
```

`MerchantUserDetails.getId`（`src/main/java/com/petshop/security/model/MerchantUserDetails.java:97`；方法体共 1 行）：

```java
        return userId;
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsServiceExceptionServiceImpl.report），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 47. `PUT /api/merchant/pms/service-exceptions/{id}` — 处理服务异常 PUT /api/merchant/pms/service-exceptions/{id}

- **接口标识**：`PUT /api/merchant/pms/service-exceptions/{id}`（Controller：`PmsServiceProcessController.handleServiceException`，`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:243`；方法头行 `245`）
- **模块/用途**：`pms`；处理服务异常 PUT /api/merchant/pms/service-exceptions/{id}
- **返回类型**：`ResponseEntity<ApiResponse<PmsServiceException>>`

**主要调用链**

- `PmsServiceProcessController.handleServiceException`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:245`）
  - `PmsServiceProcessController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:52`）
  - `PmsServiceExceptionServiceImpl.handle`（`src/main/java/com/petshop/service/pms/impl/PmsServiceExceptionServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null ||…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceProcessController.handleServiceException` → `PmsServiceProcessController.getCurrentMerchantId` [遗留核心业务]（PmsServiceProcessController:249）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServiceExceptionServiceImpl.handle`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:exception:handle"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceProcessController.getCurrentMerchantId:54）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceProcessController.getCurrentMerchantId:54` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceProcessController.getCurrentMerchantId:59` `principal instanceof MerchantUserDetails` → `return userDetails.getMerchantId()`
- **异常触发条件**：
  - `PmsServiceProcessController.getCurrentMerchantId:55` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceProcessController.getCurrentMerchantId:64` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("用户类型不正确")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 251 行）：`return ResponseEntity.ok(ApiResponse.success("异常处理成功", exception));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();
        PmsServiceException exception = exceptionService.handle(id, request, merchantId);
        return ResponseEntity.ok(ApiResponse.success("异常处理成功", exception));
```

`PmsServiceExceptionServiceImpl.handle`（`src/main/java/com/petshop/service/pms/impl/PmsServiceExceptionServiceImpl.java:36`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsServiceExceptionServiceImpl.handle），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 48. `GET /api/merchant/pms/service-improvements` — 获取改进方案列表 GET /api/merchant/pms/service-improvements

- **接口标识**：`GET /api/merchant/pms/service-improvements`（Controller：`PmsServiceProcessController.getServiceImprovements`，`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:260`；方法头行 `262`）
- **模块/用途**：`pms`；获取改进方案列表 GET /api/merchant/pms/service-improvements
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PmsServiceProcessController.getServiceImprovements`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:262`）
  - `PmsServiceProcessController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:52`）
  - `PmsServiceImprovementServiceImpl.list`（`src/main/java/com/petshop/service/pms/impl/PmsServiceImprovementServiceImpl.java:32`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null ||…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceProcessController.getServiceImprovements` → `PmsServiceProcessController.getCurrentMerchantId` [遗留核心业务]（PmsServiceProcessController:270）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServiceImprovementServiceImpl.list`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:improvement:list"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceProcessController.getCurrentMerchantId:54）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceProcessController.getCurrentMerchantId:54` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceProcessController.getCurrentMerchantId:59` `principal instanceof MerchantUserDetails` → `return userDetails.getMerchantId()`
- **异常触发条件**：
  - `PmsServiceProcessController.getCurrentMerchantId:55` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceProcessController.getCurrentMerchantId:64` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("用户类型不正确")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 282 行）：`return ResponseEntity.ok(ApiResponse.success(response));`
  - 组装/转换：`PmsServiceProcessController.getServiceImprovements` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<PmsServiceImprovement> result = improvementService.list(merchantId, sourceType, implementationStatus, pageable);

        Map<String, Object> response = new HashMap<>();
        response.put("list", result.getContent());
        response.put("total", result.getTotalElements());
        response.put("page", result.getNumber());
        response.put("pageSize", result.getSize());

        return ResponseEntity.ok(ApiResponse.success(response));
```

`PmsServiceImprovementServiceImpl.list`（`src/main/java/com/petshop/service/pms/impl/PmsServiceImprovementServiceImpl.java:32`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsServiceImprovementServiceImpl.list），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 49. `POST /api/merchant/pms/service-improvements` — 创建改进方案 POST /api/merchant/pms/service-improvements

- **接口标识**：`POST /api/merchant/pms/service-improvements`（Controller：`PmsServiceProcessController.createServiceImprovement`，`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:289`；方法头行 `291`）
- **模块/用途**：`pms`；创建改进方案 POST /api/merchant/pms/service-improvements
- **返回类型**：`ResponseEntity<ApiResponse<PmsServiceImprovement>>`

**主要调用链**

- `PmsServiceProcessController.createServiceImprovement`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:291`）
  - `PmsServiceProcessController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:52`）
  - `PmsServiceImprovementServiceImpl.create`（`src/main/java/com/petshop/service/pms/impl/PmsServiceImprovementServiceImpl.java:17`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null ||…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceProcessController.createServiceImprovement` → `PmsServiceProcessController.getCurrentMerchantId` [遗留核心业务]（PmsServiceProcessController:294）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServiceImprovementServiceImpl.create`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:improvement:create"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceProcessController.getCurrentMerchantId:54）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceProcessController.getCurrentMerchantId:54` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceProcessController.getCurrentMerchantId:59` `principal instanceof MerchantUserDetails` → `return userDetails.getMerchantId()`
- **异常触发条件**：
  - `PmsServiceProcessController.getCurrentMerchantId:55` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceProcessController.getCurrentMerchantId:64` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("用户类型不正确")`
  - `PmsServiceProcessController.createServiceImprovement:296` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("改进方案创建成功", improvement));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 296 行）：`return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("改进方案创建成功", improvement));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();
        PmsServiceImprovement improvement = improvementService.create(request, merchantId);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("改进方案创建成功", improvement));
```

`PmsServiceImprovementServiceImpl.create`（`src/main/java/com/petshop/service/pms/impl/PmsServiceImprovementServiceImpl.java:17`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsServiceImprovementServiceImpl.create），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 50. `PUT /api/merchant/pms/service-improvements/{id}` — 更新改进方案 PUT /api/merchant/pms/service-improvements/{id}

- **接口标识**：`PUT /api/merchant/pms/service-improvements/{id}`（Controller：`PmsServiceProcessController.updateServiceImprovement`，`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:303`；方法头行 `305`）
- **模块/用途**：`pms`；更新改进方案 PUT /api/merchant/pms/service-improvements/{id}
- **返回类型**：`ResponseEntity<ApiResponse<PmsServiceImprovement>>`

**主要调用链**

- `PmsServiceProcessController.updateServiceImprovement`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:305`）
  - `PmsServiceProcessController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:52`）
  - `PmsServiceImprovementServiceImpl.update`（`src/main/java/com/petshop/service/pms/impl/PmsServiceImprovementServiceImpl.java:22`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null ||…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceProcessController.updateServiceImprovement` → `PmsServiceProcessController.getCurrentMerchantId` [遗留核心业务]（PmsServiceProcessController:309）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServiceImprovementServiceImpl.update`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:improvement:update"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceProcessController.getCurrentMerchantId:54）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceProcessController.getCurrentMerchantId:54` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceProcessController.getCurrentMerchantId:59` `principal instanceof MerchantUserDetails` → `return userDetails.getMerchantId()`
- **异常触发条件**：
  - `PmsServiceProcessController.getCurrentMerchantId:55` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceProcessController.getCurrentMerchantId:64` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("用户类型不正确")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 311 行）：`return ResponseEntity.ok(ApiResponse.success("改进方案更新成功", improvement));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();
        PmsServiceImprovement improvement = improvementService.update(id, request, merchantId);
        return ResponseEntity.ok(ApiResponse.success("改进方案更新成功", improvement));
```

`PmsServiceImprovementServiceImpl.update`（`src/main/java/com/petshop/service/pms/impl/PmsServiceImprovementServiceImpl.java:22`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsServiceImprovementServiceImpl.update），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 51. `GET /api/merchant/pms/service-process/{recordId}/stats` — 获取服务过程统计 GET /api/merchant/pms/service-process/{recordId}/stats

- **接口标识**：`GET /api/merchant/pms/service-process/{recordId}/stats`（Controller：`PmsServiceProcessController.getServiceProcessStats`，`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:318`；方法头行 `320`）
- **模块/用途**：`pms`；获取服务过程统计 GET /api/merchant/pms/service-process/{recordId}/stats
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PmsServiceProcessController.getServiceProcessStats`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:320`）
  - `PmsServiceProcessController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/PmsServiceProcessController.java:52`）
  - `PmsServiceProcessServiceImpl.getServiceProcessStats`（`src/main/java/com/petshop/service/pms/impl/PmsServiceProcessServiceImpl.java:51`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null ||…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsServiceProcessController.getServiceProcessStats` → `PmsServiceProcessController.getCurrentMerchantId` [遗留核心业务]（PmsServiceProcessController:321）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsServiceProcessServiceImpl.getServiceProcessStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms:stats:view"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` 时 → `throw new UnauthorizedException("未授权访问，请先登录")`（PmsServiceProcessController.getCurrentMerchantId:54）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsServiceProcessController.getCurrentMerchantId:54` `authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())` → `throw new UnauthorizedException("未授权访问，请先登录")`
  - [分支] `PmsServiceProcessController.getCurrentMerchantId:59` `principal instanceof MerchantUserDetails` → `return userDetails.getMerchantId()`
- **异常触发条件**：
  - `PmsServiceProcessController.getCurrentMerchantId:55` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("未授权访问，请先登录")`
  - `PmsServiceProcessController.getCurrentMerchantId:64` 抛出 `UnauthorizedException`：`throw new UnauthorizedException("用户类型不正确")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsServiceProcessController.getCurrentMerchantId:53 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 323 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();
        Map<String, Object> stats = processService.getServiceProcessStats(merchantId, recordId);
        return ResponseEntity.ok(ApiResponse.success(stats));
```

`PmsServiceProcessServiceImpl.getServiceProcessStats`（`src/main/java/com/petshop/service/pms/impl/PmsServiceProcessServiceImpl.java:51`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsServiceProcessServiceImpl.getServiceProcessStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 52. `GET /api/merchant/pms/technicians` — 获取技师列表：获取当前商家的所有技师列表

- **接口标识**：`GET /api/merchant/pms/technicians`（Controller：`PmsTechnicianController.getTechnicians`，`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:49`；方法头行 `51`）
- **模块/用途**：`pms`；获取技师列表：获取当前商家的所有技师列表
- **返回类型**：`ResponseEntity<ApiResponse<List<TechnicianDTO>>>`

**主要调用链**

- `PmsTechnicianController.getTechnicians`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:51`）
  - `PmsTechnicianController.getCurrentUser`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:513`）
  - `PmsTechnicianServiceImpl.findByMerchantId`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianServiceImpl.java:12`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authent…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsTechnicianController.getTechnicians` → `PmsTechnicianController.getCurrentUser` [遗留核心业务]（PmsTechnicianController:53）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsTechnicianServiceImpl.findByMerchantId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms_technician:view"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new RuntimeException("用户未认证")`（PmsTechnicianController.getCurrentUser:515）；当 `!(principal instanceof MerchantUserDetails)` 时 → `throw new RuntimeException("用户类型不正确")`（PmsTechnicianController.getCurrentUser:519）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:515` `authentication == null || !authentication.isAuthenticated()` → `throw new RuntimeException("用户未认证")`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:519` `!(principal instanceof MerchantUserDetails)` → `throw new RuntimeException("用户类型不正确")`
- **异常触发条件**：
  - `PmsTechnicianController.getCurrentUser:516` 抛出 `RuntimeException`：`throw new RuntimeException("用户未认证")`
  - `PmsTechnicianController.getCurrentUser:520` 抛出 `RuntimeException`：`throw new RuntimeException("用户类型不正确")`
  - `PmsTechnicianController.getTechnicians:60` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取技师列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 57 行）：`return ResponseEntity.ok(ApiResponse.success(technicians));`
  - Controller 返回（第 60 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取技师列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantUserDetails userDetails = getCurrentUser();

            List<TechnicianDTO> technicians = technicianService.findByMerchantId(userDetails.getMerchantId());
            return ResponseEntity.ok(ApiResponse.success(technicians));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取技师列表失败：" + e.getMessage()));
        }
```

`PmsTechnicianServiceImpl.findByMerchantId`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianServiceImpl.java:12`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsTechnicianServiceImpl.findByMerchantId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 53. `GET /api/merchant/pms/technicians/{id}` — 获取技师详情：根据技师 ID 获取详细信息

- **接口标识**：`GET /api/merchant/pms/technicians/{id}`（Controller：`PmsTechnicianController.getTechnicianDetail`，`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:66`；方法头行 `68`）
- **模块/用途**：`pms`；获取技师详情：根据技师 ID 获取详细信息
- **返回类型**：`ResponseEntity<ApiResponse<TechnicianDTO>>`

**主要调用链**

- `PmsTechnicianController.getTechnicianDetail`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:68`）
  - `PmsTechnicianController.getCurrentUser`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:513`）
  - `PmsTechnicianServiceImpl.findById`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianServiceImpl.java:17`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authent…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsTechnicianController.getTechnicianDetail` → `PmsTechnicianController.getCurrentUser` [遗留核心业务]（PmsTechnicianController:70）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsTechnicianServiceImpl.findById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms_technician:view"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `technician == null || !technician.getMerchantId().equals(userDetails.getMerchantId())` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "技师不存在"))`（PmsTechnicianController.getTechnicianDetail:74）；当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new RuntimeException("用户未认证")`（PmsTechnicianController.getCurrentUser:515）；当 `!(principal instanceof MerchantUserDetails)` 时 → `throw new RuntimeException("用户类型不正确")`（PmsTechnicianController.getCurrentUser:519）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsTechnicianController.getTechnicianDetail:74` `technician == null || !technician.getMerchantId().equals(userDetails.getMerchantId())` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "技师不存在"))`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:515` `authentication == null || !authentication.isAuthenticated()` → `throw new RuntimeException("用户未认证")`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:519` `!(principal instanceof MerchantUserDetails)` → `throw new RuntimeException("用户类型不正确")`
- **异常触发条件**：
  - `PmsTechnicianController.getCurrentUser:516` 抛出 `RuntimeException`：`throw new RuntimeException("用户未认证")`
  - `PmsTechnicianController.getCurrentUser:520` 抛出 `RuntimeException`：`throw new RuntimeException("用户类型不正确")`
  - `PmsTechnicianController.getTechnicianDetail:75` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "技师不存在"));`
  - `PmsTechnicianController.getTechnicianDetail:82` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取技师详情失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 75 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "技师不存在"));`
  - Controller 返回（第 79 行）：`return ResponseEntity.ok(ApiResponse.success(technician));`
  - Controller 返回（第 82 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取技师详情失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantUserDetails userDetails = getCurrentUser();

            TechnicianDTO technician = technicianService.findById(id);
            if (technician == null || !technician.getMerchantId().equals(userDetails.getMerchantId())) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "技师不存在"));
            }

            return ResponseEntity.ok(ApiResponse.success(technician));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取技师详情失败：" + e.getMessage()));
        }
```

`PmsTechnicianServiceImpl.findById`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianServiceImpl.java:17`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsTechnicianServiceImpl.findById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 54. `POST /api/merchant/pms/technicians` — 创建技师：创建新的技师信息

- **接口标识**：`POST /api/merchant/pms/technicians`（Controller：`PmsTechnicianController.createTechnician`，`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:88`；方法头行 `90`）
- **模块/用途**：`pms`；创建技师：创建新的技师信息
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PmsTechnicianController.createTechnician`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:90`）
  - `PmsTechnicianController.getCurrentUser`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:513`）
  - `PmsTechnicianServiceImpl.create`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianServiceImpl.java:22`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authent…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsTechnicianController.createTechnician` → `PmsTechnicianController.getCurrentUser` [遗留核心业务]（PmsTechnicianController:93）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsTechnicianServiceImpl.create`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms_technician:create"}, roles = {"owner"})；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new RuntimeException("用户未认证")`（PmsTechnicianController.getCurrentUser:515）；当 `!(principal instanceof MerchantUserDetails)` 时 → `throw new RuntimeException("用户类型不正确")`（PmsTechnicianController.getCurrentUser:519）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:515` `authentication == null || !authentication.isAuthenticated()` → `throw new RuntimeException("用户未认证")`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:519` `!(principal instanceof MerchantUserDetails)` → `throw new RuntimeException("用户类型不正确")`
- **异常触发条件**：
  - `PmsTechnicianController.getCurrentUser:516` 抛出 `RuntimeException`：`throw new RuntimeException("用户未认证")`
  - `PmsTechnicianController.getCurrentUser:520` 抛出 `RuntimeException`：`throw new RuntimeException("用户类型不正确")`
  - `PmsTechnicianController.createTechnician:103` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("技师创建成功", response));`
  - `PmsTechnicianController.createTechnician:107` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `PmsTechnicianController.createTechnician:111` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "创建技师失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 103 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("技师创建成功", response));`
  - Controller 返回（第 107 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 111 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "创建技师失败：" + e.getMessage()));`
  - 组装/转换：`PmsTechnicianController.createTechnician` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantUserDetails userDetails = getCurrentUser();

            TechnicianDTO technician = technicianService.create(userDetails.getMerchantId(), request);

            Map<String, Object> response = new HashMap<>();
            response.put("id", technician.getId());
            response.put("employeeNo", technician.getEmployeeNo());
            response.put("name", technician.getName());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("技师创建成功", response));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建技师失败：" + e.getMessage()));
        }
```

`PmsTechnicianServiceImpl.create`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianServiceImpl.java:22`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsTechnicianServiceImpl.create），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 55. `PUT /api/merchant/pms/technicians/{id}` — 更新技师信息：修改技师的基本信息

- **接口标识**：`PUT /api/merchant/pms/technicians/{id}`（Controller：`PmsTechnicianController.updateTechnician`，`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:117`；方法头行 `119`）
- **模块/用途**：`pms`；更新技师信息：修改技师的基本信息
- **返回类型**：`ResponseEntity<ApiResponse<TechnicianDTO>>`

**主要调用链**

- `PmsTechnicianController.updateTechnician`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:119`）
  - `PmsTechnicianController.getCurrentUser`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:513`）
  - `PmsTechnicianServiceImpl.update`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianServiceImpl.java:27`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authent…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsTechnicianController.updateTechnician` → `PmsTechnicianController.getCurrentUser` [遗留核心业务]（PmsTechnicianController:123）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsTechnicianServiceImpl.update`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms_technician:edit"}, roles = {"owner", "manager"})；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new RuntimeException("用户未认证")`（PmsTechnicianController.getCurrentUser:515）；当 `!(principal instanceof MerchantUserDetails)` 时 → `throw new RuntimeException("用户类型不正确")`（PmsTechnicianController.getCurrentUser:519）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:515` `authentication == null || !authentication.isAuthenticated()` → `throw new RuntimeException("用户未认证")`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:519` `!(principal instanceof MerchantUserDetails)` → `throw new RuntimeException("用户类型不正确")`
- **异常触发条件**：
  - `PmsTechnicianController.getCurrentUser:516` 抛出 `RuntimeException`：`throw new RuntimeException("用户未认证")`
  - `PmsTechnicianController.getCurrentUser:520` 抛出 `RuntimeException`：`throw new RuntimeException("用户类型不正确")`
  - `PmsTechnicianController.updateTechnician:130` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `PmsTechnicianController.updateTechnician:134` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "更新技师信息失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 127 行）：`return ResponseEntity.ok(ApiResponse.success("技师信息更新成功", technician));`
  - Controller 返回（第 130 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 134 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "更新技师信息失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantUserDetails userDetails = getCurrentUser();

            TechnicianDTO technician = technicianService.update(id, userDetails.getMerchantId(), request);
            return ResponseEntity.ok(ApiResponse.success("技师信息更新成功", technician));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新技师信息失败：" + e.getMessage()));
        }
```

`PmsTechnicianServiceImpl.update`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianServiceImpl.java:27`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsTechnicianServiceImpl.update），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 56. `DELETE /api/merchant/pms/technicians/{id}` — 删除技师：删除指定的技师信息

- **接口标识**：`DELETE /api/merchant/pms/technicians/{id}`（Controller：`PmsTechnicianController.deleteTechnician`，`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:140`；方法头行 `142`）
- **模块/用途**：`pms`；删除技师：删除指定的技师信息
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Boolean>>>`

**主要调用链**

- `PmsTechnicianController.deleteTechnician`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:142`）
  - `PmsTechnicianController.getCurrentUser`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:513`）
  - `PmsTechnicianServiceImpl.delete`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianServiceImpl.java:32`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authent…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsTechnicianController.deleteTechnician` → `PmsTechnicianController.getCurrentUser` [遗留核心业务]（PmsTechnicianController:144）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsTechnicianServiceImpl.delete`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms_technician:delete"}, roles = {"owner"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new RuntimeException("用户未认证")`（PmsTechnicianController.getCurrentUser:515）；当 `!(principal instanceof MerchantUserDetails)` 时 → `throw new RuntimeException("用户类型不正确")`（PmsTechnicianController.getCurrentUser:519）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:515` `authentication == null || !authentication.isAuthenticated()` → `throw new RuntimeException("用户未认证")`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:519` `!(principal instanceof MerchantUserDetails)` → `throw new RuntimeException("用户类型不正确")`
- **异常触发条件**：
  - `PmsTechnicianController.getCurrentUser:516` 抛出 `RuntimeException`：`throw new RuntimeException("用户未认证")`
  - `PmsTechnicianController.getCurrentUser:520` 抛出 `RuntimeException`：`throw new RuntimeException("用户类型不正确")`
  - `PmsTechnicianController.deleteTechnician:154` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `PmsTechnicianController.deleteTechnician:158` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "删除技师失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 151 行）：`return ResponseEntity.ok(ApiResponse.success("技师删除成功", response));`
  - Controller 返回（第 154 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 158 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "删除技师失败：" + e.getMessage()));`
  - 组装/转换：`PmsTechnicianController.deleteTechnician` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantUserDetails userDetails = getCurrentUser();

            technicianService.delete(id, userDetails.getMerchantId());

            Map<String, Boolean> response = new HashMap<>();
            response.put("success", true);
            return ResponseEntity.ok(ApiResponse.success("技师删除成功", response));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除技师失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsTechnicianServiceImpl.delete），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 57. `GET /api/merchant/pms/technicians/{id}/skills` — 获取技师技能：获取技师的技能等级列表

- **接口标识**：`GET /api/merchant/pms/technicians/{id}/skills`（Controller：`PmsTechnicianController.getTechnicianSkills`，`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:164`；方法头行 `166`）
- **模块/用途**：`pms`；获取技师技能：获取技师的技能等级列表
- **返回类型**：`ResponseEntity<ApiResponse<List<TechnicianSkillDTO>>>`

**主要调用链**

- `PmsTechnicianController.getTechnicianSkills`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:166`）
  - `PmsTechnicianController.getCurrentUser`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:513`）
  - `PmsTechnicianServiceImpl.getTechnicianSkills`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianServiceImpl.java:37`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authent…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsTechnicianController.getTechnicianSkills` → `PmsTechnicianController.getCurrentUser` [遗留核心业务]（PmsTechnicianController:168）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsTechnicianServiceImpl.getTechnicianSkills`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms_technician:view"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new RuntimeException("用户未认证")`（PmsTechnicianController.getCurrentUser:515）；当 `!(principal instanceof MerchantUserDetails)` 时 → `throw new RuntimeException("用户类型不正确")`（PmsTechnicianController.getCurrentUser:519）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:515` `authentication == null || !authentication.isAuthenticated()` → `throw new RuntimeException("用户未认证")`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:519` `!(principal instanceof MerchantUserDetails)` → `throw new RuntimeException("用户类型不正确")`
- **异常触发条件**：
  - `PmsTechnicianController.getCurrentUser:516` 抛出 `RuntimeException`：`throw new RuntimeException("用户未认证")`
  - `PmsTechnicianController.getCurrentUser:520` 抛出 `RuntimeException`：`throw new RuntimeException("用户类型不正确")`
  - `PmsTechnicianController.getTechnicianSkills:175` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取技师技能失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 172 行）：`return ResponseEntity.ok(ApiResponse.success(skills));`
  - Controller 返回（第 175 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取技师技能失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantUserDetails userDetails = getCurrentUser();

            List<TechnicianSkillDTO> skills = technicianService.getTechnicianSkills(id, userDetails.getMerchantId());
            return ResponseEntity.ok(ApiResponse.success(skills));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取技师技能失败：" + e.getMessage()));
        }
```

`PmsTechnicianServiceImpl.getTechnicianSkills`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianServiceImpl.java:37`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsTechnicianServiceImpl.getTechnicianSkills），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 58. `PUT /api/merchant/pms/technicians/{id}/skills` — 更新技师技能：更新技师的技能等级

- **接口标识**：`PUT /api/merchant/pms/technicians/{id}/skills`（Controller：`PmsTechnicianController.updateTechnicianSkills`，`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:181`；方法头行 `183`）
- **模块/用途**：`pms`；更新技师技能：更新技师的技能等级
- **返回类型**：`ResponseEntity<ApiResponse<List<TechnicianSkillDTO>>>`

**主要调用链**

- `PmsTechnicianController.updateTechnicianSkills`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:183`）
  - `PmsTechnicianController.getCurrentUser`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:513`）
  - `PmsTechnicianServiceImpl.updateTechnicianSkills`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianServiceImpl.java:42`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authent…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsTechnicianController.updateTechnicianSkills` → `PmsTechnicianController.getCurrentUser` [遗留核心业务]（PmsTechnicianController:187）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsTechnicianServiceImpl.updateTechnicianSkills`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms_technician:edit"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new RuntimeException("用户未认证")`（PmsTechnicianController.getCurrentUser:515）；当 `!(principal instanceof MerchantUserDetails)` 时 → `throw new RuntimeException("用户类型不正确")`（PmsTechnicianController.getCurrentUser:519）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:515` `authentication == null || !authentication.isAuthenticated()` → `throw new RuntimeException("用户未认证")`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:519` `!(principal instanceof MerchantUserDetails)` → `throw new RuntimeException("用户类型不正确")`
- **异常触发条件**：
  - `PmsTechnicianController.getCurrentUser:516` 抛出 `RuntimeException`：`throw new RuntimeException("用户未认证")`
  - `PmsTechnicianController.getCurrentUser:520` 抛出 `RuntimeException`：`throw new RuntimeException("用户类型不正确")`
  - `PmsTechnicianController.updateTechnicianSkills:195` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "更新技师技能失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 192 行）：`return ResponseEntity.ok(ApiResponse.success("技师技能更新成功", updatedSkills));`
  - Controller 返回（第 195 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "更新技师技能失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantUserDetails userDetails = getCurrentUser();

            List<TechnicianSkillDTO> updatedSkills = technicianService.updateTechnicianSkills(
                    id, userDetails.getMerchantId(), skills);
            return ResponseEntity.ok(ApiResponse.success("技师技能更新成功", updatedSkills));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新技师技能失败：" + e.getMessage()));
        }
```

`PmsTechnicianServiceImpl.updateTechnicianSkills`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianServiceImpl.java:42`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsTechnicianServiceImpl.updateTechnicianSkills），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 59. `GET /api/merchant/pms/technicians/schedules` — 获取排班列表：获取技师的排班列表

- **接口标识**：`GET /api/merchant/pms/technicians/schedules`（Controller：`PmsTechnicianController.getSchedules`，`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:201`；方法头行 `203`）
- **模块/用途**：`pms`；获取排班列表：获取技师的排班列表
- **返回类型**：`ResponseEntity<ApiResponse<List<TechnicianScheduleDTO>>>`

**主要调用链**

- `PmsTechnicianController.getSchedules`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:203`）
  - `PmsTechnicianController.getCurrentUser`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:513`）
  - `PmsTechnicianScheduleServiceImpl.findByTechnicianId`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianScheduleServiceImpl.java:19`）
  - `PmsTechnicianScheduleServiceImpl.findByDateRange`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianScheduleServiceImpl.java:24`）
  - `PmsTechnicianScheduleServiceImpl.findByMerchantId`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianScheduleServiceImpl.java:14`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authent…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsTechnicianController.getSchedules` → `PmsTechnicianController.getCurrentUser` [遗留核心业务]（PmsTechnicianController:208）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsTechnicianScheduleServiceImpl.findByTechnicianId`、`PmsTechnicianScheduleServiceImpl.findByDateRange`、`PmsTechnicianScheduleServiceImpl.findByMerchantId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms_technician:view"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new RuntimeException("用户未认证")`（PmsTechnicianController.getCurrentUser:515）；当 `!(principal instanceof MerchantUserDetails)` 时 → `throw new RuntimeException("用户类型不正确")`（PmsTechnicianController.getCurrentUser:519）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PmsTechnicianController.getSchedules:212` `technicianId != null` → `schedules = scheduleService.findByTechnicianId(technicianId, userDetails.getMerchantId())`
  - [分支] `PmsTechnicianController.getSchedules:214` `startDate != null && endDate != null` → `schedules = scheduleService.findByDateRange(userDetails.getMerchantId(), startDate, endDate)`
  - [分支] `PmsTechnicianController.getSchedules:216` `else（前面条件均不满足）` → `schedules = scheduleService.findByMerchantId(userDetails.getMerchantId())`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:515` `authentication == null || !authentication.isAuthenticated()` → `throw new RuntimeException("用户未认证")`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:519` `!(principal instanceof MerchantUserDetails)` → `throw new RuntimeException("用户类型不正确")`
- **异常触发条件**：
  - `PmsTechnicianController.getCurrentUser:516` 抛出 `RuntimeException`：`throw new RuntimeException("用户未认证")`
  - `PmsTechnicianController.getCurrentUser:520` 抛出 `RuntimeException`：`throw new RuntimeException("用户类型不正确")`
  - `PmsTechnicianController.getSchedules:223` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取排班列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 220 行）：`return ResponseEntity.ok(ApiResponse.success(schedules));`
  - Controller 返回（第 223 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取排班列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantUserDetails userDetails = getCurrentUser();

            List<TechnicianScheduleDTO> schedules;
            if (technicianId != null) {
                schedules = scheduleService.findByTechnicianId(technicianId, userDetails.getMerchantId());
            } else if (startDate != null && endDate != null) {
                schedules = scheduleService.findByDateRange(userDetails.getMerchantId(), startDate, endDate);
            } else {
                schedules = scheduleService.findByMerchantId(userDetails.getMerchantId());
            }

            return ResponseEntity.ok(ApiResponse.success(schedules));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取排班列表失败：" + e.getMessage()));
        }
```

`PmsTechnicianScheduleServiceImpl.findByTechnicianId`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianScheduleServiceImpl.java:19`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 2 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsTechnicianScheduleServiceImpl.findByTechnicianId、PmsTechnicianScheduleServiceImpl.findByDateRange、PmsTechnicianScheduleServiceImpl.findByMerchantId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 60. `POST /api/merchant/pms/technicians/schedules` — 创建排班：为技师创建排班

- **接口标识**：`POST /api/merchant/pms/technicians/schedules`（Controller：`PmsTechnicianController.createSchedule`，`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:229`；方法头行 `231`）
- **模块/用途**：`pms`；创建排班：为技师创建排班
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PmsTechnicianController.createSchedule`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:231`）
  - `PmsTechnicianController.getCurrentUser`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:513`）
  - `PmsTechnicianScheduleServiceImpl.create`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianScheduleServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authent…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsTechnicianController.createSchedule` → `PmsTechnicianController.getCurrentUser` [遗留核心业务]（PmsTechnicianController:234）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsTechnicianScheduleServiceImpl.create`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms_technician:create"}, roles = {"owner", "manager"})；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new RuntimeException("用户未认证")`（PmsTechnicianController.getCurrentUser:515）；当 `!(principal instanceof MerchantUserDetails)` 时 → `throw new RuntimeException("用户类型不正确")`（PmsTechnicianController.getCurrentUser:519）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:515` `authentication == null || !authentication.isAuthenticated()` → `throw new RuntimeException("用户未认证")`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:519` `!(principal instanceof MerchantUserDetails)` → `throw new RuntimeException("用户类型不正确")`
- **异常触发条件**：
  - `PmsTechnicianController.getCurrentUser:516` 抛出 `RuntimeException`：`throw new RuntimeException("用户未认证")`
  - `PmsTechnicianController.getCurrentUser:520` 抛出 `RuntimeException`：`throw new RuntimeException("用户类型不正确")`
  - `PmsTechnicianController.createSchedule:244` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("排班创建成功", response));`
  - `PmsTechnicianController.createSchedule:248` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `PmsTechnicianController.createSchedule:252` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "创建排班失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 244 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("排班创建成功", response));`
  - Controller 返回（第 248 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 252 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "创建排班失败：" + e.getMessage()));`
  - 组装/转换：`PmsTechnicianController.createSchedule` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantUserDetails userDetails = getCurrentUser();

            TechnicianScheduleDTO schedule = scheduleService.create(userDetails.getMerchantId(), request);

            Map<String, Object> response = new HashMap<>();
            response.put("id", schedule.getId());
            response.put("technicianId", schedule.getTechnicianId());
            response.put("workDate", schedule.getWorkDate());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("排班创建成功", response));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建排班失败：" + e.getMessage()));
        }
```

`PmsTechnicianScheduleServiceImpl.create`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianScheduleServiceImpl.java:29`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsTechnicianScheduleServiceImpl.create），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 61. `DELETE /api/merchant/pms/technicians/schedules/{id}` — 删除排班：删除指定的排班记录

- **接口标识**：`DELETE /api/merchant/pms/technicians/schedules/{id}`（Controller：`PmsTechnicianController.deleteSchedule`，`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:258`；方法头行 `260`）
- **模块/用途**：`pms`；删除排班：删除指定的排班记录
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Boolean>>>`

**主要调用链**

- `PmsTechnicianController.deleteSchedule`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:260`）
  - `PmsTechnicianController.getCurrentUser`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:513`）
  - `PmsTechnicianScheduleServiceImpl.delete`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianScheduleServiceImpl.java:34`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authent…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsTechnicianController.deleteSchedule` → `PmsTechnicianController.getCurrentUser` [遗留核心业务]（PmsTechnicianController:262）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsTechnicianScheduleServiceImpl.delete`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms_technician:delete"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new RuntimeException("用户未认证")`（PmsTechnicianController.getCurrentUser:515）；当 `!(principal instanceof MerchantUserDetails)` 时 → `throw new RuntimeException("用户类型不正确")`（PmsTechnicianController.getCurrentUser:519）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:515` `authentication == null || !authentication.isAuthenticated()` → `throw new RuntimeException("用户未认证")`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:519` `!(principal instanceof MerchantUserDetails)` → `throw new RuntimeException("用户类型不正确")`
- **异常触发条件**：
  - `PmsTechnicianController.getCurrentUser:516` 抛出 `RuntimeException`：`throw new RuntimeException("用户未认证")`
  - `PmsTechnicianController.getCurrentUser:520` 抛出 `RuntimeException`：`throw new RuntimeException("用户类型不正确")`
  - `PmsTechnicianController.deleteSchedule:272` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `PmsTechnicianController.deleteSchedule:276` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "删除排班失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 269 行）：`return ResponseEntity.ok(ApiResponse.success("排班删除成功", response));`
  - Controller 返回（第 272 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 276 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "删除排班失败：" + e.getMessage()));`
  - 组装/转换：`PmsTechnicianController.deleteSchedule` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantUserDetails userDetails = getCurrentUser();

            scheduleService.delete(id, userDetails.getMerchantId());

            Map<String, Boolean> response = new HashMap<>();
            response.put("success", true);
            return ResponseEntity.ok(ApiResponse.success("排班删除成功", response));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除排班失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsTechnicianScheduleServiceImpl.delete），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 62. `GET /api/merchant/pms/technicians/leaves` — 获取请假列表：获取技师的请假申请列表

- **接口标识**：`GET /api/merchant/pms/technicians/leaves`（Controller：`PmsTechnicianController.getLeaves`，`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:282`；方法头行 `284`）
- **模块/用途**：`pms`；获取请假列表：获取技师的请假申请列表
- **返回类型**：`ResponseEntity<ApiResponse<List<TechnicianLeaveDTO>>>`

**主要调用链**

- `PmsTechnicianController.getLeaves`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:284`）
  - `PmsTechnicianController.getCurrentUser`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:513`）
  - `PmsTechnicianLeaveServiceImpl.findByTechnicianId`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianLeaveServiceImpl.java:17`）
  - `PmsTechnicianLeaveServiceImpl.findByMerchantId`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianLeaveServiceImpl.java:12`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authent…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsTechnicianController.getLeaves` → `PmsTechnicianController.getCurrentUser` [遗留核心业务]（PmsTechnicianController:287）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsTechnicianLeaveServiceImpl.findByTechnicianId`、`PmsTechnicianLeaveServiceImpl.findByMerchantId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms_technician:view"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new RuntimeException("用户未认证")`（PmsTechnicianController.getCurrentUser:515）；当 `!(principal instanceof MerchantUserDetails)` 时 → `throw new RuntimeException("用户类型不正确")`（PmsTechnicianController.getCurrentUser:519）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PmsTechnicianController.getLeaves:291` `technicianId != null` → `leaves = leaveService.findByTechnicianId(technicianId, userDetails.getMerchantId())`
  - [分支] `PmsTechnicianController.getLeaves:293` `else（前面条件均不满足）` → `leaves = leaveService.findByMerchantId(userDetails.getMerchantId())`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:515` `authentication == null || !authentication.isAuthenticated()` → `throw new RuntimeException("用户未认证")`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:519` `!(principal instanceof MerchantUserDetails)` → `throw new RuntimeException("用户类型不正确")`
- **异常触发条件**：
  - `PmsTechnicianController.getCurrentUser:516` 抛出 `RuntimeException`：`throw new RuntimeException("用户未认证")`
  - `PmsTechnicianController.getCurrentUser:520` 抛出 `RuntimeException`：`throw new RuntimeException("用户类型不正确")`
  - `PmsTechnicianController.getLeaves:300` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取请假列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 297 行）：`return ResponseEntity.ok(ApiResponse.success(leaves));`
  - Controller 返回（第 300 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取请假列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantUserDetails userDetails = getCurrentUser();

            List<TechnicianLeaveDTO> leaves;
            if (technicianId != null) {
                leaves = leaveService.findByTechnicianId(technicianId, userDetails.getMerchantId());
            } else {
                leaves = leaveService.findByMerchantId(userDetails.getMerchantId());
            }

            return ResponseEntity.ok(ApiResponse.success(leaves));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取请假列表失败：" + e.getMessage()));
        }
```

`PmsTechnicianLeaveServiceImpl.findByTechnicianId`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianLeaveServiceImpl.java:17`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsTechnicianLeaveServiceImpl.findByTechnicianId、PmsTechnicianLeaveServiceImpl.findByMerchantId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 63. `POST /api/merchant/pms/technicians/leaves` — 创建请假申请：提交请假申请

- **接口标识**：`POST /api/merchant/pms/technicians/leaves`（Controller：`PmsTechnicianController.createLeave`，`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:306`；方法头行 `308`）
- **模块/用途**：`pms`；创建请假申请：提交请假申请
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PmsTechnicianController.createLeave`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:308`）
  - `PmsTechnicianController.getCurrentUser`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:513`）
  - `PmsTechnicianLeaveServiceImpl.create`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianLeaveServiceImpl.java:22`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authent…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsTechnicianController.createLeave` → `PmsTechnicianController.getCurrentUser` [遗留核心业务]（PmsTechnicianController:311）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsTechnicianLeaveServiceImpl.create`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms_technician:create"}, roles = {"owner", "manager", "technician"})；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new RuntimeException("用户未认证")`（PmsTechnicianController.getCurrentUser:515）；当 `!(principal instanceof MerchantUserDetails)` 时 → `throw new RuntimeException("用户类型不正确")`（PmsTechnicianController.getCurrentUser:519）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:515` `authentication == null || !authentication.isAuthenticated()` → `throw new RuntimeException("用户未认证")`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:519` `!(principal instanceof MerchantUserDetails)` → `throw new RuntimeException("用户类型不正确")`
- **异常触发条件**：
  - `PmsTechnicianController.getCurrentUser:516` 抛出 `RuntimeException`：`throw new RuntimeException("用户未认证")`
  - `PmsTechnicianController.getCurrentUser:520` 抛出 `RuntimeException`：`throw new RuntimeException("用户类型不正确")`
  - `PmsTechnicianController.createLeave:321` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("请假申请提交成功", response));`
  - `PmsTechnicianController.createLeave:325` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `PmsTechnicianController.createLeave:329` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "创建请假申请失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 321 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("请假申请提交成功", response));`
  - Controller 返回（第 325 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 329 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "创建请假申请失败：" + e.getMessage()));`
  - 组装/转换：`PmsTechnicianController.createLeave` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantUserDetails userDetails = getCurrentUser();

            TechnicianLeaveDTO leave = leaveService.create(userDetails.getMerchantId(), request);

            Map<String, Object> response = new HashMap<>();
            response.put("id", leave.getId());
            response.put("technicianId", leave.getTechnicianId());
            response.put("approveStatus", leave.getApproveStatus());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("请假申请提交成功", response));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建请假申请失败：" + e.getMessage()));
        }
```

`PmsTechnicianLeaveServiceImpl.create`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianLeaveServiceImpl.java:22`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsTechnicianLeaveServiceImpl.create），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 64. `PUT /api/merchant/pms/technicians/leaves/{id}` — 审批请假：审批请假申请

- **接口标识**：`PUT /api/merchant/pms/technicians/leaves/{id}`（Controller：`PmsTechnicianController.approveLeave`，`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:335`；方法头行 `337`）
- **模块/用途**：`pms`；审批请假：审批请假申请
- **返回类型**：`ResponseEntity<ApiResponse<TechnicianLeaveDTO>>`

**主要调用链**

- `PmsTechnicianController.approveLeave`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:337`）
  - `PmsTechnicianController.getCurrentUser`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:513`）
  - `PmsTechnicianLeaveServiceImpl.approve`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianLeaveServiceImpl.java:27`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authent…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsTechnicianController.approveLeave` → `PmsTechnicianController.getCurrentUser` [遗留核心业务]（PmsTechnicianController:341）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsTechnicianLeaveServiceImpl.approve`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms_technician:approve"}, roles = {"owner", "manager"})；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new RuntimeException("用户未认证")`（PmsTechnicianController.getCurrentUser:515）；当 `!(principal instanceof MerchantUserDetails)` 时 → `throw new RuntimeException("用户类型不正确")`（PmsTechnicianController.getCurrentUser:519）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:515` `authentication == null || !authentication.isAuthenticated()` → `throw new RuntimeException("用户未认证")`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:519` `!(principal instanceof MerchantUserDetails)` → `throw new RuntimeException("用户类型不正确")`
- **异常触发条件**：
  - `PmsTechnicianController.getCurrentUser:516` 抛出 `RuntimeException`：`throw new RuntimeException("用户未认证")`
  - `PmsTechnicianController.getCurrentUser:520` 抛出 `RuntimeException`：`throw new RuntimeException("用户类型不正确")`
  - `PmsTechnicianController.approveLeave:348` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `PmsTechnicianController.approveLeave:352` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "审批请假失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 345 行）：`return ResponseEntity.ok(ApiResponse.success("请假审批完成", leave));`
  - Controller 返回（第 348 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 352 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "审批请假失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantUserDetails userDetails = getCurrentUser();

            TechnicianLeaveDTO leave = leaveService.approve(id, userDetails.getMerchantId(), request);
            return ResponseEntity.ok(ApiResponse.success("请假审批完成", leave));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "审批请假失败：" + e.getMessage()));
        }
```

`PmsTechnicianLeaveServiceImpl.approve`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianLeaveServiceImpl.java:27`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsTechnicianLeaveServiceImpl.approve），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 65. `GET /api/merchant/pms/technicians/trainings` — 获取培训记录：获取技师的培训记录

- **接口标识**：`GET /api/merchant/pms/technicians/trainings`（Controller：`PmsTechnicianController.getTrainings`，`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:358`；方法头行 `360`）
- **模块/用途**：`pms`；获取培训记录：获取技师的培训记录
- **返回类型**：`ResponseEntity<ApiResponse<List<TechnicianTrainingDTO>>>`

**主要调用链**

- `PmsTechnicianController.getTrainings`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:360`）
  - `PmsTechnicianController.getCurrentUser`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:513`）
  - `PmsTechnicianTrainingServiceImpl.findByTechnicianId`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianTrainingServiceImpl.java:17`）
  - `PmsTechnicianTrainingServiceImpl.findByMerchantId`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianTrainingServiceImpl.java:12`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authent…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsTechnicianController.getTrainings` → `PmsTechnicianController.getCurrentUser` [遗留核心业务]（PmsTechnicianController:363）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsTechnicianTrainingServiceImpl.findByTechnicianId`、`PmsTechnicianTrainingServiceImpl.findByMerchantId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms_technician:view"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new RuntimeException("用户未认证")`（PmsTechnicianController.getCurrentUser:515）；当 `!(principal instanceof MerchantUserDetails)` 时 → `throw new RuntimeException("用户类型不正确")`（PmsTechnicianController.getCurrentUser:519）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PmsTechnicianController.getTrainings:367` `technicianId != null` → `trainings = trainingService.findByTechnicianId(technicianId, userDetails.getMerchantId())`
  - [分支] `PmsTechnicianController.getTrainings:369` `else（前面条件均不满足）` → `trainings = trainingService.findByMerchantId(userDetails.getMerchantId())`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:515` `authentication == null || !authentication.isAuthenticated()` → `throw new RuntimeException("用户未认证")`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:519` `!(principal instanceof MerchantUserDetails)` → `throw new RuntimeException("用户类型不正确")`
- **异常触发条件**：
  - `PmsTechnicianController.getCurrentUser:516` 抛出 `RuntimeException`：`throw new RuntimeException("用户未认证")`
  - `PmsTechnicianController.getCurrentUser:520` 抛出 `RuntimeException`：`throw new RuntimeException("用户类型不正确")`
  - `PmsTechnicianController.getTrainings:376` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取培训记录失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 373 行）：`return ResponseEntity.ok(ApiResponse.success(trainings));`
  - Controller 返回（第 376 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取培训记录失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantUserDetails userDetails = getCurrentUser();

            List<TechnicianTrainingDTO> trainings;
            if (technicianId != null) {
                trainings = trainingService.findByTechnicianId(technicianId, userDetails.getMerchantId());
            } else {
                trainings = trainingService.findByMerchantId(userDetails.getMerchantId());
            }

            return ResponseEntity.ok(ApiResponse.success(trainings));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取培训记录失败：" + e.getMessage()));
        }
```

`PmsTechnicianTrainingServiceImpl.findByTechnicianId`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianTrainingServiceImpl.java:17`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsTechnicianTrainingServiceImpl.findByTechnicianId、PmsTechnicianTrainingServiceImpl.findByMerchantId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 66. `POST /api/merchant/pms/technicians/trainings` — 添加培训记录：为技师添加培训记录

- **接口标识**：`POST /api/merchant/pms/technicians/trainings`（Controller：`PmsTechnicianController.createTraining`，`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:382`；方法头行 `384`）
- **模块/用途**：`pms`；添加培训记录：为技师添加培训记录
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PmsTechnicianController.createTraining`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:384`）
  - `PmsTechnicianController.getCurrentUser`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:513`）
  - `PmsTechnicianTrainingServiceImpl.create`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianTrainingServiceImpl.java:22`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authent…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsTechnicianController.createTraining` → `PmsTechnicianController.getCurrentUser` [遗留核心业务]（PmsTechnicianController:387）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsTechnicianTrainingServiceImpl.create`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms_technician:create"}, roles = {"owner", "manager"})；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new RuntimeException("用户未认证")`（PmsTechnicianController.getCurrentUser:515）；当 `!(principal instanceof MerchantUserDetails)` 时 → `throw new RuntimeException("用户类型不正确")`（PmsTechnicianController.getCurrentUser:519）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:515` `authentication == null || !authentication.isAuthenticated()` → `throw new RuntimeException("用户未认证")`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:519` `!(principal instanceof MerchantUserDetails)` → `throw new RuntimeException("用户类型不正确")`
- **异常触发条件**：
  - `PmsTechnicianController.getCurrentUser:516` 抛出 `RuntimeException`：`throw new RuntimeException("用户未认证")`
  - `PmsTechnicianController.getCurrentUser:520` 抛出 `RuntimeException`：`throw new RuntimeException("用户类型不正确")`
  - `PmsTechnicianController.createTraining:396` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("培训记录添加成功", response));`
  - `PmsTechnicianController.createTraining:400` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `PmsTechnicianController.createTraining:404` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "添加培训记录失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 396 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("培训记录添加成功", response));`
  - Controller 返回（第 400 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 404 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "添加培训记录失败：" + e.getMessage()));`
  - 组装/转换：`PmsTechnicianController.createTraining` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantUserDetails userDetails = getCurrentUser();

            TechnicianTrainingDTO training = trainingService.create(userDetails.getMerchantId(), request);

            Map<String, Object> response = new HashMap<>();
            response.put("id", training.getId());
            response.put("trainingName", training.getTrainingName());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("培训记录添加成功", response));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "添加培训记录失败：" + e.getMessage()));
        }
```

`PmsTechnicianTrainingServiceImpl.create`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianTrainingServiceImpl.java:22`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsTechnicianTrainingServiceImpl.create），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 67. `GET /api/merchant/pms/technicians/assessments` — 获取考核记录：获取技师的考核记录

- **接口标识**：`GET /api/merchant/pms/technicians/assessments`（Controller：`PmsTechnicianController.getAssessments`，`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:410`；方法头行 `412`）
- **模块/用途**：`pms`；获取考核记录：获取技师的考核记录
- **返回类型**：`ResponseEntity<ApiResponse<List<TechnicianAssessmentDTO>>>`

**主要调用链**

- `PmsTechnicianController.getAssessments`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:412`）
  - `PmsTechnicianController.getCurrentUser`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:513`）
  - `PmsTechnicianAssessmentServiceImpl.findByTechnicianId`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianAssessmentServiceImpl.java:17`）
  - `PmsTechnicianAssessmentServiceImpl.findByMerchantId`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianAssessmentServiceImpl.java:12`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authent…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsTechnicianController.getAssessments` → `PmsTechnicianController.getCurrentUser` [遗留核心业务]（PmsTechnicianController:415）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsTechnicianAssessmentServiceImpl.findByTechnicianId`、`PmsTechnicianAssessmentServiceImpl.findByMerchantId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms_technician:view"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new RuntimeException("用户未认证")`（PmsTechnicianController.getCurrentUser:515）；当 `!(principal instanceof MerchantUserDetails)` 时 → `throw new RuntimeException("用户类型不正确")`（PmsTechnicianController.getCurrentUser:519）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PmsTechnicianController.getAssessments:419` `technicianId != null` → `assessments = assessmentService.findByTechnicianId(technicianId, userDetails.getMerchantId())`
  - [分支] `PmsTechnicianController.getAssessments:421` `else（前面条件均不满足）` → `assessments = assessmentService.findByMerchantId(userDetails.getMerchantId())`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:515` `authentication == null || !authentication.isAuthenticated()` → `throw new RuntimeException("用户未认证")`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:519` `!(principal instanceof MerchantUserDetails)` → `throw new RuntimeException("用户类型不正确")`
- **异常触发条件**：
  - `PmsTechnicianController.getCurrentUser:516` 抛出 `RuntimeException`：`throw new RuntimeException("用户未认证")`
  - `PmsTechnicianController.getCurrentUser:520` 抛出 `RuntimeException`：`throw new RuntimeException("用户类型不正确")`
  - `PmsTechnicianController.getAssessments:428` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取考核记录失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 425 行）：`return ResponseEntity.ok(ApiResponse.success(assessments));`
  - Controller 返回（第 428 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取考核记录失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantUserDetails userDetails = getCurrentUser();

            List<TechnicianAssessmentDTO> assessments;
            if (technicianId != null) {
                assessments = assessmentService.findByTechnicianId(technicianId, userDetails.getMerchantId());
            } else {
                assessments = assessmentService.findByMerchantId(userDetails.getMerchantId());
            }

            return ResponseEntity.ok(ApiResponse.success(assessments));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取考核记录失败：" + e.getMessage()));
        }
```

`PmsTechnicianAssessmentServiceImpl.findByTechnicianId`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianAssessmentServiceImpl.java:17`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsTechnicianAssessmentServiceImpl.findByTechnicianId、PmsTechnicianAssessmentServiceImpl.findByMerchantId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 68. `POST /api/merchant/pms/technicians/assessments` — 添加考核记录：为技师添加考核记录

- **接口标识**：`POST /api/merchant/pms/technicians/assessments`（Controller：`PmsTechnicianController.createAssessment`，`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:434`；方法头行 `436`）
- **模块/用途**：`pms`；添加考核记录：为技师添加考核记录
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PmsTechnicianController.createAssessment`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:436`）
  - `PmsTechnicianController.getCurrentUser`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:513`）
  - `PmsTechnicianAssessmentServiceImpl.create`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianAssessmentServiceImpl.java:22`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authent…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsTechnicianController.createAssessment` → `PmsTechnicianController.getCurrentUser` [遗留核心业务]（PmsTechnicianController:439）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsTechnicianAssessmentServiceImpl.create`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms_technician:create"}, roles = {"owner", "manager"})；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new RuntimeException("用户未认证")`（PmsTechnicianController.getCurrentUser:515）；当 `!(principal instanceof MerchantUserDetails)` 时 → `throw new RuntimeException("用户类型不正确")`（PmsTechnicianController.getCurrentUser:519）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:515` `authentication == null || !authentication.isAuthenticated()` → `throw new RuntimeException("用户未认证")`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:519` `!(principal instanceof MerchantUserDetails)` → `throw new RuntimeException("用户类型不正确")`
- **异常触发条件**：
  - `PmsTechnicianController.getCurrentUser:516` 抛出 `RuntimeException`：`throw new RuntimeException("用户未认证")`
  - `PmsTechnicianController.getCurrentUser:520` 抛出 `RuntimeException`：`throw new RuntimeException("用户类型不正确")`
  - `PmsTechnicianController.createAssessment:448` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("考核记录添加成功", response));`
  - `PmsTechnicianController.createAssessment:452` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `PmsTechnicianController.createAssessment:456` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "添加考核记录失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 448 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("考核记录添加成功", response));`
  - Controller 返回（第 452 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 456 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "添加考核记录失败：" + e.getMessage()));`
  - 组装/转换：`PmsTechnicianController.createAssessment` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantUserDetails userDetails = getCurrentUser();

            TechnicianAssessmentDTO assessment = assessmentService.create(userDetails.getMerchantId(), request);

            Map<String, Object> response = new HashMap<>();
            response.put("id", assessment.getId());
            response.put("performanceLevel", assessment.getPerformanceLevel());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("考核记录添加成功", response));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "添加考核记录失败：" + e.getMessage()));
        }
```

`PmsTechnicianAssessmentServiceImpl.create`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianAssessmentServiceImpl.java:22`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsTechnicianAssessmentServiceImpl.create），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 69. `GET /api/merchant/pms/technicians/commissions` — 获取佣金结算：获取技师的佣金结算记录

- **接口标识**：`GET /api/merchant/pms/technicians/commissions`（Controller：`PmsTechnicianController.getCommissions`，`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:462`；方法头行 `464`）
- **模块/用途**：`pms`；获取佣金结算：获取技师的佣金结算记录
- **返回类型**：`ResponseEntity<ApiResponse<List<TechnicianCommissionDTO>>>`

**主要调用链**

- `PmsTechnicianController.getCommissions`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:464`）
  - `PmsTechnicianController.getCurrentUser`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:513`）
  - `PmsTechnicianCommissionServiceImpl.findByTechnicianId`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianCommissionServiceImpl.java:17`）
  - `PmsTechnicianCommissionServiceImpl.findByMerchantId`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianCommissionServiceImpl.java:12`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authent…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsTechnicianController.getCommissions` → `PmsTechnicianController.getCurrentUser` [遗留核心业务]（PmsTechnicianController:467）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsTechnicianCommissionServiceImpl.findByTechnicianId`、`PmsTechnicianCommissionServiceImpl.findByMerchantId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms_technician:view"}, roles = {"owner", "manager"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new RuntimeException("用户未认证")`（PmsTechnicianController.getCurrentUser:515）；当 `!(principal instanceof MerchantUserDetails)` 时 → `throw new RuntimeException("用户类型不正确")`（PmsTechnicianController.getCurrentUser:519）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PmsTechnicianController.getCommissions:471` `technicianId != null` → `commissions = commissionService.findByTechnicianId(technicianId, userDetails.getMerchantId())`
  - [分支] `PmsTechnicianController.getCommissions:473` `else（前面条件均不满足）` → `commissions = commissionService.findByMerchantId(userDetails.getMerchantId())`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:515` `authentication == null || !authentication.isAuthenticated()` → `throw new RuntimeException("用户未认证")`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:519` `!(principal instanceof MerchantUserDetails)` → `throw new RuntimeException("用户类型不正确")`
- **异常触发条件**：
  - `PmsTechnicianController.getCurrentUser:516` 抛出 `RuntimeException`：`throw new RuntimeException("用户未认证")`
  - `PmsTechnicianController.getCurrentUser:520` 抛出 `RuntimeException`：`throw new RuntimeException("用户类型不正确")`
  - `PmsTechnicianController.getCommissions:480` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取佣金结算失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 477 行）：`return ResponseEntity.ok(ApiResponse.success(commissions));`
  - Controller 返回（第 480 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取佣金结算失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantUserDetails userDetails = getCurrentUser();

            List<TechnicianCommissionDTO> commissions;
            if (technicianId != null) {
                commissions = commissionService.findByTechnicianId(technicianId, userDetails.getMerchantId());
            } else {
                commissions = commissionService.findByMerchantId(userDetails.getMerchantId());
            }

            return ResponseEntity.ok(ApiResponse.success(commissions));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取佣金结算失败：" + e.getMessage()));
        }
```

`PmsTechnicianCommissionServiceImpl.findByTechnicianId`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianCommissionServiceImpl.java:17`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsTechnicianCommissionServiceImpl.findByTechnicianId、PmsTechnicianCommissionServiceImpl.findByMerchantId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 70. `POST /api/merchant/pms/technicians/commissions` — 创建佣金结算：为技师创建佣金结算

- **接口标识**：`POST /api/merchant/pms/technicians/commissions`（Controller：`PmsTechnicianController.createCommission`，`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:486`；方法头行 `488`）
- **模块/用途**：`pms`；创建佣金结算：为技师创建佣金结算
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PmsTechnicianController.createCommission`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:488`）
  - `PmsTechnicianController.getCurrentUser`（`src/main/java/com/petshop/controller/api/PmsTechnicianController.java:513`）
  - `PmsTechnicianCommissionServiceImpl.create`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianCommissionServiceImpl.java:22`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authent…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PmsTechnicianController.createCommission` → `PmsTechnicianController.getCurrentUser` [遗留核心业务]（PmsTechnicianController:491）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsTechnicianCommissionServiceImpl.create`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(value = {"pms_technician:create"}, roles = {"owner"})；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new RuntimeException("用户未认证")`（PmsTechnicianController.getCurrentUser:515）；当 `!(principal instanceof MerchantUserDetails)` 时 → `throw new RuntimeException("用户类型不正确")`（PmsTechnicianController.getCurrentUser:519）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:515` `authentication == null || !authentication.isAuthenticated()` → `throw new RuntimeException("用户未认证")`
  - [拒绝/异常] `PmsTechnicianController.getCurrentUser:519` `!(principal instanceof MerchantUserDetails)` → `throw new RuntimeException("用户类型不正确")`
- **异常触发条件**：
  - `PmsTechnicianController.getCurrentUser:516` 抛出 `RuntimeException`：`throw new RuntimeException("用户未认证")`
  - `PmsTechnicianController.getCurrentUser:520` 抛出 `RuntimeException`：`throw new RuntimeException("用户类型不正确")`
  - `PmsTechnicianController.createCommission:500` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("佣金结算创建成功", response));`
  - `PmsTechnicianController.createCommission:504` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `PmsTechnicianController.createCommission:508` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "创建佣金结算失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：PmsTechnicianController.getCurrentUser:514 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 500 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("佣金结算创建成功", response));`
  - Controller 返回（第 504 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 508 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "创建佣金结算失败：" + e.getMessage()));`
  - 组装/转换：`PmsTechnicianController.createCommission` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantUserDetails userDetails = getCurrentUser();

            TechnicianCommissionDTO commission = commissionService.create(userDetails.getMerchantId(), request);

            Map<String, Object> response = new HashMap<>();
            response.put("id", commission.getId());
            response.put("actualCommission", commission.getActualCommission());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("佣金结算创建成功", response));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建佣金结算失败：" + e.getMessage()));
        }
```

`PmsTechnicianCommissionServiceImpl.create`（`src/main/java/com/petshop/service/pms/impl/PmsTechnicianCommissionServiceImpl.java:22`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PmsTechnicianCommissionServiceImpl.create），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 71. `GET /api/services` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/services`（Controller：`ServiceController.getServices`，`src/main/java/com/petshop/controller/api/ServiceController.java:41`；方法头行 `42`）
- **模块/用途**：`pms`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<PageResponse<PetService>>>`

**主要调用链**

- `ServiceController.getServices`（`src/main/java/com/petshop/controller/api/ServiceController.java:42`）
  - `PetServiceService.searchServices`（`src/main/java/com/petshop/service/PetServiceService.java:114`）
    - `PetServiceMapper.selectPage` **[READ]** 表 `service`；条件：`Wrapper/条件对象：pageResult, wrapper`（来源 `src/main/java/com/petshop/mapper/PetServiceMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`service`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceController.getServices` → `PetServiceService.searchServices` [遗留核心业务]（ServiceController:53）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`PetServiceMapper.selectPage` 查 `service`：Wrapper/条件对象：pageResult, wrapper；Wrapper: wrapper..like(PetService::getName, name)；wrapper..ge(PetService::getPrice, minPrice)；wrapper..le(PetService::getPrice, maxPrice…。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PetServiceService.searchServices:119` `name != null && !name.trim().isEmpty()` → `wrapper.like(PetService::getName, name)`
  - [分支] `PetServiceService.searchServices:122` `minPrice != null` → `wrapper.ge(PetService::getPrice, minPrice)`
  - [分支] `PetServiceService.searchServices:125` `maxPrice != null` → `wrapper.le(PetService::getPrice, maxPrice)`
  - [分支] `PetServiceService.searchServices:128` `minDuration != null` → `wrapper.ge(PetService::getDuration, minDuration)`
  - [分支] `PetServiceService.searchServices:131` `maxDuration != null` → `wrapper.le(PetService::getDuration, maxDuration)`
  - [分支] `PetServiceService.searchServices:134` `status != null && !status.isEmpty()` → `wrapper.eq(PetService::getStatus, status)`
- **异常触发条件**：
  - `ServiceController.getServices:66` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取服务列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 64 行）：`return ResponseEntity.ok(ApiResponse.success(response));`
  - Controller 返回（第 66 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取服务列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            com.baomidou.mybatisplus.extension.plugins.pagination.Page<PetService> servicePage = serviceService.searchServices(
                    name, minPrice, maxPrice, minDuration, maxDuration, status, page, pageSize);

            PageResponse<PetService> response = PageResponse.<PetService>builder()
                    .data(servicePage.getRecords())
                    .total(servicePage.getTotal())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages((int) servicePage.getPages())
                    .build();

            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取服务列表失败：" + e.getMessage()));
        }
```

`PetServiceService.searchServices`（`src/main/java/com/petshop/service/PetServiceService.java:114`；方法体共 22 行）：

```java
        LambdaQueryWrapper<PetService> wrapper = new LambdaQueryWrapper<PetService>();
        if (name != null && !name.trim().isEmpty()) {
            wrapper.like(PetService::getName, name);
        }
        if (minPrice != null) {
            wrapper.ge(PetService::getPrice, minPrice);
        }
        if (maxPrice != null) {
            wrapper.le(PetService::getPrice, maxPrice);
        }
        if (minDuration != null) {
            wrapper.ge(PetService::getDuration, minDuration);
        }
        if (maxDuration != null) {
            wrapper.le(PetService::getDuration, maxDuration);
        }
    // …（已截断，共 22 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 72. `GET /api/services/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/services/{id}`（Controller：`ServiceController.getServiceById`，`src/main/java/com/petshop/controller/api/ServiceController.java:71`；方法头行 `72`）
- **模块/用途**：`pms`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<PetService>>`

**主要调用链**

- `ServiceController.getServiceById`（`src/main/java/com/petshop/controller/api/ServiceController.java:72`）
  - `PetServiceService.findById`（`src/main/java/com/petshop/service/PetServiceService.java:25`）
    - `PetServiceMapper.selectById` **[READ]** 表 `service`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/PetServiceMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`service`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceController.getServiceById` → `PetServiceService.findById` [遗留核心业务]（ServiceController:73）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`PetServiceMapper.selectById` 查 `service`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `service == null` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "Service not found"))`（ServiceController.getServiceById:74）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ServiceController.getServiceById:74` `service == null` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "Service not found"))`
- **异常触发条件**：
  - `ServiceController.getServiceById:75` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "Service not found"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 75 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "Service not found"));`
  - Controller 返回（第 78 行）：`return ResponseEntity.ok(ApiResponse.success(service));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        PetService service = serviceService.findById(id);
        if (service == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "Service not found"));
        }
        return ResponseEntity.ok(ApiResponse.success(service));
```

`PetServiceService.findById`（`src/main/java/com/petshop/service/PetServiceService.java:25`；方法体共 1 行）：

```java
        return serviceMapper.selectById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 73. `GET /api/services/search` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/services/search`（Controller：`ServiceController.searchServices`，`src/main/java/com/petshop/controller/api/ServiceController.java:81`；方法头行 `82`）
- **模块/用途**：`pms`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<PetService>>>`

**主要调用链**

- `ServiceController.searchServices`（`src/main/java/com/petshop/controller/api/ServiceController.java:82`）
  - `PetServiceService.searchServices`（`src/main/java/com/petshop/service/PetServiceService.java:142`）
    - `PetServiceMapper.selectPage` **[READ]** 表 `service`；条件：`Wrapper/条件对象：pageResult, wrapper`（来源 `src/main/java/com/petshop/mapper/PetServiceMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`service`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceController.searchServices` → `PetServiceService.searchServices` [遗留核心业务]（ServiceController:89）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`PetServiceMapper.selectPage` 查 `service`：Wrapper/条件对象：pageResult, wrapper；Wrapper: wrapper..and(w -> w.like(PetService::getName, keyword) .or().like(PetService::getDescription, keyword))；w..like(PetService::get…。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PetServiceService.searchServices:147` `keyword != null && !keyword.trim().isEmpty()` → `wrapper.and(w -> w.like(PetService::getName, keyword); .or().like(PetService::getDescription, keyword))`
  - [分支] `PetServiceService.searchServices:151` `merchantId != null` → `wrapper.eq(PetService::getMerchantId, merchantId)`
  - [分支] `PetServiceService.searchServices:154` `"price".equals(sortBy)` → `if ("asc".equalsIgnoreCase(sortOrder)) {; wrapper.orderByAsc(PetService::getPrice)`
  - [分支] `PetServiceService.searchServices:155` `"asc".equalsIgnoreCase(sortOrder)` → `wrapper.orderByAsc(PetService::getPrice)`
  - [分支] `PetServiceService.searchServices:160` `"duration".equals(sortBy)` → `if ("asc".equalsIgnoreCase(sortOrder)) {; wrapper.orderByAsc(PetService::getDuration)`
  - [分支] `PetServiceService.searchServices:161` `"asc".equalsIgnoreCase(sortOrder)` → `wrapper.orderByAsc(PetService::getDuration)`
  - [分支] `PetServiceService.searchServices:157` `else（前面条件均不满足）` → `wrapper.orderByDesc(PetService::getPrice)`
  - [分支] `PetServiceService.searchServices:163` `else（前面条件均不满足）` → `wrapper.orderByDesc(PetService::getDuration)`
  - [分支] `PetServiceService.searchServices:166` `else（前面条件均不满足）` → `wrapper.orderByDesc(PetService::getCreatedAt)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 91 行）：`return ResponseEntity.ok(ApiResponse.success(servicePage.getRecords()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<PetService> servicePage = serviceService.searchServices(
                keyword, merchantId, sortBy, sortOrder, page, pageSize);
        return ResponseEntity.ok(ApiResponse.success(servicePage.getRecords()));
```

`PetServiceService.searchServices`（`src/main/java/com/petshop/service/PetServiceService.java:142`；方法体共 26 行）：

```java
        LambdaQueryWrapper<PetService> wrapper = new LambdaQueryWrapper<PetService>();
        if (keyword != null && !keyword.trim().isEmpty()) {
            wrapper.and(w -> w.like(PetService::getName, keyword)
                    .or().like(PetService::getDescription, keyword));
        }
        if (merchantId != null) {
            wrapper.eq(PetService::getMerchantId, merchantId);
        }
        if ("price".equals(sortBy)) {
            if ("asc".equalsIgnoreCase(sortOrder)) {
                wrapper.orderByAsc(PetService::getPrice);
            } else {
                wrapper.orderByDesc(PetService::getPrice);
            }
        } else if ("duration".equals(sortBy)) {
            if ("asc".equalsIgnoreCase(sortOrder)) {
    // …（已截断，共 26 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 74. `GET /api/services/recommended` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/services/recommended`（Controller：`ServiceController.getRecommendedServices`，`src/main/java/com/petshop/controller/api/ServiceController.java:94`；方法头行 `95`）
- **模块/用途**：`pms`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<PetService>>>`

**主要调用链**

- `ServiceController.getRecommendedServices`（`src/main/java/com/petshop/controller/api/ServiceController.java:95`）
  - `PetServiceService.getRecommendedServices`（`src/main/java/com/petshop/service/PetServiceService.java:174`）
    - `PetServiceMapper.selectList` **[READ]** 表 `service`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<PetService>() .eq(PetService::getStatus, "enabled") .orderByDesc(PetService::getCreatedAt) .last("LIMIT " + limit)`（来源 `src/main/java/com/petshop/mapper/PetServiceMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`service`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceController.getRecommendedServices` → `PetServiceService.getRecommendedServices` [遗留核心业务]（ServiceController:100）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`PetServiceMapper.selectList` 查 `service`：Wrapper/条件对象：new LambdaQueryWrapper<PetService>() .eq(PetService::getStatus, "enabled") .orderByDesc(PetService::getCreatedAt) .last("LIMIT " + limit)。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `ServiceController.getRecommendedServices:97` `limit == null` → `limit = 10`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 101 行）：`return ResponseEntity.ok(ApiResponse.success(services));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        if (limit == null) {
            limit = 10;
        }
        List<PetService> services = serviceService.getRecommendedServices(limit);
        return ResponseEntity.ok(ApiResponse.success(services));
```

`PetServiceService.getRecommendedServices`（`src/main/java/com/petshop/service/PetServiceService.java:174`；方法体共 4 行）：

```java
        return serviceMapper.selectList(new LambdaQueryWrapper<PetService>()
                .eq(PetService::getStatus, "enabled")
                .orderByDesc(PetService::getCreatedAt)
                .last("LIMIT " + limit));
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 75. `GET /api/services/by-category/{categoryId}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/services/by-category/{categoryId}`（Controller：`ServiceController.getServicesByCategory`，`src/main/java/com/petshop/controller/api/ServiceController.java:109`；方法头行 `110`）
- **模块/用途**：`pms`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<PetService>>>`

**主要调用链**

- `ServiceController.getServicesByCategory`（`src/main/java/com/petshop/controller/api/ServiceController.java:110`）
  - `ServiceCategoryServiceImpl.findById`（`src/main/java/com/petshop/service/impl/ServiceCategoryServiceImpl.java:28`）
  - `PetServiceService.findAll`（`src/main/java/com/petshop/service/PetServiceService.java:44`）
    - `PetServiceMapper.selectList` **[READ]** 表 `service`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/mapper/PetServiceMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`service`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceController.getServicesByCategory` → `ServiceCategoryServiceImpl.findById` [遗留核心业务]（ServiceController:113）；`ServiceController.getServicesByCategory` → `PetServiceService.findAll` [遗留核心业务]（ServiceController:119）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceCategoryServiceImpl.findById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 真实查询条件：`PetServiceMapper.selectList` 查 `service`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
  - 拒绝/异常业务规则：当 `category == null` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "分类不存在"))`（ServiceController.getServicesByCategory:114）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ServiceController.getServicesByCategory:114` `category == null` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "分类不存在"))`
- **异常触发条件**：
  - `ServiceController.getServicesByCategory:115` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "分类不存在"));`
  - `ServiceController.getServicesByCategory:127` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取服务列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 115 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "分类不存在"));`
  - Controller 返回（第 125 行）：`return ResponseEntity.ok(ApiResponse.success(filteredServices));`
  - Controller 返回（第 127 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取服务列表失败：" + e.getMessage()));`
  - 组装/转换：`ServiceController.getServicesByCategory` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            ServiceCategory category = serviceCategoryService.findById(categoryId);
            if (category == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "分类不存在"));
            }

            List<PetService> services = serviceService.findAll();
            List<PetService> filteredServices = services.stream()
                    .filter(service -> "enabled".equals(service.getStatus()))
                    .filter(service -> categoryId.equals(service.getMerchantId()))
                    .collect(java.util.stream.Collectors.toList());

            return ResponseEntity.ok(ApiResponse.success(filteredServices));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取服务列表失败：" + e.getMessage()));
        }
```

`ServiceCategoryServiceImpl.findById`（`src/main/java/com/petshop/service/impl/ServiceCategoryServiceImpl.java:28`；方法体共 1 行）：

```java
        return null;
```

`PetServiceService.findAll`（`src/main/java/com/petshop/service/PetServiceService.java:44`；方法体共 1 行）：

```java
        return serviceMapper.selectList(null);
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 76. `GET /api/services/types` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/services/types`（Controller：`ServiceController.getServiceTypes`，`src/main/java/com/petshop/controller/api/ServiceController.java:136`；方法头行 `137`）
- **模块/用途**：`pms`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<Map<String, String>>>>`

**主要调用链**

- `ServiceController.getServiceTypes`（`src/main/java/com/petshop/controller/api/ServiceController.java:137`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ServiceController.getServiceTypes:185` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取服务类型列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 183 行）：`return ResponseEntity.ok(ApiResponse.success(types));`
  - Controller 返回（第 185 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取服务类型列表失败：" + e.getMessage()));`
  - 组装/转换：`ServiceController.getServiceTypes` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            List<Map<String, String>> types = new java.util.ArrayList<>();

            Map<String, String> grooming = new HashMap<>();
            grooming.put("value", "grooming");
            grooming.put("label", "美容洗护");
            grooming.put("description", "宠物美容、洗澡、造型设计等服务");
            types.add(grooming);

            Map<String, String> medical = new HashMap<>();
            medical.put("value", "medical");
            medical.put("label", "医疗服务");
            medical.put("description", "宠物医疗、疫苗接种、健康检查等服务");
            types.add(medical);

            Map<String, String> boarding = new HashMap<>();
            boarding.put("value", "boarding");
            boarding.put("label", "寄养服务");
            boarding.put("description", "宠物寄养、托管、短期照顾等服务");
            types.add(boarding);

            Map<String, String> training = new HashMap<>();
            training.put("value", "training");
            training.put("label", "训练服务");
    // …（已截断，共 50 行，其余见源码）
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 77. `GET /api/admin/pms/appointment/exceptions` — 获取异常列表：获取预约异常列表

- **接口标识**：`GET /api/admin/pms/appointment/exceptions`（Controller：`PmsAppointmentExceptionController.getExceptionList`，`src/main/java/com/petshop/controller/api/pms/PmsAppointmentExceptionController.java:28`；方法头行 `31`）
- **模块/用途**：`pms`；获取异常列表：获取预约异常列表
- **返回类型**：`ApiResponse<List<AppointmentExceptionDTO>>`

**主要调用链**

- `PmsAppointmentExceptionController.getExceptionList`（`src/main/java/com/petshop/controller/api/pms/PmsAppointmentExceptionController.java:31`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:appointment:exception:list')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsAppointmentExceptionController.getExceptionList:45` 错误返回：`return ApiResponse.error("获取异常列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 42 行）：`return ApiResponse.success(exceptionList);`
  - Controller 返回（第 45 行）：`return ApiResponse.error("获取异常列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
                type, status, merchantId, page, size);
        try {
            List<AppointmentExceptionDTO> exceptionList = List.of();
            return ApiResponse.success(exceptionList);
        } catch (Exception e) {
            return ApiResponse.error("获取异常列表失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 78. `GET /api/admin/pms/appointment/exceptions/{id}` — 获取异常详情：获取指定预约异常的详细信息

- **接口标识**：`GET /api/admin/pms/appointment/exceptions/{id}`（Controller：`PmsAppointmentExceptionController.getExceptionDetail`，`src/main/java/com/petshop/controller/api/pms/PmsAppointmentExceptionController.java:49`；方法头行 `52`）
- **模块/用途**：`pms`；获取异常详情：获取指定预约异常的详细信息
- **返回类型**：`ApiResponse<AppointmentExceptionDTO>`

**主要调用链**

- `PmsAppointmentExceptionController.getExceptionDetail`（`src/main/java/com/petshop/controller/api/pms/PmsAppointmentExceptionController.java:52`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:appointment:exception:detail')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsAppointmentExceptionController.getExceptionDetail:61` 错误返回：`return ApiResponse.error("获取异常详情失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 58 行）：`return ApiResponse.success(exceptionDetail);`
  - Controller 返回（第 61 行）：`return ApiResponse.error("获取异常详情失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            AppointmentExceptionDTO exceptionDetail = new AppointmentExceptionDTO();
            return ApiResponse.success(exceptionDetail);
        } catch (Exception e) {
            return ApiResponse.error("获取异常详情失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 79. `POST /api/admin/pms/appointment/exceptions/{id}/handle` — 处理异常：处理指定的预约异常

- **接口标识**：`POST /api/admin/pms/appointment/exceptions/{id}/handle`（Controller：`PmsAppointmentExceptionController.handleException`，`src/main/java/com/petshop/controller/api/pms/PmsAppointmentExceptionController.java:65`；方法头行 `68`）
- **模块/用途**：`pms`；处理异常：处理指定的预约异常
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PmsAppointmentExceptionController.handleException`（`src/main/java/com/petshop/controller/api/pms/PmsAppointmentExceptionController.java:68`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:appointment:exception:handle')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsAppointmentExceptionController.handleException:77` 错误返回：`return ApiResponse.error("处理异常失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 74 行）：`return ApiResponse.success("处理异常成功");`
  - Controller 返回（第 77 行）：`return ApiResponse.error("处理异常失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success("处理异常成功");
        } catch (Exception e) {
            return ApiResponse.error("处理异常失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 80. `GET /api/admin/pms/appointment/monitor/realtime` — 获取实时监控：获取预约实时监控数据

- **接口标识**：`GET /api/admin/pms/appointment/monitor/realtime`（Controller：`PmsAppointmentMonitorController.getRealtimeMonitor`，`src/main/java/com/petshop/controller/api/pms/PmsAppointmentMonitorController.java:26`；方法头行 `29`）
- **模块/用途**：`pms`；获取实时监控：获取预约实时监控数据
- **返回类型**：`ApiResponse<AppointmentMonitorDTO>`

**主要调用链**

- `PmsAppointmentMonitorController.getRealtimeMonitor`（`src/main/java/com/petshop/controller/api/pms/PmsAppointmentMonitorController.java:29`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:appointment:monitor:realtime')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsAppointmentMonitorController.getRealtimeMonitor:38` 错误返回：`return ApiResponse.error("获取实时监控失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 35 行）：`return ApiResponse.success(monitorData);`
  - Controller 返回（第 38 行）：`return ApiResponse.error("获取实时监控失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            AppointmentMonitorDTO monitorData = new AppointmentMonitorDTO();
            return ApiResponse.success(monitorData);
        } catch (Exception e) {
            return ApiResponse.error("获取实时监控失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 81. `GET /api/admin/pms/appointment/monitor/trend` — 获取趋势分析：获取预约趋势分析数据

- **接口标识**：`GET /api/admin/pms/appointment/monitor/trend`（Controller：`PmsAppointmentMonitorController.getTrendAnalysis`，`src/main/java/com/petshop/controller/api/pms/PmsAppointmentMonitorController.java:42`；方法头行 `45`）
- **模块/用途**：`pms`；获取趋势分析：获取预约趋势分析数据
- **返回类型**：`ApiResponse<AppointmentTrendDTO>`

**主要调用链**

- `PmsAppointmentMonitorController.getTrendAnalysis`（`src/main/java/com/petshop/controller/api/pms/PmsAppointmentMonitorController.java:45`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:appointment:monitor:trend')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsAppointmentMonitorController.getTrendAnalysis:56` 错误返回：`return ApiResponse.error("获取趋势分析失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 53 行）：`return ApiResponse.success(trendData);`
  - Controller 返回（第 56 行）：`return ApiResponse.error("获取趋势分析失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            AppointmentTrendDTO trendData = new AppointmentTrendDTO();
            return ApiResponse.success(trendData);
        } catch (Exception e) {
            return ApiResponse.error("获取趋势分析失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 82. `GET /api/admin/pms/appointment/monitor/rates` — 获取完成率/取消率：获取预约完成率和取消率统计

- **接口标识**：`GET /api/admin/pms/appointment/monitor/rates`（Controller：`PmsAppointmentMonitorController.getAppointmentRates`，`src/main/java/com/petshop/controller/api/pms/PmsAppointmentMonitorController.java:60`；方法头行 `63`）
- **模块/用途**：`pms`；获取完成率/取消率：获取预约完成率和取消率统计
- **返回类型**：`ApiResponse<AppointmentRateDTO>`

**主要调用链**

- `PmsAppointmentMonitorController.getAppointmentRates`（`src/main/java/com/petshop/controller/api/pms/PmsAppointmentMonitorController.java:63`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:appointment:monitor:rates')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsAppointmentMonitorController.getAppointmentRates:74` 错误返回：`return ApiResponse.error("获取完成率/取消率失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 71 行）：`return ApiResponse.success(rateData);`
  - Controller 返回（第 74 行）：`return ApiResponse.error("获取完成率/取消率失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            AppointmentRateDTO rateData = new AppointmentRateDTO();
            return ApiResponse.success(rateData);
        } catch (Exception e) {
            return ApiResponse.error("获取完成率/取消率失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 83. `GET /api/admin/pms/appointment/overview` — 获取概览数据：获取预约全局概览数据

- **接口标识**：`GET /api/admin/pms/appointment/overview`（Controller：`PmsAppointmentOverviewController.getAppointmentOverview`，`src/main/java/com/petshop/controller/api/pms/PmsAppointmentOverviewController.java:27`；方法头行 `30`）
- **模块/用途**：`pms`；获取概览数据：获取预约全局概览数据
- **返回类型**：`ApiResponse<AppointmentOverviewDTO>`

**主要调用链**

- `PmsAppointmentOverviewController.getAppointmentOverview`（`src/main/java/com/petshop/controller/api/pms/PmsAppointmentOverviewController.java:30`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:appointment:overview')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsAppointmentOverviewController.getAppointmentOverview:41` 错误返回：`return ApiResponse.error("获取概览数据失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 38 行）：`return ApiResponse.success(overviewData);`
  - Controller 返回（第 41 行）：`return ApiResponse.error("获取概览数据失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            AppointmentOverviewDTO overviewData = new AppointmentOverviewDTO();
            return ApiResponse.success(overviewData);
        } catch (Exception e) {
            return ApiResponse.error("获取概览数据失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 84. `GET /api/admin/pms/appointment/statistics` — 获取统计数据：获取预约详细统计数据

- **接口标识**：`GET /api/admin/pms/appointment/statistics`（Controller：`PmsAppointmentOverviewController.getAppointmentStatistics`，`src/main/java/com/petshop/controller/api/pms/PmsAppointmentOverviewController.java:45`；方法头行 `48`）
- **模块/用途**：`pms`；获取统计数据：获取预约详细统计数据
- **返回类型**：`ApiResponse<AppointmentStatisticsDTO>`

**主要调用链**

- `PmsAppointmentOverviewController.getAppointmentStatistics`（`src/main/java/com/petshop/controller/api/pms/PmsAppointmentOverviewController.java:48`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:appointment:statistics')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsAppointmentOverviewController.getAppointmentStatistics:59` 错误返回：`return ApiResponse.error("获取统计数据失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 56 行）：`return ApiResponse.success(statisticsData);`
  - Controller 返回（第 59 行）：`return ApiResponse.error("获取统计数据失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            AppointmentStatisticsDTO statisticsData = new AppointmentStatisticsDTO();
            return ApiResponse.success(statisticsData);
        } catch (Exception e) {
            return ApiResponse.error("获取统计数据失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 85. `POST /api/admin/pms/appointment/export` — 导出预约数据：导出预约数据为 Excel 文件

- **接口标识**：`POST /api/admin/pms/appointment/export`（Controller：`PmsAppointmentOverviewController.exportAppointmentData`，`src/main/java/com/petshop/controller/api/pms/PmsAppointmentOverviewController.java:63`；方法头行 `66`）
- **模块/用途**：`pms`；导出预约数据：导出预约数据为 Excel 文件
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `PmsAppointmentOverviewController.exportAppointmentData`（`src/main/java/com/petshop/controller/api/pms/PmsAppointmentOverviewController.java:66`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:appointment:export')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsAppointmentOverviewController.exportAppointmentData:75` 错误返回：`return ApiResponse.error("导出数据失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 72 行）：`return ApiResponse.success(downloadUrl);`
  - Controller 返回（第 75 行）：`return ApiResponse.error("导出数据失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            String downloadUrl = "https://example.com/export/appointments.xlsx";
            return ApiResponse.success(downloadUrl);
        } catch (Exception e) {
            return ApiResponse.error("导出数据失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 86. `GET /api/admin/pms/dashboard/stats` — 获取首页统计数据：获取 PMS 系统首页的综合统计数据

- **接口标识**：`GET /api/admin/pms/dashboard/stats`（Controller：`PmsDashboardController.getDashboardStats`，`src/main/java/com/petshop/controller/api/pms/PmsDashboardController.java:26`；方法头行 `29`）
- **模块/用途**：`pms`；获取首页统计数据：获取 PMS 系统首页的综合统计数据
- **返回类型**：`ApiResponse<PmsDashboardStatsDTO>`

**主要调用链**

- `PmsDashboardController.getDashboardStats`（`src/main/java/com/petshop/controller/api/pms/PmsDashboardController.java:29`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:dashboard:view')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsDashboardController.getDashboardStats:82` 错误返回：`return ApiResponse.error("获取首页统计数据失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 79 行）：`return ApiResponse.success(stats);`
  - Controller 返回（第 82 行）：`return ApiResponse.error("获取首页统计数据失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            PmsDashboardStatsDTO stats = PmsDashboardStatsDTO.builder()
                    .serviceItemStats(PmsDashboardStatsDTO.ServiceItemStats.builder()
                            .totalServiceItems(0)
                            .activeServiceItems(0)
                            .pendingAuditItems(0)
                            .newItemsThisMonth(0)
                            .build())
                    .appointmentStats(PmsDashboardStatsDTO.AppointmentStats.builder()
                            .totalAppointments(0)
                            .todayAppointments(0)
                            .pendingAppointments(0)
                            .exceptionAppointments(0)
                            .completionRate(0.0)
                            .satisfactionRate(0.0)
                            .build())
                    .merchantStats(PmsDashboardStatsDTO.MerchantStats.builder()
                            .totalMerchants(0)
                            .activeMerchants(0)
                            .pendingAuditMerchants(0)
                            .newMerchantsThisMonth(0)
                            .build())
                    .qualityStats(PmsDashboardStatsDTO.QualityStats.builder()
                            .totalQualityChecks(0)
    // …（已截断，共 50 行，其余见源码）
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 87. `GET /api/admin/pms/dashboard/service-items/trend` — 获取服务项目趋势：获取服务项目数量变化趋势

- **接口标识**：`GET /api/admin/pms/dashboard/service-items/trend`（Controller：`PmsDashboardController.getServiceItemTrend`，`src/main/java/com/petshop/controller/api/pms/PmsDashboardController.java:86`；方法头行 `89`）
- **模块/用途**：`pms`；获取服务项目趋势：获取服务项目数量变化趋势
- **返回类型**：`ApiResponse<Object>`

**主要调用链**

- `PmsDashboardController.getServiceItemTrend`（`src/main/java/com/petshop/controller/api/pms/PmsDashboardController.java:89`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:dashboard:view')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsDashboardController.getServiceItemTrend:97` 错误返回：`return ApiResponse.error("获取服务项目趋势失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 94 行）：`return ApiResponse.success(List.of());`
  - Controller 返回（第 97 行）：`return ApiResponse.error("获取服务项目趋势失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success(List.of());
        } catch (Exception e) {
            return ApiResponse.error("获取服务项目趋势失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 88. `GET /api/admin/pms/dashboard/appointments/trend` — 获取预约趋势：获取预约数量变化趋势

- **接口标识**：`GET /api/admin/pms/dashboard/appointments/trend`（Controller：`PmsDashboardController.getAppointmentTrend`，`src/main/java/com/petshop/controller/api/pms/PmsDashboardController.java:101`；方法头行 `104`）
- **模块/用途**：`pms`；获取预约趋势：获取预约数量变化趋势
- **返回类型**：`ApiResponse<Object>`

**主要调用链**

- `PmsDashboardController.getAppointmentTrend`（`src/main/java/com/petshop/controller/api/pms/PmsDashboardController.java:104`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:dashboard:view')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsDashboardController.getAppointmentTrend:112` 错误返回：`return ApiResponse.error("获取预约趋势失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 109 行）：`return ApiResponse.success(List.of());`
  - Controller 返回（第 112 行）：`return ApiResponse.error("获取预约趋势失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success(List.of());
        } catch (Exception e) {
            return ApiResponse.error("获取预约趋势失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 89. `GET /api/admin/pms/dashboard/revenue/trend` — 获取营收趋势：获取营收变化趋势

- **接口标识**：`GET /api/admin/pms/dashboard/revenue/trend`（Controller：`PmsDashboardController.getRevenueTrend`，`src/main/java/com/petshop/controller/api/pms/PmsDashboardController.java:116`；方法头行 `119`）
- **模块/用途**：`pms`；获取营收趋势：获取营收变化趋势
- **返回类型**：`ApiResponse<Object>`

**主要调用链**

- `PmsDashboardController.getRevenueTrend`（`src/main/java/com/petshop/controller/api/pms/PmsDashboardController.java:119`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:dashboard:view')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsDashboardController.getRevenueTrend:127` 错误返回：`return ApiResponse.error("获取营收趋势失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 124 行）：`return ApiResponse.success(List.of());`
  - Controller 返回（第 127 行）：`return ApiResponse.error("获取营收趋势失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success(List.of());
        } catch (Exception e) {
            return ApiResponse.error("获取营收趋势失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 90. `GET /api/admin/pms/dashboard/quality/trend` — 获取质量趋势：获取服务质量评分变化趋势

- **接口标识**：`GET /api/admin/pms/dashboard/quality/trend`（Controller：`PmsDashboardController.getQualityTrend`，`src/main/java/com/petshop/controller/api/pms/PmsDashboardController.java:131`；方法头行 `134`）
- **模块/用途**：`pms`；获取质量趋势：获取服务质量评分变化趋势
- **返回类型**：`ApiResponse<Object>`

**主要调用链**

- `PmsDashboardController.getQualityTrend`（`src/main/java/com/petshop/controller/api/pms/PmsDashboardController.java:134`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:dashboard:view')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsDashboardController.getQualityTrend:142` 错误返回：`return ApiResponse.error("获取质量趋势失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 139 行）：`return ApiResponse.success(List.of());`
  - Controller 返回（第 142 行）：`return ApiResponse.error("获取质量趋势失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success(List.of());
        } catch (Exception e) {
            return ApiResponse.error("获取质量趋势失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 91. `GET /api/admin/pms/dashboard/merchant/ranking` — 获取商家排名：获取商家综合排名

- **接口标识**：`GET /api/admin/pms/dashboard/merchant/ranking`（Controller：`PmsDashboardController.getMerchantRanking`，`src/main/java/com/petshop/controller/api/pms/PmsDashboardController.java:146`；方法头行 `149`）
- **模块/用途**：`pms`；获取商家排名：获取商家综合排名
- **返回类型**：`ApiResponse<Object>`

**主要调用链**

- `PmsDashboardController.getMerchantRanking`（`src/main/java/com/petshop/controller/api/pms/PmsDashboardController.java:149`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:dashboard:view')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsDashboardController.getMerchantRanking:158` 错误返回：`return ApiResponse.error("获取商家排名失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 155 行）：`return ApiResponse.success(List.of());`
  - Controller 返回（第 158 行）：`return ApiResponse.error("获取商家排名失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success(List.of());
        } catch (Exception e) {
            return ApiResponse.error("获取商家排名失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 92. `GET /api/admin/pms/dashboard/notifications` — 获取待办通知：获取 PMS 系统待办事项通知

- **接口标识**：`GET /api/admin/pms/dashboard/notifications`（Controller：`PmsDashboardController.getDashboardNotifications`，`src/main/java/com/petshop/controller/api/pms/PmsDashboardController.java:162`；方法头行 `165`）
- **模块/用途**：`pms`；获取待办通知：获取 PMS 系统待办事项通知
- **返回类型**：`ApiResponse<Object>`

**主要调用链**

- `PmsDashboardController.getDashboardNotifications`（`src/main/java/com/petshop/controller/api/pms/PmsDashboardController.java:165`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:dashboard:view')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsDashboardController.getDashboardNotifications:173` 错误返回：`return ApiResponse.error("获取待办通知失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 170 行）：`return ApiResponse.success(List.of());`
  - Controller 返回（第 173 行）：`return ApiResponse.error("获取待办通知失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success(List.of());
        } catch (Exception e) {
            return ApiResponse.error("获取待办通知失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 93. `GET /api/admin/pms/service/suggestions` — 获取建议列表：获取服务优化建议列表

- **接口标识**：`GET /api/admin/pms/service/suggestions`（Controller：`PmsImprovementSuggestionController.getSuggestionList`，`src/main/java/com/petshop/controller/api/pms/PmsImprovementSuggestionController.java:25`；方法头行 `28`）
- **模块/用途**：`pms`；获取建议列表：获取服务优化建议列表
- **返回类型**：`ApiResponse<List<ImprovementSuggestionDTO>>`

**主要调用链**

- `PmsImprovementSuggestionController.getSuggestionList`（`src/main/java/com/petshop/controller/api/pms/PmsImprovementSuggestionController.java:28`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:suggestion:list')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsImprovementSuggestionController.getSuggestionList:40` 错误返回：`return ApiResponse.error("获取建议列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 37 行）：`return ApiResponse.success(suggestionList);`
  - Controller 返回（第 40 行）：`return ApiResponse.error("获取建议列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<ImprovementSuggestionDTO> suggestionList = List.of();
            return ApiResponse.success(suggestionList);
        } catch (Exception e) {
            return ApiResponse.error("获取建议列表失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 94. `GET /api/admin/pms/service/suggestions/{id}` — 获取建议详情：获取指定优化建议的详细信息

- **接口标识**：`GET /api/admin/pms/service/suggestions/{id}`（Controller：`PmsImprovementSuggestionController.getSuggestionDetail`，`src/main/java/com/petshop/controller/api/pms/PmsImprovementSuggestionController.java:44`；方法头行 `47`）
- **模块/用途**：`pms`；获取建议详情：获取指定优化建议的详细信息
- **返回类型**：`ApiResponse<ImprovementSuggestionDTO>`

**主要调用链**

- `PmsImprovementSuggestionController.getSuggestionDetail`（`src/main/java/com/petshop/controller/api/pms/PmsImprovementSuggestionController.java:47`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:suggestion:detail')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsImprovementSuggestionController.getSuggestionDetail:56` 错误返回：`return ApiResponse.error("获取建议详情失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 53 行）：`return ApiResponse.success(suggestionDetail);`
  - Controller 返回（第 56 行）：`return ApiResponse.error("获取建议详情失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ImprovementSuggestionDTO suggestionDetail = new ImprovementSuggestionDTO();
            return ApiResponse.success(suggestionDetail);
        } catch (Exception e) {
            return ApiResponse.error("获取建议详情失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 95. `POST /api/admin/pms/service/suggestions/{id}/handle` — 处理建议：处理指定的优化建议

- **接口标识**：`POST /api/admin/pms/service/suggestions/{id}/handle`（Controller：`PmsImprovementSuggestionController.handleSuggestion`，`src/main/java/com/petshop/controller/api/pms/PmsImprovementSuggestionController.java:60`；方法头行 `63`）
- **模块/用途**：`pms`；处理建议：处理指定的优化建议
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PmsImprovementSuggestionController.handleSuggestion`（`src/main/java/com/petshop/controller/api/pms/PmsImprovementSuggestionController.java:63`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:suggestion:handle')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsImprovementSuggestionController.handleSuggestion:72` 错误返回：`return ApiResponse.error("处理建议失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 69 行）：`return ApiResponse.success("处理建议成功");`
  - Controller 返回（第 72 行）：`return ApiResponse.error("处理建议失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success("处理建议成功");
        } catch (Exception e) {
            return ApiResponse.error("处理建议失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 96. `GET /api/admin/pms/service/suggestions/statistics` — 获取建议统计：获取优化建议统计信息

- **接口标识**：`GET /api/admin/pms/service/suggestions/statistics`（Controller：`PmsImprovementSuggestionController.getSuggestionStatistics`，`src/main/java/com/petshop/controller/api/pms/PmsImprovementSuggestionController.java:76`；方法头行 `79`）
- **模块/用途**：`pms`；获取建议统计：获取优化建议统计信息
- **返回类型**：`ApiResponse<SuggestionStatisticsDTO>`

**主要调用链**

- `PmsImprovementSuggestionController.getSuggestionStatistics`（`src/main/java/com/petshop/controller/api/pms/PmsImprovementSuggestionController.java:79`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:suggestion:statistics')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsImprovementSuggestionController.getSuggestionStatistics:89` 错误返回：`return ApiResponse.error("获取建议统计失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 86 行）：`return ApiResponse.success(statistics);`
  - Controller 返回（第 89 行）：`return ApiResponse.error("获取建议统计失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            SuggestionStatisticsDTO statistics = new SuggestionStatisticsDTO();
            return ApiResponse.success(statistics);
        } catch (Exception e) {
            return ApiResponse.error("获取建议统计失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 97. `GET /api/admin/pms/projects` — 获取项目列表：获取运营项目列表

- **接口标识**：`GET /api/admin/pms/projects`（Controller：`PmsOperationProjectController.getProjectList`，`src/main/java/com/petshop/controller/api/pms/PmsOperationProjectController.java:28`；方法头行 `31`）
- **模块/用途**：`pms`；获取项目列表：获取运营项目列表
- **返回类型**：`ApiResponse<List<OperationProjectDTO>>`

**主要调用链**

- `PmsOperationProjectController.getProjectList`（`src/main/java/com/petshop/controller/api/pms/PmsOperationProjectController.java:31`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:project:list')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsOperationProjectController.getProjectList:45` 错误返回：`return ApiResponse.error("获取项目列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 42 行）：`return ApiResponse.success(projectList);`
  - Controller 返回（第 45 行）：`return ApiResponse.error("获取项目列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
                status, type, keyword, page, size);
        try {
            List<OperationProjectDTO> projectList = List.of();
            return ApiResponse.success(projectList);
        } catch (Exception e) {
            return ApiResponse.error("获取项目列表失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 98. `POST /api/admin/pms/projects` — 创建项目：创建新的运营项目

- **接口标识**：`POST /api/admin/pms/projects`（Controller：`PmsOperationProjectController.createProject`，`src/main/java/com/petshop/controller/api/pms/PmsOperationProjectController.java:49`；方法头行 `52`）
- **模块/用途**：`pms`；创建项目：创建新的运营项目
- **返回类型**：`ApiResponse<OperationProjectDTO>`

**主要调用链**

- `PmsOperationProjectController.createProject`（`src/main/java/com/petshop/controller/api/pms/PmsOperationProjectController.java:52`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:project:create')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsOperationProjectController.createProject:61` 错误返回：`return ApiResponse.error("创建项目失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 58 行）：`return ApiResponse.success(project);`
  - Controller 返回（第 61 行）：`return ApiResponse.error("创建项目失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            OperationProjectDTO project = new OperationProjectDTO();
            return ApiResponse.success(project);
        } catch (Exception e) {
            return ApiResponse.error("创建项目失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 99. `GET /api/admin/pms/projects/{id}` — 获取项目详情：获取指定运营项目的详细信息

- **接口标识**：`GET /api/admin/pms/projects/{id}`（Controller：`PmsOperationProjectController.getProjectDetail`，`src/main/java/com/petshop/controller/api/pms/PmsOperationProjectController.java:65`；方法头行 `68`）
- **模块/用途**：`pms`；获取项目详情：获取指定运营项目的详细信息
- **返回类型**：`ApiResponse<OperationProjectDTO>`

**主要调用链**

- `PmsOperationProjectController.getProjectDetail`（`src/main/java/com/petshop/controller/api/pms/PmsOperationProjectController.java:68`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:project:detail')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsOperationProjectController.getProjectDetail:77` 错误返回：`return ApiResponse.error("获取项目详情失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 74 行）：`return ApiResponse.success(projectDetail);`
  - Controller 返回（第 77 行）：`return ApiResponse.error("获取项目详情失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            OperationProjectDTO projectDetail = new OperationProjectDTO();
            return ApiResponse.success(projectDetail);
        } catch (Exception e) {
            return ApiResponse.error("获取项目详情失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 100. `PUT /api/admin/pms/projects/{id}` — 更新项目：更新运营项目信息

- **接口标识**：`PUT /api/admin/pms/projects/{id}`（Controller：`PmsOperationProjectController.updateProject`，`src/main/java/com/petshop/controller/api/pms/PmsOperationProjectController.java:81`；方法头行 `84`）
- **模块/用途**：`pms`；更新项目：更新运营项目信息
- **返回类型**：`ApiResponse<OperationProjectDTO>`

**主要调用链**

- `PmsOperationProjectController.updateProject`（`src/main/java/com/petshop/controller/api/pms/PmsOperationProjectController.java:84`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:project:update')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsOperationProjectController.updateProject:94` 错误返回：`return ApiResponse.error("更新项目失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 91 行）：`return ApiResponse.success(project);`
  - Controller 返回（第 94 行）：`return ApiResponse.error("更新项目失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            OperationProjectDTO project = new OperationProjectDTO();
            return ApiResponse.success(project);
        } catch (Exception e) {
            return ApiResponse.error("更新项目失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 101. `DELETE /api/admin/pms/projects/{id}` — 删除项目：删除指定的运营项目

- **接口标识**：`DELETE /api/admin/pms/projects/{id}`（Controller：`PmsOperationProjectController.deleteProject`，`src/main/java/com/petshop/controller/api/pms/PmsOperationProjectController.java:98`；方法头行 `101`）
- **模块/用途**：`pms`；删除项目：删除指定的运营项目
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PmsOperationProjectController.deleteProject`（`src/main/java/com/petshop/controller/api/pms/PmsOperationProjectController.java:101`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:project:delete')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsOperationProjectController.deleteProject:109` 错误返回：`return ApiResponse.error("删除项目失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 106 行）：`return ApiResponse.success("删除项目成功");`
  - Controller 返回（第 109 行）：`return ApiResponse.error("删除项目失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success("删除项目成功");
        } catch (Exception e) {
            return ApiResponse.error("删除项目失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 102. `GET /api/admin/pms/service/price-guides` — 获取定价列表：获取服务定价指导列表

- **接口标识**：`GET /api/admin/pms/service/price-guides`（Controller：`PmsPriceGuideController.getPriceGuideList`，`src/main/java/com/petshop/controller/api/pms/PmsPriceGuideController.java:25`；方法头行 `28`）
- **模块/用途**：`pms`；获取定价列表：获取服务定价指导列表
- **返回类型**：`ApiResponse<List<PriceGuideDTO>>`

**主要调用链**

- `PmsPriceGuideController.getPriceGuideList`（`src/main/java/com/petshop/controller/api/pms/PmsPriceGuideController.java:28`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:price:list')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsPriceGuideController.getPriceGuideList:40` 错误返回：`return ApiResponse.error("获取定价列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 37 行）：`return ApiResponse.success(priceGuideList);`
  - Controller 返回（第 40 行）：`return ApiResponse.error("获取定价列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<PriceGuideDTO> priceGuideList = List.of();
            return ApiResponse.success(priceGuideList);
        } catch (Exception e) {
            return ApiResponse.error("获取定价列表失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 103. `POST /api/admin/pms/service/price-guides` — 创建定价：创建新的服务定价指导

- **接口标识**：`POST /api/admin/pms/service/price-guides`（Controller：`PmsPriceGuideController.createPriceGuide`，`src/main/java/com/petshop/controller/api/pms/PmsPriceGuideController.java:44`；方法头行 `47`）
- **模块/用途**：`pms`；创建定价：创建新的服务定价指导
- **返回类型**：`ApiResponse<PriceGuideDTO>`

**主要调用链**

- `PmsPriceGuideController.createPriceGuide`（`src/main/java/com/petshop/controller/api/pms/PmsPriceGuideController.java:47`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:price:create')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsPriceGuideController.createPriceGuide:56` 错误返回：`return ApiResponse.error("创建定价失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 53 行）：`return ApiResponse.success(priceGuide);`
  - Controller 返回（第 56 行）：`return ApiResponse.error("创建定价失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            PriceGuideDTO priceGuide = new PriceGuideDTO();
            return ApiResponse.success(priceGuide);
        } catch (Exception e) {
            return ApiResponse.error("创建定价失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 104. `PUT /api/admin/pms/service/price-guides/{id}` — 更新定价：更新服务定价指导

- **接口标识**：`PUT /api/admin/pms/service/price-guides/{id}`（Controller：`PmsPriceGuideController.updatePriceGuide`，`src/main/java/com/petshop/controller/api/pms/PmsPriceGuideController.java:60`；方法头行 `63`）
- **模块/用途**：`pms`；更新定价：更新服务定价指导
- **返回类型**：`ApiResponse<PriceGuideDTO>`

**主要调用链**

- `PmsPriceGuideController.updatePriceGuide`（`src/main/java/com/petshop/controller/api/pms/PmsPriceGuideController.java:63`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:price:update')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsPriceGuideController.updatePriceGuide:73` 错误返回：`return ApiResponse.error("更新定价失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 70 行）：`return ApiResponse.success(priceGuide);`
  - Controller 返回（第 73 行）：`return ApiResponse.error("更新定价失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            PriceGuideDTO priceGuide = new PriceGuideDTO();
            return ApiResponse.success(priceGuide);
        } catch (Exception e) {
            return ApiResponse.error("更新定价失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 105. `DELETE /api/admin/pms/service/price-guides/{id}` — 删除定价：删除服务定价指导

- **接口标识**：`DELETE /api/admin/pms/service/price-guides/{id}`（Controller：`PmsPriceGuideController.deletePriceGuide`，`src/main/java/com/petshop/controller/api/pms/PmsPriceGuideController.java:77`；方法头行 `80`）
- **模块/用途**：`pms`；删除定价：删除服务定价指导
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PmsPriceGuideController.deletePriceGuide`（`src/main/java/com/petshop/controller/api/pms/PmsPriceGuideController.java:80`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:price:delete')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsPriceGuideController.deletePriceGuide:88` 错误返回：`return ApiResponse.error("删除定价失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 85 行）：`return ApiResponse.success("删除定价成功");`
  - Controller 返回（第 88 行）：`return ApiResponse.error("删除定价失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success("删除定价成功");
        } catch (Exception e) {
            return ApiResponse.error("删除定价失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 106. `GET /api/admin/pms/service/price-guides/statistics` — 获取价格统计：获取服务价格统计信息

- **接口标识**：`GET /api/admin/pms/service/price-guides/statistics`（Controller：`PmsPriceGuideController.getPriceStatistics`，`src/main/java/com/petshop/controller/api/pms/PmsPriceGuideController.java:92`；方法头行 `95`）
- **模块/用途**：`pms`；获取价格统计：获取服务价格统计信息
- **返回类型**：`ApiResponse<PriceStatisticsDTO>`

**主要调用链**

- `PmsPriceGuideController.getPriceStatistics`（`src/main/java/com/petshop/controller/api/pms/PmsPriceGuideController.java:95`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:price:statistics')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsPriceGuideController.getPriceStatistics:105` 错误返回：`return ApiResponse.error("获取价格统计失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 102 行）：`return ApiResponse.success(statistics);`
  - Controller 返回（第 105 行）：`return ApiResponse.error("获取价格统计失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            PriceStatisticsDTO statistics = new PriceStatisticsDTO();
            return ApiResponse.success(statistics);
        } catch (Exception e) {
            return ApiResponse.error("获取价格统计失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 107. `GET /api/admin/pms/projects/statistics` — 获取效果统计：获取运营项目效果统计数据

- **接口标识**：`GET /api/admin/pms/projects/statistics`（Controller：`PmsProjectStatisticsController.getProjectStatistics`，`src/main/java/com/petshop/controller/api/pms/PmsProjectStatisticsController.java:27`；方法头行 `30`）
- **模块/用途**：`pms`；获取效果统计：获取运营项目效果统计数据
- **返回类型**：`ApiResponse<ProjectStatisticsDTO>`

**主要调用链**

- `PmsProjectStatisticsController.getProjectStatistics`（`src/main/java/com/petshop/controller/api/pms/PmsProjectStatisticsController.java:30`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:project:statistics')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsProjectStatisticsController.getProjectStatistics:41` 错误返回：`return ApiResponse.error("获取效果统计失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 38 行）：`return ApiResponse.success(statisticsData);`
  - Controller 返回（第 41 行）：`return ApiResponse.error("获取效果统计失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ProjectStatisticsDTO statisticsData = new ProjectStatisticsDTO();
            return ApiResponse.success(statisticsData);
        } catch (Exception e) {
            return ApiResponse.error("获取效果统计失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 108. `GET /api/admin/pms/projects/{id}/report` — 获取项目报告：获取指定项目的详细报告

- **接口标识**：`GET /api/admin/pms/projects/{id}/report`（Controller：`PmsProjectStatisticsController.getProjectReport`，`src/main/java/com/petshop/controller/api/pms/PmsProjectStatisticsController.java:45`；方法头行 `48`）
- **模块/用途**：`pms`；获取项目报告：获取指定项目的详细报告
- **返回类型**：`ApiResponse<ProjectReportDTO>`

**主要调用链**

- `PmsProjectStatisticsController.getProjectReport`（`src/main/java/com/petshop/controller/api/pms/PmsProjectStatisticsController.java:48`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:project:report')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsProjectStatisticsController.getProjectReport:57` 错误返回：`return ApiResponse.error("获取项目报告失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 54 行）：`return ApiResponse.success(reportData);`
  - Controller 返回（第 57 行）：`return ApiResponse.error("获取项目报告失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ProjectReportDTO reportData = new ProjectReportDTO();
            return ApiResponse.success(reportData);
        } catch (Exception e) {
            return ApiResponse.error("获取项目报告失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 109. `POST /api/admin/pms/projects/export` — 导出报表：导出项目报表为 Excel 文件

- **接口标识**：`POST /api/admin/pms/projects/export`（Controller：`PmsProjectStatisticsController.exportProjectReport`，`src/main/java/com/petshop/controller/api/pms/PmsProjectStatisticsController.java:61`；方法头行 `64`）
- **模块/用途**：`pms`；导出报表：导出项目报表为 Excel 文件
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `PmsProjectStatisticsController.exportProjectReport`（`src/main/java/com/petshop/controller/api/pms/PmsProjectStatisticsController.java:64`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:project:export')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsProjectStatisticsController.exportProjectReport:73` 错误返回：`return ApiResponse.error("导出报表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 70 行）：`return ApiResponse.success(downloadUrl);`
  - Controller 返回（第 73 行）：`return ApiResponse.error("导出报表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            String downloadUrl = "https://example.com/export/projects.xlsx";
            return ApiResponse.success(downloadUrl);
        } catch (Exception e) {
            return ApiResponse.error("导出报表失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 110. `GET /api/admin/pms/projects/{projectId}/tasks` — 获取任务列表：获取指定项目的任务列表

- **接口标识**：`GET /api/admin/pms/projects/{projectId}/tasks`（Controller：`PmsProjectTaskController.getTaskList`，`src/main/java/com/petshop/controller/api/pms/PmsProjectTaskController.java:28`；方法头行 `31`）
- **模块/用途**：`pms`；获取任务列表：获取指定项目的任务列表
- **返回类型**：`ApiResponse<List<ProjectTaskDTO>>`

**主要调用链**

- `PmsProjectTaskController.getTaskList`（`src/main/java/com/petshop/controller/api/pms/PmsProjectTaskController.java:31`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:project:task:list')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsProjectTaskController.getTaskList:45` 错误返回：`return ApiResponse.error("获取任务列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 42 行）：`return ApiResponse.success(taskList);`
  - Controller 返回（第 45 行）：`return ApiResponse.error("获取任务列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
                projectId, status, assigneeId, page, size);
        try {
            List<ProjectTaskDTO> taskList = List.of();
            return ApiResponse.success(taskList);
        } catch (Exception e) {
            return ApiResponse.error("获取任务列表失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 111. `POST /api/admin/pms/projects/{projectId}/tasks` — 创建任务：为指定项目创建新任务

- **接口标识**：`POST /api/admin/pms/projects/{projectId}/tasks`（Controller：`PmsProjectTaskController.createTask`，`src/main/java/com/petshop/controller/api/pms/PmsProjectTaskController.java:49`；方法头行 `52`）
- **模块/用途**：`pms`；创建任务：为指定项目创建新任务
- **返回类型**：`ApiResponse<ProjectTaskDTO>`

**主要调用链**

- `PmsProjectTaskController.createTask`（`src/main/java/com/petshop/controller/api/pms/PmsProjectTaskController.java:52`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:project:task:create')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsProjectTaskController.createTask:62` 错误返回：`return ApiResponse.error("创建任务失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 59 行）：`return ApiResponse.success(task);`
  - Controller 返回（第 62 行）：`return ApiResponse.error("创建任务失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ProjectTaskDTO task = new ProjectTaskDTO();
            return ApiResponse.success(task);
        } catch (Exception e) {
            return ApiResponse.error("创建任务失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 112. `PUT /api/admin/pms/projects/tasks/{id}` — 更新任务：更新项目任务信息

- **接口标识**：`PUT /api/admin/pms/projects/tasks/{id}`（Controller：`PmsProjectTaskController.updateTask`，`src/main/java/com/petshop/controller/api/pms/PmsProjectTaskController.java:66`；方法头行 `69`）
- **模块/用途**：`pms`；更新任务：更新项目任务信息
- **返回类型**：`ApiResponse<ProjectTaskDTO>`

**主要调用链**

- `PmsProjectTaskController.updateTask`（`src/main/java/com/petshop/controller/api/pms/PmsProjectTaskController.java:69`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:project:task:update')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsProjectTaskController.updateTask:79` 错误返回：`return ApiResponse.error("更新任务失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 76 行）：`return ApiResponse.success(task);`
  - Controller 返回（第 79 行）：`return ApiResponse.error("更新任务失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ProjectTaskDTO task = new ProjectTaskDTO();
            return ApiResponse.success(task);
        } catch (Exception e) {
            return ApiResponse.error("更新任务失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 113. `DELETE /api/admin/pms/projects/tasks/{id}` — 删除任务：删除项目任务

- **接口标识**：`DELETE /api/admin/pms/projects/tasks/{id}`（Controller：`PmsProjectTaskController.deleteTask`，`src/main/java/com/petshop/controller/api/pms/PmsProjectTaskController.java:83`；方法头行 `86`）
- **模块/用途**：`pms`；删除任务：删除项目任务
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `PmsProjectTaskController.deleteTask`（`src/main/java/com/petshop/controller/api/pms/PmsProjectTaskController.java:86`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:project:task:delete')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsProjectTaskController.deleteTask:94` 错误返回：`return ApiResponse.error("删除任务失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 91 行）：`return ApiResponse.success("删除任务成功");`
  - Controller 返回（第 94 行）：`return ApiResponse.error("删除任务失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success("删除任务成功");
        } catch (Exception e) {
            return ApiResponse.error("删除任务失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 114. `GET /api/admin/pms/quality/control` — 获取质量检查列表：获取服务质量检查列表

- **接口标识**：`GET /api/admin/pms/quality/control`（Controller：`PmsQualityControlController.getQualityCheckList`，`src/main/java/com/petshop/controller/api/pms/PmsQualityControlController.java:27`；方法头行 `30`）
- **模块/用途**：`pms`；获取质量检查列表：获取服务质量检查列表
- **返回类型**：`ApiResponse<List<QualityMonitorDTO>>`

**主要调用链**

- `PmsQualityControlController.getQualityCheckList`（`src/main/java/com/petshop/controller/api/pms/PmsQualityControlController.java:30`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:quality:control:list')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsQualityControlController.getQualityCheckList:46` 错误返回：`return ApiResponse.error("获取质量检查列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 43 行）：`return ApiResponse.success(checkList);`
  - Controller 返回（第 46 行）：`return ApiResponse.error("获取质量检查列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
                merchantId, serviceId, status, startDate, endDate, page, size);
        try {
            List<QualityMonitorDTO> checkList = List.of();
            return ApiResponse.success(checkList);
        } catch (Exception e) {
            return ApiResponse.error("获取质量检查列表失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 115. `GET /api/admin/pms/quality/control/{id}` — 获取质量检查详情：获取指定质量检查的详细信息

- **接口标识**：`GET /api/admin/pms/quality/control/{id}`（Controller：`PmsQualityControlController.getQualityCheckDetail`，`src/main/java/com/petshop/controller/api/pms/PmsQualityControlController.java:50`；方法头行 `53`）
- **模块/用途**：`pms`；获取质量检查详情：获取指定质量检查的详细信息
- **返回类型**：`ApiResponse<QualityMonitorDTO>`

**主要调用链**

- `PmsQualityControlController.getQualityCheckDetail`（`src/main/java/com/petshop/controller/api/pms/PmsQualityControlController.java:53`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:quality:control:detail')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsQualityControlController.getQualityCheckDetail:62` 错误返回：`return ApiResponse.error("获取质量检查详情失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 59 行）：`return ApiResponse.success(checkDetail);`
  - Controller 返回（第 62 行）：`return ApiResponse.error("获取质量检查详情失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            QualityMonitorDTO checkDetail = new QualityMonitorDTO();
            return ApiResponse.success(checkDetail);
        } catch (Exception e) {
            return ApiResponse.error("获取质量检查详情失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 116. `POST /api/admin/pms/quality/control` — 创建质量检查：创建新的服务质量检查

- **接口标识**：`POST /api/admin/pms/quality/control`（Controller：`PmsQualityControlController.createQualityCheck`，`src/main/java/com/petshop/controller/api/pms/PmsQualityControlController.java:66`；方法头行 `69`）
- **模块/用途**：`pms`；创建质量检查：创建新的服务质量检查
- **返回类型**：`ApiResponse<QualityMonitorDTO>`

**主要调用链**

- `PmsQualityControlController.createQualityCheck`（`src/main/java/com/petshop/controller/api/pms/PmsQualityControlController.java:69`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:quality:control:create')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsQualityControlController.createQualityCheck:78` 错误返回：`return ApiResponse.error("创建质量检查失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 75 行）：`return ApiResponse.success(check);`
  - Controller 返回（第 78 行）：`return ApiResponse.error("创建质量检查失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            QualityMonitorDTO check = new QualityMonitorDTO();
            return ApiResponse.success(check);
        } catch (Exception e) {
            return ApiResponse.error("创建质量检查失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 117. `PUT /api/admin/pms/quality/control/{id}` — 更新质量检查：更新质量检查结果

- **接口标识**：`PUT /api/admin/pms/quality/control/{id}`（Controller：`PmsQualityControlController.updateQualityCheck`，`src/main/java/com/petshop/controller/api/pms/PmsQualityControlController.java:82`；方法头行 `85`）
- **模块/用途**：`pms`；更新质量检查：更新质量检查结果
- **返回类型**：`ApiResponse<QualityMonitorDTO>`

**主要调用链**

- `PmsQualityControlController.updateQualityCheck`（`src/main/java/com/petshop/controller/api/pms/PmsQualityControlController.java:85`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:quality:control:update')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsQualityControlController.updateQualityCheck:95` 错误返回：`return ApiResponse.error("更新质量检查失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 92 行）：`return ApiResponse.success(check);`
  - Controller 返回（第 95 行）：`return ApiResponse.error("更新质量检查失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            QualityMonitorDTO check = new QualityMonitorDTO();
            return ApiResponse.success(check);
        } catch (Exception e) {
            return ApiResponse.error("更新质量检查失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 118. `DELETE /api/admin/pms/quality/control/{id}` — 删除质量检查：删除指定的质量检查记录

- **接口标识**：`DELETE /api/admin/pms/quality/control/{id}`（Controller：`PmsQualityControlController.deleteQualityCheck`，`src/main/java/com/petshop/controller/api/pms/PmsQualityControlController.java:99`；方法头行 `102`）
- **模块/用途**：`pms`；删除质量检查：删除指定的质量检查记录
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PmsQualityControlController.deleteQualityCheck`（`src/main/java/com/petshop/controller/api/pms/PmsQualityControlController.java:102`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:quality:control:delete')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsQualityControlController.deleteQualityCheck:110` 错误返回：`return ApiResponse.error("删除质量检查失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 107 行）：`return ApiResponse.success("删除质量检查成功");`
  - Controller 返回（第 110 行）：`return ApiResponse.error("删除质量检查失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success("删除质量检查成功");
        } catch (Exception e) {
            return ApiResponse.error("删除质量检查失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 119. `POST /api/admin/pms/quality/control/{id}/approve` — 审批质量检查：审批质量检查结果

- **接口标识**：`POST /api/admin/pms/quality/control/{id}/approve`（Controller：`PmsQualityControlController.approveQualityCheck`，`src/main/java/com/petshop/controller/api/pms/PmsQualityControlController.java:114`；方法头行 `117`）
- **模块/用途**：`pms`；审批质量检查：审批质量检查结果
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PmsQualityControlController.approveQualityCheck`（`src/main/java/com/petshop/controller/api/pms/PmsQualityControlController.java:117`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:quality:control:approve')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsQualityControlController.approveQualityCheck:126` 错误返回：`return ApiResponse.error("审批失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 123 行）：`return ApiResponse.success("审批成功");`
  - Controller 返回（第 126 行）：`return ApiResponse.error("审批失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success("审批成功");
        } catch (Exception e) {
            return ApiResponse.error("审批失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 120. `POST /api/admin/pms/quality/control/{id}/reject` — 驳回质量检查：驳回质量检查结果

- **接口标识**：`POST /api/admin/pms/quality/control/{id}/reject`（Controller：`PmsQualityControlController.rejectQualityCheck`，`src/main/java/com/petshop/controller/api/pms/PmsQualityControlController.java:130`；方法头行 `133`）
- **模块/用途**：`pms`；驳回质量检查：驳回质量检查结果
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PmsQualityControlController.rejectQualityCheck`（`src/main/java/com/petshop/controller/api/pms/PmsQualityControlController.java:133`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:quality:control:reject')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsQualityControlController.rejectQualityCheck:142` 错误返回：`return ApiResponse.error("驳回失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 139 行）：`return ApiResponse.success("驳回成功");`
  - Controller 返回（第 142 行）：`return ApiResponse.error("驳回失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success("驳回成功");
        } catch (Exception e) {
            return ApiResponse.error("驳回失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 121. `GET /api/admin/pms/quality/control/merchant/{merchantId}/summary` — 获取商家质量汇总：获取指定商家的质量检查汇总数据

- **接口标识**：`GET /api/admin/pms/quality/control/merchant/{merchantId}/summary`（Controller：`PmsQualityControlController.getMerchantQualitySummary`，`src/main/java/com/petshop/controller/api/pms/PmsQualityControlController.java:146`；方法头行 `149`）
- **模块/用途**：`pms`；获取商家质量汇总：获取指定商家的质量检查汇总数据
- **返回类型**：`ApiResponse<QualityMonitorDTO>`

**主要调用链**

- `PmsQualityControlController.getMerchantQualitySummary`（`src/main/java/com/petshop/controller/api/pms/PmsQualityControlController.java:149`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:quality:control:merchant-summary')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsQualityControlController.getMerchantQualitySummary:160` 错误返回：`return ApiResponse.error("获取商家质量汇总失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 157 行）：`return ApiResponse.success(summary);`
  - Controller 返回（第 160 行）：`return ApiResponse.error("获取商家质量汇总失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            QualityMonitorDTO summary = new QualityMonitorDTO();
            return ApiResponse.success(summary);
        } catch (Exception e) {
            return ApiResponse.error("获取商家质量汇总失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 122. `GET /api/admin/pms/quality/control/statistics` — 获取质量统计：获取服务质量统计数据

- **接口标识**：`GET /api/admin/pms/quality/control/statistics`（Controller：`PmsQualityControlController.getQualityStatistics`，`src/main/java/com/petshop/controller/api/pms/PmsQualityControlController.java:164`；方法头行 `167`）
- **模块/用途**：`pms`；获取质量统计：获取服务质量统计数据
- **返回类型**：`ApiResponse<QualityMonitorDTO>`

**主要调用链**

- `PmsQualityControlController.getQualityStatistics`（`src/main/java/com/petshop/controller/api/pms/PmsQualityControlController.java:167`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:quality:control:statistics')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsQualityControlController.getQualityStatistics:178` 错误返回：`return ApiResponse.error("获取质量统计失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 175 行）：`return ApiResponse.success(statistics);`
  - Controller 返回（第 178 行）：`return ApiResponse.error("获取质量统计失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            QualityMonitorDTO statistics = new QualityMonitorDTO();
            return ApiResponse.success(statistics);
        } catch (Exception e) {
            return ApiResponse.error("获取质量统计失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 123. `GET /api/admin/pms/quality/exceptions` — 获取异常列表：获取质量异常列表

- **接口标识**：`GET /api/admin/pms/quality/exceptions`（Controller：`PmsQualityExceptionController.getQualityExceptionList`，`src/main/java/com/petshop/controller/api/pms/PmsQualityExceptionController.java:28`；方法头行 `31`）
- **模块/用途**：`pms`；获取异常列表：获取质量异常列表
- **返回类型**：`ApiResponse<List<QualityExceptionDTO>>`

**主要调用链**

- `PmsQualityExceptionController.getQualityExceptionList`（`src/main/java/com/petshop/controller/api/pms/PmsQualityExceptionController.java:31`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:quality:exception:list')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsQualityExceptionController.getQualityExceptionList:45` 错误返回：`return ApiResponse.error("获取异常列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 42 行）：`return ApiResponse.success(exceptionList);`
  - Controller 返回（第 45 行）：`return ApiResponse.error("获取异常列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
                merchantId, type, status, page, size);
        try {
            List<QualityExceptionDTO> exceptionList = List.of();
            return ApiResponse.success(exceptionList);
        } catch (Exception e) {
            return ApiResponse.error("获取异常列表失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 124. `POST /api/admin/pms/quality/exceptions/{id}/handle` — 处理异常：处理指定的质量异常

- **接口标识**：`POST /api/admin/pms/quality/exceptions/{id}/handle`（Controller：`PmsQualityExceptionController.handleQualityException`，`src/main/java/com/petshop/controller/api/pms/PmsQualityExceptionController.java:49`；方法头行 `52`）
- **模块/用途**：`pms`；处理异常：处理指定的质量异常
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PmsQualityExceptionController.handleQualityException`（`src/main/java/com/petshop/controller/api/pms/PmsQualityExceptionController.java:52`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:quality:exception:handle')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsQualityExceptionController.handleQualityException:61` 错误返回：`return ApiResponse.error("处理异常失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 58 行）：`return ApiResponse.success("处理异常成功");`
  - Controller 返回（第 61 行）：`return ApiResponse.error("处理异常失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success("处理异常成功");
        } catch (Exception e) {
            return ApiResponse.error("处理异常失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 125. `GET /api/admin/pms/quality/scores` — 获取评分列表：获取服务质量评分列表

- **接口标识**：`GET /api/admin/pms/quality/scores`（Controller：`PmsQualityScoreController.getQualityScoreList`，`src/main/java/com/petshop/controller/api/pms/PmsQualityScoreController.java:28`；方法头行 `31`）
- **模块/用途**：`pms`；获取评分列表：获取服务质量评分列表
- **返回类型**：`ApiResponse<List<QualityScoreDTO>>`

**主要调用链**

- `PmsQualityScoreController.getQualityScoreList`（`src/main/java/com/petshop/controller/api/pms/PmsQualityScoreController.java:31`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:quality:score:list')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsQualityScoreController.getQualityScoreList:44` 错误返回：`return ApiResponse.error("获取评分列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 41 行）：`return ApiResponse.success(scoreList);`
  - Controller 返回（第 44 行）：`return ApiResponse.error("获取评分列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
                merchantId, dateRange, page, size);
        try {
            List<QualityScoreDTO> scoreList = List.of();
            return ApiResponse.success(scoreList);
        } catch (Exception e) {
            return ApiResponse.error("获取评分列表失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 126. `GET /api/admin/pms/quality/scores/trend` — 获取评分趋势：获取服务质量评分趋势数据

- **接口标识**：`GET /api/admin/pms/quality/scores/trend`（Controller：`PmsQualityScoreController.getQualityScoreTrend`，`src/main/java/com/petshop/controller/api/pms/PmsQualityScoreController.java:48`；方法头行 `51`）
- **模块/用途**：`pms`；获取评分趋势：获取服务质量评分趋势数据
- **返回类型**：`ApiResponse<QualityTrendDTO>`

**主要调用链**

- `PmsQualityScoreController.getQualityScoreTrend`（`src/main/java/com/petshop/controller/api/pms/PmsQualityScoreController.java:51`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:quality:score:trend')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsQualityScoreController.getQualityScoreTrend:61` 错误返回：`return ApiResponse.error("获取评分趋势失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 58 行）：`return ApiResponse.success(trendData);`
  - Controller 返回（第 61 行）：`return ApiResponse.error("获取评分趋势失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            QualityTrendDTO trendData = new QualityTrendDTO();
            return ApiResponse.success(trendData);
        } catch (Exception e) {
            return ApiResponse.error("获取评分趋势失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 127. `GET /api/admin/pms/quality/scores/ranking` — 获取评分排名：获取服务质量评分排名

- **接口标识**：`GET /api/admin/pms/quality/scores/ranking`（Controller：`PmsQualityScoreController.getQualityScoreRanking`，`src/main/java/com/petshop/controller/api/pms/PmsQualityScoreController.java:65`；方法头行 `68`）
- **模块/用途**：`pms`；获取评分排名：获取服务质量评分排名
- **返回类型**：`ApiResponse<List<QualityRankingDTO>>`

**主要调用链**

- `PmsQualityScoreController.getQualityScoreRanking`（`src/main/java/com/petshop/controller/api/pms/PmsQualityScoreController.java:68`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:quality:score:ranking')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsQualityScoreController.getQualityScoreRanking:78` 错误返回：`return ApiResponse.error("获取评分排名失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 75 行）：`return ApiResponse.success(rankingList);`
  - Controller 返回（第 78 行）：`return ApiResponse.error("获取评分排名失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<QualityRankingDTO> rankingList = List.of();
            return ApiResponse.success(rankingList);
        } catch (Exception e) {
            return ApiResponse.error("获取评分排名失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 128. `GET /api/admin/pms/resources/schedules` — 获取排班列表：获取资源排班列表

- **接口标识**：`GET /api/admin/pms/resources/schedules`（Controller：`PmsResourceScheduleController.getResourceSchedules`，`src/main/java/com/petshop/controller/api/pms/PmsResourceScheduleController.java:29`；方法头行 `32`）
- **模块/用途**：`pms`；获取排班列表：获取资源排班列表
- **返回类型**：`ApiResponse<List<ResourceScheduleDTO>>`

**主要调用链**

- `PmsResourceScheduleController.getResourceSchedules`（`src/main/java/com/petshop/controller/api/pms/PmsResourceScheduleController.java:32`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:resource:schedule:list')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsResourceScheduleController.getResourceSchedules:47` 错误返回：`return ApiResponse.error("获取排班列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 44 行）：`return ApiResponse.success(scheduleList);`
  - Controller 返回（第 47 行）：`return ApiResponse.error("获取排班列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
                merchantId, resourceType, startDate, endDate, page, size);
        try {
            List<ResourceScheduleDTO> scheduleList = List.of();
            return ApiResponse.success(scheduleList);
        } catch (Exception e) {
            return ApiResponse.error("获取排班列表失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 129. `POST /api/admin/pms/resources/schedules` — 创建排班：创建资源排班计划

- **接口标识**：`POST /api/admin/pms/resources/schedules`（Controller：`PmsResourceScheduleController.createResourceSchedule`，`src/main/java/com/petshop/controller/api/pms/PmsResourceScheduleController.java:51`；方法头行 `54`）
- **模块/用途**：`pms`；创建排班：创建资源排班计划
- **返回类型**：`ApiResponse<ResourceScheduleDTO>`

**主要调用链**

- `PmsResourceScheduleController.createResourceSchedule`（`src/main/java/com/petshop/controller/api/pms/PmsResourceScheduleController.java:54`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:resource:schedule:create')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsResourceScheduleController.createResourceSchedule:64` 错误返回：`return ApiResponse.error("创建排班失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 61 行）：`return ApiResponse.success(schedule);`
  - Controller 返回（第 64 行）：`return ApiResponse.error("创建排班失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
                request.getMerchantId(), request.getResourceType(), request.getScheduleDate());
        try {
            ResourceScheduleDTO schedule = new ResourceScheduleDTO();
            return ApiResponse.success(schedule);
        } catch (Exception e) {
            return ApiResponse.error("创建排班失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 130. `GET /api/admin/pms/resources/available` — 获取可用资源：获取可用资源列表

- **接口标识**：`GET /api/admin/pms/resources/available`（Controller：`PmsResourceScheduleController.getAvailableResources`，`src/main/java/com/petshop/controller/api/pms/PmsResourceScheduleController.java:68`；方法头行 `71`）
- **模块/用途**：`pms`；获取可用资源：获取可用资源列表
- **返回类型**：`ApiResponse<List<ResourceScheduleDTO>>`

**主要调用链**

- `PmsResourceScheduleController.getAvailableResources`（`src/main/java/com/petshop/controller/api/pms/PmsResourceScheduleController.java:71`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:resource:available')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsResourceScheduleController.getAvailableResources:82` 错误返回：`return ApiResponse.error("获取可用资源失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 79 行）：`return ApiResponse.success(availableResources);`
  - Controller 返回（第 82 行）：`return ApiResponse.error("获取可用资源失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<ResourceScheduleDTO> availableResources = List.of();
            return ApiResponse.success(availableResources);
        } catch (Exception e) {
            return ApiResponse.error("获取可用资源失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 131. `GET /api/admin/pms/resources/utilization` — 获取使用率分析：获取资源使用率分析数据

- **接口标识**：`GET /api/admin/pms/resources/utilization`（Controller：`PmsResourceScheduleController.getResourceUtilization`，`src/main/java/com/petshop/controller/api/pms/PmsResourceScheduleController.java:86`；方法头行 `89`）
- **模块/用途**：`pms`；获取使用率分析：获取资源使用率分析数据
- **返回类型**：`ApiResponse<ResourceUtilizationDTO>`

**主要调用链**

- `PmsResourceScheduleController.getResourceUtilization`（`src/main/java/com/petshop/controller/api/pms/PmsResourceScheduleController.java:89`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:resource:utilization')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsResourceScheduleController.getResourceUtilization:100` 错误返回：`return ApiResponse.error("获取使用率分析失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 97 行）：`return ApiResponse.success(utilizationData);`
  - Controller 返回（第 100 行）：`return ApiResponse.error("获取使用率分析失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ResourceUtilizationDTO utilizationData = new ResourceUtilizationDTO();
            return ApiResponse.success(utilizationData);
        } catch (Exception e) {
            return ApiResponse.error("获取使用率分析失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 132. `GET /api/admin/pms/quality/reviews` — 获取评价列表：获取服务质量评价列表

- **接口标识**：`GET /api/admin/pms/quality/reviews`（Controller：`PmsReviewSummaryController.getReviewList`，`src/main/java/com/petshop/controller/api/pms/PmsReviewSummaryController.java:29`；方法头行 `32`）
- **模块/用途**：`pms`；获取评价列表：获取服务质量评价列表
- **返回类型**：`ApiResponse<List<ReviewSummaryDTO>>`

**主要调用链**

- `PmsReviewSummaryController.getReviewList`（`src/main/java/com/petshop/controller/api/pms/PmsReviewSummaryController.java:32`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:quality:review:list')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsReviewSummaryController.getReviewList:46` 错误返回：`return ApiResponse.error("获取评价列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 43 行）：`return ApiResponse.success(reviewList);`
  - Controller 返回（第 46 行）：`return ApiResponse.error("获取评价列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
                merchantId, rating, status, page, size);
        try {
            List<ReviewSummaryDTO> reviewList = List.of();
            return ApiResponse.success(reviewList);
        } catch (Exception e) {
            return ApiResponse.error("获取评价列表失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 133. `GET /api/admin/pms/quality/reviews/analysis` — 获取评价分析：获取服务质量评价分析数据

- **接口标识**：`GET /api/admin/pms/quality/reviews/analysis`（Controller：`PmsReviewSummaryController.getReviewAnalysis`，`src/main/java/com/petshop/controller/api/pms/PmsReviewSummaryController.java:50`；方法头行 `53`）
- **模块/用途**：`pms`；获取评价分析：获取服务质量评价分析数据
- **返回类型**：`ApiResponse<ReviewAnalysisDTO>`

**主要调用链**

- `PmsReviewSummaryController.getReviewAnalysis`（`src/main/java/com/petshop/controller/api/pms/PmsReviewSummaryController.java:53`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:quality:review:analysis')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsReviewSummaryController.getReviewAnalysis:64` 错误返回：`return ApiResponse.error("获取评价分析失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 61 行）：`return ApiResponse.success(analysisData);`
  - Controller 返回（第 64 行）：`return ApiResponse.error("获取评价分析失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ReviewAnalysisDTO analysisData = new ReviewAnalysisDTO();
            return ApiResponse.success(analysisData);
        } catch (Exception e) {
            return ApiResponse.error("获取评价分析失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 134. `GET /api/admin/pms/quality/reviews/export` — 导出评价：导出服务质量评价数据

- **接口标识**：`GET /api/admin/pms/quality/reviews/export`（Controller：`PmsReviewSummaryController.exportReviewData`，`src/main/java/com/petshop/controller/api/pms/PmsReviewSummaryController.java:68`；方法头行 `71`）
- **模块/用途**：`pms`；导出评价：导出服务质量评价数据
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `PmsReviewSummaryController.exportReviewData`（`src/main/java/com/petshop/controller/api/pms/PmsReviewSummaryController.java:71`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:quality:review:export')")；request: @Validated。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsReviewSummaryController.exportReviewData:80` 错误返回：`return ApiResponse.error("导出评价失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 77 行）：`return ApiResponse.success(downloadUrl);`
  - Controller 返回（第 80 行）：`return ApiResponse.error("导出评价失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            String downloadUrl = "https://example.com/export/reviews.xlsx";
            return ApiResponse.success(downloadUrl);
        } catch (Exception e) {
            return ApiResponse.error("导出评价失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 135. `GET /api/admin/pms/service/audits` — 获取审核列表：获取待审核或已审核的服务列表

- **接口标识**：`GET /api/admin/pms/service/audits`（Controller：`PmsServiceAuditController.getAuditList`，`src/main/java/com/petshop/controller/api/pms/PmsServiceAuditController.java:28`；方法头行 `31`）
- **模块/用途**：`pms`；获取审核列表：获取待审核或已审核的服务列表
- **返回类型**：`ApiResponse<List<ServiceAuditDTO>>`

**主要调用链**

- `PmsServiceAuditController.getAuditList`（`src/main/java/com/petshop/controller/api/pms/PmsServiceAuditController.java:31`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:audit:list')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceAuditController.getAuditList:43` 错误返回：`return ApiResponse.error("获取审核列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 40 行）：`return ApiResponse.success(auditList);`
  - Controller 返回（第 43 行）：`return ApiResponse.error("获取审核列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<ServiceAuditDTO> auditList = List.of();
            return ApiResponse.success(auditList);
        } catch (Exception e) {
            return ApiResponse.error("获取审核列表失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 136. `GET /api/admin/pms/service/audits/{id}` — 获取审核详情：获取指定服务的审核详细信息

- **接口标识**：`GET /api/admin/pms/service/audits/{id}`（Controller：`PmsServiceAuditController.getAuditDetail`，`src/main/java/com/petshop/controller/api/pms/PmsServiceAuditController.java:47`；方法头行 `50`）
- **模块/用途**：`pms`；获取审核详情：获取指定服务的审核详细信息
- **返回类型**：`ApiResponse<ServiceAuditDTO>`

**主要调用链**

- `PmsServiceAuditController.getAuditDetail`（`src/main/java/com/petshop/controller/api/pms/PmsServiceAuditController.java:50`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:audit:detail')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceAuditController.getAuditDetail:59` 错误返回：`return ApiResponse.error("获取审核详情失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 56 行）：`return ApiResponse.success(auditDetail);`
  - Controller 返回（第 59 行）：`return ApiResponse.error("获取审核详情失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ServiceAuditDTO auditDetail = new ServiceAuditDTO();
            return ApiResponse.success(auditDetail);
        } catch (Exception e) {
            return ApiResponse.error("获取审核详情失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 137. `POST /api/admin/pms/service/audits/{id}/approve` — 审核通过：审核通过指定的服务

- **接口标识**：`POST /api/admin/pms/service/audits/{id}/approve`（Controller：`PmsServiceAuditController.approveAudit`，`src/main/java/com/petshop/controller/api/pms/PmsServiceAuditController.java:63`；方法头行 `66`）
- **模块/用途**：`pms`；审核通过：审核通过指定的服务
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PmsServiceAuditController.approveAudit`（`src/main/java/com/petshop/controller/api/pms/PmsServiceAuditController.java:66`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:audit:approve')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceAuditController.approveAudit:75` 错误返回：`return ApiResponse.error("审核通过失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 72 行）：`return ApiResponse.success("审核通过成功");`
  - Controller 返回（第 75 行）：`return ApiResponse.error("审核通过失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success("审核通过成功");
        } catch (Exception e) {
            return ApiResponse.error("审核通过失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 138. `POST /api/admin/pms/service/audits/{id}/reject` — 审核拒绝：审核拒绝指定的服务

- **接口标识**：`POST /api/admin/pms/service/audits/{id}/reject`（Controller：`PmsServiceAuditController.rejectAudit`，`src/main/java/com/petshop/controller/api/pms/PmsServiceAuditController.java:79`；方法头行 `82`）
- **模块/用途**：`pms`；审核拒绝：审核拒绝指定的服务
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PmsServiceAuditController.rejectAudit`（`src/main/java/com/petshop/controller/api/pms/PmsServiceAuditController.java:82`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:audit:reject')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceAuditController.rejectAudit:91` 错误返回：`return ApiResponse.error("审核拒绝失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 88 行）：`return ApiResponse.success("审核拒绝成功");`
  - Controller 返回（第 91 行）：`return ApiResponse.error("审核拒绝失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success("审核拒绝成功");
        } catch (Exception e) {
            return ApiResponse.error("审核拒绝失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 139. `GET /api/admin/pms/service/categories` — 获取分类列表：获取服务分类列表（树形结构）

- **接口标识**：`GET /api/admin/pms/service/categories`（Controller：`PmsServiceCategoryController.getCategoryList`，`src/main/java/com/petshop/controller/api/pms/PmsServiceCategoryController.java:28`；方法头行 `31`）
- **模块/用途**：`pms`；获取分类列表：获取服务分类列表（树形结构）
- **返回类型**：`ApiResponse<List<ServiceCategoryDTO>>`

**主要调用链**

- `PmsServiceCategoryController.getCategoryList`（`src/main/java/com/petshop/controller/api/pms/PmsServiceCategoryController.java:31`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:category:list')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceCategoryController.getCategoryList:41` 错误返回：`return ApiResponse.error("获取分类列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 38 行）：`return ApiResponse.success(categoryList);`
  - Controller 返回（第 41 行）：`return ApiResponse.error("获取分类列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<ServiceCategoryDTO> categoryList = List.of();
            return ApiResponse.success(categoryList);
        } catch (Exception e) {
            return ApiResponse.error("获取分类列表失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 140. `POST /api/admin/pms/service/categories` — 创建分类：创建新的服务分类

- **接口标识**：`POST /api/admin/pms/service/categories`（Controller：`PmsServiceCategoryController.createCategory`，`src/main/java/com/petshop/controller/api/pms/PmsServiceCategoryController.java:45`；方法头行 `48`）
- **模块/用途**：`pms`；创建分类：创建新的服务分类
- **返回类型**：`ApiResponse<ServiceCategoryDTO>`

**主要调用链**

- `PmsServiceCategoryController.createCategory`（`src/main/java/com/petshop/controller/api/pms/PmsServiceCategoryController.java:48`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:category:create')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceCategoryController.createCategory:57` 错误返回：`return ApiResponse.error("创建分类失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 54 行）：`return ApiResponse.success(category);`
  - Controller 返回（第 57 行）：`return ApiResponse.error("创建分类失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ServiceCategoryDTO category = new ServiceCategoryDTO();
            return ApiResponse.success(category);
        } catch (Exception e) {
            return ApiResponse.error("创建分类失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 141. `PUT /api/admin/pms/service/categories/{id}` — 更新分类：更新指定服务分类信息

- **接口标识**：`PUT /api/admin/pms/service/categories/{id}`（Controller：`PmsServiceCategoryController.updateCategory`，`src/main/java/com/petshop/controller/api/pms/PmsServiceCategoryController.java:61`；方法头行 `64`）
- **模块/用途**：`pms`；更新分类：更新指定服务分类信息
- **返回类型**：`ApiResponse<ServiceCategoryDTO>`

**主要调用链**

- `PmsServiceCategoryController.updateCategory`（`src/main/java/com/petshop/controller/api/pms/PmsServiceCategoryController.java:64`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:category:update')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceCategoryController.updateCategory:74` 错误返回：`return ApiResponse.error("更新分类失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 71 行）：`return ApiResponse.success(category);`
  - Controller 返回（第 74 行）：`return ApiResponse.error("更新分类失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ServiceCategoryDTO category = new ServiceCategoryDTO();
            return ApiResponse.success(category);
        } catch (Exception e) {
            return ApiResponse.error("更新分类失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 142. `DELETE /api/admin/pms/service/categories/{id}` — 删除分类：删除指定的服务分类

- **接口标识**：`DELETE /api/admin/pms/service/categories/{id}`（Controller：`PmsServiceCategoryController.deleteCategory`，`src/main/java/com/petshop/controller/api/pms/PmsServiceCategoryController.java:78`；方法头行 `81`）
- **模块/用途**：`pms`；删除分类：删除指定的服务分类
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PmsServiceCategoryController.deleteCategory`（`src/main/java/com/petshop/controller/api/pms/PmsServiceCategoryController.java:81`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:category:delete')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceCategoryController.deleteCategory:89` 错误返回：`return ApiResponse.error("删除分类失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 86 行）：`return ApiResponse.success("删除分类成功");`
  - Controller 返回（第 89 行）：`return ApiResponse.error("删除分类失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success("删除分类成功");
        } catch (Exception e) {
            return ApiResponse.error("删除分类失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 143. `PUT /api/admin/pms/service/categories/sort` — 分类排序：调整服务分类的排序顺序

- **接口标识**：`PUT /api/admin/pms/service/categories/sort`（Controller：`PmsServiceCategoryController.sortCategories`，`src/main/java/com/petshop/controller/api/pms/PmsServiceCategoryController.java:93`；方法头行 `96`）
- **模块/用途**：`pms`；分类排序：调整服务分类的排序顺序
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PmsServiceCategoryController.sortCategories`（`src/main/java/com/petshop/controller/api/pms/PmsServiceCategoryController.java:96`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:category:sort')")；categoryIds: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceCategoryController.sortCategories:104` 错误返回：`return ApiResponse.error("分类排序失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 101 行）：`return ApiResponse.success("分类排序成功");`
  - Controller 返回（第 104 行）：`return ApiResponse.error("分类排序失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success("分类排序成功");
        } catch (Exception e) {
            return ApiResponse.error("分类排序失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 144. `GET /api/admin/pms/service/quality/monitor` — 获取监控数据：获取服务质量实时监控数据

- **接口标识**：`GET /api/admin/pms/service/quality/monitor`（Controller：`PmsServiceQualityMonitorController.getQualityMonitor`，`src/main/java/com/petshop/controller/api/pms/PmsServiceQualityMonitorController.java:28`；方法头行 `31`）
- **模块/用途**：`pms`；获取监控数据：获取服务质量实时监控数据
- **返回类型**：`ApiResponse<QualityMonitorDTO>`

**主要调用链**

- `PmsServiceQualityMonitorController.getQualityMonitor`（`src/main/java/com/petshop/controller/api/pms/PmsServiceQualityMonitorController.java:31`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:quality:monitor')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceQualityMonitorController.getQualityMonitor:41` 错误返回：`return ApiResponse.error("获取监控数据失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 38 行）：`return ApiResponse.success(monitorData);`
  - Controller 返回（第 41 行）：`return ApiResponse.error("获取监控数据失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            QualityMonitorDTO monitorData = new QualityMonitorDTO();
            return ApiResponse.success(monitorData);
        } catch (Exception e) {
            return ApiResponse.error("获取监控数据失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 145. `GET /api/admin/pms/service/quality/trend` — 获取趋势分析：获取服务质量趋势分析数据

- **接口标识**：`GET /api/admin/pms/service/quality/trend`（Controller：`PmsServiceQualityMonitorController.getQualityTrend`，`src/main/java/com/petshop/controller/api/pms/PmsServiceQualityMonitorController.java:45`；方法头行 `48`）
- **模块/用途**：`pms`；获取趋势分析：获取服务质量趋势分析数据
- **返回类型**：`ApiResponse<QualityTrendDTO>`

**主要调用链**

- `PmsServiceQualityMonitorController.getQualityTrend`（`src/main/java/com/petshop/controller/api/pms/PmsServiceQualityMonitorController.java:48`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:quality:trend')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceQualityMonitorController.getQualityTrend:58` 错误返回：`return ApiResponse.error("获取趋势分析失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 55 行）：`return ApiResponse.success(trendData);`
  - Controller 返回（第 58 行）：`return ApiResponse.error("获取趋势分析失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            QualityTrendDTO trendData = new QualityTrendDTO();
            return ApiResponse.success(trendData);
        } catch (Exception e) {
            return ApiResponse.error("获取趋势分析失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 146. `GET /api/admin/pms/service/quality/alerts` — 获取预警列表：获取服务质量预警信息

- **接口标识**：`GET /api/admin/pms/service/quality/alerts`（Controller：`PmsServiceQualityMonitorController.getQualityAlerts`，`src/main/java/com/petshop/controller/api/pms/PmsServiceQualityMonitorController.java:62`；方法头行 `65`）
- **模块/用途**：`pms`；获取预警列表：获取服务质量预警信息
- **返回类型**：`ApiResponse<List<QualityAlertDTO>>`

**主要调用链**

- `PmsServiceQualityMonitorController.getQualityAlerts`（`src/main/java/com/petshop/controller/api/pms/PmsServiceQualityMonitorController.java:65`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:quality:alerts')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceQualityMonitorController.getQualityAlerts:77` 错误返回：`return ApiResponse.error("获取预警列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 74 行）：`return ApiResponse.success(alertList);`
  - Controller 返回（第 77 行）：`return ApiResponse.error("获取预警列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<QualityAlertDTO> alertList = List.of();
            return ApiResponse.success(alertList);
        } catch (Exception e) {
            return ApiResponse.error("获取预警列表失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 147. `GET /api/admin/pms/service/standards` — 获取标准列表：获取服务标准列表

- **接口标识**：`GET /api/admin/pms/service/standards`（Controller：`PmsServiceStandardController.getStandardList`，`src/main/java/com/petshop/controller/api/pms/PmsServiceStandardController.java:28`；方法头行 `31`）
- **模块/用途**：`pms`；获取标准列表：获取服务标准列表
- **返回类型**：`ApiResponse<List<ServiceStandardDTO>>`

**主要调用链**

- `PmsServiceStandardController.getStandardList`（`src/main/java/com/petshop/controller/api/pms/PmsServiceStandardController.java:31`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:standard:list')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceStandardController.getStandardList:43` 错误返回：`return ApiResponse.error("获取标准列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 40 行）：`return ApiResponse.success(standardList);`
  - Controller 返回（第 43 行）：`return ApiResponse.error("获取标准列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<ServiceStandardDTO> standardList = List.of();
            return ApiResponse.success(standardList);
        } catch (Exception e) {
            return ApiResponse.error("获取标准列表失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 148. `POST /api/admin/pms/service/standards` — 创建标准：创建新的服务标准

- **接口标识**：`POST /api/admin/pms/service/standards`（Controller：`PmsServiceStandardController.createStandard`，`src/main/java/com/petshop/controller/api/pms/PmsServiceStandardController.java:47`；方法头行 `50`）
- **模块/用途**：`pms`；创建标准：创建新的服务标准
- **返回类型**：`ApiResponse<ServiceStandardDTO>`

**主要调用链**

- `PmsServiceStandardController.createStandard`（`src/main/java/com/petshop/controller/api/pms/PmsServiceStandardController.java:50`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:standard:create')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceStandardController.createStandard:59` 错误返回：`return ApiResponse.error("创建标准失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 56 行）：`return ApiResponse.success(standard);`
  - Controller 返回（第 59 行）：`return ApiResponse.error("创建标准失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ServiceStandardDTO standard = new ServiceStandardDTO();
            return ApiResponse.success(standard);
        } catch (Exception e) {
            return ApiResponse.error("创建标准失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 149. `PUT /api/admin/pms/service/standards/{id}` — 更新标准：更新指定服务标准

- **接口标识**：`PUT /api/admin/pms/service/standards/{id}`（Controller：`PmsServiceStandardController.updateStandard`，`src/main/java/com/petshop/controller/api/pms/PmsServiceStandardController.java:63`；方法头行 `66`）
- **模块/用途**：`pms`；更新标准：更新指定服务标准
- **返回类型**：`ApiResponse<ServiceStandardDTO>`

**主要调用链**

- `PmsServiceStandardController.updateStandard`（`src/main/java/com/petshop/controller/api/pms/PmsServiceStandardController.java:66`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:standard:update')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceStandardController.updateStandard:76` 错误返回：`return ApiResponse.error("更新标准失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 73 行）：`return ApiResponse.success(standard);`
  - Controller 返回（第 76 行）：`return ApiResponse.error("更新标准失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ServiceStandardDTO standard = new ServiceStandardDTO();
            return ApiResponse.success(standard);
        } catch (Exception e) {
            return ApiResponse.error("更新标准失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 150. `DELETE /api/admin/pms/service/standards/{id}` — 删除标准：删除指定的服务标准

- **接口标识**：`DELETE /api/admin/pms/service/standards/{id}`（Controller：`PmsServiceStandardController.deleteStandard`，`src/main/java/com/petshop/controller/api/pms/PmsServiceStandardController.java:80`；方法头行 `83`）
- **模块/用途**：`pms`；删除标准：删除指定的服务标准
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PmsServiceStandardController.deleteStandard`（`src/main/java/com/petshop/controller/api/pms/PmsServiceStandardController.java:83`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:standard:delete')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceStandardController.deleteStandard:91` 错误返回：`return ApiResponse.error("删除标准失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 88 行）：`return ApiResponse.success("删除标准成功");`
  - Controller 返回（第 91 行）：`return ApiResponse.error("删除标准失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success("删除标准成功");
        } catch (Exception e) {
            return ApiResponse.error("删除标准失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 151. `POST /api/admin/pms/service/standards/{id}/publish` — 发布标准：发布服务标准

- **接口标识**：`POST /api/admin/pms/service/standards/{id}/publish`（Controller：`PmsServiceStandardController.publishStandard`，`src/main/java/com/petshop/controller/api/pms/PmsServiceStandardController.java:95`；方法头行 `98`）
- **模块/用途**：`pms`；发布标准：发布服务标准
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PmsServiceStandardController.publishStandard`（`src/main/java/com/petshop/controller/api/pms/PmsServiceStandardController.java:98`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:standard:publish')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceStandardController.publishStandard:106` 错误返回：`return ApiResponse.error("发布标准失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 103 行）：`return ApiResponse.success("发布标准成功");`
  - Controller 返回（第 106 行）：`return ApiResponse.error("发布标准失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success("发布标准成功");
        } catch (Exception e) {
            return ApiResponse.error("发布标准失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 152. `POST /api/admin/pms/service/standards/{id}/archive` — 归档标准：归档服务标准

- **接口标识**：`POST /api/admin/pms/service/standards/{id}/archive`（Controller：`PmsServiceStandardController.archiveStandard`，`src/main/java/com/petshop/controller/api/pms/PmsServiceStandardController.java:110`；方法头行 `113`）
- **模块/用途**：`pms`；归档标准：归档服务标准
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PmsServiceStandardController.archiveStandard`（`src/main/java/com/petshop/controller/api/pms/PmsServiceStandardController.java:113`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:standard:archive')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceStandardController.archiveStandard:121` 错误返回：`return ApiResponse.error("归档标准失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 118 行）：`return ApiResponse.success("归档标准成功");`
  - Controller 返回（第 121 行）：`return ApiResponse.error("归档标准失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success("归档标准成功");
        } catch (Exception e) {
            return ApiResponse.error("归档标准失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 153. `GET /api/admin/pms/service/trainings` — 获取培训列表：获取服务培训列表

- **接口标识**：`GET /api/admin/pms/service/trainings`（Controller：`PmsServiceTrainingController.getTrainingList`，`src/main/java/com/petshop/controller/api/pms/PmsServiceTrainingController.java:28`；方法头行 `31`）
- **模块/用途**：`pms`；获取培训列表：获取服务培训列表
- **返回类型**：`ApiResponse<List<ServiceTrainingDTO>>`

**主要调用链**

- `PmsServiceTrainingController.getTrainingList`（`src/main/java/com/petshop/controller/api/pms/PmsServiceTrainingController.java:31`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:training:list')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceTrainingController.getTrainingList:45` 错误返回：`return ApiResponse.error("获取培训列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 42 行）：`return ApiResponse.success(trainingList);`
  - Controller 返回（第 45 行）：`return ApiResponse.error("获取培训列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
                status, type, keyword, page, size);
        try {
            List<ServiceTrainingDTO> trainingList = List.of();
            return ApiResponse.success(trainingList);
        } catch (Exception e) {
            return ApiResponse.error("获取培训列表失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 154. `GET /api/admin/pms/service/trainings/{id}` — 获取培训详情：获取指定培训的详细信息

- **接口标识**：`GET /api/admin/pms/service/trainings/{id}`（Controller：`PmsServiceTrainingController.getTrainingDetail`，`src/main/java/com/petshop/controller/api/pms/PmsServiceTrainingController.java:49`；方法头行 `52`）
- **模块/用途**：`pms`；获取培训详情：获取指定培训的详细信息
- **返回类型**：`ApiResponse<ServiceTrainingDTO>`

**主要调用链**

- `PmsServiceTrainingController.getTrainingDetail`（`src/main/java/com/petshop/controller/api/pms/PmsServiceTrainingController.java:52`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:training:detail')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceTrainingController.getTrainingDetail:61` 错误返回：`return ApiResponse.error("获取培训详情失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 58 行）：`return ApiResponse.success(trainingDetail);`
  - Controller 返回（第 61 行）：`return ApiResponse.error("获取培训详情失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ServiceTrainingDTO trainingDetail = new ServiceTrainingDTO();
            return ApiResponse.success(trainingDetail);
        } catch (Exception e) {
            return ApiResponse.error("获取培训详情失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 155. `POST /api/admin/pms/service/trainings` — 创建培训：创建新的服务培训

- **接口标识**：`POST /api/admin/pms/service/trainings`（Controller：`PmsServiceTrainingController.createTraining`，`src/main/java/com/petshop/controller/api/pms/PmsServiceTrainingController.java:65`；方法头行 `68`）
- **模块/用途**：`pms`；创建培训：创建新的服务培训
- **返回类型**：`ApiResponse<ServiceTrainingDTO>`

**主要调用链**

- `PmsServiceTrainingController.createTraining`（`src/main/java/com/petshop/controller/api/pms/PmsServiceTrainingController.java:68`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:training:create')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceTrainingController.createTraining:77` 错误返回：`return ApiResponse.error("创建培训失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 74 行）：`return ApiResponse.success(training);`
  - Controller 返回（第 77 行）：`return ApiResponse.error("创建培训失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ServiceTrainingDTO training = new ServiceTrainingDTO();
            return ApiResponse.success(training);
        } catch (Exception e) {
            return ApiResponse.error("创建培训失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 156. `PUT /api/admin/pms/service/trainings/{id}` — 更新培训：更新服务培训信息

- **接口标识**：`PUT /api/admin/pms/service/trainings/{id}`（Controller：`PmsServiceTrainingController.updateTraining`，`src/main/java/com/petshop/controller/api/pms/PmsServiceTrainingController.java:81`；方法头行 `84`）
- **模块/用途**：`pms`；更新培训：更新服务培训信息
- **返回类型**：`ApiResponse<ServiceTrainingDTO>`

**主要调用链**

- `PmsServiceTrainingController.updateTraining`（`src/main/java/com/petshop/controller/api/pms/PmsServiceTrainingController.java:84`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:training:update')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceTrainingController.updateTraining:94` 错误返回：`return ApiResponse.error("更新培训失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 91 行）：`return ApiResponse.success(training);`
  - Controller 返回（第 94 行）：`return ApiResponse.error("更新培训失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ServiceTrainingDTO training = new ServiceTrainingDTO();
            return ApiResponse.success(training);
        } catch (Exception e) {
            return ApiResponse.error("更新培训失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 157. `DELETE /api/admin/pms/service/trainings/{id}` — 删除培训：删除指定的服务培训

- **接口标识**：`DELETE /api/admin/pms/service/trainings/{id}`（Controller：`PmsServiceTrainingController.deleteTraining`，`src/main/java/com/petshop/controller/api/pms/PmsServiceTrainingController.java:98`；方法头行 `101`）
- **模块/用途**：`pms`；删除培训：删除指定的服务培训
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PmsServiceTrainingController.deleteTraining`（`src/main/java/com/petshop/controller/api/pms/PmsServiceTrainingController.java:101`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:training:delete')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceTrainingController.deleteTraining:109` 错误返回：`return ApiResponse.error("删除培训失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 106 行）：`return ApiResponse.success("删除培训成功");`
  - Controller 返回（第 109 行）：`return ApiResponse.error("删除培训失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success("删除培训成功");
        } catch (Exception e) {
            return ApiResponse.error("删除培训失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 158. `POST /api/admin/pms/service/trainings/{id}/publish` — 发布培训：发布服务培训

- **接口标识**：`POST /api/admin/pms/service/trainings/{id}/publish`（Controller：`PmsServiceTrainingController.publishTraining`，`src/main/java/com/petshop/controller/api/pms/PmsServiceTrainingController.java:113`；方法头行 `116`）
- **模块/用途**：`pms`；发布培训：发布服务培训
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PmsServiceTrainingController.publishTraining`（`src/main/java/com/petshop/controller/api/pms/PmsServiceTrainingController.java:116`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:training:publish')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceTrainingController.publishTraining:124` 错误返回：`return ApiResponse.error("发布培训失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 121 行）：`return ApiResponse.success("发布培训成功");`
  - Controller 返回（第 124 行）：`return ApiResponse.error("发布培训失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success("发布培训成功");
        } catch (Exception e) {
            return ApiResponse.error("发布培训失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 159. `POST /api/admin/pms/service/trainings/{id}/cancel` — 取消培训：取消服务培训

- **接口标识**：`POST /api/admin/pms/service/trainings/{id}/cancel`（Controller：`PmsServiceTrainingController.cancelTraining`，`src/main/java/com/petshop/controller/api/pms/PmsServiceTrainingController.java:128`；方法头行 `131`）
- **模块/用途**：`pms`；取消培训：取消服务培训
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PmsServiceTrainingController.cancelTraining`（`src/main/java/com/petshop/controller/api/pms/PmsServiceTrainingController.java:131`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:training:cancel')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceTrainingController.cancelTraining:139` 错误返回：`return ApiResponse.error("取消培训失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 136 行）：`return ApiResponse.success("取消培训成功");`
  - Controller 返回（第 139 行）：`return ApiResponse.error("取消培训失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success("取消培训成功");
        } catch (Exception e) {
            return ApiResponse.error("取消培训失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 160. `GET /api/admin/pms/service/trainings/{id}/participants` — 获取参训人员列表：获取培训的参训人员列表

- **接口标识**：`GET /api/admin/pms/service/trainings/{id}/participants`（Controller：`PmsServiceTrainingController.getParticipants`，`src/main/java/com/petshop/controller/api/pms/PmsServiceTrainingController.java:143`；方法头行 `146`）
- **模块/用途**：`pms`；获取参训人员列表：获取培训的参训人员列表
- **返回类型**：`ApiResponse<List<TrainingRecordDTO>>`

**主要调用链**

- `PmsServiceTrainingController.getParticipants`（`src/main/java/com/petshop/controller/api/pms/PmsServiceTrainingController.java:146`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:training:participants')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsServiceTrainingController.getParticipants:157` 错误返回：`return ApiResponse.error("获取参训人员列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 154 行）：`return ApiResponse.success(participants);`
  - Controller 返回（第 157 行）：`return ApiResponse.error("获取参训人员列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<TrainingRecordDTO> participants = List.of();
            return ApiResponse.success(participants);
        } catch (Exception e) {
            return ApiResponse.error("获取参训人员列表失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 161. `GET /api/admin/pms/quality/optimizations` — 获取优化建议：获取质量标准优化建议列表

- **接口标识**：`GET /api/admin/pms/quality/optimizations`（Controller：`PmsStandardOptimizeController.getOptimizationSuggestions`，`src/main/java/com/petshop/controller/api/pms/PmsStandardOptimizeController.java:28`；方法头行 `31`）
- **模块/用途**：`pms`；获取优化建议：获取质量标准优化建议列表
- **返回类型**：`ApiResponse<List<StandardOptimizationDTO>>`

**主要调用链**

- `PmsStandardOptimizeController.getOptimizationSuggestions`（`src/main/java/com/petshop/controller/api/pms/PmsStandardOptimizeController.java:31`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:quality:optimization:list')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsStandardOptimizeController.getOptimizationSuggestions:43` 错误返回：`return ApiResponse.error("获取优化建议失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 40 行）：`return ApiResponse.success(optimizationList);`
  - Controller 返回（第 43 行）：`return ApiResponse.error("获取优化建议失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<StandardOptimizationDTO> optimizationList = List.of();
            return ApiResponse.success(optimizationList);
        } catch (Exception e) {
            return ApiResponse.error("获取优化建议失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 162. `PUT /api/admin/pms/quality/standards/{id}` — 更新标准：更新服务质量标准

- **接口标识**：`PUT /api/admin/pms/quality/standards/{id}`（Controller：`PmsStandardOptimizeController.updateQualityStandard`，`src/main/java/com/petshop/controller/api/pms/PmsStandardOptimizeController.java:47`；方法头行 `50`）
- **模块/用途**：`pms`；更新标准：更新服务质量标准
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PmsStandardOptimizeController.updateQualityStandard`（`src/main/java/com/petshop/controller/api/pms/PmsStandardOptimizeController.java:50`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:quality:standard:update')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsStandardOptimizeController.updateQualityStandard:59` 错误返回：`return ApiResponse.error("更新标准失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 56 行）：`return ApiResponse.success("更新标准成功");`
  - Controller 返回（第 59 行）：`return ApiResponse.error("更新标准失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success("更新标准成功");
        } catch (Exception e) {
            return ApiResponse.error("更新标准失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 163. `GET /api/admin/pms/training/records` — 获取培训记录列表：获取培训记录列表

- **接口标识**：`GET /api/admin/pms/training/records`（Controller：`PmsTrainingRecordController.getTrainingRecordList`，`src/main/java/com/petshop/controller/api/pms/PmsTrainingRecordController.java:29`；方法头行 `32`）
- **模块/用途**：`pms`；获取培训记录列表：获取培训记录列表
- **返回类型**：`ApiResponse<List<TrainingRecordDTO>>`

**主要调用链**

- `PmsTrainingRecordController.getTrainingRecordList`（`src/main/java/com/petshop/controller/api/pms/PmsTrainingRecordController.java:32`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:training:record:list')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsTrainingRecordController.getTrainingRecordList:47` 错误返回：`return ApiResponse.error("获取培训记录列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 44 行）：`return ApiResponse.success(recordList);`
  - Controller 返回（第 47 行）：`return ApiResponse.error("获取培训记录列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
                trainingId, merchantId, attendanceStatus, passStatus, page, size);
        try {
            List<TrainingRecordDTO> recordList = List.of();
            return ApiResponse.success(recordList);
        } catch (Exception e) {
            return ApiResponse.error("获取培训记录列表失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 164. `GET /api/admin/pms/training/records/{id}` — 获取培训记录详情：获取指定培训记录的详细信息

- **接口标识**：`GET /api/admin/pms/training/records/{id}`（Controller：`PmsTrainingRecordController.getTrainingRecordDetail`，`src/main/java/com/petshop/controller/api/pms/PmsTrainingRecordController.java:51`；方法头行 `54`）
- **模块/用途**：`pms`；获取培训记录详情：获取指定培训记录的详细信息
- **返回类型**：`ApiResponse<TrainingRecordDTO>`

**主要调用链**

- `PmsTrainingRecordController.getTrainingRecordDetail`（`src/main/java/com/petshop/controller/api/pms/PmsTrainingRecordController.java:54`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:training:record:detail')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsTrainingRecordController.getTrainingRecordDetail:63` 错误返回：`return ApiResponse.error("获取培训记录详情失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 60 行）：`return ApiResponse.success(recordDetail);`
  - Controller 返回（第 63 行）：`return ApiResponse.error("获取培训记录详情失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            TrainingRecordDTO recordDetail = new TrainingRecordDTO();
            return ApiResponse.success(recordDetail);
        } catch (Exception e) {
            return ApiResponse.error("获取培训记录详情失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 165. `PUT /api/admin/pms/training/records/{id}/score` — 录入培训成绩：录入培训考核成绩

- **接口标识**：`PUT /api/admin/pms/training/records/{id}/score`（Controller：`PmsTrainingRecordController.updateTrainingScore`，`src/main/java/com/petshop/controller/api/pms/PmsTrainingRecordController.java:67`；方法头行 `70`）
- **模块/用途**：`pms`；录入培训成绩：录入培训考核成绩
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PmsTrainingRecordController.updateTrainingScore`（`src/main/java/com/petshop/controller/api/pms/PmsTrainingRecordController.java:70`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:training:record:score')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsTrainingRecordController.updateTrainingScore:80` 错误返回：`return ApiResponse.error("录入成绩失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 77 行）：`return ApiResponse.success("录入成绩成功");`
  - Controller 返回（第 80 行）：`return ApiResponse.error("录入成绩失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success("录入成绩成功");
        } catch (Exception e) {
            return ApiResponse.error("录入成绩失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 166. `PUT /api/admin/pms/training/records/{id}/certificate` — 颁发证书：为培训合格人员颁发证书

- **接口标识**：`PUT /api/admin/pms/training/records/{id}/certificate`（Controller：`PmsTrainingRecordController.issueCertificate`，`src/main/java/com/petshop/controller/api/pms/PmsTrainingRecordController.java:84`；方法头行 `87`）
- **模块/用途**：`pms`；颁发证书：为培训合格人员颁发证书
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PmsTrainingRecordController.issueCertificate`（`src/main/java/com/petshop/controller/api/pms/PmsTrainingRecordController.java:87`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:training:record:certificate')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsTrainingRecordController.issueCertificate:97` 错误返回：`return ApiResponse.error("颁发证书失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 94 行）：`return ApiResponse.success("颁发证书成功");`
  - Controller 返回（第 97 行）：`return ApiResponse.error("颁发证书失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success("颁发证书成功");
        } catch (Exception e) {
            return ApiResponse.error("颁发证书失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 167. `POST /api/admin/pms/training/records/batch-import` — 批量导入记录：批量导入培训记录

- **接口标识**：`POST /api/admin/pms/training/records/batch-import`（Controller：`PmsTrainingRecordController.batchImportRecords`，`src/main/java/com/petshop/controller/api/pms/PmsTrainingRecordController.java:101`；方法头行 `104`）
- **模块/用途**：`pms`；批量导入记录：批量导入培训记录
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PmsTrainingRecordController.batchImportRecords`（`src/main/java/com/petshop/controller/api/pms/PmsTrainingRecordController.java:104`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:training:record:import')")；records: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsTrainingRecordController.batchImportRecords:112` 错误返回：`return ApiResponse.error("批量导入失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 109 行）：`return ApiResponse.success("批量导入成功");`
  - Controller 返回（第 112 行）：`return ApiResponse.error("批量导入失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success("批量导入成功");
        } catch (Exception e) {
            return ApiResponse.error("批量导入失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 168. `GET /api/admin/pms/training/records/merchant/{merchantId}` — 获取商家培训记录：获取指定商家的所有培训记录

- **接口标识**：`GET /api/admin/pms/training/records/merchant/{merchantId}`（Controller：`PmsTrainingRecordController.getMerchantTrainingRecords`，`src/main/java/com/petshop/controller/api/pms/PmsTrainingRecordController.java:116`；方法头行 `119`）
- **模块/用途**：`pms`；获取商家培训记录：获取指定商家的所有培训记录
- **返回类型**：`ApiResponse<List<TrainingRecordDTO>>`

**主要调用链**

- `PmsTrainingRecordController.getMerchantTrainingRecords`（`src/main/java/com/petshop/controller/api/pms/PmsTrainingRecordController.java:119`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:training:record:merchant')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsTrainingRecordController.getMerchantTrainingRecords:130` 错误返回：`return ApiResponse.error("获取商家培训记录失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 127 行）：`return ApiResponse.success(records);`
  - Controller 返回（第 130 行）：`return ApiResponse.error("获取商家培训记录失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<TrainingRecordDTO> records = List.of();
            return ApiResponse.success(records);
        } catch (Exception e) {
            return ApiResponse.error("获取商家培训记录失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 169. `GET /api/admin/pms/training/records/participant/{participantId}` — 获取人员培训记录：获取指定人员的所有培训记录

- **接口标识**：`GET /api/admin/pms/training/records/participant/{participantId}`（Controller：`PmsTrainingRecordController.getParticipantTrainingRecords`，`src/main/java/com/petshop/controller/api/pms/PmsTrainingRecordController.java:134`；方法头行 `137`）
- **模块/用途**：`pms`；获取人员培训记录：获取指定人员的所有培训记录
- **返回类型**：`ApiResponse<List<TrainingRecordDTO>>`

**主要调用链**

- `PmsTrainingRecordController.getParticipantTrainingRecords`（`src/main/java/com/petshop/controller/api/pms/PmsTrainingRecordController.java:137`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:training:record:participant')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsTrainingRecordController.getParticipantTrainingRecords:148` 错误返回：`return ApiResponse.error("获取人员培训记录失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 145 行）：`return ApiResponse.success(records);`
  - Controller 返回（第 148 行）：`return ApiResponse.error("获取人员培训记录失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<TrainingRecordDTO> records = List.of();
            return ApiResponse.success(records);
        } catch (Exception e) {
            return ApiResponse.error("获取人员培训记录失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 170. `GET /api/admin/pms/service/violations` — 获取违规列表：获取服务违规记录列表

- **接口标识**：`GET /api/admin/pms/service/violations`（Controller：`PmsViolationRecordController.getViolationList`，`src/main/java/com/petshop/controller/api/pms/PmsViolationRecordController.java:29`；方法头行 `32`）
- **模块/用途**：`pms`；获取违规列表：获取服务违规记录列表
- **返回类型**：`ApiResponse<List<ViolationDTO>>`

**主要调用链**

- `PmsViolationRecordController.getViolationList`（`src/main/java/com/petshop/controller/api/pms/PmsViolationRecordController.java:32`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:violation:list')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsViolationRecordController.getViolationList:46` 错误返回：`return ApiResponse.error("获取违规列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 43 行）：`return ApiResponse.success(violationList);`
  - Controller 返回（第 46 行）：`return ApiResponse.error("获取违规列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
                merchantId, type, status, page, size);
        try {
            List<ViolationDTO> violationList = List.of();
            return ApiResponse.success(violationList);
        } catch (Exception e) {
            return ApiResponse.error("获取违规列表失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 171. `GET /api/admin/pms/service/violations/{id}` — 获取违规详情：获取指定违规记录的详细信息

- **接口标识**：`GET /api/admin/pms/service/violations/{id}`（Controller：`PmsViolationRecordController.getViolationDetail`，`src/main/java/com/petshop/controller/api/pms/PmsViolationRecordController.java:50`；方法头行 `53`）
- **模块/用途**：`pms`；获取违规详情：获取指定违规记录的详细信息
- **返回类型**：`ApiResponse<ViolationDTO>`

**主要调用链**

- `PmsViolationRecordController.getViolationDetail`（`src/main/java/com/petshop/controller/api/pms/PmsViolationRecordController.java:53`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:violation:detail')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsViolationRecordController.getViolationDetail:62` 错误返回：`return ApiResponse.error("获取违规详情失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 59 行）：`return ApiResponse.success(violationDetail);`
  - Controller 返回（第 62 行）：`return ApiResponse.error("获取违规详情失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ViolationDTO violationDetail = new ViolationDTO();
            return ApiResponse.success(violationDetail);
        } catch (Exception e) {
            return ApiResponse.error("获取违规详情失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 172. `POST /api/admin/pms/service/violations/{id}/handle` — 处理违规：处理指定的违规记录

- **接口标识**：`POST /api/admin/pms/service/violations/{id}/handle`（Controller：`PmsViolationRecordController.handleViolation`，`src/main/java/com/petshop/controller/api/pms/PmsViolationRecordController.java:66`；方法头行 `69`）
- **模块/用途**：`pms`；处理违规：处理指定的违规记录
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PmsViolationRecordController.handleViolation`（`src/main/java/com/petshop/controller/api/pms/PmsViolationRecordController.java:69`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:violation:handle')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsViolationRecordController.handleViolation:78` 错误返回：`return ApiResponse.error("处理违规失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 75 行）：`return ApiResponse.success("处理违规成功");`
  - Controller 返回（第 78 行）：`return ApiResponse.error("处理违规失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            return ApiResponse.success("处理违规成功");
        } catch (Exception e) {
            return ApiResponse.error("处理违规失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 173. `GET /api/admin/pms/service/violations/statistics` — 获取违规统计：获取违规记录统计信息

- **接口标识**：`GET /api/admin/pms/service/violations/statistics`（Controller：`PmsViolationRecordController.getViolationStatistics`，`src/main/java/com/petshop/controller/api/pms/PmsViolationRecordController.java:82`；方法头行 `85`）
- **模块/用途**：`pms`；获取违规统计：获取违规记录统计信息
- **返回类型**：`ApiResponse<ViolationStatisticsDTO>`

**主要调用链**

- `PmsViolationRecordController.getViolationStatistics`（`src/main/java/com/petshop/controller/api/pms/PmsViolationRecordController.java:85`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAuthority('admin:pms:service:violation:statistics')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PmsViolationRecordController.getViolationStatistics:95` 错误返回：`return ApiResponse.error("获取违规统计失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 92 行）：`return ApiResponse.success(statistics);`
  - Controller 返回（第 95 行）：`return ApiResponse.error("获取违规统计失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ViolationStatisticsDTO statistics = new ViolationStatisticsDTO();
            return ApiResponse.success(statistics);
        } catch (Exception e) {
            return ApiResponse.error("获取违规统计失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。