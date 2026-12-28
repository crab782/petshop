# platform（平台管理）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/platform-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

## 1. 范围与口径

- 本模块接口数：**93**（来自接口清单；相同 URL 不同 Method 分行；多路径映射分行）。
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
| Controller 数 | 7 |
| 接口数 | 93 |
| 有数据库读取的接口 | 55 |
| 有数据库写入（INSERT/UPDATE/DELETE）的接口 | 36 |
| 调用链带 @Transactional 的接口 | 37 |
| 调用链带缓存注解/缓存访问的接口 | 0 |
| 有第三方 HTTP/SDK 调用的接口 | 0 |
| 有事件发布/消息/WebSocket 推送的接口 | 0 |
| 调用链分析失败的接口 | 0 |

## 3. 接口调用链索引

| # | 接口 | Controller.方法 | 调用链摘要 | 数据表 | 事务 | 副作用 | 待确认项数 |
|---:|---|---|---|---|---|---|---:|
| 1 | `GET /api/admin/data-export/reviews` | `DataExportController.exportReviews` | DataExportController.exportReviews → ReviewService.searchReviews → ReviewService.findAll → 等 6 个方法 → ReviewMapper.selectPage[READ] | review | — | DB读 | 1 |
| 2 | `GET /api/admin/data-export/services` | `DataExportController.exportServices` | DataExportController.exportServices → PetServiceService.findByMerchantId → PetServiceService.findAll → 等 6 个方法 → PetServiceMapper.selectList[READ] | service | — | DB读 | 1 |
| 3 | `GET /api/admin/data-export/platform-surveys` | `DataExportController.exportPlatformSurveys` | DataExportController.exportPlatformSurveys → PlatformSatisfactionSurveyServiceImpl.listByStatus → PlatformSatisfactionSurveyServiceImpl.listByType → 等 6 个方法 | — | — | — | 1 |
| 4 | `GET /api/admin/data-export/crm-surveys` | `DataExportController.exportCrmSurveys` | DataExportController.exportCrmSurveys → CrmSatisfactionSurveyServiceImpl.listByStatus → CrmSatisfactionSurveyServiceImpl.listByDateRange → 等 5 个方法 | — | — | — | 1 |
| 5 | `GET /api/admin/data-export/appointments` | `DataExportController.exportAppointments` | DataExportController.exportAppointments → AppointmentService.findByMerchantId → AppointmentService.findByUserId → 等 7 个方法 → AppointmentMapper.selectList[READ] | appointment | — | DB读 | 1 |
| 6 | `GET /api/admin/data-export/merchant-details` | `DataExportController.exportMerchantDetails` | DataExportController.exportMerchantDetails → MerchantService.findById → MerchantService.findAll → 等 6 个方法 → MerchantMapper.selectById[READ] | merchant | — | DB读 | 1 |
| 7 | `GET /api/admin/data-export/products` | `DataExportController.exportProducts` | DataExportController.exportProducts → ProductServiceImpl.findByMerchantId → ProductServiceImpl.findAll → 等 6 个方法 | — | — | — | 1 |
| 8 | `GET /api/admin/data-export/users` | `DataExportController.exportUsers` | DataExportController.exportUsers → UserService.findAll → DataExportController.filterUserByKeyword → 等 5 个方法 → UserMapper.selectList[READ] | user | 有 | DB读 | 2 |
| 9 | `GET /api/admin/data-export/survey-responses` | `DataExportController.exportSurveyResponses` | DataExportController.exportSurveyResponses → PlatformSatisfactionSurveyServiceImpl.listResponsesBySurveyId → PlatformSatisfactionSurveyServiceImpl.listResponsesByUserId → 等 6 个方法 | — | — | — | 1 |
| 10 | `GET /api/admin/data-export/statistics` | `DataExportController.getExportStatistics` | DataExportController.getExportStatistics → ReviewService.findAll → PetServiceService.findAll → 等 9 个方法 → ReviewMapper.selectList[READ] | review、service、appointment、merchant、user | 有 | DB读 | 1 |
| 11 | `POST /api/v1/configs` | `ConfigCenterController.createConfig` | ConfigCenterController.createConfig → ConfigCenterServiceImpl.createConfig | — | — | — | 1 |
| 12 | `PUT /api/v1/configs/{id}` | `ConfigCenterController.updateConfig` | ConfigCenterController.updateConfig → ConfigCenterServiceImpl.updateConfig | — | — | — | 1 |
| 13 | `GET /api/v1/configs/{key}` | `ConfigCenterController.getConfig` | ConfigCenterController.getConfig → ConfigCenterServiceImpl.getConfigByKey | — | — | — | 1 |
| 14 | `GET /api/v1/configs/{key}/value` | `ConfigCenterController.getConfigValue` | ConfigCenterController.getConfigValue → ConfigCenterServiceImpl.getConfig | — | — | — | 1 |
| 15 | `GET /api/v1/configs/{id}/history` | `ConfigCenterController.getConfigHistory` | ConfigCenterController.getConfigHistory → ConfigCenterServiceImpl.getConfigHistory | — | — | — | 1 |
| 16 | `DELETE /api/v1/configs/{id}` | `ConfigCenterController.deleteConfig` | ConfigCenterController.deleteConfig → ConfigCenterServiceImpl.deleteConfig | — | — | — | 1 |
| 17 | `GET /api/v1/configs/module/{module}` | `ConfigCenterController.getConfigsByModule` | ConfigCenterController.getConfigsByModule → ConfigCenterServiceImpl.getConfigsByModule | — | — | — | 1 |
| 18 | `POST /api/v1/configs/query` | `ConfigCenterController.queryConfigs` | ConfigCenterController.queryConfigs → ConfigCenterServiceImpl.queryConfigs | — | — | — | 1 |
| 19 | `GET /api/v1/configs/detail/{id}` | `ConfigCenterController.getConfigById` | ConfigCenterController.getConfigById → ConfigCenterServiceImpl.getConfigById | — | — | — | 1 |
| 20 | `GET /api/admin/data/overview` | `DataStatisticsController.getOverview` | DataStatisticsController.getOverview → DataStatisticsController.isAdminAuthenticated → DataStatisticsServiceImpl.getOverview | — | — | — | 1 |
| 21 | `GET /api/admin/data/revenue` | `DataStatisticsController.getRevenueStats` | DataStatisticsController.getRevenueStats → DataStatisticsController.isAdminAuthenticated → DataStatisticsServiceImpl.getRevenueStats | — | — | — | 1 |
| 22 | `GET /api/admin/data/orders` | `DataStatisticsController.getOrderStats` | DataStatisticsController.getOrderStats → DataStatisticsController.isAdminAuthenticated → DataStatisticsServiceImpl.getOrderStats | — | — | — | 1 |
| 23 | `GET /api/admin/data/users` | `DataStatisticsController.getUserStats` | DataStatisticsController.getUserStats → DataStatisticsController.isAdminAuthenticated → DataStatisticsServiceImpl.getUserStats | — | — | — | 1 |
| 24 | `GET /api/admin/data/shops` | `DataStatisticsController.getShopStats` | DataStatisticsController.getShopStats → DataStatisticsController.isAdminAuthenticated → DataStatisticsServiceImpl.getShopStats | — | — | — | 1 |
| 25 | `GET /api/admin/data/products` | `DataStatisticsController.getProductStats` | DataStatisticsController.getProductStats → DataStatisticsController.isAdminAuthenticated → DataStatisticsServiceImpl.getProductStats | — | — | — | 1 |
| 26 | `POST /api/admin/data/export` | `DataStatisticsController.exportData` | DataStatisticsController.exportData → DataStatisticsController.isAdminAuthenticated → DataExportServiceImpl.exportData | — | — | — | 1 |
| 27 | `GET /api/admin/data/warnings` | `DataStatisticsController.getWarnings` | DataStatisticsController.getWarnings → DataStatisticsController.isAdminAuthenticated → DataWarningServiceImpl.getWarnings | — | — | — | 1 |
| 28 | `PUT /api/admin/data/warnings/{id}/handle` | `DataStatisticsController.handleWarning` | DataStatisticsController.handleWarning → DataStatisticsController.isAdminAuthenticated → DataWarningServiceImpl.handleWarning | — | — | — | 1 |
| 29 | `GET /api/admin/data/warnings/rules` | `DataStatisticsController.getWarningRules` | DataStatisticsController.getWarningRules → DataStatisticsController.isAdminAuthenticated → DataWarningServiceImpl.getWarningRules | — | — | — | 1 |
| 30 | `PUT /api/admin/data/warnings/rules` | `DataStatisticsController.updateWarningRule` | DataStatisticsController.updateWarningRule → DataStatisticsController.isAdminAuthenticated → DataWarningServiceImpl.updateWarningRule | — | — | — | 1 |
| 31 | `POST /api/admin/data/check/revenue` | `DataStatisticsController.checkRevenueAnomaly` | DataStatisticsController.checkRevenueAnomaly → DataStatisticsController.isAdminAuthenticated → DataWarningServiceImpl.checkRevenueAnomaly | — | — | — | 1 |
| 32 | `POST /api/admin/data/check/orders` | `DataStatisticsController.checkOrderAnomaly` | DataStatisticsController.checkOrderAnomaly → DataStatisticsController.isAdminAuthenticated → DataWarningServiceImpl.checkOrderAnomaly | — | — | — | 1 |
| 33 | `POST /api/admin/data/check/users` | `DataStatisticsController.checkUserAnomaly` | DataStatisticsController.checkUserAnomaly → DataStatisticsController.isAdminAuthenticated → DataWarningServiceImpl.checkUserAnomaly | — | — | — | 1 |
| 34 | `POST /api/admin/data/check/shops` | `DataStatisticsController.checkShopAnomaly` | DataStatisticsController.checkShopAnomaly → DataStatisticsController.isAdminAuthenticated → DataWarningServiceImpl.checkShopAnomaly | — | — | — | 1 |
| 35 | `POST /api/admin/data/check/products` | `DataStatisticsController.checkProductAnomaly` | DataStatisticsController.checkProductAnomaly → DataStatisticsController.isAdminAuthenticated → DataWarningServiceImpl.checkProductAnomaly | — | — | — | 1 |
| 36 | `GET /api/admin/operation/users` | `OperationController.getUsers` | OperationController.getUsers → OperationUserService.getUsers → OperationController.buildPageResult → OperationUserMapper.selectPage[READ] | operation_user | — | DB读 | 1 |
| 37 | `POST /api/admin/operation/users` | `OperationController.createUser` | OperationController.createUser → OperationController.getCurrentAdminId → OperationUserService.createUser → 等 4 个方法 → OperationUserMapper.existsByUsername[READ] | operation_user、operation_user_role | 有 | DB写、DB读 | 1 |
| 38 | `PUT /api/admin/operation/users/{id}` | `OperationController.updateUser` | OperationController.updateUser → OperationController.getCurrentAdminId → OperationUserService.updateUser → 等 5 个方法 → OperationUserMapper.selectById[READ] | operation_user、operation_user_role | 有 | DB写、DB读 | 1 |
| 39 | `DELETE /api/admin/operation/users/{id}` | `OperationController.deleteUser` | OperationController.deleteUser → OperationUserService.deleteUser → OperationUserMapper.deleteById[DELETE] | operation_user | 有 | DB写 | 1 |
| 40 | `PUT /api/admin/operation/users/{id}/status` | `OperationController.updateUserStatus` | OperationController.updateUserStatus → OperationUserService.updateUserStatus → OperationUserMapper.selectById[READ] | operation_user | 有 | DB写、DB读 | 1 |
| 41 | `GET /api/admin/operation/roles` | `OperationController.getRoles` | OperationController.getRoles → OperationRoleService.getRoles → OperationController.buildPageResult → OperationRoleMapper.selectPage[READ] | operation_role | — | DB读 | 1 |
| 42 | `POST /api/admin/operation/roles` | `OperationController.createRole` | OperationController.createRole → OperationController.getCurrentAdminId → OperationRoleService.createRole → 等 4 个方法 → OperationRoleMapper.existsByRoleCode[READ] | operation_role、operation_role_permission | 有 | DB写、DB读 | 1 |
| 43 | `PUT /api/admin/operation/roles/{id}` | `OperationController.updateRole` | OperationController.updateRole → OperationRoleService.updateRole → OperationRoleService.updateRolePermissions → 等 4 个方法 → OperationRoleMapper.selectById[READ] | operation_role、operation_role_permission | 有 | DB写、DB读 | 1 |
| 44 | `DELETE /api/admin/operation/roles/{id}` | `OperationController.deleteRole` | OperationController.deleteRole → OperationRoleService.deleteRole → OperationRoleMapper.deleteById[DELETE] | operation_role | 有 | DB写 | 1 |
| 45 | `PUT /api/admin/operation/roles/{id}/permissions` | `OperationController.updateRolePermissions` | OperationController.updateRolePermissions → OperationRoleService.updateRolePermissions → OperationRoleService.saveRolePermissions → OperationRolePermissionMapper.delete[DELETE] | operation_role_permission | 有 | DB写 | 1 |
| 46 | `GET /api/admin/operation/permissions` | `OperationController.getAllPermissions` | OperationController.getAllPermissions → OperationRoleService.getAllPermissions → OperationPermissionMapper.selectList[READ] | operation_permission | — | DB读 | 1 |
| 47 | `GET /api/admin/operation/attendance` | `OperationController.getAttendances` | OperationController.getAttendances → OperationAttendanceService.getAttendances → OperationController.buildPageResult → OperationAttendanceMapper.selectPage[READ] | operation_attendance | — | DB读 | 1 |
| 48 | `POST /api/admin/operation/attendance/clock` | `OperationController.clock` | OperationController.clock → OperationController.getCurrentAdminId → OperationAttendanceService.clockIn → OperationAttendanceMapper.selectOne[READ] | operation_attendance | 有 | DB写、DB读 | 1 |
| 49 | `GET /api/admin/operation/attendance/stats` | `OperationController.getAttendanceStats` | OperationController.getAttendanceStats → OperationAttendanceService.getStats → OperationAttendanceService.getAttendancesList → OperationAttendanceMapper.selectList[READ] | operation_attendance | — | DB读 | 1 |
| 50 | `GET /api/admin/operation/salary` | `OperationController.getSalaries` | OperationController.getSalaries → OperationSalaryService.getSalaries → OperationController.buildPageResult → OperationSalaryMapper.selectPage[READ] | operation_salary | — | DB读 | 1 |
| 51 | `POST /api/admin/operation/salary/calculate` | `OperationController.calculateSalary` | OperationController.calculateSalary → OperationSalaryService.calculateSalary → OperationSalaryService.getByUserIdAndMonth → OperationSalaryMapper.selectOne[READ] | operation_salary、operation_user | 有 | DB写、DB读 | 1 |
| 52 | `PUT /api/admin/operation/salary/settings` | `OperationController.updateSalarySettings` | OperationController.updateSalarySettings → OperationSalaryService.updateSalarySettings → OperationSalaryService.getByUserIdAndMonth → OperationSalaryMapper.selectOne[READ] | operation_salary、operation_user | 有 | DB写、DB读 | 1 |
| 53 | `PUT /api/admin/operation/salary/{id}/pay` | `OperationController.paySalary` | OperationController.paySalary → OperationSalaryService.paySalary → OperationSalaryMapper.selectById[READ] | operation_salary | 有 | DB写、DB读 | 1 |
| 54 | `GET /api/admin/operation/salary/stats` | `OperationController.getSalaryStats` | OperationController.getSalaryStats → OperationSalaryService.getStats → OperationSalaryMapper.selectList[READ] | operation_salary | — | DB读 | 1 |
| 55 | `GET /api/admin/operation/performance` | `OperationController.getPerformances` | OperationController.getPerformances → OperationPerformanceService.getPerformances → OperationController.buildPageResult → OperationPerformanceMapper.selectPage[READ] | operation_performance | — | DB读 | 1 |
| 56 | `POST /api/admin/operation/performance/evaluate` | `OperationController.evaluate` | OperationController.evaluate → OperationController.getCurrentAdminId → OperationPerformanceService.evaluate → 等 5 个方法 → OperationPerformanceMapper.selectOne[READ] | operation_performance、operation_user | 有 | DB写、DB读 | 1 |
| 57 | `PUT /api/admin/operation/performance/{id}/approve` | `OperationController.approvePerformance` | OperationController.approvePerformance → OperationPerformanceService.approve → OperationPerformanceMapper.selectById[READ] | operation_performance | 有 | DB写、DB读 | 1 |
| 58 | `GET /api/admin/operation/performance/kpi` | `OperationController.getKpiList` | OperationController.getKpiList | — | — | — | 1 |
| 59 | `PUT /api/admin/operation/performance/kpi` | `OperationController.setKpi` | OperationController.setKpi | — | — | — | 1 |
| 60 | `GET /api/admin/operation/performance/stats` | `OperationController.getPerformanceStats` | OperationController.getPerformanceStats → OperationPerformanceService.getStats → OperationPerformanceMapper.selectList[READ] | operation_performance | — | DB读 | 1 |
| 61 | `GET /api/admin/operation/users/{id}` | `OperationUserController.getUserDetail` | OperationUserController.getUserDetail → OperationUserService.findById → OperationUserService.getUserRoles → 等 4 个方法 → OperationUserMapper.selectById[READ] | operation_user、operation_user_role、operation_role | — | DB读 | 1 |
| 62 | `GET /api/admin/operation/users/me` | `OperationUserController.getCurrentUser` | OperationUserController.getCurrentUser → OperationUserController.getCurrentAdminId → OperationUserService.findById → 等 5 个方法 → OperationUserMapper.selectById[READ] | operation_user、operation_user_role、operation_role | — | DB读 | 1 |
| 63 | `GET /api/admin/platform/info` | `PlatformInfoController.getPlatformInfo` | PlatformInfoController.getPlatformInfo → PlatformInfoService.getPlatformInfo → SystemConfigMapper.selectById[READ] | system_config | — | DB写、DB读 | 1 |
| 64 | `PUT /api/admin/platform/info` | `PlatformInfoController.updatePlatformInfo` | PlatformInfoController.updatePlatformInfo → PlatformInfoService.updatePlatformInfo → SystemConfigMapper.selectById[READ] | system_config | 有 | DB写、DB读 | 1 |
| 65 | `POST /api/admin/platform/logo/upload` | `PlatformInfoController.uploadLogo` | PlatformInfoController.uploadLogo | — | — | — | 1 |
| 66 | `PUT /api/admin/platform/status` | `PlatformInfoController.updatePlatformStatus` | PlatformInfoController.updatePlatformStatus → PlatformInfoService.updatePlatformStatus → SystemConfigMapper.selectById[READ] | system_config | 有 | DB写、DB读 | 1 |
| 67 | `GET /api/admin/platform/announcements` | `PlatformInfoController.getAnnouncements` | PlatformInfoController.getAnnouncements → PlatformAnnouncementService.findAll → PlatformAnnouncementService.toDTO → AnnouncementMapper.selectList[READ] | announcement | — | DB读 | 1 |
| 68 | `POST /api/admin/platform/announcements` | `PlatformInfoController.createAnnouncement` | PlatformInfoController.createAnnouncement → PlatformInfoController.convertToMap → PlatformAnnouncementService.create → 等 4 个方法 → AnnouncementMapper.insert[INSERT] | announcement | 有 | DB写 | 1 |
| 69 | `PUT /api/admin/platform/announcements/{id}` | `PlatformInfoController.updateAnnouncement` | PlatformInfoController.updateAnnouncement → PlatformInfoController.convertToMap → PlatformAnnouncementService.update → 等 4 个方法 → AnnouncementMapper.selectById[READ] | announcement | 有 | DB写、DB读 | 1 |
| 70 | `DELETE /api/admin/platform/announcements/{id}` | `PlatformInfoController.deleteAnnouncement` | PlatformInfoController.deleteAnnouncement → PlatformAnnouncementService.delete → AnnouncementMapper.selectById[READ] | announcement | 有 | DB写、DB读 | 1 |
| 71 | `PUT /api/admin/platform/announcements/{id}/pin` | `PlatformInfoController.pinAnnouncement` | PlatformInfoController.pinAnnouncement → PlatformAnnouncementService.pin → PlatformInfoController.convertToMap → AnnouncementMapper.selectById[READ] | announcement | 有 | DB写、DB读 | 1 |
| 72 | `PUT /api/admin/platform/announcements/{id}/publish` | `PlatformInfoController.publishAnnouncement` | PlatformInfoController.publishAnnouncement → PlatformAnnouncementService.publish → PlatformInfoController.convertToMap → AnnouncementMapper.selectById[READ] | announcement | 有 | DB写、DB读 | 1 |
| 73 | `GET /api/admin/platform/rules` | `PlatformInfoController.getRules` | PlatformInfoController.getRules → PlatformRuleService.findAll → PlatformRuleMapper.selectList[READ] | platform_rule | — | DB读 | 1 |
| 74 | `PUT /api/admin/platform/rules/{type}` | `PlatformInfoController.updateRule` | PlatformInfoController.updateRule → PlatformRuleService.updateRule → PlatformRuleService.findByType → PlatformRuleMapper.selectOne[READ] | platform_rule | 有 | DB写、DB读 | 1 |
| 75 | `PUT /api/admin/platform/rules/{type}/publish` | `PlatformInfoController.publishRule` | PlatformInfoController.publishRule → PlatformRuleService.publishRule → PlatformRuleService.findByType → PlatformRuleMapper.selectOne[READ] | platform_rule | 有 | DB写、DB读 | 1 |
| 76 | `GET /api/admin/platform/settings` | `PlatformSettingController.getSettings` | PlatformSettingController.getSettings → PlatformSettingController.getCurrentUserId → PlatformSettingService.getAllSettings → 等 4 个方法 → PlatformSettingMapper.selectList[READ] | platform_setting | — | DB读 | 1 |
| 77 | `GET /api/admin/platform/settings/{id}` | `PlatformSettingController.getSetting` | PlatformSettingController.getSetting → PlatformSettingController.getCurrentUserId → PlatformSettingService.getSettingById → 等 4 个方法 → PlatformSettingMapper.selectById[READ] | platform_setting | — | DB读 | 1 |
| 78 | `POST /api/admin/platform/settings` | `PlatformSettingController.createSetting` | PlatformSettingController.createSetting → PlatformSettingController.getCurrentUserId → PlatformSettingService.createSetting → 等 4 个方法 → PlatformSettingMapper.selectBySettingKey[READ] | platform_setting | 有 | DB写、DB读 | 1 |
| 79 | `PUT /api/admin/platform/settings` | `PlatformSettingController.updateSetting` | PlatformSettingController.updateSetting → PlatformSettingController.getCurrentUserId → PlatformSettingService.updateSetting → 等 5 个方法 → PlatformSettingMapper.selectById[READ] | platform_setting | 有 | DB写、DB读 | 1 |
| 80 | `DELETE /api/admin/platform/settings/{id}` | `PlatformSettingController.deleteSetting` | PlatformSettingController.deleteSetting → PlatformSettingController.getCurrentUserId → PlatformSettingService.deleteSetting → PlatformSettingMapper.selectById[READ] | platform_setting | 有 | DB写、DB读 | 1 |
| 81 | `GET /api/admin/platform/pricing-rules` | `PlatformSettingController.getPricingRules` | PlatformSettingController.getPricingRules → PlatformSettingController.getCurrentUserId → PricingRuleService.getAllRules → 等 4 个方法 → PricingRuleMapper.selectList[READ] | pricing_rule | — | DB读 | 1 |
| 82 | `POST /api/admin/platform/pricing-rules` | `PlatformSettingController.createPricingRule` | PlatformSettingController.createPricingRule → PlatformSettingController.getCurrentUserId → PricingRuleService.createRule → 等 4 个方法 → PricingRuleMapper.insert[INSERT] | pricing_rule | 有 | DB写 | 1 |
| 83 | `PUT /api/admin/platform/pricing-rules/{id}` | `PlatformSettingController.updatePricingRule` | PlatformSettingController.updatePricingRule → PlatformSettingController.getCurrentUserId → PricingRuleService.updateRule → 等 4 个方法 → PricingRuleMapper.selectById[READ] | pricing_rule | 有 | DB写、DB读 | 1 |
| 84 | `DELETE /api/admin/platform/pricing-rules/{id}` | `PlatformSettingController.deletePricingRule` | PlatformSettingController.deletePricingRule → PlatformSettingController.getCurrentUserId → PricingRuleService.deleteRule → PricingRuleMapper.selectById[READ] | pricing_rule | 有 | DB写、DB读 | 1 |
| 85 | `PUT /api/admin/platform/pricing-rules/batch/status` | `PlatformSettingController.batchUpdatePricingRuleStatus` | PlatformSettingController.batchUpdatePricingRuleStatus → PlatformSettingController.getCurrentUserId → PricingRuleService.batchUpdateStatus → PricingRuleMapper.selectById[READ] | pricing_rule | 有 | DB写、DB读 | 1 |
| 86 | `GET /api/admin/platform/promotion-rules` | `PlatformSettingController.getPromotionRules` | PlatformSettingController.getPromotionRules → PlatformSettingController.getCurrentUserId → PromotionRuleService.getAllRules → 等 4 个方法 → PromotionRuleMapper.selectList[READ] | promotion_rule | — | DB读 | 1 |
| 87 | `POST /api/admin/platform/promotion-rules` | `PlatformSettingController.createPromotionRule` | PlatformSettingController.createPromotionRule → PlatformSettingController.getCurrentUserId → PromotionRuleService.createRule → 等 4 个方法 → PromotionRuleMapper.insert[INSERT] | promotion_rule | 有 | DB写 | 1 |
| 88 | `PUT /api/admin/platform/promotion-rules/{id}` | `PlatformSettingController.updatePromotionRule` | PlatformSettingController.updatePromotionRule → PlatformSettingController.getCurrentUserId → PromotionRuleService.updateRule → 等 4 个方法 → PromotionRuleMapper.selectById[READ] | promotion_rule | 有 | DB写、DB读 | 1 |
| 89 | `DELETE /api/admin/platform/promotion-rules/{id}` | `PlatformSettingController.deletePromotionRule` | PlatformSettingController.deletePromotionRule → PlatformSettingController.getCurrentUserId → PromotionRuleService.deleteRule → PromotionRuleMapper.selectById[READ] | promotion_rule | 有 | DB写、DB读 | 1 |
| 90 | `GET /api/admin/platform/appointment-rules` | `PlatformSettingController.getAppointmentRules` | PlatformSettingController.getAppointmentRules → PlatformSettingController.getCurrentUserId → AppointmentRuleService.getAllRules → 等 4 个方法 → AppointmentRuleMapper.selectList[READ] | appointment_rule | — | DB读 | 1 |
| 91 | `PUT /api/admin/platform/appointment-rules` | `PlatformSettingController.updateAppointmentRule` | PlatformSettingController.updateAppointmentRule → PlatformSettingController.getCurrentUserId → AppointmentRuleService.updateRule → 等 5 个方法 → AppointmentRuleMapper.selectById[READ] | appointment_rule | 有 | DB写、DB读 | 1 |
| 92 | `GET /api/admin/platform/transaction-rules` | `PlatformSettingController.getTransactionRules` | PlatformSettingController.getTransactionRules → PlatformSettingController.getCurrentUserId → TransactionRuleService.getAllRules → 等 4 个方法 → TransactionRuleMapper.selectList[READ] | transaction_rule | — | DB读 | 1 |
| 93 | `PUT /api/admin/platform/transaction-rules` | `PlatformSettingController.updateTransactionRule` | PlatformSettingController.updateTransactionRule → PlatformSettingController.getCurrentUserId → TransactionRuleService.updateRule → 等 5 个方法 → TransactionRuleMapper.selectById[READ] | transaction_rule | 有 | DB写、DB读 | 1 |

## 4. 逐接口调用链明细

### 1. `GET /api/admin/data-export/reviews` — 导出评价数据：导出评价数据为 Excel 文件

- **接口标识**：`GET /api/admin/data-export/reviews`（Controller：`DataExportController.exportReviews`，`src/main/java/com/petshop/controller/DataExportController.java:56`；方法头行 `57`）
- **模块/用途**：`platform`；导出评价数据：导出评价数据为 Excel 文件
- **返回类型**：`ResponseEntity<byte[]>`

**主要调用链**

- `DataExportController.exportReviews`（`src/main/java/com/petshop/controller/DataExportController.java:57`）
  - `ReviewService.searchReviews`（`src/main/java/com/petshop/service/ReviewService.java:124`）
    - `ReviewMapper.selectPage` **[READ]** 表 `review`；条件：`Wrapper/条件对象：page, wrapper`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `ReviewService.findAll`（`src/main/java/com/petshop/service/ReviewService.java:341`）
    - `ReviewMapper.selectList` **[READ]** 表 `review`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `DataExportController.filterByDateRange`（`src/main/java/com/petshop/controller/DataExportController.java:401`）
  - `DataExportController.filterByStatus`（`src/main/java/com/petshop/controller/DataExportController.java:416`）
  - `DataExportController.generateReviewExcel`（`src/main/java/com/petshop/controller/DataExportController.java:549`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`review`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataExportController.exportReviews` → `ReviewService.searchReviews` [遗留核心业务]（DataExportController:71）；`DataExportController.exportReviews` → `ReviewService.findAll` [遗留核心业务]（DataExportController:75）；`DataExportController.exportReviews` → `DataExportController.filterByDateRange` [遗留核心业务]（DataExportController:79）；`DataExportController.exportReviews` → `DataExportController.filterByStatus` [遗留核心业务]（DataExportController:83）；`DataExportController.exportReviews` → `DataExportController.generateReviewExcel` [遗留核心业务]（DataExportController:86）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`ReviewMapper.selectPage` 查 `review`：Wrapper/条件对象：page, wrapper；Wrapper: wrapper..eq(Review::getMerchantId, merchantId)；wrapper..eq(Review::getRating, rating)；wrapper..and(w -> w.like(Review::getComment, ke…；`ReviewMapper.selectList` 查 `review`：Wrapper/条件对象：wrapper；Wrapper: wrapper..orderByDesc(Review::getCreatedAt)。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataExportController.exportReviews:70` `merchantId != null || rating != null || (keyword != null && !keyword.trim().isEmpty())` → `Page<Review> page = reviewService.searchReviews(merchantId, rating, keyword,; new Page<>(1, 1000))`
  - [分支] `DataExportController.exportReviews:78` `startDate != null || endDate != null` → `reviews = filterByDateRange(reviews, startDate, endDate)`
  - [分支] `DataExportController.exportReviews:82` `status != null && !status.isEmpty()` → `reviews = filterByStatus(reviews, status)`
  - [分支] `DataExportController.exportReviews:74` `else（前面条件均不满足）` → `reviews = reviewService.findAll()`
  - [分支] `ReviewService.searchReviews:127` `merchantId != null` → `wrapper.eq(Review::getMerchantId, merchantId)`
  - [分支] `ReviewService.searchReviews:131` `rating != null` → `wrapper.eq(Review::getRating, rating)`
  - [分支] `ReviewService.searchReviews:135` `keyword != null && !keyword.trim().isEmpty()` → `wrapper.and(w -> w.like(Review::getComment, keyword); .or().like(Review::getReplyContent, keyword))`
  - [分支] `DataExportController.filterByDateRange:405` `reviewTime != null` → `boolean matchesStart = startDate == null || !reviewTime.toLocalDate().isBefore(startDate); boolean matchesEnd = endDate == null || !reviewTime.toLocalDate().isAfter(endDate)`
  - [分支] `DataExportController.filterByDateRange:408` `matchesStart && matchesEnd` → `filtered.add(review)`
  - [分支] `DataExportController.filterByStatus:419` `status.equals(review.getStatus())` → `filtered.add(review)`
- **异常触发条件**：
  - `DataExportController.exportReviews:94` 错误返回：`return ResponseEntity.badRequest().body(null);`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 92 行）：`return new ResponseEntity<>(excelData, headers, HttpStatus.OK);`
  - Controller 返回（第 94 行）：`return ResponseEntity.badRequest().body(null);`
  - 组装/转换：`DataExportController.exportReviews` 存在集合/流式/属性拷贝聚合；`DataExportController.filterByDateRange` 存在集合/流式/属性拷贝聚合；`DataExportController.filterByStatus` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            List<Review> reviews = new ArrayList<>();

            if (merchantId != null || rating != null || (keyword != null && !keyword.trim().isEmpty())) {
                Page<Review> page = reviewService.searchReviews(merchantId, rating, keyword,
                    new Page<>(1, 1000));
                reviews = page.getRecords();
            } else {
                reviews = reviewService.findAll();
            }

            if (startDate != null || endDate != null) {
                reviews = filterByDateRange(reviews, startDate, endDate);
            }

            if (status != null && !status.isEmpty()) {
                reviews = filterByStatus(reviews, status);
            }

            byte[] excelData = generateReviewExcel(reviews);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "评价数据导出_" + System.currentTimeMillis() + ".xlsx");
    // …（已截断，共 29 行，其余见源码）
```

`ReviewService.searchReviews`（`src/main/java/com/petshop/service/ReviewService.java:124`；方法体共 18 行）：

```java
        LambdaQueryWrapper<Review> wrapper = new LambdaQueryWrapper<>();

        if (merchantId != null) {
            wrapper.eq(Review::getMerchantId, merchantId);
        }

        if (rating != null) {
            wrapper.eq(Review::getRating, rating);
        }

        if (keyword != null && !keyword.trim().isEmpty()) {
            wrapper.and(w -> w.like(Review::getComment, keyword)
                    .or().like(Review::getReplyContent, keyword));
        }

        wrapper.orderByDesc(Review::getCreatedAt);
    // …（已截断，共 18 行，其余见源码）
```

`ReviewService.findAll`（`src/main/java/com/petshop/service/ReviewService.java:341`；方法体共 3 行）：

```java
        LambdaQueryWrapper<Review> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(Review::getCreatedAt);
        return reviewMapper.selectList(wrapper);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 2. `GET /api/admin/data-export/services` — 导出服务数据：导出服务数据为 Excel 文件

- **接口标识**：`GET /api/admin/data-export/services`（Controller：`DataExportController.exportServices`，`src/main/java/com/petshop/controller/DataExportController.java:99`；方法头行 `100`）
- **模块/用途**：`platform`；导出服务数据：导出服务数据为 Excel 文件
- **返回类型**：`ResponseEntity<byte[]>`

**主要调用链**

- `DataExportController.exportServices`（`src/main/java/com/petshop/controller/DataExportController.java:100`）
  - `PetServiceService.findByMerchantId`（`src/main/java/com/petshop/service/PetServiceService.java:39`）
    - `PetServiceMapper.selectList` **[READ]** 表 `service`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<PetService>() .eq(PetService::getMerchantId, merchantId)`（来源 `src/main/java/com/petshop/mapper/PetServiceMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PetServiceService.findAll`（`src/main/java/com/petshop/service/PetServiceService.java:44`）
    - `PetServiceMapper.selectList` **[READ]** 表 `service`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/mapper/PetServiceMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `DataExportController.filterByKeyword`（`src/main/java/com/petshop/controller/DataExportController.java:426`）
  - `DataExportController.filterByServiceStatus`（`src/main/java/com/petshop/controller/DataExportController.java:436`）
  - `DataExportController.generateServiceExcel`（`src/main/java/com/petshop/controller/DataExportController.java:561`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`service`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataExportController.exportServices` → `PetServiceService.findByMerchantId` [遗留核心业务]（DataExportController:109）；`DataExportController.exportServices` → `PetServiceService.findAll` [遗留核心业务]（DataExportController:111）；`DataExportController.exportServices` → `DataExportController.filterByKeyword` [遗留核心业务]（DataExportController:115）；`DataExportController.exportServices` → `DataExportController.filterByServiceStatus` [遗留核心业务]（DataExportController:119）；`DataExportController.exportServices` → `DataExportController.generateServiceExcel` [遗留核心业务]（DataExportController:122）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`PetServiceMapper.selectList` 查 `service`：Wrapper/条件对象：new LambdaQueryWrapper<PetService>() .eq(PetService::getMerchantId, merchantId)；`PetServiceMapper.selectList` 查 `service`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataExportController.exportServices:108` `merchantId != null` → `services = petServiceService.findByMerchantId(merchantId)`
  - [分支] `DataExportController.exportServices:114` `keyword != null && !keyword.trim().isEmpty()` → `services = filterByKeyword(services, keyword)`
  - [分支] `DataExportController.exportServices:118` `status != null && !status.isEmpty()` → `services = filterByServiceStatus(services, status)`
  - [分支] `DataExportController.exportServices:110` `else（前面条件均不满足）` → `services = petServiceService.findAll()`
  - [分支] `DataExportController.filterByKeyword:429` `service.getName() != null && service.getName().toLowerCase().contains(keyword.toLowerCase())` → `filtered.add(service)`
  - [分支] `DataExportController.filterByServiceStatus:439` `status.equals(service.getStatus())` → `filtered.add(service)`
- **异常触发条件**：
  - `DataExportController.exportServices:130` 错误返回：`return ResponseEntity.badRequest().body(null);`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 128 行）：`return new ResponseEntity<>(excelData, headers, HttpStatus.OK);`
  - Controller 返回（第 130 行）：`return ResponseEntity.badRequest().body(null);`
  - 组装/转换：`DataExportController.exportServices` 存在集合/流式/属性拷贝聚合；`DataExportController.filterByKeyword` 存在集合/流式/属性拷贝聚合；`DataExportController.filterByServiceStatus` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            List<com.petshop.entity.PetService> services = new ArrayList<>();

            if (merchantId != null) {
                services = petServiceService.findByMerchantId(merchantId);
            } else {
                services = petServiceService.findAll();
            }

            if (keyword != null && !keyword.trim().isEmpty()) {
                services = filterByKeyword(services, keyword);
            }

            if (status != null && !status.isEmpty()) {
                services = filterByServiceStatus(services, status);
            }

            byte[] excelData = generateServiceExcel(services);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "服务数据导出_" + System.currentTimeMillis() + ".xlsx");

            return new ResponseEntity<>(excelData, headers, HttpStatus.OK);
    // …（已截断，共 27 行，其余见源码）
```

`PetServiceService.findByMerchantId`（`src/main/java/com/petshop/service/PetServiceService.java:39`；方法体共 2 行）：

```java
        return serviceMapper.selectList(new LambdaQueryWrapper<PetService>()
                .eq(PetService::getMerchantId, merchantId));
```

`PetServiceService.findAll`（`src/main/java/com/petshop/service/PetServiceService.java:44`；方法体共 1 行）：

```java
        return serviceMapper.selectList(null);
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 3. `GET /api/admin/data-export/platform-surveys` — 导出平台调查数据：导出平台满意度调查数据为 Excel 文件

- **接口标识**：`GET /api/admin/data-export/platform-surveys`（Controller：`DataExportController.exportPlatformSurveys`，`src/main/java/com/petshop/controller/DataExportController.java:135`；方法头行 `136`）
- **模块/用途**：`platform`；导出平台调查数据：导出平台满意度调查数据为 Excel 文件
- **返回类型**：`ResponseEntity<byte[]>`

**主要调用链**

- `DataExportController.exportPlatformSurveys`（`src/main/java/com/petshop/controller/DataExportController.java:136`）
  - `PlatformSatisfactionSurveyServiceImpl.listByStatus`（`src/main/java/com/petshop/service/impl/PlatformSatisfactionSurveyServiceImpl.java:70`）
  - `PlatformSatisfactionSurveyServiceImpl.listByType`（`src/main/java/com/petshop/service/impl/PlatformSatisfactionSurveyServiceImpl.java:75`）
  - `PlatformSatisfactionSurveyServiceImpl.listByDateRange`（`src/main/java/com/petshop/service/impl/PlatformSatisfactionSurveyServiceImpl.java:80`）
  - `PlatformSatisfactionSurveyServiceImpl.list`（`src/main/java/com/petshop/service/impl/PlatformSatisfactionSurveyServiceImpl.java:25`）
  - `DataExportController.generatePlatformSurveyExcel`（`src/main/java/com/petshop/controller/DataExportController.java:573`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataExportController.exportPlatformSurveys` → `PlatformSatisfactionSurveyServiceImpl.listByStatus` [遗留核心业务]（DataExportController:148）；`DataExportController.exportPlatformSurveys` → `PlatformSatisfactionSurveyServiceImpl.listByType` [遗留核心业务]（DataExportController:150）；`DataExportController.exportPlatformSurveys` → `PlatformSatisfactionSurveyServiceImpl.listByDateRange` [遗留核心业务]（DataExportController:152）；`DataExportController.exportPlatformSurveys` → `PlatformSatisfactionSurveyServiceImpl.list` [遗留核心业务]（DataExportController:154）；`DataExportController.exportPlatformSurveys` → `DataExportController.generatePlatformSurveyExcel` [遗留核心业务]（DataExportController:157）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PlatformSatisfactionSurveyServiceImpl.listByStatus`、`PlatformSatisfactionSurveyServiceImpl.listByType`、`PlatformSatisfactionSurveyServiceImpl.listByDateRange`、`PlatformSatisfactionSurveyServiceImpl.list`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataExportController.exportPlatformSurveys:147` `status != null` → `surveys = platformSurveyService.listByStatus(status)`
  - [分支] `DataExportController.exportPlatformSurveys:149` `surveyType != null` → `surveys = platformSurveyService.listByType(surveyType)`
  - [分支] `DataExportController.exportPlatformSurveys:151` `startTime != null && endTime != null` → `surveys = platformSurveyService.listByDateRange(startTime, endTime)`
  - [分支] `DataExportController.exportPlatformSurveys:153` `else（前面条件均不满足）` → `surveys = platformSurveyService.list()`
- **异常触发条件**：
  - `DataExportController.exportPlatformSurveys:165` 错误返回：`return ResponseEntity.badRequest().body(null);`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 163 行）：`return new ResponseEntity<>(excelData, headers, HttpStatus.OK);`
  - Controller 返回（第 165 行）：`return ResponseEntity.badRequest().body(null);`
  - 组装/转换：`DataExportController.exportPlatformSurveys` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            List<PlatformSatisfactionSurvey> surveys = new ArrayList<>();

            if (status != null) {
                surveys = platformSurveyService.listByStatus(status);
            } else if (surveyType != null) {
                surveys = platformSurveyService.listByType(surveyType);
            } else if (startTime != null && endTime != null) {
                surveys = platformSurveyService.listByDateRange(startTime, endTime);
            } else {
                surveys = platformSurveyService.list();
            }

            byte[] excelData = generatePlatformSurveyExcel(surveys);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "平台调查数据导出_" + System.currentTimeMillis() + ".xlsx");

            return new ResponseEntity<>(excelData, headers, HttpStatus.OK);
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(null);
        }
```

`PlatformSatisfactionSurveyServiceImpl.listByStatus`（`src/main/java/com/petshop/service/impl/PlatformSatisfactionSurveyServiceImpl.java:70`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 3 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PlatformSatisfactionSurveyServiceImpl.listByStatus、PlatformSatisfactionSurveyServiceImpl.listByType、PlatformSatisfactionSurveyServiceImpl.listByDateRange、PlatformSatisfactionSurveyServiceImpl.list），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 4. `GET /api/admin/data-export/crm-surveys` — 导出 CRM 调查数据：导出 CRM 满意度调查数据为 Excel 文件

- **接口标识**：`GET /api/admin/data-export/crm-surveys`（Controller：`DataExportController.exportCrmSurveys`，`src/main/java/com/petshop/controller/DataExportController.java:170`；方法头行 `171`）
- **模块/用途**：`platform`；导出 CRM 调查数据：导出 CRM 满意度调查数据为 Excel 文件
- **返回类型**：`ResponseEntity<byte[]>`

**主要调用链**

- `DataExportController.exportCrmSurveys`（`src/main/java/com/petshop/controller/DataExportController.java:171`）
  - `CrmSatisfactionSurveyServiceImpl.listByStatus`（`src/main/java/com/petshop/service/impl/CrmSatisfactionSurveyServiceImpl.java:69`）
  - `CrmSatisfactionSurveyServiceImpl.listByDateRange`（`src/main/java/com/petshop/service/impl/CrmSatisfactionSurveyServiceImpl.java:74`）
  - `CrmSatisfactionSurveyServiceImpl.list`（`src/main/java/com/petshop/service/impl/CrmSatisfactionSurveyServiceImpl.java:24`）
  - `DataExportController.generateCrmSurveyExcel`（`src/main/java/com/petshop/controller/DataExportController.java:585`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataExportController.exportCrmSurveys` → `CrmSatisfactionSurveyServiceImpl.listByStatus` [遗留核心业务]（DataExportController:182）；`DataExportController.exportCrmSurveys` → `CrmSatisfactionSurveyServiceImpl.listByDateRange` [遗留核心业务]（DataExportController:184）；`DataExportController.exportCrmSurveys` → `CrmSatisfactionSurveyServiceImpl.list` [遗留核心业务]（DataExportController:186）；`DataExportController.exportCrmSurveys` → `DataExportController.generateCrmSurveyExcel` [遗留核心业务]（DataExportController:189）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CrmSatisfactionSurveyServiceImpl.listByStatus`、`CrmSatisfactionSurveyServiceImpl.listByDateRange`、`CrmSatisfactionSurveyServiceImpl.list`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataExportController.exportCrmSurveys:181` `status != null` → `surveys = crmSurveyService.listByStatus(status)`
  - [分支] `DataExportController.exportCrmSurveys:183` `startDate != null && endDate != null` → `surveys = crmSurveyService.listByDateRange(startDate, endDate)`
  - [分支] `DataExportController.exportCrmSurveys:185` `else（前面条件均不满足）` → `surveys = crmSurveyService.list()`
- **异常触发条件**：
  - `DataExportController.exportCrmSurveys:197` 错误返回：`return ResponseEntity.badRequest().body(null);`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 195 行）：`return new ResponseEntity<>(excelData, headers, HttpStatus.OK);`
  - Controller 返回（第 197 行）：`return ResponseEntity.badRequest().body(null);`
  - 组装/转换：`DataExportController.exportCrmSurveys` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            List<CrmSatisfactionSurvey> surveys = new ArrayList<>();

            if (status != null) {
                surveys = crmSurveyService.listByStatus(status);
            } else if (startDate != null && endDate != null) {
                surveys = crmSurveyService.listByDateRange(startDate, endDate);
            } else {
                surveys = crmSurveyService.list();
            }

            byte[] excelData = generateCrmSurveyExcel(surveys);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "CRM 调查数据导出_" + System.currentTimeMillis() + ".xlsx");

            return new ResponseEntity<>(excelData, headers, HttpStatus.OK);
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(null);
        }
```

`CrmSatisfactionSurveyServiceImpl.listByStatus`（`src/main/java/com/petshop/service/impl/CrmSatisfactionSurveyServiceImpl.java:69`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 2 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CrmSatisfactionSurveyServiceImpl.listByStatus、CrmSatisfactionSurveyServiceImpl.listByDateRange、CrmSatisfactionSurveyServiceImpl.list），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 5. `GET /api/admin/data-export/appointments` — 导出预约数据：导出预约数据为 Excel 文件

- **接口标识**：`GET /api/admin/data-export/appointments`（Controller：`DataExportController.exportAppointments`，`src/main/java/com/petshop/controller/DataExportController.java:202`；方法头行 `203`）
- **模块/用途**：`platform`；导出预约数据：导出预约数据为 Excel 文件
- **返回类型**：`ResponseEntity<byte[]>`

**主要调用链**

- `DataExportController.exportAppointments`（`src/main/java/com/petshop/controller/DataExportController.java:203`）
  - `AppointmentService.findByMerchantId`（`src/main/java/com/petshop/service/AppointmentService.java:528`）
    - `AppointmentMapper.selectList` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Appointment>() .eq(Appointment::getMerchantId, merchantId)`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `AppointmentService.findByUserId`（`src/main/java/com/petshop/service/AppointmentService.java:523`）
    - `AppointmentMapper.selectList` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Appointment>() .eq(Appointment::getUserId, userId)`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `AppointmentService.findAll`（`src/main/java/com/petshop/service/AppointmentService.java:968`）
    - `AppointmentMapper.selectList` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `DataExportController.filterAppointmentByDateRange`（`src/main/java/com/petshop/controller/DataExportController.java:446`）
  - `DataExportController.filterAppointmentByStatus`（`src/main/java/com/petshop/controller/DataExportController.java:462`）
  - `DataExportController.generateAppointmentExcel`（`src/main/java/com/petshop/controller/DataExportController.java:597`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`appointment`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataExportController.exportAppointments` → `AppointmentService.findByMerchantId` [遗留核心业务]（DataExportController:216）；`DataExportController.exportAppointments` → `AppointmentService.findByUserId` [遗留核心业务]（DataExportController:218）；`DataExportController.exportAppointments` → `AppointmentService.findAll` [遗留核心业务]（DataExportController:220）；`DataExportController.exportAppointments` → `DataExportController.filterAppointmentByDateRange` [遗留核心业务]（DataExportController:224）；`DataExportController.exportAppointments` → `DataExportController.filterAppointmentByStatus` [遗留核心业务]（DataExportController:228）；`DataExportController.exportAppointments` → `DataExportController.generateAppointmentExcel` [遗留核心业务]（DataExportController:231）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`AppointmentMapper.selectList` 查 `appointment`：Wrapper/条件对象：new LambdaQueryWrapper<Appointment>() .eq(Appointment::getMerchantId, merchantId)；`AppointmentMapper.selectList` 查 `appointment`：Wrapper/条件对象：new LambdaQueryWrapper<Appointment>() .eq(Appointment::getUserId, userId)；`AppointmentMapper.selectList` 查 `appointment`：Wrapper/条件对象：wrapper；Wrapper: wrapper..orderByDesc(Appointment::getCreatedAt)。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataExportController.exportAppointments:215` `merchantId != null` → `appointments = appointmentService.findByMerchantId(merchantId)`
  - [分支] `DataExportController.exportAppointments:217` `userId != null` → `appointments = appointmentService.findByUserId(userId)`
  - [分支] `DataExportController.exportAppointments:223` `startDate != null || endDate != null` → `appointments = filterAppointmentByDateRange(appointments, startDate, endDate)`
  - [分支] `DataExportController.exportAppointments:227` `status != null && !status.isEmpty()` → `appointments = filterAppointmentByStatus(appointments, status)`
  - [分支] `DataExportController.exportAppointments:219` `else（前面条件均不满足）` → `appointments = appointmentService.findAll()`
  - [分支] `DataExportController.filterAppointmentByDateRange:451` `appointmentTime != null` → `boolean matchesStart = startDate == null || !appointmentTime.toLocalDate().isBefore(startDate); boolean matchesEnd = endDate == null || !appointmentTime.toLocalDate().isAfter(endD…`
  - [分支] `DataExportController.filterAppointmentByDateRange:454` `matchesStart && matchesEnd` → `filtered.add(appointment)`
  - [分支] `DataExportController.filterAppointmentByStatus:465` `status.equals(appointment.getStatus())` → `filtered.add(appointment)`
- **异常触发条件**：
  - `DataExportController.exportAppointments:239` 错误返回：`return ResponseEntity.badRequest().body(null);`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 237 行）：`return new ResponseEntity<>(excelData, headers, HttpStatus.OK);`
  - Controller 返回（第 239 行）：`return ResponseEntity.badRequest().body(null);`
  - 组装/转换：`DataExportController.exportAppointments` 存在集合/流式/属性拷贝聚合；`DataExportController.filterAppointmentByDateRange` 存在集合/流式/属性拷贝聚合；`DataExportController.filterAppointmentByStatus` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            List<Appointment> appointments = new ArrayList<>();

            if (merchantId != null) {
                appointments = appointmentService.findByMerchantId(merchantId);
            } else if (userId != null) {
                appointments = appointmentService.findByUserId(userId);
            } else {
                appointments = appointmentService.findAll();
            }

            if (startDate != null || endDate != null) {
                appointments = filterAppointmentByDateRange(appointments, startDate, endDate);
            }

            if (status != null && !status.isEmpty()) {
                appointments = filterAppointmentByStatus(appointments, status);
            }

            byte[] excelData = generateAppointmentExcel(appointments);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "预约数据导出_" + System.currentTimeMillis() + ".xlsx");
    // …（已截断，共 29 行，其余见源码）
```

`AppointmentService.findByMerchantId`（`src/main/java/com/petshop/service/AppointmentService.java:528`；方法体共 2 行）：

```java
        return appointmentMapper.selectList(new LambdaQueryWrapper<Appointment>()
                .eq(Appointment::getMerchantId, merchantId));
```

`AppointmentService.findByUserId`（`src/main/java/com/petshop/service/AppointmentService.java:523`；方法体共 2 行）：

```java
        return appointmentMapper.selectList(new LambdaQueryWrapper<Appointment>()
                .eq(Appointment::getUserId, userId));
```

`AppointmentService.findAll`（`src/main/java/com/petshop/service/AppointmentService.java:968`；方法体共 3 行）：

```java
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(Appointment::getCreatedAt);
        return appointmentMapper.selectList(wrapper);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 6. `GET /api/admin/data-export/merchant-details` — 导出商家详情数据：导出商家详细信息数据为 Excel 文件

- **接口标识**：`GET /api/admin/data-export/merchant-details`（Controller：`DataExportController.exportMerchantDetails`，`src/main/java/com/petshop/controller/DataExportController.java:244`；方法头行 `245`）
- **模块/用途**：`platform`；导出商家详情数据：导出商家详细信息数据为 Excel 文件
- **返回类型**：`ResponseEntity<byte[]>`

**主要调用链**

- `DataExportController.exportMerchantDetails`（`src/main/java/com/petshop/controller/DataExportController.java:245`）
  - `MerchantService.findById`（`src/main/java/com/petshop/service/MerchantService.java:47`）
    - `MerchantMapper.selectById` **[READ]** 表 `merchant`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `MerchantService.findAll`（`src/main/java/com/petshop/service/MerchantService.java:51`）
    - `MerchantMapper.selectList` **[READ]** 表 `merchant`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `DataExportController.filterMerchantByKeyword`（`src/main/java/com/petshop/controller/DataExportController.java:472`）
  - `DataExportController.filterMerchantByStatus`（`src/main/java/com/petshop/controller/DataExportController.java:482`）
  - `DataExportController.generateMerchantDetailExcel`（`src/main/java/com/petshop/controller/DataExportController.java:609`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataExportController.exportMerchantDetails` → `MerchantService.findById` [遗留核心业务]（DataExportController:254）；`DataExportController.exportMerchantDetails` → `MerchantService.findAll` [遗留核心业务]（DataExportController:259）；`DataExportController.exportMerchantDetails` → `DataExportController.filterMerchantByKeyword` [遗留核心业务]（DataExportController:263）；`DataExportController.exportMerchantDetails` → `DataExportController.filterMerchantByStatus` [遗留核心业务]（DataExportController:267）；`DataExportController.exportMerchantDetails` → `DataExportController.generateMerchantDetailExcel` [遗留核心业务]（DataExportController:270）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`MerchantMapper.selectById` 查 `merchant`：主键 id = 入参；`MerchantMapper.selectList` 查 `merchant`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataExportController.exportMerchantDetails:253` `merchantId != null` → `Merchant merchant = merchantService.findById(merchantId); if (merchant != null) {`
  - [分支] `DataExportController.exportMerchantDetails:255` `merchant != null` → `merchants.add(merchant)`
  - [分支] `DataExportController.exportMerchantDetails:262` `keyword != null && !keyword.trim().isEmpty()` → `merchants = filterMerchantByKeyword(merchants, keyword)`
  - [分支] `DataExportController.exportMerchantDetails:266` `status != null && !status.isEmpty()` → `merchants = filterMerchantByStatus(merchants, status)`
  - [分支] `DataExportController.exportMerchantDetails:258` `else（前面条件均不满足）` → `merchants = merchantService.findAll()`
  - [分支] `DataExportController.filterMerchantByKeyword:475` `merchant.getName() != null && merchant.getName().toLowerCase().contains(keyword.toLowerCase())` → `filtered.add(merchant)`
  - [分支] `DataExportController.filterMerchantByStatus:485` `status.equals(merchant.getStatus())` → `filtered.add(merchant)`
- **异常触发条件**：
  - `DataExportController.exportMerchantDetails:278` 错误返回：`return ResponseEntity.badRequest().body(null);`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 276 行）：`return new ResponseEntity<>(excelData, headers, HttpStatus.OK);`
  - Controller 返回（第 278 行）：`return ResponseEntity.badRequest().body(null);`
  - 组装/转换：`DataExportController.exportMerchantDetails` 存在集合/流式/属性拷贝聚合；`DataExportController.filterMerchantByKeyword` 存在集合/流式/属性拷贝聚合；`DataExportController.filterMerchantByStatus` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            List<Merchant> merchants = new ArrayList<>();

            if (merchantId != null) {
                Merchant merchant = merchantService.findById(merchantId);
                if (merchant != null) {
                    merchants.add(merchant);
                }
            } else {
                merchants = merchantService.findAll();
            }

            if (keyword != null && !keyword.trim().isEmpty()) {
                merchants = filterMerchantByKeyword(merchants, keyword);
            }

            if (status != null && !status.isEmpty()) {
                merchants = filterMerchantByStatus(merchants, status);
            }

            byte[] excelData = generateMerchantDetailExcel(merchants);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
    // …（已截断，共 30 行，其余见源码）
```

`MerchantService.findById`（`src/main/java/com/petshop/service/MerchantService.java:47`；方法体共 1 行）：

```java
        return merchantMapper.selectById(id);
```

`MerchantService.findAll`（`src/main/java/com/petshop/service/MerchantService.java:51`；方法体共 1 行）：

```java
        return merchantMapper.selectList(null);
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 7. `GET /api/admin/data-export/products` — 导出商品数据：导出商品数据为 Excel 文件

- **接口标识**：`GET /api/admin/data-export/products`（Controller：`DataExportController.exportProducts`，`src/main/java/com/petshop/controller/DataExportController.java:283`；方法头行 `284`）
- **模块/用途**：`platform`；导出商品数据：导出商品数据为 Excel 文件
- **返回类型**：`ResponseEntity<byte[]>`

**主要调用链**

- `DataExportController.exportProducts`（`src/main/java/com/petshop/controller/DataExportController.java:284`）
  - `ProductServiceImpl.findByMerchantId`（`src/main/java/com/petshop/service/impl/ProductServiceImpl.java:40`）
  - `ProductServiceImpl.findAll`（`src/main/java/com/petshop/service/impl/ProductServiceImpl.java:80`）
  - `DataExportController.filterProductByKeyword`（`src/main/java/com/petshop/controller/DataExportController.java:492`）
  - `DataExportController.filterProductByStatus`（`src/main/java/com/petshop/controller/DataExportController.java:502`）
  - `DataExportController.generateProductExcel`（`src/main/java/com/petshop/controller/DataExportController.java:621`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataExportController.exportProducts` → `ProductServiceImpl.findByMerchantId` [遗留核心业务]（DataExportController:293）；`DataExportController.exportProducts` → `ProductServiceImpl.findAll` [遗留核心业务]（DataExportController:295）；`DataExportController.exportProducts` → `DataExportController.filterProductByKeyword` [遗留核心业务]（DataExportController:299）；`DataExportController.exportProducts` → `DataExportController.filterProductByStatus` [遗留核心业务]（DataExportController:303）；`DataExportController.exportProducts` → `DataExportController.generateProductExcel` [遗留核心业务]（DataExportController:306）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductServiceImpl.findByMerchantId`、`ProductServiceImpl.findAll`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataExportController.exportProducts:292` `merchantId != null` → `products = productService.findByMerchantId(merchantId)`
  - [分支] `DataExportController.exportProducts:298` `keyword != null && !keyword.trim().isEmpty()` → `products = filterProductByKeyword(products, keyword)`
  - [分支] `DataExportController.exportProducts:302` `status != null && !status.isEmpty()` → `products = filterProductByStatus(products, status)`
  - [分支] `DataExportController.exportProducts:294` `else（前面条件均不满足）` → `products = productService.findAll()`
  - [分支] `DataExportController.filterProductByKeyword:495` `product.getName() != null && product.getName().toLowerCase().contains(keyword.toLowerCase())` → `filtered.add(product)`
  - [分支] `DataExportController.filterProductByStatus:505` `status.equals(product.getStatus())` → `filtered.add(product)`
- **异常触发条件**：
  - `DataExportController.exportProducts:314` 错误返回：`return ResponseEntity.badRequest().body(null);`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 312 行）：`return new ResponseEntity<>(excelData, headers, HttpStatus.OK);`
  - Controller 返回（第 314 行）：`return ResponseEntity.badRequest().body(null);`
  - 组装/转换：`DataExportController.exportProducts` 存在集合/流式/属性拷贝聚合；`DataExportController.filterProductByKeyword` 存在集合/流式/属性拷贝聚合；`DataExportController.filterProductByStatus` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            List<Product> products = new ArrayList<>();

            if (merchantId != null) {
                products = productService.findByMerchantId(merchantId);
            } else {
                products = productService.findAll();
            }

            if (keyword != null && !keyword.trim().isEmpty()) {
                products = filterProductByKeyword(products, keyword);
            }

            if (status != null && !status.isEmpty()) {
                products = filterProductByStatus(products, status);
            }

            byte[] excelData = generateProductExcel(products);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "商品数据导出_" + System.currentTimeMillis() + ".xlsx");

            return new ResponseEntity<>(excelData, headers, HttpStatus.OK);
    // …（已截断，共 27 行，其余见源码）
```

`ProductServiceImpl.findByMerchantId`（`src/main/java/com/petshop/service/impl/ProductServiceImpl.java:40`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductServiceImpl.findByMerchantId、ProductServiceImpl.findAll），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 8. `GET /api/admin/data-export/users` — 导出用户数据：导出用户数据为 Excel 文件

- **接口标识**：`GET /api/admin/data-export/users`（Controller：`DataExportController.exportUsers`，`src/main/java/com/petshop/controller/DataExportController.java:319`；方法头行 `320`）
- **模块/用途**：`platform`；导出用户数据：导出用户数据为 Excel 文件
- **返回类型**：`ResponseEntity<byte[]>`

**主要调用链**

- `DataExportController.exportUsers`（`src/main/java/com/petshop/controller/DataExportController.java:320`）
  - `UserService.findAll`（`src/main/java/com/petshop/service/UserService.java:142`）
    - `UserMapper.selectList` **[READ]** 表 `user`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `DataExportController.filterUserByKeyword`（`src/main/java/com/petshop/controller/DataExportController.java:512`）
  - `DataExportController.filterUserByDateRange`（`src/main/java/com/petshop/controller/DataExportController.java:522`）
  - `DataExportController.generateUserExcel`（`src/main/java/com/petshop/controller/DataExportController.java:633`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`user`
- **事务边界**：
  - `UserService.findAll`（`src/main/java/com/petshop/service/UserService.java:142`）：@Transactional(readOnly = true)
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataExportController.exportUsers` → `UserService.findAll` [遗留核心业务]（DataExportController:328）；`DataExportController.exportUsers` → `DataExportController.filterUserByKeyword` [遗留核心业务]（DataExportController:331）；`DataExportController.exportUsers` → `DataExportController.filterUserByDateRange` [遗留核心业务]（DataExportController:335）；`DataExportController.exportUsers` → `DataExportController.generateUserExcel` [遗留核心业务]（DataExportController:338）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`UserMapper.selectList` 查 `user`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataExportController.exportUsers:330` `keyword != null && !keyword.trim().isEmpty()` → `users = filterUserByKeyword(users, keyword)`
  - [分支] `DataExportController.exportUsers:334` `startDate != null || endDate != null` → `users = filterUserByDateRange(users, startDate, endDate)`
  - [分支] `DataExportController.filterUserByKeyword:515` `user.getUsername() != null && user.getUsername().toLowerCase().contains(keyword.toLowerCase())` → `filtered.add(user)`
  - [分支] `DataExportController.filterUserByDateRange:526` `createTime != null` → `boolean matchesStart = startDate == null || !createTime.toLocalDate().isBefore(startDate); boolean matchesEnd = endDate == null || !createTime.toLocalDate().isAfter(endDate)`
  - [分支] `DataExportController.filterUserByDateRange:529` `matchesStart && matchesEnd` → `filtered.add(user)`
- **异常触发条件**：
  - `DataExportController.exportUsers:346` 错误返回：`return ResponseEntity.badRequest().body(null);`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 344 行）：`return new ResponseEntity<>(excelData, headers, HttpStatus.OK);`
  - Controller 返回（第 346 行）：`return ResponseEntity.badRequest().body(null);`
  - 组装/转换：`DataExportController.filterUserByKeyword` 存在集合/流式/属性拷贝聚合；`DataExportController.filterUserByDateRange` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            List<User> users = userService.findAll();

            if (keyword != null && !keyword.trim().isEmpty()) {
                users = filterUserByKeyword(users, keyword);
            }

            if (startDate != null || endDate != null) {
                users = filterUserByDateRange(users, startDate, endDate);
            }

            byte[] excelData = generateUserExcel(users);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "用户数据导出_" + System.currentTimeMillis() + ".xlsx");

            return new ResponseEntity<>(excelData, headers, HttpStatus.OK);
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(null);
        }
```

`UserService.findAll`（`src/main/java/com/petshop/service/UserService.java:142`；方法体共 1 行）：

```java
        return userMapper.selectList(null);
```

- **尚未确认的问题**：
  - DataExportController.exportUsers:345 捕获 `IOException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 9. `GET /api/admin/data-export/survey-responses` — 导出调查回复数据：导出平台调查回复数据为 Excel 文件

- **接口标识**：`GET /api/admin/data-export/survey-responses`（Controller：`DataExportController.exportSurveyResponses`，`src/main/java/com/petshop/controller/DataExportController.java:351`；方法头行 `352`）
- **模块/用途**：`platform`；导出调查回复数据：导出平台调查回复数据为 Excel 文件
- **返回类型**：`ResponseEntity<byte[]>`

**主要调用链**

- `DataExportController.exportSurveyResponses`（`src/main/java/com/petshop/controller/DataExportController.java:352`）
  - `PlatformSatisfactionSurveyServiceImpl.listResponsesBySurveyId`（`src/main/java/com/petshop/service/impl/PlatformSatisfactionSurveyServiceImpl.java:95`）
  - `PlatformSatisfactionSurveyServiceImpl.listResponsesByUserId`（`src/main/java/com/petshop/service/impl/PlatformSatisfactionSurveyServiceImpl.java:100`）
  - `PlatformSatisfactionSurveyServiceImpl.page`（`src/main/java/com/petshop/service/impl/PlatformSatisfactionSurveyServiceImpl.java:30`）
  - `DataExportController.convertToResponses`（`src/main/java/com/petshop/controller/DataExportController.java:537`）
  - `DataExportController.generateSurveyResponseExcel`（`src/main/java/com/petshop/controller/DataExportController.java:645`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataExportController.exportSurveyResponses` → `PlatformSatisfactionSurveyServiceImpl.listResponsesBySurveyId` [遗留核心业务]（DataExportController:364）；`DataExportController.exportSurveyResponses` → `PlatformSatisfactionSurveyServiceImpl.listResponsesByUserId` [遗留核心业务]（DataExportController:366）；`DataExportController.exportSurveyResponses` → `PlatformSatisfactionSurveyServiceImpl.page` [遗留核心业务]（DataExportController:368）；`DataExportController.exportSurveyResponses` → `DataExportController.convertToResponses` [遗留核心业务]（DataExportController:369）；`DataExportController.exportSurveyResponses` → `DataExportController.generateSurveyResponseExcel` [遗留核心业务]（DataExportController:372）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PlatformSatisfactionSurveyServiceImpl.listResponsesBySurveyId`、`PlatformSatisfactionSurveyServiceImpl.listResponsesByUserId`、`PlatformSatisfactionSurveyServiceImpl.page`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataExportController.exportSurveyResponses:363` `surveyId != null` → `responses = platformSurveyService.listResponsesBySurveyId(surveyId)`
  - [分支] `DataExportController.exportSurveyResponses:365` `userId != null` → `responses = platformSurveyService.listResponsesByUserId(userId)`
  - [分支] `DataExportController.exportSurveyResponses:367` `else（前面条件均不满足）` → `Page<PlatformSatisfactionSurvey> page = platformSurveyService.page(1, 1000); responses = convertToResponses(page.getRecords())`
- **异常触发条件**：
  - `DataExportController.exportSurveyResponses:380` 错误返回：`return ResponseEntity.badRequest().body(null);`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 378 行）：`return new ResponseEntity<>(excelData, headers, HttpStatus.OK);`
  - Controller 返回（第 380 行）：`return ResponseEntity.badRequest().body(null);`
  - 组装/转换：`DataExportController.exportSurveyResponses` 存在集合/流式/属性拷贝聚合；`DataExportController.convertToResponses` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            List<PlatformSurveyResponse> responses = new ArrayList<>();

            if (surveyId != null) {
                responses = platformSurveyService.listResponsesBySurveyId(surveyId);
            } else if (userId != null) {
                responses = platformSurveyService.listResponsesByUserId(userId);
            } else {
                Page<PlatformSatisfactionSurvey> page = platformSurveyService.page(1, 1000);
                responses = convertToResponses(page.getRecords());
            }

            byte[] excelData = generateSurveyResponseExcel(responses);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "调查回复数据导出_" + System.currentTimeMillis() + ".xlsx");

            return new ResponseEntity<>(excelData, headers, HttpStatus.OK);
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(null);
        }
```

`PlatformSatisfactionSurveyServiceImpl.listResponsesBySurveyId`（`src/main/java/com/petshop/service/impl/PlatformSatisfactionSurveyServiceImpl.java:95`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 2 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PlatformSatisfactionSurveyServiceImpl.listResponsesBySurveyId、PlatformSatisfactionSurveyServiceImpl.listResponsesByUserId、PlatformSatisfactionSurveyServiceImpl.page），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 10. `GET /api/admin/data-export/statistics` — 获取导出统计信息：获取可导出数据量的统计信息

- **接口标识**：`GET /api/admin/data-export/statistics`（Controller：`DataExportController.getExportStatistics`，`src/main/java/com/petshop/controller/DataExportController.java:385`；方法头行 `386`）
- **模块/用途**：`platform`；获取导出统计信息：获取可导出数据量的统计信息
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `DataExportController.getExportStatistics`（`src/main/java/com/petshop/controller/DataExportController.java:386`）
  - `ReviewService.findAll`（`src/main/java/com/petshop/service/ReviewService.java:341`）
    - `ReviewMapper.selectList` **[READ]** 表 `review`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PetServiceService.findAll`（`src/main/java/com/petshop/service/PetServiceService.java:44`）
    - `PetServiceMapper.selectList` **[READ]** 表 `service`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/mapper/PetServiceMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PlatformSatisfactionSurveyServiceImpl.list`（`src/main/java/com/petshop/service/impl/PlatformSatisfactionSurveyServiceImpl.java:25`）
  - `CrmSatisfactionSurveyServiceImpl.list`（`src/main/java/com/petshop/service/impl/CrmSatisfactionSurveyServiceImpl.java:24`）
  - `AppointmentService.findAll`（`src/main/java/com/petshop/service/AppointmentService.java:968`）
    - `AppointmentMapper.selectList` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `MerchantService.findAll`（`src/main/java/com/petshop/service/MerchantService.java:51`）
    - `MerchantMapper.selectList` **[READ]** 表 `merchant`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `ProductServiceImpl.findAll`（`src/main/java/com/petshop/service/impl/ProductServiceImpl.java:80`）
  - `UserService.findAll`（`src/main/java/com/petshop/service/UserService.java:142`）
    - `UserMapper.selectList` **[READ]** 表 `user`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`review`、`service`、`appointment`、`merchant`、`user`
- **事务边界**：
  - `UserService.findAll`（`src/main/java/com/petshop/service/UserService.java:142`）：@Transactional(readOnly = true)
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataExportController.getExportStatistics` → `ReviewService.findAll` [遗留核心业务]（DataExportController:389）；`DataExportController.getExportStatistics` → `PetServiceService.findAll` [遗留核心业务]（DataExportController:390）；`DataExportController.getExportStatistics` → `PlatformSatisfactionSurveyServiceImpl.list` [遗留核心业务]（DataExportController:391）；`DataExportController.getExportStatistics` → `CrmSatisfactionSurveyServiceImpl.list` [遗留核心业务]（DataExportController:392）；`DataExportController.getExportStatistics` → `AppointmentService.findAll` [遗留核心业务]（DataExportController:393）；`DataExportController.getExportStatistics` → `MerchantService.findAll` [遗留核心业务]（DataExportController:394）；`DataExportController.getExportStatistics` → `ProductServiceImpl.findAll` [遗留核心业务]（DataExportController:395）；`DataExportController.getExportStatistics` → `UserService.findAll` [遗留核心业务]（DataExportController:396）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PlatformSatisfactionSurveyServiceImpl.list`、`CrmSatisfactionSurveyServiceImpl.list`、`ProductServiceImpl.findAll`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`ReviewMapper.selectList` 查 `review`：Wrapper/条件对象：wrapper；Wrapper: wrapper..orderByDesc(Review::getCreatedAt)；`PetServiceMapper.selectList` 查 `service`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）；`AppointmentMapper.selectList` 查 `appointment`：Wrapper/条件对象：wrapper；Wrapper: wrapper..orderByDesc(Appointment::getCreatedAt)；`MerchantMapper.selectList` 查 `merchant`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）；`UserMapper.selectList` 查 `user`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 398 行）：`return ResponseEntity.ok(ApiResponse.success(statistics));`
  - 组装/转换：`DataExportController.getExportStatistics` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> statistics = new HashMap<>();

        statistics.put("totalReviews", reviewService.findAll().size());
        statistics.put("totalServices", petServiceService.findAll().size());
        statistics.put("totalPlatformSurveys", platformSurveyService.list().size());
        statistics.put("totalCrmSurveys", crmSurveyService.list().size());
        statistics.put("totalAppointments", appointmentService.findAll().size());
        statistics.put("totalMerchants", merchantService.findAll().size());
        statistics.put("totalProducts", productService.findAll().size());
        statistics.put("totalUsers", userService.findAll().size());

        return ResponseEntity.ok(ApiResponse.success(statistics));
```

`ReviewService.findAll`（`src/main/java/com/petshop/service/ReviewService.java:341`；方法体共 3 行）：

```java
        LambdaQueryWrapper<Review> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(Review::getCreatedAt);
        return reviewMapper.selectList(wrapper);
```

`PetServiceService.findAll`（`src/main/java/com/petshop/service/PetServiceService.java:44`；方法体共 1 行）：

```java
        return serviceMapper.selectList(null);
```

`AppointmentService.findAll`（`src/main/java/com/petshop/service/AppointmentService.java:968`；方法体共 3 行）：

```java
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(Appointment::getCreatedAt);
        return appointmentMapper.selectList(wrapper);
```

`MerchantService.findAll`（`src/main/java/com/petshop/service/MerchantService.java:51`；方法体共 1 行）：

```java
        return merchantMapper.selectList(null);
```

`UserService.findAll`（`src/main/java/com/petshop/service/UserService.java:142`；方法体共 1 行）：

```java
        return userMapper.selectList(null);
```

> 另有 3 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 11. `POST /api/v1/configs` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/v1/configs`（Controller：`ConfigCenterController.createConfig`，`src/main/java/com/petshop/controller/api/ConfigCenterController.java:26`；方法头行 `27`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<ConfigCenterDTO>>`

**主要调用链**

- `ConfigCenterController.createConfig`（`src/main/java/com/petshop/controller/api/ConfigCenterController.java:27`）
  - `ConfigCenterServiceImpl.createConfig`（`src/main/java/com/petshop/service/impl/ConfigCenterServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ConfigCenterController.createConfig` → `ConfigCenterServiceImpl.createConfig` [遗留核心业务]（ConfigCenterController:29）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ConfigCenterServiceImpl.createConfig`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ConfigCenterController.createConfig:33` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "创建失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 30 行）：`return ResponseEntity.ok(ApiResponse.success("创建配置项成功", dto));`
  - Controller 返回（第 33 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "创建失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ConfigCenterDTO dto = configCenterService.createConfig(request);
            return ResponseEntity.ok(ApiResponse.success("创建配置项成功", dto));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "创建失败：" + e.getMessage()));
        }
```

`ConfigCenterServiceImpl.createConfig`（`src/main/java/com/petshop/service/impl/ConfigCenterServiceImpl.java:19`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ConfigCenterServiceImpl.createConfig），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 12. `PUT /api/v1/configs/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/v1/configs/{id}`（Controller：`ConfigCenterController.updateConfig`，`src/main/java/com/petshop/controller/api/ConfigCenterController.java:38`；方法头行 `39`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<ConfigCenterDTO>>`

**主要调用链**

- `ConfigCenterController.updateConfig`（`src/main/java/com/petshop/controller/api/ConfigCenterController.java:39`）
  - `ConfigCenterServiceImpl.updateConfig`（`src/main/java/com/petshop/service/impl/ConfigCenterServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ConfigCenterController.updateConfig` → `ConfigCenterServiceImpl.updateConfig` [遗留核心业务]（ConfigCenterController:43）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ConfigCenterServiceImpl.updateConfig`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ConfigCenterController.updateConfig:47` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "更新失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 44 行）：`return ResponseEntity.ok(ApiResponse.success("更新配置项成功", dto));`
  - Controller 返回（第 47 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "更新失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ConfigCenterDTO dto = configCenterService.updateConfig(id, request);
            return ResponseEntity.ok(ApiResponse.success("更新配置项成功", dto));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "更新失败：" + e.getMessage()));
        }
```

`ConfigCenterServiceImpl.updateConfig`（`src/main/java/com/petshop/service/impl/ConfigCenterServiceImpl.java:24`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ConfigCenterServiceImpl.updateConfig），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 13. `GET /api/v1/configs/{key}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/v1/configs/{key}`（Controller：`ConfigCenterController.getConfig`，`src/main/java/com/petshop/controller/api/ConfigCenterController.java:52`；方法头行 `53`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<ConfigCenterDTO>>`

**主要调用链**

- `ConfigCenterController.getConfig`（`src/main/java/com/petshop/controller/api/ConfigCenterController.java:53`）
  - `ConfigCenterServiceImpl.getConfigByKey`（`src/main/java/com/petshop/service/impl/ConfigCenterServiceImpl.java:34`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ConfigCenterController.getConfig` → `ConfigCenterServiceImpl.getConfigByKey` [遗留核心业务]（ConfigCenterController:54）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ConfigCenterServiceImpl.getConfigByKey`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `dto == null` 时 → `return ResponseEntity.status(404); .body(ApiResponse.error(404, "配置项不存在"))`（ConfigCenterController.getConfig:55）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ConfigCenterController.getConfig:55` `dto == null` → `return ResponseEntity.status(404); .body(ApiResponse.error(404, "配置项不存在"))`
- **异常触发条件**：
  - `ConfigCenterController.getConfig:56` 错误返回：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "配置项不存在"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 56 行）：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "配置项不存在"));`
  - Controller 返回（第 59 行）：`return ResponseEntity.ok(ApiResponse.success("配置项不存在或已禁用", dto));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ConfigCenterDTO dto = configCenterService.getConfigByKey(key);
        if (dto == null) {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404, "配置项不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success("配置项不存在或已禁用", dto));
```

`ConfigCenterServiceImpl.getConfigByKey`（`src/main/java/com/petshop/service/impl/ConfigCenterServiceImpl.java:34`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ConfigCenterServiceImpl.getConfigByKey），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 14. `GET /api/v1/configs/{key}/value` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/v1/configs/{key}/value`（Controller：`ConfigCenterController.getConfigValue`，`src/main/java/com/petshop/controller/api/ConfigCenterController.java:62`；方法头行 `63`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<String>>`

**主要调用链**

- `ConfigCenterController.getConfigValue`（`src/main/java/com/petshop/controller/api/ConfigCenterController.java:63`）
  - `ConfigCenterServiceImpl.getConfig`（`src/main/java/com/petshop/service/impl/ConfigCenterServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ConfigCenterController.getConfigValue` → `ConfigCenterServiceImpl.getConfig` [遗留核心业务]（ConfigCenterController:64）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ConfigCenterServiceImpl.getConfig`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `value == null` 时 → `return ResponseEntity.status(404); .body(ApiResponse.error(404))`（ConfigCenterController.getConfigValue:65）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ConfigCenterController.getConfigValue:65` `value == null` → `return ResponseEntity.status(404); .body(ApiResponse.error(404))`
- **异常触发条件**：
  - `ConfigCenterController.getConfigValue:66` 错误返回：`return ResponseEntity.status(404) .body(ApiResponse.error(404));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 66 行）：`return ResponseEntity.status(404) .body(ApiResponse.error(404));`
  - Controller 返回（第 69 行）：`return ResponseEntity.ok(ApiResponse.success(value));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        String value = configCenterService.getConfig(key);
        if (value == null) {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404));
        }
        return ResponseEntity.ok(ApiResponse.success(value));
```

`ConfigCenterServiceImpl.getConfig`（`src/main/java/com/petshop/service/impl/ConfigCenterServiceImpl.java:29`；方法体共 1 行）：

```java
        return "";
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ConfigCenterServiceImpl.getConfig），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 15. `GET /api/v1/configs/{id}/history` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/v1/configs/{id}/history`（Controller：`ConfigCenterController.getConfigHistory`，`src/main/java/com/petshop/controller/api/ConfigCenterController.java:72`；方法头行 `73`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<ConfigHistoryDTO>>>`

**主要调用链**

- `ConfigCenterController.getConfigHistory`（`src/main/java/com/petshop/controller/api/ConfigCenterController.java:73`）
  - `ConfigCenterServiceImpl.getConfigHistory`（`src/main/java/com/petshop/service/impl/ConfigCenterServiceImpl.java:44`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ConfigCenterController.getConfigHistory` → `ConfigCenterServiceImpl.getConfigHistory` [遗留核心业务]（ConfigCenterController:74）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ConfigCenterServiceImpl.getConfigHistory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 75 行）：`return ResponseEntity.ok(ApiResponse.success(history));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<ConfigHistoryDTO> history = configCenterService.getConfigHistory(id);
        return ResponseEntity.ok(ApiResponse.success(history));
```

`ConfigCenterServiceImpl.getConfigHistory`（`src/main/java/com/petshop/service/impl/ConfigCenterServiceImpl.java:44`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ConfigCenterServiceImpl.getConfigHistory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 16. `DELETE /api/v1/configs/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`DELETE /api/v1/configs/{id}`（Controller：`ConfigCenterController.deleteConfig`，`src/main/java/com/petshop/controller/api/ConfigCenterController.java:78`；方法头行 `79`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `ConfigCenterController.deleteConfig`（`src/main/java/com/petshop/controller/api/ConfigCenterController.java:79`）
  - `ConfigCenterServiceImpl.deleteConfig`（`src/main/java/com/petshop/service/impl/ConfigCenterServiceImpl.java:49`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ConfigCenterController.deleteConfig` → `ConfigCenterServiceImpl.deleteConfig` [遗留核心业务]（ConfigCenterController:81）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ConfigCenterServiceImpl.deleteConfig`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `ConfigCenterController.deleteConfig:82` `result` → `return ResponseEntity.ok(ApiResponse.success("删除配置项成功", true))`
  - [分支] `ConfigCenterController.deleteConfig:84` `else（前面条件均不满足）` → `return ResponseEntity.status(404)`
- **异常触发条件**：
  - `ConfigCenterController.deleteConfig:85` 错误返回：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "配置项不存在"));`
  - `ConfigCenterController.deleteConfig:90` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "删除失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 83 行）：`return ResponseEntity.ok(ApiResponse.success("删除配置项成功", true));`
  - Controller 返回（第 85 行）：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "配置项不存在"));`
  - Controller 返回（第 90 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "删除失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            boolean result = configCenterService.deleteConfig(id);
            if (result) {
                return ResponseEntity.ok(ApiResponse.success("删除配置项成功", true));
            } else {
                return ResponseEntity.status(404)
                        .body(ApiResponse.error(404, "配置项不存在"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "删除失败：" + e.getMessage()));
        }
```

`ConfigCenterServiceImpl.deleteConfig`（`src/main/java/com/petshop/service/impl/ConfigCenterServiceImpl.java:49`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ConfigCenterServiceImpl.deleteConfig），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 17. `GET /api/v1/configs/module/{module}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/v1/configs/module/{module}`（Controller：`ConfigCenterController.getConfigsByModule`，`src/main/java/com/petshop/controller/api/ConfigCenterController.java:95`；方法头行 `96`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<ConfigCenterDTO>>>`

**主要调用链**

- `ConfigCenterController.getConfigsByModule`（`src/main/java/com/petshop/controller/api/ConfigCenterController.java:96`）
  - `ConfigCenterServiceImpl.getConfigsByModule`（`src/main/java/com/petshop/service/impl/ConfigCenterServiceImpl.java:59`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ConfigCenterController.getConfigsByModule` → `ConfigCenterServiceImpl.getConfigsByModule` [遗留核心业务]（ConfigCenterController:97）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ConfigCenterServiceImpl.getConfigsByModule`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 98 行）：`return ResponseEntity.ok(ApiResponse.success("配置项不存在", configs));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<ConfigCenterDTO> configs = configCenterService.getConfigsByModule(module);
        return ResponseEntity.ok(ApiResponse.success("配置项不存在", configs));
```

`ConfigCenterServiceImpl.getConfigsByModule`（`src/main/java/com/petshop/service/impl/ConfigCenterServiceImpl.java:59`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ConfigCenterServiceImpl.getConfigsByModule），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 18. `POST /api/v1/configs/query` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/v1/configs/query`（Controller：`ConfigCenterController.queryConfigs`，`src/main/java/com/petshop/controller/api/ConfigCenterController.java:101`；方法头行 `102`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Page<ConfigCenterDTO>>>`

**主要调用链**

- `ConfigCenterController.queryConfigs`（`src/main/java/com/petshop/controller/api/ConfigCenterController.java:102`）
  - `ConfigCenterServiceImpl.queryConfigs`（`src/main/java/com/petshop/service/impl/ConfigCenterServiceImpl.java:54`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ConfigCenterController.queryConfigs` → `ConfigCenterServiceImpl.queryConfigs` [遗留核心业务]（ConfigCenterController:103）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ConfigCenterServiceImpl.queryConfigs`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 104 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Page<ConfigCenterDTO> result = configCenterService.queryConfigs(request);
        return ResponseEntity.ok(ApiResponse.success(result));
```

`ConfigCenterServiceImpl.queryConfigs`（`src/main/java/com/petshop/service/impl/ConfigCenterServiceImpl.java:54`；方法体共 1 行）：

```java
        return new Page<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ConfigCenterServiceImpl.queryConfigs），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 19. `GET /api/v1/configs/detail/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/v1/configs/detail/{id}`（Controller：`ConfigCenterController.getConfigById`，`src/main/java/com/petshop/controller/api/ConfigCenterController.java:107`；方法头行 `108`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<ConfigCenterDTO>>`

**主要调用链**

- `ConfigCenterController.getConfigById`（`src/main/java/com/petshop/controller/api/ConfigCenterController.java:108`）
  - `ConfigCenterServiceImpl.getConfigById`（`src/main/java/com/petshop/service/impl/ConfigCenterServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ConfigCenterController.getConfigById` → `ConfigCenterServiceImpl.getConfigById` [遗留核心业务]（ConfigCenterController:109）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ConfigCenterServiceImpl.getConfigById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `dto == null` 时 → `return ResponseEntity.status(404); .body(ApiResponse.error(404))`（ConfigCenterController.getConfigById:110）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ConfigCenterController.getConfigById:110` `dto == null` → `return ResponseEntity.status(404); .body(ApiResponse.error(404))`
- **异常触发条件**：
  - `ConfigCenterController.getConfigById:111` 错误返回：`return ResponseEntity.status(404) .body(ApiResponse.error(404));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 111 行）：`return ResponseEntity.status(404) .body(ApiResponse.error(404));`
  - Controller 返回（第 114 行）：`return ResponseEntity.ok(ApiResponse.success(dto));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ConfigCenterDTO dto = configCenterService.getConfigById(id);
        if (dto == null) {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404));
        }
        return ResponseEntity.ok(ApiResponse.success(dto));
```

`ConfigCenterServiceImpl.getConfigById`（`src/main/java/com/petshop/service/impl/ConfigCenterServiceImpl.java:39`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ConfigCenterServiceImpl.getConfigById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 20. `GET /api/admin/data/overview` — 获取概览数据：获取平台的概览统计数据，包括用户数、商家数、订单数、营收等

- **接口标识**：`GET /api/admin/data/overview`（Controller：`DataStatisticsController.getOverview`，`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:58`；方法头行 `59`）
- **模块/用途**：`platform`；获取概览数据：获取平台的概览统计数据，包括用户数、商家数、订单数、营收等
- **返回类型**：`ResponseEntity<DataOverviewDTO>`

**主要调用链**

- `DataStatisticsController.getOverview`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:59`）
  - `DataStatisticsController.isAdminAuthenticated`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:45`）
  - `DataStatisticsServiceImpl.getOverview`（`src/main/java/com/petshop/service/platform/impl/DataStatisticsServiceImpl.java:13`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && au…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataStatisticsController.getOverview` → `DataStatisticsController.isAdminAuthenticated` [遗留核心业务]（DataStatisticsController:60）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DataStatisticsServiceImpl.getOverview`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataStatisticsController.getOverview:60` `!isAdminAuthenticated()` → `return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()`
  - [分支] `DataStatisticsController.isAdminAuthenticated:47` `authentication != null && authentication.isAuthenticated()` → `return authentication.getAuthorities().stream()`
- **异常触发条件**：
  - `DataStatisticsController.getOverview:61` 错误返回：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && authentication.isAu
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 61 行）：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
  - Controller 返回（第 66 行）：`return ResponseEntity.ok(overview);`
  - 组装/转换：`DataStatisticsController.isAdminAuthenticated` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        DataOverviewDTO overview = dataStatisticsService.getOverview();
        return ResponseEntity.ok(overview);
```

`DataStatisticsServiceImpl.getOverview`（`src/main/java/com/petshop/service/platform/impl/DataStatisticsServiceImpl.java:13`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DataStatisticsServiceImpl.getOverview），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 21. `GET /api/admin/data/revenue` — 获取营收统计：获取指定日期范围内的营收统计数据

- **接口标识**：`GET /api/admin/data/revenue`（Controller：`DataStatisticsController.getRevenueStats`，`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:73`；方法头行 `74`）
- **模块/用途**：`platform`；获取营收统计：获取指定日期范围内的营收统计数据
- **返回类型**：`ResponseEntity<RevenueStatsDTO>`

**主要调用链**

- `DataStatisticsController.getRevenueStats`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:74`）
  - `DataStatisticsController.isAdminAuthenticated`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:45`）
  - `DataStatisticsServiceImpl.getRevenueStats`（`src/main/java/com/petshop/service/platform/impl/DataStatisticsServiceImpl.java:18`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && au…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataStatisticsController.getRevenueStats` → `DataStatisticsController.isAdminAuthenticated` [遗留核心业务]（DataStatisticsController:79）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DataStatisticsServiceImpl.getRevenueStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataStatisticsController.getRevenueStats:79` `!isAdminAuthenticated()` → `return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()`
  - [分支] `DataStatisticsController.isAdminAuthenticated:47` `authentication != null && authentication.isAuthenticated()` → `return authentication.getAuthorities().stream()`
- **异常触发条件**：
  - `DataStatisticsController.getRevenueStats:80` 错误返回：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && authentication.isAu
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 80 行）：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
  - Controller 返回（第 85 行）：`return ResponseEntity.ok(stats);`
  - 组装/转换：`DataStatisticsController.isAdminAuthenticated` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        RevenueStatsDTO stats = dataStatisticsService.getRevenueStats(startDate, endDate);
        return ResponseEntity.ok(stats);
```

`DataStatisticsServiceImpl.getRevenueStats`（`src/main/java/com/petshop/service/platform/impl/DataStatisticsServiceImpl.java:18`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DataStatisticsServiceImpl.getRevenueStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 22. `GET /api/admin/data/orders` — 获取订单统计：获取指定日期范围内的订单统计数据

- **接口标识**：`GET /api/admin/data/orders`（Controller：`DataStatisticsController.getOrderStats`，`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:92`；方法头行 `93`）
- **模块/用途**：`platform`；获取订单统计：获取指定日期范围内的订单统计数据
- **返回类型**：`ResponseEntity<OrderStatsDTO>`

**主要调用链**

- `DataStatisticsController.getOrderStats`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:93`）
  - `DataStatisticsController.isAdminAuthenticated`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:45`）
  - `DataStatisticsServiceImpl.getOrderStats`（`src/main/java/com/petshop/service/platform/impl/DataStatisticsServiceImpl.java:23`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && au…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataStatisticsController.getOrderStats` → `DataStatisticsController.isAdminAuthenticated` [遗留核心业务]（DataStatisticsController:98）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DataStatisticsServiceImpl.getOrderStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataStatisticsController.getOrderStats:98` `!isAdminAuthenticated()` → `return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()`
  - [分支] `DataStatisticsController.isAdminAuthenticated:47` `authentication != null && authentication.isAuthenticated()` → `return authentication.getAuthorities().stream()`
- **异常触发条件**：
  - `DataStatisticsController.getOrderStats:99` 错误返回：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && authentication.isAu
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 99 行）：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
  - Controller 返回（第 104 行）：`return ResponseEntity.ok(stats);`
  - 组装/转换：`DataStatisticsController.isAdminAuthenticated` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        OrderStatsDTO stats = dataStatisticsService.getOrderStats(startDate, endDate);
        return ResponseEntity.ok(stats);
```

`DataStatisticsServiceImpl.getOrderStats`（`src/main/java/com/petshop/service/platform/impl/DataStatisticsServiceImpl.java:23`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DataStatisticsServiceImpl.getOrderStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 23. `GET /api/admin/data/users` — 获取用户统计：获取指定日期范围内的用户统计数据

- **接口标识**：`GET /api/admin/data/users`（Controller：`DataStatisticsController.getUserStats`，`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:111`；方法头行 `112`）
- **模块/用途**：`platform`；获取用户统计：获取指定日期范围内的用户统计数据
- **返回类型**：`ResponseEntity<UserStatsDTO>`

**主要调用链**

- `DataStatisticsController.getUserStats`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:112`）
  - `DataStatisticsController.isAdminAuthenticated`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:45`）
  - `DataStatisticsServiceImpl.getUserStats`（`src/main/java/com/petshop/service/platform/impl/DataStatisticsServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && au…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataStatisticsController.getUserStats` → `DataStatisticsController.isAdminAuthenticated` [遗留核心业务]（DataStatisticsController:117）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DataStatisticsServiceImpl.getUserStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataStatisticsController.getUserStats:117` `!isAdminAuthenticated()` → `return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()`
  - [分支] `DataStatisticsController.isAdminAuthenticated:47` `authentication != null && authentication.isAuthenticated()` → `return authentication.getAuthorities().stream()`
- **异常触发条件**：
  - `DataStatisticsController.getUserStats:118` 错误返回：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && authentication.isAu
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 118 行）：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
  - Controller 返回（第 123 行）：`return ResponseEntity.ok(stats);`
  - 组装/转换：`DataStatisticsController.isAdminAuthenticated` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        UserStatsDTO stats = dataStatisticsService.getUserStats(startDate, endDate);
        return ResponseEntity.ok(stats);
```

`DataStatisticsServiceImpl.getUserStats`（`src/main/java/com/petshop/service/platform/impl/DataStatisticsServiceImpl.java:28`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DataStatisticsServiceImpl.getUserStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 24. `GET /api/admin/data/shops` — 获取店铺统计：获取指定日期范围内的店铺统计数据

- **接口标识**：`GET /api/admin/data/shops`（Controller：`DataStatisticsController.getShopStats`，`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:130`；方法头行 `131`）
- **模块/用途**：`platform`；获取店铺统计：获取指定日期范围内的店铺统计数据
- **返回类型**：`ResponseEntity<ShopStatsDTO>`

**主要调用链**

- `DataStatisticsController.getShopStats`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:131`）
  - `DataStatisticsController.isAdminAuthenticated`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:45`）
  - `DataStatisticsServiceImpl.getShopStats`（`src/main/java/com/petshop/service/platform/impl/DataStatisticsServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && au…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataStatisticsController.getShopStats` → `DataStatisticsController.isAdminAuthenticated` [遗留核心业务]（DataStatisticsController:136）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DataStatisticsServiceImpl.getShopStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataStatisticsController.getShopStats:136` `!isAdminAuthenticated()` → `return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()`
  - [分支] `DataStatisticsController.isAdminAuthenticated:47` `authentication != null && authentication.isAuthenticated()` → `return authentication.getAuthorities().stream()`
- **异常触发条件**：
  - `DataStatisticsController.getShopStats:137` 错误返回：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && authentication.isAu
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 137 行）：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
  - Controller 返回（第 142 行）：`return ResponseEntity.ok(stats);`
  - 组装/转换：`DataStatisticsController.isAdminAuthenticated` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        ShopStatsDTO stats = dataStatisticsService.getShopStats(startDate, endDate);
        return ResponseEntity.ok(stats);
```

`DataStatisticsServiceImpl.getShopStats`（`src/main/java/com/petshop/service/platform/impl/DataStatisticsServiceImpl.java:33`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DataStatisticsServiceImpl.getShopStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 25. `GET /api/admin/data/products` — 获取商品统计：获取指定日期范围内的商品统计数据

- **接口标识**：`GET /api/admin/data/products`（Controller：`DataStatisticsController.getProductStats`，`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:149`；方法头行 `150`）
- **模块/用途**：`platform`；获取商品统计：获取指定日期范围内的商品统计数据
- **返回类型**：`ResponseEntity<ProductStatsDTO>`

**主要调用链**

- `DataStatisticsController.getProductStats`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:150`）
  - `DataStatisticsController.isAdminAuthenticated`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:45`）
  - `DataStatisticsServiceImpl.getProductStats`（`src/main/java/com/petshop/service/platform/impl/DataStatisticsServiceImpl.java:38`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && au…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataStatisticsController.getProductStats` → `DataStatisticsController.isAdminAuthenticated` [遗留核心业务]（DataStatisticsController:155）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DataStatisticsServiceImpl.getProductStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataStatisticsController.getProductStats:155` `!isAdminAuthenticated()` → `return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()`
  - [分支] `DataStatisticsController.isAdminAuthenticated:47` `authentication != null && authentication.isAuthenticated()` → `return authentication.getAuthorities().stream()`
- **异常触发条件**：
  - `DataStatisticsController.getProductStats:156` 错误返回：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && authentication.isAu
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 156 行）：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
  - Controller 返回（第 161 行）：`return ResponseEntity.ok(stats);`
  - 组装/转换：`DataStatisticsController.isAdminAuthenticated` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        ProductStatsDTO stats = dataStatisticsService.getProductStats(startDate, endDate);
        return ResponseEntity.ok(stats);
```

`DataStatisticsServiceImpl.getProductStats`（`src/main/java/com/petshop/service/platform/impl/DataStatisticsServiceImpl.java:38`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DataStatisticsServiceImpl.getProductStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 26. `POST /api/admin/data/export` — 导出数据：导出统计数据为 Excel 文件

- **接口标识**：`POST /api/admin/data/export`（Controller：`DataStatisticsController.exportData`，`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:168`；方法头行 `169`）
- **模块/用途**：`platform`；导出数据：导出统计数据为 Excel 文件
- **返回类型**：`ResponseEntity<DataExportResponse>`

**主要调用链**

- `DataStatisticsController.exportData`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:169`）
  - `DataStatisticsController.isAdminAuthenticated`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:45`）
  - `DataExportServiceImpl.exportData`（`src/main/java/com/petshop/service/platform/impl/DataExportServiceImpl.java:13`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && au…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataStatisticsController.exportData` → `DataStatisticsController.isAdminAuthenticated` [遗留核心业务]（DataStatisticsController:170）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DataExportServiceImpl.exportData`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataStatisticsController.exportData:170` `!isAdminAuthenticated()` → `return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()`
  - [分支] `DataStatisticsController.isAdminAuthenticated:47` `authentication != null && authentication.isAuthenticated()` → `return authentication.getAuthorities().stream()`
- **异常触发条件**：
  - `DataStatisticsController.exportData:171` 错误返回：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && authentication.isAu
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 171 行）：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
  - Controller 返回（第 176 行）：`return ResponseEntity.ok(response);`
  - 组装/转换：`DataStatisticsController.isAdminAuthenticated` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        DataExportResponse response = dataExportService.exportData(request);
        return ResponseEntity.ok(response);
```

`DataExportServiceImpl.exportData`（`src/main/java/com/petshop/service/platform/impl/DataExportServiceImpl.java:13`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DataExportServiceImpl.exportData），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 27. `GET /api/admin/data/warnings` — 获取预警列表：获取数据预警列表，支持按状态和级别筛选

- **接口标识**：`GET /api/admin/data/warnings`（Controller：`DataStatisticsController.getWarnings`，`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:183`；方法头行 `184`）
- **模块/用途**：`platform`；获取预警列表：获取数据预警列表，支持按状态和级别筛选
- **返回类型**：`ResponseEntity<List<DataWarningDTO>>`

**主要调用链**

- `DataStatisticsController.getWarnings`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:184`）
  - `DataStatisticsController.isAdminAuthenticated`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:45`）
  - `DataWarningServiceImpl.getWarnings`（`src/main/java/com/petshop/service/platform/impl/DataWarningServiceImpl.java:14`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && au…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataStatisticsController.getWarnings` → `DataStatisticsController.isAdminAuthenticated` [遗留核心业务]（DataStatisticsController:189）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DataWarningServiceImpl.getWarnings`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataStatisticsController.getWarnings:189` `!isAdminAuthenticated()` → `return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()`
  - [分支] `DataStatisticsController.isAdminAuthenticated:47` `authentication != null && authentication.isAuthenticated()` → `return authentication.getAuthorities().stream()`
- **异常触发条件**：
  - `DataStatisticsController.getWarnings:190` 错误返回：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && authentication.isAu
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 190 行）：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
  - Controller 返回（第 195 行）：`return ResponseEntity.ok(warnings);`
  - 组装/转换：`DataStatisticsController.isAdminAuthenticated` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        List<DataWarningDTO> warnings = dataWarningService.getWarnings(status, level);
        return ResponseEntity.ok(warnings);
```

`DataWarningServiceImpl.getWarnings`（`src/main/java/com/petshop/service/platform/impl/DataWarningServiceImpl.java:14`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DataWarningServiceImpl.getWarnings），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 28. `PUT /api/admin/data/warnings/{id}/handle` — 处理预警：处理指定的数据预警

- **接口标识**：`PUT /api/admin/data/warnings/{id}/handle`（Controller：`DataStatisticsController.handleWarning`，`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:202`；方法头行 `203`）
- **模块/用途**：`platform`；处理预警：处理指定的数据预警
- **返回类型**：`ResponseEntity<Boolean>`

**主要调用链**

- `DataStatisticsController.handleWarning`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:203`）
  - `DataStatisticsController.isAdminAuthenticated`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:45`）
  - `DataWarningServiceImpl.handleWarning`（`src/main/java/com/petshop/service/platform/impl/DataWarningServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && au…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataStatisticsController.handleWarning` → `DataStatisticsController.isAdminAuthenticated` [遗留核心业务]（DataStatisticsController:207）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DataWarningServiceImpl.handleWarning`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataStatisticsController.handleWarning:207` `!isAdminAuthenticated()` → `return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()`
  - [分支] `DataStatisticsController.isAdminAuthenticated:47` `authentication != null && authentication.isAuthenticated()` → `return authentication.getAuthorities().stream()`
- **异常触发条件**：
  - `DataStatisticsController.handleWarning:208` 错误返回：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && authentication.isAu
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 208 行）：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
  - Controller 返回（第 213 行）：`return ResponseEntity.ok(result);`
  - 组装/转换：`DataStatisticsController.isAdminAuthenticated` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        boolean result = dataWarningService.handleWarning(id, handler, remark);
        return ResponseEntity.ok(result);
```

`DataWarningServiceImpl.handleWarning`（`src/main/java/com/petshop/service/platform/impl/DataWarningServiceImpl.java:24`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DataWarningServiceImpl.handleWarning），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 29. `GET /api/admin/data/warnings/rules` — 获取预警规则列表：获取所有数据预警规则

- **接口标识**：`GET /api/admin/data/warnings/rules`（Controller：`DataStatisticsController.getWarningRules`，`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:220`；方法头行 `221`）
- **模块/用途**：`platform`；获取预警规则列表：获取所有数据预警规则
- **返回类型**：`ResponseEntity<List<WarningRuleDTO>>`

**主要调用链**

- `DataStatisticsController.getWarningRules`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:221`）
  - `DataStatisticsController.isAdminAuthenticated`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:45`）
  - `DataWarningServiceImpl.getWarningRules`（`src/main/java/com/petshop/service/platform/impl/DataWarningServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && au…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataStatisticsController.getWarningRules` → `DataStatisticsController.isAdminAuthenticated` [遗留核心业务]（DataStatisticsController:222）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DataWarningServiceImpl.getWarningRules`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataStatisticsController.getWarningRules:222` `!isAdminAuthenticated()` → `return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()`
  - [分支] `DataStatisticsController.isAdminAuthenticated:47` `authentication != null && authentication.isAuthenticated()` → `return authentication.getAuthorities().stream()`
- **异常触发条件**：
  - `DataStatisticsController.getWarningRules:223` 错误返回：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && authentication.isAu
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 223 行）：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
  - Controller 返回（第 228 行）：`return ResponseEntity.ok(rules);`
  - 组装/转换：`DataStatisticsController.isAdminAuthenticated` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        List<WarningRuleDTO> rules = dataWarningService.getWarningRules();
        return ResponseEntity.ok(rules);
```

`DataWarningServiceImpl.getWarningRules`（`src/main/java/com/petshop/service/platform/impl/DataWarningServiceImpl.java:29`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DataWarningServiceImpl.getWarningRules），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 30. `PUT /api/admin/data/warnings/rules` — 更新预警规则：更新指定的数据预警规则

- **接口标识**：`PUT /api/admin/data/warnings/rules`（Controller：`DataStatisticsController.updateWarningRule`，`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:235`；方法头行 `236`）
- **模块/用途**：`platform`；更新预警规则：更新指定的数据预警规则
- **返回类型**：`ResponseEntity<Boolean>`

**主要调用链**

- `DataStatisticsController.updateWarningRule`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:236`）
  - `DataStatisticsController.isAdminAuthenticated`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:45`）
  - `DataWarningServiceImpl.updateWarningRule`（`src/main/java/com/petshop/service/platform/impl/DataWarningServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && au…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataStatisticsController.updateWarningRule` → `DataStatisticsController.isAdminAuthenticated` [遗留核心业务]（DataStatisticsController:237）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DataWarningServiceImpl.updateWarningRule`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataStatisticsController.updateWarningRule:237` `!isAdminAuthenticated()` → `return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()`
  - [分支] `DataStatisticsController.isAdminAuthenticated:47` `authentication != null && authentication.isAuthenticated()` → `return authentication.getAuthorities().stream()`
- **异常触发条件**：
  - `DataStatisticsController.updateWarningRule:238` 错误返回：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && authentication.isAu
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 238 行）：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
  - Controller 返回（第 243 行）：`return ResponseEntity.ok(result);`
  - 组装/转换：`DataStatisticsController.isAdminAuthenticated` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        boolean result = dataWarningService.updateWarningRule(rule);
        return ResponseEntity.ok(result);
```

`DataWarningServiceImpl.updateWarningRule`（`src/main/java/com/petshop/service/platform/impl/DataWarningServiceImpl.java:39`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DataWarningServiceImpl.updateWarningRule），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 31. `POST /api/admin/data/check/revenue` — 触发营收异常检查：手动触发营收数据异常检查

- **接口标识**：`POST /api/admin/data/check/revenue`（Controller：`DataStatisticsController.checkRevenueAnomaly`，`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:250`；方法头行 `251`）
- **模块/用途**：`platform`；触发营收异常检查：手动触发营收数据异常检查
- **返回类型**：`ResponseEntity<Void>`

**主要调用链**

- `DataStatisticsController.checkRevenueAnomaly`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:251`）
  - `DataStatisticsController.isAdminAuthenticated`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:45`）
  - `DataWarningServiceImpl.checkRevenueAnomaly`（`src/main/java/com/petshop/service/platform/impl/DataWarningServiceImpl.java:50`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && au…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataStatisticsController.checkRevenueAnomaly` → `DataStatisticsController.isAdminAuthenticated` [遗留核心业务]（DataStatisticsController:252）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DataWarningServiceImpl.checkRevenueAnomaly`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataStatisticsController.checkRevenueAnomaly:252` `!isAdminAuthenticated()` → `return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()`
  - [分支] `DataStatisticsController.isAdminAuthenticated:47` `authentication != null && authentication.isAuthenticated()` → `return authentication.getAuthorities().stream()`
- **异常触发条件**：
  - `DataStatisticsController.checkRevenueAnomaly:253` 错误返回：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && authentication.isAu
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 253 行）：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
  - Controller 返回（第 258 行）：`return ResponseEntity.ok().build();`
  - 组装/转换：`DataStatisticsController.isAdminAuthenticated` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        dataWarningService.checkRevenueAnomaly();
        return ResponseEntity.ok().build();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DataWarningServiceImpl.checkRevenueAnomaly），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 32. `POST /api/admin/data/check/orders` — 触发订单异常检查：手动触发订单数据异常检查

- **接口标识**：`POST /api/admin/data/check/orders`（Controller：`DataStatisticsController.checkOrderAnomaly`，`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:265`；方法头行 `266`）
- **模块/用途**：`platform`；触发订单异常检查：手动触发订单数据异常检查
- **返回类型**：`ResponseEntity<Void>`

**主要调用链**

- `DataStatisticsController.checkOrderAnomaly`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:266`）
  - `DataStatisticsController.isAdminAuthenticated`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:45`）
  - `DataWarningServiceImpl.checkOrderAnomaly`（`src/main/java/com/petshop/service/platform/impl/DataWarningServiceImpl.java:55`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && au…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataStatisticsController.checkOrderAnomaly` → `DataStatisticsController.isAdminAuthenticated` [遗留核心业务]（DataStatisticsController:267）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DataWarningServiceImpl.checkOrderAnomaly`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataStatisticsController.checkOrderAnomaly:267` `!isAdminAuthenticated()` → `return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()`
  - [分支] `DataStatisticsController.isAdminAuthenticated:47` `authentication != null && authentication.isAuthenticated()` → `return authentication.getAuthorities().stream()`
- **异常触发条件**：
  - `DataStatisticsController.checkOrderAnomaly:268` 错误返回：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && authentication.isAu
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 268 行）：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
  - Controller 返回（第 273 行）：`return ResponseEntity.ok().build();`
  - 组装/转换：`DataStatisticsController.isAdminAuthenticated` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        dataWarningService.checkOrderAnomaly();
        return ResponseEntity.ok().build();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DataWarningServiceImpl.checkOrderAnomaly），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 33. `POST /api/admin/data/check/users` — 触发用户异常检查：手动触发用户数据异常检查

- **接口标识**：`POST /api/admin/data/check/users`（Controller：`DataStatisticsController.checkUserAnomaly`，`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:280`；方法头行 `281`）
- **模块/用途**：`platform`；触发用户异常检查：手动触发用户数据异常检查
- **返回类型**：`ResponseEntity<Void>`

**主要调用链**

- `DataStatisticsController.checkUserAnomaly`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:281`）
  - `DataStatisticsController.isAdminAuthenticated`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:45`）
  - `DataWarningServiceImpl.checkUserAnomaly`（`src/main/java/com/petshop/service/platform/impl/DataWarningServiceImpl.java:60`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && au…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataStatisticsController.checkUserAnomaly` → `DataStatisticsController.isAdminAuthenticated` [遗留核心业务]（DataStatisticsController:282）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DataWarningServiceImpl.checkUserAnomaly`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataStatisticsController.checkUserAnomaly:282` `!isAdminAuthenticated()` → `return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()`
  - [分支] `DataStatisticsController.isAdminAuthenticated:47` `authentication != null && authentication.isAuthenticated()` → `return authentication.getAuthorities().stream()`
- **异常触发条件**：
  - `DataStatisticsController.checkUserAnomaly:283` 错误返回：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && authentication.isAu
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 283 行）：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
  - Controller 返回（第 288 行）：`return ResponseEntity.ok().build();`
  - 组装/转换：`DataStatisticsController.isAdminAuthenticated` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        dataWarningService.checkUserAnomaly();
        return ResponseEntity.ok().build();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DataWarningServiceImpl.checkUserAnomaly），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 34. `POST /api/admin/data/check/shops` — 触发店铺异常检查：手动触发店铺数据异常检查

- **接口标识**：`POST /api/admin/data/check/shops`（Controller：`DataStatisticsController.checkShopAnomaly`，`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:295`；方法头行 `296`）
- **模块/用途**：`platform`；触发店铺异常检查：手动触发店铺数据异常检查
- **返回类型**：`ResponseEntity<Void>`

**主要调用链**

- `DataStatisticsController.checkShopAnomaly`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:296`）
  - `DataStatisticsController.isAdminAuthenticated`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:45`）
  - `DataWarningServiceImpl.checkShopAnomaly`（`src/main/java/com/petshop/service/platform/impl/DataWarningServiceImpl.java:65`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && au…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataStatisticsController.checkShopAnomaly` → `DataStatisticsController.isAdminAuthenticated` [遗留核心业务]（DataStatisticsController:297）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DataWarningServiceImpl.checkShopAnomaly`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataStatisticsController.checkShopAnomaly:297` `!isAdminAuthenticated()` → `return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()`
  - [分支] `DataStatisticsController.isAdminAuthenticated:47` `authentication != null && authentication.isAuthenticated()` → `return authentication.getAuthorities().stream()`
- **异常触发条件**：
  - `DataStatisticsController.checkShopAnomaly:298` 错误返回：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && authentication.isAu
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 298 行）：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
  - Controller 返回（第 303 行）：`return ResponseEntity.ok().build();`
  - 组装/转换：`DataStatisticsController.isAdminAuthenticated` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        dataWarningService.checkShopAnomaly();
        return ResponseEntity.ok().build();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DataWarningServiceImpl.checkShopAnomaly），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 35. `POST /api/admin/data/check/products` — 触发商品异常检查：手动触发商品数据异常检查

- **接口标识**：`POST /api/admin/data/check/products`（Controller：`DataStatisticsController.checkProductAnomaly`，`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:310`；方法头行 `311`）
- **模块/用途**：`platform`；触发商品异常检查：手动触发商品数据异常检查
- **返回类型**：`ResponseEntity<Void>`

**主要调用链**

- `DataStatisticsController.checkProductAnomaly`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:311`）
  - `DataStatisticsController.isAdminAuthenticated`（`src/main/java/com/petshop/controller/api/admin/DataStatisticsController.java:45`）
  - `DataWarningServiceImpl.checkProductAnomaly`（`src/main/java/com/petshop/service/platform/impl/DataWarningServiceImpl.java:70`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && au…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DataStatisticsController.checkProductAnomaly` → `DataStatisticsController.isAdminAuthenticated` [遗留核心业务]（DataStatisticsController:312）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DataWarningServiceImpl.checkProductAnomaly`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DataStatisticsController.checkProductAnomaly:312` `!isAdminAuthenticated()` → `return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()`
  - [分支] `DataStatisticsController.isAdminAuthenticated:47` `authentication != null && authentication.isAuthenticated()` → `return authentication.getAuthorities().stream()`
- **异常触发条件**：
  - `DataStatisticsController.checkProductAnomaly:313` 错误返回：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：DataStatisticsController.isAdminAuthenticated:46 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && authentication.isAu
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 313 行）：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();`
  - Controller 返回（第 318 行）：`return ResponseEntity.ok().build();`
  - 组装/转换：`DataStatisticsController.isAdminAuthenticated` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        dataWarningService.checkProductAnomaly();
        return ResponseEntity.ok().build();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DataWarningServiceImpl.checkProductAnomaly），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 36. `GET /api/admin/operation/users` — 获取运营人员列表：获取运营人员列表，支持关键字、部门、状态筛选和分页

- **接口标识**：`GET /api/admin/operation/users`（Controller：`OperationController.getUsers`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:46`；方法头行 `48`）
- **模块/用途**：`platform`；获取运营人员列表：获取运营人员列表，支持关键字、部门、状态筛选和分页
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `OperationController.getUsers`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:48`）
  - `OperationUserService.getUsers`（`src/main/java/com/petshop/service/platform/OperationUserService.java:40`）
    - `OperationUserMapper.selectPage` **[READ]** 表 `operation_user`；条件：`Wrapper/条件对象：userPage, wrapper`（来源 `src/main/java/com/petshop/mapper/OperationUserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `OperationController.buildPageResult`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:428`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`operation_user`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OperationController.getUsers` → `OperationController.buildPageResult` [遗留核心业务]（OperationController:63）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:user:view"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`OperationUserMapper.selectPage` 查 `operation_user`：Wrapper/条件对象：userPage, wrapper；Wrapper: wrapper..and(w -> w.like(OperationUser::getUsername, keyword) .or().like(OperationUser::getRealName, keyword) .or().like(Operatio…。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `OperationUserService.getUsers:44` `keyword != null && !keyword.trim().isEmpty()` → `wrapper.and(w -> w.like(OperationUser::getUsername, keyword); .or().like(OperationUser::getRealName, keyword)`
  - [分支] `OperationUserService.getUsers:51` `department != null && !department.trim().isEmpty()` → `wrapper.eq(OperationUser::getDepartment, department)`
  - [分支] `OperationUserService.getUsers:55` `status != null && !status.trim().isEmpty()` → `wrapper.eq(OperationUser::getStatus, status)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 60 行）：`return dto;`
  - Controller 返回（第 63 行）：`return buildPageResult(dtoList, userPage.getTotal(), userPage.getPages(), page, pageSize);`
  - 组装/转换：`OperationController.getUsers` 存在集合/流式/属性拷贝聚合；`OperationController.buildPageResult` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：OperationController.getUsers：`BeanUtils.copyProperties(user, dto)`
- **Controller 实现摘录**：

```java
        var userPage = operationUserService.getUsers(keyword, department, status, page, pageSize);

        List<OperationUserDTO> dtoList = userPage.getRecords().stream().map(user -> {
            OperationUserDTO dto = new OperationUserDTO();
            BeanUtils.copyProperties(user, dto);
            return dto;
        }).collect(Collectors.toList());

        return buildPageResult(dtoList, userPage.getTotal(), userPage.getPages(), page, pageSize);
```

`OperationUserService.getUsers`（`src/main/java/com/petshop/service/platform/OperationUserService.java:40`；方法体共 20 行）：

```java
        Page<OperationUser> userPage = new Page<>(page, pageSize);
        LambdaQueryWrapper<OperationUser> wrapper = new LambdaQueryWrapper<>();

        if (keyword != null && !keyword.trim().isEmpty()) {
            wrapper.and(w -> w.like(OperationUser::getUsername, keyword)
                    .or().like(OperationUser::getRealName, keyword)
                    .or().like(OperationUser::getEmployeeId, keyword)
                    .or().like(OperationUser::getEmail, keyword));
        }

        if (department != null && !department.trim().isEmpty()) {
            wrapper.eq(OperationUser::getDepartment, department);
        }

        if (status != null && !status.trim().isEmpty()) {
            wrapper.eq(OperationUser::getStatus, status);
    // …（已截断，共 20 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 37. `POST /api/admin/operation/users` — 创建运营人员：创建新的运营人员

- **接口标识**：`POST /api/admin/operation/users`（Controller：`OperationController.createUser`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:67`；方法头行 `69`）
- **模块/用途**：`platform`；创建运营人员：创建新的运营人员
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `OperationController.createUser`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:69`）
  - `OperationController.getCurrentAdminId`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:441`）
  - `OperationUserService.createUser`（`src/main/java/com/petshop/service/platform/OperationUserService.java:73`）
    - `OperationUserMapper.existsByUsername` **[READ]** 表 `operation_user`；条件：`WHERE username = #{username}`（来源 `src/main/java/com/petshop/mapper/OperationUserMapper.java:16`）；SQL 来源：src/main/java/com/petshop/mapper/OperationUserMapper.java:16 (@Select)
    - `OperationUserMapper.existsByEmployeeId` **[READ]** 表 `operation_user`；条件：`WHERE employee_id = #{employeeId}`（来源 `src/main/java/com/petshop/mapper/OperationUserMapper.java:19`）；SQL 来源：src/main/java/com/petshop/mapper/OperationUserMapper.java:19 (@Select)
    - `OperationUserMapper.existsByEmail` **[READ]** 表 `operation_user`；条件：`WHERE email = #{email}`（来源 `src/main/java/com/petshop/mapper/OperationUserMapper.java:22`）；SQL 来源：src/main/java/com/petshop/mapper/OperationUserMapper.java:22 (@Select)
    - `OperationUserMapper.insert` **[INSERT]** 表 `operation_user`（来源 `src/main/java/com/petshop/mapper/OperationUserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `OperationUserService.saveUserRoles`（`src/main/java/com/petshop/service/platform/OperationUserService.java:198`）
      - `OperationUserRoleMapper.insert` **[INSERT]** 表 `operation_user_role`（来源 `src/main/java/com/petshop/mapper/OperationUserRoleMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `operation_user`（`OperationUserMapper.insert`，字段：password、status、createdBy、createdAt、updatedAt）；`INSERT` `operation_user_role`（`OperationUserRoleMapper.insert`，字段：userId、roleId）
- **关联数据表**：`operation_user`、`operation_user_role`
- **事务边界**：
  - `OperationUserService.createUser`（`src/main/java/com/petshop/service/platform/OperationUserService.java:73`）：@Transactional
  - `OperationUserService.saveUserRoles`（`src/main/java/com/petshop/service/platform/OperationUserService.java:198`）：@Transactional
  - 事务回滚场景：调用链存在 3 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OperationController.createUser` → `OperationController.getCurrentAdminId` [遗留核心业务]（OperationController:71）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:user:create"})；request: @Valid。
  - 写入/修改规则：新增 `operation_user`：写入字段 [password、status、createdBy、createdAt、updatedAt]（OperationUserService.createUser 内变量 `user` 的 setter）；使用 `OperationUserMapper.insert`；新增 `operation_user_role`：写入字段 [userId、roleId]（OperationUserService.saveUserRoles 内变量 `userRole` 的 setter）；使用 `OperationUserRoleMapper.insert`。
  - 拒绝/异常业务规则：当 `operationUserMapper.existsByUsername(request.getUsername())` 时 → `throw new RuntimeException("用户名已存在")`（OperationUserService.createUser:74）；当 `operationUserMapper.existsByEmployeeId(request.getEmployeeId())` 时 → `throw new RuntimeException("员工编号已存在")`（OperationUserService.createUser:78）；当 `operationUserMapper.existsByEmail(request.getEmail())` 时 → `throw new RuntimeException("邮箱已被使用")`（OperationUserService.createUser:82）。
  - 处理分支规则：当 `request.getRoleIds() != null && !request.getRoleIds().isEmpty()` 时 → `saveUserRoles(user.getId(), request.getRoleIds())`（OperationUserService.createUser:96）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `OperationUserService.createUser:74` `operationUserMapper.existsByUsername(request.getUsername())` → `throw new RuntimeException("用户名已存在")`
  - [拒绝/异常] `OperationUserService.createUser:78` `operationUserMapper.existsByEmployeeId(request.getEmployeeId())` → `throw new RuntimeException("员工编号已存在")`
  - [拒绝/异常] `OperationUserService.createUser:82` `operationUserMapper.existsByEmail(request.getEmail())` → `throw new RuntimeException("邮箱已被使用")`
  - [分支] `OperationUserService.createUser:96` `request.getRoleIds() != null && !request.getRoleIds().isEmpty()` → `saveUserRoles(user.getId(), request.getRoleIds())`
- **异常触发条件**：
  - `OperationUserService.createUser:75` 抛出 `RuntimeException`：`throw new RuntimeException("用户名已存在")`
  - `OperationUserService.createUser:79` 抛出 `RuntimeException`：`throw new RuntimeException("员工编号已存在")`
  - `OperationUserService.createUser:83` 抛出 `RuntimeException`：`throw new RuntimeException("邮箱已被使用")`
- **数据修改及副作用明细**：
  - `OperationUserService.createUser:94` → `OperationUserMapper.insert` **INSERT** `operation_user`；字段：password、status、createdBy、createdAt、updatedAt（OperationUserService.createUser 内变量 `user` 的 setter）
  - `OperationUserService.saveUserRoles:203` → `OperationUserRoleMapper.insert` **INSERT** `operation_user_role`；字段：userId、roleId（OperationUserService.saveUserRoles 内变量 `userRole` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`OperationUserMapper.existsByUsername`→`operation_user`、`OperationUserMapper.existsByEmployeeId`→`operation_user`、`OperationUserMapper.existsByEmail`→`operation_user`；查重/重复分支：OperationUserService.createUser:74 `operationUserMapper.existsByUsername(request.getUsername())` → “用户名已存在”；OperationUserService.createUser:78 `operationUserMapper.existsByEmployeeId(request.getEmployeeId())` → “员工编号已存在”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：OperationUserService.createUser:74 `operationUserMapper.existsByUsername(request.getUsername())` → “用户名已存在”；OperationUserService.createUser:78 `operationUserMapper.existsByEmployeeId(request.getEmployeeId())` → “员工编号已存在”（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；存在写前查重，但查重与插入非原子，仍可能并发重复插入；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 73 行）：`return ResponseEntity.ok(ApiResponse.success("运营人员创建成功", user.getId()));`
  - 组装/转换：`OperationUserService.createUser` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：OperationUserService.createUser：`BeanUtils.copyProperties(request, user)`
- **Controller 实现摘录**：

```java
        Integer currentAdminId = getCurrentAdminId();
        OperationUser user = operationUserService.createUser(request, currentAdminId);
        return ResponseEntity.ok(ApiResponse.success("运营人员创建成功", user.getId()));
```

`OperationUserService.createUser`（`src/main/java/com/petshop/service/platform/OperationUserService.java:73`；方法体共 27 行）：

```java
        if (operationUserMapper.existsByUsername(request.getUsername())) {
            throw new RuntimeException("用户名已存在");
        }

        if (operationUserMapper.existsByEmployeeId(request.getEmployeeId())) {
            throw new RuntimeException("员工编号已存在");
        }

        if (operationUserMapper.existsByEmail(request.getEmail())) {
            throw new RuntimeException("邮箱已被使用");
        }

        OperationUser user = new OperationUser();
        BeanUtils.copyProperties(request, user);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setStatus("active");
    // …（已截断，共 27 行，其余见源码）
```

`OperationUserService.saveUserRoles`（`src/main/java/com/petshop/service/platform/OperationUserService.java:198`；方法体共 6 行）：

```java
        for (Integer roleId : roleIds) {
            OperationUserRole userRole = new OperationUserRole();
            userRole.setUserId(userId);
            userRole.setRoleId(roleId);
            operationUserRoleMapper.insert(userRole);
        }
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 38. `PUT /api/admin/operation/users/{id}` — 更新运营人员：更新运营人员信息

- **接口标识**：`PUT /api/admin/operation/users/{id}`（Controller：`OperationController.updateUser`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:77`；方法头行 `79`）
- **模块/用途**：`platform`；更新运营人员：更新运营人员信息
- **返回类型**：`ResponseEntity<ApiResponse<OperationUserDTO>>`

**主要调用链**

- `OperationController.updateUser`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:79`）
  - `OperationController.getCurrentAdminId`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:441`）
  - `OperationUserService.updateUser`（`src/main/java/com/petshop/service/platform/OperationUserService.java:104`）
    - `OperationUserMapper.selectById` **[READ]** 表 `operation_user`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/OperationUserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `OperationUserMapper.existsByUsername` **[READ]** 表 `operation_user`；条件：`WHERE username = #{username}`（来源 `src/main/java/com/petshop/mapper/OperationUserMapper.java:16`）；SQL 来源：src/main/java/com/petshop/mapper/OperationUserMapper.java:16 (@Select)
    - `OperationUserMapper.existsByEmployeeId` **[READ]** 表 `operation_user`；条件：`WHERE employee_id = #{employeeId}`（来源 `src/main/java/com/petshop/mapper/OperationUserMapper.java:19`）；SQL 来源：src/main/java/com/petshop/mapper/OperationUserMapper.java:19 (@Select)
    - `OperationUserMapper.existsByEmail` **[READ]** 表 `operation_user`；条件：`WHERE email = #{email}`（来源 `src/main/java/com/petshop/mapper/OperationUserMapper.java:22`）；SQL 来源：src/main/java/com/petshop/mapper/OperationUserMapper.java:22 (@Select)
    - `OperationUserMapper.updateById` **[UPDATE]** 表 `operation_user`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/OperationUserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `OperationUserService.updateUserRoles`（`src/main/java/com/petshop/service/platform/OperationUserService.java:208`）
      - `OperationUserRoleMapper.delete` **[DELETE]** 表 `operation_user_role`；条件：`Wrapper/条件对象：wrapper`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/mapper/OperationUserRoleMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `OperationUserService.saveUserRoles`（`src/main/java/com/petshop/service/platform/OperationUserService.java:198`）
        - `OperationUserRoleMapper.insert` **[INSERT]** 表 `operation_user_role`（来源 `src/main/java/com/petshop/mapper/OperationUserRoleMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `operation_user`（`OperationUserMapper.updateById`，字段：username、password、employeeId、email、realName、phone、avatar、department、position、entryDate、updatedAt）；`DELETE` `operation_user_role`（`OperationUserRoleMapper.delete`，字段：username、password、employeeId、email、realName、phone、avatar、department、position、entryDate、updatedAt、userId、roleId）；`INSERT` `operation_user_role`（`OperationUserRoleMapper.insert`，字段：userId、roleId）
- **关联数据表**：`operation_user`、`operation_user_role`
- **事务边界**：
  - `OperationUserService.updateUser`（`src/main/java/com/petshop/service/platform/OperationUserService.java:104`）：@Transactional
  - `OperationUserService.updateUserRoles`（`src/main/java/com/petshop/service/platform/OperationUserService.java:208`）：@Transactional
  - `OperationUserService.saveUserRoles`（`src/main/java/com/petshop/service/platform/OperationUserService.java:198`）：@Transactional
  - 事务回滚场景：调用链存在 4 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OperationController.updateUser` → `OperationController.getCurrentAdminId` [遗留核心业务]（OperationController:82）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:user:edit"})；request: @Valid。
  - 写入/修改规则：修改 `operation_user`：可写字段/赋值 [username、password、employeeId、email、realName、phone、avatar、department、position、entryDate、updatedAt]（OperationUserService.updateUser 内变量 `user` 的 setter）；`OperationUserMapper.updateById`，条件 `主键 id = 入参`；删除 `operation_user_role`：物理删除（未发现 @TableLogic）；`OperationUserRoleMapper.delete`；新增 `operation_user_role`：写入字段 [userId、roleId]（OperationUserService.saveUserRoles 内变量 `userRole` 的 setter）；使用 `OperationUserRoleMapper.insert`。
  - 拒绝/异常业务规则：当 `user == null` 时 → `throw new RuntimeException("用户不存在")`（OperationUserService.updateUser:106）；当 `request.getUsername() != null && !request.getUsername().equals(user.getUsername())` 时 → `throw new RuntimeException("用户名已存在"); user.setUsername(request.getUsername())`（OperationUserService.updateUser:110）；当 `operationUserMapper.existsByUsername(request.getUsername())` 时 → `throw new RuntimeException("用户名已存在")`（OperationUserService.updateUser:111）；当 `request.getEmployeeId() != null && !request.getEmployeeId().equals(user.getEmployeeId())` 时 → `throw new RuntimeException("员工编号已存在"); user.setEmployeeId(request.getEmployeeId())`（OperationUserService.updateUser:121）；当 `operationUserMapper.existsByEmployeeId(request.getEmployeeId())` 时 → `throw new RuntimeException("员工编号已存在")`（OperationUserService.updateUser:122）；当 `request.getEmail() != null && !request.getEmail().equals(user.getEmail())` 时 → `throw new RuntimeException("邮箱已被使用"); user.setEmail(request.getEmail())`（OperationUserService.updateUser:128）；当 `operationUserMapper.existsByEmail(request.getEmail())` 时 → `throw new RuntimeException("邮箱已被使用")`（OperationUserService.updateUser:129）。
  - 处理分支规则：当 `request.getPassword() != null && !request.getPassword().isEmpty()` 时 → `user.setPassword(passwordEncoder.encode(request.getPassword()))`（OperationUserService.updateUser:117）；当 `request.getRealName() != null` 时 → `user.setRealName(request.getRealName())`（OperationUserService.updateUser:135）；当 `request.getPhone() != null` 时 → `user.setPhone(request.getPhone())`（OperationUserService.updateUser:136）；当 `request.getAvatar() != null` 时 → `user.setAvatar(request.getAvatar())`（OperationUserService.updateUser:137）；当 `request.getDepartment() != null` 时 → `user.setDepartment(request.getDepartment())`（OperationUserService.updateUser:138）；当 `request.getPosition() != null` 时 → `user.setPosition(request.getPosition())`（OperationUserService.updateUser:139）；当 `request.getEntryDate() != null` 时 → `user.setEntryDate(request.getEntryDate())`（OperationUserService.updateUser:140）；当 `request.getRoleIds() != null` 时 → `updateUserRoles(id, request.getRoleIds())`（OperationUserService.updateUser:146）；当 `!roleIds.isEmpty()` 时 → `saveUserRoles(userId, roleIds)`（OperationUserService.updateUserRoles:213）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `OperationUserService.updateUser:106` `user == null` → `throw new RuntimeException("用户不存在")`
  - [拒绝/异常] `OperationUserService.updateUser:110` `request.getUsername() != null && !request.getUsername().equals(user.getUsername())` → `throw new RuntimeException("用户名已存在"); user.setUsername(request.getUsername())`
  - [拒绝/异常] `OperationUserService.updateUser:111` `operationUserMapper.existsByUsername(request.getUsername())` → `throw new RuntimeException("用户名已存在")`
  - [分支] `OperationUserService.updateUser:117` `request.getPassword() != null && !request.getPassword().isEmpty()` → `user.setPassword(passwordEncoder.encode(request.getPassword()))`
  - [拒绝/异常] `OperationUserService.updateUser:121` `request.getEmployeeId() != null && !request.getEmployeeId().equals(user.getEmployeeId())` → `throw new RuntimeException("员工编号已存在"); user.setEmployeeId(request.getEmployeeId())`
  - [拒绝/异常] `OperationUserService.updateUser:122` `operationUserMapper.existsByEmployeeId(request.getEmployeeId())` → `throw new RuntimeException("员工编号已存在")`
  - [拒绝/异常] `OperationUserService.updateUser:128` `request.getEmail() != null && !request.getEmail().equals(user.getEmail())` → `throw new RuntimeException("邮箱已被使用"); user.setEmail(request.getEmail())`
  - [拒绝/异常] `OperationUserService.updateUser:129` `operationUserMapper.existsByEmail(request.getEmail())` → `throw new RuntimeException("邮箱已被使用")`
  - [分支] `OperationUserService.updateUser:135` `request.getRealName() != null` → `user.setRealName(request.getRealName())`
  - [分支] `OperationUserService.updateUser:136` `request.getPhone() != null` → `user.setPhone(request.getPhone())`
  - [分支] `OperationUserService.updateUser:137` `request.getAvatar() != null` → `user.setAvatar(request.getAvatar())`
  - [分支] `OperationUserService.updateUser:138` `request.getDepartment() != null` → `user.setDepartment(request.getDepartment())`
  - [分支] `OperationUserService.updateUser:139` `request.getPosition() != null` → `user.setPosition(request.getPosition())`
  - [分支] `OperationUserService.updateUser:140` `request.getEntryDate() != null` → `user.setEntryDate(request.getEntryDate())`
  - [分支] `OperationUserService.updateUser:146` `request.getRoleIds() != null` → `updateUserRoles(id, request.getRoleIds())`
  - [分支] `OperationUserService.updateUserRoles:213` `!roleIds.isEmpty()` → `saveUserRoles(userId, roleIds)`
- **异常触发条件**：
  - `OperationUserService.updateUser:107` 抛出 `RuntimeException`：`throw new RuntimeException("用户不存在")`
  - `OperationUserService.updateUser:112` 抛出 `RuntimeException`：`throw new RuntimeException("用户名已存在")`
  - `OperationUserService.updateUser:123` 抛出 `RuntimeException`：`throw new RuntimeException("员工编号已存在")`
  - `OperationUserService.updateUser:130` 抛出 `RuntimeException`：`throw new RuntimeException("邮箱已被使用")`
- **数据修改及副作用明细**：
  - `OperationUserService.updateUser:144` → `OperationUserMapper.updateById` **UPDATE** `operation_user`；字段：username、password、employeeId、email、realName、phone、avatar、department、position、entryDate、updatedAt（OperationUserService.updateUser 内变量 `user` 的 setter）
  - `OperationUserService.updateUserRoles:211` → `OperationUserRoleMapper.delete` **DELETE** `operation_user_role`；字段：username、password、employeeId、email、realName、phone、avatar、department、position、entryDate、updatedAt、userId、roleId（调用链内所有显式 setter（未能与目标变量精确关联，待确认））；物理删除（未发现 @TableLogic）
  - `OperationUserService.saveUserRoles:203` → `OperationUserRoleMapper.insert` **INSERT** `operation_user_role`；字段：userId、roleId（OperationUserService.saveUserRoles 内变量 `userRole` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`OperationUserMapper.selectById`→`operation_user`、`OperationUserMapper.existsByUsername`→`operation_user`、`OperationUserMapper.existsByEmployeeId`→`operation_user`、`OperationUserMapper.existsByEmail`→`operation_user`；查重/重复分支：OperationUserService.updateUser:110 `request.getUsername() != null && !request.getUsername().equals(user.getUsername())` → “用户名已存在”；OperationUserService.updateUser:111 `operationUserMapper.existsByUsername(request.getUsername())` → “用户名已存在”；OperationUserService.updateUser:121 `request.getEmployeeId() != null && !request.getEmployeeId().equals(user.getEmployeeId())` → “员工编号已存在”；OperationUserService.updateUser:122 `operationUserMapper.existsByEmployeeId(request.getEmployeeId())` → “员工编号已存在”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：OperationUserService.updateUser:110 `request.getUsername() != null && !request.getUsername().equals(user.getUsername())` → “用户名已存在”；OperationUserService.updateUser:111 `operationUserMapper.existsByUsername(request.getUsername())` → “用户名已存在”；OperationUserService.updateUser:121 `request.getEmployeeId() != null && !request.getEmployeeId().equals(user.getEmployeeId())` → “员工编号已存在”；OperationUserService.updateUser:122 `operationUserMapper.existsByEmployeeId(request.getEmployeeId())` → “员工编号已存在”（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`operation_user` 先读后写（`OperationUserMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 88 行）：`return ResponseEntity.ok(ApiResponse.success("运营人员更新成功", dto));`
  - 组装/转换：`OperationController.updateUser` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：OperationController.updateUser：`BeanUtils.copyProperties(user, dto)`
- **Controller 实现摘录**：

```java
        Integer currentAdminId = getCurrentAdminId();
        OperationUser user = operationUserService.updateUser(id, request, currentAdminId);

        OperationUserDTO dto = new OperationUserDTO();
        BeanUtils.copyProperties(user, dto);

        return ResponseEntity.ok(ApiResponse.success("运营人员更新成功", dto));
```

`OperationUserService.updateUser`（`src/main/java/com/petshop/service/platform/OperationUserService.java:104`；方法体共 46 行）：

```java
        OperationUser user = operationUserMapper.selectById(id);
        if (user == null) {
            throw new RuntimeException("用户不存在");
        }

        if (request.getUsername() != null && !request.getUsername().equals(user.getUsername())) {
            if (operationUserMapper.existsByUsername(request.getUsername())) {
                throw new RuntimeException("用户名已存在");
            }
            user.setUsername(request.getUsername());
        }

        if (request.getPassword() != null && !request.getPassword().isEmpty()) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }

    // …（已截断，共 46 行，其余见源码）
```

`OperationUserService.updateUserRoles`（`src/main/java/com/petshop/service/platform/OperationUserService.java:208`；方法体共 7 行）：

```java
        LambdaQueryWrapper<OperationUserRole> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperationUserRole::getUserId, userId);
        operationUserRoleMapper.delete(wrapper);

        if (!roleIds.isEmpty()) {
            saveUserRoles(userId, roleIds);
        }
```

`OperationUserService.saveUserRoles`（`src/main/java/com/petshop/service/platform/OperationUserService.java:198`；方法体共 6 行）：

```java
        for (Integer roleId : roleIds) {
            OperationUserRole userRole = new OperationUserRole();
            userRole.setUserId(userId);
            userRole.setRoleId(roleId);
            operationUserRoleMapper.insert(userRole);
        }
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 39. `DELETE /api/admin/operation/users/{id}` — 删除运营人员：删除运营人员

- **接口标识**：`DELETE /api/admin/operation/users/{id}`（Controller：`OperationController.deleteUser`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:92`；方法头行 `94`）
- **模块/用途**：`platform`；删除运营人员：删除运营人员
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `OperationController.deleteUser`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:94`）
  - `OperationUserService.deleteUser`（`src/main/java/com/petshop/service/platform/OperationUserService.java:154`）
    - `OperationUserMapper.deleteById` **[DELETE]** 表 `operation_user`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/mapper/OperationUserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`DELETE` `operation_user`（`OperationUserMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`operation_user`
- **事务边界**：
  - `OperationUserService.deleteUser`（`src/main/java/com/petshop/service/platform/OperationUserService.java:154`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:user:delete"})；未标注 Bean Validation 校验注解。
  - 写入/修改规则：删除 `operation_user`：物理删除（未发现 @TableLogic）；`OperationUserMapper.deleteById`。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `OperationUserService.deleteUser:155` → `OperationUserMapper.deleteById` **DELETE** `operation_user`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在并发更新风险：未见乐观锁/行锁/条件更新影响行数校验或同步锁；先读后写或状态检查与更新分离时可能后写覆盖先写（待确认数据库隔离级别与业务容忍度）
- **返回数据组装逻辑**：
  - Controller 返回（第 97 行）：`return ResponseEntity.ok(ApiResponse.success("运营人员删除成功", true));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        operationUserService.deleteUser(id);
        return ResponseEntity.ok(ApiResponse.success("运营人员删除成功", true));
```

`OperationUserService.deleteUser`（`src/main/java/com/petshop/service/platform/OperationUserService.java:154`；方法体共 1 行）：

```java
        operationUserMapper.deleteById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 40. `PUT /api/admin/operation/users/{id}/status` — 更新运营人员状态：更新运营人员状态（active/inactive/resigned）

- **接口标识**：`PUT /api/admin/operation/users/{id}/status`（Controller：`OperationController.updateUserStatus`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:101`；方法头行 `103`）
- **模块/用途**：`platform`；更新运营人员状态：更新运营人员状态（active/inactive/resigned）
- **返回类型**：`ResponseEntity<ApiResponse<OperationUserDTO>>`

**主要调用链**

- `OperationController.updateUserStatus`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:103`）
  - `OperationUserService.updateUserStatus`（`src/main/java/com/petshop/service/platform/OperationUserService.java:159`）
    - `OperationUserMapper.selectById` **[READ]** 表 `operation_user`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/OperationUserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `OperationUserMapper.updateById` **[UPDATE]** 表 `operation_user`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/OperationUserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `operation_user`（`OperationUserMapper.updateById`，字段：status、updatedAt）
- **关联数据表**：`operation_user`
- **事务边界**：
  - `OperationUserService.updateUserStatus`（`src/main/java/com/petshop/service/platform/OperationUserService.java:159`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:user:edit"})；request: @Valid。
  - 写入/修改规则：修改 `operation_user`：可写字段/赋值 [status、updatedAt]（OperationUserService.updateUserStatus 内变量 `user` 的 setter）；`OperationUserMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `user == null` 时 → `throw new RuntimeException("用户不存在")`（OperationUserService.updateUserStatus:161）。
- **关键分支条件**：
  - [拒绝/异常] `OperationUserService.updateUserStatus:161` `user == null` → `throw new RuntimeException("用户不存在")`
- **异常触发条件**：
  - `OperationUserService.updateUserStatus:162` 抛出 `RuntimeException`：`throw new RuntimeException("用户不存在")`
- **数据修改及副作用明细**：
  - `OperationUserService.updateUserStatus:167` → `OperationUserMapper.updateById` **UPDATE** `operation_user`；字段：status、updatedAt（OperationUserService.updateUserStatus 内变量 `user` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`OperationUserMapper.selectById`→`operation_user`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`operation_user` 先读后写（`OperationUserMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 111 行）：`return ResponseEntity.ok(ApiResponse.success("运营人员状态更新成功", dto));`
  - 组装/转换：`OperationController.updateUserStatus` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：OperationController.updateUserStatus：`BeanUtils.copyProperties(user, dto)`
- **Controller 实现摘录**：

```java
        OperationUser user = operationUserService.updateUserStatus(id, request.getStatus());

        OperationUserDTO dto = new OperationUserDTO();
        BeanUtils.copyProperties(user, dto);

        return ResponseEntity.ok(ApiResponse.success("运营人员状态更新成功", dto));
```

`OperationUserService.updateUserStatus`（`src/main/java/com/petshop/service/platform/OperationUserService.java:159`；方法体共 9 行）：

```java
        OperationUser user = operationUserMapper.selectById(id);
        if (user == null) {
            throw new RuntimeException("用户不存在");
        }

        user.setStatus(status);
        user.setUpdatedAt(LocalDateTime.now());
        operationUserMapper.updateById(user);
        return user;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 41. `GET /api/admin/operation/roles` — 获取角色列表：获取角色列表，支持关键字、状态筛选和分页

- **接口标识**：`GET /api/admin/operation/roles`（Controller：`OperationController.getRoles`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:117`；方法头行 `119`）
- **模块/用途**：`platform`；获取角色列表：获取角色列表，支持关键字、状态筛选和分页
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `OperationController.getRoles`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:119`）
  - `OperationRoleService.getRoles`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:33`）
    - `OperationRoleMapper.selectPage` **[READ]** 表 `operation_role`；条件：`Wrapper/条件对象：rolePage, wrapper`（来源 `src/main/java/com/petshop/mapper/OperationRoleMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `OperationController.buildPageResult`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:428`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`operation_role`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OperationController.getRoles` → `OperationController.buildPageResult` [遗留核心业务]（OperationController:133）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:role:view"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`OperationRoleMapper.selectPage` 查 `operation_role`：Wrapper/条件对象：rolePage, wrapper；Wrapper: wrapper..and(w -> w.like(OperationRole::getRoleName, keyword) .or().like(OperationRole::getRoleCode, keyword) .or().like(Operatio…。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `OperationRoleService.getRoles:37` `keyword != null && !keyword.trim().isEmpty()` → `wrapper.and(w -> w.like(OperationRole::getRoleName, keyword); .or().like(OperationRole::getRoleCode, keyword)`
  - [分支] `OperationRoleService.getRoles:43` `status != null && !status.trim().isEmpty()` → `wrapper.eq(OperationRole::getStatus, status)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 130 行）：`return dto;`
  - Controller 返回（第 133 行）：`return buildPageResult(dtoList, rolePage.getTotal(), rolePage.getPages(), page, pageSize);`
  - 组装/转换：`OperationController.getRoles` 存在集合/流式/属性拷贝聚合；`OperationController.buildPageResult` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：OperationController.getRoles：`BeanUtils.copyProperties(role, dto)`
- **Controller 实现摘录**：

```java
        var rolePage = operationRoleService.getRoles(keyword, status, page, pageSize);

        List<OperationRoleDTO> dtoList = rolePage.getRecords().stream().map(role -> {
            OperationRoleDTO dto = new OperationRoleDTO();
            BeanUtils.copyProperties(role, dto);
            return dto;
        }).collect(Collectors.toList());

        return buildPageResult(dtoList, rolePage.getTotal(), rolePage.getPages(), page, pageSize);
```

`OperationRoleService.getRoles`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:33`；方法体共 15 行）：

```java
        Page<OperationRole> rolePage = new Page<>(page, pageSize);
        LambdaQueryWrapper<OperationRole> wrapper = new LambdaQueryWrapper<>();

        if (keyword != null && !keyword.trim().isEmpty()) {
            wrapper.and(w -> w.like(OperationRole::getRoleName, keyword)
                    .or().like(OperationRole::getRoleCode, keyword)
                    .or().like(OperationRole::getRoleDescription, keyword));
        }

        if (status != null && !status.trim().isEmpty()) {
            wrapper.eq(OperationRole::getStatus, status);
        }

        wrapper.orderByDesc(OperationRole::getId);
        return operationRoleMapper.selectPage(rolePage, wrapper);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 42. `POST /api/admin/operation/roles` — 创建角色：创建新的角色

- **接口标识**：`POST /api/admin/operation/roles`（Controller：`OperationController.createRole`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:137`；方法头行 `139`）
- **模块/用途**：`platform`；创建角色：创建新的角色
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `OperationController.createRole`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:139`）
  - `OperationController.getCurrentAdminId`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:441`）
  - `OperationRoleService.createRole`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:61`）
    - `OperationRoleMapper.existsByRoleCode` **[READ]** 表 `operation_role`；条件：`WHERE role_code = #{roleCode}`（来源 `src/main/java/com/petshop/mapper/OperationRoleMapper.java:16`）；SQL 来源：src/main/java/com/petshop/mapper/OperationRoleMapper.java:16 (@Select)
    - `OperationRoleMapper.insert` **[INSERT]** 表 `operation_role`（来源 `src/main/java/com/petshop/mapper/OperationRoleMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `OperationRoleService.saveRolePermissions`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:173`）
      - `OperationRolePermissionMapper.insert` **[INSERT]** 表 `operation_role_permission`（来源 `src/main/java/com/petshop/mapper/OperationRolePermissionMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `operation_role`（`OperationRoleMapper.insert`，字段：roleName、roleCode、roleDescription、roleLevel、status、createdBy、createdAt、updatedAt）；`INSERT` `operation_role_permission`（`OperationRolePermissionMapper.insert`，字段：roleId、permissionId）
- **关联数据表**：`operation_role`、`operation_role_permission`
- **事务边界**：
  - `OperationRoleService.createRole`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:61`）：@Transactional
  - `OperationRoleService.saveRolePermissions`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:173`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OperationController.createRole` → `OperationController.getCurrentAdminId` [遗留核心业务]（OperationController:141）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:role:create"})；request: @Valid。
  - 写入/修改规则：新增 `operation_role`：写入字段 [roleName、roleCode、roleDescription、roleLevel、status、createdBy、createdAt、updatedAt]（OperationRoleService.createRole 内变量 `role` 的 setter）；使用 `OperationRoleMapper.insert`；新增 `operation_role_permission`：写入字段 [roleId、permissionId]（OperationRoleService.saveRolePermissions 内变量 `rolePermission` 的 setter）；使用 `OperationRolePermissionMapper.insert`。
  - 拒绝/异常业务规则：当 `operationRoleMapper.existsByRoleCode(roleCode)` 时 → `throw new RuntimeException("角色编码已存在")`（OperationRoleService.createRole:63）。
  - 处理分支规则：当 `permissionIds != null && !permissionIds.isEmpty()` 时 → `saveRolePermissions(role.getId(), permissionIds)`（OperationRoleService.createRole:79）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `OperationRoleService.createRole:63` `operationRoleMapper.existsByRoleCode(roleCode)` → `throw new RuntimeException("角色编码已存在")`
  - [分支] `OperationRoleService.createRole:79` `permissionIds != null && !permissionIds.isEmpty()` → `saveRolePermissions(role.getId(), permissionIds)`
- **异常触发条件**：
  - `OperationRoleService.createRole:64` 抛出 `RuntimeException`：`throw new RuntimeException("角色编码已存在")`
- **数据修改及副作用明细**：
  - `OperationRoleService.createRole:77` → `OperationRoleMapper.insert` **INSERT** `operation_role`；字段：roleName、roleCode、roleDescription、roleLevel、status、createdBy、createdAt、updatedAt（OperationRoleService.createRole 内变量 `role` 的 setter）
  - `OperationRoleService.saveRolePermissions:178` → `OperationRolePermissionMapper.insert` **INSERT** `operation_role_permission`；字段：roleId、permissionId（OperationRoleService.saveRolePermissions 内变量 `rolePermission` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`OperationRoleMapper.existsByRoleCode`→`operation_role`；查重/重复分支：OperationRoleService.createRole:63 `operationRoleMapper.existsByRoleCode(roleCode)` → “角色编码已存在”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：OperationRoleService.createRole:63 `operationRoleMapper.existsByRoleCode(roleCode)` → “角色编码已存在”（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；存在写前查重，但查重与插入非原子，仍可能并发重复插入；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 146 行）：`return ResponseEntity.ok(ApiResponse.success("角色创建成功", role.getId()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer currentAdminId = getCurrentAdminId();
        OperationRole role = operationRoleService.createRole(
                request.getRoleName(), request.getRoleCode(),
                request.getRoleDescription(), request.getRoleLevel(),
                request.getPermissionIds(), currentAdminId);
        return ResponseEntity.ok(ApiResponse.success("角色创建成功", role.getId()));
```

`OperationRoleService.createRole`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:61`；方法体共 21 行）：

```java
        if (operationRoleMapper.existsByRoleCode(roleCode)) {
            throw new RuntimeException("角色编码已存在");
        }

        OperationRole role = new OperationRole();
        role.setRoleName(roleName);
        role.setRoleCode(roleCode);
        role.setRoleDescription(roleDescription);
        role.setRoleLevel(roleLevel != null ? roleLevel : 5);
        role.setStatus("active");
        role.setCreatedBy(createdBy);
        role.setCreatedAt(LocalDateTime.now());
        role.setUpdatedAt(LocalDateTime.now());

        operationRoleMapper.insert(role);

    // …（已截断，共 21 行，其余见源码）
```

`OperationRoleService.saveRolePermissions`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:173`；方法体共 6 行）：

```java
        for (Integer permissionId : permissionIds) {
            OperationRolePermission rolePermission = new OperationRolePermission();
            rolePermission.setRoleId(roleId);
            rolePermission.setPermissionId(permissionId);
            operationRolePermissionMapper.insert(rolePermission);
        }
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 43. `PUT /api/admin/operation/roles/{id}` — 更新角色：更新角色信息

- **接口标识**：`PUT /api/admin/operation/roles/{id}`（Controller：`OperationController.updateRole`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:150`；方法头行 `152`）
- **模块/用途**：`platform`；更新角色：更新角色信息
- **返回类型**：`ResponseEntity<ApiResponse<OperationRoleDTO>>`

**主要调用链**

- `OperationController.updateRole`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:152`）
  - `OperationRoleService.updateRole`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:87`）
    - `OperationRoleMapper.selectById` **[READ]** 表 `operation_role`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/OperationRoleMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `OperationRoleMapper.existsByRoleCode` **[READ]** 表 `operation_role`；条件：`WHERE role_code = #{roleCode}`（来源 `src/main/java/com/petshop/mapper/OperationRoleMapper.java:16`）；SQL 来源：src/main/java/com/petshop/mapper/OperationRoleMapper.java:16 (@Select)
    - `OperationRoleMapper.updateById` **[UPDATE]** 表 `operation_role`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/OperationRoleMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `OperationRoleService.updateRolePermissions`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:146`）
      - `OperationRolePermissionMapper.delete` **[DELETE]** 表 `operation_role_permission`；条件：`Wrapper/条件对象：wrapper`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/mapper/OperationRolePermissionMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `OperationRoleService.saveRolePermissions`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:173`）
        - `OperationRolePermissionMapper.insert` **[INSERT]** 表 `operation_role_permission`（来源 `src/main/java/com/petshop/mapper/OperationRolePermissionMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `operation_role`（`OperationRoleMapper.updateById`，字段：roleCode、roleName、roleDescription、roleLevel、updatedAt）；`DELETE` `operation_role_permission`（`OperationRolePermissionMapper.delete`，字段：roleCode、roleName、roleDescription、roleLevel、updatedAt、roleId、permissionId）；`INSERT` `operation_role_permission`（`OperationRolePermissionMapper.insert`，字段：roleId、permissionId）
- **关联数据表**：`operation_role`、`operation_role_permission`
- **事务边界**：
  - `OperationRoleService.updateRole`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:87`）：@Transactional
  - `OperationRoleService.updateRolePermissions`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:146`）：@Transactional
  - `OperationRoleService.saveRolePermissions`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:173`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:role:edit"})；request: @Valid。
  - 写入/修改规则：修改 `operation_role`：可写字段/赋值 [roleCode、roleName、roleDescription、roleLevel、updatedAt]（OperationRoleService.updateRole 内变量 `role` 的 setter）；`OperationRoleMapper.updateById`，条件 `主键 id = 入参`；删除 `operation_role_permission`：物理删除（未发现 @TableLogic）；`OperationRolePermissionMapper.delete`；新增 `operation_role_permission`：写入字段 [roleId、permissionId]（OperationRoleService.saveRolePermissions 内变量 `rolePermission` 的 setter）；使用 `OperationRolePermissionMapper.insert`。
  - 拒绝/异常业务规则：当 `role == null` 时 → `throw new RuntimeException("角色不存在")`（OperationRoleService.updateRole:91）；当 `roleCode != null && !roleCode.equals(role.getRoleCode())` 时 → `throw new RuntimeException("角色编码已存在"); role.setRoleCode(roleCode)`（OperationRoleService.updateRole:95）；当 `operationRoleMapper.existsByRoleCode(roleCode)` 时 → `throw new RuntimeException("角色编码已存在")`（OperationRoleService.updateRole:96）。
  - 处理分支规则：当 `roleName != null` 时 → `role.setRoleName(roleName)`（OperationRoleService.updateRole:102）；当 `roleDescription != null` 时 → `role.setRoleDescription(roleDescription)`（OperationRoleService.updateRole:103）；当 `roleLevel != null` 时 → `role.setRoleLevel(roleLevel)`（OperationRoleService.updateRole:104）；当 `permissionIds != null` 时 → `updateRolePermissions(id, permissionIds)`（OperationRoleService.updateRole:109）；当 `!permissionIds.isEmpty()` 时 → `saveRolePermissions(roleId, permissionIds)`（OperationRoleService.updateRolePermissions:151）。
- **关键分支条件**：
  - [拒绝/异常] `OperationRoleService.updateRole:91` `role == null` → `throw new RuntimeException("角色不存在")`
  - [拒绝/异常] `OperationRoleService.updateRole:95` `roleCode != null && !roleCode.equals(role.getRoleCode())` → `throw new RuntimeException("角色编码已存在"); role.setRoleCode(roleCode)`
  - [拒绝/异常] `OperationRoleService.updateRole:96` `operationRoleMapper.existsByRoleCode(roleCode)` → `throw new RuntimeException("角色编码已存在")`
  - [分支] `OperationRoleService.updateRole:102` `roleName != null` → `role.setRoleName(roleName)`
  - [分支] `OperationRoleService.updateRole:103` `roleDescription != null` → `role.setRoleDescription(roleDescription)`
  - [分支] `OperationRoleService.updateRole:104` `roleLevel != null` → `role.setRoleLevel(roleLevel)`
  - [分支] `OperationRoleService.updateRole:109` `permissionIds != null` → `updateRolePermissions(id, permissionIds)`
  - [分支] `OperationRoleService.updateRolePermissions:151` `!permissionIds.isEmpty()` → `saveRolePermissions(roleId, permissionIds)`
- **异常触发条件**：
  - `OperationRoleService.updateRole:92` 抛出 `RuntimeException`：`throw new RuntimeException("角色不存在")`
  - `OperationRoleService.updateRole:97` 抛出 `RuntimeException`：`throw new RuntimeException("角色编码已存在")`
- **数据修改及副作用明细**：
  - `OperationRoleService.updateRole:107` → `OperationRoleMapper.updateById` **UPDATE** `operation_role`；字段：roleCode、roleName、roleDescription、roleLevel、updatedAt（OperationRoleService.updateRole 内变量 `role` 的 setter）
  - `OperationRoleService.updateRolePermissions:149` → `OperationRolePermissionMapper.delete` **DELETE** `operation_role_permission`；字段：roleCode、roleName、roleDescription、roleLevel、updatedAt、roleId、permissionId（调用链内所有显式 setter（未能与目标变量精确关联，待确认））；物理删除（未发现 @TableLogic）
  - `OperationRoleService.saveRolePermissions:178` → `OperationRolePermissionMapper.insert` **INSERT** `operation_role_permission`；字段：roleId、permissionId（OperationRoleService.saveRolePermissions 内变量 `rolePermission` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`OperationRoleMapper.selectById`→`operation_role`、`OperationRoleMapper.existsByRoleCode`→`operation_role`；查重/重复分支：OperationRoleService.updateRole:95 `roleCode != null && !roleCode.equals(role.getRoleCode())` → “角色编码已存在”；OperationRoleService.updateRole:96 `operationRoleMapper.existsByRoleCode(roleCode)` → “角色编码已存在”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：OperationRoleService.updateRole:95 `roleCode != null && !roleCode.equals(role.getRoleCode())` → “角色编码已存在”；OperationRoleService.updateRole:96 `operationRoleMapper.existsByRoleCode(roleCode)` → “角色编码已存在”（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`operation_role` 先读后写（`OperationRoleMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 163 行）：`return ResponseEntity.ok(ApiResponse.success("角色更新成功", dto));`
  - 组装/转换：`OperationController.updateRole` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：OperationController.updateRole：`BeanUtils.copyProperties(role, dto)`
- **Controller 实现摘录**：

```java
        OperationRole role = operationRoleService.updateRole(
                id, request.getRoleName(), request.getRoleCode(),
                request.getRoleDescription(), request.getRoleLevel(),
                request.getPermissionIds());

        OperationRoleDTO dto = new OperationRoleDTO();
        BeanUtils.copyProperties(role, dto);

        return ResponseEntity.ok(ApiResponse.success("角色更新成功", dto));
```

`OperationRoleService.updateRole`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:87`；方法体共 24 行）：

```java
        OperationRole role = operationRoleMapper.selectById(id);
        if (role == null) {
            throw new RuntimeException("角色不存在");
        }

        if (roleCode != null && !roleCode.equals(role.getRoleCode())) {
            if (operationRoleMapper.existsByRoleCode(roleCode)) {
                throw new RuntimeException("角色编码已存在");
            }
            role.setRoleCode(roleCode);
        }

        if (roleName != null) role.setRoleName(roleName);
        if (roleDescription != null) role.setRoleDescription(roleDescription);
        if (roleLevel != null) role.setRoleLevel(roleLevel);

    // …（已截断，共 24 行，其余见源码）
```

`OperationRoleService.updateRolePermissions`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:146`；方法体共 7 行）：

```java
        LambdaQueryWrapper<OperationRolePermission> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperationRolePermission::getRoleId, roleId);
        operationRolePermissionMapper.delete(wrapper);

        if (!permissionIds.isEmpty()) {
            saveRolePermissions(roleId, permissionIds);
        }
```

`OperationRoleService.saveRolePermissions`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:173`；方法体共 6 行）：

```java
        for (Integer permissionId : permissionIds) {
            OperationRolePermission rolePermission = new OperationRolePermission();
            rolePermission.setRoleId(roleId);
            rolePermission.setPermissionId(permissionId);
            operationRolePermissionMapper.insert(rolePermission);
        }
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 44. `DELETE /api/admin/operation/roles/{id}` — 删除角色：删除角色

- **接口标识**：`DELETE /api/admin/operation/roles/{id}`（Controller：`OperationController.deleteRole`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:167`；方法头行 `169`）
- **模块/用途**：`platform`；删除角色：删除角色
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `OperationController.deleteRole`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:169`）
  - `OperationRoleService.deleteRole`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:117`）
    - `OperationRoleMapper.deleteById` **[DELETE]** 表 `operation_role`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/mapper/OperationRoleMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`DELETE` `operation_role`（`OperationRoleMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`operation_role`
- **事务边界**：
  - `OperationRoleService.deleteRole`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:117`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:role:delete"})；未标注 Bean Validation 校验注解。
  - 写入/修改规则：删除 `operation_role`：物理删除（未发现 @TableLogic）；`OperationRoleMapper.deleteById`。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `OperationRoleService.deleteRole:118` → `OperationRoleMapper.deleteById` **DELETE** `operation_role`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在并发更新风险：未见乐观锁/行锁/条件更新影响行数校验或同步锁；先读后写或状态检查与更新分离时可能后写覆盖先写（待确认数据库隔离级别与业务容忍度）
- **返回数据组装逻辑**：
  - Controller 返回（第 172 行）：`return ResponseEntity.ok(ApiResponse.success("角色删除成功", true));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        operationRoleService.deleteRole(id);
        return ResponseEntity.ok(ApiResponse.success("角色删除成功", true));
```

`OperationRoleService.deleteRole`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:117`；方法体共 1 行）：

```java
        operationRoleMapper.deleteById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 45. `PUT /api/admin/operation/roles/{id}/permissions` — 配置角色权限：为角色配置权限

- **接口标识**：`PUT /api/admin/operation/roles/{id}/permissions`（Controller：`OperationController.updateRolePermissions`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:176`；方法头行 `178`）
- **模块/用途**：`platform`；配置角色权限：为角色配置权限
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `OperationController.updateRolePermissions`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:178`）
  - `OperationRoleService.updateRolePermissions`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:146`）
    - `OperationRolePermissionMapper.delete` **[DELETE]** 表 `operation_role_permission`；条件：`Wrapper/条件对象：wrapper`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/mapper/OperationRolePermissionMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `OperationRoleService.saveRolePermissions`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:173`）
      - `OperationRolePermissionMapper.insert` **[INSERT]** 表 `operation_role_permission`（来源 `src/main/java/com/petshop/mapper/OperationRolePermissionMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`DELETE` `operation_role_permission`（`OperationRolePermissionMapper.delete`，字段：roleId、permissionId）；`INSERT` `operation_role_permission`（`OperationRolePermissionMapper.insert`，字段：roleId、permissionId）
- **关联数据表**：`operation_role_permission`
- **事务边界**：
  - `OperationRoleService.updateRolePermissions`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:146`）：@Transactional
  - `OperationRoleService.saveRolePermissions`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:173`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:role:edit"})；request: @Valid。
  - 写入/修改规则：删除 `operation_role_permission`：物理删除（未发现 @TableLogic）；`OperationRolePermissionMapper.delete`；新增 `operation_role_permission`：写入字段 [roleId、permissionId]（OperationRoleService.saveRolePermissions 内变量 `rolePermission` 的 setter）；使用 `OperationRolePermissionMapper.insert`。
  - 处理分支规则：当 `!permissionIds.isEmpty()` 时 → `saveRolePermissions(roleId, permissionIds)`（OperationRoleService.updateRolePermissions:151）。
- **关键分支条件**：
  - [分支] `OperationRoleService.updateRolePermissions:151` `!permissionIds.isEmpty()` → `saveRolePermissions(roleId, permissionIds)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `OperationRoleService.updateRolePermissions:149` → `OperationRolePermissionMapper.delete` **DELETE** `operation_role_permission`；字段：roleId、permissionId（调用链内所有显式 setter（未能与目标变量精确关联，待确认））；物理删除（未发现 @TableLogic）
  - `OperationRoleService.saveRolePermissions:178` → `OperationRolePermissionMapper.insert` **INSERT** `operation_role_permission`；字段：roleId、permissionId（OperationRoleService.saveRolePermissions 内变量 `rolePermission` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在并发更新风险：未见乐观锁/行锁/条件更新影响行数校验或同步锁；先读后写或状态检查与更新分离时可能后写覆盖先写（待确认数据库隔离级别与业务容忍度）
- **返回数据组装逻辑**：
  - Controller 返回（第 182 行）：`return ResponseEntity.ok(ApiResponse.success("角色权限配置成功", true));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        operationRoleService.updateRolePermissions(id, request.getPermissionIds());
        return ResponseEntity.ok(ApiResponse.success("角色权限配置成功", true));
```

`OperationRoleService.updateRolePermissions`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:146`；方法体共 7 行）：

```java
        LambdaQueryWrapper<OperationRolePermission> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperationRolePermission::getRoleId, roleId);
        operationRolePermissionMapper.delete(wrapper);

        if (!permissionIds.isEmpty()) {
            saveRolePermissions(roleId, permissionIds);
        }
```

`OperationRoleService.saveRolePermissions`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:173`；方法体共 6 行）：

```java
        for (Integer permissionId : permissionIds) {
            OperationRolePermission rolePermission = new OperationRolePermission();
            rolePermission.setRoleId(roleId);
            rolePermission.setPermissionId(permissionId);
            operationRolePermissionMapper.insert(rolePermission);
        }
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 46. `GET /api/admin/operation/permissions` — 获取所有权限：获取系统所有权限列表

- **接口标识**：`GET /api/admin/operation/permissions`（Controller：`OperationController.getAllPermissions`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:186`；方法头行 `188`）
- **模块/用途**：`platform`；获取所有权限：获取系统所有权限列表
- **返回类型**：`ResponseEntity<ApiResponse<List<OperationPermissionDTO>>>`

**主要调用链**

- `OperationController.getAllPermissions`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:188`）
  - `OperationRoleService.getAllPermissions`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:134`）
    - `OperationPermissionMapper.selectList` **[READ]** 表 `operation_permission`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/OperationPermissionMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`operation_permission`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:role:view"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`OperationPermissionMapper.selectList` 查 `operation_permission`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(OperationPermission::getStatus, "active")；wrapper..orderByAsc(OperationPermission::getSortOrder)。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 194 行）：`return dto;`
  - Controller 返回（第 197 行）：`return ResponseEntity.ok(ApiResponse.success(dtoList));`
  - 组装/转换：`OperationController.getAllPermissions` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：OperationController.getAllPermissions：`BeanUtils.copyProperties(permission, dto)`
- **Controller 实现摘录**：

```java
        List<OperationPermission> permissions = operationRoleService.getAllPermissions();

        List<OperationPermissionDTO> dtoList = permissions.stream().map(permission -> {
            OperationPermissionDTO dto = new OperationPermissionDTO();
            BeanUtils.copyProperties(permission, dto);
            return dto;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(ApiResponse.success(dtoList));
```

`OperationRoleService.getAllPermissions`（`src/main/java/com/petshop/service/platform/OperationRoleService.java:134`；方法体共 4 行）：

```java
        LambdaQueryWrapper<OperationPermission> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperationPermission::getStatus, "active");
        wrapper.orderByAsc(OperationPermission::getSortOrder);
        return operationPermissionMapper.selectList(wrapper);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 47. `GET /api/admin/operation/attendance` — 获取考勤列表：获取考勤记录列表，支持用户、日期范围、状态筛选和分页

- **接口标识**：`GET /api/admin/operation/attendance`（Controller：`OperationController.getAttendances`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:203`；方法头行 `205`）
- **模块/用途**：`platform`；获取考勤列表：获取考勤记录列表，支持用户、日期范围、状态筛选和分页
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `OperationController.getAttendances`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:205`）
  - `OperationAttendanceService.getAttendances`（`src/main/java/com/petshop/service/platform/OperationAttendanceService.java:30`）
    - `OperationAttendanceMapper.selectPage` **[READ]** 表 `operation_attendance`；条件：`Wrapper/条件对象：attendancePage, wrapper`（来源 `src/main/java/com/petshop/mapper/OperationAttendanceMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `OperationController.buildPageResult`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:428`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`operation_attendance`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OperationController.getAttendances` → `OperationController.buildPageResult` [遗留核心业务]（OperationController:227）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:attendance:view"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`OperationAttendanceMapper.selectPage` 查 `operation_attendance`：Wrapper/条件对象：attendancePage, wrapper；Wrapper: wrapper..eq(OperationAttendance::getUserId, userId)；wrapper..ge(OperationAttendance::getAttendanceDate, startDate)；wrapper.…。
  - 处理分支规则：当 `attendance.getUser() != null` 时 → `dto.setUserName(attendance.getUser().getRealName())`（OperationController.getAttendances:221）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `OperationController.getAttendances:221` `attendance.getUser() != null` → `dto.setUserName(attendance.getUser().getRealName())`
  - [分支] `OperationAttendanceService.getAttendances:36` `userId != null` → `wrapper.eq(OperationAttendance::getUserId, userId)`
  - [分支] `OperationAttendanceService.getAttendances:40` `startDate != null` → `wrapper.ge(OperationAttendance::getAttendanceDate, startDate)`
  - [分支] `OperationAttendanceService.getAttendances:44` `endDate != null` → `wrapper.le(OperationAttendance::getAttendanceDate, endDate)`
  - [分支] `OperationAttendanceService.getAttendances:48` `status != null && !status.trim().isEmpty()` → `wrapper.eq(OperationAttendance::getAttendanceStatus, status)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 224 行）：`return dto;`
  - Controller 返回（第 227 行）：`return buildPageResult(dtoList, attendancePage.getTotal(), attendancePage.getPages(), page, pageSize);`
  - 组装/转换：`OperationController.getAttendances` 存在集合/流式/属性拷贝聚合；`OperationController.buildPageResult` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：OperationController.getAttendances：`BeanUtils.copyProperties(attendance, dto)`
- **Controller 实现摘录**：

```java
        java.time.LocalDate start = startDate != null ? java.time.LocalDate.parse(startDate) : null;
        java.time.LocalDate end = endDate != null ? java.time.LocalDate.parse(endDate) : null;

        var attendancePage = operationAttendanceService.getAttendances(userId, start, end, status, page, pageSize);

        List<OperationAttendanceDTO> dtoList = attendancePage.getRecords().stream().map(attendance -> {
            OperationAttendanceDTO dto = new OperationAttendanceDTO();
            BeanUtils.copyProperties(attendance, dto);
            if (attendance.getUser() != null) {
                dto.setUserName(attendance.getUser().getRealName());
            }
            return dto;
        }).collect(Collectors.toList());

        return buildPageResult(dtoList, attendancePage.getTotal(), attendancePage.getPages(), page, pageSize);
```

`OperationAttendanceService.getAttendances`（`src/main/java/com/petshop/service/platform/OperationAttendanceService.java:30`；方法体共 22 行）：

```java
        Page<OperationAttendance> attendancePage = new Page<>(page, pageSize);
        LambdaQueryWrapper<OperationAttendance> wrapper = new LambdaQueryWrapper<>();

        if (userId != null) {
            wrapper.eq(OperationAttendance::getUserId, userId);
        }

        if (startDate != null) {
            wrapper.ge(OperationAttendance::getAttendanceDate, startDate);
        }

        if (endDate != null) {
            wrapper.le(OperationAttendance::getAttendanceDate, endDate);
        }

        if (status != null && !status.trim().isEmpty()) {
    // …（已截断，共 22 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 48. `POST /api/admin/operation/attendance/clock` — 打卡：签到或签退打卡

- **接口标识**：`POST /api/admin/operation/attendance/clock`（Controller：`OperationController.clock`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:231`；方法头行 `233`）
- **模块/用途**：`platform`；打卡：签到或签退打卡
- **返回类型**：`ResponseEntity<ApiResponse<OperationAttendanceDTO>>`

**主要调用链**

- `OperationController.clock`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:233`）
  - `OperationController.getCurrentAdminId`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:441`）
  - `OperationAttendanceService.clockIn`（`src/main/java/com/petshop/service/platform/OperationAttendanceService.java:67`）
    - `OperationAttendanceMapper.selectOne` **[READ]** 表 `operation_attendance`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/OperationAttendanceMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `OperationAttendanceMapper.insert` **[INSERT]** 表 `operation_attendance`（来源 `src/main/java/com/petshop/mapper/OperationAttendanceMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `OperationAttendanceMapper.updateById` **[UPDATE]** 表 `operation_attendance`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/OperationAttendanceMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `operation_attendance`（`OperationAttendanceMapper.insert`，字段：userId、attendanceDate、clockInTime、location、remark、attendanceStatus、createdAt、updatedAt、clockOutTime、workHours）；`UPDATE` `operation_attendance`（`OperationAttendanceMapper.updateById`，字段：userId、attendanceDate、clockInTime、location、remark、attendanceStatus、createdAt、updatedAt、clockOutTime、workHours）
- **关联数据表**：`operation_attendance`
- **事务边界**：
  - `OperationAttendanceService.clockIn`（`src/main/java/com/petshop/service/platform/OperationAttendanceService.java:67`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OperationController.clock` → `OperationController.getCurrentAdminId` [遗留核心业务]（OperationController:235）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:attendance:clock"})；request: @Valid。
  - 写入/修改规则：新增 `operation_attendance`：写入字段 [userId、attendanceDate、clockInTime、location、remark、attendanceStatus、createdAt、updatedAt、clockOutTime、workHours]（OperationAttendanceService.clockIn 内变量 `attendance` 的 setter）；使用 `OperationAttendanceMapper.insert`；修改 `operation_attendance`：可写字段/赋值 [userId、attendanceDate、clockInTime、location、remark、attendanceStatus、createdAt、updatedAt、clockOutTime、workHours]（OperationAttendanceService.clockIn 内变量 `attendance` 的 setter）；`OperationAttendanceMapper.updateById`，条件 `主键 id = 入参`。
  - 处理分支规则：当 `attendance == null` 时 → `attendance.setUserId(userId); attendance.setAttendanceDate(today)`（OperationAttendanceService.clockIn:75）；当 `"clock_out".equals(type)` 时 → `attendance.setClockOutTime(LocalDateTime.now()); BigDecimal hours = BigDecimal.valueOf(minutes / 60.0).setScale(2, BigDecimal.ROUND_HALF_UP)`（OperationAttendanceService.clockIn:86）；当 `attendance.getClockInTime() != null` 时 → `BigDecimal hours = BigDecimal.valueOf(minutes / 60.0).setScale(2, BigDecimal.ROUND_HALF_UP); attendance.setWorkHours(hours)`（OperationAttendanceService.clockIn:89）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `OperationAttendanceService.clockIn:75` `attendance == null` → `attendance.setUserId(userId); attendance.setAttendanceDate(today)`
  - [分支] `OperationAttendanceService.clockIn:86` `"clock_out".equals(type)` → `attendance.setClockOutTime(LocalDateTime.now()); BigDecimal hours = BigDecimal.valueOf(minutes / 60.0).setScale(2, BigDecimal.ROUND_HALF_UP)`
  - [分支] `OperationAttendanceService.clockIn:89` `attendance.getClockInTime() != null` → `BigDecimal hours = BigDecimal.valueOf(minutes / 60.0).setScale(2, BigDecimal.ROUND_HALF_UP); attendance.setWorkHours(hours)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `OperationAttendanceService.clockIn:85` → `OperationAttendanceMapper.insert` **INSERT** `operation_attendance`；字段：userId、attendanceDate、clockInTime、location、remark、attendanceStatus、createdAt、updatedAt、clockOutTime、workHours（OperationAttendanceService.clockIn 内变量 `attendance` 的 setter）
  - `OperationAttendanceService.clockIn:96` → `OperationAttendanceMapper.updateById` **UPDATE** `operation_attendance`；字段：userId、attendanceDate、clockInTime、location、remark、attendanceStatus、createdAt、updatedAt、clockOutTime、workHours（OperationAttendanceService.clockIn 内变量 `attendance` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`OperationAttendanceMapper.selectOne`→`operation_attendance`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`operation_attendance` 先读后写（`OperationAttendanceMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 242 行）：`return ResponseEntity.ok(ApiResponse.success("打卡成功", dto));`
  - 组装/转换：`OperationController.clock` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：OperationController.clock：`BeanUtils.copyProperties(attendance, dto)`
- **Controller 实现摘录**：

```java
        Integer currentUserId = getCurrentAdminId();
        OperationAttendance attendance = operationAttendanceService.clockIn(
                currentUserId, request.getType(), request.getLocation(), request.getRemark());

        OperationAttendanceDTO dto = new OperationAttendanceDTO();
        BeanUtils.copyProperties(attendance, dto);

        return ResponseEntity.ok(ApiResponse.success("打卡成功", dto));
```

`OperationAttendanceService.clockIn`（`src/main/java/com/petshop/service/platform/OperationAttendanceService.java:67`；方法体共 32 行）：

```java
        LocalDate today = LocalDate.now();

        LambdaQueryWrapper<OperationAttendance> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperationAttendance::getUserId, userId);
        wrapper.eq(OperationAttendance::getAttendanceDate, today);
        OperationAttendance attendance = operationAttendanceMapper.selectOne(wrapper);

        if (attendance == null) {
            attendance = new OperationAttendance();
            attendance.setUserId(userId);
            attendance.setAttendanceDate(today);
            attendance.setClockInTime(LocalDateTime.now());
            attendance.setLocation(location);
            attendance.setRemark(remark);
            attendance.setAttendanceStatus("normal");
            attendance.setCreatedAt(LocalDateTime.now());
    // …（已截断，共 32 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 49. `GET /api/admin/operation/attendance/stats` — 获取考勤统计：获取指定日期范围内的考勤统计数据

- **接口标识**：`GET /api/admin/operation/attendance/stats`（Controller：`OperationController.getAttendanceStats`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:246`；方法头行 `248`）
- **模块/用途**：`platform`；获取考勤统计：获取指定日期范围内的考勤统计数据
- **返回类型**：`ResponseEntity<ApiResponse<OperationAttendanceService.AttendanceStats>>`

**主要调用链**

- `OperationController.getAttendanceStats`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:248`）
  - `OperationAttendanceService.getStats`（`src/main/java/com/petshop/service/platform/OperationAttendanceService.java:113`）
    - `OperationAttendanceService.getAttendancesList`（`src/main/java/com/petshop/service/platform/OperationAttendanceService.java:146`）
      - `OperationAttendanceMapper.selectList` **[READ]** 表 `operation_attendance`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/OperationAttendanceMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`operation_attendance`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:attendance:view"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`OperationAttendanceMapper.selectList` 查 `operation_attendance`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(OperationAttendance::getUserId, userId)；wrapper..between(OperationAttendance::getAttendanceDate, startDate, endDate)。
- **关键分支条件**：
  - [分支] `OperationAttendanceService.getAttendancesList:148` `userId != null` → `wrapper.eq(OperationAttendance::getUserId, userId)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 259 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：`OperationAttendanceService.getStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        java.time.LocalDate start = java.time.LocalDate.parse(startDate);
        java.time.LocalDate end = java.time.LocalDate.parse(endDate);

        OperationAttendanceService.AttendanceStats stats =
                operationAttendanceService.getStats(userId, start, end);

        return ResponseEntity.ok(ApiResponse.success(stats));
```

`OperationAttendanceService.getStats`（`src/main/java/com/petshop/service/platform/OperationAttendanceService.java:113`；方法体共 30 行）：

```java
        List<OperationAttendance> attendances = getAttendancesList(userId, startDate, endDate);

        AttendanceStats stats = new AttendanceStats();
        stats.setTotalDays(attendances.size());

        long normalCount = attendances.stream()
                .filter(a -> "normal".equals(a.getAttendanceStatus()))
                .count();
        long lateCount = attendances.stream()
                .filter(a -> "late".equals(a.getAttendanceStatus()))
                .count();
        long earlyLeaveCount = attendances.stream()
                .filter(a -> "early_leave".equals(a.getAttendanceStatus()))
                .count();
        long absentCount = attendances.stream()
                .filter(a -> "absent".equals(a.getAttendanceStatus()))
    // …（已截断，共 30 行，其余见源码）
```

`OperationAttendanceService.getAttendancesList`（`src/main/java/com/petshop/service/platform/OperationAttendanceService.java:146`；方法体共 6 行）：

```java
        LambdaQueryWrapper<OperationAttendance> wrapper = new LambdaQueryWrapper<>();
        if (userId != null) {
            wrapper.eq(OperationAttendance::getUserId, userId);
        }
        wrapper.between(OperationAttendance::getAttendanceDate, startDate, endDate);
        return operationAttendanceMapper.selectList(wrapper);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 50. `GET /api/admin/operation/salary` — 获取薪资列表：获取薪资记录列表，支持用户、月份、发放状态筛选和分页

- **接口标识**：`GET /api/admin/operation/salary`（Controller：`OperationController.getSalaries`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:265`；方法头行 `267`）
- **模块/用途**：`platform`；获取薪资列表：获取薪资记录列表，支持用户、月份、发放状态筛选和分页
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `OperationController.getSalaries`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:267`）
  - `OperationSalaryService.getSalaries`（`src/main/java/com/petshop/service/platform/OperationSalaryService.java:28`）
    - `OperationSalaryMapper.selectPage` **[READ]** 表 `operation_salary`；条件：`Wrapper/条件对象：salaryPage, wrapper`（来源 `src/main/java/com/petshop/mapper/OperationSalaryMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `OperationController.buildPageResult`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:428`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`operation_salary`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OperationController.getSalaries` → `OperationController.buildPageResult` [遗留核心业务]（OperationController:285）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:salary:view"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`OperationSalaryMapper.selectPage` 查 `operation_salary`：Wrapper/条件对象：salaryPage, wrapper；Wrapper: wrapper..eq(OperationSalary::getUserId, userId)；wrapper..eq(OperationSalary::getSalaryMonth, salaryMonth)；wrapper..eq(Operation…。
  - 处理分支规则：当 `salary.getUser() != null` 时 → `dto.setUserName(salary.getUser().getRealName())`（OperationController.getSalaries:279）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `OperationController.getSalaries:279` `salary.getUser() != null` → `dto.setUserName(salary.getUser().getRealName())`
  - [分支] `OperationSalaryService.getSalaries:33` `userId != null` → `wrapper.eq(OperationSalary::getUserId, userId)`
  - [分支] `OperationSalaryService.getSalaries:37` `salaryMonth != null && !salaryMonth.trim().isEmpty()` → `wrapper.eq(OperationSalary::getSalaryMonth, salaryMonth)`
  - [分支] `OperationSalaryService.getSalaries:41` `paymentStatus != null && !paymentStatus.trim().isEmpty()` → `wrapper.eq(OperationSalary::getPaymentStatus, paymentStatus)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 282 行）：`return dto;`
  - Controller 返回（第 285 行）：`return buildPageResult(dtoList, salaryPage.getTotal(), salaryPage.getPages(), page, pageSize);`
  - 组装/转换：`OperationController.getSalaries` 存在集合/流式/属性拷贝聚合；`OperationController.buildPageResult` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：OperationController.getSalaries：`BeanUtils.copyProperties(salary, dto)`
- **Controller 实现摘录**：

```java
        var salaryPage = operationSalaryService.getSalaries(userId, salaryMonth, paymentStatus, page, pageSize);

        List<OperationSalaryDTO> dtoList = salaryPage.getRecords().stream().map(salary -> {
            OperationSalaryDTO dto = new OperationSalaryDTO();
            BeanUtils.copyProperties(salary, dto);
            if (salary.getUser() != null) {
                dto.setUserName(salary.getUser().getRealName());
            }
            return dto;
        }).collect(Collectors.toList());

        return buildPageResult(dtoList, salaryPage.getTotal(), salaryPage.getPages(), page, pageSize);
```

`OperationSalaryService.getSalaries`（`src/main/java/com/petshop/service/platform/OperationSalaryService.java:28`；方法体共 18 行）：

```java
        Page<OperationSalary> salaryPage = new Page<>(page, pageSize);
        LambdaQueryWrapper<OperationSalary> wrapper = new LambdaQueryWrapper<>();

        if (userId != null) {
            wrapper.eq(OperationSalary::getUserId, userId);
        }

        if (salaryMonth != null && !salaryMonth.trim().isEmpty()) {
            wrapper.eq(OperationSalary::getSalaryMonth, salaryMonth);
        }

        if (paymentStatus != null && !paymentStatus.trim().isEmpty()) {
            wrapper.eq(OperationSalary::getPaymentStatus, paymentStatus);
        }

        wrapper.orderByDesc(OperationSalary::getSalaryMonth);
    // …（已截断，共 18 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 51. `POST /api/admin/operation/salary/calculate` — 计算薪资：计算指定用户的薪资

- **接口标识**：`POST /api/admin/operation/salary/calculate`（Controller：`OperationController.calculateSalary`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:289`；方法头行 `291`）
- **模块/用途**：`platform`；计算薪资：计算指定用户的薪资
- **返回类型**：`ResponseEntity<ApiResponse<OperationSalaryDTO>>`

**主要调用链**

- `OperationController.calculateSalary`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:291`）
  - `OperationSalaryService.calculateSalary`（`src/main/java/com/petshop/service/platform/OperationSalaryService.java:73`）
    - `OperationSalaryService.getByUserIdAndMonth`（`src/main/java/com/petshop/service/platform/OperationSalaryService.java:59`）
      - `OperationSalaryMapper.selectOne` **[READ]** 表 `operation_salary`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/OperationSalaryMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `OperationUserMapper.selectById` **[READ]** 表 `operation_user`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/OperationUserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `OperationSalaryMapper.insert` **[INSERT]** 表 `operation_salary`（来源 `src/main/java/com/petshop/mapper/OperationSalaryMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `operation_salary`（`OperationSalaryMapper.insert`，字段：userId、salaryMonth、baseSalary、performanceSalary、bonus、deduction、socialSecurity、tax、actualSalary、paymentStatus、remark、createdAt、updatedAt）
- **关联数据表**：`operation_salary`、`operation_user`
- **事务边界**：
  - `OperationSalaryService.calculateSalary`（`src/main/java/com/petshop/service/platform/OperationSalaryService.java:73`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:salary:create"})；request: @Valid。
  - 写入/修改规则：新增 `operation_salary`：写入字段 [userId、salaryMonth、baseSalary、performanceSalary、bonus、deduction、socialSecurity、tax、actualSalary、paymentStatus、remark、createdAt、updatedAt]（OperationSalaryService.calculateSalary 内变量 `salary` 的 setter）；使用 `OperationSalaryMapper.insert`。
  - 拒绝/异常业务规则：当 `existing != null` 时 → `throw new RuntimeException("该月份薪资已计算")`（OperationSalaryService.calculateSalary:76）。
  - 处理分支规则：当 `salary != null` 时 → `salary.setUser(user)`（OperationSalaryService.getByUserIdAndMonth:65）。
- **关键分支条件**：
  - [拒绝/异常] `OperationSalaryService.calculateSalary:76` `existing != null` → `throw new RuntimeException("该月份薪资已计算")`
  - [分支] `OperationSalaryService.getByUserIdAndMonth:65` `salary != null` → `salary.setUser(user)`
- **异常触发条件**：
  - `OperationSalaryService.calculateSalary:77` 抛出 `RuntimeException`：`throw new RuntimeException("该月份薪资已计算")`
- **数据修改及副作用明细**：
  - `OperationSalaryService.calculateSalary:103` → `OperationSalaryMapper.insert` **INSERT** `operation_salary`；字段：userId、salaryMonth、baseSalary、performanceSalary、bonus、deduction、socialSecurity、tax、actualSalary、paymentStatus、remark、createdAt、updatedAt（OperationSalaryService.calculateSalary 内变量 `salary` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`OperationSalaryMapper.selectOne`→`operation_salary`；查重/重复分支：OperationSalaryService.calculateSalary:76 `existing != null` → “该月份薪资已计算”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：OperationSalaryService.calculateSalary:76 `existing != null` → “该月份薪资已计算”（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；存在写前查重，但查重与插入非原子，仍可能并发重复插入；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 298 行）：`return ResponseEntity.ok(ApiResponse.success("薪资计算成功", dto));`
  - 组装/转换：`OperationController.calculateSalary` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：OperationController.calculateSalary：`BeanUtils.copyProperties(salary, dto)`
- **Controller 实现摘录**：

```java
        OperationSalary salary = operationSalaryService.calculateSalary(request);

        OperationSalaryDTO dto = new OperationSalaryDTO();
        BeanUtils.copyProperties(salary, dto);

        return ResponseEntity.ok(ApiResponse.success("薪资计算成功", dto));
```

`OperationSalaryService.calculateSalary`（`src/main/java/com/petshop/service/platform/OperationSalaryService.java:73`；方法体共 31 行）：

```java
        OperationSalary existing = getByUserIdAndMonth(request.getUserId(), request.getSalaryMonth());

        if (existing != null) {
            throw new RuntimeException("该月份薪资已计算");
        }

        OperationSalary salary = new OperationSalary();
        salary.setUserId(request.getUserId());
        salary.setSalaryMonth(request.getSalaryMonth());
        salary.setBaseSalary(request.getBaseSalary());
        salary.setPerformanceSalary(request.getPerformanceSalary());
        salary.setBonus(request.getBonus());
        salary.setDeduction(request.getDeduction());
        salary.setSocialSecurity(request.getSocialSecurity());
        salary.setTax(request.getTax());

    // …（已截断，共 31 行，其余见源码）
```

`OperationSalaryService.getByUserIdAndMonth`（`src/main/java/com/petshop/service/platform/OperationSalaryService.java:59`；方法体共 10 行）：

```java
        LambdaQueryWrapper<OperationSalary> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperationSalary::getUserId, userId);
        wrapper.eq(OperationSalary::getSalaryMonth, salaryMonth);
        OperationSalary salary = operationSalaryMapper.selectOne(wrapper);

        if (salary != null) {
            OperationUser user = operationUserMapper.selectById(salary.getUserId());
            salary.setUser(user);
        }
        return salary;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 52. `PUT /api/admin/operation/salary/settings` — 更新薪资设置：更新薪资参数设置

- **接口标识**：`PUT /api/admin/operation/salary/settings`（Controller：`OperationController.updateSalarySettings`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:302`；方法头行 `304`）
- **模块/用途**：`platform`；更新薪资设置：更新薪资参数设置
- **返回类型**：`ResponseEntity<ApiResponse<OperationSalaryDTO>>`

**主要调用链**

- `OperationController.updateSalarySettings`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:304`）
  - `OperationSalaryService.updateSalarySettings`（`src/main/java/com/petshop/service/platform/OperationSalaryService.java:108`）
    - `OperationSalaryService.getByUserIdAndMonth`（`src/main/java/com/petshop/service/platform/OperationSalaryService.java:59`）
      - `OperationSalaryMapper.selectOne` **[READ]** 表 `operation_salary`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/OperationSalaryMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `OperationUserMapper.selectById` **[READ]** 表 `operation_user`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/OperationUserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `OperationSalaryMapper.updateById` **[UPDATE]** 表 `operation_salary`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/OperationSalaryMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `operation_salary`（`OperationSalaryMapper.updateById`，字段：baseSalary、performanceSalary、socialSecurity、tax、actualSalary、updatedAt）
- **关联数据表**：`operation_salary`、`operation_user`
- **事务边界**：
  - `OperationSalaryService.updateSalarySettings`（`src/main/java/com/petshop/service/platform/OperationSalaryService.java:108`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:salary:edit"})；request: @Valid。
  - 写入/修改规则：修改 `operation_salary`：可写字段/赋值 [baseSalary、performanceSalary、socialSecurity、tax、actualSalary、updatedAt]（OperationSalaryService.updateSalarySettings 内变量 `salary` 的 setter）；`OperationSalaryMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `salary == null` 时 → `throw new RuntimeException("该月份薪资记录不存在")`（OperationSalaryService.updateSalarySettings:113）。
  - 处理分支规则：当 `salary != null` 时 → `salary.setUser(user)`（OperationSalaryService.getByUserIdAndMonth:65）。
- **关键分支条件**：
  - [拒绝/异常] `OperationSalaryService.updateSalarySettings:113` `salary == null` → `throw new RuntimeException("该月份薪资记录不存在")`
  - [分支] `OperationSalaryService.getByUserIdAndMonth:65` `salary != null` → `salary.setUser(user)`
- **异常触发条件**：
  - `OperationSalaryService.updateSalarySettings:114` 抛出 `RuntimeException`：`throw new RuntimeException("该月份薪资记录不存在")`
- **数据修改及副作用明细**：
  - `OperationSalaryService.updateSalarySettings:137` → `OperationSalaryMapper.updateById` **UPDATE** `operation_salary`；字段：baseSalary、performanceSalary、socialSecurity、tax、actualSalary、updatedAt（OperationSalaryService.updateSalarySettings 内变量 `salary` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`OperationSalaryMapper.selectOne`→`operation_salary`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`operation_salary` 先读后写（`OperationSalaryMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 316 行）：`return ResponseEntity.ok(ApiResponse.success("薪资设置更新成功", dto));`
  - 组装/转换：`OperationController.updateSalarySettings` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：OperationController.updateSalarySettings：`BeanUtils.copyProperties(salary, dto)`
- **Controller 实现摘录**：

```java
        OperationSalary salary = operationSalaryService.updateSalarySettings(
                userId, salaryMonth, request.getBaseSalary(),
                request.getPerformanceSalaryRatio(), request.getSocialSecurityRatio(),
                request.getTaxRatio());

        OperationSalaryDTO dto = new OperationSalaryDTO();
        BeanUtils.copyProperties(salary, dto);

        return ResponseEntity.ok(ApiResponse.success("薪资设置更新成功", dto));
```

`OperationSalaryService.updateSalarySettings`（`src/main/java/com/petshop/service/platform/OperationSalaryService.java:108`；方法体共 28 行）：

```java
        OperationSalary salary = getByUserIdAndMonth(userId, salaryMonth);

        if (salary == null) {
            throw new RuntimeException("该月份薪资记录不存在");
        }

        salary.setBaseSalary(baseSalary);

        BigDecimal performanceSalary = baseSalary.multiply(performanceSalaryRatio);
        salary.setPerformanceSalary(performanceSalary);

        BigDecimal socialSecurity = baseSalary.multiply(socialSecurityRatio);
        salary.setSocialSecurity(socialSecurity);

        BigDecimal tax = baseSalary.multiply(taxRatio);
        salary.setTax(tax);
    // …（已截断，共 28 行，其余见源码）
```

`OperationSalaryService.getByUserIdAndMonth`（`src/main/java/com/petshop/service/platform/OperationSalaryService.java:59`；方法体共 10 行）：

```java
        LambdaQueryWrapper<OperationSalary> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperationSalary::getUserId, userId);
        wrapper.eq(OperationSalary::getSalaryMonth, salaryMonth);
        OperationSalary salary = operationSalaryMapper.selectOne(wrapper);

        if (salary != null) {
            OperationUser user = operationUserMapper.selectById(salary.getUserId());
            salary.setUser(user);
        }
        return salary;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 53. `PUT /api/admin/operation/salary/{id}/pay` — 发放薪资：标记薪资为已发放

- **接口标识**：`PUT /api/admin/operation/salary/{id}/pay`（Controller：`OperationController.paySalary`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:320`；方法头行 `322`）
- **模块/用途**：`platform`；发放薪资：标记薪资为已发放
- **返回类型**：`ResponseEntity<ApiResponse<OperationSalaryDTO>>`

**主要调用链**

- `OperationController.paySalary`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:322`）
  - `OperationSalaryService.paySalary`（`src/main/java/com/petshop/service/platform/OperationSalaryService.java:142`）
    - `OperationSalaryMapper.selectById` **[READ]** 表 `operation_salary`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/OperationSalaryMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `OperationSalaryMapper.updateById` **[UPDATE]** 表 `operation_salary`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/OperationSalaryMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `operation_salary`（`OperationSalaryMapper.updateById`，字段：paymentStatus、paymentDate、updatedAt）
- **关联数据表**：`operation_salary`
- **事务边界**：
  - `OperationSalaryService.paySalary`（`src/main/java/com/petshop/service/platform/OperationSalaryService.java:142`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:salary:edit"})；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `operation_salary`：可写字段/赋值 [paymentStatus、paymentDate、updatedAt]（OperationSalaryService.paySalary 内变量 `salary` 的 setter）；`OperationSalaryMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `salary == null` 时 → `throw new RuntimeException("薪资记录不存在")`（OperationSalaryService.paySalary:144）。
- **关键分支条件**：
  - [拒绝/异常] `OperationSalaryService.paySalary:144` `salary == null` → `throw new RuntimeException("薪资记录不存在")`
- **异常触发条件**：
  - `OperationSalaryService.paySalary:145` 抛出 `RuntimeException`：`throw new RuntimeException("薪资记录不存在")`
- **数据修改及副作用明细**：
  - `OperationSalaryService.paySalary:151` → `OperationSalaryMapper.updateById` **UPDATE** `operation_salary`；字段：paymentStatus、paymentDate、updatedAt（OperationSalaryService.paySalary 内变量 `salary` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`OperationSalaryMapper.selectById`→`operation_salary`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`operation_salary` 先读后写（`OperationSalaryMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 329 行）：`return ResponseEntity.ok(ApiResponse.success("薪资发放成功", dto));`
  - 组装/转换：`OperationController.paySalary` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：OperationController.paySalary：`BeanUtils.copyProperties(salary, dto)`
- **Controller 实现摘录**：

```java
        OperationSalary salary = operationSalaryService.paySalary(id);

        OperationSalaryDTO dto = new OperationSalaryDTO();
        BeanUtils.copyProperties(salary, dto);

        return ResponseEntity.ok(ApiResponse.success("薪资发放成功", dto));
```

`OperationSalaryService.paySalary`（`src/main/java/com/petshop/service/platform/OperationSalaryService.java:142`；方法体共 10 行）：

```java
        OperationSalary salary = operationSalaryMapper.selectById(id);
        if (salary == null) {
            throw new RuntimeException("薪资记录不存在");
        }

        salary.setPaymentStatus("paid");
        salary.setPaymentDate(LocalDate.now());
        salary.setUpdatedAt(LocalDateTime.now());
        operationSalaryMapper.updateById(salary);
        return salary;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 54. `GET /api/admin/operation/salary/stats` — 获取薪资统计：获取指定月份的薪资统计数据

- **接口标识**：`GET /api/admin/operation/salary/stats`（Controller：`OperationController.getSalaryStats`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:333`；方法头行 `335`）
- **模块/用途**：`platform`；获取薪资统计：获取指定月份的薪资统计数据
- **返回类型**：`ResponseEntity<ApiResponse<OperationSalaryService.SalaryStats>>`

**主要调用链**

- `OperationController.getSalaryStats`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:335`）
  - `OperationSalaryService.getStats`（`src/main/java/com/petshop/service/platform/OperationSalaryService.java:162`）
    - `OperationSalaryMapper.selectList` **[READ]** 表 `operation_salary`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/OperationSalaryMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`operation_salary`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:salary:view"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`OperationSalaryMapper.selectList` 查 `operation_salary`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(OperationSalary::getSalaryMonth, salaryMonth)。
- **关键分支条件**：
  - [分支] `OperationSalaryService.getStats:164` `salaryMonth != null && !salaryMonth.trim().isEmpty()` → `wrapper.eq(OperationSalary::getSalaryMonth, salaryMonth)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 338 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：`OperationSalaryService.getStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        OperationSalaryService.SalaryStats stats = operationSalaryService.getStats(salaryMonth);
        return ResponseEntity.ok(ApiResponse.success(stats));
```

`OperationSalaryService.getStats`（`src/main/java/com/petshop/service/platform/OperationSalaryService.java:162`；方法体共 37 行）：

```java
        LambdaQueryWrapper<OperationSalary> wrapper = new LambdaQueryWrapper<>();
        if (salaryMonth != null && !salaryMonth.trim().isEmpty()) {
            wrapper.eq(OperationSalary::getSalaryMonth, salaryMonth);
        }

        List<OperationSalary> salaries = operationSalaryMapper.selectList(wrapper);

        SalaryStats stats = new SalaryStats();
        stats.setTotalEmployees(salaries.size());

        BigDecimal totalBaseSalary = BigDecimal.ZERO;
        BigDecimal totalPerformanceSalary = BigDecimal.ZERO;
        BigDecimal totalBonus = BigDecimal.ZERO;
        BigDecimal totalDeduction = BigDecimal.ZERO;
        BigDecimal totalActualSalary = BigDecimal.ZERO;

    // …（已截断，共 37 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 55. `GET /api/admin/operation/performance` — 获取绩效列表：获取绩效考核记录列表，支持用户、月份、状态筛选和分页

- **接口标识**：`GET /api/admin/operation/performance`（Controller：`OperationController.getPerformances`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:344`；方法头行 `346`）
- **模块/用途**：`platform`；获取绩效列表：获取绩效考核记录列表，支持用户、月份、状态筛选和分页
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `OperationController.getPerformances`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:346`）
  - `OperationPerformanceService.getPerformances`（`src/main/java/com/petshop/service/platform/OperationPerformanceService.java:28`）
    - `OperationPerformanceMapper.selectPage` **[READ]** 表 `operation_performance`；条件：`Wrapper/条件对象：performancePage, wrapper`（来源 `src/main/java/com/petshop/mapper/OperationPerformanceMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `OperationController.buildPageResult`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:428`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`operation_performance`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OperationController.getPerformances` → `OperationController.buildPageResult` [遗留核心业务]（OperationController:367）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:performance:view"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`OperationPerformanceMapper.selectPage` 查 `operation_performance`：Wrapper/条件对象：performancePage, wrapper；Wrapper: wrapper..eq(OperationPerformance::getUserId, userId)；wrapper..eq(OperationPerformance::getAssessmentMonth, assessmentMonth…。
  - 处理分支规则：当 `performance.getUser() != null` 时 → `dto.setUserName(performance.getUser().getRealName())`（OperationController.getPerformances:358）；当 `performance.getAssessor() != null` 时 → `dto.setAssessorName(performance.getAssessor().getRealName())`（OperationController.getPerformances:361）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `OperationController.getPerformances:358` `performance.getUser() != null` → `dto.setUserName(performance.getUser().getRealName())`
  - [分支] `OperationController.getPerformances:361` `performance.getAssessor() != null` → `dto.setAssessorName(performance.getAssessor().getRealName())`
  - [分支] `OperationPerformanceService.getPerformances:33` `userId != null` → `wrapper.eq(OperationPerformance::getUserId, userId)`
  - [分支] `OperationPerformanceService.getPerformances:37` `assessmentMonth != null && !assessmentMonth.trim().isEmpty()` → `wrapper.eq(OperationPerformance::getAssessmentMonth, assessmentMonth)`
  - [分支] `OperationPerformanceService.getPerformances:41` `status != null && !status.trim().isEmpty()` → `wrapper.eq(OperationPerformance::getStatus, status)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 364 行）：`return dto;`
  - Controller 返回（第 367 行）：`return buildPageResult(dtoList, performancePage.getTotal(), performancePage.getPages(), page, pageSize);`
  - 组装/转换：`OperationController.getPerformances` 存在集合/流式/属性拷贝聚合；`OperationController.buildPageResult` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：OperationController.getPerformances：`BeanUtils.copyProperties(performance, dto)`
- **Controller 实现摘录**：

```java
        var performancePage = operationPerformanceService.getPerformances(userId, assessmentMonth, status, page, pageSize);

        List<OperationPerformanceDTO> dtoList = performancePage.getRecords().stream().map(performance -> {
            OperationPerformanceDTO dto = new OperationPerformanceDTO();
            BeanUtils.copyProperties(performance, dto);
            if (performance.getUser() != null) {
                dto.setUserName(performance.getUser().getRealName());
            }
            if (performance.getAssessor() != null) {
                dto.setAssessorName(performance.getAssessor().getRealName());
            }
            return dto;
        }).collect(Collectors.toList());

        return buildPageResult(dtoList, performancePage.getTotal(), performancePage.getPages(), page, pageSize);
```

`OperationPerformanceService.getPerformances`（`src/main/java/com/petshop/service/platform/OperationPerformanceService.java:28`；方法体共 18 行）：

```java
        Page<OperationPerformance> performancePage = new Page<>(page, pageSize);
        LambdaQueryWrapper<OperationPerformance> wrapper = new LambdaQueryWrapper<>();

        if (userId != null) {
            wrapper.eq(OperationPerformance::getUserId, userId);
        }

        if (assessmentMonth != null && !assessmentMonth.trim().isEmpty()) {
            wrapper.eq(OperationPerformance::getAssessmentMonth, assessmentMonth);
        }

        if (status != null && !status.trim().isEmpty()) {
            wrapper.eq(OperationPerformance::getStatus, status);
        }

        wrapper.orderByDesc(OperationPerformance::getAssessmentMonth);
    // …（已截断，共 18 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 56. `POST /api/admin/operation/performance/evaluate` — 绩效考核：对指定用户进行绩效考核

- **接口标识**：`POST /api/admin/operation/performance/evaluate`（Controller：`OperationController.evaluate`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:371`；方法头行 `373`）
- **模块/用途**：`platform`；绩效考核：对指定用户进行绩效考核
- **返回类型**：`ResponseEntity<ApiResponse<OperationPerformanceDTO>>`

**主要调用链**

- `OperationController.evaluate`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:373`）
  - `OperationController.getCurrentAdminId`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:441`）
  - `OperationPerformanceService.evaluate`（`src/main/java/com/petshop/service/platform/OperationPerformanceService.java:83`）
    - `OperationPerformanceService.getByUserIdAndMonth`（`src/main/java/com/petshop/service/platform/OperationPerformanceService.java:64`）
      - `OperationPerformanceMapper.selectOne` **[READ]** 表 `operation_performance`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/OperationPerformanceMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `OperationUserMapper.selectById` **[READ]** 表 `operation_user`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/OperationUserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `OperationUserMapper.selectById` **[READ]** 表 `operation_user`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/OperationUserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `OperationPerformanceService.calculateLevel`（`src/main/java/com/petshop/service/platform/OperationPerformanceService.java:163`）
    - `OperationPerformanceMapper.insert` **[INSERT]** 表 `operation_performance`（来源 `src/main/java/com/petshop/mapper/OperationPerformanceMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `operation_performance`（`OperationPerformanceMapper.insert`，字段：userId、assessmentMonth、kpiScore、workAttitude、workQuality、workEfficiency、teamCooperation、totalScore、assessmentLevel、assessorId、assessmentComment、improvementPlan、status、cr…）
- **关联数据表**：`operation_performance`、`operation_user`
- **事务边界**：
  - `OperationPerformanceService.evaluate`（`src/main/java/com/petshop/service/platform/OperationPerformanceService.java:83`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OperationController.evaluate` → `OperationController.getCurrentAdminId` [遗留核心业务]（OperationController:375）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:performance:create"})；request: @Valid。
  - 写入/修改规则：新增 `operation_performance`：写入字段 [userId、assessmentMonth、kpiScore、workAttitude、workQuality、workEfficiency、teamCooperation、totalScore、assessmentLevel、assessorId、assessmentComment、improvementPlan、status、createdAt、updatedAt]（OperationPerformanceService.evaluate 内变量 `performance` 的 setter）；使用 `OperationPerformanceMapper.insert`。
  - 拒绝/异常业务规则：当 `existing != null` 时 → `throw new RuntimeException("该月份绩效考核已存在")`（OperationPerformanceService.evaluate:86）。
  - 处理分支规则：当 `performance != null` 时 → `performance.setUser(user); performance.setAssessor(assessor)`（OperationPerformanceService.getByUserIdAndMonth:70）；当 `performance.getAssessorId() != null` 时 → `performance.setAssessor(assessor)`（OperationPerformanceService.getByUserIdAndMonth:74）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `OperationPerformanceService.evaluate:86` `existing != null` → `throw new RuntimeException("该月份绩效考核已存在")`
  - [分支] `OperationPerformanceService.getByUserIdAndMonth:70` `performance != null` → `performance.setUser(user); performance.setAssessor(assessor)`
  - [分支] `OperationPerformanceService.getByUserIdAndMonth:74` `performance.getAssessorId() != null` → `performance.setAssessor(assessor)`
  - [分支] `OperationPerformanceService.calculateLevel:164` `totalScore.compareTo(new BigDecimal("450")) >= 0` → `return "S"`
  - [分支] `OperationPerformanceService.calculateLevel:166` `totalScore.compareTo(new BigDecimal("400")) >= 0` → `return "A"`
  - [分支] `OperationPerformanceService.calculateLevel:168` `totalScore.compareTo(new BigDecimal("350")) >= 0` → `return "B"`
  - [分支] `OperationPerformanceService.calculateLevel:170` `totalScore.compareTo(new BigDecimal("300")) >= 0` → `return "C"`
  - [分支] `OperationPerformanceService.calculateLevel:172` `else（前面条件均不满足）` → `return "D"`
- **异常触发条件**：
  - `OperationPerformanceService.evaluate:87` 抛出 `RuntimeException`：`throw new RuntimeException("该月份绩效考核已存在")`
- **数据修改及副作用明细**：
  - `OperationPerformanceService.evaluate:114` → `OperationPerformanceMapper.insert` **INSERT** `operation_performance`；字段：userId、assessmentMonth、kpiScore、workAttitude、workQuality、workEfficiency、teamCooperation、totalScore、assessmentLevel、assessorId、assessmentComment、improvementPlan、status、cr…（OperationPerformanceService.evaluate 内变量 `performance` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`OperationPerformanceMapper.selectOne`→`operation_performance`；查重/重复分支：OperationPerformanceService.evaluate:86 `existing != null` → “该月份绩效考核已存在”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：OperationPerformanceService.evaluate:86 `existing != null` → “该月份绩效考核已存在”（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；存在写前查重，但查重与插入非原子，仍可能并发重复插入；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 381 行）：`return ResponseEntity.ok(ApiResponse.success("绩效考核成功", dto));`
  - 组装/转换：`OperationController.evaluate` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：OperationController.evaluate：`BeanUtils.copyProperties(performance, dto)`
- **Controller 实现摘录**：

```java
        Integer assessorId = getCurrentAdminId();
        OperationPerformance performance = operationPerformanceService.evaluate(request, assessorId);

        OperationPerformanceDTO dto = new OperationPerformanceDTO();
        BeanUtils.copyProperties(performance, dto);

        return ResponseEntity.ok(ApiResponse.success("绩效考核成功", dto));
```

`OperationPerformanceService.evaluate`（`src/main/java/com/petshop/service/platform/OperationPerformanceService.java:83`；方法体共 32 行）：

```java
        OperationPerformance existing = getByUserIdAndMonth(request.getUserId(), request.getAssessmentMonth());

        if (existing != null) {
            throw new RuntimeException("该月份绩效考核已存在");
        }

        OperationPerformance performance = new OperationPerformance();
        performance.setUserId(request.getUserId());
        performance.setAssessmentMonth(request.getAssessmentMonth());
        performance.setKpiScore(request.getKpiScore());
        performance.setWorkAttitude(request.getWorkAttitude());
        performance.setWorkQuality(request.getWorkQuality());
        performance.setWorkEfficiency(request.getWorkEfficiency());
        performance.setTeamCooperation(request.getTeamCooperation());

        BigDecimal totalScore = request.getKpiScore()
    // …（已截断，共 32 行，其余见源码）
```

`OperationPerformanceService.getByUserIdAndMonth`（`src/main/java/com/petshop/service/platform/OperationPerformanceService.java:64`；方法体共 15 行）：

```java
        LambdaQueryWrapper<OperationPerformance> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperationPerformance::getUserId, userId);
        wrapper.eq(OperationPerformance::getAssessmentMonth, assessmentMonth);
        OperationPerformance performance = operationPerformanceMapper.selectOne(wrapper);

        if (performance != null) {
            OperationUser user = operationUserMapper.selectById(performance.getUserId());
            performance.setUser(user);

            if (performance.getAssessorId() != null) {
                OperationUser assessor = operationUserMapper.selectById(performance.getAssessorId());
                performance.setAssessor(assessor);
            }
        }
        return performance;
```

`OperationPerformanceService.calculateLevel`（`src/main/java/com/petshop/service/platform/OperationPerformanceService.java:163`；方法体共 11 行）：

```java
        if (totalScore.compareTo(new BigDecimal("450")) >= 0) {
            return "S";
        } else if (totalScore.compareTo(new BigDecimal("400")) >= 0) {
            return "A";
        } else if (totalScore.compareTo(new BigDecimal("350")) >= 0) {
            return "B";
        } else if (totalScore.compareTo(new BigDecimal("300")) >= 0) {
            return "C";
        } else {
            return "D";
        }
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 57. `PUT /api/admin/operation/performance/{id}/approve` — 审批绩效：审批绩效考核结果

- **接口标识**：`PUT /api/admin/operation/performance/{id}/approve`（Controller：`OperationController.approvePerformance`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:385`；方法头行 `387`）
- **模块/用途**：`platform`；审批绩效：审批绩效考核结果
- **返回类型**：`ResponseEntity<ApiResponse<OperationPerformanceDTO>>`

**主要调用链**

- `OperationController.approvePerformance`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:387`）
  - `OperationPerformanceService.approve`（`src/main/java/com/petshop/service/platform/OperationPerformanceService.java:119`）
    - `OperationPerformanceMapper.selectById` **[READ]** 表 `operation_performance`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/OperationPerformanceMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `OperationPerformanceMapper.updateById` **[UPDATE]** 表 `operation_performance`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/OperationPerformanceMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `operation_performance`（`OperationPerformanceMapper.updateById`，字段：status、assessmentComment、updatedAt）
- **关联数据表**：`operation_performance`
- **事务边界**：
  - `OperationPerformanceService.approve`（`src/main/java/com/petshop/service/platform/OperationPerformanceService.java:119`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:performance:edit"})；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `operation_performance`：可写字段/赋值 [status、assessmentComment、updatedAt]（OperationPerformanceService.approve 内变量 `performance` 的 setter）；`OperationPerformanceMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `performance == null` 时 → `throw new RuntimeException("绩效考核记录不存在")`（OperationPerformanceService.approve:121）。
  - 处理分支规则：当 `comment != null && !comment.trim().isEmpty()` 时 → `performance.setAssessmentComment(comment)`（OperationPerformanceService.approve:126）。
- **关键分支条件**：
  - [拒绝/异常] `OperationPerformanceService.approve:121` `performance == null` → `throw new RuntimeException("绩效考核记录不存在")`
  - [分支] `OperationPerformanceService.approve:126` `comment != null && !comment.trim().isEmpty()` → `performance.setAssessmentComment(comment)`
- **异常触发条件**：
  - `OperationPerformanceService.approve:122` 抛出 `RuntimeException`：`throw new RuntimeException("绩效考核记录不存在")`
- **数据修改及副作用明细**：
  - `OperationPerformanceService.approve:130` → `OperationPerformanceMapper.updateById` **UPDATE** `operation_performance`；字段：status、assessmentComment、updatedAt（OperationPerformanceService.approve 内变量 `performance` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`OperationPerformanceMapper.selectById`→`operation_performance`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`operation_performance` 先读后写（`OperationPerformanceMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 395 行）：`return ResponseEntity.ok(ApiResponse.success("绩效审批成功", dto));`
  - 组装/转换：`OperationController.approvePerformance` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：OperationController.approvePerformance：`BeanUtils.copyProperties(performance, dto)`
- **Controller 实现摘录**：

```java
        OperationPerformance performance = operationPerformanceService.approve(id, comment);

        OperationPerformanceDTO dto = new OperationPerformanceDTO();
        BeanUtils.copyProperties(performance, dto);

        return ResponseEntity.ok(ApiResponse.success("绩效审批成功", dto));
```

`OperationPerformanceService.approve`（`src/main/java/com/petshop/service/platform/OperationPerformanceService.java:119`；方法体共 12 行）：

```java
        OperationPerformance performance = operationPerformanceMapper.selectById(id);
        if (performance == null) {
            throw new RuntimeException("绩效考核记录不存在");
        }

        performance.setStatus("approved");
        if (comment != null && !comment.trim().isEmpty()) {
            performance.setAssessmentComment(comment);
        }
        performance.setUpdatedAt(LocalDateTime.now());
        operationPerformanceMapper.updateById(performance);
        return performance;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 58. `GET /api/admin/operation/performance/kpi` — 获取 KPI 列表：获取 KPI 指标列表

- **接口标识**：`GET /api/admin/operation/performance/kpi`（Controller：`OperationController.getKpiList`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:399`；方法头行 `401`）
- **模块/用途**：`platform`；获取 KPI 列表：获取 KPI 指标列表
- **返回类型**：`ResponseEntity<ApiResponse<List<OperationKpiDTO>>>`

**主要调用链**

- `OperationController.getKpiList`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:401`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:performance:view"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 404 行）：`return ResponseEntity.ok(ApiResponse.success(kpiList));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<OperationKpiDTO> kpiList = java.util.Collections.emptyList();
        return ResponseEntity.ok(ApiResponse.success(kpiList));
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 59. `PUT /api/admin/operation/performance/kpi` — 设置 KPI：设置用户的 KPI 指标

- **接口标识**：`PUT /api/admin/operation/performance/kpi`（Controller：`OperationController.setKpi`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:408`；方法头行 `410`）
- **模块/用途**：`platform`；设置 KPI：设置用户的 KPI 指标
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `OperationController.setKpi`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:410`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:performance:edit"})；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 413 行）：`return ResponseEntity.ok(ApiResponse.success("KPI 设置成功", true));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ResponseEntity.ok(ApiResponse.success("KPI 设置成功", true));
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 60. `GET /api/admin/operation/performance/stats` — 获取绩效统计：获取指定月份的绩效统计数据

- **接口标识**：`GET /api/admin/operation/performance/stats`（Controller：`OperationController.getPerformanceStats`，`src/main/java/com/petshop/controller/api/admin/OperationController.java:417`；方法头行 `419`）
- **模块/用途**：`platform`；获取绩效统计：获取指定月份的绩效统计数据
- **返回类型**：`ResponseEntity<ApiResponse<OperationPerformanceService.PerformanceStats>>`

**主要调用链**

- `OperationController.getPerformanceStats`（`src/main/java/com/petshop/controller/api/admin/OperationController.java:419`）
  - `OperationPerformanceService.getStats`（`src/main/java/com/petshop/service/platform/OperationPerformanceService.java:184`）
    - `OperationPerformanceMapper.selectList` **[READ]** 表 `operation_performance`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/OperationPerformanceMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`operation_performance`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:performance:view"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`OperationPerformanceMapper.selectList` 查 `operation_performance`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(OperationPerformance::getAssessmentMonth, assessmentMonth)。
- **关键分支条件**：
  - [分支] `OperationPerformanceService.getStats:186` `assessmentMonth != null && !assessmentMonth.trim().isEmpty()` → `wrapper.eq(OperationPerformance::getAssessmentMonth, assessmentMonth)`
  - [分支] `OperationPerformanceService.getStats:212` `!performances.isEmpty()` → `avgScore = avgScore.divide(BigDecimal.valueOf(performances.size()), 2, RoundingMode.HALF_UP)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 423 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：`OperationPerformanceService.getStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        OperationPerformanceService.PerformanceStats stats =
                operationPerformanceService.getStats(assessmentMonth);
        return ResponseEntity.ok(ApiResponse.success(stats));
```

`OperationPerformanceService.getStats`（`src/main/java/com/petshop/service/platform/OperationPerformanceService.java:184`；方法体共 33 行）：

```java
        LambdaQueryWrapper<OperationPerformance> wrapper = new LambdaQueryWrapper<>();
        if (assessmentMonth != null && !assessmentMonth.trim().isEmpty()) {
            wrapper.eq(OperationPerformance::getAssessmentMonth, assessmentMonth);
        }

        List<OperationPerformance> performances = operationPerformanceMapper.selectList(wrapper);

        PerformanceStats stats = new PerformanceStats();
        stats.setTotalEmployees(performances.size());

        long sCount = performances.stream().filter(p -> "S".equals(p.getAssessmentLevel())).count();
        long aCount = performances.stream().filter(p -> "A".equals(p.getAssessmentLevel())).count();
        long bCount = performances.stream().filter(p -> "B".equals(p.getAssessmentLevel())).count();
        long cCount = performances.stream().filter(p -> "C".equals(p.getAssessmentLevel())).count();
        long dCount = performances.stream().filter(p -> "D".equals(p.getAssessmentLevel())).count();

    // …（已截断，共 33 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 61. `GET /api/admin/operation/users/{id}` — 获取运营人员详情：根据 ID 获取运营人员详细信息

- **接口标识**：`GET /api/admin/operation/users/{id}`（Controller：`OperationUserController.getUserDetail`，`src/main/java/com/petshop/controller/api/admin/OperationUserController.java:39`；方法头行 `41`）
- **模块/用途**：`platform`；获取运营人员详情：根据 ID 获取运营人员详细信息
- **返回类型**：`ResponseEntity<ApiResponse<OperationUserDTO>>`

**主要调用链**

- `OperationUserController.getUserDetail`（`src/main/java/com/petshop/controller/api/admin/OperationUserController.java:41`）
  - `OperationUserService.findById`（`src/main/java/com/petshop/service/platform/OperationUserService.java:63`）
    - `OperationUserMapper.selectById` **[READ]** 表 `operation_user`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/OperationUserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `OperationUserService.getUserRoles`（`src/main/java/com/petshop/service/platform/OperationUserService.java:181`）
      - `OperationUserService.getRoleIdsByUserId`（`src/main/java/com/petshop/service/platform/OperationUserService.java:190`）
        - `OperationUserRoleMapper.selectList` **[READ]** 表 `operation_user_role`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/OperationUserRoleMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `OperationRoleMapper.selectBatchIds` **[READ]** 表 `operation_role`；条件：`主键 id IN (批量入参)`（来源 `src/main/java/com/petshop/mapper/OperationRoleMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`operation_user`、`operation_user_role`、`operation_role`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"operation:user:view"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`OperationUserMapper.selectById` 查 `operation_user`：主键 id = 入参；`OperationUserRoleMapper.selectList` 查 `operation_user_role`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(OperationUserRole::getUserId, userId)；`OperationRoleMapper.selectBatchIds` 查 `operation_role`：主键 id IN (批量入参)。
  - 拒绝/异常业务规则：当 `user == null` 时 → `return ResponseEntity.ok(ApiResponse.success("用户不存在", null))`（OperationUserController.getUserDetail:44）。
  - 处理分支规则：当 `user != null` 时 → `user.setRoles(roles)`（OperationUserService.findById:65）。
- **关键分支条件**：
  - [拒绝/异常] `OperationUserController.getUserDetail:44` `user == null` → `return ResponseEntity.ok(ApiResponse.success("用户不存在", null))`
  - [分支] `OperationUserService.findById:65` `user != null` → `user.setRoles(roles)`
  - [分支] `OperationUserService.getUserRoles:184` `!roleIds.isEmpty()` → `roles = new HashSet<>(operationRoleMapper.selectBatchIds(roleIds))`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 45 行）：`return ResponseEntity.ok(ApiResponse.success("用户不存在", null));`
  - Controller 返回（第 51 行）：`return ResponseEntity.ok(ApiResponse.success(dto));`
  - 组装/转换：`OperationUserController.getUserDetail` 存在集合/流式/属性拷贝聚合；`OperationUserService.getRoleIdsByUserId` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：OperationUserController.getUserDetail：`BeanUtils.copyProperties(user, dto)`
- **Controller 实现摘录**：

```java
        OperationUser user = operationUserService.findById(id);
        if (user == null) {
            return ResponseEntity.ok(ApiResponse.success("用户不存在", null));
        }

        OperationUserDTO dto = new OperationUserDTO();
        BeanUtils.copyProperties(user, dto);

        return ResponseEntity.ok(ApiResponse.success(dto));
```

`OperationUserService.findById`（`src/main/java/com/petshop/service/platform/OperationUserService.java:63`；方法体共 6 行）：

```java
        OperationUser user = operationUserMapper.selectById(id);
        if (user != null) {
            Set<OperationRole> roles = getUserRoles(id);
            user.setRoles(roles);
        }
        return user;
```

`OperationUserService.getUserRoles`（`src/main/java/com/petshop/service/platform/OperationUserService.java:181`；方法体共 6 行）：

```java
        Set<OperationRole> roles = new HashSet<>();
        List<Integer> roleIds = getRoleIdsByUserId(userId);
        if (!roleIds.isEmpty()) {
            roles = new HashSet<>(operationRoleMapper.selectBatchIds(roleIds));
        }
        return roles;
```

`OperationUserService.getRoleIdsByUserId`（`src/main/java/com/petshop/service/platform/OperationUserService.java:190`；方法体共 4 行）：

```java
        LambdaQueryWrapper<OperationUserRole> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperationUserRole::getUserId, userId);
        List<OperationUserRole> userRoles = operationUserRoleMapper.selectList(wrapper);
        return userRoles.stream().map(OperationUserRole::getRoleId).collect(Collectors.toList());
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 62. `GET /api/admin/operation/users/me` — 获取当前登录用户信息：获取当前登录的运营人员信息

- **接口标识**：`GET /api/admin/operation/users/me`（Controller：`OperationUserController.getCurrentUser`，`src/main/java/com/petshop/controller/api/admin/OperationUserController.java:59`；方法头行 `60`）
- **模块/用途**：`platform`；获取当前登录用户信息：获取当前登录的运营人员信息
- **返回类型**：`ResponseEntity<ApiResponse<OperationUserDTO>>`

**主要调用链**

- `OperationUserController.getCurrentUser`（`src/main/java/com/petshop/controller/api/admin/OperationUserController.java:60`）
  - `OperationUserController.getCurrentAdminId`（`src/main/java/com/petshop/controller/api/admin/OperationUserController.java:74`）
  - `OperationUserService.findById`（`src/main/java/com/petshop/service/platform/OperationUserService.java:63`）
    - `OperationUserMapper.selectById` **[READ]** 表 `operation_user`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/OperationUserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `OperationUserService.getUserRoles`（`src/main/java/com/petshop/service/platform/OperationUserService.java:181`）
      - `OperationUserService.getRoleIdsByUserId`（`src/main/java/com/petshop/service/platform/OperationUserService.java:190`）
        - `OperationUserRoleMapper.selectList` **[READ]** 表 `operation_user_role`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/OperationUserRoleMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `OperationRoleMapper.selectBatchIds` **[READ]** 表 `operation_role`；条件：`主键 id IN (批量入参)`（来源 `src/main/java/com/petshop/mapper/OperationRoleMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`operation_user`、`operation_user_role`、`operation_role`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OperationUserController.getCurrentUser` → `OperationUserController.getCurrentAdminId` [遗留核心业务]（OperationUserController:61）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`OperationUserMapper.selectById` 查 `operation_user`：主键 id = 入参；`OperationUserRoleMapper.selectList` 查 `operation_user_role`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(OperationUserRole::getUserId, userId)；`OperationRoleMapper.selectBatchIds` 查 `operation_role`：主键 id IN (批量入参)。
  - 拒绝/异常业务规则：当 `user == null` 时 → `return ResponseEntity.ok(ApiResponse.success("用户不存在", null))`（OperationUserController.getCurrentUser:64）。
  - 处理分支规则：当 `user != null` 时 → `user.setRoles(roles)`（OperationUserService.findById:65）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `OperationUserController.getCurrentUser:64` `user == null` → `return ResponseEntity.ok(ApiResponse.success("用户不存在", null))`
  - [分支] `OperationUserService.findById:65` `user != null` → `user.setRoles(roles)`
  - [分支] `OperationUserService.getUserRoles:184` `!roleIds.isEmpty()` → `roles = new HashSet<>(operationRoleMapper.selectBatchIds(roleIds))`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 65 行）：`return ResponseEntity.ok(ApiResponse.success("用户不存在", null));`
  - Controller 返回（第 71 行）：`return ResponseEntity.ok(ApiResponse.success(dto));`
  - 组装/转换：`OperationUserController.getCurrentUser` 存在集合/流式/属性拷贝聚合；`OperationUserService.getRoleIdsByUserId` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：OperationUserController.getCurrentUser：`BeanUtils.copyProperties(user, dto)`
- **Controller 实现摘录**：

```java
        Integer currentAdminId = getCurrentAdminId();
        OperationUser user = operationUserService.findById(currentAdminId);

        if (user == null) {
            return ResponseEntity.ok(ApiResponse.success("用户不存在", null));
        }

        OperationUserDTO dto = new OperationUserDTO();
        BeanUtils.copyProperties(user, dto);

        return ResponseEntity.ok(ApiResponse.success(dto));
```

`OperationUserService.findById`（`src/main/java/com/petshop/service/platform/OperationUserService.java:63`；方法体共 6 行）：

```java
        OperationUser user = operationUserMapper.selectById(id);
        if (user != null) {
            Set<OperationRole> roles = getUserRoles(id);
            user.setRoles(roles);
        }
        return user;
```

`OperationUserService.getUserRoles`（`src/main/java/com/petshop/service/platform/OperationUserService.java:181`；方法体共 6 行）：

```java
        Set<OperationRole> roles = new HashSet<>();
        List<Integer> roleIds = getRoleIdsByUserId(userId);
        if (!roleIds.isEmpty()) {
            roles = new HashSet<>(operationRoleMapper.selectBatchIds(roleIds));
        }
        return roles;
```

`OperationUserService.getRoleIdsByUserId`（`src/main/java/com/petshop/service/platform/OperationUserService.java:190`；方法体共 4 行）：

```java
        LambdaQueryWrapper<OperationUserRole> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperationUserRole::getUserId, userId);
        List<OperationUserRole> userRoles = operationUserRoleMapper.selectList(wrapper);
        return userRoles.stream().map(OperationUserRole::getRoleId).collect(Collectors.toList());
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 63. `GET /api/admin/platform/info` — 获取平台信息：获取平台基本信息配置

- **接口标识**：`GET /api/admin/platform/info`（Controller：`PlatformInfoController.getPlatformInfo`，`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:44`；方法头行 `46`）
- **模块/用途**：`platform`；获取平台信息：获取平台基本信息配置
- **返回类型**：`ResponseEntity<ApiResponse<PlatformInfoDTO>>`

**主要调用链**

- `PlatformInfoController.getPlatformInfo`（`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:46`）
  - `PlatformInfoService.getPlatformInfo`（`src/main/java/com/petshop/service/platform/PlatformInfoService.java:17`）
    - `SystemConfigMapper.selectById` **[READ]** 表 `system_config`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/SystemConfigMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `SystemConfigMapper.insert` **[INSERT]** 表 `system_config`（来源 `src/main/java/com/petshop/mapper/SystemConfigMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `system_config`（`SystemConfigMapper.insert`，字段：id）
- **关联数据表**：`system_config`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@RequirePermission(roles = {"admin"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`SystemConfigMapper.selectById` 查 `system_config`：主键 id = 入参。
  - 处理分支规则：当 `config == null` 时 → `config.setId(1); systemConfigMapper.insert(config)`（PlatformInfoService.getPlatformInfo:20）。
- **关键分支条件**：
  - [分支] `PlatformInfoService.getPlatformInfo:20` `config == null` → `config.setId(1); systemConfigMapper.insert(config)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `PlatformInfoService.getPlatformInfo:23` → `SystemConfigMapper.insert` **INSERT** `system_config`；字段：id（PlatformInfoService.getPlatformInfo 内变量 `config` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`SystemConfigMapper.selectById`→`system_config`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`system_config` UNIQUE(config_key)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；存在写前查重，但查重与插入非原子，仍可能并发重复插入；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 48 行）：`return ResponseEntity.ok(ApiResponse.success(platformInfo));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        PlatformInfoDTO platformInfo = platformInfoService.getPlatformInfo();
        return ResponseEntity.ok(ApiResponse.success(platformInfo));
```

`PlatformInfoService.getPlatformInfo`（`src/main/java/com/petshop/service/platform/PlatformInfoService.java:17`；方法体共 20 行）：

```java
        SystemConfig config = systemConfigMapper.selectById(1);

        if (config == null) {
            config = new SystemConfig();
            config.setId(1);
            systemConfigMapper.insert(config);
        }

        return PlatformInfoDTO.builder()
                .id(config.getId())
                .siteName(config.getSiteName())
                .logo(config.getLogo())
                .contactEmail(config.getContactEmail())
                .contactPhone(config.getContactPhone())
                .icpNumber(config.getIcpNumber())
                .siteDescription(config.getSiteDescription())
    // …（已截断，共 20 行，其余见源码）
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 64. `PUT /api/admin/platform/info` — 更新平台信息：更新平台基本信息配置

- **接口标识**：`PUT /api/admin/platform/info`（Controller：`PlatformInfoController.updatePlatformInfo`，`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:52`；方法头行 `54`）
- **模块/用途**：`platform`；更新平台信息：更新平台基本信息配置
- **返回类型**：`ResponseEntity<ApiResponse<PlatformInfoDTO>>`

**主要调用链**

- `PlatformInfoController.updatePlatformInfo`（`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:54`）
  - `PlatformInfoService.updatePlatformInfo`（`src/main/java/com/petshop/service/platform/PlatformInfoService.java:41`）
    - `SystemConfigMapper.selectById` **[READ]** 表 `system_config`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/SystemConfigMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `SystemConfigMapper.insert` **[INSERT]** 表 `system_config`（来源 `src/main/java/com/petshop/mapper/SystemConfigMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `SystemConfigMapper.updateById` **[UPDATE]** 表 `system_config`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/SystemConfigMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `system_config`（`SystemConfigMapper.insert`，字段：id、siteName、logo、contactEmail、contactPhone、icpNumber、siteDescription、siteKeywords、footerText）；`UPDATE` `system_config`（`SystemConfigMapper.updateById`，字段：id、siteName、logo、contactEmail、contactPhone、icpNumber、siteDescription、siteKeywords、footerText）
- **关联数据表**：`system_config`
- **事务边界**：
  - `PlatformInfoService.updatePlatformInfo`（`src/main/java/com/petshop/service/platform/PlatformInfoService.java:41`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@RequirePermission(roles = {"admin"})；request: @Validated。
  - 写入/修改规则：新增 `system_config`：写入字段 [id、siteName、logo、contactEmail、contactPhone、icpNumber、siteDescription、siteKeywords、footerText]（PlatformInfoService.updatePlatformInfo 内变量 `config` 的 setter）；使用 `SystemConfigMapper.insert`；修改 `system_config`：可写字段/赋值 [id、siteName、logo、contactEmail、contactPhone、icpNumber、siteDescription、siteKeywords、footerText]（PlatformInfoService.updatePlatformInfo 内变量 `config` 的 setter）；`SystemConfigMapper.updateById`，条件 `主键 id = 入参`。
  - 处理分支规则：当 `config == null` 时 → `config.setId(1); systemConfigMapper.insert(config)`（PlatformInfoService.updatePlatformInfo:44）；当 `request.getSiteName() != null` 时 → `config.setSiteName(request.getSiteName())`（PlatformInfoService.updatePlatformInfo:50）；当 `request.getLogo() != null` 时 → `config.setLogo(request.getLogo())`（PlatformInfoService.updatePlatformInfo:53）；当 `request.getContactEmail() != null` 时 → `config.setContactEmail(request.getContactEmail())`（PlatformInfoService.updatePlatformInfo:56）；当 `request.getContactPhone() != null` 时 → `config.setContactPhone(request.getContactPhone())`（PlatformInfoService.updatePlatformInfo:59）；当 `request.getIcpNumber() != null` 时 → `config.setIcpNumber(request.getIcpNumber())`（PlatformInfoService.updatePlatformInfo:62）；当 `request.getSiteDescription() != null` 时 → `config.setSiteDescription(request.getSiteDescription())`（PlatformInfoService.updatePlatformInfo:65）；当 `request.getSiteKeywords() != null` 时 → `config.setSiteKeywords(request.getSiteKeywords())`（PlatformInfoService.updatePlatformInfo:68）；当 `request.getFooterText() != null` 时 → `config.setFooterText(request.getFooterText())`（PlatformInfoService.updatePlatformInfo:71）。
- **关键分支条件**：
  - [分支] `PlatformInfoService.updatePlatformInfo:44` `config == null` → `config.setId(1); systemConfigMapper.insert(config)`
  - [分支] `PlatformInfoService.updatePlatformInfo:50` `request.getSiteName() != null` → `config.setSiteName(request.getSiteName())`
  - [分支] `PlatformInfoService.updatePlatformInfo:53` `request.getLogo() != null` → `config.setLogo(request.getLogo())`
  - [分支] `PlatformInfoService.updatePlatformInfo:56` `request.getContactEmail() != null` → `config.setContactEmail(request.getContactEmail())`
  - [分支] `PlatformInfoService.updatePlatformInfo:59` `request.getContactPhone() != null` → `config.setContactPhone(request.getContactPhone())`
  - [分支] `PlatformInfoService.updatePlatformInfo:62` `request.getIcpNumber() != null` → `config.setIcpNumber(request.getIcpNumber())`
  - [分支] `PlatformInfoService.updatePlatformInfo:65` `request.getSiteDescription() != null` → `config.setSiteDescription(request.getSiteDescription())`
  - [分支] `PlatformInfoService.updatePlatformInfo:68` `request.getSiteKeywords() != null` → `config.setSiteKeywords(request.getSiteKeywords())`
  - [分支] `PlatformInfoService.updatePlatformInfo:71` `request.getFooterText() != null` → `config.setFooterText(request.getFooterText())`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `PlatformInfoService.updatePlatformInfo:47` → `SystemConfigMapper.insert` **INSERT** `system_config`；字段：id、siteName、logo、contactEmail、contactPhone、icpNumber、siteDescription、siteKeywords、footerText（PlatformInfoService.updatePlatformInfo 内变量 `config` 的 setter）
  - `PlatformInfoService.updatePlatformInfo:75` → `SystemConfigMapper.updateById` **UPDATE** `system_config`；字段：id、siteName、logo、contactEmail、contactPhone、icpNumber、siteDescription、siteKeywords、footerText（PlatformInfoService.updatePlatformInfo 内变量 `config` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`SystemConfigMapper.selectById`→`system_config`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`system_config` UNIQUE(config_key)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`system_config` 先读后写（`SystemConfigMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 57 行）：`return ResponseEntity.ok(ApiResponse.success("平台信息更新成功", platformInfo));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        PlatformInfoDTO platformInfo = platformInfoService.updatePlatformInfo(request);
        return ResponseEntity.ok(ApiResponse.success("平台信息更新成功", platformInfo));
```

`PlatformInfoService.updatePlatformInfo`（`src/main/java/com/petshop/service/platform/PlatformInfoService.java:41`；方法体共 47 行）：

```java
        SystemConfig config = systemConfigMapper.selectById(1);

        if (config == null) {
            config = new SystemConfig();
            config.setId(1);
            systemConfigMapper.insert(config);
        }

        if (request.getSiteName() != null) {
            config.setSiteName(request.getSiteName());
        }
        if (request.getLogo() != null) {
            config.setLogo(request.getLogo());
        }
        if (request.getContactEmail() != null) {
            config.setContactEmail(request.getContactEmail());
    // …（已截断，共 47 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 65. `POST /api/admin/platform/logo/upload` — 上传平台 LOGO：上传平台 LOGO 图片

- **接口标识**：`POST /api/admin/platform/logo/upload`（Controller：`PlatformInfoController.uploadLogo`，`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:61`；方法头行 `63`）
- **模块/用途**：`platform`；上传平台 LOGO：上传平台 LOGO 图片
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, String>>>`

**主要调用链**

- `PlatformInfoController.uploadLogo`（`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:63`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@RequirePermission(roles = {"admin"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `file.isEmpty()` 时 → `return ResponseEntity.badRequest().body(ApiResponse.error(400, "请选择要上传的文件"))`（PlatformInfoController.uploadLogo:66）。
- **关键分支条件**：
  - [拒绝/异常] `PlatformInfoController.uploadLogo:66` `file.isEmpty()` → `return ResponseEntity.badRequest().body(ApiResponse.error(400, "请选择要上传的文件"))`
- **异常触发条件**：
  - `PlatformInfoController.uploadLogo:67` 错误返回：`return ResponseEntity.badRequest().body(ApiResponse.error(400, "请选择要上传的文件"));`
  - `PlatformInfoController.uploadLogo:82` 错误返回：`return ResponseEntity.internalServerError().body(ApiResponse.error(500, "文件上传失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 67 行）：`return ResponseEntity.badRequest().body(ApiResponse.error(400, "请选择要上传的文件"));`
  - Controller 返回（第 80 行）：`return ResponseEntity.ok(ApiResponse.success("LOGO 上传成功", result));`
  - Controller 返回（第 82 行）：`return ResponseEntity.internalServerError().body(ApiResponse.error(500, "文件上传失败：" + e.getMessage()));`
  - 组装/转换：`PlatformInfoController.uploadLogo` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body(ApiResponse.error(400, "请选择要上传的文件"));
            }

            String originalFilename = file.getOriginalFilename();
            String fileExtension = originalFilename != null && originalFilename.contains(".")
                    ? originalFilename.substring(originalFilename.lastIndexOf("."))
                    : "";

            String logoUrl = "/uploads/platform/logo_" + System.currentTimeMillis() + fileExtension;

            Map<String, String> result = new HashMap<>();
            result.put("logoUrl", logoUrl);

            return ResponseEntity.ok(ApiResponse.success("LOGO 上传成功", result));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error(500, "文件上传失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 66. `PUT /api/admin/platform/status` — 更新平台状态：更新平台运营状态（正常/维护/关闭）

- **接口标识**：`PUT /api/admin/platform/status`（Controller：`PlatformInfoController.updatePlatformStatus`，`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:87`；方法头行 `89`）
- **模块/用途**：`platform`；更新平台状态：更新平台运营状态（正常/维护/关闭）
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `PlatformInfoController.updatePlatformStatus`（`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:89`）
  - `PlatformInfoService.updatePlatformStatus`（`src/main/java/com/petshop/service/platform/PlatformInfoService.java:92`）
    - `SystemConfigMapper.selectById` **[READ]** 表 `system_config`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/SystemConfigMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `SystemConfigMapper.insert` **[INSERT]** 表 `system_config`（来源 `src/main/java/com/petshop/mapper/SystemConfigMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `system_config`（`SystemConfigMapper.insert`，字段：id）
- **关联数据表**：`system_config`
- **事务边界**：
  - `PlatformInfoService.updatePlatformStatus`（`src/main/java/com/petshop/service/platform/PlatformInfoService.java:92`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@RequirePermission(roles = {"admin"})；request: @Validated。
  - 写入/修改规则：新增 `system_config`：写入字段 [id]（PlatformInfoService.updatePlatformStatus 内变量 `config` 的 setter）；使用 `SystemConfigMapper.insert`。
  - 处理分支规则：当 `config == null` 时 → `config.setId(1); systemConfigMapper.insert(config)`（PlatformInfoService.updatePlatformStatus:94）。
- **关键分支条件**：
  - [分支] `PlatformInfoService.updatePlatformStatus:94` `config == null` → `config.setId(1); systemConfigMapper.insert(config)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `PlatformInfoService.updatePlatformStatus:97` → `SystemConfigMapper.insert` **INSERT** `system_config`；字段：id（PlatformInfoService.updatePlatformStatus 内变量 `config` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`SystemConfigMapper.selectById`→`system_config`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`system_config` UNIQUE(config_key)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；存在写前查重，但查重与插入非原子，仍可能并发重复插入；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 92 行）：`return ResponseEntity.ok(ApiResponse.success("平台状态更新成功", true));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        platformInfoService.updatePlatformStatus(request.getPlatformStatus());
        return ResponseEntity.ok(ApiResponse.success("平台状态更新成功", true));
```

`PlatformInfoService.updatePlatformStatus`（`src/main/java/com/petshop/service/platform/PlatformInfoService.java:92`；方法体共 6 行）：

```java
        SystemConfig config = systemConfigMapper.selectById(1);
        if (config == null) {
            config = new SystemConfig();
            config.setId(1);
            systemConfigMapper.insert(config);
        }
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 67. `GET /api/admin/platform/announcements` — 获取公告列表：获取平台公告列表，可按状态筛选

- **接口标识**：`GET /api/admin/platform/announcements`（Controller：`PlatformInfoController.getAnnouncements`，`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:96`；方法头行 `98`）
- **模块/用途**：`platform`；获取公告列表：获取平台公告列表，可按状态筛选
- **返回类型**：`ResponseEntity<ApiResponse<List<Map<String, Object>>>>`

**主要调用链**

- `PlatformInfoController.getAnnouncements`（`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:98`）
  - `PlatformAnnouncementService.findAll`（`src/main/java/com/petshop/service/platform/PlatformAnnouncementService.java:25`）
    - `AnnouncementMapper.selectList` **[READ]** 表 `announcement`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/AnnouncementMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PlatformAnnouncementService.toDTO`（`src/main/java/com/petshop/service/platform/PlatformAnnouncementService.java:177`）
  - `PlatformAnnouncementService.findAll`（`src/main/java/com/petshop/service/platform/PlatformAnnouncementService.java:38`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`announcement`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@RequirePermission(roles = {"admin"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`AnnouncementMapper.selectList` 查 `announcement`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(Announcement::getStatus, status)；wrapper..orderByDesc(Announcement::getCreatedAt)。
- **关键分支条件**：
  - [分支] `PlatformAnnouncementService.findAll:27` `status != null && !status.isEmpty()` → `wrapper.eq(Announcement::getStatus, status)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 108 行）：`return map;`
  - Controller 返回（第 111 行）：`return ResponseEntity.ok(ApiResponse.success(announcements));`
  - 组装/转换：`PlatformInfoController.getAnnouncements` 存在集合/流式/属性拷贝聚合；`PlatformAnnouncementService.findAll` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<Map<String, Object>> announcements = platformAnnouncementService.findAll(status).stream()
                .map(dto -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("id", dto.getId());
                    map.put("title", dto.getTitle());
                    map.put("content", dto.getContent());
                    map.put("status", dto.getStatus());
                    map.put("publishTime", dto.getPublishTime());
                    return map;
                })
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(announcements));
```

`PlatformAnnouncementService.findAll`（`src/main/java/com/petshop/service/platform/PlatformAnnouncementService.java:25`；方法体共 10 行）：

```java
        LambdaQueryWrapper<Announcement> wrapper = new LambdaQueryWrapper<>();
        if (status != null && !status.isEmpty()) {
            wrapper.eq(Announcement::getStatus, status);
        }
        wrapper.orderByDesc(Announcement::getCreatedAt);

        List<Announcement> announcements = announcementMapper.selectList(wrapper);
        return announcements.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
```

`PlatformAnnouncementService.toDTO`（`src/main/java/com/petshop/service/platform/PlatformAnnouncementService.java:177`；方法体共 8 行）：

```java
        return AnnouncementDTO.builder()
                .id(announcement.getId())
                .title(announcement.getTitle())
                .content(announcement.getContent())
                .status(announcement.getStatus())
                .isPinned(announcement.getIsPinned())
                .publishTime(announcement.getCreatedAt())
                .build();
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 68. `POST /api/admin/platform/announcements` — 创建公告：创建新的平台公告

- **接口标识**：`POST /api/admin/platform/announcements`（Controller：`PlatformInfoController.createAnnouncement`，`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:115`；方法头行 `117`）
- **模块/用途**：`platform`；创建公告：创建新的平台公告
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PlatformInfoController.createAnnouncement`（`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:117`）
  - `PlatformInfoController.convertToMap`（`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:185`）
  - `PlatformAnnouncementService.create`（`src/main/java/com/petshop/service/platform/PlatformAnnouncementService.java:55`）
    - `AnnouncementMapper.insert` **[INSERT]** 表 `announcement`（来源 `src/main/java/com/petshop/mapper/AnnouncementMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PlatformAnnouncementService.toDTO`（`src/main/java/com/petshop/service/platform/PlatformAnnouncementService.java:177`）

- **可能产生的副作用**：`INSERT` `announcement`（`AnnouncementMapper.insert`，字段：title、content、status）
- **关联数据表**：`announcement`
- **事务边界**：
  - `PlatformAnnouncementService.create`（`src/main/java/com/petshop/service/platform/PlatformAnnouncementService.java:55`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformInfoController.createAnnouncement` → `PlatformInfoController.convertToMap` [遗留核心业务]（PlatformInfoController:119）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@RequirePermission(roles = {"admin"})；request: @Validated。
  - 写入/修改规则：新增 `announcement`：写入字段 [title、content、status]（PlatformAnnouncementService.create 内变量 `announcement` 的 setter）；使用 `AnnouncementMapper.insert`。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PlatformInfoController.convertToMap:187` `obj instanceof Announcement` → `Announcement announcement = (Announcement) obj; map.put("id", announcement.getId())`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `PlatformAnnouncementService.create:61` → `AnnouncementMapper.insert` **INSERT** `announcement`；字段：title、content、status（PlatformAnnouncementService.create 内变量 `announcement` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；未发现唯一索引/锁保护，重复数据风险较高
- **返回数据组装逻辑**：
  - Controller 返回（第 120 行）：`return ResponseEntity.ok(ApiResponse.success("公告创建成功", announcement));`
  - 组装/转换：`PlatformInfoController.convertToMap` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> announcement = convertToMap(platformAnnouncementService.create(request));
        return ResponseEntity.ok(ApiResponse.success("公告创建成功", announcement));
```

`PlatformAnnouncementService.create`（`src/main/java/com/petshop/service/platform/PlatformAnnouncementService.java:55`；方法体共 7 行）：

```java
        Announcement announcement = new Announcement();
        announcement.setTitle(request.getTitle());
        announcement.setContent(request.getContent());
        announcement.setStatus(request.getStatus() != null ? request.getStatus() : "draft");

        announcementMapper.insert(announcement);
        return toDTO(announcement);
```

`PlatformAnnouncementService.toDTO`（`src/main/java/com/petshop/service/platform/PlatformAnnouncementService.java:177`；方法体共 8 行）：

```java
        return AnnouncementDTO.builder()
                .id(announcement.getId())
                .title(announcement.getTitle())
                .content(announcement.getContent())
                .status(announcement.getStatus())
                .isPinned(announcement.getIsPinned())
                .publishTime(announcement.getCreatedAt())
                .build();
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 69. `PUT /api/admin/platform/announcements/{id}` — 更新公告：更新指定公告的内容

- **接口标识**：`PUT /api/admin/platform/announcements/{id}`（Controller：`PlatformInfoController.updateAnnouncement`，`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:124`；方法头行 `126`）
- **模块/用途**：`platform`；更新公告：更新指定公告的内容
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PlatformInfoController.updateAnnouncement`（`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:126`）
  - `PlatformInfoController.convertToMap`（`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:185`）
  - `PlatformAnnouncementService.update`（`src/main/java/com/petshop/service/platform/PlatformAnnouncementService.java:66`）
    - `AnnouncementMapper.selectById` **[READ]** 表 `announcement`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AnnouncementMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AnnouncementMapper.updateById` **[UPDATE]** 表 `announcement`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AnnouncementMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PlatformAnnouncementService.toDTO`（`src/main/java/com/petshop/service/platform/PlatformAnnouncementService.java:177`）

- **可能产生的副作用**：`UPDATE` `announcement`（`AnnouncementMapper.updateById`，字段：title、content）
- **关联数据表**：`announcement`
- **事务边界**：
  - `PlatformAnnouncementService.update`（`src/main/java/com/petshop/service/platform/PlatformAnnouncementService.java:66`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformInfoController.updateAnnouncement` → `PlatformInfoController.convertToMap` [遗留核心业务]（PlatformInfoController:129）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@RequirePermission(roles = {"admin"})；request: @Validated。
  - 写入/修改规则：修改 `announcement`：可写字段/赋值 [title、content]（PlatformAnnouncementService.update 内变量 `announcement` 的 setter）；`AnnouncementMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `announcement == null` 时 → `throw new IllegalArgumentException("公告不存在，ID: " + id)`（PlatformAnnouncementService.update:68）。
  - 处理分支规则：当 `request.getTitle() != null` 时 → `announcement.setTitle(request.getTitle())`（PlatformAnnouncementService.update:72）；当 `request.getContent() != null` 时 → `announcement.setContent(request.getContent())`（PlatformAnnouncementService.update:75）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PlatformInfoController.convertToMap:187` `obj instanceof Announcement` → `Announcement announcement = (Announcement) obj; map.put("id", announcement.getId())`
  - [拒绝/异常] `PlatformAnnouncementService.update:68` `announcement == null` → `throw new IllegalArgumentException("公告不存在，ID: " + id)`
  - [分支] `PlatformAnnouncementService.update:72` `request.getTitle() != null` → `announcement.setTitle(request.getTitle())`
  - [分支] `PlatformAnnouncementService.update:75` `request.getContent() != null` → `announcement.setContent(request.getContent())`
- **异常触发条件**：
  - `PlatformAnnouncementService.update:69` 抛出 `IllegalArgumentException`：`throw new IllegalArgumentException("公告不存在，ID: " + id)`
- **数据修改及副作用明细**：
  - `PlatformAnnouncementService.update:79` → `AnnouncementMapper.updateById` **UPDATE** `announcement`；字段：title、content（PlatformAnnouncementService.update 内变量 `announcement` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`AnnouncementMapper.selectById`→`announcement`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`announcement` 先读后写（`AnnouncementMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 130 行）：`return ResponseEntity.ok(ApiResponse.success("公告更新成功", announcement));`
  - 组装/转换：`PlatformInfoController.convertToMap` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> announcement = convertToMap(platformAnnouncementService.update(id, request));
        return ResponseEntity.ok(ApiResponse.success("公告更新成功", announcement));
```

`PlatformAnnouncementService.update`（`src/main/java/com/petshop/service/platform/PlatformAnnouncementService.java:66`；方法体共 14 行）：

```java
        Announcement announcement = announcementMapper.selectById(id);
        if (announcement == null) {
            throw new IllegalArgumentException("公告不存在，ID: " + id);
        }

        if (request.getTitle() != null) {
            announcement.setTitle(request.getTitle());
        }
        if (request.getContent() != null) {
            announcement.setContent(request.getContent());
        }

        announcementMapper.updateById(announcement);
        return toDTO(announcement);
```

`PlatformAnnouncementService.toDTO`（`src/main/java/com/petshop/service/platform/PlatformAnnouncementService.java:177`；方法体共 8 行）：

```java
        return AnnouncementDTO.builder()
                .id(announcement.getId())
                .title(announcement.getTitle())
                .content(announcement.getContent())
                .status(announcement.getStatus())
                .isPinned(announcement.getIsPinned())
                .publishTime(announcement.getCreatedAt())
                .build();
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 70. `DELETE /api/admin/platform/announcements/{id}` — 删除公告：删除指定的平台公告

- **接口标识**：`DELETE /api/admin/platform/announcements/{id}`（Controller：`PlatformInfoController.deleteAnnouncement`，`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:134`；方法头行 `136`）
- **模块/用途**：`platform`；删除公告：删除指定的平台公告
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `PlatformInfoController.deleteAnnouncement`（`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:136`）
  - `PlatformAnnouncementService.delete`（`src/main/java/com/petshop/service/platform/PlatformAnnouncementService.java:84`）
    - `AnnouncementMapper.selectById` **[READ]** 表 `announcement`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AnnouncementMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AnnouncementMapper.deleteById` **[DELETE]** 表 `announcement`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/mapper/AnnouncementMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`DELETE` `announcement`（`AnnouncementMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`announcement`
- **事务边界**：
  - `PlatformAnnouncementService.delete`（`src/main/java/com/petshop/service/platform/PlatformAnnouncementService.java:84`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@RequirePermission(roles = {"admin"})；未标注 Bean Validation 校验注解。
  - 写入/修改规则：删除 `announcement`：物理删除（未发现 @TableLogic）；`AnnouncementMapper.deleteById`。
  - 拒绝/异常业务规则：当 `announcement == null` 时 → `throw new IllegalArgumentException("公告不存在，ID: " + id)`（PlatformAnnouncementService.delete:86）。
- **关键分支条件**：
  - [拒绝/异常] `PlatformAnnouncementService.delete:86` `announcement == null` → `throw new IllegalArgumentException("公告不存在，ID: " + id)`
- **异常触发条件**：
  - `PlatformAnnouncementService.delete:87` 抛出 `IllegalArgumentException`：`throw new IllegalArgumentException("公告不存在，ID: " + id)`
- **数据修改及副作用明细**：
  - `PlatformAnnouncementService.delete:89` → `AnnouncementMapper.deleteById` **DELETE** `announcement`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`AnnouncementMapper.selectById`→`announcement`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`announcement` 先读后写（`AnnouncementMapper.deleteById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 138 行）：`return ResponseEntity.ok(ApiResponse.success("公告删除成功", true));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        platformAnnouncementService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("公告删除成功", true));
```

`PlatformAnnouncementService.delete`（`src/main/java/com/petshop/service/platform/PlatformAnnouncementService.java:84`；方法体共 5 行）：

```java
        Announcement announcement = announcementMapper.selectById(id);
        if (announcement == null) {
            throw new IllegalArgumentException("公告不存在，ID: " + id);
        }
        announcementMapper.deleteById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 71. `PUT /api/admin/platform/announcements/{id}/pin` — 置顶公告：将指定公告设为置顶

- **接口标识**：`PUT /api/admin/platform/announcements/{id}/pin`（Controller：`PlatformInfoController.pinAnnouncement`，`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:142`；方法头行 `144`）
- **模块/用途**：`platform`；置顶公告：将指定公告设为置顶
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PlatformInfoController.pinAnnouncement`（`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:144`）
  - `PlatformAnnouncementService.pin`（`src/main/java/com/petshop/service/platform/PlatformAnnouncementService.java:93`）
    - `AnnouncementMapper.selectById` **[READ]** 表 `announcement`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AnnouncementMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AnnouncementMapper.updateById` **[UPDATE]** 表 `announcement`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AnnouncementMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PlatformInfoController.convertToMap`（`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:185`）

- **可能产生的副作用**：`UPDATE` `announcement`（`AnnouncementMapper.updateById`，字段：isPinned）
- **关联数据表**：`announcement`
- **事务边界**：
  - `PlatformAnnouncementService.pin`（`src/main/java/com/petshop/service/platform/PlatformAnnouncementService.java:93`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformInfoController.pinAnnouncement` → `PlatformInfoController.convertToMap` [遗留核心业务]（PlatformInfoController:146）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@RequirePermission(roles = {"admin"})；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `announcement`：可写字段/赋值 [isPinned]（PlatformAnnouncementService.pin 内变量 `announcement` 的 setter）；`AnnouncementMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `announcement == null` 时 → `throw new IllegalArgumentException("公告不存在，ID: " + id)`（PlatformAnnouncementService.pin:95）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PlatformAnnouncementService.pin:95` `announcement == null` → `throw new IllegalArgumentException("公告不存在，ID: " + id)`
  - [分支] `PlatformInfoController.convertToMap:187` `obj instanceof Announcement` → `Announcement announcement = (Announcement) obj; map.put("id", announcement.getId())`
- **异常触发条件**：
  - `PlatformAnnouncementService.pin:96` 抛出 `IllegalArgumentException`：`throw new IllegalArgumentException("公告不存在，ID: " + id)`
- **数据修改及副作用明细**：
  - `PlatformAnnouncementService.pin:100` → `AnnouncementMapper.updateById` **UPDATE** `announcement`；字段：isPinned（PlatformAnnouncementService.pin 内变量 `announcement` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`AnnouncementMapper.selectById`→`announcement`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`announcement` 先读后写（`AnnouncementMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 147 行）：`return ResponseEntity.ok(ApiResponse.success("公告已置顶", result));`
  - 组装/转换：`PlatformInfoController.convertToMap` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Announcement announcement = platformAnnouncementService.pin(id);
        Map<String, Object> result = convertToMap(announcement);
        return ResponseEntity.ok(ApiResponse.success("公告已置顶", result));
```

`PlatformAnnouncementService.pin`（`src/main/java/com/petshop/service/platform/PlatformAnnouncementService.java:93`；方法体共 8 行）：

```java
        Announcement announcement = announcementMapper.selectById(id);
        if (announcement == null) {
            throw new IllegalArgumentException("公告不存在，ID: " + id);
        }

        announcement.setIsPinned(true);
        announcementMapper.updateById(announcement);
        return announcement;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 72. `PUT /api/admin/platform/announcements/{id}/publish` — 发布公告：发布草稿状态的公告

- **接口标识**：`PUT /api/admin/platform/announcements/{id}/publish`（Controller：`PlatformInfoController.publishAnnouncement`，`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:151`；方法头行 `153`）
- **模块/用途**：`platform`；发布公告：发布草稿状态的公告
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PlatformInfoController.publishAnnouncement`（`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:153`）
  - `PlatformAnnouncementService.publish`（`src/main/java/com/petshop/service/platform/PlatformAnnouncementService.java:105`）
    - `AnnouncementMapper.selectById` **[READ]** 表 `announcement`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AnnouncementMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AnnouncementMapper.updateById` **[UPDATE]** 表 `announcement`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AnnouncementMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PlatformInfoController.convertToMap`（`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:185`）

- **可能产生的副作用**：`UPDATE` `announcement`（`AnnouncementMapper.updateById`，字段：status）
- **关联数据表**：`announcement`
- **事务边界**：
  - `PlatformAnnouncementService.publish`（`src/main/java/com/petshop/service/platform/PlatformAnnouncementService.java:105`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformInfoController.publishAnnouncement` → `PlatformInfoController.convertToMap` [遗留核心业务]（PlatformInfoController:155）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@RequirePermission(roles = {"admin"})；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `announcement`：可写字段/赋值 [status]（PlatformAnnouncementService.publish 内变量 `announcement` 的 setter）；`AnnouncementMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `announcement == null` 时 → `throw new IllegalArgumentException("公告不存在，ID: " + id)`（PlatformAnnouncementService.publish:107）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PlatformAnnouncementService.publish:107` `announcement == null` → `throw new IllegalArgumentException("公告不存在，ID: " + id)`
  - [分支] `PlatformInfoController.convertToMap:187` `obj instanceof Announcement` → `Announcement announcement = (Announcement) obj; map.put("id", announcement.getId())`
- **异常触发条件**：
  - `PlatformAnnouncementService.publish:108` 抛出 `IllegalArgumentException`：`throw new IllegalArgumentException("公告不存在，ID: " + id)`
- **数据修改及副作用明细**：
  - `PlatformAnnouncementService.publish:112` → `AnnouncementMapper.updateById` **UPDATE** `announcement`；字段：status（PlatformAnnouncementService.publish 内变量 `announcement` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`AnnouncementMapper.selectById`→`announcement`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`announcement` 先读后写（`AnnouncementMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 156 行）：`return ResponseEntity.ok(ApiResponse.success("公告已发布", result));`
  - 组装/转换：`PlatformInfoController.convertToMap` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Announcement announcement = platformAnnouncementService.publish(id);
        Map<String, Object> result = convertToMap(announcement);
        return ResponseEntity.ok(ApiResponse.success("公告已发布", result));
```

`PlatformAnnouncementService.publish`（`src/main/java/com/petshop/service/platform/PlatformAnnouncementService.java:105`；方法体共 8 行）：

```java
        Announcement announcement = announcementMapper.selectById(id);
        if (announcement == null) {
            throw new IllegalArgumentException("公告不存在，ID: " + id);
        }

        announcement.setStatus("published");
        announcementMapper.updateById(announcement);
        return announcement;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 73. `GET /api/admin/platform/rules` — 获取规则列表：获取平台所有规则政策

- **接口标识**：`GET /api/admin/platform/rules`（Controller：`PlatformInfoController.getRules`，`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:160`；方法头行 `162`）
- **模块/用途**：`platform`；获取规则列表：获取平台所有规则政策
- **返回类型**：`ResponseEntity<ApiResponse<List<PlatformRule>>>`

**主要调用链**

- `PlatformInfoController.getRules`（`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:162`）
  - `PlatformRuleService.findAll`（`src/main/java/com/petshop/service/platform/PlatformRuleService.java:19`）
    - `PlatformRuleMapper.selectList` **[READ]** 表 `platform_rule`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<PlatformRule>() .orderByDesc(PlatformRule::getCreatedAt)`（来源 `src/main/java/com/petshop/mapper/PlatformRuleMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`platform_rule`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@RequirePermission(roles = {"admin"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`PlatformRuleMapper.selectList` 查 `platform_rule`：Wrapper/条件对象：new LambdaQueryWrapper<PlatformRule>() .orderByDesc(PlatformRule::getCreatedAt)。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 164 行）：`return ResponseEntity.ok(ApiResponse.success(rules));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<PlatformRule> rules = platformRuleService.findAll();
        return ResponseEntity.ok(ApiResponse.success(rules));
```

`PlatformRuleService.findAll`（`src/main/java/com/petshop/service/platform/PlatformRuleService.java:19`；方法体共 4 行）：

```java
        return platformRuleMapper.selectList(
                new LambdaQueryWrapper<PlatformRule>()
                        .orderByDesc(PlatformRule::getCreatedAt)
        );
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 74. `PUT /api/admin/platform/rules/{type}` — 更新规则：更新指定类型的规则政策内容

- **接口标识**：`PUT /api/admin/platform/rules/{type}`（Controller：`PlatformInfoController.updateRule`，`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:168`；方法头行 `170`）
- **模块/用途**：`platform`；更新规则：更新指定类型的规则政策内容
- **返回类型**：`ResponseEntity<ApiResponse<PlatformRule>>`

**主要调用链**

- `PlatformInfoController.updateRule`（`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:170`）
  - `PlatformRuleService.updateRule`（`src/main/java/com/petshop/service/platform/PlatformRuleService.java:40`）
    - `PlatformRuleService.findByType`（`src/main/java/com/petshop/service/platform/PlatformRuleService.java:26`）
      - `PlatformRuleMapper.selectOne` **[READ]** 表 `platform_rule`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<PlatformRule>() .eq(PlatformRule::getRuleType, ruleType) .orderByDesc(PlatformRule::getCreatedAt) .last("LIMIT 1")`（来源 `src/main/java/com/petshop/mapper/PlatformRuleMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PlatformRuleMapper.insert` **[INSERT]** 表 `platform_rule`（来源 `src/main/java/com/petshop/mapper/PlatformRuleMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PlatformRuleMapper.updateById` **[UPDATE]** 表 `platform_rule`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/PlatformRuleMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `platform_rule`（`PlatformRuleMapper.insert`，字段：ruleType、ruleName、status、version、title、content、description）；`UPDATE` `platform_rule`（`PlatformRuleMapper.updateById`，字段：ruleType、ruleName、status、version、title、content、description）
- **关联数据表**：`platform_rule`
- **事务边界**：
  - `PlatformRuleService.updateRule`（`src/main/java/com/petshop/service/platform/PlatformRuleService.java:40`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@RequirePermission(roles = {"admin"})；request: @Validated。
  - 写入/修改规则：新增 `platform_rule`：写入字段 [ruleType、ruleName、status、version、title、content、description]（PlatformRuleService.updateRule 内变量 `rule` 的 setter）；使用 `PlatformRuleMapper.insert`；修改 `platform_rule`：可写字段/赋值 [ruleType、ruleName、status、version、title、content、description]（PlatformRuleService.updateRule 内变量 `rule` 的 setter）；`PlatformRuleMapper.updateById`，条件 `主键 id = 入参`。
  - 处理分支规则：当 `rule == null` 时 → `rule.setRuleType(ruleType); rule.setRuleName(ruleType)`（PlatformRuleService.updateRule:43）；当 `request.getTitle() != null` 时 → `rule.setTitle(request.getTitle())`（PlatformRuleService.updateRule:52）；当 `request.getContent() != null` 时 → `rule.setContent(request.getContent())`（PlatformRuleService.updateRule:55）；当 `request.getDescription() != null` 时 → `rule.setDescription(request.getDescription())`（PlatformRuleService.updateRule:58）。
- **关键分支条件**：
  - [分支] `PlatformRuleService.updateRule:43` `rule == null` → `rule.setRuleType(ruleType); rule.setRuleName(ruleType)`
  - [分支] `PlatformRuleService.updateRule:52` `request.getTitle() != null` → `rule.setTitle(request.getTitle())`
  - [分支] `PlatformRuleService.updateRule:55` `request.getContent() != null` → `rule.setContent(request.getContent())`
  - [分支] `PlatformRuleService.updateRule:58` `request.getDescription() != null` → `rule.setDescription(request.getDescription())`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `PlatformRuleService.updateRule:49` → `PlatformRuleMapper.insert` **INSERT** `platform_rule`；字段：ruleType、ruleName、status、version、title、content、description（PlatformRuleService.updateRule 内变量 `rule` 的 setter）
  - `PlatformRuleService.updateRule:62` → `PlatformRuleMapper.updateById` **UPDATE** `platform_rule`；字段：ruleType、ruleName、status、version、title、content、description（PlatformRuleService.updateRule 内变量 `rule` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`PlatformRuleMapper.selectOne`→`platform_rule`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`platform_rule` UNIQUE(rule_type)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`platform_rule` 先读后写（`PlatformRuleMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 174 行）：`return ResponseEntity.ok(ApiResponse.success("规则更新成功", rule));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        PlatformRule rule = platformRuleService.updateRule(type, request);
        return ResponseEntity.ok(ApiResponse.success("规则更新成功", rule));
```

`PlatformRuleService.updateRule`（`src/main/java/com/petshop/service/platform/PlatformRuleService.java:40`；方法体共 23 行）：

```java
        PlatformRule rule = findByType(ruleType);

        if (rule == null) {
            rule = new PlatformRule();
            rule.setRuleType(ruleType);
            rule.setRuleName(ruleType);
            rule.setStatus("draft");
            rule.setVersion("1.0.0");
            platformRuleMapper.insert(rule);
        }

        if (request.getTitle() != null) {
            rule.setTitle(request.getTitle());
        }
        if (request.getContent() != null) {
            rule.setContent(request.getContent());
    // …（已截断，共 23 行，其余见源码）
```

`PlatformRuleService.findByType`（`src/main/java/com/petshop/service/platform/PlatformRuleService.java:26`；方法体共 6 行）：

```java
        return platformRuleMapper.selectOne(
                new LambdaQueryWrapper<PlatformRule>()
                        .eq(PlatformRule::getRuleType, ruleType)
                        .orderByDesc(PlatformRule::getCreatedAt)
                        .last("LIMIT 1")
        );
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 75. `PUT /api/admin/platform/rules/{type}/publish` — 发布规则：发布指定类型的规则政策

- **接口标识**：`PUT /api/admin/platform/rules/{type}/publish`（Controller：`PlatformInfoController.publishRule`，`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:178`；方法头行 `180`）
- **模块/用途**：`platform`；发布规则：发布指定类型的规则政策
- **返回类型**：`ResponseEntity<ApiResponse<PlatformRule>>`

**主要调用链**

- `PlatformInfoController.publishRule`（`src/main/java/com/petshop/controller/api/admin/PlatformInfoController.java:180`）
  - `PlatformRuleService.publishRule`（`src/main/java/com/petshop/service/platform/PlatformRuleService.java:67`）
    - `PlatformRuleService.findByType`（`src/main/java/com/petshop/service/platform/PlatformRuleService.java:26`）
      - `PlatformRuleMapper.selectOne` **[READ]** 表 `platform_rule`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<PlatformRule>() .eq(PlatformRule::getRuleType, ruleType) .orderByDesc(PlatformRule::getCreatedAt) .last("LIMIT 1")`（来源 `src/main/java/com/petshop/mapper/PlatformRuleMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PlatformRuleMapper.updateById` **[UPDATE]** 表 `platform_rule`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/PlatformRuleMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `platform_rule`（`PlatformRuleMapper.updateById`，字段：status、version）
- **关联数据表**：`platform_rule`
- **事务边界**：
  - `PlatformRuleService.publishRule`（`src/main/java/com/petshop/service/platform/PlatformRuleService.java:67`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@RequirePermission(roles = {"admin"})；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `platform_rule`：可写字段/赋值 [status、version]（PlatformRuleService.publishRule 内变量 `rule` 的 setter）；`PlatformRuleMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `rule == null` 时 → `throw new IllegalArgumentException("规则不存在，类型：" + ruleType)`（PlatformRuleService.publishRule:69）。
  - 处理分支规则：当 `currentVersion != null` 时 → `rule.setVersion(parts[0] + "." + minor + "." + patch)`（PlatformRuleService.publishRule:75）；当 `parts.length == 3` 时 → `rule.setVersion(parts[0] + "." + minor + "." + patch)`（PlatformRuleService.publishRule:77）；当 `else（前面条件均不满足）` 时 → `rule.setVersion("1.0.1")`（PlatformRuleService.publishRule:90）；当 `else（前面条件均不满足）` 时 → `rule.setVersion("1.0.1")`（PlatformRuleService.publishRule:93）。
- **关键分支条件**：
  - [拒绝/异常] `PlatformRuleService.publishRule:69` `rule == null` → `throw new IllegalArgumentException("规则不存在，类型：" + ruleType)`
  - [分支] `PlatformRuleService.publishRule:75` `currentVersion != null` → `rule.setVersion(parts[0] + "." + minor + "." + patch)`
  - [分支] `PlatformRuleService.publishRule:77` `parts.length == 3` → `rule.setVersion(parts[0] + "." + minor + "." + patch)`
  - [分支] `PlatformRuleService.publishRule:82` `patch >= 10` → `patch = 0; minor++`
  - [分支] `PlatformRuleService.publishRule:90` `else（前面条件均不满足）` → `rule.setVersion("1.0.1")`
  - [分支] `PlatformRuleService.publishRule:93` `else（前面条件均不满足）` → `rule.setVersion("1.0.1")`
- **异常触发条件**：
  - `PlatformRuleService.publishRule:70` 抛出 `IllegalArgumentException`：`throw new IllegalArgumentException("规则不存在，类型：" + ruleType)`
- **数据修改及副作用明细**：
  - `PlatformRuleService.publishRule:97` → `PlatformRuleMapper.updateById` **UPDATE** `platform_rule`；字段：status、version（PlatformRuleService.publishRule 内变量 `rule` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`PlatformRuleMapper.selectOne`→`platform_rule`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`platform_rule` UNIQUE(rule_type)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`platform_rule` 先读后写（`PlatformRuleMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 182 行）：`return ResponseEntity.ok(ApiResponse.success("规则已发布", rule));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        PlatformRule rule = platformRuleService.publishRule(type);
        return ResponseEntity.ok(ApiResponse.success("规则已发布", rule));
```

`PlatformRuleService.publishRule`（`src/main/java/com/petshop/service/platform/PlatformRuleService.java:67`；方法体共 31 行）：

```java
        PlatformRule rule = findByType(ruleType);
        if (rule == null) {
            throw new IllegalArgumentException("规则不存在，类型：" + ruleType);
        }

        rule.setStatus("published");
        String currentVersion = rule.getVersion();
        if (currentVersion != null) {
            String[] parts = currentVersion.split("\\.");
            if (parts.length == 3) {
                try {
                    int minor = Integer.parseInt(parts[1]);
                    int patch = Integer.parseInt(parts[2]);
                    patch++;
                    if (patch >= 10) {
                        patch = 0;
    // …（已截断，共 31 行，其余见源码）
```

`PlatformRuleService.findByType`（`src/main/java/com/petshop/service/platform/PlatformRuleService.java:26`；方法体共 6 行）：

```java
        return platformRuleMapper.selectOne(
                new LambdaQueryWrapper<PlatformRule>()
                        .eq(PlatformRule::getRuleType, ruleType)
                        .orderByDesc(PlatformRule::getCreatedAt)
                        .last("LIMIT 1")
        );
```

- **尚未确认的问题**：
  - PlatformRuleService.publishRule:87 捕获 `NumberFormatException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 76. `GET /api/admin/platform/settings` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/admin/platform/settings`（Controller：`PlatformSettingController.getSettings`，`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:66`；方法头行 `67`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<PlatformSettingResponse>>>`

**主要调用链**

- `PlatformSettingController.getSettings`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:67`）
  - `PlatformSettingController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:56`）
  - `PlatformSettingService.getAllSettings`（`src/main/java/com/petshop/service/platform/PlatformSettingService.java:23`）
    - `PlatformSettingMapper.selectList` **[READ]** 表 `platform_setting`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/mapper/PlatformSettingMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PlatformSettingService.convertToResponse`（`src/main/java/com/petshop/service/platform/PlatformSettingService.java:113`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`platform_setting`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformSettingController.getSettings` → `PlatformSettingController.getCurrentUserId` [遗留核心业务]（PlatformSettingController:68）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`PlatformSettingMapper.selectList` 查 `platform_setting`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `throw new RuntimeException("未登录或登录已过期")`（PlatformSettingController.getCurrentUserId:58）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PlatformSettingController.getCurrentUserId:58` `userId == null` → `throw new RuntimeException("未登录或登录已过期")`
- **异常触发条件**：
  - `PlatformSettingController.getCurrentUserId:59` 抛出 `RuntimeException`：`throw new RuntimeException("未登录或登录已过期")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 70 行）：`return ResponseEntity.ok(ApiResponse.success(settings));`
  - 组装/转换：`PlatformSettingService.getAllSettings` 存在集合/流式/属性拷贝聚合；`PlatformSettingService.convertToResponse` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：PlatformSettingService.convertToResponse：`BeanUtils.copyProperties(setting, response)`
- **Controller 实现摘录**：

```java
        getCurrentUserId(session);
        List<PlatformSettingResponse> settings = platformSettingService.getAllSettings();
        return ResponseEntity.ok(ApiResponse.success(settings));
```

`PlatformSettingService.getAllSettings`（`src/main/java/com/petshop/service/platform/PlatformSettingService.java:23`；方法体共 4 行）：

```java
        List<PlatformSetting> settings = platformSettingMapper.selectList(null);
        return settings.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
```

`PlatformSettingService.convertToResponse`（`src/main/java/com/petshop/service/platform/PlatformSettingService.java:113`；方法体共 3 行）：

```java
        PlatformSettingResponse response = new PlatformSettingResponse();
        BeanUtils.copyProperties(setting, response);
        return response;
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 77. `GET /api/admin/platform/settings/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/admin/platform/settings/{id}`（Controller：`PlatformSettingController.getSetting`，`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:75`；方法头行 `76`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<PlatformSettingResponse>>`

**主要调用链**

- `PlatformSettingController.getSetting`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:76`）
  - `PlatformSettingController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:56`）
  - `PlatformSettingService.getSettingById`（`src/main/java/com/petshop/service/platform/PlatformSettingService.java:30`）
    - `PlatformSettingMapper.selectById` **[READ]** 表 `platform_setting`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/PlatformSettingMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PlatformSettingService.convertToResponse`（`src/main/java/com/petshop/service/platform/PlatformSettingService.java:113`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`platform_setting`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformSettingController.getSetting` → `PlatformSettingController.getCurrentUserId` [遗留核心业务]（PlatformSettingController:79）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`PlatformSettingMapper.selectById` 查 `platform_setting`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `throw new RuntimeException("未登录或登录已过期")`（PlatformSettingController.getCurrentUserId:58）；当 `setting == null` 时 → `throw new RuntimeException("平台设置不存在，ID: " + id)`（PlatformSettingService.getSettingById:32）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PlatformSettingController.getCurrentUserId:58` `userId == null` → `throw new RuntimeException("未登录或登录已过期")`
  - [拒绝/异常] `PlatformSettingService.getSettingById:32` `setting == null` → `throw new RuntimeException("平台设置不存在，ID: " + id)`
- **异常触发条件**：
  - `PlatformSettingController.getCurrentUserId:59` 抛出 `RuntimeException`：`throw new RuntimeException("未登录或登录已过期")`
  - `PlatformSettingService.getSettingById:33` 抛出 `RuntimeException`：`throw new RuntimeException("平台设置不存在，ID: " + id)`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 81 行）：`return ResponseEntity.ok(ApiResponse.success(setting));`
  - 组装/转换：`PlatformSettingService.convertToResponse` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：PlatformSettingService.convertToResponse：`BeanUtils.copyProperties(setting, response)`
- **Controller 实现摘录**：

```java
        getCurrentUserId(session);
        PlatformSettingResponse setting = platformSettingService.getSettingById(id);
        return ResponseEntity.ok(ApiResponse.success(setting));
```

`PlatformSettingService.getSettingById`（`src/main/java/com/petshop/service/platform/PlatformSettingService.java:30`；方法体共 5 行）：

```java
        PlatformSetting setting = platformSettingMapper.selectById(id);
        if (setting == null) {
            throw new RuntimeException("平台设置不存在，ID: " + id);
        }
        return convertToResponse(setting);
```

`PlatformSettingService.convertToResponse`（`src/main/java/com/petshop/service/platform/PlatformSettingService.java:113`；方法体共 3 行）：

```java
        PlatformSettingResponse response = new PlatformSettingResponse();
        BeanUtils.copyProperties(setting, response);
        return response;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 78. `POST /api/admin/platform/settings` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/admin/platform/settings`（Controller：`PlatformSettingController.createSetting`，`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:86`；方法头行 `87`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<PlatformSettingResponse>>`

**主要调用链**

- `PlatformSettingController.createSetting`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:87`）
  - `PlatformSettingController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:56`）
  - `PlatformSettingService.createSetting`（`src/main/java/com/petshop/service/platform/PlatformSettingService.java:54`）
    - `PlatformSettingMapper.selectBySettingKey` **[READ]** 表 `platform_setting`；条件：`WHERE setting_key = #{settingKey}`（来源 `src/main/java/com/petshop/mapper/PlatformSettingMapper.java:15`）；SQL 来源：src/main/java/com/petshop/mapper/PlatformSettingMapper.java:15 (@Select)
    - `PlatformSettingMapper.insert` **[INSERT]** 表 `platform_setting`（来源 `src/main/java/com/petshop/mapper/PlatformSettingMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PlatformSettingService.convertToResponse`（`src/main/java/com/petshop/service/platform/PlatformSettingService.java:113`）

- **可能产生的副作用**：`INSERT` `platform_setting`（`PlatformSettingMapper.insert`，字段：createdBy、createdAt、updatedAt）
- **关联数据表**：`platform_setting`
- **事务边界**：
  - `PlatformSettingService.createSetting`（`src/main/java/com/petshop/service/platform/PlatformSettingService.java:54`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformSettingController.createSetting` → `PlatformSettingController.getCurrentUserId` [遗留核心业务]（PlatformSettingController:90）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：新增 `platform_setting`：写入字段 [createdBy、createdAt、updatedAt]（PlatformSettingService.createSetting 内变量 `setting` 的 setter）；使用 `PlatformSettingMapper.insert`。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `throw new RuntimeException("未登录或登录已过期")`（PlatformSettingController.getCurrentUserId:58）；当 `existing != null` 时 → `throw new RuntimeException("设置键已存在：" + request.getSettingKey())`（PlatformSettingService.createSetting:56）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PlatformSettingController.getCurrentUserId:58` `userId == null` → `throw new RuntimeException("未登录或登录已过期")`
  - [拒绝/异常] `PlatformSettingService.createSetting:56` `existing != null` → `throw new RuntimeException("设置键已存在：" + request.getSettingKey())`
- **异常触发条件**：
  - `PlatformSettingController.getCurrentUserId:59` 抛出 `RuntimeException`：`throw new RuntimeException("未登录或登录已过期")`
  - `PlatformSettingService.createSetting:57` 抛出 `RuntimeException`：`throw new RuntimeException("设置键已存在：" + request.getSettingKey())`
- **数据修改及副作用明细**：
  - `PlatformSettingService.createSetting:66` → `PlatformSettingMapper.insert` **INSERT** `platform_setting`；字段：createdBy、createdAt、updatedAt（PlatformSettingService.createSetting 内变量 `setting` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`PlatformSettingMapper.selectBySettingKey`→`platform_setting`；查重/重复分支：PlatformSettingService.createSetting:56 `existing != null` → “设置键已存在：”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：PlatformSettingService.createSetting:56 `existing != null` → “设置键已存在：”（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；存在写前查重，但查重与插入非原子，仍可能并发重复插入；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 92 行）：`return ResponseEntity.ok(ApiResponse.success("创建成功", setting));`
  - 组装/转换：`PlatformSettingService.createSetting` 存在集合/流式/属性拷贝聚合；`PlatformSettingService.convertToResponse` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：PlatformSettingService.createSetting：`BeanUtils.copyProperties(request, setting)`；PlatformSettingService.convertToResponse：`BeanUtils.copyProperties(setting, response)`
- **Controller 实现摘录**：

```java
        Integer userId = getCurrentUserId(session);
        PlatformSettingResponse setting = platformSettingService.createSetting(request, userId);
        return ResponseEntity.ok(ApiResponse.success("创建成功", setting));
```

`PlatformSettingService.createSetting`（`src/main/java/com/petshop/service/platform/PlatformSettingService.java:54`；方法体共 13 行）：

```java
        PlatformSetting existing = platformSettingMapper.selectBySettingKey(request.getSettingKey());
        if (existing != null) {
            throw new RuntimeException("设置键已存在：" + request.getSettingKey());
        }

        PlatformSetting setting = new PlatformSetting();
        BeanUtils.copyProperties(request, setting);
        setting.setCreatedBy(createdBy);
        setting.setCreatedAt(LocalDateTime.now());
        setting.setUpdatedAt(LocalDateTime.now());

        platformSettingMapper.insert(setting);
        return convertToResponse(setting);
```

`PlatformSettingService.convertToResponse`（`src/main/java/com/petshop/service/platform/PlatformSettingService.java:113`；方法体共 3 行）：

```java
        PlatformSettingResponse response = new PlatformSettingResponse();
        BeanUtils.copyProperties(setting, response);
        return response;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 79. `PUT /api/admin/platform/settings` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/admin/platform/settings`（Controller：`PlatformSettingController.updateSetting`，`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:97`；方法头行 `98`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<PlatformSettingResponse>>`

**主要调用链**

- `PlatformSettingController.updateSetting`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:98`）
  - `PlatformSettingController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:56`）
  - `PlatformSettingService.updateSetting`（`src/main/java/com/petshop/service/platform/PlatformSettingService.java:71`）
    - `PlatformSettingMapper.selectById` **[READ]** 表 `platform_setting`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/PlatformSettingMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PlatformSettingMapper.selectBySettingKey` **[READ]** 表 `platform_setting`；条件：`WHERE setting_key = #{settingKey}`（来源 `src/main/java/com/petshop/mapper/PlatformSettingMapper.java:15`）；SQL 来源：src/main/java/com/petshop/mapper/PlatformSettingMapper.java:15 (@Select)
    - `PlatformSettingMapper.updateById` **[UPDATE]** 表 `platform_setting`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/PlatformSettingMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PlatformSettingService.convertToResponse`（`src/main/java/com/petshop/service/platform/PlatformSettingService.java:113`）
  - `PlatformSettingController.extractIdFromKey`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:266`）

- **可能产生的副作用**：`UPDATE` `platform_setting`（`PlatformSettingMapper.updateById`，字段：updatedAt）
- **关联数据表**：`platform_setting`
- **事务边界**：
  - `PlatformSettingService.updateSetting`（`src/main/java/com/petshop/service/platform/PlatformSettingService.java:71`）：@Transactional
  - 事务回滚场景：调用链存在 3 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformSettingController.updateSetting` → `PlatformSettingController.getCurrentUserId` [遗留核心业务]（PlatformSettingController:101）；`PlatformSettingController.updateSetting` → `PlatformSettingController.extractIdFromKey` [遗留核心业务]（PlatformSettingController:106）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `platform_setting`：可写字段/赋值 [updatedAt]（PlatformSettingService.updateSetting 内变量 `existing` 的 setter）；`PlatformSettingMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `request.getSettingKey() == null` 时 → `return ResponseEntity.badRequest().body(ApiResponse.error(400, "设置键不能为空"))`（PlatformSettingController.updateSetting:102）；当 `userId == null` 时 → `throw new RuntimeException("未登录或登录已过期")`（PlatformSettingController.getCurrentUserId:58）；当 `existing == null` 时 → `throw new RuntimeException("平台设置不存在，ID: " + id)`（PlatformSettingService.updateSetting:73）；当 `!existing.getSettingKey().equals(request.getSettingKey())` 时 → `throw new RuntimeException("设置键已存在：" + request.getSettingKey())`（PlatformSettingService.updateSetting:77）；当 `duplicate != null` 时 → `throw new RuntimeException("设置键已存在：" + request.getSettingKey())`（PlatformSettingService.updateSetting:79）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PlatformSettingController.updateSetting:102` `request.getSettingKey() == null` → `return ResponseEntity.badRequest().body(ApiResponse.error(400, "设置键不能为空"))`
  - [拒绝/异常] `PlatformSettingController.getCurrentUserId:58` `userId == null` → `throw new RuntimeException("未登录或登录已过期")`
  - [拒绝/异常] `PlatformSettingService.updateSetting:73` `existing == null` → `throw new RuntimeException("平台设置不存在，ID: " + id)`
  - [拒绝/异常] `PlatformSettingService.updateSetting:77` `!existing.getSettingKey().equals(request.getSettingKey())` → `throw new RuntimeException("设置键已存在：" + request.getSettingKey())`
  - [拒绝/异常] `PlatformSettingService.updateSetting:79` `duplicate != null` → `throw new RuntimeException("设置键已存在：" + request.getSettingKey())`
- **异常触发条件**：
  - `PlatformSettingController.getCurrentUserId:59` 抛出 `RuntimeException`：`throw new RuntimeException("未登录或登录已过期")`
  - `PlatformSettingService.updateSetting:74` 抛出 `RuntimeException`：`throw new RuntimeException("平台设置不存在，ID: " + id)`
  - `PlatformSettingService.updateSetting:80` 抛出 `RuntimeException`：`throw new RuntimeException("设置键已存在：" + request.getSettingKey())`
  - `PlatformSettingController.updateSetting:103` 错误返回：`return ResponseEntity.badRequest().body(ApiResponse.error(400, "设置键不能为空"));`
- **数据修改及副作用明细**：
  - `PlatformSettingService.updateSetting:87` → `PlatformSettingMapper.updateById` **UPDATE** `platform_setting`；字段：updatedAt（PlatformSettingService.updateSetting 内变量 `existing` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`PlatformSettingMapper.selectById`→`platform_setting`、`PlatformSettingMapper.selectBySettingKey`→`platform_setting`；查重/重复分支：PlatformSettingService.updateSetting:73 `existing == null` → “平台设置不存在，ID: ”；PlatformSettingService.updateSetting:77 `!existing.getSettingKey().equals(request.getSettingKey())` → “设置键已存在：”；PlatformSettingService.updateSetting:79 `duplicate != null` → “设置键已存在：”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：PlatformSettingService.updateSetting:73 `existing == null` → “平台设置不存在，ID: ”；PlatformSettingService.updateSetting:77 `!existing.getSettingKey().equals(request.getSettingKey())` → “设置键已存在：”；PlatformSettingService.updateSetting:79 `duplicate != null` → “设置键已存在：”（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`platform_setting` 先读后写（`PlatformSettingMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 103 行）：`return ResponseEntity.badRequest().body(ApiResponse.error(400, "设置键不能为空"));`
  - Controller 返回（第 107 行）：`return ResponseEntity.ok(ApiResponse.success("更新成功", setting));`
  - 组装/转换：`PlatformSettingService.updateSetting` 存在集合/流式/属性拷贝聚合；`PlatformSettingService.convertToResponse` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：PlatformSettingService.updateSetting：`BeanUtils.copyProperties(request, existing, "id", "createdBy", "createdAt")`；PlatformSettingService.convertToResponse：`BeanUtils.copyProperties(setting, response)`
- **Controller 实现摘录**：

```java
        Integer userId = getCurrentUserId(session);
        if (request.getSettingKey() == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error(400, "设置键不能为空"));
        }
        PlatformSettingResponse setting = platformSettingService.updateSetting(
                extractIdFromKey(request.getSettingKey()), request, userId);
        return ResponseEntity.ok(ApiResponse.success("更新成功", setting));
```

`PlatformSettingService.updateSetting`（`src/main/java/com/petshop/service/platform/PlatformSettingService.java:71`；方法体共 17 行）：

```java
        PlatformSetting existing = platformSettingMapper.selectById(id);
        if (existing == null) {
            throw new RuntimeException("平台设置不存在，ID: " + id);
        }

        if (!existing.getSettingKey().equals(request.getSettingKey())) {
            PlatformSetting duplicate = platformSettingMapper.selectBySettingKey(request.getSettingKey());
            if (duplicate != null) {
                throw new RuntimeException("设置键已存在：" + request.getSettingKey());
            }
        }

        BeanUtils.copyProperties(request, existing, "id", "createdBy", "createdAt");
        existing.setUpdatedAt(LocalDateTime.now());

        platformSettingMapper.updateById(existing);
    // …（已截断，共 17 行，其余见源码）
```

`PlatformSettingService.convertToResponse`（`src/main/java/com/petshop/service/platform/PlatformSettingService.java:113`；方法体共 3 行）：

```java
        PlatformSettingResponse response = new PlatformSettingResponse();
        BeanUtils.copyProperties(setting, response);
        return response;
```

- **尚未确认的问题**：
  - PlatformSettingController.extractIdFromKey:269 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 80. `DELETE /api/admin/platform/settings/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`DELETE /api/admin/platform/settings/{id}`（Controller：`PlatformSettingController.deleteSetting`，`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:112`；方法头行 `113`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `PlatformSettingController.deleteSetting`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:113`）
  - `PlatformSettingController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:56`）
  - `PlatformSettingService.deleteSetting`（`src/main/java/com/petshop/service/platform/PlatformSettingService.java:92`）
    - `PlatformSettingMapper.selectById` **[READ]** 表 `platform_setting`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/PlatformSettingMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PlatformSettingMapper.deleteById` **[DELETE]** 表 `platform_setting`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/mapper/PlatformSettingMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`DELETE` `platform_setting`（`PlatformSettingMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`platform_setting`
- **事务边界**：
  - `PlatformSettingService.deleteSetting`（`src/main/java/com/petshop/service/platform/PlatformSettingService.java:92`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformSettingController.deleteSetting` → `PlatformSettingController.getCurrentUserId` [遗留核心业务]（PlatformSettingController:116）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：删除 `platform_setting`：物理删除（未发现 @TableLogic）；`PlatformSettingMapper.deleteById`。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `throw new RuntimeException("未登录或登录已过期")`（PlatformSettingController.getCurrentUserId:58）；当 `setting == null` 时 → `throw new RuntimeException("平台设置不存在，ID: " + id)`（PlatformSettingService.deleteSetting:94）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PlatformSettingController.getCurrentUserId:58` `userId == null` → `throw new RuntimeException("未登录或登录已过期")`
  - [拒绝/异常] `PlatformSettingService.deleteSetting:94` `setting == null` → `throw new RuntimeException("平台设置不存在，ID: " + id)`
- **异常触发条件**：
  - `PlatformSettingController.getCurrentUserId:59` 抛出 `RuntimeException`：`throw new RuntimeException("未登录或登录已过期")`
  - `PlatformSettingService.deleteSetting:95` 抛出 `RuntimeException`：`throw new RuntimeException("平台设置不存在，ID: " + id)`
- **数据修改及副作用明细**：
  - `PlatformSettingService.deleteSetting:97` → `PlatformSettingMapper.deleteById` **DELETE** `platform_setting`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`PlatformSettingMapper.selectById`→`platform_setting`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`platform_setting` 先读后写（`PlatformSettingMapper.deleteById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 118 行）：`return ResponseEntity.ok(ApiResponse.success("删除成功", null));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        getCurrentUserId(session);
        platformSettingService.deleteSetting(id);
        return ResponseEntity.ok(ApiResponse.success("删除成功", null));
```

`PlatformSettingService.deleteSetting`（`src/main/java/com/petshop/service/platform/PlatformSettingService.java:92`；方法体共 5 行）：

```java
        PlatformSetting setting = platformSettingMapper.selectById(id);
        if (setting == null) {
            throw new RuntimeException("平台设置不存在，ID: " + id);
        }
        platformSettingMapper.deleteById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 81. `GET /api/admin/platform/pricing-rules` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/admin/platform/pricing-rules`（Controller：`PlatformSettingController.getPricingRules`，`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:123`；方法头行 `124`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<PricingRuleResponse>>>`

**主要调用链**

- `PlatformSettingController.getPricingRules`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:124`）
  - `PlatformSettingController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:56`）
  - `PricingRuleService.getAllRules`（`src/main/java/com/petshop/service/platform/PricingRuleService.java:25`）
    - `PricingRuleMapper.selectList` **[READ]** 表 `pricing_rule`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/mapper/PricingRuleMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PricingRuleService.convertToResponse`（`src/main/java/com/petshop/service/platform/PricingRuleService.java:150`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`pricing_rule`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformSettingController.getPricingRules` → `PlatformSettingController.getCurrentUserId` [遗留核心业务]（PlatformSettingController:125）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`PricingRuleMapper.selectList` 查 `pricing_rule`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `throw new RuntimeException("未登录或登录已过期")`（PlatformSettingController.getCurrentUserId:58）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PlatformSettingController.getCurrentUserId:58` `userId == null` → `throw new RuntimeException("未登录或登录已过期")`
- **异常触发条件**：
  - `PlatformSettingController.getCurrentUserId:59` 抛出 `RuntimeException`：`throw new RuntimeException("未登录或登录已过期")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 127 行）：`return ResponseEntity.ok(ApiResponse.success(rules));`
  - 组装/转换：`PricingRuleService.getAllRules` 存在集合/流式/属性拷贝聚合；`PricingRuleService.convertToResponse` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：PricingRuleService.convertToResponse：`BeanUtils.copyProperties(rule, response)`
- **Controller 实现摘录**：

```java
        getCurrentUserId(session);
        List<PricingRuleResponse> rules = pricingRuleService.getAllRules();
        return ResponseEntity.ok(ApiResponse.success(rules));
```

`PricingRuleService.getAllRules`（`src/main/java/com/petshop/service/platform/PricingRuleService.java:25`；方法体共 4 行）：

```java
        List<PricingRule> rules = pricingRuleMapper.selectList(null);
        return rules.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
```

`PricingRuleService.convertToResponse`（`src/main/java/com/petshop/service/platform/PricingRuleService.java:150`；方法体共 3 行）：

```java
        PricingRuleResponse response = new PricingRuleResponse();
        BeanUtils.copyProperties(rule, response);
        return response;
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 82. `POST /api/admin/platform/pricing-rules` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/admin/platform/pricing-rules`（Controller：`PlatformSettingController.createPricingRule`，`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:132`；方法头行 `133`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<PricingRuleResponse>>`

**主要调用链**

- `PlatformSettingController.createPricingRule`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:133`）
  - `PlatformSettingController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:56`）
  - `PricingRuleService.createRule`（`src/main/java/com/petshop/service/platform/PricingRuleService.java:74`）
    - `PricingRuleMapper.insert` **[INSERT]** 表 `pricing_rule`（来源 `src/main/java/com/petshop/mapper/PricingRuleMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PricingRuleService.convertToResponse`（`src/main/java/com/petshop/service/platform/PricingRuleService.java:150`）

- **可能产生的副作用**：`INSERT` `pricing_rule`（`PricingRuleMapper.insert`，字段：createdBy、createdAt、updatedAt）
- **关联数据表**：`pricing_rule`
- **事务边界**：
  - `PricingRuleService.createRule`（`src/main/java/com/petshop/service/platform/PricingRuleService.java:74`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformSettingController.createPricingRule` → `PlatformSettingController.getCurrentUserId` [遗留核心业务]（PlatformSettingController:136）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：新增 `pricing_rule`：写入字段 [createdBy、createdAt、updatedAt]（PricingRuleService.createRule 内变量 `rule` 的 setter）；使用 `PricingRuleMapper.insert`。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `throw new RuntimeException("未登录或登录已过期")`（PlatformSettingController.getCurrentUserId:58）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PlatformSettingController.getCurrentUserId:58` `userId == null` → `throw new RuntimeException("未登录或登录已过期")`
- **异常触发条件**：
  - `PlatformSettingController.getCurrentUserId:59` 抛出 `RuntimeException`：`throw new RuntimeException("未登录或登录已过期")`
- **数据修改及副作用明细**：
  - `PricingRuleService.createRule:81` → `PricingRuleMapper.insert` **INSERT** `pricing_rule`；字段：createdBy、createdAt、updatedAt（PricingRuleService.createRule 内变量 `rule` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；未发现唯一索引/锁保护，重复数据风险较高
- **返回数据组装逻辑**：
  - Controller 返回（第 138 行）：`return ResponseEntity.ok(ApiResponse.success("创建成功", rule));`
  - 组装/转换：`PricingRuleService.createRule` 存在集合/流式/属性拷贝聚合；`PricingRuleService.convertToResponse` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：PricingRuleService.createRule：`BeanUtils.copyProperties(request, rule)`；PricingRuleService.convertToResponse：`BeanUtils.copyProperties(rule, response)`
- **Controller 实现摘录**：

```java
        Integer userId = getCurrentUserId(session);
        PricingRuleResponse rule = pricingRuleService.createRule(request, userId);
        return ResponseEntity.ok(ApiResponse.success("创建成功", rule));
```

`PricingRuleService.createRule`（`src/main/java/com/petshop/service/platform/PricingRuleService.java:74`；方法体共 8 行）：

```java
        PricingRule rule = new PricingRule();
        BeanUtils.copyProperties(request, rule);
        rule.setCreatedBy(createdBy);
        rule.setCreatedAt(LocalDateTime.now());
        rule.setUpdatedAt(LocalDateTime.now());

        pricingRuleMapper.insert(rule);
        return convertToResponse(rule);
```

`PricingRuleService.convertToResponse`（`src/main/java/com/petshop/service/platform/PricingRuleService.java:150`；方法体共 3 行）：

```java
        PricingRuleResponse response = new PricingRuleResponse();
        BeanUtils.copyProperties(rule, response);
        return response;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 83. `PUT /api/admin/platform/pricing-rules/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/admin/platform/pricing-rules/{id}`（Controller：`PlatformSettingController.updatePricingRule`，`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:143`；方法头行 `144`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<PricingRuleResponse>>`

**主要调用链**

- `PlatformSettingController.updatePricingRule`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:144`）
  - `PlatformSettingController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:56`）
  - `PricingRuleService.updateRule`（`src/main/java/com/petshop/service/platform/PricingRuleService.java:86`）
    - `PricingRuleMapper.selectById` **[READ]** 表 `pricing_rule`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/PricingRuleMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PricingRuleMapper.updateById` **[UPDATE]** 表 `pricing_rule`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/PricingRuleMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PricingRuleService.convertToResponse`（`src/main/java/com/petshop/service/platform/PricingRuleService.java:150`）

- **可能产生的副作用**：`UPDATE` `pricing_rule`（`PricingRuleMapper.updateById`，字段：updatedAt）
- **关联数据表**：`pricing_rule`
- **事务边界**：
  - `PricingRuleService.updateRule`（`src/main/java/com/petshop/service/platform/PricingRuleService.java:86`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformSettingController.updatePricingRule` → `PlatformSettingController.getCurrentUserId` [遗留核心业务]（PlatformSettingController:148）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `pricing_rule`：可写字段/赋值 [updatedAt]（PricingRuleService.updateRule 内变量 `existing` 的 setter）；`PricingRuleMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `throw new RuntimeException("未登录或登录已过期")`（PlatformSettingController.getCurrentUserId:58）；当 `existing == null` 时 → `throw new RuntimeException("定价规则不存在，ID: " + id)`（PricingRuleService.updateRule:88）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PlatformSettingController.getCurrentUserId:58` `userId == null` → `throw new RuntimeException("未登录或登录已过期")`
  - [拒绝/异常] `PricingRuleService.updateRule:88` `existing == null` → `throw new RuntimeException("定价规则不存在，ID: " + id)`
- **异常触发条件**：
  - `PlatformSettingController.getCurrentUserId:59` 抛出 `RuntimeException`：`throw new RuntimeException("未登录或登录已过期")`
  - `PricingRuleService.updateRule:89` 抛出 `RuntimeException`：`throw new RuntimeException("定价规则不存在，ID: " + id)`
- **数据修改及副作用明细**：
  - `PricingRuleService.updateRule:95` → `PricingRuleMapper.updateById` **UPDATE** `pricing_rule`；字段：updatedAt（PricingRuleService.updateRule 内变量 `existing` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`PricingRuleMapper.selectById`→`pricing_rule`；查重/重复分支：PricingRuleService.updateRule:88 `existing == null` → “定价规则不存在，ID: ”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：PricingRuleService.updateRule:88 `existing == null` → “定价规则不存在，ID: ”（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`pricing_rule` 先读后写（`PricingRuleMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 150 行）：`return ResponseEntity.ok(ApiResponse.success("更新成功", rule));`
  - 组装/转换：`PricingRuleService.updateRule` 存在集合/流式/属性拷贝聚合；`PricingRuleService.convertToResponse` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：PricingRuleService.updateRule：`BeanUtils.copyProperties(request, existing, "id", "createdBy", "createdAt")`；PricingRuleService.convertToResponse：`BeanUtils.copyProperties(rule, response)`
- **Controller 实现摘录**：

```java
        Integer userId = getCurrentUserId(session);
        PricingRuleResponse rule = pricingRuleService.updateRule(id, request, userId);
        return ResponseEntity.ok(ApiResponse.success("更新成功", rule));
```

`PricingRuleService.updateRule`（`src/main/java/com/petshop/service/platform/PricingRuleService.java:86`；方法体共 10 行）：

```java
        PricingRule existing = pricingRuleMapper.selectById(id);
        if (existing == null) {
            throw new RuntimeException("定价规则不存在，ID: " + id);
        }

        BeanUtils.copyProperties(request, existing, "id", "createdBy", "createdAt");
        existing.setUpdatedAt(LocalDateTime.now());

        pricingRuleMapper.updateById(existing);
        return convertToResponse(existing);
```

`PricingRuleService.convertToResponse`（`src/main/java/com/petshop/service/platform/PricingRuleService.java:150`；方法体共 3 行）：

```java
        PricingRuleResponse response = new PricingRuleResponse();
        BeanUtils.copyProperties(rule, response);
        return response;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 84. `DELETE /api/admin/platform/pricing-rules/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`DELETE /api/admin/platform/pricing-rules/{id}`（Controller：`PlatformSettingController.deletePricingRule`，`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:155`；方法头行 `156`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `PlatformSettingController.deletePricingRule`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:156`）
  - `PlatformSettingController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:56`）
  - `PricingRuleService.deleteRule`（`src/main/java/com/petshop/service/platform/PricingRuleService.java:100`）
    - `PricingRuleMapper.selectById` **[READ]** 表 `pricing_rule`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/PricingRuleMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PricingRuleMapper.deleteById` **[DELETE]** 表 `pricing_rule`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/mapper/PricingRuleMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`DELETE` `pricing_rule`（`PricingRuleMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`pricing_rule`
- **事务边界**：
  - `PricingRuleService.deleteRule`（`src/main/java/com/petshop/service/platform/PricingRuleService.java:100`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformSettingController.deletePricingRule` → `PlatformSettingController.getCurrentUserId` [遗留核心业务]（PlatformSettingController:159）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：删除 `pricing_rule`：物理删除（未发现 @TableLogic）；`PricingRuleMapper.deleteById`。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `throw new RuntimeException("未登录或登录已过期")`（PlatformSettingController.getCurrentUserId:58）；当 `rule == null` 时 → `throw new RuntimeException("定价规则不存在，ID: " + id)`（PricingRuleService.deleteRule:102）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PlatformSettingController.getCurrentUserId:58` `userId == null` → `throw new RuntimeException("未登录或登录已过期")`
  - [拒绝/异常] `PricingRuleService.deleteRule:102` `rule == null` → `throw new RuntimeException("定价规则不存在，ID: " + id)`
- **异常触发条件**：
  - `PlatformSettingController.getCurrentUserId:59` 抛出 `RuntimeException`：`throw new RuntimeException("未登录或登录已过期")`
  - `PricingRuleService.deleteRule:103` 抛出 `RuntimeException`：`throw new RuntimeException("定价规则不存在，ID: " + id)`
- **数据修改及副作用明细**：
  - `PricingRuleService.deleteRule:105` → `PricingRuleMapper.deleteById` **DELETE** `pricing_rule`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`PricingRuleMapper.selectById`→`pricing_rule`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`pricing_rule` 先读后写（`PricingRuleMapper.deleteById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 161 行）：`return ResponseEntity.ok(ApiResponse.success("删除成功", null));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        getCurrentUserId(session);
        pricingRuleService.deleteRule(id);
        return ResponseEntity.ok(ApiResponse.success("删除成功", null));
```

`PricingRuleService.deleteRule`（`src/main/java/com/petshop/service/platform/PricingRuleService.java:100`；方法体共 5 行）：

```java
        PricingRule rule = pricingRuleMapper.selectById(id);
        if (rule == null) {
            throw new RuntimeException("定价规则不存在，ID: " + id);
        }
        pricingRuleMapper.deleteById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 85. `PUT /api/admin/platform/pricing-rules/batch/status` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/admin/platform/pricing-rules/batch/status`（Controller：`PlatformSettingController.batchUpdatePricingRuleStatus`，`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:166`；方法头行 `167`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `PlatformSettingController.batchUpdatePricingRuleStatus`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:167`）
  - `PlatformSettingController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:56`）
  - `PricingRuleService.batchUpdateStatus`（`src/main/java/com/petshop/service/platform/PricingRuleService.java:109`）
    - `PricingRuleMapper.selectById` **[READ]** 表 `pricing_rule`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/PricingRuleMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PricingRuleMapper.updateById` **[UPDATE]** 表 `pricing_rule`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/PricingRuleMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `pricing_rule`（`PricingRuleMapper.updateById`，字段：status、updatedAt）
- **关联数据表**：`pricing_rule`
- **事务边界**：
  - `PricingRuleService.batchUpdateStatus`（`src/main/java/com/petshop/service/platform/PricingRuleService.java:109`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformSettingController.batchUpdatePricingRuleStatus` → `PlatformSettingController.getCurrentUserId` [遗留核心业务]（PlatformSettingController:170）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `pricing_rule`：可写字段/赋值 [status、updatedAt]（PricingRuleService.batchUpdateStatus 内变量 `rule` 的 setter）；`PricingRuleMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `throw new RuntimeException("未登录或登录已过期")`（PlatformSettingController.getCurrentUserId:58）。
  - 处理分支规则：当 `rule != null` 时 → `rule.setStatus(status); rule.setUpdatedAt(LocalDateTime.now())`（PricingRuleService.batchUpdateStatus:113）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PlatformSettingController.getCurrentUserId:58` `userId == null` → `throw new RuntimeException("未登录或登录已过期")`
  - [分支] `PricingRuleService.batchUpdateStatus:113` `rule != null` → `rule.setStatus(status); rule.setUpdatedAt(LocalDateTime.now())`
- **异常触发条件**：
  - `PlatformSettingController.getCurrentUserId:59` 抛出 `RuntimeException`：`throw new RuntimeException("未登录或登录已过期")`
- **数据修改及副作用明细**：
  - `PricingRuleService.batchUpdateStatus:116` → `PricingRuleMapper.updateById` **UPDATE** `pricing_rule`；字段：status、updatedAt（PricingRuleService.batchUpdateStatus 内变量 `rule` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`PricingRuleMapper.selectById`→`pricing_rule`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`pricing_rule` 先读后写（`PricingRuleMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 172 行）：`return ResponseEntity.ok(ApiResponse.success("更新成功", count));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        getCurrentUserId(session);
        int count = pricingRuleService.batchUpdateStatus(request.getIds(), request.getStatus());
        return ResponseEntity.ok(ApiResponse.success("更新成功", count));
```

`PricingRuleService.batchUpdateStatus`（`src/main/java/com/petshop/service/platform/PricingRuleService.java:109`；方法体共 11 行）：

```java
        int count = 0;
        for (Integer id : ids) {
            PricingRule rule = pricingRuleMapper.selectById(id);
            if (rule != null) {
                rule.setStatus(status);
                rule.setUpdatedAt(LocalDateTime.now());
                pricingRuleMapper.updateById(rule);
                count++;
            }
        }
        return count;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 86. `GET /api/admin/platform/promotion-rules` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/admin/platform/promotion-rules`（Controller：`PlatformSettingController.getPromotionRules`，`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:177`；方法头行 `178`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<PromotionRuleResponse>>>`

**主要调用链**

- `PlatformSettingController.getPromotionRules`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:178`）
  - `PlatformSettingController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:56`）
  - `PromotionRuleService.getAllRules`（`src/main/java/com/petshop/service/platform/PromotionRuleService.java:23`）
    - `PromotionRuleMapper.selectList` **[READ]** 表 `promotion_rule`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/mapper/PromotionRuleMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PromotionRuleService.convertToResponse`（`src/main/java/com/petshop/service/platform/PromotionRuleService.java:115`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`promotion_rule`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformSettingController.getPromotionRules` → `PlatformSettingController.getCurrentUserId` [遗留核心业务]（PlatformSettingController:179）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`PromotionRuleMapper.selectList` 查 `promotion_rule`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `throw new RuntimeException("未登录或登录已过期")`（PlatformSettingController.getCurrentUserId:58）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PlatformSettingController.getCurrentUserId:58` `userId == null` → `throw new RuntimeException("未登录或登录已过期")`
- **异常触发条件**：
  - `PlatformSettingController.getCurrentUserId:59` 抛出 `RuntimeException`：`throw new RuntimeException("未登录或登录已过期")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 181 行）：`return ResponseEntity.ok(ApiResponse.success(rules));`
  - 组装/转换：`PromotionRuleService.getAllRules` 存在集合/流式/属性拷贝聚合；`PromotionRuleService.convertToResponse` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：PromotionRuleService.convertToResponse：`BeanUtils.copyProperties(rule, response)`
- **Controller 实现摘录**：

```java
        getCurrentUserId(session);
        List<PromotionRuleResponse> rules = promotionRuleService.getAllRules();
        return ResponseEntity.ok(ApiResponse.success(rules));
```

`PromotionRuleService.getAllRules`（`src/main/java/com/petshop/service/platform/PromotionRuleService.java:23`；方法体共 4 行）：

```java
        List<PromotionRule> rules = promotionRuleMapper.selectList(null);
        return rules.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
```

`PromotionRuleService.convertToResponse`（`src/main/java/com/petshop/service/platform/PromotionRuleService.java:115`；方法体共 3 行）：

```java
        PromotionRuleResponse response = new PromotionRuleResponse();
        BeanUtils.copyProperties(rule, response);
        return response;
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 87. `POST /api/admin/platform/promotion-rules` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/admin/platform/promotion-rules`（Controller：`PlatformSettingController.createPromotionRule`，`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:186`；方法头行 `187`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<PromotionRuleResponse>>`

**主要调用链**

- `PlatformSettingController.createPromotionRule`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:187`）
  - `PlatformSettingController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:56`）
  - `PromotionRuleService.createRule`（`src/main/java/com/petshop/service/platform/PromotionRuleService.java:53`）
    - `PromotionRuleMapper.insert` **[INSERT]** 表 `promotion_rule`（来源 `src/main/java/com/petshop/mapper/PromotionRuleMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PromotionRuleService.convertToResponse`（`src/main/java/com/petshop/service/platform/PromotionRuleService.java:115`）

- **可能产生的副作用**：`INSERT` `promotion_rule`（`PromotionRuleMapper.insert`，字段：createdBy、createdAt、updatedAt）
- **关联数据表**：`promotion_rule`
- **事务边界**：
  - `PromotionRuleService.createRule`（`src/main/java/com/petshop/service/platform/PromotionRuleService.java:53`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformSettingController.createPromotionRule` → `PlatformSettingController.getCurrentUserId` [遗留核心业务]（PlatformSettingController:190）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：新增 `promotion_rule`：写入字段 [createdBy、createdAt、updatedAt]（PromotionRuleService.createRule 内变量 `rule` 的 setter）；使用 `PromotionRuleMapper.insert`。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `throw new RuntimeException("未登录或登录已过期")`（PlatformSettingController.getCurrentUserId:58）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PlatformSettingController.getCurrentUserId:58` `userId == null` → `throw new RuntimeException("未登录或登录已过期")`
- **异常触发条件**：
  - `PlatformSettingController.getCurrentUserId:59` 抛出 `RuntimeException`：`throw new RuntimeException("未登录或登录已过期")`
- **数据修改及副作用明细**：
  - `PromotionRuleService.createRule:60` → `PromotionRuleMapper.insert` **INSERT** `promotion_rule`；字段：createdBy、createdAt、updatedAt（PromotionRuleService.createRule 内变量 `rule` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；未发现唯一索引/锁保护，重复数据风险较高
- **返回数据组装逻辑**：
  - Controller 返回（第 192 行）：`return ResponseEntity.ok(ApiResponse.success("创建成功", rule));`
  - 组装/转换：`PromotionRuleService.createRule` 存在集合/流式/属性拷贝聚合；`PromotionRuleService.convertToResponse` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：PromotionRuleService.createRule：`BeanUtils.copyProperties(request, rule)`；PromotionRuleService.convertToResponse：`BeanUtils.copyProperties(rule, response)`
- **Controller 实现摘录**：

```java
        Integer userId = getCurrentUserId(session);
        PromotionRuleResponse rule = promotionRuleService.createRule(request, userId);
        return ResponseEntity.ok(ApiResponse.success("创建成功", rule));
```

`PromotionRuleService.createRule`（`src/main/java/com/petshop/service/platform/PromotionRuleService.java:53`；方法体共 8 行）：

```java
        PromotionRule rule = new PromotionRule();
        BeanUtils.copyProperties(request, rule);
        rule.setCreatedBy(createdBy);
        rule.setCreatedAt(LocalDateTime.now());
        rule.setUpdatedAt(LocalDateTime.now());

        promotionRuleMapper.insert(rule);
        return convertToResponse(rule);
```

`PromotionRuleService.convertToResponse`（`src/main/java/com/petshop/service/platform/PromotionRuleService.java:115`；方法体共 3 行）：

```java
        PromotionRuleResponse response = new PromotionRuleResponse();
        BeanUtils.copyProperties(rule, response);
        return response;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 88. `PUT /api/admin/platform/promotion-rules/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/admin/platform/promotion-rules/{id}`（Controller：`PlatformSettingController.updatePromotionRule`，`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:197`；方法头行 `198`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<PromotionRuleResponse>>`

**主要调用链**

- `PlatformSettingController.updatePromotionRule`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:198`）
  - `PlatformSettingController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:56`）
  - `PromotionRuleService.updateRule`（`src/main/java/com/petshop/service/platform/PromotionRuleService.java:65`）
    - `PromotionRuleMapper.selectById` **[READ]** 表 `promotion_rule`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/PromotionRuleMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PromotionRuleMapper.updateById` **[UPDATE]** 表 `promotion_rule`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/PromotionRuleMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PromotionRuleService.convertToResponse`（`src/main/java/com/petshop/service/platform/PromotionRuleService.java:115`）

- **可能产生的副作用**：`UPDATE` `promotion_rule`（`PromotionRuleMapper.updateById`，字段：updatedAt）
- **关联数据表**：`promotion_rule`
- **事务边界**：
  - `PromotionRuleService.updateRule`（`src/main/java/com/petshop/service/platform/PromotionRuleService.java:65`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformSettingController.updatePromotionRule` → `PlatformSettingController.getCurrentUserId` [遗留核心业务]（PlatformSettingController:202）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `promotion_rule`：可写字段/赋值 [updatedAt]（PromotionRuleService.updateRule 内变量 `existing` 的 setter）；`PromotionRuleMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `throw new RuntimeException("未登录或登录已过期")`（PlatformSettingController.getCurrentUserId:58）；当 `existing == null` 时 → `throw new RuntimeException("优惠规则不存在，ID: " + id)`（PromotionRuleService.updateRule:67）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PlatformSettingController.getCurrentUserId:58` `userId == null` → `throw new RuntimeException("未登录或登录已过期")`
  - [拒绝/异常] `PromotionRuleService.updateRule:67` `existing == null` → `throw new RuntimeException("优惠规则不存在，ID: " + id)`
- **异常触发条件**：
  - `PlatformSettingController.getCurrentUserId:59` 抛出 `RuntimeException`：`throw new RuntimeException("未登录或登录已过期")`
  - `PromotionRuleService.updateRule:68` 抛出 `RuntimeException`：`throw new RuntimeException("优惠规则不存在，ID: " + id)`
- **数据修改及副作用明细**：
  - `PromotionRuleService.updateRule:74` → `PromotionRuleMapper.updateById` **UPDATE** `promotion_rule`；字段：updatedAt（PromotionRuleService.updateRule 内变量 `existing` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`PromotionRuleMapper.selectById`→`promotion_rule`；查重/重复分支：PromotionRuleService.updateRule:67 `existing == null` → “优惠规则不存在，ID: ”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：PromotionRuleService.updateRule:67 `existing == null` → “优惠规则不存在，ID: ”（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`promotion_rule` 先读后写（`PromotionRuleMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 204 行）：`return ResponseEntity.ok(ApiResponse.success("更新成功", rule));`
  - 组装/转换：`PromotionRuleService.updateRule` 存在集合/流式/属性拷贝聚合；`PromotionRuleService.convertToResponse` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：PromotionRuleService.updateRule：`BeanUtils.copyProperties(request, existing, "id", "createdBy", "createdAt")`；PromotionRuleService.convertToResponse：`BeanUtils.copyProperties(rule, response)`
- **Controller 实现摘录**：

```java
        Integer userId = getCurrentUserId(session);
        PromotionRuleResponse rule = promotionRuleService.updateRule(id, request, userId);
        return ResponseEntity.ok(ApiResponse.success("更新成功", rule));
```

`PromotionRuleService.updateRule`（`src/main/java/com/petshop/service/platform/PromotionRuleService.java:65`；方法体共 10 行）：

```java
        PromotionRule existing = promotionRuleMapper.selectById(id);
        if (existing == null) {
            throw new RuntimeException("优惠规则不存在，ID: " + id);
        }

        BeanUtils.copyProperties(request, existing, "id", "createdBy", "createdAt");
        existing.setUpdatedAt(LocalDateTime.now());

        promotionRuleMapper.updateById(existing);
        return convertToResponse(existing);
```

`PromotionRuleService.convertToResponse`（`src/main/java/com/petshop/service/platform/PromotionRuleService.java:115`；方法体共 3 行）：

```java
        PromotionRuleResponse response = new PromotionRuleResponse();
        BeanUtils.copyProperties(rule, response);
        return response;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 89. `DELETE /api/admin/platform/promotion-rules/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`DELETE /api/admin/platform/promotion-rules/{id}`（Controller：`PlatformSettingController.deletePromotionRule`，`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:209`；方法头行 `210`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `PlatformSettingController.deletePromotionRule`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:210`）
  - `PlatformSettingController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:56`）
  - `PromotionRuleService.deleteRule`（`src/main/java/com/petshop/service/platform/PromotionRuleService.java:79`）
    - `PromotionRuleMapper.selectById` **[READ]** 表 `promotion_rule`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/PromotionRuleMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PromotionRuleMapper.deleteById` **[DELETE]** 表 `promotion_rule`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/mapper/PromotionRuleMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`DELETE` `promotion_rule`（`PromotionRuleMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`promotion_rule`
- **事务边界**：
  - `PromotionRuleService.deleteRule`（`src/main/java/com/petshop/service/platform/PromotionRuleService.java:79`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformSettingController.deletePromotionRule` → `PlatformSettingController.getCurrentUserId` [遗留核心业务]（PlatformSettingController:213）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：删除 `promotion_rule`：物理删除（未发现 @TableLogic）；`PromotionRuleMapper.deleteById`。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `throw new RuntimeException("未登录或登录已过期")`（PlatformSettingController.getCurrentUserId:58）；当 `rule == null` 时 → `throw new RuntimeException("优惠规则不存在，ID: " + id)`（PromotionRuleService.deleteRule:81）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PlatformSettingController.getCurrentUserId:58` `userId == null` → `throw new RuntimeException("未登录或登录已过期")`
  - [拒绝/异常] `PromotionRuleService.deleteRule:81` `rule == null` → `throw new RuntimeException("优惠规则不存在，ID: " + id)`
- **异常触发条件**：
  - `PlatformSettingController.getCurrentUserId:59` 抛出 `RuntimeException`：`throw new RuntimeException("未登录或登录已过期")`
  - `PromotionRuleService.deleteRule:82` 抛出 `RuntimeException`：`throw new RuntimeException("优惠规则不存在，ID: " + id)`
- **数据修改及副作用明细**：
  - `PromotionRuleService.deleteRule:84` → `PromotionRuleMapper.deleteById` **DELETE** `promotion_rule`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`PromotionRuleMapper.selectById`→`promotion_rule`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`promotion_rule` 先读后写（`PromotionRuleMapper.deleteById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 215 行）：`return ResponseEntity.ok(ApiResponse.success("删除成功", null));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        getCurrentUserId(session);
        promotionRuleService.deleteRule(id);
        return ResponseEntity.ok(ApiResponse.success("删除成功", null));
```

`PromotionRuleService.deleteRule`（`src/main/java/com/petshop/service/platform/PromotionRuleService.java:79`；方法体共 5 行）：

```java
        PromotionRule rule = promotionRuleMapper.selectById(id);
        if (rule == null) {
            throw new RuntimeException("优惠规则不存在，ID: " + id);
        }
        promotionRuleMapper.deleteById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 90. `GET /api/admin/platform/appointment-rules` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/admin/platform/appointment-rules`（Controller：`PlatformSettingController.getAppointmentRules`，`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:220`；方法头行 `221`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<AppointmentRuleResponse>>>`

**主要调用链**

- `PlatformSettingController.getAppointmentRules`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:221`）
  - `PlatformSettingController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:56`）
  - `AppointmentRuleService.getAllRules`（`src/main/java/com/petshop/service/platform/AppointmentRuleService.java:23`）
    - `AppointmentRuleMapper.selectList` **[READ]** 表 `appointment_rule`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/mapper/AppointmentRuleMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AppointmentRuleService.convertToResponse`（`src/main/java/com/petshop/service/platform/AppointmentRuleService.java:81`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`appointment_rule`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformSettingController.getAppointmentRules` → `PlatformSettingController.getCurrentUserId` [遗留核心业务]（PlatformSettingController:222）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`AppointmentRuleMapper.selectList` 查 `appointment_rule`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `throw new RuntimeException("未登录或登录已过期")`（PlatformSettingController.getCurrentUserId:58）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PlatformSettingController.getCurrentUserId:58` `userId == null` → `throw new RuntimeException("未登录或登录已过期")`
- **异常触发条件**：
  - `PlatformSettingController.getCurrentUserId:59` 抛出 `RuntimeException`：`throw new RuntimeException("未登录或登录已过期")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 224 行）：`return ResponseEntity.ok(ApiResponse.success(rules));`
  - 组装/转换：`AppointmentRuleService.getAllRules` 存在集合/流式/属性拷贝聚合；`AppointmentRuleService.convertToResponse` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：AppointmentRuleService.convertToResponse：`BeanUtils.copyProperties(rule, response)`
- **Controller 实现摘录**：

```java
        getCurrentUserId(session);
        List<AppointmentRuleResponse> rules = appointmentRuleService.getAllRules();
        return ResponseEntity.ok(ApiResponse.success(rules));
```

`AppointmentRuleService.getAllRules`（`src/main/java/com/petshop/service/platform/AppointmentRuleService.java:23`；方法体共 4 行）：

```java
        List<AppointmentRule> rules = appointmentRuleMapper.selectList(null);
        return rules.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
```

`AppointmentRuleService.convertToResponse`（`src/main/java/com/petshop/service/platform/AppointmentRuleService.java:81`；方法体共 3 行）：

```java
        AppointmentRuleResponse response = new AppointmentRuleResponse();
        BeanUtils.copyProperties(rule, response);
        return response;
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 91. `PUT /api/admin/platform/appointment-rules` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/admin/platform/appointment-rules`（Controller：`PlatformSettingController.updateAppointmentRule`，`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:229`；方法头行 `230`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<AppointmentRuleResponse>>`

**主要调用链**

- `PlatformSettingController.updateAppointmentRule`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:230`）
  - `PlatformSettingController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:56`）
  - `AppointmentRuleService.updateRule`（`src/main/java/com/petshop/service/platform/AppointmentRuleService.java:53`）
    - `AppointmentRuleMapper.selectById` **[READ]** 表 `appointment_rule`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AppointmentRuleMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AppointmentRuleMapper.updateById` **[UPDATE]** 表 `appointment_rule`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AppointmentRuleMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AppointmentRuleService.convertToResponse`（`src/main/java/com/petshop/service/platform/AppointmentRuleService.java:81`）
  - `PlatformSettingController.extractIdFromName`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:274`）

- **可能产生的副作用**：`UPDATE` `appointment_rule`（`AppointmentRuleMapper.updateById`，字段：updatedAt）
- **关联数据表**：`appointment_rule`
- **事务边界**：
  - `AppointmentRuleService.updateRule`（`src/main/java/com/petshop/service/platform/AppointmentRuleService.java:53`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformSettingController.updateAppointmentRule` → `PlatformSettingController.getCurrentUserId` [遗留核心业务]（PlatformSettingController:233）；`PlatformSettingController.updateAppointmentRule` → `PlatformSettingController.extractIdFromName` [遗留核心业务]（PlatformSettingController:238）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `appointment_rule`：可写字段/赋值 [updatedAt]（AppointmentRuleService.updateRule 内变量 `existing` 的 setter）；`AppointmentRuleMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `request.getRuleName() == null` 时 → `return ResponseEntity.badRequest().body(ApiResponse.error(400, "规则名称不能为空"))`（PlatformSettingController.updateAppointmentRule:234）；当 `userId == null` 时 → `throw new RuntimeException("未登录或登录已过期")`（PlatformSettingController.getCurrentUserId:58）；当 `existing == null` 时 → `throw new RuntimeException("预约规则不存在，ID: " + id)`（AppointmentRuleService.updateRule:55）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PlatformSettingController.updateAppointmentRule:234` `request.getRuleName() == null` → `return ResponseEntity.badRequest().body(ApiResponse.error(400, "规则名称不能为空"))`
  - [拒绝/异常] `PlatformSettingController.getCurrentUserId:58` `userId == null` → `throw new RuntimeException("未登录或登录已过期")`
  - [拒绝/异常] `AppointmentRuleService.updateRule:55` `existing == null` → `throw new RuntimeException("预约规则不存在，ID: " + id)`
  - [分支] `PlatformSettingController.extractIdFromName:277` `parts.length > 1` → `return Integer.parseInt(parts[parts.length - 1])`
- **异常触发条件**：
  - `PlatformSettingController.getCurrentUserId:59` 抛出 `RuntimeException`：`throw new RuntimeException("未登录或登录已过期")`
  - `AppointmentRuleService.updateRule:56` 抛出 `RuntimeException`：`throw new RuntimeException("预约规则不存在，ID: " + id)`
  - `PlatformSettingController.updateAppointmentRule:235` 错误返回：`return ResponseEntity.badRequest().body(ApiResponse.error(400, "规则名称不能为空"));`
- **数据修改及副作用明细**：
  - `AppointmentRuleService.updateRule:62` → `AppointmentRuleMapper.updateById` **UPDATE** `appointment_rule`；字段：updatedAt（AppointmentRuleService.updateRule 内变量 `existing` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`AppointmentRuleMapper.selectById`→`appointment_rule`；查重/重复分支：AppointmentRuleService.updateRule:55 `existing == null` → “预约规则不存在，ID: ”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：AppointmentRuleService.updateRule:55 `existing == null` → “预约规则不存在，ID: ”（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`appointment_rule` 先读后写（`AppointmentRuleMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 235 行）：`return ResponseEntity.badRequest().body(ApiResponse.error(400, "规则名称不能为空"));`
  - Controller 返回（第 239 行）：`return ResponseEntity.ok(ApiResponse.success("更新成功", rule));`
  - 组装/转换：`AppointmentRuleService.updateRule` 存在集合/流式/属性拷贝聚合；`AppointmentRuleService.convertToResponse` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：AppointmentRuleService.updateRule：`BeanUtils.copyProperties(request, existing, "id", "createdBy", "createdAt")`；AppointmentRuleService.convertToResponse：`BeanUtils.copyProperties(rule, response)`
- **Controller 实现摘录**：

```java
        Integer userId = getCurrentUserId(session);
        if (request.getRuleName() == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error(400, "规则名称不能为空"));
        }
        AppointmentRuleResponse rule = appointmentRuleService.updateRule(
                extractIdFromName(request.getRuleName()), request, userId);
        return ResponseEntity.ok(ApiResponse.success("更新成功", rule));
```

`AppointmentRuleService.updateRule`（`src/main/java/com/petshop/service/platform/AppointmentRuleService.java:53`；方法体共 10 行）：

```java
        AppointmentRule existing = appointmentRuleMapper.selectById(id);
        if (existing == null) {
            throw new RuntimeException("预约规则不存在，ID: " + id);
        }

        BeanUtils.copyProperties(request, existing, "id", "createdBy", "createdAt");
        existing.setUpdatedAt(LocalDateTime.now());

        appointmentRuleMapper.updateById(existing);
        return convertToResponse(existing);
```

`AppointmentRuleService.convertToResponse`（`src/main/java/com/petshop/service/platform/AppointmentRuleService.java:81`；方法体共 3 行）：

```java
        AppointmentRuleResponse response = new AppointmentRuleResponse();
        BeanUtils.copyProperties(rule, response);
        return response;
```

- **尚未确认的问题**：
  - PlatformSettingController.extractIdFromName:280 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 92. `GET /api/admin/platform/transaction-rules` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/admin/platform/transaction-rules`（Controller：`PlatformSettingController.getTransactionRules`，`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:244`；方法头行 `245`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<TransactionRuleResponse>>>`

**主要调用链**

- `PlatformSettingController.getTransactionRules`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:245`）
  - `PlatformSettingController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:56`）
  - `TransactionRuleService.getAllRules`（`src/main/java/com/petshop/service/platform/TransactionRuleService.java:23`）
    - `TransactionRuleMapper.selectList` **[READ]** 表 `transaction_rule`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/mapper/TransactionRuleMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `TransactionRuleService.convertToResponse`（`src/main/java/com/petshop/service/platform/TransactionRuleService.java:81`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`transaction_rule`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformSettingController.getTransactionRules` → `PlatformSettingController.getCurrentUserId` [遗留核心业务]（PlatformSettingController:246）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`TransactionRuleMapper.selectList` 查 `transaction_rule`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `throw new RuntimeException("未登录或登录已过期")`（PlatformSettingController.getCurrentUserId:58）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PlatformSettingController.getCurrentUserId:58` `userId == null` → `throw new RuntimeException("未登录或登录已过期")`
- **异常触发条件**：
  - `PlatformSettingController.getCurrentUserId:59` 抛出 `RuntimeException`：`throw new RuntimeException("未登录或登录已过期")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 248 行）：`return ResponseEntity.ok(ApiResponse.success(rules));`
  - 组装/转换：`TransactionRuleService.getAllRules` 存在集合/流式/属性拷贝聚合；`TransactionRuleService.convertToResponse` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：TransactionRuleService.convertToResponse：`BeanUtils.copyProperties(rule, response)`
- **Controller 实现摘录**：

```java
        getCurrentUserId(session);
        List<TransactionRuleResponse> rules = transactionRuleService.getAllRules();
        return ResponseEntity.ok(ApiResponse.success(rules));
```

`TransactionRuleService.getAllRules`（`src/main/java/com/petshop/service/platform/TransactionRuleService.java:23`；方法体共 4 行）：

```java
        List<TransactionRule> rules = transactionRuleMapper.selectList(null);
        return rules.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
```

`TransactionRuleService.convertToResponse`（`src/main/java/com/petshop/service/platform/TransactionRuleService.java:81`；方法体共 3 行）：

```java
        TransactionRuleResponse response = new TransactionRuleResponse();
        BeanUtils.copyProperties(rule, response);
        return response;
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 93. `PUT /api/admin/platform/transaction-rules` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/admin/platform/transaction-rules`（Controller：`PlatformSettingController.updateTransactionRule`，`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:253`；方法头行 `254`）
- **模块/用途**：`platform`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<TransactionRuleResponse>>`

**主要调用链**

- `PlatformSettingController.updateTransactionRule`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:254`）
  - `PlatformSettingController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:56`）
  - `TransactionRuleService.updateRule`（`src/main/java/com/petshop/service/platform/TransactionRuleService.java:53`）
    - `TransactionRuleMapper.selectById` **[READ]** 表 `transaction_rule`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/TransactionRuleMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `TransactionRuleMapper.updateById` **[UPDATE]** 表 `transaction_rule`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/TransactionRuleMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `TransactionRuleService.convertToResponse`（`src/main/java/com/petshop/service/platform/TransactionRuleService.java:81`）
  - `PlatformSettingController.extractIdFromName`（`src/main/java/com/petshop/controller/api/admin/PlatformSettingController.java:274`）

- **可能产生的副作用**：`UPDATE` `transaction_rule`（`TransactionRuleMapper.updateById`，字段：updatedAt）
- **关联数据表**：`transaction_rule`
- **事务边界**：
  - `TransactionRuleService.updateRule`（`src/main/java/com/petshop/service/platform/TransactionRuleService.java:53`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformSettingController.updateTransactionRule` → `PlatformSettingController.getCurrentUserId` [遗留核心业务]（PlatformSettingController:257）；`PlatformSettingController.updateTransactionRule` → `PlatformSettingController.extractIdFromName` [遗留核心业务]（PlatformSettingController:262）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `transaction_rule`：可写字段/赋值 [updatedAt]（TransactionRuleService.updateRule 内变量 `existing` 的 setter）；`TransactionRuleMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `request.getRuleName() == null` 时 → `return ResponseEntity.badRequest().body(ApiResponse.error(400, "规则名称不能为空"))`（PlatformSettingController.updateTransactionRule:258）；当 `userId == null` 时 → `throw new RuntimeException("未登录或登录已过期")`（PlatformSettingController.getCurrentUserId:58）；当 `existing == null` 时 → `throw new RuntimeException("交易规则不存在，ID: " + id)`（TransactionRuleService.updateRule:55）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PlatformSettingController.updateTransactionRule:258` `request.getRuleName() == null` → `return ResponseEntity.badRequest().body(ApiResponse.error(400, "规则名称不能为空"))`
  - [拒绝/异常] `PlatformSettingController.getCurrentUserId:58` `userId == null` → `throw new RuntimeException("未登录或登录已过期")`
  - [拒绝/异常] `TransactionRuleService.updateRule:55` `existing == null` → `throw new RuntimeException("交易规则不存在，ID: " + id)`
  - [分支] `PlatformSettingController.extractIdFromName:277` `parts.length > 1` → `return Integer.parseInt(parts[parts.length - 1])`
- **异常触发条件**：
  - `PlatformSettingController.getCurrentUserId:59` 抛出 `RuntimeException`：`throw new RuntimeException("未登录或登录已过期")`
  - `TransactionRuleService.updateRule:56` 抛出 `RuntimeException`：`throw new RuntimeException("交易规则不存在，ID: " + id)`
  - `PlatformSettingController.updateTransactionRule:259` 错误返回：`return ResponseEntity.badRequest().body(ApiResponse.error(400, "规则名称不能为空"));`
- **数据修改及副作用明细**：
  - `TransactionRuleService.updateRule:62` → `TransactionRuleMapper.updateById` **UPDATE** `transaction_rule`；字段：updatedAt（TransactionRuleService.updateRule 内变量 `existing` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`TransactionRuleMapper.selectById`→`transaction_rule`；查重/重复分支：TransactionRuleService.updateRule:55 `existing == null` → “交易规则不存在，ID: ”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：TransactionRuleService.updateRule:55 `existing == null` → “交易规则不存在，ID: ”（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`transaction_rule` 先读后写（`TransactionRuleMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 259 行）：`return ResponseEntity.badRequest().body(ApiResponse.error(400, "规则名称不能为空"));`
  - Controller 返回（第 263 行）：`return ResponseEntity.ok(ApiResponse.success("更新成功", rule));`
  - 组装/转换：`TransactionRuleService.updateRule` 存在集合/流式/属性拷贝聚合；`TransactionRuleService.convertToResponse` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：TransactionRuleService.updateRule：`BeanUtils.copyProperties(request, existing, "id", "createdBy", "createdAt")`；TransactionRuleService.convertToResponse：`BeanUtils.copyProperties(rule, response)`
- **Controller 实现摘录**：

```java
        Integer userId = getCurrentUserId(session);
        if (request.getRuleName() == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error(400, "规则名称不能为空"));
        }
        TransactionRuleResponse rule = transactionRuleService.updateRule(
                extractIdFromName(request.getRuleName()), request, userId);
        return ResponseEntity.ok(ApiResponse.success("更新成功", rule));
```

`TransactionRuleService.updateRule`（`src/main/java/com/petshop/service/platform/TransactionRuleService.java:53`；方法体共 10 行）：

```java
        TransactionRule existing = transactionRuleMapper.selectById(id);
        if (existing == null) {
            throw new RuntimeException("交易规则不存在，ID: " + id);
        }

        BeanUtils.copyProperties(request, existing, "id", "createdBy", "createdAt");
        existing.setUpdatedAt(LocalDateTime.now());

        transactionRuleMapper.updateById(existing);
        return convertToResponse(existing);
```

`TransactionRuleService.convertToResponse`（`src/main/java/com/petshop/service/platform/TransactionRuleService.java:81`；方法体共 3 行）：

```java
        TransactionRuleResponse response = new TransactionRuleResponse();
        BeanUtils.copyProperties(rule, response);
        return response;
```

- **尚未确认的问题**：
  - PlatformSettingController.extractIdFromName:280 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。