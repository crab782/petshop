# oa（办公自动化(OA)）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/oa-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

## 1. 范围与口径

- 本模块接口数：**140**（来自接口清单；相同 URL 不同 Method 分行；多路径映射分行）。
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
| Controller 数 | 11 |
| 接口数 | 140 |
| 有数据库读取的接口 | 30 |
| 有数据库写入（INSERT/UPDATE/DELETE）的接口 | 26 |
| 调用链带 @Transactional 的接口 | 21 |
| 调用链带缓存注解/缓存访问的接口 | 0 |
| 有第三方 HTTP/SDK 调用的接口 | 0 |
| 有事件发布/消息/WebSocket 推送的接口 | 0 |
| 调用链分析失败的接口 | 0 |

## 3. 接口调用链索引

| # | 接口 | Controller.方法 | 调用链摘要 | 数据表 | 事务 | 副作用 | 待确认项数 |
|---:|---|---|---|---|---|---|---:|
| 1 | `POST /api/admin/oa/approval/process` | `OaApprovalController.createProcess` | OaApprovalController.createProcess → OaApprovalProcessServiceImpl.createProcess | — | — | — | 1 |
| 2 | `PUT /api/admin/oa/approval/process/{id}` | `OaApprovalController.updateProcess` | OaApprovalController.updateProcess → OaApprovalProcessServiceImpl.updateProcess | — | — | — | 1 |
| 3 | `DELETE /api/admin/oa/approval/process/{id}` | `OaApprovalController.deleteProcess` | OaApprovalController.deleteProcess → OaApprovalProcessServiceImpl.deleteProcess | — | — | — | 1 |
| 4 | `GET /api/admin/oa/approval/process/list` | `OaApprovalController.getProcessList` | OaApprovalController.getProcessList → OaApprovalProcessServiceImpl.getAllActiveProcesses → OaApprovalProcessServiceImpl.getProcessesByType → 等 4 个方法 | — | — | — | 1 |
| 5 | `POST /api/admin/oa/approval/instance` | `OaApprovalController.createInstance` | OaApprovalController.createInstance | — | — | — | 1 |
| 6 | `GET /api/admin/oa/approval/instance/list` | `OaApprovalController.getInstanceList` | OaApprovalController.getInstanceList | — | — | — | 1 |
| 7 | `POST /api/admin/oa/approval/action/approve` | `OaApprovalController.approve` | OaApprovalController.approve → OaApprovalInstanceServiceImpl.approve | — | — | — | 1 |
| 8 | `POST /api/admin/oa/approval/action/reject` | `OaApprovalController.reject` | OaApprovalController.reject → OaApprovalInstanceServiceImpl.reject | — | — | — | 1 |
| 9 | `GET /api/admin/oa/approval/todo` | `OaApprovalController.getTodoList` | OaApprovalController.getTodoList → OaApprovalInstanceServiceImpl.getPendingInstancesForUser | — | — | — | 1 |
| 10 | `GET /api/admin/oa/approval/done` | `OaApprovalController.getDoneList` | OaApprovalController.getDoneList → OaApprovalInstanceServiceImpl.getMyInstances | — | — | — | 1 |
| 11 | `GET /api/admin/oa/approval/stats` | `OaApprovalController.getApprovalStats` | OaApprovalController.getApprovalStats → OaApprovalInstanceServiceImpl.getApprovalStats | — | — | — | 1 |
| 12 | `POST /api/admin/oa/document` | `OaDocumentController.createDocument` | OaDocumentController.createDocument → OaDocumentServiceImpl.createDocument | — | — | — | 1 |
| 13 | `PUT /api/admin/oa/document/{id}` | `OaDocumentController.updateDocument` | OaDocumentController.updateDocument → OaDocumentServiceImpl.updateDocument | — | — | — | 1 |
| 14 | `DELETE /api/admin/oa/document/{id}` | `OaDocumentController.deleteDocument` | OaDocumentController.deleteDocument → OaDocumentServiceImpl.deleteDocument | — | — | — | 1 |
| 15 | `POST /api/admin/oa/document/{id}/publish` | `OaDocumentController.publishDocument` | OaDocumentController.publishDocument → OaDocumentServiceImpl.publishDocument | — | — | — | 1 |
| 16 | `GET /api/admin/oa/document/{id}` | `OaDocumentController.getDocumentDetail` | OaDocumentController.getDocumentDetail → OaDocumentServiceImpl.getDocumentDetail | — | — | — | 1 |
| 17 | `GET /api/admin/oa/document/list` | `OaDocumentController.getDocumentList` | OaDocumentController.getDocumentList → OaDocumentServiceImpl.getDocumentList | — | — | — | 1 |
| 18 | `POST /api/admin/oa/document/{id}/read` | `OaDocumentController.readDocument` | OaDocumentController.readDocument → OaDocumentServiceImpl.readDocument | — | — | — | 1 |
| 19 | `POST /api/admin/oa/document/{id}/confirm` | `OaDocumentController.confirmDocument` | OaDocumentController.confirmDocument → OaDocumentServiceImpl.confirmDocument | — | — | — | 1 |
| 20 | `GET /api/admin/oa/document/{id}/reads` | `OaDocumentController.getDocumentReads` | OaDocumentController.getDocumentReads → OaDocumentServiceImpl.getDocumentReads | — | — | — | 1 |
| 21 | `GET /api/admin/oa/document/{id}/stats` | `OaDocumentController.getDocumentStats` | OaDocumentController.getDocumentStats → OaDocumentServiceImpl.getReadCount → OaDocumentServiceImpl.getConfirmationCount → 等 4 个方法 | — | — | — | 1 |
| 22 | `GET /api/admin/oa/document/stats/overview` | `OaDocumentController.getOverviewStats` | OaDocumentController.getOverviewStats → OaDocumentServiceImpl.getOverviewStats | — | — | — | 1 |
| 23 | `GET /api/admin/oa/document/stats/trend` | `OaDocumentController.getTrendStats` | OaDocumentController.getTrendStats → OaDocumentServiceImpl.getTrendStats | — | — | — | 1 |
| 24 | `POST /api/admin/oa/material/category` | `OaMaterialController.createMaterialCategory` | OaMaterialController.createMaterialCategory → OaMaterialCategoryServiceImpl.createCategory | — | — | — | 1 |
| 25 | `GET /api/admin/oa/material/category/tree` | `OaMaterialController.getMaterialCategoryTree` | OaMaterialController.getMaterialCategoryTree → OaMaterialCategoryServiceImpl.getActiveCategoryTree | — | — | — | 1 |
| 26 | `POST /api/admin/oa/material/upload` | `OaMaterialController.uploadMaterial` | OaMaterialController.uploadMaterial → OaMaterialServiceImpl.uploadMaterial | — | — | — | 1 |
| 27 | `GET /api/admin/oa/material/list` | `OaMaterialController.getMaterialList` | OaMaterialController.getMaterialList → OaMaterialServiceImpl.searchMaterials → OaMaterialServiceImpl.getMyMaterials | — | — | — | 1 |
| 28 | `GET /api/admin/oa/material/{id}` | `OaMaterialController.getMaterialDetail` | OaMaterialController.getMaterialDetail → OaMaterialServiceImpl.getMaterialDetail | — | — | — | 1 |
| 29 | `GET /api/admin/oa/material/{id}/download` | `OaMaterialController.downloadMaterial` | OaMaterialController.downloadMaterial → OaMaterialServiceImpl.downloadMaterial | — | — | — | 1 |
| 30 | `GET /api/admin/oa/material/stats` | `OaMaterialController.getMaterialStats` | OaMaterialController.getMaterialStats → OaMaterialServiceImpl.getMaterialCount | — | — | — | 1 |
| 31 | `POST /api/admin/oa/meeting/room` | `OaMeetingController.createMeetingRoom` | OaMeetingController.createMeetingRoom → OaMeetingRoomServiceImpl.createMeetingRoom | — | — | — | 1 |
| 32 | `GET /api/admin/oa/meeting/room/list` | `OaMeetingController.getMeetingRoomList` | OaMeetingController.getMeetingRoomList → OaMeetingRoomServiceImpl.getAvailableMeetingRooms → OaMeetingRoomServiceImpl.getAllMeetingRooms | — | — | — | 1 |
| 33 | `POST /api/admin/oa/meeting` | `OaMeetingController.createMeeting` | OaMeetingController.createMeeting → OaMeetingServiceImpl.createMeeting | — | — | — | 1 |
| 34 | `GET /api/admin/oa/meeting/list` | `OaMeetingController.getMeetingList` | OaMeetingController.getMeetingList → OaMeetingServiceImpl.getMeetingsInRange → OaMeetingServiceImpl.getMyMeetings | — | — | — | 1 |
| 35 | `POST /api/admin/oa/meeting/{id}/checkin` | `OaMeetingController.checkIn` | OaMeetingController.checkIn → OaMeetingServiceImpl.checkIn | — | — | — | 1 |
| 36 | `GET /api/admin/oa/meeting/stats` | `OaMeetingController.getMeetingStats` | OaMeetingController.getMeetingStats | — | — | — | 1 |
| 37 | `POST /api/admin/oa/task` | `OaTaskController.createTask` | OaTaskController.createTask → OaTaskServiceImpl.createTask | — | — | — | 1 |
| 38 | `PUT /api/admin/oa/task/{id}` | `OaTaskController.updateTask` | OaTaskController.updateTask → OaTaskServiceImpl.assignTask | — | — | — | 1 |
| 39 | `GET /api/admin/oa/task/list` | `OaTaskController.getTaskList` | OaTaskController.getTaskList → OaTaskServiceImpl.getMyTasks | — | — | — | 1 |
| 40 | `POST /api/admin/oa/task/{id}/progress` | `OaTaskController.updateProgress` | OaTaskController.updateProgress → OaTaskServiceImpl.updateProgress | — | — | — | 1 |
| 41 | `GET /api/admin/oa/task/my-tasks` | `OaTaskController.getMyTasks` | OaTaskController.getMyTasks → OaTaskServiceImpl.getMyTasks | — | — | — | 1 |
| 42 | `GET /api/admin/oa/task/stats` | `OaTaskController.getTaskStats` | OaTaskController.getTaskStats → OaTaskServiceImpl.getTaskStats | — | — | — | 1 |
| 43 | `GET /api/admin/oa/task/{id}` | `OaTaskController.getTaskDetail` | OaTaskController.getTaskDetail → OaTaskServiceImpl.getTaskDetail | — | — | — | 1 |
| 44 | `POST /api/admin/oa/activity` | `ActivityController.createActivity` | ActivityController.createActivity → ActivityService.create → ActivityMapper.insert[INSERT] | activity | 有 | DB写 | 1 |
| 45 | `PUT /api/admin/oa/activity/{id}` | `ActivityController.updateActivity` | ActivityController.updateActivity → ActivityService.update → ActivityMapper.selectById[READ] | activity | 有 | DB写、DB读 | 1 |
| 46 | `DELETE /api/admin/oa/activity/{id}` | `ActivityController.deleteActivity` | ActivityController.deleteActivity → ActivityService.delete → ActivityMapper.selectById[READ] | activity | 有 | DB写、DB读 | 1 |
| 47 | `GET /api/admin/oa/activity/{id}` | `ActivityController.getActivityDetail` | ActivityController.getActivityDetail → ActivityService.findById → ActivityMapper.selectById[READ] | activity | — | DB读 | 1 |
| 48 | `GET /api/admin/oa/activity/list` | `ActivityController.getActivityList` | ActivityController.getActivityList → ActivityService.searchActivities → ActivityMapper.selectPage[READ] | activity | — | DB读 | 1 |
| 49 | `POST /api/admin/oa/activity/{id}/enable` | `ActivityController.enableActivity` | ActivityController.enableActivity → ActivityService.updateStatus → ActivityMapper.selectById[READ] | activity | 有 | DB写、DB读 | 1 |
| 50 | `POST /api/admin/oa/activity/{id}/disable` | `ActivityController.disableActivity` | ActivityController.disableActivity → ActivityService.updateStatus → ActivityMapper.selectById[READ] | activity | 有 | DB写、DB读 | 1 |
| 51 | `POST /api/admin/oa/activity/batch-enable` | `ActivityController.batchEnableActivities` | ActivityController.batchEnableActivities → ActivityService.batchUpdateStatus → ActivityMapper.selectById[READ] | activity | 有 | DB写、DB读 | 1 |
| 52 | `POST /api/admin/oa/activity/batch-disable` | `ActivityController.batchDisableActivities` | ActivityController.batchDisableActivities → ActivityService.batchUpdateStatus → ActivityMapper.selectById[READ] | activity | 有 | DB写、DB读 | 1 |
| 53 | `DELETE /api/admin/oa/activity/batch-delete` | `ActivityController.batchDeleteActivities` | ActivityController.batchDeleteActivities → ActivityService.batchDelete → ActivityMapper.deleteById[DELETE] | activity | 有 | DB写 | 1 |
| 54 | `GET /api/admin/oa/activity/stats` | `ActivityController.getActivityStats` | ActivityController.getActivityStats → ActivityService.searchActivities → ActivityMapper.selectPage[READ] | activity | — | DB读 | 1 |
| 55 | `POST /api/admin/oa/announcement` | `AnnouncementController.createAnnouncement` | AnnouncementController.createAnnouncement → AnnouncementService.create → AnnouncementMapper.insert[INSERT] | announcement | 有 | DB写 | 1 |
| 56 | `PUT /api/admin/oa/announcement/{id}` | `AnnouncementController.updateAnnouncement` | AnnouncementController.updateAnnouncement → AnnouncementService.update → AnnouncementMapper.selectById[READ] | announcement | 有 | DB写、DB读 | 1 |
| 57 | `DELETE /api/admin/oa/announcement/{id}` | `AnnouncementController.deleteAnnouncement` | AnnouncementController.deleteAnnouncement → AnnouncementService.delete → AnnouncementMapper.selectById[READ] | announcement | 有 | DB写、DB读 | 1 |
| 58 | `POST /api/admin/oa/announcement/{id}/publish` | `AnnouncementController.publishAnnouncement` | AnnouncementController.publishAnnouncement → AnnouncementService.findEntityById → AnnouncementService.publish → AnnouncementMapper.selectById[READ] | announcement | 有 | DB写、DB读 | 1 |
| 59 | `POST /api/admin/oa/announcement/{id}/unpublish` | `AnnouncementController.unpublishAnnouncement` | AnnouncementController.unpublishAnnouncement → AnnouncementService.findEntityById → AnnouncementService.unpublish → AnnouncementMapper.selectById[READ] | announcement | 有 | DB写、DB读 | 1 |
| 60 | `GET /api/admin/oa/announcement/{id}` | `AnnouncementController.getAnnouncementDetail` | AnnouncementController.getAnnouncementDetail → AnnouncementService.findEntityById → AnnouncementMapper.selectById[READ] | announcement | — | DB读 | 1 |
| 61 | `GET /api/admin/oa/announcement/list` | `AnnouncementController.getAnnouncementList` | AnnouncementController.getAnnouncementList → AnnouncementService.findAll → AnnouncementMapper.selectPage[READ] | announcement | — | DB读 | 1 |
| 62 | `GET /api/admin/oa/announcement/stats` | `AnnouncementController.getAnnouncementStats` | AnnouncementController.getAnnouncementStats → AnnouncementService.findAll → AnnouncementMapper.selectPage[READ] | announcement | — | DB读 | 1 |
| 63 | `GET /api/admin/oa/log/list` | `LogController.getLogList` | LogController.getLogList → OaOperationLogServiceImpl.findByOperatorId → OaOperationLogServiceImpl.findByObject → 等 5 个方法 → BaseMapper.selectList[READ] | oa_operation_log | — | DB读 | 1 |
| 64 | `GET /api/admin/oa/log/{id}` | `LogController.getLogDetail` | LogController.getLogDetail → BaseMapper.selectById[READ] | oa_operation_log | — | DB读 | 1 |
| 65 | `GET /api/admin/oa/log/stats` | `LogController.getLogStats` | LogController.getLogStats → OaOperationLogServiceImpl.findByMerchantAndTimeRange | — | — | — | 1 |
| 66 | `GET /api/admin/oa/log/stats/operator` | `LogController.getOperatorStats` | LogController.getOperatorStats → OaOperationLogServiceImpl.findByMerchantAndTimeRange | — | — | — | 1 |
| 67 | `GET /api/admin/oa/log/stats/type` | `LogController.getTypeStats` | LogController.getTypeStats → OaOperationLogServiceImpl.findByMerchantAndTimeRange | — | — | — | 1 |
| 68 | `GET /api/admin/oa/log/export` | `LogController.exportLogs` | LogController.exportLogs | — | — | — | 1 |
| 69 | `POST /api/admin/oa/notification` | `NotificationController.createNotification` | NotificationController.createNotification → NotificationService.save → NotificationMapper.insert[INSERT] | notification | — | DB写 | 1 |
| 70 | `GET /api/admin/oa/notification/{id}` | `NotificationController.getNotificationDetail` | NotificationController.getNotificationDetail → NotificationService.findById → NotificationMapper.selectById[READ] | notification | — | DB读 | 1 |
| 71 | `DELETE /api/admin/oa/notification/{id}` | `NotificationController.deleteNotification` | NotificationController.deleteNotification → NotificationService.deleteNotification → NotificationMapper.deleteById[DELETE] | notification | 有 | DB写 | 1 |
| 72 | `GET /api/admin/oa/notification/list` | `NotificationController.getNotificationList` | NotificationController.getNotificationList → NotificationService.findByUserId → NotificationService.toDTO → NotificationMapper.selectList[READ] | notification | — | DB读 | 1 |
| 73 | `POST /api/admin/oa/notification/{id}/read` | `NotificationController.markAsRead` | NotificationController.markAsRead → NotificationService.markAsRead → NotificationMapper.selectById[READ] | notification | 有 | DB写、DB读 | 1 |
| 74 | `POST /api/admin/oa/notification/batch-read` | `NotificationController.markBatchAsRead` | NotificationController.markBatchAsRead → NotificationService.markBatchAsRead → NotificationMapper.markAsReadByIds[UPDATE] | notification | 有 | DB写 | 1 |
| 75 | `POST /api/admin/oa/notification/read-all` | `NotificationController.markAllAsRead` | NotificationController.markAllAsRead → NotificationService.markAllAsRead → NotificationMapper.markAllAsReadByUserId[UPDATE] | notification | 有 | DB写 | 1 |
| 76 | `GET /api/admin/oa/notification/unread-count` | `NotificationController.getUnreadCount` | NotificationController.getUnreadCount → NotificationService.getUnreadCountResponse → NotificationService.getUnreadCount → NotificationMapper.selectCount[READ] | notification | — | DB读 | 1 |
| 77 | `GET /api/admin/oa/notification/stats` | `NotificationController.getNotificationStats` | NotificationController.getNotificationStats | — | — | — | 1 |
| 78 | `POST /api/admin/oa/role` | `RoleController.createRole` | RoleController.createRole → RoleService.createRole → PermissionMapper.selectList[READ] | permission、role | 有 | DB写、DB读 | 1 |
| 79 | `PUT /api/admin/oa/role/{id}` | `RoleController.updateRole` | RoleController.updateRole → RoleService.updateRole → RoleMapper.selectById[READ] | role、permission | 有 | DB写、DB读 | 1 |
| 80 | `DELETE /api/admin/oa/role/{id}` | `RoleController.deleteRole` | RoleController.deleteRole → RoleService.deleteRole → RoleMapper.deleteById[DELETE] | role | 有 | DB写 | 1 |
| 81 | `GET /api/admin/oa/role/{id}` | `RoleController.getRoleDetail` | RoleController.getRoleDetail → RoleService.findById → RoleMapper.selectById[READ] | role | — | DB读 | 1 |
| 82 | `GET /api/admin/oa/role/list` | `RoleController.getRoleList` | RoleController.getRoleList → RoleService.getRoles → RoleMapper.selectPage[READ] | role | — | DB读 | 1 |
| 83 | `DELETE /api/admin/oa/role/batch-delete` | `RoleController.batchDeleteRoles` | RoleController.batchDeleteRoles → RoleService.batchDeleteRoles → RoleMapper.existsById[READ] | role | 有 | DB写、DB读 | 1 |
| 84 | `GET /api/admin/oa/role/permissions` | `RoleController.getAllPermissions` | RoleController.getAllPermissions → RoleService.getAllPermissions → PermissionMapper.selectList[READ] | permission | — | DB读 | 1 |
| 85 | `POST /api/admin/oa/role/permission` | `RoleController.createPermission` | RoleController.createPermission → PermissionMapper.insert[INSERT] | permission | — | DB写 | 1 |
| 86 | `PUT /api/admin/oa/role/permission/{id}` | `RoleController.updatePermission` | RoleController.updatePermission → PermissionMapper.selectById[READ] | permission | — | DB写、DB读 | 1 |
| 87 | `DELETE /api/admin/oa/role/permission/{id}` | `RoleController.deletePermission` | RoleController.deletePermission → PermissionMapper.deleteById[DELETE] | permission | — | DB写 | 1 |
| 88 | `GET /api/admin/oa/role/stats` | `RoleController.getRoleStats` | RoleController.getRoleStats → RoleService.getRoles → RoleService.getAllPermissions → RoleMapper.selectPage[READ] | role、permission | — | DB读 | 1 |
| 89 | `GET /api/merchant/oa/stats/overview` | `MerchantOaController.getDashboardStats` | MerchantOaController.getDashboardStats → MerchantOaController.getCurrentMerchantId → MerchantOaController.getCurrentUserId → 等 4 个方法 | — | — | — | 1 |
| 90 | `GET /api/merchant/oa/stats/approvals` | `MerchantOaController.getApprovalStats` | MerchantOaController.getApprovalStats → MerchantOaController.getCurrentMerchantId → OaStatsServiceImpl.getApprovalStats | — | — | — | 1 |
| 91 | `GET /api/merchant/oa/stats/tasks` | `MerchantOaController.getTaskStats` | MerchantOaController.getTaskStats → MerchantOaController.getCurrentMerchantId → OaStatsServiceImpl.getTaskStats | — | — | — | 1 |
| 92 | `GET /api/merchant/oa/stats/meetings` | `MerchantOaController.getMeetingStats` | MerchantOaController.getMeetingStats → MerchantOaController.getCurrentMerchantId → OaStatsServiceImpl.getMeetingStats | — | — | — | 1 |
| 93 | `GET /api/merchant/oa/stats/export/approvals` | `MerchantOaController.exportApprovalReport` | MerchantOaController.exportApprovalReport → MerchantOaController.getCurrentMerchantId → OaStatsServiceImpl.exportApprovalReport | — | — | — | 1 |
| 94 | `GET /api/merchant/oa/stats/export/tasks` | `MerchantOaController.exportTaskReport` | MerchantOaController.exportTaskReport → MerchantOaController.getCurrentMerchantId → OaStatsServiceImpl.exportTaskReport | — | — | — | 1 |
| 95 | `GET /api/merchant/oa/stats/export/meetings` | `MerchantOaController.exportMeetingReport` | MerchantOaController.exportMeetingReport → MerchantOaController.getCurrentMerchantId → OaStatsServiceImpl.exportMeetingReport | — | — | — | 1 |
| 96 | `GET /api/merchant/oa/stats/export/comprehensive` | `MerchantOaController.exportComprehensiveReport` | MerchantOaController.exportComprehensiveReport → MerchantOaController.getCurrentMerchantId → OaStatsServiceImpl.exportComprehensiveReport | — | — | — | 1 |
| 97 | `GET /api/merchant/oa/stats/dashboard` | `MerchantOaController.getDashboard` | MerchantOaController.getDashboard → MerchantOaController.getCurrentMerchantId → MerchantOaController.getCurrentUserId → 等 7 个方法 | — | — | — | 1 |
| 98 | `POST /api/merchant/oa/approvals` | `MerchantOaController.createApproval` | MerchantOaController.createApproval → MerchantOaController.getCurrentMerchantId → MerchantOaController.getCurrentUserId → 等 4 个方法 | — | — | — | 1 |
| 99 | `GET /api/merchant/oa/approvals` | `MerchantOaController.getApprovals` | MerchantOaController.getApprovals → MerchantOaController.getCurrentMerchantId → MerchantOaController.getCurrentUserId → 等 4 个方法 | — | — | — | 1 |
| 100 | `GET /api/merchant/oa/approvals/{id}` | `MerchantOaController.getApprovalDetail` | MerchantOaController.getApprovalDetail → MerchantOaController.getCurrentUserId → OaApprovalServiceImpl.getApprovalDetail | — | — | — | 1 |
| 101 | `POST /api/merchant/oa/approvals/{id}/approve` | `MerchantOaController.approve` | MerchantOaController.approve → MerchantOaController.getCurrentUserId → OaApprovalServiceImpl.approve | — | — | — | 1 |
| 102 | `POST /api/merchant/oa/approvals/{id}/reject` | `MerchantOaController.reject` | MerchantOaController.reject → MerchantOaController.getCurrentUserId → OaApprovalServiceImpl.reject | — | — | — | 1 |
| 103 | `POST /api/merchant/oa/approvals/{id}/withdraw` | `MerchantOaController.withdraw` | MerchantOaController.withdraw → MerchantOaController.getCurrentUserId → OaApprovalServiceImpl.withdraw | — | — | — | 1 |
| 104 | `GET /api/merchant/oa/approvals/my` | `MerchantOaController.getMyApprovals` | MerchantOaController.getMyApprovals → MerchantOaController.getCurrentMerchantId → MerchantOaController.getCurrentUserId → 等 4 个方法 | — | — | — | 1 |
| 105 | `GET /api/merchant/oa/approvals/pending` | `MerchantOaController.getPendingApprovals` | MerchantOaController.getPendingApprovals → MerchantOaController.getCurrentMerchantId → MerchantOaController.getCurrentUserId → 等 4 个方法 | — | — | — | 1 |
| 106 | `POST /api/merchant/oa/documents` | `MerchantOaController.createDocument` | MerchantOaController.createDocument → MerchantOaController.getCurrentMerchantId → MerchantOaController.getCurrentUserId → 等 4 个方法 | — | — | — | 1 |
| 107 | `GET /api/merchant/oa/documents` | `MerchantOaController.getDocuments` | MerchantOaController.getDocuments → MerchantOaController.getCurrentMerchantId → MerchantOaController.getCurrentUserId → 等 4 个方法 | — | — | — | 1 |
| 108 | `GET /api/merchant/oa/documents/{id}` | `MerchantOaController.getDocumentDetail` | MerchantOaController.getDocumentDetail → MerchantOaController.getCurrentUserId → OaDocumentServiceImpl.getDocumentDetail | — | — | — | 1 |
| 109 | `PUT /api/merchant/oa/documents/{id}` | `MerchantOaController.updateDocument` | MerchantOaController.updateDocument → MerchantOaController.getCurrentUserId → OaDocumentServiceImpl.updateDocument | — | — | — | 1 |
| 110 | `DELETE /api/merchant/oa/documents/{id}` | `MerchantOaController.deleteDocument` | MerchantOaController.deleteDocument → MerchantOaController.getCurrentUserId → OaDocumentServiceImpl.deleteDocument | — | — | — | 1 |
| 111 | `POST /api/merchant/oa/documents/{id}/publish` | `MerchantOaController.publishDocument` | MerchantOaController.publishDocument → MerchantOaController.getCurrentUserId → OaDocumentServiceImpl.publishDocument | — | — | — | 1 |
| 112 | `POST /api/merchant/oa/documents/{id}/read` | `MerchantOaController.readDocument` | MerchantOaController.readDocument → MerchantOaController.getCurrentUserId → OaDocumentServiceImpl.readDocument | — | — | — | 1 |
| 113 | `GET /api/merchant/oa/documents/my` | `MerchantOaController.getMyDocuments` | MerchantOaController.getMyDocuments → MerchantOaController.getCurrentMerchantId → MerchantOaController.getCurrentUserId → 等 4 个方法 | — | — | — | 1 |
| 114 | `POST /api/merchant/oa/meetings` | `MerchantOaController.createMeeting` | MerchantOaController.createMeeting → MerchantOaController.getCurrentMerchantId → MerchantOaController.getCurrentUserId → 等 4 个方法 | — | — | — | 1 |
| 115 | `GET /api/merchant/oa/meetings` | `MerchantOaController.getMeetings` | MerchantOaController.getMeetings → MerchantOaController.getCurrentMerchantId → MerchantOaController.getCurrentUserId → 等 4 个方法 | — | — | — | 1 |
| 116 | `GET /api/merchant/oa/meetings/{id}` | `MerchantOaController.getMeetingDetail` | MerchantOaController.getMeetingDetail → MerchantOaController.getCurrentUserId → OaMeetingServiceImpl.getMeetingDetail | — | — | — | 1 |
| 117 | `PUT /api/merchant/oa/meetings/{id}` | `MerchantOaController.updateMeeting` | MerchantOaController.updateMeeting → MerchantOaController.getCurrentUserId → OaMeetingServiceImpl.updateMeeting | — | — | — | 1 |
| 118 | `DELETE /api/merchant/oa/meetings/{id}` | `MerchantOaController.cancelMeeting` | MerchantOaController.cancelMeeting → MerchantOaController.getCurrentUserId → OaMeetingServiceImpl.cancelMeeting | — | — | — | 1 |
| 119 | `POST /api/merchant/oa/meetings/{id}/minutes` | `MerchantOaController.addMinutes` | MerchantOaController.addMinutes → MerchantOaController.getCurrentUserId → OaMeetingServiceImpl.addMinutes | — | — | — | 1 |
| 120 | `GET /api/merchant/oa/meetings/my` | `MerchantOaController.getMyMeetings` | MerchantOaController.getMyMeetings → MerchantOaController.getCurrentMerchantId → MerchantOaController.getCurrentUserId → 等 4 个方法 | — | — | — | 1 |
| 121 | `POST /api/merchant/oa/tasks` | `MerchantOaController.createTask` | MerchantOaController.createTask → MerchantOaController.getCurrentMerchantId → MerchantOaController.getCurrentUserId → 等 4 个方法 | — | — | — | 1 |
| 122 | `GET /api/merchant/oa/tasks` | `MerchantOaController.getTasks` | MerchantOaController.getTasks → MerchantOaController.getCurrentMerchantId → MerchantOaController.getCurrentUserId → 等 4 个方法 | — | — | — | 1 |
| 123 | `GET /api/merchant/oa/tasks/{id}` | `MerchantOaController.getTaskDetail` | MerchantOaController.getTaskDetail → MerchantOaController.getCurrentUserId → OaTaskServiceImpl.getTaskDetail | — | — | — | 1 |
| 124 | `PUT /api/merchant/oa/tasks/{id}` | `MerchantOaController.updateTask` | MerchantOaController.updateTask → MerchantOaController.getCurrentUserId → OaTaskServiceImpl.assignTask | — | — | — | 1 |
| 125 | `DELETE /api/merchant/oa/tasks/{id}` | `MerchantOaController.cancelTask` | MerchantOaController.cancelTask → MerchantOaController.getCurrentUserId → OaTaskServiceImpl.cancelTask | — | — | — | 1 |
| 126 | `POST /api/merchant/oa/tasks/{id}/progress` | `MerchantOaController.updateProgress` | MerchantOaController.updateProgress → MerchantOaController.getCurrentUserId → OaTaskServiceImpl.updateProgress | — | — | — | 1 |
| 127 | `POST /api/merchant/oa/tasks/{id}/complete` | `MerchantOaController.completeTask` | MerchantOaController.completeTask → MerchantOaController.getCurrentUserId → OaTaskServiceImpl.completeTask | — | — | — | 1 |
| 128 | `GET /api/merchant/oa/tasks/my` | `MerchantOaController.getMyTasks` | MerchantOaController.getMyTasks → MerchantOaController.getCurrentMerchantId → MerchantOaController.getCurrentUserId → 等 4 个方法 | — | — | — | 1 |
| 129 | `POST /api/merchant/oa/materials/upload` | `MerchantOaController.uploadMaterial` | MerchantOaController.uploadMaterial → MerchantOaController.getCurrentMerchantId → MerchantOaController.getCurrentUserId → 等 4 个方法 | — | — | — | 1 |
| 130 | `GET /api/merchant/oa/materials` | `MerchantOaController.getMaterials` | MerchantOaController.getMaterials → MerchantOaController.getCurrentMerchantId → MerchantOaController.getCurrentUserId → 等 5 个方法 | — | — | — | 1 |
| 131 | `GET /api/merchant/oa/materials/{id}` | `MerchantOaController.getMaterialDetail` | MerchantOaController.getMaterialDetail → MerchantOaController.getCurrentUserId → OaMaterialServiceImpl.getMaterialDetail | — | — | — | 1 |
| 132 | `DELETE /api/merchant/oa/materials/{id}` | `MerchantOaController.deleteMaterial` | MerchantOaController.deleteMaterial → MerchantOaController.getCurrentUserId → OaMaterialServiceImpl.deleteMaterial | — | — | — | 1 |
| 133 | `POST /api/merchant/oa/materials/{id}/download` | `MerchantOaController.downloadMaterial` | MerchantOaController.downloadMaterial → MerchantOaController.getCurrentUserId → OaMaterialServiceImpl.downloadMaterial | — | — | — | 1 |
| 134 | `PUT /api/merchant/oa/materials/{id}/permission` | `MerchantOaController.updatePermission` | MerchantOaController.updatePermission → MerchantOaController.getCurrentUserId → OaMaterialServiceImpl.updatePermission | — | — | — | 1 |
| 135 | `GET /api/merchant/oa/materials/my` | `MerchantOaController.getMyMaterials` | MerchantOaController.getMyMaterials → MerchantOaController.getCurrentMerchantId → MerchantOaController.getCurrentUserId → 等 4 个方法 | — | — | — | 1 |
| 136 | `GET /api/merchant/oa/reminders` | `MerchantOaController.getReminders` | MerchantOaController.getReminders → MerchantOaController.getCurrentUserId → OaReminderServiceImpl.getMyReminders | — | — | — | 1 |
| 137 | `GET /api/merchant/oa/reminders/unread-count` | `MerchantOaController.getUnreadCount` | MerchantOaController.getUnreadCount → MerchantOaController.getCurrentUserId → OaReminderServiceImpl.getUnreadCount | — | — | — | 1 |
| 138 | `POST /api/merchant/oa/reminders/{id}/read` | `MerchantOaController.markAsRead` | MerchantOaController.markAsRead → MerchantOaController.getCurrentUserId → OaReminderServiceImpl.markAsRead | — | — | — | 1 |
| 139 | `DELETE /api/merchant/oa/reminders/read` | `MerchantOaController.clearReadReminders` | MerchantOaController.clearReadReminders → MerchantOaController.getCurrentUserId → OaReminderServiceImpl.clearReadReminders | — | — | — | 1 |
| 140 | `POST /api/merchant/oa/reminders/test` | `MerchantOaController.generateTestReminders` | MerchantOaController.generateTestReminders → MerchantOaController.getCurrentUserId → OaReminderTestUtil.generateTestReminders → 等 7 个方法 → OaReminderMapper.insert[INSERT] | oa_reminder | — | DB写 | 1 |

## 4. 逐接口调用链明细

### 1. `POST /api/admin/oa/approval/process` — 创建审批流程：创建新的审批流程定义，包含流程名称、类型、节点配置等

- **接口标识**：`POST /api/admin/oa/approval/process`（Controller：`OaApprovalController.createProcess`，`src/main/java/com/petshop/controller/admin/OaApprovalController.java:56`；方法头行 `57`）
- **模块/用途**：`oa`；创建审批流程：创建新的审批流程定义，包含流程名称、类型、节点配置等
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `OaApprovalController.createProcess`（`src/main/java/com/petshop/controller/admin/OaApprovalController.java:57`）
  - `OaApprovalProcessServiceImpl.createProcess`（`src/main/java/com/petshop/service/impl/OaApprovalProcessServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaApprovalController.createProcess` → `OaApprovalProcessServiceImpl.createProcess` [遗留核心业务]（OaApprovalController:59）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaApprovalProcessServiceImpl.createProcess`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Valid。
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
  - Controller 返回（第 60 行）：`return ResponseEntity.ok(ApiResponse.success(processId));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer processId = processService.createProcess(request, 0);
        return ResponseEntity.ok(ApiResponse.success(processId));
```

`OaApprovalProcessServiceImpl.createProcess`（`src/main/java/com/petshop/service/impl/OaApprovalProcessServiceImpl.java:19`；方法体共 1 行）：

```java
        return 0;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaApprovalProcessServiceImpl.createProcess），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 2. `PUT /api/admin/oa/approval/process/{id}` — 更新审批流程：更新审批流程定义信息，包括流程名称、节点配置等

- **接口标识**：`PUT /api/admin/oa/approval/process/{id}`（Controller：`OaApprovalController.updateProcess`，`src/main/java/com/petshop/controller/admin/OaApprovalController.java:71`；方法头行 `72`）
- **模块/用途**：`oa`；更新审批流程：更新审批流程定义信息，包括流程名称、节点配置等
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `OaApprovalController.updateProcess`（`src/main/java/com/petshop/controller/admin/OaApprovalController.java:72`）
  - `OaApprovalProcessServiceImpl.updateProcess`（`src/main/java/com/petshop/service/impl/OaApprovalProcessServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaApprovalController.updateProcess` → `OaApprovalProcessServiceImpl.updateProcess` [遗留核心业务]（OaApprovalController:75）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaApprovalProcessServiceImpl.updateProcess`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Valid。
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
  - Controller 返回（第 76 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = processService.updateProcess(id, request, 0);
        return ResponseEntity.ok(ApiResponse.success(result));
```

`OaApprovalProcessServiceImpl.updateProcess`（`src/main/java/com/petshop/service/impl/OaApprovalProcessServiceImpl.java:24`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaApprovalProcessServiceImpl.updateProcess），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 3. `DELETE /api/admin/oa/approval/process/{id}` — 删除审批流程：删除审批流程定义，谨慎操作

- **接口标识**：`DELETE /api/admin/oa/approval/process/{id}`（Controller：`OaApprovalController.deleteProcess`，`src/main/java/com/petshop/controller/admin/OaApprovalController.java:86`；方法头行 `87`）
- **模块/用途**：`oa`；删除审批流程：删除审批流程定义，谨慎操作
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `OaApprovalController.deleteProcess`（`src/main/java/com/petshop/controller/admin/OaApprovalController.java:87`）
  - `OaApprovalProcessServiceImpl.deleteProcess`（`src/main/java/com/petshop/service/impl/OaApprovalProcessServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaApprovalController.deleteProcess` → `OaApprovalProcessServiceImpl.deleteProcess` [遗留核心业务]（OaApprovalController:89）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaApprovalProcessServiceImpl.deleteProcess`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 90 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = processService.deleteProcess(id);
        return ResponseEntity.ok(ApiResponse.success(result));
```

`OaApprovalProcessServiceImpl.deleteProcess`（`src/main/java/com/petshop/service/impl/OaApprovalProcessServiceImpl.java:29`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaApprovalProcessServiceImpl.deleteProcess），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 4. `GET /api/admin/oa/approval/process/list` — 获取审批流程列表：获取审批流程定义列表，支持按类型和状态筛选

- **接口标识**：`GET /api/admin/oa/approval/process/list`（Controller：`OaApprovalController.getProcessList`，`src/main/java/com/petshop/controller/admin/OaApprovalController.java:101`；方法头行 `102`）
- **模块/用途**：`oa`；获取审批流程列表：获取审批流程定义列表，支持按类型和状态筛选
- **返回类型**：`ResponseEntity<ApiResponse<List<ApprovalProcessDTO>>>`

**主要调用链**

- `OaApprovalController.getProcessList`（`src/main/java/com/petshop/controller/admin/OaApprovalController.java:102`）
  - `OaApprovalProcessServiceImpl.getAllActiveProcesses`（`src/main/java/com/petshop/service/impl/OaApprovalProcessServiceImpl.java:44`）
  - `OaApprovalProcessServiceImpl.getProcessesByType`（`src/main/java/com/petshop/service/impl/OaApprovalProcessServiceImpl.java:39`）
  - `OaApprovalProcessServiceImpl.getAllProcesses`（`src/main/java/com/petshop/service/impl/OaApprovalProcessServiceImpl.java:49`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaApprovalController.getProcessList` → `OaApprovalProcessServiceImpl.getAllActiveProcesses` [遗留核心业务]（OaApprovalController:107）；`OaApprovalController.getProcessList` → `OaApprovalProcessServiceImpl.getProcessesByType` [遗留核心业务]（OaApprovalController:109）；`OaApprovalController.getProcessList` → `OaApprovalProcessServiceImpl.getAllProcesses` [遗留核心业务]（OaApprovalController:111）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaApprovalProcessServiceImpl.getAllActiveProcesses`、`OaApprovalProcessServiceImpl.getProcessesByType`、`OaApprovalProcessServiceImpl.getAllProcesses`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `OaApprovalController.getProcessList:106` `active != null && active` → `processes = processService.getAllActiveProcesses()`
  - [分支] `OaApprovalController.getProcessList:108` `type != null` → `processes = processService.getProcessesByType(type)`
  - [分支] `OaApprovalController.getProcessList:110` `else（前面条件均不满足）` → `processes = processService.getAllProcesses()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 113 行）：`return ResponseEntity.ok(ApiResponse.success(processes));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<ApprovalProcessDTO> processes;
        if (active != null && active) {
            processes = processService.getAllActiveProcesses();
        } else if (type != null) {
            processes = processService.getProcessesByType(type);
        } else {
            processes = processService.getAllProcesses();
        }
        return ResponseEntity.ok(ApiResponse.success(processes));
```

`OaApprovalProcessServiceImpl.getAllActiveProcesses`（`src/main/java/com/petshop/service/impl/OaApprovalProcessServiceImpl.java:44`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 2 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaApprovalProcessServiceImpl.getAllActiveProcesses、OaApprovalProcessServiceImpl.getProcessesByType、OaApprovalProcessServiceImpl.getAllProcesses），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 5. `POST /api/admin/oa/approval/instance` — 创建审批流程：发起新的审批流程，创建审批实例

- **接口标识**：`POST /api/admin/oa/approval/instance`（Controller：`OaApprovalController.createInstance`，`src/main/java/com/petshop/controller/admin/OaApprovalController.java:125`；方法头行 `126`）
- **模块/用途**：`oa`；创建审批流程：发起新的审批流程，创建审批实例
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `OaApprovalController.createInstance`（`src/main/java/com/petshop/controller/admin/OaApprovalController.java:126`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Valid。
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
  - Controller 返回（第 129 行）：`return ResponseEntity.ok(ApiResponse.success(0));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ResponseEntity.ok(ApiResponse.success(0));
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 6. `GET /api/admin/oa/approval/instance/list` — 获取审批实例列表：获取审批流程实例列表，支持按状态和类型筛选

- **接口标识**：`GET /api/admin/oa/approval/instance/list`（Controller：`OaApprovalController.getInstanceList`，`src/main/java/com/petshop/controller/admin/OaApprovalController.java:140`；方法头行 `141`）
- **模块/用途**：`oa`；获取审批实例列表：获取审批流程实例列表，支持按状态和类型筛选
- **返回类型**：`ResponseEntity<ApiResponse<List<ApprovalInstanceDTO>>>`

**主要调用链**

- `OaApprovalController.getInstanceList`（`src/main/java/com/petshop/controller/admin/OaApprovalController.java:141`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 146 行）：`return ResponseEntity.ok(ApiResponse.success(instances));`
  - 组装/转换：`OaApprovalController.getInstanceList` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<ApprovalInstanceDTO> instances = new ArrayList<>();
        return ResponseEntity.ok(ApiResponse.success(instances));
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 7. `POST /api/admin/oa/approval/action/approve` — 审批通过：对审批实例进行审批通过操作

- **接口标识**：`POST /api/admin/oa/approval/action/approve`（Controller：`OaApprovalController.approve`，`src/main/java/com/petshop/controller/admin/OaApprovalController.java:158`；方法头行 `159`）
- **模块/用途**：`oa`；审批通过：对审批实例进行审批通过操作
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `OaApprovalController.approve`（`src/main/java/com/petshop/controller/admin/OaApprovalController.java:159`）
  - `OaApprovalInstanceServiceImpl.approve`（`src/main/java/com/petshop/service/impl/OaApprovalInstanceServiceImpl.java:45`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaApprovalController.approve` → `OaApprovalInstanceServiceImpl.approve` [遗留核心业务]（OaApprovalController:161）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaApprovalInstanceServiceImpl.approve`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；actionDTO: @Valid。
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
  - Controller 返回（第 162 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = instanceService.approve(actionDTO.getApprovalId(), 0, actionDTO.getOpinion());
        return ResponseEntity.ok(ApiResponse.success(result));
```

`OaApprovalInstanceServiceImpl.approve`（`src/main/java/com/petshop/service/impl/OaApprovalInstanceServiceImpl.java:45`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaApprovalInstanceServiceImpl.approve），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 8. `POST /api/admin/oa/approval/action/reject` — 审批拒绝：对审批实例进行审批拒绝操作

- **接口标识**：`POST /api/admin/oa/approval/action/reject`（Controller：`OaApprovalController.reject`，`src/main/java/com/petshop/controller/admin/OaApprovalController.java:172`；方法头行 `173`）
- **模块/用途**：`oa`；审批拒绝：对审批实例进行审批拒绝操作
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `OaApprovalController.reject`（`src/main/java/com/petshop/controller/admin/OaApprovalController.java:173`）
  - `OaApprovalInstanceServiceImpl.reject`（`src/main/java/com/petshop/service/impl/OaApprovalInstanceServiceImpl.java:50`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaApprovalController.reject` → `OaApprovalInstanceServiceImpl.reject` [遗留核心业务]（OaApprovalController:175）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaApprovalInstanceServiceImpl.reject`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；actionDTO: @Valid。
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
  - Controller 返回（第 176 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = instanceService.reject(actionDTO.getApprovalId(), 0, actionDTO.getOpinion());
        return ResponseEntity.ok(ApiResponse.success(result));
```

`OaApprovalInstanceServiceImpl.reject`（`src/main/java/com/petshop/service/impl/OaApprovalInstanceServiceImpl.java:50`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaApprovalInstanceServiceImpl.reject），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 9. `GET /api/admin/oa/approval/todo` — 我的待办：获取当前用户待审批的审批实例列表

- **接口标识**：`GET /api/admin/oa/approval/todo`（Controller：`OaApprovalController.getTodoList`，`src/main/java/com/petshop/controller/admin/OaApprovalController.java:187`；方法头行 `188`）
- **模块/用途**：`oa`；我的待办：获取当前用户待审批的审批实例列表
- **返回类型**：`ResponseEntity<ApiResponse<List<ApprovalInstanceDTO>>>`

**主要调用链**

- `OaApprovalController.getTodoList`（`src/main/java/com/petshop/controller/admin/OaApprovalController.java:188`）
  - `OaApprovalInstanceServiceImpl.getPendingInstancesForUser`（`src/main/java/com/petshop/service/impl/OaApprovalInstanceServiceImpl.java:30`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaApprovalController.getTodoList` → `OaApprovalInstanceServiceImpl.getPendingInstancesForUser` [遗留核心业务]（OaApprovalController:189）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaApprovalInstanceServiceImpl.getPendingInstancesForUser`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 190 行）：`return ResponseEntity.ok(ApiResponse.success(instances));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<ApprovalInstanceDTO> instances = instanceService.getPendingInstancesForUser(0);
        return ResponseEntity.ok(ApiResponse.success(instances));
```

`OaApprovalInstanceServiceImpl.getPendingInstancesForUser`（`src/main/java/com/petshop/service/impl/OaApprovalInstanceServiceImpl.java:30`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaApprovalInstanceServiceImpl.getPendingInstancesForUser），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 10. `GET /api/admin/oa/approval/done` — 我的已办：获取当前用户已审批的审批实例列表

- **接口标识**：`GET /api/admin/oa/approval/done`（Controller：`OaApprovalController.getDoneList`，`src/main/java/com/petshop/controller/admin/OaApprovalController.java:199`；方法头行 `200`）
- **模块/用途**：`oa`；我的已办：获取当前用户已审批的审批实例列表
- **返回类型**：`ResponseEntity<ApiResponse<List<ApprovalInstanceDTO>>>`

**主要调用链**

- `OaApprovalController.getDoneList`（`src/main/java/com/petshop/controller/admin/OaApprovalController.java:200`）
  - `OaApprovalInstanceServiceImpl.getMyInstances`（`src/main/java/com/petshop/service/impl/OaApprovalInstanceServiceImpl.java:35`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaApprovalController.getDoneList` → `OaApprovalInstanceServiceImpl.getMyInstances` [遗留核心业务]（OaApprovalController:201）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaApprovalInstanceServiceImpl.getMyInstances`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 202 行）：`return ResponseEntity.ok(ApiResponse.success(instances));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<ApprovalInstanceDTO> instances = instanceService.getMyInstances(0);
        return ResponseEntity.ok(ApiResponse.success(instances));
```

`OaApprovalInstanceServiceImpl.getMyInstances`（`src/main/java/com/petshop/service/impl/OaApprovalInstanceServiceImpl.java:35`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaApprovalInstanceServiceImpl.getMyInstances），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 11. `GET /api/admin/oa/approval/stats` — 获取审批统计：获取当前用户的审批统计信息，包括待办、已办数量等

- **接口标识**：`GET /api/admin/oa/approval/stats`（Controller：`OaApprovalController.getApprovalStats`，`src/main/java/com/petshop/controller/admin/OaApprovalController.java:213`；方法头行 `214`）
- **模块/用途**：`oa`；获取审批统计：获取当前用户的审批统计信息，包括待办、已办数量等
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `OaApprovalController.getApprovalStats`（`src/main/java/com/petshop/controller/admin/OaApprovalController.java:214`）
  - `OaApprovalInstanceServiceImpl.getApprovalStats`（`src/main/java/com/petshop/service/impl/OaApprovalInstanceServiceImpl.java:85`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaApprovalController.getApprovalStats` → `OaApprovalInstanceServiceImpl.getApprovalStats` [遗留核心业务]（OaApprovalController:215）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaApprovalInstanceServiceImpl.getApprovalStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 220 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - 组装/转换：`OaApprovalController.getApprovalStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        int[] stats = instanceService.getApprovalStats(0);
        Map<String, Object> result = new HashMap<>();
        result.put("pendingCount", stats[0]);
        result.put("approvedCount", stats[1]);
        result.put("createdCount", stats[2]);
        return ResponseEntity.ok(ApiResponse.success(result));
```

`OaApprovalInstanceServiceImpl.getApprovalStats`（`src/main/java/com/petshop/service/impl/OaApprovalInstanceServiceImpl.java:85`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaApprovalInstanceServiceImpl.getApprovalStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 12. `POST /api/admin/oa/document` — 创建公文：创建新的公文，状态默认为草稿

- **接口标识**：`POST /api/admin/oa/document`（Controller：`OaDocumentController.createDocument`，`src/main/java/com/petshop/controller/admin/OaDocumentController.java:50`；方法头行 `51`）
- **模块/用途**：`oa`；创建公文：创建新的公文，状态默认为草稿
- **返回类型**：`ResponseEntity<ApiResponse<Long>>`

**主要调用链**

- `OaDocumentController.createDocument`（`src/main/java/com/petshop/controller/admin/OaDocumentController.java:51`）
  - `OaDocumentServiceImpl.createDocument`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:18`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaDocumentController.createDocument` → `OaDocumentServiceImpl.createDocument` [遗留核心业务]（OaDocumentController:53）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaDocumentServiceImpl.createDocument`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Valid。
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
  - Controller 返回（第 54 行）：`return ResponseEntity.ok(ApiResponse.<Long>success("公文创建成功", documentId));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long documentId = documentService.createDocument(request, 0L, 0L);
        return ResponseEntity.ok(ApiResponse.<Long>success("公文创建成功", documentId));
```

`OaDocumentServiceImpl.createDocument`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:18`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaDocumentServiceImpl.createDocument），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 13. `PUT /api/admin/oa/document/{id}` — 更新公文：更新公文信息，只能更新草稿状态的公文

- **接口标识**：`PUT /api/admin/oa/document/{id}`（Controller：`OaDocumentController.updateDocument`，`src/main/java/com/petshop/controller/admin/OaDocumentController.java:65`；方法头行 `66`）
- **模块/用途**：`oa`；更新公文：更新公文信息，只能更新草稿状态的公文
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `OaDocumentController.updateDocument`（`src/main/java/com/petshop/controller/admin/OaDocumentController.java:66`）
  - `OaDocumentServiceImpl.updateDocument`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaDocumentController.updateDocument` → `OaDocumentServiceImpl.updateDocument` [遗留核心业务]（OaDocumentController:69）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaDocumentServiceImpl.updateDocument`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Valid。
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
  - Controller 返回（第 70 行）：`return ResponseEntity.ok(ApiResponse.success("公文更新成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = documentService.updateDocument(id.longValue(), request, 0L);
        return ResponseEntity.ok(ApiResponse.success("公文更新成功", result));
```

`OaDocumentServiceImpl.updateDocument`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:19`；方法体共 1 行）：

```java
 return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaDocumentServiceImpl.updateDocument），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 14. `DELETE /api/admin/oa/document/{id}` — 删除公文：删除公文，只能删除自己创建的公文

- **接口标识**：`DELETE /api/admin/oa/document/{id}`（Controller：`OaDocumentController.deleteDocument`，`src/main/java/com/petshop/controller/admin/OaDocumentController.java:80`；方法头行 `81`）
- **模块/用途**：`oa`；删除公文：删除公文，只能删除自己创建的公文
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `OaDocumentController.deleteDocument`（`src/main/java/com/petshop/controller/admin/OaDocumentController.java:81`）
  - `OaDocumentServiceImpl.deleteDocument`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaDocumentController.deleteDocument` → `OaDocumentServiceImpl.deleteDocument` [遗留核心业务]（OaDocumentController:83）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaDocumentServiceImpl.deleteDocument`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 84 行）：`return ResponseEntity.ok(ApiResponse.success("公文删除成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = documentService.deleteDocument(id.longValue(), 0L);
        return ResponseEntity.ok(ApiResponse.success("公文删除成功", result));
```

`OaDocumentServiceImpl.deleteDocument`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:21`；方法体共 1 行）：

```java
 return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaDocumentServiceImpl.deleteDocument），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 15. `POST /api/admin/oa/document/{id}/publish` — 发布公文：发布草稿状态的公文，发布后所有人可见

- **接口标识**：`POST /api/admin/oa/document/{id}/publish`（Controller：`OaDocumentController.publishDocument`，`src/main/java/com/petshop/controller/admin/OaDocumentController.java:94`；方法头行 `95`）
- **模块/用途**：`oa`；发布公文：发布草稿状态的公文，发布后所有人可见
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `OaDocumentController.publishDocument`（`src/main/java/com/petshop/controller/admin/OaDocumentController.java:95`）
  - `OaDocumentServiceImpl.publishDocument`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaDocumentController.publishDocument` → `OaDocumentServiceImpl.publishDocument` [遗留核心业务]（OaDocumentController:97）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaDocumentServiceImpl.publishDocument`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 98 行）：`return ResponseEntity.ok(ApiResponse.success("公文发布成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = documentService.publishDocument(id.longValue(), 0L);
        return ResponseEntity.ok(ApiResponse.success("公文发布成功", result));
```

`OaDocumentServiceImpl.publishDocument`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:20`；方法体共 1 行）：

```java
 return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaDocumentServiceImpl.publishDocument），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 16. `GET /api/admin/oa/document/{id}` — 获取公文详情：根据公文 ID 获取公文详细信息

- **接口标识**：`GET /api/admin/oa/document/{id}`（Controller：`OaDocumentController.getDocumentDetail`，`src/main/java/com/petshop/controller/admin/OaDocumentController.java:108`；方法头行 `109`）
- **模块/用途**：`oa`；获取公文详情：根据公文 ID 获取公文详细信息
- **返回类型**：`ResponseEntity<ApiResponse<OaDocumentDTO>>`

**主要调用链**

- `OaDocumentController.getDocumentDetail`（`src/main/java/com/petshop/controller/admin/OaDocumentController.java:109`）
  - `OaDocumentServiceImpl.getDocumentDetail`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaDocumentController.getDocumentDetail` → `OaDocumentServiceImpl.getDocumentDetail` [遗留核心业务]（OaDocumentController:111）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaDocumentServiceImpl.getDocumentDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 112 行）：`return ResponseEntity.ok(ApiResponse.success(document));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        OaDocumentDTO document = documentService.getDocumentDetail(id.longValue(), 0L);
        return ResponseEntity.ok(ApiResponse.success(document));
```

`OaDocumentServiceImpl.getDocumentDetail`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:26`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaDocumentServiceImpl.getDocumentDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 17. `GET /api/admin/oa/document/list` — 获取公文列表：获取公文列表，支持状态、类型、关键字、日期范围筛选

- **接口标识**：`GET /api/admin/oa/document/list`（Controller：`OaDocumentController.getDocumentList`，`src/main/java/com/petshop/controller/admin/OaDocumentController.java:126`；方法头行 `127`）
- **模块/用途**：`oa`；获取公文列表：获取公文列表，支持状态、类型、关键字、日期范围筛选
- **返回类型**：`ResponseEntity<ApiResponse<List<OaDocumentDTO>>>`

**主要调用链**

- `OaDocumentController.getDocumentList`（`src/main/java/com/petshop/controller/admin/OaDocumentController.java:127`）
  - `OaDocumentServiceImpl.getDocumentList`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaDocumentController.getDocumentList` → `OaDocumentServiceImpl.getDocumentList` [遗留核心业务]（OaDocumentController:133）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaDocumentServiceImpl.getDocumentList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 134 行）：`return ResponseEntity.ok(ApiResponse.success(documents));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<OaDocumentDTO> documents = documentService.getDocumentList(status, type, keyword, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success(documents));
```

`OaDocumentServiceImpl.getDocumentList`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:31`；方法体共 1 行）：

```java
 return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaDocumentServiceImpl.getDocumentList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 18. `POST /api/admin/oa/document/{id}/read` — 阅读公文：标记公文为已读，记录阅读时间

- **接口标识**：`POST /api/admin/oa/document/{id}/read`（Controller：`OaDocumentController.readDocument`，`src/main/java/com/petshop/controller/admin/OaDocumentController.java:146`；方法头行 `147`）
- **模块/用途**：`oa`；阅读公文：标记公文为已读，记录阅读时间
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `OaDocumentController.readDocument`（`src/main/java/com/petshop/controller/admin/OaDocumentController.java:147`）
  - `OaDocumentServiceImpl.readDocument`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:22`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaDocumentController.readDocument` → `OaDocumentServiceImpl.readDocument` [遗留核心业务]（OaDocumentController:149）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaDocumentServiceImpl.readDocument`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 150 行）：`return ResponseEntity.ok(ApiResponse.success("阅读成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = documentService.readDocument(id.longValue(), 0L);
        return ResponseEntity.ok(ApiResponse.success("阅读成功", result));
```

`OaDocumentServiceImpl.readDocument`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:22`；方法体共 1 行）：

```java
 return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaDocumentServiceImpl.readDocument），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 19. `POST /api/admin/oa/document/{id}/confirm` — 确认公文：确认已阅读的公文，仅对需要确认的公文有效

- **接口标识**：`POST /api/admin/oa/document/{id}/confirm`（Controller：`OaDocumentController.confirmDocument`，`src/main/java/com/petshop/controller/admin/OaDocumentController.java:160`；方法头行 `161`）
- **模块/用途**：`oa`；确认公文：确认已阅读的公文，仅对需要确认的公文有效
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `OaDocumentController.confirmDocument`（`src/main/java/com/petshop/controller/admin/OaDocumentController.java:161`）
  - `OaDocumentServiceImpl.confirmDocument`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:23`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaDocumentController.confirmDocument` → `OaDocumentServiceImpl.confirmDocument` [遗留核心业务]（OaDocumentController:163）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaDocumentServiceImpl.confirmDocument`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 164 行）：`return ResponseEntity.ok(ApiResponse.success("确认成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = documentService.confirmDocument(id.longValue(), 0L);
        return ResponseEntity.ok(ApiResponse.success("确认成功", result));
```

`OaDocumentServiceImpl.confirmDocument`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:23`；方法体共 1 行）：

```java
 return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaDocumentServiceImpl.confirmDocument），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 20. `GET /api/admin/oa/document/{id}/reads` — 获取阅读记录：获取公文的阅读记录列表，支持按确认状态筛选

- **接口标识**：`GET /api/admin/oa/document/{id}/reads`（Controller：`OaDocumentController.getDocumentReads`，`src/main/java/com/petshop/controller/admin/OaDocumentController.java:175`；方法头行 `176`）
- **模块/用途**：`oa`；获取阅读记录：获取公文的阅读记录列表，支持按确认状态筛选
- **返回类型**：`ResponseEntity<ApiResponse<List<DocumentReadDTO>>>`

**主要调用链**

- `OaDocumentController.getDocumentReads`（`src/main/java/com/petshop/controller/admin/OaDocumentController.java:176`）
  - `OaDocumentServiceImpl.getDocumentReads`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:32`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaDocumentController.getDocumentReads` → `OaDocumentServiceImpl.getDocumentReads` [遗留核心业务]（OaDocumentController:179）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaDocumentServiceImpl.getDocumentReads`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 180 行）：`return ResponseEntity.ok(ApiResponse.success(reads));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<DocumentReadDTO> reads = documentService.getDocumentReads(id.longValue(), confirmed);
        return ResponseEntity.ok(ApiResponse.success(reads));
```

`OaDocumentServiceImpl.getDocumentReads`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:32`；方法体共 1 行）：

```java
 return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaDocumentServiceImpl.getDocumentReads），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 21. `GET /api/admin/oa/document/{id}/stats` — 获取公文统计：获取单篇公文的统计信息，包括阅读人数、确认人数等

- **接口标识**：`GET /api/admin/oa/document/{id}/stats`（Controller：`OaDocumentController.getDocumentStats`，`src/main/java/com/petshop/controller/admin/OaDocumentController.java:190`；方法头行 `191`）
- **模块/用途**：`oa`；获取公文统计：获取单篇公文的统计信息，包括阅读人数、确认人数等
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `OaDocumentController.getDocumentStats`（`src/main/java/com/petshop/controller/admin/OaDocumentController.java:191`）
  - `OaDocumentServiceImpl.getReadCount`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:27`）
  - `OaDocumentServiceImpl.getConfirmationCount`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:28`）
  - `OaDocumentServiceImpl.getUnconfirmedCount`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaDocumentController.getDocumentStats` → `OaDocumentServiceImpl.getReadCount` [遗留核心业务]（OaDocumentController:194）；`OaDocumentController.getDocumentStats` → `OaDocumentServiceImpl.getConfirmationCount` [遗留核心业务]（OaDocumentController:195）；`OaDocumentController.getDocumentStats` → `OaDocumentServiceImpl.getUnconfirmedCount` [遗留核心业务]（OaDocumentController:196）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaDocumentServiceImpl.getReadCount`、`OaDocumentServiceImpl.getConfirmationCount`、`OaDocumentServiceImpl.getUnconfirmedCount`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 197 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：`OaDocumentController.getDocumentStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> stats = new HashMap<>();
        stats.put("readCount", documentService.getReadCount(id.longValue()));
        stats.put("confirmCount", documentService.getConfirmationCount(id.longValue()));
        stats.put("unconfirmedCount", documentService.getUnconfirmedCount(id.longValue()));
        return ResponseEntity.ok(ApiResponse.success(stats));
```

`OaDocumentServiceImpl.getReadCount`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:27`；方法体共 1 行）：

```java
 return 0;
```

> 另有 2 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaDocumentServiceImpl.getReadCount、OaDocumentServiceImpl.getConfirmationCount、OaDocumentServiceImpl.getUnconfirmedCount），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 22. `GET /api/admin/oa/document/stats/overview` — 公文概览统计：获取公文整体统计数据，包括总数、发布数、阅读数等

- **接口标识**：`GET /api/admin/oa/document/stats/overview`（Controller：`OaDocumentController.getOverviewStats`，`src/main/java/com/petshop/controller/admin/OaDocumentController.java:208`；方法头行 `209`）
- **模块/用途**：`oa`；公文概览统计：获取公文整体统计数据，包括总数、发布数、阅读数等
- **返回类型**：`ResponseEntity<ApiResponse<DocumentStatsDTO>>`

**主要调用链**

- `OaDocumentController.getOverviewStats`（`src/main/java/com/petshop/controller/admin/OaDocumentController.java:209`）
  - `OaDocumentServiceImpl.getOverviewStats`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:34`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaDocumentController.getOverviewStats` → `OaDocumentServiceImpl.getOverviewStats` [遗留核心业务]（OaDocumentController:210）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaDocumentServiceImpl.getOverviewStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 211 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        DocumentStatsDTO stats = documentService.getOverviewStats();
        return ResponseEntity.ok(ApiResponse.success(stats));
```

`OaDocumentServiceImpl.getOverviewStats`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:34`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaDocumentServiceImpl.getOverviewStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 23. `GET /api/admin/oa/document/stats/trend` — 公文趋势统计：获取公文发布和阅读的趋势数据，支持按日、周、月统计

- **接口标识**：`GET /api/admin/oa/document/stats/trend`（Controller：`OaDocumentController.getTrendStats`，`src/main/java/com/petshop/controller/admin/OaDocumentController.java:223`；方法头行 `224`）
- **模块/用途**：`oa`；公文趋势统计：获取公文发布和阅读的趋势数据，支持按日、周、月统计
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `OaDocumentController.getTrendStats`（`src/main/java/com/petshop/controller/admin/OaDocumentController.java:224`）
  - `OaDocumentServiceImpl.getTrendStats`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:35`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaDocumentController.getTrendStats` → `OaDocumentServiceImpl.getTrendStats` [遗留核心业务]（OaDocumentController:229）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaDocumentServiceImpl.getTrendStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 230 行）：`return ResponseEntity.ok(ApiResponse.success(trendStats));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> trendStats = documentService.getTrendStats(startDate, endDate, type);
        return ResponseEntity.ok(ApiResponse.success(trendStats));
```

`OaDocumentServiceImpl.getTrendStats`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:35`；方法体共 1 行）：

```java
 return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaDocumentServiceImpl.getTrendStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 24. `POST /api/admin/oa/material/category` — 创建资料分类：创建新的资料分类，包含分类名称、父级分类、图标等信息

- **接口标识**：`POST /api/admin/oa/material/category`（Controller：`OaMaterialController.createMaterialCategory`，`src/main/java/com/petshop/controller/admin/OaMaterialController.java:51`；方法头行 `52`）
- **模块/用途**：`oa`；创建资料分类：创建新的资料分类，包含分类名称、父级分类、图标等信息
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `OaMaterialController.createMaterialCategory`（`src/main/java/com/petshop/controller/admin/OaMaterialController.java:52`）
  - `OaMaterialCategoryServiceImpl.createCategory`（`src/main/java/com/petshop/service/impl/OaMaterialCategoryServiceImpl.java:17`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaMaterialController.createMaterialCategory` → `OaMaterialCategoryServiceImpl.createCategory` [遗留核心业务]（OaMaterialController:54）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMaterialCategoryServiceImpl.createCategory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；dto: @Valid。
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
  - Controller 返回（第 57 行）：`return ResponseEntity.ok(ApiResponse.success("资料分类创建成功", categoryId));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer categoryId = materialCategoryService.createCategory(
            dto.getCategoryName(), dto.getParentId(), dto.getIcon(),
            dto.getDescription(), dto.getSort()).intValue();
        return ResponseEntity.ok(ApiResponse.success("资料分类创建成功", categoryId));
```

`OaMaterialCategoryServiceImpl.createCategory`（`src/main/java/com/petshop/service/impl/OaMaterialCategoryServiceImpl.java:17`；方法体共 1 行）：

```java
        return 0L;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMaterialCategoryServiceImpl.createCategory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 25. `GET /api/admin/oa/material/category/tree` — 获取资料分类树：获取所有启用的资料分类，以树形结构返回

- **接口标识**：`GET /api/admin/oa/material/category/tree`（Controller：`OaMaterialController.getMaterialCategoryTree`，`src/main/java/com/petshop/controller/admin/OaMaterialController.java:66`；方法头行 `67`）
- **模块/用途**：`oa`；获取资料分类树：获取所有启用的资料分类，以树形结构返回
- **返回类型**：`ResponseEntity<ApiResponse<List<MaterialCategoryDTO>>>`

**主要调用链**

- `OaMaterialController.getMaterialCategoryTree`（`src/main/java/com/petshop/controller/admin/OaMaterialController.java:67`）
  - `OaMaterialCategoryServiceImpl.getActiveCategoryTree`（`src/main/java/com/petshop/service/impl/OaMaterialCategoryServiceImpl.java:32`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaMaterialController.getMaterialCategoryTree` → `OaMaterialCategoryServiceImpl.getActiveCategoryTree` [遗留核心业务]（OaMaterialController:68）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMaterialCategoryServiceImpl.getActiveCategoryTree`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 78 行）：`return dto;`
  - Controller 返回（第 81 行）：`return ResponseEntity.ok(ApiResponse.success(categories));`
  - 组装/转换：`OaMaterialController.getMaterialCategoryTree` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<MaterialCategoryDTO> categories = materialCategoryService.getActiveCategoryTree()
            .stream()
            .map(category -> {
                MaterialCategoryDTO dto = new MaterialCategoryDTO();
                dto.setId(category.getId());
                dto.setCategoryName(category.getName());
                dto.setParentId(category.getParentId());
                dto.setIcon(category.getIcon());
                dto.setDescription(category.getDescription());
                dto.setSort(category.getSortOrder());
                return dto;
            })
            .toList();
        return ResponseEntity.ok(ApiResponse.success(categories));
```

`OaMaterialCategoryServiceImpl.getActiveCategoryTree`（`src/main/java/com/petshop/service/impl/OaMaterialCategoryServiceImpl.java:32`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMaterialCategoryServiceImpl.getActiveCategoryTree），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 26. `POST /api/admin/oa/material/upload` — 上传资料：上传资料文件，支持多种文件格式

- **接口标识**：`POST /api/admin/oa/material/upload`（Controller：`OaMaterialController.uploadMaterial`，`src/main/java/com/petshop/controller/admin/OaMaterialController.java:97`；方法头行 `98`）
- **模块/用途**：`oa`；上传资料：上传资料文件，支持多种文件格式
- **返回类型**：`ResponseEntity<ApiResponse<Long>>`

**主要调用链**

- `OaMaterialController.uploadMaterial`（`src/main/java/com/petshop/controller/admin/OaMaterialController.java:98`）
  - `OaMaterialServiceImpl.uploadMaterial`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaMaterialController.uploadMaterial` → `OaMaterialServiceImpl.uploadMaterial` [遗留核心业务]（OaMaterialController:111）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMaterialServiceImpl.uploadMaterial`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 113 行）：`return ResponseEntity.ok(ApiResponse.success("资料上传成功", materialId));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        MaterialUploadDTO uploadDTO = new MaterialUploadDTO();
        uploadDTO.setTitle(title);
        uploadDTO.setDescription(description);
        uploadDTO.setCategoryId(category);
        uploadDTO.setVisibility(isPublic ? 2 : 0);

        Long materialId = materialService.uploadMaterial(file, title, description,
            isPublic ? "public" : "private", 0L, 0L);
        return ResponseEntity.ok(ApiResponse.success("资料上传成功", materialId));
```

`OaMaterialServiceImpl.uploadMaterial`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:19`；方法体共 1 行）：

```java
        return 0L;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMaterialServiceImpl.uploadMaterial），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 27. `GET /api/admin/oa/material/list` — 获取资料列表：获取资料列表，支持按关键字、分类、公开状态筛选

- **接口标识**：`GET /api/admin/oa/material/list`（Controller：`OaMaterialController.getMaterialList`，`src/main/java/com/petshop/controller/admin/OaMaterialController.java:127`；方法头行 `128`）
- **模块/用途**：`oa`；获取资料列表：获取资料列表，支持按关键字、分类、公开状态筛选
- **返回类型**：`ResponseEntity<ApiResponse<List<OaMaterialDTO>>>`

**主要调用链**

- `OaMaterialController.getMaterialList`（`src/main/java/com/petshop/controller/admin/OaMaterialController.java:128`）
  - `OaMaterialServiceImpl.searchMaterials`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:44`）
  - `OaMaterialServiceImpl.getMyMaterials`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaMaterialController.getMaterialList` → `OaMaterialServiceImpl.searchMaterials` [遗留核心业务]（OaMaterialController:135）；`OaMaterialController.getMaterialList` → `OaMaterialServiceImpl.getMyMaterials` [遗留核心业务]（OaMaterialController:137）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMaterialServiceImpl.searchMaterials`、`OaMaterialServiceImpl.getMyMaterials`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `OaMaterialController.getMaterialList:134` `keyword != null && !keyword.isEmpty()` → `materials = materialService.searchMaterials(0L, 0L, keyword)`
  - [分支] `OaMaterialController.getMaterialList:136` `else（前面条件均不满足）` → `materials = materialService.getMyMaterials(0L, 0L)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 139 行）：`return ResponseEntity.ok(ApiResponse.success(materials));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<OaMaterialDTO> materials;
        if (keyword != null && !keyword.isEmpty()) {
            materials = materialService.searchMaterials(0L, 0L, keyword);
        } else {
            materials = materialService.getMyMaterials(0L, 0L);
        }
        return ResponseEntity.ok(ApiResponse.success(materials));
```

`OaMaterialServiceImpl.searchMaterials`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:44`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMaterialServiceImpl.searchMaterials、OaMaterialServiceImpl.getMyMaterials），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 28. `GET /api/admin/oa/material/{id}` — 获取资料详情：根据资料 ID 获取资料详细信息

- **接口标识**：`GET /api/admin/oa/material/{id}`（Controller：`OaMaterialController.getMaterialDetail`，`src/main/java/com/petshop/controller/admin/OaMaterialController.java:149`；方法头行 `150`）
- **模块/用途**：`oa`；获取资料详情：根据资料 ID 获取资料详细信息
- **返回类型**：`ResponseEntity<ApiResponse<OaMaterialDTO>>`

**主要调用链**

- `OaMaterialController.getMaterialDetail`（`src/main/java/com/petshop/controller/admin/OaMaterialController.java:150`）
  - `OaMaterialServiceImpl.getMaterialDetail`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:49`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaMaterialController.getMaterialDetail` → `OaMaterialServiceImpl.getMaterialDetail` [遗留核心业务]（OaMaterialController:152）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMaterialServiceImpl.getMaterialDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 153 行）：`return ResponseEntity.ok(ApiResponse.success(material));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        OaMaterialDTO material = materialService.getMaterialDetail(id, 0L);
        return ResponseEntity.ok(ApiResponse.success(material));
```

`OaMaterialServiceImpl.getMaterialDetail`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:49`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMaterialServiceImpl.getMaterialDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 29. `GET /api/admin/oa/material/{id}/download` — 下载资料：获取资料的下载链接

- **接口标识**：`GET /api/admin/oa/material/{id}/download`（Controller：`OaMaterialController.downloadMaterial`，`src/main/java/com/petshop/controller/admin/OaMaterialController.java:165`；方法头行 `166`）
- **模块/用途**：`oa`；下载资料：获取资料的下载链接
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, String>>>`

**主要调用链**

- `OaMaterialController.downloadMaterial`（`src/main/java/com/petshop/controller/admin/OaMaterialController.java:166`）
  - `OaMaterialServiceImpl.downloadMaterial`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaMaterialController.downloadMaterial` → `OaMaterialServiceImpl.downloadMaterial` [遗留核心业务]（OaMaterialController:168）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMaterialServiceImpl.downloadMaterial`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 172 行）：`return ResponseEntity.ok(ApiResponse.success(downloadInfo));`
  - 组装/转换：`OaMaterialController.downloadMaterial` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        boolean result = materialService.downloadMaterial(id, 0L);
        Map<String, String> downloadInfo = new HashMap<>();
        downloadInfo.put("downloadUrl", "/api/admin/oa/material/" + id + "/file");
        downloadInfo.put("message", result ? "准备下载" : "下载失败");
        return ResponseEntity.ok(ApiResponse.success(downloadInfo));
```

`OaMaterialServiceImpl.downloadMaterial`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:24`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMaterialServiceImpl.downloadMaterial），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 30. `GET /api/admin/oa/material/stats` — 获取资料统计：获取资料统计数据，包括总资料数、下载次数等

- **接口标识**：`GET /api/admin/oa/material/stats`（Controller：`OaMaterialController.getMaterialStats`，`src/main/java/com/petshop/controller/admin/OaMaterialController.java:183`；方法头行 `184`）
- **模块/用途**：`oa`；获取资料统计：获取资料统计数据，包括总资料数、下载次数等
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `OaMaterialController.getMaterialStats`（`src/main/java/com/petshop/controller/admin/OaMaterialController.java:184`）
  - `OaMaterialServiceImpl.getMaterialCount`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:54`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaMaterialController.getMaterialStats` → `OaMaterialServiceImpl.getMaterialCount` [遗留核心业务]（OaMaterialController:186）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMaterialServiceImpl.getMaterialCount`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 189 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：`OaMaterialController.getMaterialStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalMaterials", materialService.getMaterialCount(0L, 0L));
        stats.put("totalDownloads", 0);
        stats.put("totalViews", 0);
        return ResponseEntity.ok(ApiResponse.success(stats));
```

`OaMaterialServiceImpl.getMaterialCount`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:54`；方法体共 1 行）：

```java
        return 0;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMaterialServiceImpl.getMaterialCount），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 31. `POST /api/admin/oa/meeting/room` — 创建会议室：创建新的会议室，包含会议室名称、位置、容纳人数等信息

- **接口标识**：`POST /api/admin/oa/meeting/room`（Controller：`OaMeetingController.createMeetingRoom`，`src/main/java/com/petshop/controller/admin/OaMeetingController.java:54`；方法头行 `55`）
- **模块/用途**：`oa`；创建会议室：创建新的会议室，包含会议室名称、位置、容纳人数等信息
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `OaMeetingController.createMeetingRoom`（`src/main/java/com/petshop/controller/admin/OaMeetingController.java:55`）
  - `OaMeetingRoomServiceImpl.createMeetingRoom`（`src/main/java/com/petshop/service/impl/OaMeetingRoomServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaMeetingController.createMeetingRoom` → `OaMeetingRoomServiceImpl.createMeetingRoom` [遗留核心业务]（OaMeetingController:57）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMeetingRoomServiceImpl.createMeetingRoom`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Valid。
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
  - Controller 返回（第 58 行）：`return ResponseEntity.ok(ApiResponse.success("会议室创建成功", roomId));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer roomId = meetingRoomService.createMeetingRoom(request, 0L, 0L);
        return ResponseEntity.ok(ApiResponse.success("会议室创建成功", roomId));
```

`OaMeetingRoomServiceImpl.createMeetingRoom`（`src/main/java/com/petshop/service/impl/OaMeetingRoomServiceImpl.java:20`；方法体共 1 行）：

```java
        return 0;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMeetingRoomServiceImpl.createMeetingRoom），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 32. `GET /api/admin/oa/meeting/room/list` — 获取会议室列表：获取会议室列表，支持按可用状态筛选

- **接口标识**：`GET /api/admin/oa/meeting/room/list`（Controller：`OaMeetingController.getMeetingRoomList`，`src/main/java/com/petshop/controller/admin/OaMeetingController.java:68`；方法头行 `69`）
- **模块/用途**：`oa`；获取会议室列表：获取会议室列表，支持按可用状态筛选
- **返回类型**：`ResponseEntity<ApiResponse<List<MeetingRoomDTO>>>`

**主要调用链**

- `OaMeetingController.getMeetingRoomList`（`src/main/java/com/petshop/controller/admin/OaMeetingController.java:69`）
  - `OaMeetingRoomServiceImpl.getAvailableMeetingRooms`（`src/main/java/com/petshop/service/impl/OaMeetingRoomServiceImpl.java:40`）
  - `OaMeetingRoomServiceImpl.getAllMeetingRooms`（`src/main/java/com/petshop/service/impl/OaMeetingRoomServiceImpl.java:55`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaMeetingController.getMeetingRoomList` → `OaMeetingRoomServiceImpl.getAvailableMeetingRooms` [遗留核心业务]（OaMeetingController:73）；`OaMeetingController.getMeetingRoomList` → `OaMeetingRoomServiceImpl.getAllMeetingRooms` [遗留核心业务]（OaMeetingController:75）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMeetingRoomServiceImpl.getAvailableMeetingRooms`、`OaMeetingRoomServiceImpl.getAllMeetingRooms`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `OaMeetingController.getMeetingRoomList:72` `available != null && available` → `rooms = meetingRoomService.getAvailableMeetingRooms()`
  - [分支] `OaMeetingController.getMeetingRoomList:74` `else（前面条件均不满足）` → `rooms = meetingRoomService.getAllMeetingRooms()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 77 行）：`return ResponseEntity.ok(ApiResponse.success(rooms));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<MeetingRoomDTO> rooms;
        if (available != null && available) {
            rooms = meetingRoomService.getAvailableMeetingRooms();
        } else {
            rooms = meetingRoomService.getAllMeetingRooms();
        }
        return ResponseEntity.ok(ApiResponse.success(rooms));
```

`OaMeetingRoomServiceImpl.getAvailableMeetingRooms`（`src/main/java/com/petshop/service/impl/OaMeetingRoomServiceImpl.java:40`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMeetingRoomServiceImpl.getAvailableMeetingRooms、OaMeetingRoomServiceImpl.getAllMeetingRooms），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 33. `POST /api/admin/oa/meeting` — 创建会议：创建新的会议，包含会议主题、时间、地点、参会人员等信息

- **接口标识**：`POST /api/admin/oa/meeting`（Controller：`OaMeetingController.createMeeting`，`src/main/java/com/petshop/controller/admin/OaMeetingController.java:89`；方法头行 `90`）
- **模块/用途**：`oa`；创建会议：创建新的会议，包含会议主题、时间、地点、参会人员等信息
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `OaMeetingController.createMeeting`（`src/main/java/com/petshop/controller/admin/OaMeetingController.java:90`）
  - `OaMeetingServiceImpl.createMeeting`（`src/main/java/com/petshop/service/impl/OaMeetingServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaMeetingController.createMeeting` → `OaMeetingServiceImpl.createMeeting` [遗留核心业务]（OaMeetingController:92）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMeetingServiceImpl.createMeeting`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Valid。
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
  - Controller 返回（第 93 行）：`return ResponseEntity.ok(ApiResponse.success("会议创建成功", meetingId));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer meetingId = meetingService.createMeeting(request, 0L, 0L).intValue();
        return ResponseEntity.ok(ApiResponse.success("会议创建成功", meetingId));
```

`OaMeetingServiceImpl.createMeeting`（`src/main/java/com/petshop/service/impl/OaMeetingServiceImpl.java:20`；方法体共 1 行）：

```java
        return 0L;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMeetingServiceImpl.createMeeting），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 34. `GET /api/admin/oa/meeting/list` — 获取会议列表：获取会议列表，支持按状态和日期范围筛选

- **接口标识**：`GET /api/admin/oa/meeting/list`（Controller：`OaMeetingController.getMeetingList`，`src/main/java/com/petshop/controller/admin/OaMeetingController.java:105`；方法头行 `106`）
- **模块/用途**：`oa`；获取会议列表：获取会议列表，支持按状态和日期范围筛选
- **返回类型**：`ResponseEntity<ApiResponse<List<OaMeetingDTO>>>`

**主要调用链**

- `OaMeetingController.getMeetingList`（`src/main/java/com/petshop/controller/admin/OaMeetingController.java:106`）
  - `OaMeetingServiceImpl.getMeetingsInRange`（`src/main/java/com/petshop/service/impl/OaMeetingServiceImpl.java:55`）
  - `OaMeetingServiceImpl.getMyMeetings`（`src/main/java/com/petshop/service/impl/OaMeetingServiceImpl.java:45`）
  - `OaMeetingServiceImpl.getMyMeetings`（`src/main/java/com/petshop/service/impl/OaMeetingServiceImpl.java:45`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaMeetingController.getMeetingList` → `OaMeetingServiceImpl.getMeetingsInRange` [遗留核心业务]（OaMeetingController:112）；`OaMeetingController.getMeetingList` → `OaMeetingServiceImpl.getMyMeetings` [遗留核心业务]（OaMeetingController:115）；`OaMeetingController.getMeetingList` → `OaMeetingServiceImpl.getMyMeetings` [遗留核心业务]（OaMeetingController:117）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMeetingServiceImpl.getMeetingsInRange`、`OaMeetingServiceImpl.getMyMeetings`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `OaMeetingController.getMeetingList:111` `startDate != null && endDate != null` → `meetings = meetingService.getMeetingsInRange(0L, 0L,; startDate.atStartOfDay(), endDate.atTime(23, 59, 59))`
  - [分支] `OaMeetingController.getMeetingList:114` `status != null` → `meetings = meetingService.getMyMeetings(0L, 0L, status)`
  - [分支] `OaMeetingController.getMeetingList:116` `else（前面条件均不满足）` → `meetings = meetingService.getMyMeetings(0L, 0L, null)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 119 行）：`return ResponseEntity.ok(ApiResponse.success(meetings));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<OaMeetingDTO> meetings;
        if (startDate != null && endDate != null) {
            meetings = meetingService.getMeetingsInRange(0L, 0L,
                startDate.atStartOfDay(), endDate.atTime(23, 59, 59));
        } else if (status != null) {
            meetings = meetingService.getMyMeetings(0L, 0L, status);
        } else {
            meetings = meetingService.getMyMeetings(0L, 0L, null);
        }
        return ResponseEntity.ok(ApiResponse.success(meetings));
```

`OaMeetingServiceImpl.getMeetingsInRange`（`src/main/java/com/petshop/service/impl/OaMeetingServiceImpl.java:55`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMeetingServiceImpl.getMeetingsInRange、OaMeetingServiceImpl.getMyMeetings），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 35. `POST /api/admin/oa/meeting/{id}/checkin` — 会议签到：对指定会议进行签到操作

- **接口标识**：`POST /api/admin/oa/meeting/{id}/checkin`（Controller：`OaMeetingController.checkIn`，`src/main/java/com/petshop/controller/admin/OaMeetingController.java:130`；方法头行 `131`）
- **模块/用途**：`oa`；会议签到：对指定会议进行签到操作
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `OaMeetingController.checkIn`（`src/main/java/com/petshop/controller/admin/OaMeetingController.java:131`）
  - `OaMeetingServiceImpl.checkIn`（`src/main/java/com/petshop/service/impl/OaMeetingServiceImpl.java:40`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaMeetingController.checkIn` → `OaMeetingServiceImpl.checkIn` [遗留核心业务]（OaMeetingController:134）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMeetingServiceImpl.checkIn`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；checkinDTO: @Valid。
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
  - Controller 返回（第 135 行）：`return ResponseEntity.ok(ApiResponse.success("签到成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = meetingService.checkIn(id, 0L);
        return ResponseEntity.ok(ApiResponse.success("签到成功", result));
```

`OaMeetingServiceImpl.checkIn`（`src/main/java/com/petshop/service/impl/OaMeetingServiceImpl.java:40`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMeetingServiceImpl.checkIn），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 36. `GET /api/admin/oa/meeting/stats` — 获取会议统计：获取会议统计数据，包括会议数量、参会人数等

- **接口标识**：`GET /api/admin/oa/meeting/stats`（Controller：`OaMeetingController.getMeetingStats`，`src/main/java/com/petshop/controller/admin/OaMeetingController.java:148`；方法头行 `149`）
- **模块/用途**：`oa`；获取会议统计：获取会议统计数据，包括会议数量、参会人数等
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `OaMeetingController.getMeetingStats`（`src/main/java/com/petshop/controller/admin/OaMeetingController.java:149`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 159 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：`OaMeetingController.getMeetingStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalMeetings", 0);
        stats.put("totalAttendees", 0);
        stats.put("checkInRate", 0.0);
        return ResponseEntity.ok(ApiResponse.success(stats));
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 37. `POST /api/admin/oa/task` — 创建任务：创建新的任务，包含任务标题、描述、负责人、优先级等信息

- **接口标识**：`POST /api/admin/oa/task`（Controller：`OaTaskController.createTask`，`src/main/java/com/petshop/controller/admin/OaTaskController.java:44`；方法头行 `45`）
- **模块/用途**：`oa`；创建任务：创建新的任务，包含任务标题、描述、负责人、优先级等信息
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `OaTaskController.createTask`（`src/main/java/com/petshop/controller/admin/OaTaskController.java:45`）
  - `OaTaskServiceImpl.createTask`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaTaskController.createTask` → `OaTaskServiceImpl.createTask` [遗留核心业务]（OaTaskController:47）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaTaskServiceImpl.createTask`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Valid。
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
  - Controller 返回（第 48 行）：`return ResponseEntity.ok(ApiResponse.success("任务创建成功", taskId));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer taskId = taskService.createTask(request, 0L, 0L).intValue();
        return ResponseEntity.ok(ApiResponse.success("任务创建成功", taskId));
```

`OaTaskServiceImpl.createTask`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:19`；方法体共 1 行）：

```java
        return 0L;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaTaskServiceImpl.createTask），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 38. `PUT /api/admin/oa/task/{id}` — 更新任务：更新任务信息，包括任务描述、优先级、截止时间等

- **接口标识**：`PUT /api/admin/oa/task/{id}`（Controller：`OaTaskController.updateTask`，`src/main/java/com/petshop/controller/admin/OaTaskController.java:59`；方法头行 `60`）
- **模块/用途**：`oa`；更新任务：更新任务信息，包括任务描述、优先级、截止时间等
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `OaTaskController.updateTask`（`src/main/java/com/petshop/controller/admin/OaTaskController.java:60`）
  - `OaTaskServiceImpl.assignTask`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaTaskController.updateTask` → `OaTaskServiceImpl.assignTask` [遗留核心业务]（OaTaskController:63）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaTaskServiceImpl.assignTask`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Valid。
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
  - Controller 返回（第 64 行）：`return ResponseEntity.ok(ApiResponse.success("任务更新成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = taskService.assignTask(id.longValue(), 0L, 0L);
        return ResponseEntity.ok(ApiResponse.success("任务更新成功", result));
```

`OaTaskServiceImpl.assignTask`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:24`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaTaskServiceImpl.assignTask），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 39. `GET /api/admin/oa/task/list` — 获取任务列表：获取任务列表，支持按状态和优先级筛选

- **接口标识**：`GET /api/admin/oa/task/list`（Controller：`OaTaskController.getTaskList`，`src/main/java/com/petshop/controller/admin/OaTaskController.java:75`；方法头行 `76`）
- **模块/用途**：`oa`；获取任务列表：获取任务列表，支持按状态和优先级筛选
- **返回类型**：`ResponseEntity<ApiResponse<List<OaTaskDTO>>>`

**主要调用链**

- `OaTaskController.getTaskList`（`src/main/java/com/petshop/controller/admin/OaTaskController.java:76`）
  - `OaTaskServiceImpl.getMyTasks`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:44`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaTaskController.getTaskList` → `OaTaskServiceImpl.getMyTasks` [遗留核心业务]（OaTaskController:79）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaTaskServiceImpl.getMyTasks`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 80 行）：`return ResponseEntity.ok(ApiResponse.success(tasks));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<OaTaskDTO> tasks = taskService.getMyTasks(0L, 0L, status);
        return ResponseEntity.ok(ApiResponse.success(tasks));
```

`OaTaskServiceImpl.getMyTasks`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:44`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaTaskServiceImpl.getMyTasks），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 40. `POST /api/admin/oa/task/{id}/progress` — 更新任务进度：更新任务的完成百分比和进度描述

- **接口标识**：`POST /api/admin/oa/task/{id}/progress`（Controller：`OaTaskController.updateProgress`，`src/main/java/com/petshop/controller/admin/OaTaskController.java:93`；方法头行 `94`）
- **模块/用途**：`oa`；更新任务进度：更新任务的完成百分比和进度描述
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `OaTaskController.updateProgress`（`src/main/java/com/petshop/controller/admin/OaTaskController.java:94`）
  - `OaTaskServiceImpl.updateProgress`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaTaskController.updateProgress` → `OaTaskServiceImpl.updateProgress` [遗留核心业务]（OaTaskController:97）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaTaskServiceImpl.updateProgress`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；progressDTO: @Valid。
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
  - Controller 返回（第 99 行）：`return ResponseEntity.ok(ApiResponse.success("进度更新成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = taskService.updateProgress(id.longValue(), progressDTO.getProgress(),
            progressDTO.getProgressDescription(), 0L);
        return ResponseEntity.ok(ApiResponse.success("进度更新成功", result));
```

`OaTaskServiceImpl.updateProgress`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:29`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaTaskServiceImpl.updateProgress），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 41. `GET /api/admin/oa/task/my-tasks` — 我的任务：获取当前用户的任务列表，支持按状态筛选

- **接口标识**：`GET /api/admin/oa/task/my-tasks`（Controller：`OaTaskController.getMyTasks`，`src/main/java/com/petshop/controller/admin/OaTaskController.java:111`；方法头行 `112`）
- **模块/用途**：`oa`；我的任务：获取当前用户的任务列表，支持按状态筛选
- **返回类型**：`ResponseEntity<ApiResponse<List<OaTaskDTO>>>`

**主要调用链**

- `OaTaskController.getMyTasks`（`src/main/java/com/petshop/controller/admin/OaTaskController.java:112`）
  - `OaTaskServiceImpl.getMyTasks`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:44`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaTaskController.getMyTasks` → `OaTaskServiceImpl.getMyTasks` [遗留核心业务]（OaTaskController:114）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaTaskServiceImpl.getMyTasks`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 115 行）：`return ResponseEntity.ok(ApiResponse.success(tasks));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<OaTaskDTO> tasks = taskService.getMyTasks(0L, 0L, status);
        return ResponseEntity.ok(ApiResponse.success(tasks));
```

`OaTaskServiceImpl.getMyTasks`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:44`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaTaskServiceImpl.getMyTasks），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 42. `GET /api/admin/oa/task/stats` — 任务统计：获取任务统计数据，包括总任务数、完成任务数、逾期任务数等

- **接口标识**：`GET /api/admin/oa/task/stats`（Controller：`OaTaskController.getTaskStats`，`src/main/java/com/petshop/controller/admin/OaTaskController.java:126`；方法头行 `127`）
- **模块/用途**：`oa`；任务统计：获取任务统计数据，包括总任务数、完成任务数、逾期任务数等
- **返回类型**：`ResponseEntity<ApiResponse<TaskStatsDTO>>`

**主要调用链**

- `OaTaskController.getTaskStats`（`src/main/java/com/petshop/controller/admin/OaTaskController.java:127`）
  - `OaTaskServiceImpl.getTaskStats`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:59`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaTaskController.getTaskStats` → `OaTaskServiceImpl.getTaskStats` [遗留核心业务]（OaTaskController:128）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaTaskServiceImpl.getTaskStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 134 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        int count = taskService.getTaskStats(0L, 0L);
        TaskStatsDTO stats = new TaskStatsDTO();
        stats.setTotal(count);
        stats.setCompleted(0);
        stats.setInProgress(0);
        stats.setOverdue(0);
        return ResponseEntity.ok(ApiResponse.success(stats));
```

`OaTaskServiceImpl.getTaskStats`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:59`；方法体共 1 行）：

```java
        return 0;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaTaskServiceImpl.getTaskStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 43. `GET /api/admin/oa/task/{id}` — 获取任务详情：根据任务 ID 获取任务详细信息

- **接口标识**：`GET /api/admin/oa/task/{id}`（Controller：`OaTaskController.getTaskDetail`，`src/main/java/com/petshop/controller/admin/OaTaskController.java:146`；方法头行 `147`）
- **模块/用途**：`oa`；获取任务详情：根据任务 ID 获取任务详细信息
- **返回类型**：`ResponseEntity<ApiResponse<OaTaskDTO>>`

**主要调用链**

- `OaTaskController.getTaskDetail`（`src/main/java/com/petshop/controller/admin/OaTaskController.java:147`）
  - `OaTaskServiceImpl.getTaskDetail`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:54`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OaTaskController.getTaskDetail` → `OaTaskServiceImpl.getTaskDetail` [遗留核心业务]（OaTaskController:149）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaTaskServiceImpl.getTaskDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 150 行）：`return ResponseEntity.ok(ApiResponse.success(task));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        OaTaskDTO task = taskService.getTaskDetail(id.longValue(), 0L);
        return ResponseEntity.ok(ApiResponse.success(task));
```

`OaTaskServiceImpl.getTaskDetail`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:54`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaTaskServiceImpl.getTaskDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 44. `POST /api/admin/oa/activity` — 创建活动：创建新的活动，包含活动名称、类型、时间、描述等信息

- **接口标识**：`POST /api/admin/oa/activity`（Controller：`ActivityController.createActivity`，`src/main/java/com/petshop/controller/admin/oa/ActivityController.java:46`；方法头行 `47`）
- **模块/用途**：`oa`；创建活动：创建新的活动，包含活动名称、类型、时间、描述等信息
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `ActivityController.createActivity`（`src/main/java/com/petshop/controller/admin/oa/ActivityController.java:47`）
  - `ActivityService.create`（`src/main/java/com/petshop/service/ActivityService.java:26`）
    - `ActivityMapper.insert` **[INSERT]** 表 `activity`（来源 `src/main/java/com/petshop/mapper/ActivityMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `activity`（`ActivityMapper.insert`，字段：status）
- **关联数据表**：`activity`
- **事务边界**：
  - `ActivityService.create`（`src/main/java/com/petshop/service/ActivityService.java:26`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ActivityController.createActivity` → `ActivityService.create` [遗留核心业务]（ActivityController:49）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；activity: @Valid。
  - 写入/修改规则：新增 `activity`：写入字段 [status]（ActivityService.create 内变量 `activity` 的 setter）；使用 `ActivityMapper.insert`。
  - 处理分支规则：当 `activity.getStatus() == null || activity.getStatus().isEmpty()` 时 → `activity.setStatus("enabled")`（ActivityService.create:27）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `ActivityService.create:27` `activity.getStatus() == null || activity.getStatus().isEmpty()` → `activity.setStatus("enabled")`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `ActivityService.create:30` → `ActivityMapper.insert` **INSERT** `activity`；字段：status（ActivityService.create 内变量 `activity` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；未发现唯一索引/锁保护，重复数据风险较高
- **返回数据组装逻辑**：
  - Controller 返回（第 50 行）：`return ResponseEntity.ok(ApiResponse.success("活动创建成功", created.getId()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Activity created = activityService.create(activity);
        return ResponseEntity.ok(ApiResponse.success("活动创建成功", created.getId()));
```

`ActivityService.create`（`src/main/java/com/petshop/service/ActivityService.java:26`；方法体共 5 行）：

```java
        if (activity.getStatus() == null || activity.getStatus().isEmpty()) {
            activity.setStatus("enabled");
        }
        activityRepository.insert(activity);
        return activity;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 45. `PUT /api/admin/oa/activity/{id}` — 更新活动：更新活动信息，包括活动名称、类型、时间、描述等

- **接口标识**：`PUT /api/admin/oa/activity/{id}`（Controller：`ActivityController.updateActivity`，`src/main/java/com/petshop/controller/admin/oa/ActivityController.java:61`；方法头行 `62`）
- **模块/用途**：`oa`；更新活动：更新活动信息，包括活动名称、类型、时间、描述等
- **返回类型**：`ResponseEntity<ApiResponse<Activity>>`

**主要调用链**

- `ActivityController.updateActivity`（`src/main/java/com/petshop/controller/admin/oa/ActivityController.java:62`）
  - `ActivityService.update`（`src/main/java/com/petshop/service/ActivityService.java:35`）
    - `ActivityMapper.selectById` **[READ]** 表 `activity`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ActivityMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ActivityMapper.updateById` **[UPDATE]** 表 `activity`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ActivityMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `activity`（`ActivityMapper.updateById`，字段：name、type、description、startTime、endTime）
- **关联数据表**：`activity`
- **事务边界**：
  - `ActivityService.update`（`src/main/java/com/petshop/service/ActivityService.java:35`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ActivityController.updateActivity` → `ActivityService.update` [遗留核心业务]（ActivityController:65）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；activity: @Valid。
  - 写入/修改规则：修改 `activity`：可写字段/赋值 [name、type、description、startTime、endTime]（ActivityService.update 内变量 `existingActivity` 的 setter）；`ActivityMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `existingActivity == null` 时 → `throw new BadRequestException("Activity not found with id: " + id)`（ActivityService.update:37）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ActivityService.update:37` `existingActivity == null` → `throw new BadRequestException("Activity not found with id: " + id)`
- **异常触发条件**：
  - `ActivityService.update:38` 抛出 `BadRequestException`：`throw new BadRequestException("Activity not found with id: " + id)`
- **数据修改及副作用明细**：
  - `ActivityService.update:47` → `ActivityMapper.updateById` **UPDATE** `activity`；字段：name、type、description、startTime、endTime（ActivityService.update 内变量 `existingActivity` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`ActivityMapper.selectById`→`activity`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`activity` 先读后写（`ActivityMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 66 行）：`return ResponseEntity.ok(ApiResponse.success(updated));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Activity updated = activityService.update(id, activity);
        return ResponseEntity.ok(ApiResponse.success(updated));
```

`ActivityService.update`（`src/main/java/com/petshop/service/ActivityService.java:35`；方法体共 13 行）：

```java
        Activity existingActivity = activityRepository.selectById(id);
        if (existingActivity == null) {
            throw new BadRequestException("Activity not found with id: " + id);
        }

        existingActivity.setName(activity.getName());
        existingActivity.setType(activity.getType());
        existingActivity.setDescription(activity.getDescription());
        existingActivity.setStartTime(activity.getStartTime());
        existingActivity.setEndTime(activity.getEndTime());

        activityRepository.updateById(existingActivity);
        return existingActivity;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 46. `DELETE /api/admin/oa/activity/{id}` — 删除活动：删除活动

- **接口标识**：`DELETE /api/admin/oa/activity/{id}`（Controller：`ActivityController.deleteActivity`，`src/main/java/com/petshop/controller/admin/oa/ActivityController.java:76`；方法头行 `77`）
- **模块/用途**：`oa`；删除活动：删除活动
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `ActivityController.deleteActivity`（`src/main/java/com/petshop/controller/admin/oa/ActivityController.java:77`）
  - `ActivityService.delete`（`src/main/java/com/petshop/service/ActivityService.java:68`）
    - `ActivityMapper.selectById` **[READ]** 表 `activity`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ActivityMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ActivityMapper.deleteById` **[DELETE]** 表 `activity`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/mapper/ActivityMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`DELETE` `activity`（`ActivityMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`activity`
- **事务边界**：
  - `ActivityService.delete`（`src/main/java/com/petshop/service/ActivityService.java:68`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ActivityController.deleteActivity` → `ActivityService.delete` [遗留核心业务]（ActivityController:79）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：删除 `activity`：物理删除（未发现 @TableLogic）；`ActivityMapper.deleteById`。
  - 拒绝/异常业务规则：当 `activity == null` 时 → `throw new BadRequestException("Activity not found with id: " + id)`（ActivityService.delete:70）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ActivityService.delete:70` `activity == null` → `throw new BadRequestException("Activity not found with id: " + id)`
- **异常触发条件**：
  - `ActivityService.delete:71` 抛出 `BadRequestException`：`throw new BadRequestException("Activity not found with id: " + id)`
- **数据修改及副作用明细**：
  - `ActivityService.delete:73` → `ActivityMapper.deleteById` **DELETE** `activity`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`ActivityMapper.selectById`→`activity`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`activity` 先读后写（`ActivityMapper.deleteById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 80 行）：`return ResponseEntity.ok(ApiResponse.success("活动删除成功", true));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        activityService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("活动删除成功", true));
```

`ActivityService.delete`（`src/main/java/com/petshop/service/ActivityService.java:68`；方法体共 5 行）：

```java
        Activity activity = activityRepository.selectById(id);
        if (activity == null) {
            throw new BadRequestException("Activity not found with id: " + id);
        }
        activityRepository.deleteById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 47. `GET /api/admin/oa/activity/{id}` — 获取活动详情：根据活动 ID 获取活动详细信息

- **接口标识**：`GET /api/admin/oa/activity/{id}`（Controller：`ActivityController.getActivityDetail`，`src/main/java/com/petshop/controller/admin/oa/ActivityController.java:90`；方法头行 `91`）
- **模块/用途**：`oa`；获取活动详情：根据活动 ID 获取活动详细信息
- **返回类型**：`ResponseEntity<ApiResponse<Activity>>`

**主要调用链**

- `ActivityController.getActivityDetail`（`src/main/java/com/petshop/controller/admin/oa/ActivityController.java:91`）
  - `ActivityService.findById`（`src/main/java/com/petshop/service/ActivityService.java:21`）
    - `ActivityMapper.selectById` **[READ]** 表 `activity`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ActivityMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`activity`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ActivityController.getActivityDetail` → `ActivityService.findById` [遗留核心业务]（ActivityController:93）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`ActivityMapper.selectById` 查 `activity`：主键 id = 入参。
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
  - Controller 返回（第 94 行）：`return ResponseEntity.ok(ApiResponse.success(activity));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Activity activity = activityService.findById(id);
        return ResponseEntity.ok(ApiResponse.success(activity));
```

`ActivityService.findById`（`src/main/java/com/petshop/service/ActivityService.java:21`；方法体共 1 行）：

```java
        return activityRepository.selectById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 48. `GET /api/admin/oa/activity/list` — 获取活动列表：获取活动列表，支持关键字、类型、状态、日期范围筛选和分页

- **接口标识**：`GET /api/admin/oa/activity/list`（Controller：`ActivityController.getActivityList`，`src/main/java/com/petshop/controller/admin/oa/ActivityController.java:110`；方法头行 `111`）
- **模块/用途**：`oa`；获取活动列表：获取活动列表，支持关键字、类型、状态、日期范围筛选和分页
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `ActivityController.getActivityList`（`src/main/java/com/petshop/controller/admin/oa/ActivityController.java:111`）
  - `ActivityService.searchActivities`（`src/main/java/com/petshop/service/ActivityService.java:227`）
    - `ActivityMapper.selectPage` **[READ]** 表 `activity`；条件：`Wrapper/条件对象：mpPage, wrapper`（来源 `src/main/java/com/petshop/mapper/ActivityMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`activity`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ActivityController.getActivityList` → `ActivityService.searchActivities` [遗留核心业务]（ActivityController:120）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`ActivityMapper.selectPage` 查 `activity`：Wrapper/条件对象：mpPage, wrapper；Wrapper: wrapper..and(w -> w.like(Activity::getName, keyword) .or().like(Activity::getDescription, keyword))；w..like(Activity::getName, keyw…。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `ActivityService.searchActivities:236` `keyword != null && !keyword.trim().isEmpty()` → `wrapper.and(w -> w.like(Activity::getName, keyword); .or().like(Activity::getDescription, keyword))`
  - [分支] `ActivityService.searchActivities:241` `type != null && !type.trim().isEmpty()` → `wrapper.eq(Activity::getType, type)`
  - [分支] `ActivityService.searchActivities:245` `status != null && !status.trim().isEmpty()` → `wrapper.eq(Activity::getStatus, status)`
  - [分支] `ActivityService.searchActivities:249` `startDate != null` → `wrapper.ge(Activity::getStartTime, startDate)`
  - [分支] `ActivityService.searchActivities:253` `endDate != null` → `wrapper.le(Activity::getEndTime, endDate)`
  - [分支] `ActivityService.searchActivities:319` `hasNext()` → `return org.springframework.data.domain.PageRequest.of(page + 1, pageSize)`
  - [分支] `ActivityService.searchActivities:327` `hasPrevious()` → `return org.springframework.data.domain.PageRequest.of(page - 1, pageSize)`
- **异常触发条件**：
  - `ActivityService.searchActivities:364` 抛出 `UnsupportedOperationException`：`throw new UnsupportedOperationException()`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 137 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - 组装/转换：`ActivityController.getActivityList` 存在集合/流式/属性拷贝聚合；`ActivityService.searchActivities` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        org.springframework.data.domain.Page<Activity> activityPage = activityService.searchActivities(
            keyword, type, status,
            startDate != null ? startDate.atStartOfDay() : null,
            endDate != null ? endDate.atTime(23, 59, 59) : null,
            page, pageSize);

        Map<String, Object> result = new HashMap<>();
        result.put("content", activityPage.getContent());
        result.put("totalElements", activityPage.getTotalElements());
        result.put("totalPages", activityPage.getTotalPages());
        result.put("number", activityPage.getNumber());
        result.put("size", activityPage.getSize());
        result.put("first", activityPage.isFirst());
        result.put("last", activityPage.isLast());
        result.put("hasNext", activityPage.hasNext());
        result.put("hasPrevious", activityPage.hasPrevious());

        return ResponseEntity.ok(ApiResponse.success(result));
```

`ActivityService.searchActivities`（`src/main/java/com/petshop/service/ActivityService.java:227`；方法体共 137 行）：

```java
        Pageable pageable = org.springframework.data.domain.PageRequest.of(page, pageSize);
        Page<Activity> mpPage = new Page<>(page + 1, pageSize);

        LambdaQueryWrapper<Activity> wrapper = new LambdaQueryWrapper<>();

        if (keyword != null && !keyword.trim().isEmpty()) {
            wrapper.and(w -> w.like(Activity::getName, keyword)
                    .or().like(Activity::getDescription, keyword));
        }

        if (type != null && !type.trim().isEmpty()) {
            wrapper.eq(Activity::getType, type);
        }

        if (status != null && !status.trim().isEmpty()) {
            wrapper.eq(Activity::getStatus, status);
    // …（已截断，共 137 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 49. `POST /api/admin/oa/activity/{id}/enable` — 启用活动：启用已禁用的活动

- **接口标识**：`POST /api/admin/oa/activity/{id}/enable`（Controller：`ActivityController.enableActivity`，`src/main/java/com/petshop/controller/admin/oa/ActivityController.java:149`；方法头行 `150`）
- **模块/用途**：`oa`；启用活动：启用已禁用的活动
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `ActivityController.enableActivity`（`src/main/java/com/petshop/controller/admin/oa/ActivityController.java:150`）
  - `ActivityService.updateStatus`（`src/main/java/com/petshop/service/ActivityService.java:52`）
    - `ActivityMapper.selectById` **[READ]** 表 `activity`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ActivityMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ActivityMapper.updateById` **[UPDATE]** 表 `activity`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ActivityMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `activity`（`ActivityMapper.updateById`，字段：status）
- **关联数据表**：`activity`
- **事务边界**：
  - `ActivityService.updateStatus`（`src/main/java/com/petshop/service/ActivityService.java:52`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ActivityController.enableActivity` → `ActivityService.updateStatus` [遗留核心业务]（ActivityController:152）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `activity`：可写字段/赋值 [status]（ActivityService.updateStatus 内变量 `activity` 的 setter）；`ActivityMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `activity == null` 时 → `throw new BadRequestException("Activity not found with id: " + id)`（ActivityService.updateStatus:54）；当 `!"enabled".equals(status) && !"disabled".equals(status)` 时 → `throw new BadRequestException("Invalid status. Must be 'enabled' or 'disabled'")`（ActivityService.updateStatus:58）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ActivityService.updateStatus:54` `activity == null` → `throw new BadRequestException("Activity not found with id: " + id)`
  - [拒绝/异常] `ActivityService.updateStatus:58` `!"enabled".equals(status) && !"disabled".equals(status)` → `throw new BadRequestException("Invalid status. Must be 'enabled' or 'disabled'")`
- **异常触发条件**：
  - `ActivityService.updateStatus:55` 抛出 `BadRequestException`：`throw new BadRequestException("Activity not found with id: " + id)`
  - `ActivityService.updateStatus:59` 抛出 `BadRequestException`：`throw new BadRequestException("Invalid status. Must be 'enabled' or 'disabled'")`
- **数据修改及副作用明细**：
  - `ActivityService.updateStatus:63` → `ActivityMapper.updateById` **UPDATE** `activity`；字段：status（ActivityService.updateStatus 内变量 `activity` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`ActivityMapper.selectById`→`activity`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`activity` 先读后写（`ActivityMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 153 行）：`return ResponseEntity.ok(ApiResponse.success("活动启用成功", true));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        activityService.updateStatus(id, "enabled");
        return ResponseEntity.ok(ApiResponse.success("活动启用成功", true));
```

`ActivityService.updateStatus`（`src/main/java/com/petshop/service/ActivityService.java:52`；方法体共 12 行）：

```java
        Activity activity = activityRepository.selectById(id);
        if (activity == null) {
            throw new BadRequestException("Activity not found with id: " + id);
        }

        if (!"enabled".equals(status) && !"disabled".equals(status)) {
            throw new BadRequestException("Invalid status. Must be 'enabled' or 'disabled'");
        }

        activity.setStatus(status);
        activityRepository.updateById(activity);
        return activity;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 50. `POST /api/admin/oa/activity/{id}/disable` — 禁用活动：禁用已启用的活动

- **接口标识**：`POST /api/admin/oa/activity/{id}/disable`（Controller：`ActivityController.disableActivity`，`src/main/java/com/petshop/controller/admin/oa/ActivityController.java:163`；方法头行 `164`）
- **模块/用途**：`oa`；禁用活动：禁用已启用的活动
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `ActivityController.disableActivity`（`src/main/java/com/petshop/controller/admin/oa/ActivityController.java:164`）
  - `ActivityService.updateStatus`（`src/main/java/com/petshop/service/ActivityService.java:52`）
    - `ActivityMapper.selectById` **[READ]** 表 `activity`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ActivityMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ActivityMapper.updateById` **[UPDATE]** 表 `activity`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ActivityMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `activity`（`ActivityMapper.updateById`，字段：status）
- **关联数据表**：`activity`
- **事务边界**：
  - `ActivityService.updateStatus`（`src/main/java/com/petshop/service/ActivityService.java:52`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ActivityController.disableActivity` → `ActivityService.updateStatus` [遗留核心业务]（ActivityController:166）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `activity`：可写字段/赋值 [status]（ActivityService.updateStatus 内变量 `activity` 的 setter）；`ActivityMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `activity == null` 时 → `throw new BadRequestException("Activity not found with id: " + id)`（ActivityService.updateStatus:54）；当 `!"enabled".equals(status) && !"disabled".equals(status)` 时 → `throw new BadRequestException("Invalid status. Must be 'enabled' or 'disabled'")`（ActivityService.updateStatus:58）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ActivityService.updateStatus:54` `activity == null` → `throw new BadRequestException("Activity not found with id: " + id)`
  - [拒绝/异常] `ActivityService.updateStatus:58` `!"enabled".equals(status) && !"disabled".equals(status)` → `throw new BadRequestException("Invalid status. Must be 'enabled' or 'disabled'")`
- **异常触发条件**：
  - `ActivityService.updateStatus:55` 抛出 `BadRequestException`：`throw new BadRequestException("Activity not found with id: " + id)`
  - `ActivityService.updateStatus:59` 抛出 `BadRequestException`：`throw new BadRequestException("Invalid status. Must be 'enabled' or 'disabled'")`
- **数据修改及副作用明细**：
  - `ActivityService.updateStatus:63` → `ActivityMapper.updateById` **UPDATE** `activity`；字段：status（ActivityService.updateStatus 内变量 `activity` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`ActivityMapper.selectById`→`activity`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`activity` 先读后写（`ActivityMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 167 行）：`return ResponseEntity.ok(ApiResponse.success("活动禁用成功", true));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        activityService.updateStatus(id, "disabled");
        return ResponseEntity.ok(ApiResponse.success("活动禁用成功", true));
```

`ActivityService.updateStatus`（`src/main/java/com/petshop/service/ActivityService.java:52`；方法体共 12 行）：

```java
        Activity activity = activityRepository.selectById(id);
        if (activity == null) {
            throw new BadRequestException("Activity not found with id: " + id);
        }

        if (!"enabled".equals(status) && !"disabled".equals(status)) {
            throw new BadRequestException("Invalid status. Must be 'enabled' or 'disabled'");
        }

        activity.setStatus(status);
        activityRepository.updateById(activity);
        return activity;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 51. `POST /api/admin/oa/activity/batch-enable` — 批量启用活动：批量启用多个活动

- **接口标识**：`POST /api/admin/oa/activity/batch-enable`（Controller：`ActivityController.batchEnableActivities`，`src/main/java/com/petshop/controller/admin/oa/ActivityController.java:177`；方法头行 `178`）
- **模块/用途**：`oa`；批量启用活动：批量启用多个活动
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `ActivityController.batchEnableActivities`（`src/main/java/com/petshop/controller/admin/oa/ActivityController.java:178`）
  - `ActivityService.batchUpdateStatus`（`src/main/java/com/petshop/service/ActivityService.java:77`）
    - `ActivityMapper.selectById` **[READ]** 表 `activity`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ActivityMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ActivityMapper.updateById` **[UPDATE]** 表 `activity`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ActivityMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `activity`（`ActivityMapper.updateById`，字段：status）
- **关联数据表**：`activity`
- **事务边界**：
  - `ActivityService.batchUpdateStatus`（`src/main/java/com/petshop/service/ActivityService.java:77`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ActivityController.batchEnableActivities` → `ActivityService.batchUpdateStatus` [遗留核心业务]（ActivityController:180）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `activity`：可写字段/赋值 [status]（ActivityService.batchUpdateStatus 内变量 `activity` 的 setter）；`ActivityMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `ids == null || ids.isEmpty()` 时 → `throw new BadRequestException("Activity IDs cannot be empty")`（ActivityService.batchUpdateStatus:78）；当 `!"enabled".equals(status) && !"disabled".equals(status)` 时 → `throw new BadRequestException("Invalid status. Must be 'enabled' or 'disabled'")`（ActivityService.batchUpdateStatus:81）。
  - 处理分支规则：当 `activity != null` 时 → `activity.setStatus(status)`（ActivityService.batchUpdateStatus:88）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ActivityService.batchUpdateStatus:78` `ids == null || ids.isEmpty()` → `throw new BadRequestException("Activity IDs cannot be empty")`
  - [拒绝/异常] `ActivityService.batchUpdateStatus:81` `!"enabled".equals(status) && !"disabled".equals(status)` → `throw new BadRequestException("Invalid status. Must be 'enabled' or 'disabled'")`
  - [分支] `ActivityService.batchUpdateStatus:88` `activity != null` → `activity.setStatus(status)`
- **异常触发条件**：
  - `ActivityService.batchUpdateStatus:79` 抛出 `BadRequestException`：`throw new BadRequestException("Activity IDs cannot be empty")`
  - `ActivityService.batchUpdateStatus:82` 抛出 `BadRequestException`：`throw new BadRequestException("Invalid status. Must be 'enabled' or 'disabled'")`
- **数据修改及副作用明细**：
  - `ActivityService.batchUpdateStatus:90` → `ActivityMapper.updateById` **UPDATE** `activity`；字段：status（ActivityService.batchUpdateStatus 内变量 `activity` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`ActivityMapper.selectById`→`activity`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`activity` 先读后写（`ActivityMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 181 行）：`return ResponseEntity.ok(ApiResponse.success("批量启用成功", count));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        int count = activityService.batchUpdateStatus(ids, "enabled");
        return ResponseEntity.ok(ApiResponse.success("批量启用成功", count));
```

`ActivityService.batchUpdateStatus`（`src/main/java/com/petshop/service/ActivityService.java:77`；方法体共 17 行）：

```java
        if (ids == null || ids.isEmpty()) {
            throw new BadRequestException("Activity IDs cannot be empty");
        }
        if (!"enabled".equals(status) && !"disabled".equals(status)) {
            throw new BadRequestException("Invalid status. Must be 'enabled' or 'disabled'");
        }

        int count = 0;
        for (Integer id : ids) {
            Activity activity = activityRepository.selectById(id);
            if (activity != null) {
                activity.setStatus(status);
                activityRepository.updateById(activity);
                count++;
            }
        }
    // …（已截断，共 17 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 52. `POST /api/admin/oa/activity/batch-disable` — 批量禁用活动：批量禁用多个活动

- **接口标识**：`POST /api/admin/oa/activity/batch-disable`（Controller：`ActivityController.batchDisableActivities`，`src/main/java/com/petshop/controller/admin/oa/ActivityController.java:191`；方法头行 `192`）
- **模块/用途**：`oa`；批量禁用活动：批量禁用多个活动
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `ActivityController.batchDisableActivities`（`src/main/java/com/petshop/controller/admin/oa/ActivityController.java:192`）
  - `ActivityService.batchUpdateStatus`（`src/main/java/com/petshop/service/ActivityService.java:77`）
    - `ActivityMapper.selectById` **[READ]** 表 `activity`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ActivityMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ActivityMapper.updateById` **[UPDATE]** 表 `activity`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ActivityMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `activity`（`ActivityMapper.updateById`，字段：status）
- **关联数据表**：`activity`
- **事务边界**：
  - `ActivityService.batchUpdateStatus`（`src/main/java/com/petshop/service/ActivityService.java:77`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ActivityController.batchDisableActivities` → `ActivityService.batchUpdateStatus` [遗留核心业务]（ActivityController:194）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `activity`：可写字段/赋值 [status]（ActivityService.batchUpdateStatus 内变量 `activity` 的 setter）；`ActivityMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `ids == null || ids.isEmpty()` 时 → `throw new BadRequestException("Activity IDs cannot be empty")`（ActivityService.batchUpdateStatus:78）；当 `!"enabled".equals(status) && !"disabled".equals(status)` 时 → `throw new BadRequestException("Invalid status. Must be 'enabled' or 'disabled'")`（ActivityService.batchUpdateStatus:81）。
  - 处理分支规则：当 `activity != null` 时 → `activity.setStatus(status)`（ActivityService.batchUpdateStatus:88）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ActivityService.batchUpdateStatus:78` `ids == null || ids.isEmpty()` → `throw new BadRequestException("Activity IDs cannot be empty")`
  - [拒绝/异常] `ActivityService.batchUpdateStatus:81` `!"enabled".equals(status) && !"disabled".equals(status)` → `throw new BadRequestException("Invalid status. Must be 'enabled' or 'disabled'")`
  - [分支] `ActivityService.batchUpdateStatus:88` `activity != null` → `activity.setStatus(status)`
- **异常触发条件**：
  - `ActivityService.batchUpdateStatus:79` 抛出 `BadRequestException`：`throw new BadRequestException("Activity IDs cannot be empty")`
  - `ActivityService.batchUpdateStatus:82` 抛出 `BadRequestException`：`throw new BadRequestException("Invalid status. Must be 'enabled' or 'disabled'")`
- **数据修改及副作用明细**：
  - `ActivityService.batchUpdateStatus:90` → `ActivityMapper.updateById` **UPDATE** `activity`；字段：status（ActivityService.batchUpdateStatus 内变量 `activity` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`ActivityMapper.selectById`→`activity`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`activity` 先读后写（`ActivityMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 195 行）：`return ResponseEntity.ok(ApiResponse.success("批量禁用成功", count));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        int count = activityService.batchUpdateStatus(ids, "disabled");
        return ResponseEntity.ok(ApiResponse.success("批量禁用成功", count));
```

`ActivityService.batchUpdateStatus`（`src/main/java/com/petshop/service/ActivityService.java:77`；方法体共 17 行）：

```java
        if (ids == null || ids.isEmpty()) {
            throw new BadRequestException("Activity IDs cannot be empty");
        }
        if (!"enabled".equals(status) && !"disabled".equals(status)) {
            throw new BadRequestException("Invalid status. Must be 'enabled' or 'disabled'");
        }

        int count = 0;
        for (Integer id : ids) {
            Activity activity = activityRepository.selectById(id);
            if (activity != null) {
                activity.setStatus(status);
                activityRepository.updateById(activity);
                count++;
            }
        }
    // …（已截断，共 17 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 53. `DELETE /api/admin/oa/activity/batch-delete` — 批量删除活动：批量删除多个活动

- **接口标识**：`DELETE /api/admin/oa/activity/batch-delete`（Controller：`ActivityController.batchDeleteActivities`，`src/main/java/com/petshop/controller/admin/oa/ActivityController.java:205`；方法头行 `206`）
- **模块/用途**：`oa`；批量删除活动：批量删除多个活动
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `ActivityController.batchDeleteActivities`（`src/main/java/com/petshop/controller/admin/oa/ActivityController.java:206`）
  - `ActivityService.batchDelete`（`src/main/java/com/petshop/service/ActivityService.java:98`）
    - `ActivityMapper.deleteById` **[DELETE]** 表 `activity`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/mapper/ActivityMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`DELETE` `activity`（`ActivityMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`activity`
- **事务边界**：
  - `ActivityService.batchDelete`（`src/main/java/com/petshop/service/ActivityService.java:98`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ActivityController.batchDeleteActivities` → `ActivityService.batchDelete` [遗留核心业务]（ActivityController:208）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：删除 `activity`：物理删除（未发现 @TableLogic）；`ActivityMapper.deleteById`。
  - 拒绝/异常业务规则：当 `ids == null || ids.isEmpty()` 时 → `throw new BadRequestException("Activity IDs cannot be empty")`（ActivityService.batchDelete:99）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ActivityService.batchDelete:99` `ids == null || ids.isEmpty()` → `throw new BadRequestException("Activity IDs cannot be empty")`
- **异常触发条件**：
  - `ActivityService.batchDelete:100` 抛出 `BadRequestException`：`throw new BadRequestException("Activity IDs cannot be empty")`
- **数据修改及副作用明细**：
  - `ActivityService.batchDelete:105` → `ActivityMapper.deleteById` **DELETE** `activity`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在并发更新风险：未见乐观锁/行锁/条件更新影响行数校验或同步锁；先读后写或状态检查与更新分离时可能后写覆盖先写（待确认数据库隔离级别与业务容忍度）
- **返回数据组装逻辑**：
  - Controller 返回（第 209 行）：`return ResponseEntity.ok(ApiResponse.success("批量删除成功", count));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        int count = activityService.batchDelete(ids);
        return ResponseEntity.ok(ApiResponse.success("批量删除成功", count));
```

`ActivityService.batchDelete`（`src/main/java/com/petshop/service/ActivityService.java:98`；方法体共 10 行）：

```java
        if (ids == null || ids.isEmpty()) {
            throw new BadRequestException("Activity IDs cannot be empty");
        }

        int count = 0;
        for (Integer id : ids) {
            activityRepository.deleteById(id);
            count++;
        }
        return count;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 54. `GET /api/admin/oa/activity/stats` — 获取活动统计：获取活动统计数据，包括总活动数、启用数、禁用数等

- **接口标识**：`GET /api/admin/oa/activity/stats`（Controller：`ActivityController.getActivityStats`，`src/main/java/com/petshop/controller/admin/oa/ActivityController.java:222`；方法头行 `223`）
- **模块/用途**：`oa`；获取活动统计：获取活动统计数据，包括总活动数、启用数、禁用数等
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `ActivityController.getActivityStats`（`src/main/java/com/petshop/controller/admin/oa/ActivityController.java:223`）
  - `ActivityService.searchActivities`（`src/main/java/com/petshop/service/ActivityService.java:227`）
    - `ActivityMapper.selectPage` **[READ]** 表 `activity`；条件：`Wrapper/条件对象：mpPage, wrapper`（来源 `src/main/java/com/petshop/mapper/ActivityMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`activity`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ActivityController.getActivityStats` → `ActivityService.searchActivities` [遗留核心业务]（ActivityController:230）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`ActivityMapper.selectPage` 查 `activity`：Wrapper/条件对象：mpPage, wrapper；Wrapper: wrapper..and(w -> w.like(Activity::getName, keyword) .or().like(Activity::getDescription, keyword))；w..like(Activity::getName, keyw…。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `ActivityService.searchActivities:236` `keyword != null && !keyword.trim().isEmpty()` → `wrapper.and(w -> w.like(Activity::getName, keyword); .or().like(Activity::getDescription, keyword))`
  - [分支] `ActivityService.searchActivities:241` `type != null && !type.trim().isEmpty()` → `wrapper.eq(Activity::getType, type)`
  - [分支] `ActivityService.searchActivities:245` `status != null && !status.trim().isEmpty()` → `wrapper.eq(Activity::getStatus, status)`
  - [分支] `ActivityService.searchActivities:249` `startDate != null` → `wrapper.ge(Activity::getStartTime, startDate)`
  - [分支] `ActivityService.searchActivities:253` `endDate != null` → `wrapper.le(Activity::getEndTime, endDate)`
  - [分支] `ActivityService.searchActivities:319` `hasNext()` → `return org.springframework.data.domain.PageRequest.of(page + 1, pageSize)`
  - [分支] `ActivityService.searchActivities:327` `hasPrevious()` → `return org.springframework.data.domain.PageRequest.of(page - 1, pageSize)`
- **异常触发条件**：
  - `ActivityService.searchActivities:364` 抛出 `UnsupportedOperationException`：`throw new UnsupportedOperationException()`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 248 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：`ActivityController.getActivityStats` 存在集合/流式/属性拷贝聚合；`ActivityService.searchActivities` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> stats = new HashMap<>();
        org.springframework.data.domain.Page<Activity> allActivities = activityService.searchActivities(
            null, null, null,
            startDate.atStartOfDay(), endDate.atTime(23, 59, 59),
            0, 1000);

        List<Activity> activities = allActivities.getContent();
        stats.put("totalCount", activities.size());
        stats.put("enabledCount", activities.stream()
            .filter(a -> "enabled".equals(a.getStatus())).count());
        stats.put("disabledCount", activities.stream()
            .filter(a -> "disabled".equals(a.getStatus())).count());

        Map<String, Long> typeStats = activities.stream()
            .collect(java.util.stream.Collectors.groupingBy(
                Activity::getType,
                java.util.stream.Collectors.counting()));
        stats.put("typeStats", typeStats);

        return ResponseEntity.ok(ApiResponse.success(stats));
```

`ActivityService.searchActivities`（`src/main/java/com/petshop/service/ActivityService.java:227`；方法体共 137 行）：

```java
        Pageable pageable = org.springframework.data.domain.PageRequest.of(page, pageSize);
        Page<Activity> mpPage = new Page<>(page + 1, pageSize);

        LambdaQueryWrapper<Activity> wrapper = new LambdaQueryWrapper<>();

        if (keyword != null && !keyword.trim().isEmpty()) {
            wrapper.and(w -> w.like(Activity::getName, keyword)
                    .or().like(Activity::getDescription, keyword));
        }

        if (type != null && !type.trim().isEmpty()) {
            wrapper.eq(Activity::getType, type);
        }

        if (status != null && !status.trim().isEmpty()) {
            wrapper.eq(Activity::getStatus, status);
    // …（已截断，共 137 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 55. `POST /api/admin/oa/announcement` — 创建公告：创建新的公告，状态默认为草稿

- **接口标识**：`POST /api/admin/oa/announcement`（Controller：`AnnouncementController.createAnnouncement`，`src/main/java/com/petshop/controller/admin/oa/AnnouncementController.java:45`；方法头行 `46`）
- **模块/用途**：`oa`；创建公告：创建新的公告，状态默认为草稿
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `AnnouncementController.createAnnouncement`（`src/main/java/com/petshop/controller/admin/oa/AnnouncementController.java:46`）
  - `AnnouncementService.create`（`src/main/java/com/petshop/service/AnnouncementService.java:55`）
    - `AnnouncementMapper.insert` **[INSERT]** 表 `announcement`（来源 `src/main/java/com/petshop/mapper/AnnouncementMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `announcement`（`AnnouncementMapper.insert`，字段：status）
- **关联数据表**：`announcement`
- **事务边界**：
  - `AnnouncementService.create`（`src/main/java/com/petshop/service/AnnouncementService.java:55`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AnnouncementController.createAnnouncement` → `AnnouncementService.create` [遗留核心业务]（AnnouncementController:48）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；announcement: @Valid。
  - 写入/修改规则：新增 `announcement`：写入字段 [status]（AnnouncementService.create 内变量 `announcement` 的 setter）；使用 `AnnouncementMapper.insert`。
  - 处理分支规则：当 `announcement.getStatus() == null || announcement.getStatus().isEmpty()` 时 → `announcement.setStatus("draft")`（AnnouncementService.create:56）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `AnnouncementService.create:56` `announcement.getStatus() == null || announcement.getStatus().isEmpty()` → `announcement.setStatus("draft")`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `AnnouncementService.create:59` → `AnnouncementMapper.insert` **INSERT** `announcement`；字段：status（AnnouncementService.create 内变量 `announcement` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；未发现唯一索引/锁保护，重复数据风险较高
- **返回数据组装逻辑**：
  - Controller 返回（第 49 行）：`return ResponseEntity.ok(ApiResponse.success("公告创建成功", created.getId()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Announcement created = announcementService.create(announcement);
        return ResponseEntity.ok(ApiResponse.success("公告创建成功", created.getId()));
```

`AnnouncementService.create`（`src/main/java/com/petshop/service/AnnouncementService.java:55`；方法体共 5 行）：

```java
        if (announcement.getStatus() == null || announcement.getStatus().isEmpty()) {
            announcement.setStatus("draft");
        }
        announcementMapper.insert(announcement);
        return announcement;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 56. `PUT /api/admin/oa/announcement/{id}` — 更新公告：更新公告信息，只能更新草稿状态的公告

- **接口标识**：`PUT /api/admin/oa/announcement/{id}`（Controller：`AnnouncementController.updateAnnouncement`，`src/main/java/com/petshop/controller/admin/oa/AnnouncementController.java:60`；方法头行 `61`）
- **模块/用途**：`oa`；更新公告：更新公告信息，只能更新草稿状态的公告
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `AnnouncementController.updateAnnouncement`（`src/main/java/com/petshop/controller/admin/oa/AnnouncementController.java:61`）
  - `AnnouncementService.update`（`src/main/java/com/petshop/service/AnnouncementService.java:64`）
    - `AnnouncementMapper.selectById` **[READ]** 表 `announcement`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AnnouncementMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AnnouncementMapper.updateById` **[UPDATE]** 表 `announcement`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AnnouncementMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `announcement`（`AnnouncementMapper.updateById`，字段：title、content）
- **关联数据表**：`announcement`
- **事务边界**：
  - `AnnouncementService.update`（`src/main/java/com/petshop/service/AnnouncementService.java:64`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AnnouncementController.updateAnnouncement` → `AnnouncementService.update` [遗留核心业务]（AnnouncementController:64）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；announcement: @Valid。
  - 写入/修改规则：修改 `announcement`：可写字段/赋值 [title、content]（AnnouncementService.update 内变量 `existingAnnouncement` 的 setter）；`AnnouncementMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `existingAnnouncement == null` 时 → `throw new IllegalArgumentException("Announcement not found with id: " + id)`（AnnouncementService.update:66）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AnnouncementService.update:66` `existingAnnouncement == null` → `throw new IllegalArgumentException("Announcement not found with id: " + id)`
- **异常触发条件**：
  - `AnnouncementService.update:67` 抛出 `IllegalArgumentException`：`throw new IllegalArgumentException("Announcement not found with id: " + id)`
- **数据修改及副作用明细**：
  - `AnnouncementService.update:73` → `AnnouncementMapper.updateById` **UPDATE** `announcement`；字段：title、content（AnnouncementService.update 内变量 `existingAnnouncement` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`AnnouncementMapper.selectById`→`announcement`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`announcement` 先读后写（`AnnouncementMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 65 行）：`return ResponseEntity.ok(ApiResponse.success("公告更新成功", true));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        announcementService.update(id, announcement);
        return ResponseEntity.ok(ApiResponse.success("公告更新成功", true));
```

`AnnouncementService.update`（`src/main/java/com/petshop/service/AnnouncementService.java:64`；方法体共 10 行）：

```java
        Announcement existingAnnouncement = announcementMapper.selectById(id);
        if (existingAnnouncement == null) {
            throw new IllegalArgumentException("Announcement not found with id: " + id);
        }

        existingAnnouncement.setTitle(announcement.getTitle());
        existingAnnouncement.setContent(announcement.getContent());

        announcementMapper.updateById(existingAnnouncement);
        return existingAnnouncement;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 57. `DELETE /api/admin/oa/announcement/{id}` — 删除公告：删除公告

- **接口标识**：`DELETE /api/admin/oa/announcement/{id}`（Controller：`AnnouncementController.deleteAnnouncement`，`src/main/java/com/petshop/controller/admin/oa/AnnouncementController.java:75`；方法头行 `76`）
- **模块/用途**：`oa`；删除公告：删除公告
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `AnnouncementController.deleteAnnouncement`（`src/main/java/com/petshop/controller/admin/oa/AnnouncementController.java:76`）
  - `AnnouncementService.delete`（`src/main/java/com/petshop/service/AnnouncementService.java:102`）
    - `AnnouncementMapper.selectById` **[READ]** 表 `announcement`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AnnouncementMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AnnouncementMapper.deleteById` **[DELETE]** 表 `announcement`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/mapper/AnnouncementMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`DELETE` `announcement`（`AnnouncementMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`announcement`
- **事务边界**：
  - `AnnouncementService.delete`（`src/main/java/com/petshop/service/AnnouncementService.java:102`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AnnouncementController.deleteAnnouncement` → `AnnouncementService.delete` [遗留核心业务]（AnnouncementController:78）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：删除 `announcement`：物理删除（未发现 @TableLogic）；`AnnouncementMapper.deleteById`。
  - 拒绝/异常业务规则：当 `announcement == null` 时 → `throw new IllegalArgumentException("Announcement not found with id: " + id)`（AnnouncementService.delete:104）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AnnouncementService.delete:104` `announcement == null` → `throw new IllegalArgumentException("Announcement not found with id: " + id)`
- **异常触发条件**：
  - `AnnouncementService.delete:105` 抛出 `IllegalArgumentException`：`throw new IllegalArgumentException("Announcement not found with id: " + id)`
- **数据修改及副作用明细**：
  - `AnnouncementService.delete:107` → `AnnouncementMapper.deleteById` **DELETE** `announcement`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`AnnouncementMapper.selectById`→`announcement`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`announcement` 先读后写（`AnnouncementMapper.deleteById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 79 行）：`return ResponseEntity.ok(ApiResponse.success("公告删除成功", true));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        announcementService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("公告删除成功", true));
```

`AnnouncementService.delete`（`src/main/java/com/petshop/service/AnnouncementService.java:102`；方法体共 5 行）：

```java
        Announcement announcement = announcementMapper.selectById(id);
        if (announcement == null) {
            throw new IllegalArgumentException("Announcement not found with id: " + id);
        }
        announcementMapper.deleteById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 58. `POST /api/admin/oa/announcement/{id}/publish` — 发布公告：发布草稿状态的公告，发布后所有人可见

- **接口标识**：`POST /api/admin/oa/announcement/{id}/publish`（Controller：`AnnouncementController.publishAnnouncement`，`src/main/java/com/petshop/controller/admin/oa/AnnouncementController.java:89`；方法头行 `90`）
- **模块/用途**：`oa`；发布公告：发布草稿状态的公告，发布后所有人可见
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `AnnouncementController.publishAnnouncement`（`src/main/java/com/petshop/controller/admin/oa/AnnouncementController.java:90`）
  - `AnnouncementService.findEntityById`（`src/main/java/com/petshop/service/AnnouncementService.java:35`）
    - `AnnouncementMapper.selectById` **[READ]** 表 `announcement`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AnnouncementMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `AnnouncementService.publish`（`src/main/java/com/petshop/service/AnnouncementService.java:78`）
    - `AnnouncementMapper.selectById` **[READ]** 表 `announcement`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AnnouncementMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AnnouncementMapper.updateById` **[UPDATE]** 表 `announcement`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AnnouncementMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `announcement`（`AnnouncementMapper.updateById`，字段：status）
- **关联数据表**：`announcement`
- **事务边界**：
  - `AnnouncementService.publish`（`src/main/java/com/petshop/service/AnnouncementService.java:78`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AnnouncementController.publishAnnouncement` → `AnnouncementService.findEntityById` [遗留核心业务]（AnnouncementController:92）；`AnnouncementController.publishAnnouncement` → `AnnouncementService.publish` [遗留核心业务]（AnnouncementController:96）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `announcement`：可写字段/赋值 [status]（AnnouncementService.publish 内变量 `announcement` 的 setter）；`AnnouncementMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `announcement == null` 时 → `return ResponseEntity.ok(ApiResponse.success("公告不存在", false))`（AnnouncementController.publishAnnouncement:93）；当 `announcement == null` 时 → `throw new IllegalArgumentException("Announcement not found with id: " + id)`（AnnouncementService.publish:80）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AnnouncementController.publishAnnouncement:93` `announcement == null` → `return ResponseEntity.ok(ApiResponse.success("公告不存在", false))`
  - [拒绝/异常] `AnnouncementService.publish:80` `announcement == null` → `throw new IllegalArgumentException("Announcement not found with id: " + id)`
- **异常触发条件**：
  - `AnnouncementService.publish:81` 抛出 `IllegalArgumentException`：`throw new IllegalArgumentException("Announcement not found with id: " + id)`
- **数据修改及副作用明细**：
  - `AnnouncementService.publish:85` → `AnnouncementMapper.updateById` **UPDATE** `announcement`；字段：status（AnnouncementService.publish 内变量 `announcement` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`AnnouncementMapper.selectById`→`announcement`、`AnnouncementMapper.selectById`→`announcement`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`announcement` 先读后写（`AnnouncementMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 94 行）：`return ResponseEntity.ok(ApiResponse.success("公告不存在", false));`
  - Controller 返回（第 97 行）：`return ResponseEntity.ok(ApiResponse.success("公告发布成功", true));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Announcement announcement = announcementService.findEntityById(id);
        if (announcement == null) {
            return ResponseEntity.ok(ApiResponse.success("公告不存在", false));
        }
        announcementService.publish(id);
        return ResponseEntity.ok(ApiResponse.success("公告发布成功", true));
```

`AnnouncementService.findEntityById`（`src/main/java/com/petshop/service/AnnouncementService.java:35`；方法体共 1 行）：

```java
        return announcementMapper.selectById(id);
```

`AnnouncementService.publish`（`src/main/java/com/petshop/service/AnnouncementService.java:78`；方法体共 8 行）：

```java
        Announcement announcement = announcementMapper.selectById(id);
        if (announcement == null) {
            throw new IllegalArgumentException("Announcement not found with id: " + id);
        }

        announcement.setStatus("published");
        announcementMapper.updateById(announcement);
        return announcement;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 59. `POST /api/admin/oa/announcement/{id}/unpublish` — 下架公告：下架已发布的公告

- **接口标识**：`POST /api/admin/oa/announcement/{id}/unpublish`（Controller：`AnnouncementController.unpublishAnnouncement`，`src/main/java/com/petshop/controller/admin/oa/AnnouncementController.java:107`；方法头行 `108`）
- **模块/用途**：`oa`；下架公告：下架已发布的公告
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `AnnouncementController.unpublishAnnouncement`（`src/main/java/com/petshop/controller/admin/oa/AnnouncementController.java:108`）
  - `AnnouncementService.findEntityById`（`src/main/java/com/petshop/service/AnnouncementService.java:35`）
    - `AnnouncementMapper.selectById` **[READ]** 表 `announcement`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AnnouncementMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `AnnouncementService.unpublish`（`src/main/java/com/petshop/service/AnnouncementService.java:90`）
    - `AnnouncementMapper.selectById` **[READ]** 表 `announcement`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AnnouncementMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AnnouncementMapper.updateById` **[UPDATE]** 表 `announcement`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AnnouncementMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `announcement`（`AnnouncementMapper.updateById`，字段：status）
- **关联数据表**：`announcement`
- **事务边界**：
  - `AnnouncementService.unpublish`（`src/main/java/com/petshop/service/AnnouncementService.java:90`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AnnouncementController.unpublishAnnouncement` → `AnnouncementService.findEntityById` [遗留核心业务]（AnnouncementController:110）；`AnnouncementController.unpublishAnnouncement` → `AnnouncementService.unpublish` [遗留核心业务]（AnnouncementController:114）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `announcement`：可写字段/赋值 [status]（AnnouncementService.unpublish 内变量 `announcement` 的 setter）；`AnnouncementMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `announcement == null` 时 → `return ResponseEntity.ok(ApiResponse.success("公告不存在", false))`（AnnouncementController.unpublishAnnouncement:111）；当 `announcement == null` 时 → `throw new IllegalArgumentException("Announcement not found with id: " + id)`（AnnouncementService.unpublish:92）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AnnouncementController.unpublishAnnouncement:111` `announcement == null` → `return ResponseEntity.ok(ApiResponse.success("公告不存在", false))`
  - [拒绝/异常] `AnnouncementService.unpublish:92` `announcement == null` → `throw new IllegalArgumentException("Announcement not found with id: " + id)`
- **异常触发条件**：
  - `AnnouncementService.unpublish:93` 抛出 `IllegalArgumentException`：`throw new IllegalArgumentException("Announcement not found with id: " + id)`
- **数据修改及副作用明细**：
  - `AnnouncementService.unpublish:97` → `AnnouncementMapper.updateById` **UPDATE** `announcement`；字段：status（AnnouncementService.unpublish 内变量 `announcement` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`AnnouncementMapper.selectById`→`announcement`、`AnnouncementMapper.selectById`→`announcement`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`announcement` 先读后写（`AnnouncementMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 112 行）：`return ResponseEntity.ok(ApiResponse.success("公告不存在", false));`
  - Controller 返回（第 115 行）：`return ResponseEntity.ok(ApiResponse.success("公告下架成功", true));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Announcement announcement = announcementService.findEntityById(id);
        if (announcement == null) {
            return ResponseEntity.ok(ApiResponse.success("公告不存在", false));
        }
        announcementService.unpublish(id);
        return ResponseEntity.ok(ApiResponse.success("公告下架成功", true));
```

`AnnouncementService.findEntityById`（`src/main/java/com/petshop/service/AnnouncementService.java:35`；方法体共 1 行）：

```java
        return announcementMapper.selectById(id);
```

`AnnouncementService.unpublish`（`src/main/java/com/petshop/service/AnnouncementService.java:90`；方法体共 8 行）：

```java
        Announcement announcement = announcementMapper.selectById(id);
        if (announcement == null) {
            throw new IllegalArgumentException("Announcement not found with id: " + id);
        }

        announcement.setStatus("draft");
        announcementMapper.updateById(announcement);
        return announcement;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 60. `GET /api/admin/oa/announcement/{id}` — 获取公告详情：根据公告 ID 获取公告详细信息

- **接口标识**：`GET /api/admin/oa/announcement/{id}`（Controller：`AnnouncementController.getAnnouncementDetail`，`src/main/java/com/petshop/controller/admin/oa/AnnouncementController.java:125`；方法头行 `126`）
- **模块/用途**：`oa`；获取公告详情：根据公告 ID 获取公告详细信息
- **返回类型**：`ResponseEntity<ApiResponse<Announcement>>`

**主要调用链**

- `AnnouncementController.getAnnouncementDetail`（`src/main/java/com/petshop/controller/admin/oa/AnnouncementController.java:126`）
  - `AnnouncementService.findEntityById`（`src/main/java/com/petshop/service/AnnouncementService.java:35`）
    - `AnnouncementMapper.selectById` **[READ]** 表 `announcement`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AnnouncementMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`announcement`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AnnouncementController.getAnnouncementDetail` → `AnnouncementService.findEntityById` [遗留核心业务]（AnnouncementController:128）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`AnnouncementMapper.selectById` 查 `announcement`：主键 id = 入参。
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
  - Controller 返回（第 129 行）：`return ResponseEntity.ok(ApiResponse.success(announcement));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Announcement announcement = announcementService.findEntityById(id);
        return ResponseEntity.ok(ApiResponse.success(announcement));
```

`AnnouncementService.findEntityById`（`src/main/java/com/petshop/service/AnnouncementService.java:35`；方法体共 1 行）：

```java
        return announcementMapper.selectById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 61. `GET /api/admin/oa/announcement/list` — 获取公告列表：获取公告列表，支持状态、关键字、日期范围筛选

- **接口标识**：`GET /api/admin/oa/announcement/list`（Controller：`AnnouncementController.getAnnouncementList`，`src/main/java/com/petshop/controller/admin/oa/AnnouncementController.java:142`；方法头行 `143`）
- **模块/用途**：`oa`；获取公告列表：获取公告列表，支持状态、关键字、日期范围筛选
- **返回类型**：`ResponseEntity<ApiResponse<List<Announcement>>>`

**主要调用链**

- `AnnouncementController.getAnnouncementList`（`src/main/java/com/petshop/controller/admin/oa/AnnouncementController.java:143`）
  - `AnnouncementService.findAll`（`src/main/java/com/petshop/service/AnnouncementService.java:39`）
    - `AnnouncementMapper.selectPage` **[READ]** 表 `announcement`；条件：`Wrapper/条件对象：page, new LambdaQueryWrapper<Announcement>() .orderByDesc(Announcement::getCreatedAt)`（来源 `src/main/java/com/petshop/mapper/AnnouncementMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`announcement`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AnnouncementController.getAnnouncementList` → `AnnouncementService.findAll` [遗留核心业务]（AnnouncementController:149）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`AnnouncementMapper.selectPage` 查 `announcement`：Wrapper/条件对象：page, new LambdaQueryWrapper<Announcement>() .orderByDesc(Announcement::getCreatedAt)。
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
  - Controller 返回（第 150 行）：`return ResponseEntity.ok(ApiResponse.success(page.getContent()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        org.springframework.data.domain.Page<Announcement> page = announcementService.findAll(org.springframework.data.domain.Pageable.unpaged());
        return ResponseEntity.ok(ApiResponse.success(page.getContent()));
```

`AnnouncementService.findAll`（`src/main/java/com/petshop/service/AnnouncementService.java:39`；方法体共 4 行）：

```java
        Page<Announcement> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        Page<Announcement> result = announcementMapper.selectPage(page, new LambdaQueryWrapper<Announcement>()
                .orderByDesc(Announcement::getCreatedAt));
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 62. `GET /api/admin/oa/announcement/stats` — 获取公告统计：获取公告统计数据，包括总公告数、发布数、草稿数等

- **接口标识**：`GET /api/admin/oa/announcement/stats`（Controller：`AnnouncementController.getAnnouncementStats`，`src/main/java/com/petshop/controller/admin/oa/AnnouncementController.java:161`；方法头行 `162`）
- **模块/用途**：`oa`；获取公告统计：获取公告统计数据，包括总公告数、发布数、草稿数等
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `AnnouncementController.getAnnouncementStats`（`src/main/java/com/petshop/controller/admin/oa/AnnouncementController.java:162`）
  - `AnnouncementService.findAll`（`src/main/java/com/petshop/service/AnnouncementService.java:39`）
    - `AnnouncementMapper.selectPage` **[READ]** 表 `announcement`；条件：`Wrapper/条件对象：page, new LambdaQueryWrapper<Announcement>() .orderByDesc(Announcement::getCreatedAt)`（来源 `src/main/java/com/petshop/mapper/AnnouncementMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`announcement`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AnnouncementController.getAnnouncementStats` → `AnnouncementService.findAll` [遗留核心业务]（AnnouncementController:164）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`AnnouncementMapper.selectPage` 查 `announcement`：Wrapper/条件对象：page, new LambdaQueryWrapper<Announcement>() .orderByDesc(Announcement::getCreatedAt)。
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
  - Controller 返回（第 170 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：`AnnouncementController.getAnnouncementStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> stats = new HashMap<>();
        org.springframework.data.domain.Page<Announcement> page = announcementService.findAll(org.springframework.data.domain.Pageable.unpaged());
        List<Announcement> all = page.getContent();
        stats.put("totalCount", all.size());
        stats.put("publishedCount", all.stream().filter(a -> "published".equals(a.getStatus())).count());
        stats.put("draftCount", all.stream().filter(a -> "draft".equals(a.getStatus())).count());
        stats.put("unpublishedCount", all.stream().filter(a -> "unpublished".equals(a.getStatus())).count());
        return ResponseEntity.ok(ApiResponse.success(stats));
```

`AnnouncementService.findAll`（`src/main/java/com/petshop/service/AnnouncementService.java:39`；方法体共 4 行）：

```java
        Page<Announcement> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        Page<Announcement> result = announcementMapper.selectPage(page, new LambdaQueryWrapper<Announcement>()
                .orderByDesc(Announcement::getCreatedAt));
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 63. `GET /api/admin/oa/log/list` — 获取操作日志列表：获取操作日志列表，支持按操作人、操作类型、操作对象、日期范围筛选

- **接口标识**：`GET /api/admin/oa/log/list`（Controller：`LogController.getLogList`，`src/main/java/com/petshop/controller/admin/oa/LogController.java:50`；方法头行 `51`）
- **模块/用途**：`oa`；获取操作日志列表：获取操作日志列表，支持按操作人、操作类型、操作对象、日期范围筛选
- **返回类型**：`ResponseEntity<ApiResponse<List<OaOperationLog>>>`

**主要调用链**

- `LogController.getLogList`（`src/main/java/com/petshop/controller/admin/oa/LogController.java:51`）
  - `OaOperationLogServiceImpl.findByOperatorId`（`src/main/java/com/petshop/service/impl/OaOperationLogServiceImpl.java:26`）
  - `OaOperationLogServiceImpl.findByObject`（`src/main/java/com/petshop/service/impl/OaOperationLogServiceImpl.java:31`）
  - `OaOperationLogServiceImpl.findByOperationType`（`src/main/java/com/petshop/service/impl/OaOperationLogServiceImpl.java:43`）
  - `OaOperationLogServiceImpl.findByMerchantAndTimeRange`（`src/main/java/com/petshop/service/impl/OaOperationLogServiceImpl.java:36`）
  - `BaseMapper.selectList` **[READ]** 表 `oa_operation_log`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/service/impl/OaOperationLogServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/admin/oa/LogController.java:51）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`oa_operation_log`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`LogController.getLogList` → `OaOperationLogServiceImpl.findByOperatorId` [遗留核心业务]（LogController:61）；`LogController.getLogList` → `OaOperationLogServiceImpl.findByObject` [遗留核心业务]（LogController:63）；`LogController.getLogList` → `OaOperationLogServiceImpl.findByOperationType` [遗留核心业务]（LogController:65）；`LogController.getLogList` → `OaOperationLogServiceImpl.findByMerchantAndTimeRange` [遗留核心业务]（LogController:67）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaOperationLogServiceImpl.findByOperatorId`、`OaOperationLogServiceImpl.findByObject`、`OaOperationLogServiceImpl.findByOperationType`、`OaOperationLogServiceImpl.findByMerchantAndTimeRange`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectList` 查 `oa_operation_log`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `LogController.getLogList:60` `operatorId != null` → `logs = logService.findByOperatorId(operatorId)`
  - [分支] `LogController.getLogList:62` `objectType != null && objectId != null` → `logs = logService.findByObject(objectType, objectId)`
  - [分支] `LogController.getLogList:64` `operationType != null` → `logs = logService.findByOperationType(0, operationType)`
  - [分支] `LogController.getLogList:66` `startDate != null && endDate != null` → `logs = logService.findByMerchantAndTimeRange(0,; startDate.atStartOfDay(), endDate.atTime(23, 59, 59))`
  - [分支] `LogController.getLogList:69` `else（前面条件均不满足）` → `logs = logService.list()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 72 行）：`return ResponseEntity.ok(ApiResponse.success(logs));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<OaOperationLog> logs;
        if (operatorId != null) {
            logs = logService.findByOperatorId(operatorId);
        } else if (objectType != null && objectId != null) {
            logs = logService.findByObject(objectType, objectId);
        } else if (operationType != null) {
            logs = logService.findByOperationType(0, operationType);
        } else if (startDate != null && endDate != null) {
            logs = logService.findByMerchantAndTimeRange(0,
                startDate.atStartOfDay(), endDate.atTime(23, 59, 59));
        } else {
            logs = logService.list();
        }
        return ResponseEntity.ok(ApiResponse.success(logs));
```

`OaOperationLogServiceImpl.findByOperatorId`（`src/main/java/com/petshop/service/impl/OaOperationLogServiceImpl.java:26`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 3 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 64. `GET /api/admin/oa/log/{id}` — 获取操作日志详情：根据日志 ID 获取操作日志详细信息

- **接口标识**：`GET /api/admin/oa/log/{id}`（Controller：`LogController.getLogDetail`，`src/main/java/com/petshop/controller/admin/oa/LogController.java:82`；方法头行 `83`）
- **模块/用途**：`oa`；获取操作日志详情：根据日志 ID 获取操作日志详细信息
- **返回类型**：`ResponseEntity<ApiResponse<OaOperationLog>>`

**主要调用链**

- `LogController.getLogDetail`（`src/main/java/com/petshop/controller/admin/oa/LogController.java:83`）
  - `BaseMapper.selectById` **[READ]** 表 `oa_operation_log`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/impl/OaOperationLogServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/admin/oa/LogController.java:83）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`oa_operation_log`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectById` 查 `oa_operation_log`：主键 id = 入参。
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
  - Controller 返回（第 86 行）：`return ResponseEntity.ok(ApiResponse.success(log));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        OaOperationLog log = logService.getById(id);
        return ResponseEntity.ok(ApiResponse.success(log));
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 65. `GET /api/admin/oa/log/stats` — 获取操作日志统计：获取操作日志统计数据，包括总操作数、各类型操作数量等

- **接口标识**：`GET /api/admin/oa/log/stats`（Controller：`LogController.getLogStats`，`src/main/java/com/petshop/controller/admin/oa/LogController.java:99`；方法头行 `100`）
- **模块/用途**：`oa`；获取操作日志统计：获取操作日志统计数据，包括总操作数、各类型操作数量等
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `LogController.getLogStats`（`src/main/java/com/petshop/controller/admin/oa/LogController.java:100`）
  - `OaOperationLogServiceImpl.findByMerchantAndTimeRange`（`src/main/java/com/petshop/service/impl/OaOperationLogServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`LogController.getLogStats` → `OaOperationLogServiceImpl.findByMerchantAndTimeRange` [遗留核心业务]（LogController:107）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaOperationLogServiceImpl.findByMerchantAndTimeRange`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 122 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：`LogController.getLogStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> stats = new HashMap<>();
        List<OaOperationLog> logs = logService.findByMerchantAndTimeRange(0,
            startDate.atStartOfDay(), endDate.atTime(23, 59, 59));

        stats.put("totalCount", logs.size());
        stats.put("createCount", logs.stream()
            .filter(l -> "CREATE".equals(l.getOperationType())).count());
        stats.put("updateCount", logs.stream()
            .filter(l -> "UPDATE".equals(l.getOperationType())).count());
        stats.put("deleteCount", logs.stream()
            .filter(l -> "DELETE".equals(l.getOperationType())).count());
        stats.put("approveCount", logs.stream()
            .filter(l -> "APPROVE".equals(l.getOperationType())).count());
        stats.put("rejectCount", logs.stream()
            .filter(l -> "REJECT".equals(l.getOperationType())).count());

        return ResponseEntity.ok(ApiResponse.success(stats));
```

`OaOperationLogServiceImpl.findByMerchantAndTimeRange`（`src/main/java/com/petshop/service/impl/OaOperationLogServiceImpl.java:36`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaOperationLogServiceImpl.findByMerchantAndTimeRange），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 66. `GET /api/admin/oa/log/stats/operator` — 获取操作人统计：获取各操作人的操作次数统计

- **接口标识**：`GET /api/admin/oa/log/stats/operator`（Controller：`LogController.getOperatorStats`，`src/main/java/com/petshop/controller/admin/oa/LogController.java:133`；方法头行 `134`）
- **模块/用途**：`oa`；获取操作人统计：获取各操作人的操作次数统计
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `LogController.getOperatorStats`（`src/main/java/com/petshop/controller/admin/oa/LogController.java:134`）
  - `OaOperationLogServiceImpl.findByMerchantAndTimeRange`（`src/main/java/com/petshop/service/impl/OaOperationLogServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`LogController.getOperatorStats` → `OaOperationLogServiceImpl.findByMerchantAndTimeRange` [遗留核心业务]（LogController:141）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaOperationLogServiceImpl.findByMerchantAndTimeRange`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 150 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：`LogController.getOperatorStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> stats = new HashMap<>();
        List<OaOperationLog> logs = logService.findByMerchantAndTimeRange(0,
            startDate.atStartOfDay(), endDate.atTime(23, 59, 59));

        Map<String, Long> operatorStats = logs.stream()
            .collect(java.util.stream.Collectors.groupingBy(
                OaOperationLog::getOperatorName,
                java.util.stream.Collectors.counting()));

        stats.put("operatorStats", operatorStats);
        return ResponseEntity.ok(ApiResponse.success(stats));
```

`OaOperationLogServiceImpl.findByMerchantAndTimeRange`（`src/main/java/com/petshop/service/impl/OaOperationLogServiceImpl.java:36`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaOperationLogServiceImpl.findByMerchantAndTimeRange），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 67. `GET /api/admin/oa/log/stats/type` — 获取操作类型分布：获取各操作类型的数量分布

- **接口标识**：`GET /api/admin/oa/log/stats/type`（Controller：`LogController.getTypeStats`，`src/main/java/com/petshop/controller/admin/oa/LogController.java:161`；方法头行 `162`）
- **模块/用途**：`oa`；获取操作类型分布：获取各操作类型的数量分布
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `LogController.getTypeStats`（`src/main/java/com/petshop/controller/admin/oa/LogController.java:162`）
  - `OaOperationLogServiceImpl.findByMerchantAndTimeRange`（`src/main/java/com/petshop/service/impl/OaOperationLogServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`LogController.getTypeStats` → `OaOperationLogServiceImpl.findByMerchantAndTimeRange` [遗留核心业务]（LogController:169）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaOperationLogServiceImpl.findByMerchantAndTimeRange`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 178 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：`LogController.getTypeStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> stats = new HashMap<>();
        List<OaOperationLog> logs = logService.findByMerchantAndTimeRange(0,
            startDate.atStartOfDay(), endDate.atTime(23, 59, 59));

        Map<String, Long> typeStats = logs.stream()
            .collect(java.util.stream.Collectors.groupingBy(
                OaOperationLog::getOperationType,
                java.util.stream.Collectors.counting()));

        stats.put("typeStats", typeStats);
        return ResponseEntity.ok(ApiResponse.success(stats));
```

`OaOperationLogServiceImpl.findByMerchantAndTimeRange`（`src/main/java/com/petshop/service/impl/OaOperationLogServiceImpl.java:36`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaOperationLogServiceImpl.findByMerchantAndTimeRange），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 68. `GET /api/admin/oa/log/export` — 导出操作日志：导出操作日志为 Excel 文件

- **接口标识**：`GET /api/admin/oa/log/export`（Controller：`LogController.exportLogs`，`src/main/java/com/petshop/controller/admin/oa/LogController.java:192`；方法头行 `193`）
- **模块/用途**：`oa`；导出操作日志：导出操作日志为 Excel 文件
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, String>>>`

**主要调用链**

- `LogController.exportLogs`（`src/main/java/com/petshop/controller/admin/oa/LogController.java:193`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 203 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - 组装/转换：`LogController.exportLogs` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, String> result = new HashMap<>();
        result.put("downloadUrl", "/api/admin/oa/log/export?startDate=" + startDate + "&endDate=" + endDate);
        result.put("message", "导出准备中，请稍后下载");
        return ResponseEntity.ok(ApiResponse.success(result));
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 69. `POST /api/admin/oa/notification` — 创建通知：创建新的系统通知，可发送给指定用户或全体用户

- **接口标识**：`POST /api/admin/oa/notification`（Controller：`NotificationController.createNotification`，`src/main/java/com/petshop/controller/admin/oa/NotificationController.java:43`；方法头行 `44`）
- **模块/用途**：`oa`；创建通知：创建新的系统通知，可发送给指定用户或全体用户
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `NotificationController.createNotification`（`src/main/java/com/petshop/controller/admin/oa/NotificationController.java:44`）
  - `NotificationService.save`（`src/main/java/com/petshop/service/NotificationService.java:20`）
    - `NotificationMapper.insert` **[INSERT]** 表 `notification`（来源 `src/main/java/com/petshop/mapper/NotificationMapper.java:14`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `notification`（`NotificationMapper.insert`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`notification`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`NotificationController.createNotification` → `NotificationService.save` [遗留核心业务]（NotificationController:46）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：新增 `notification`：写入字段 [未在本调用链发现显式字段赋值（由入参对象/默认值承载）]（入参对象）；使用 `NotificationMapper.insert`。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `NotificationService.save:21` → `NotificationMapper.insert` **INSERT** `notification`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；未发现唯一索引/锁保护，重复数据风险较高
- **返回数据组装逻辑**：
  - Controller 返回（第 47 行）：`return ResponseEntity.ok(ApiResponse.success("通知创建成功", notification.getId()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        notificationService.save(notification);
        return ResponseEntity.ok(ApiResponse.success("通知创建成功", notification.getId()));
```

`NotificationService.save`（`src/main/java/com/petshop/service/NotificationService.java:20`；方法体共 1 行）：

```java
        notificationMapper.insert(notification);
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 70. `GET /api/admin/oa/notification/{id}` — 获取通知详情：根据通知 ID 获取通知详细信息

- **接口标识**：`GET /api/admin/oa/notification/{id}`（Controller：`NotificationController.getNotificationDetail`，`src/main/java/com/petshop/controller/admin/oa/NotificationController.java:57`；方法头行 `58`）
- **模块/用途**：`oa`；获取通知详情：根据通知 ID 获取通知详细信息
- **返回类型**：`ResponseEntity<ApiResponse<Notification>>`

**主要调用链**

- `NotificationController.getNotificationDetail`（`src/main/java/com/petshop/controller/admin/oa/NotificationController.java:58`）
  - `NotificationService.findById`（`src/main/java/com/petshop/service/NotificationService.java:42`）
    - `NotificationMapper.selectById` **[READ]** 表 `notification`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/NotificationMapper.java:14`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`notification`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`NotificationController.getNotificationDetail` → `NotificationService.findById` [遗留核心业务]（NotificationController:60）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`NotificationMapper.selectById` 查 `notification`：主键 id = 入参。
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
  - Controller 返回（第 61 行）：`return ResponseEntity.ok(ApiResponse.success(notification));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Notification notification = notificationService.findById(id);
        return ResponseEntity.ok(ApiResponse.success(notification));
```

`NotificationService.findById`（`src/main/java/com/petshop/service/NotificationService.java:42`；方法体共 1 行）：

```java
        return notificationMapper.selectById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 71. `DELETE /api/admin/oa/notification/{id}` — 删除通知：删除通知

- **接口标识**：`DELETE /api/admin/oa/notification/{id}`（Controller：`NotificationController.deleteNotification`，`src/main/java/com/petshop/controller/admin/oa/NotificationController.java:71`；方法头行 `72`）
- **模块/用途**：`oa`；删除通知：删除通知
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `NotificationController.deleteNotification`（`src/main/java/com/petshop/controller/admin/oa/NotificationController.java:72`）
  - `NotificationService.deleteNotification`（`src/main/java/com/petshop/service/NotificationService.java:73`）
    - `NotificationMapper.deleteById` **[DELETE]** 表 `notification`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/mapper/NotificationMapper.java:14`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`DELETE` `notification`（`NotificationMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`notification`
- **事务边界**：
  - `NotificationService.deleteNotification`（`src/main/java/com/petshop/service/NotificationService.java:73`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`NotificationController.deleteNotification` → `NotificationService.deleteNotification` [遗留核心业务]（NotificationController:74）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：删除 `notification`：物理删除（未发现 @TableLogic）；`NotificationMapper.deleteById`。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `NotificationService.deleteNotification:74` → `NotificationMapper.deleteById` **DELETE** `notification`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在并发更新风险：未见乐观锁/行锁/条件更新影响行数校验或同步锁；先读后写或状态检查与更新分离时可能后写覆盖先写（待确认数据库隔离级别与业务容忍度）
- **返回数据组装逻辑**：
  - Controller 返回（第 75 行）：`return ResponseEntity.ok(ApiResponse.success("通知删除成功", true));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        notificationService.deleteNotification(id);
        return ResponseEntity.ok(ApiResponse.success("通知删除成功", true));
```

`NotificationService.deleteNotification`（`src/main/java/com/petshop/service/NotificationService.java:73`；方法体共 1 行）：

```java
        notificationMapper.deleteById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 72. `GET /api/admin/oa/notification/list` — 获取通知列表：获取通知列表，支持按用户、类型、已读状态筛选

- **接口标识**：`GET /api/admin/oa/notification/list`（Controller：`NotificationController.getNotificationList`，`src/main/java/com/petshop/controller/admin/oa/NotificationController.java:89`；方法头行 `90`）
- **模块/用途**：`oa`；获取通知列表：获取通知列表，支持按用户、类型、已读状态筛选
- **返回类型**：`ResponseEntity<ApiResponse<List<NotificationDTO>>>`

**主要调用链**

- `NotificationController.getNotificationList`（`src/main/java/com/petshop/controller/admin/oa/NotificationController.java:90`）
  - `NotificationService.findByUserId`（`src/main/java/com/petshop/service/NotificationService.java:24`）
    - `NotificationMapper.selectList` **[READ]** 表 `notification`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/NotificationMapper.java:14`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `NotificationService.toDTO`（`src/main/java/com/petshop/service/NotificationService.java:113`）
  - `NotificationService.findByUserId`（`src/main/java/com/petshop/service/NotificationService.java:24`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`notification`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`NotificationController.getNotificationList` → `NotificationService.findByUserId` [遗留核心业务]（NotificationController:97）；`NotificationService.findByUserId` → `NotificationService.toDTO` [遗留核心业务]（NotificationService:38）；`NotificationController.getNotificationList` → `NotificationService.findByUserId` [遗留核心业务]（NotificationController:99）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`NotificationMapper.selectList` 查 `notification`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(Notification::getType, type)；wrapper..eq(Notification::getIsRead, isRead)。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `NotificationController.getNotificationList:96` `userId != null` → `notifications = notificationService.findByUserId(userId, type, isRead)`
  - [分支] `NotificationController.getNotificationList:98` `else（前面条件均不满足）` → `notifications = notificationService.findByUserId(0, type, isRead)`
  - [分支] `NotificationService.findByUserId:29` `type != null && !type.isEmpty()` → `wrapper.eq(Notification::getType, type)`
  - [分支] `NotificationService.findByUserId:32` `isRead != null` → `wrapper.eq(Notification::getIsRead, isRead)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 101 行）：`return ResponseEntity.ok(ApiResponse.success(notifications));`
  - 组装/转换：`NotificationService.findByUserId` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<NotificationDTO> notifications;
        if (userId != null) {
            notifications = notificationService.findByUserId(userId, type, isRead);
        } else {
            notifications = notificationService.findByUserId(0, type, isRead);
        }
        return ResponseEntity.ok(ApiResponse.success(notifications));
```

`NotificationService.findByUserId`（`src/main/java/com/petshop/service/NotificationService.java:24`；方法体共 15 行）：

```java
        LambdaQueryWrapper<Notification> wrapper = new LambdaQueryWrapper<Notification>()
                .eq(Notification::getUserId, userId)
                .orderByDesc(Notification::getCreatedAt);

        if (type != null && !type.isEmpty()) {
            wrapper.eq(Notification::getType, type);
        }
        if (isRead != null) {
            wrapper.eq(Notification::getIsRead, isRead);
        }

        List<Notification> notifications = notificationMapper.selectList(wrapper);
        return notifications.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
```

`NotificationService.toDTO`（`src/main/java/com/petshop/service/NotificationService.java:113`；方法体共 9 行）：

```java
        return NotificationDTO.builder()
                .id(notification.getId())
                .type(notification.getType())
                .title(notification.getTitle())
                .summary(notification.getSummary())
                .content(notification.getContent())
                .isRead(notification.getIsRead())
                .createTime(notification.getCreatedAt())
                .build();
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 73. `POST /api/admin/oa/notification/{id}/read` — 标记通知为已读：将指定通知标记为已读状态

- **接口标识**：`POST /api/admin/oa/notification/{id}/read`（Controller：`NotificationController.markAsRead`，`src/main/java/com/petshop/controller/admin/oa/NotificationController.java:113`；方法头行 `114`）
- **模块/用途**：`oa`；标记通知为已读：将指定通知标记为已读状态
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `NotificationController.markAsRead`（`src/main/java/com/petshop/controller/admin/oa/NotificationController.java:114`）
  - `NotificationService.markAsRead`（`src/main/java/com/petshop/service/NotificationService.java:52`）
    - `NotificationMapper.selectById` **[READ]** 表 `notification`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/NotificationMapper.java:14`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `NotificationMapper.updateById` **[UPDATE]** 表 `notification`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/NotificationMapper.java:14`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `notification`（`NotificationMapper.updateById`，字段：isRead）
- **关联数据表**：`notification`
- **事务边界**：
  - `NotificationService.markAsRead`（`src/main/java/com/petshop/service/NotificationService.java:52`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`NotificationController.markAsRead` → `NotificationService.markAsRead` [遗留核心业务]（NotificationController:116）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `notification`：可写字段/赋值 [isRead]（NotificationService.markAsRead 内变量 `notification` 的 setter）；`NotificationMapper.updateById`，条件 `主键 id = 入参`。
  - 处理分支规则：当 `notification != null` 时 → `notification.setIsRead(true)`（NotificationService.markAsRead:54）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `NotificationService.markAsRead:54` `notification != null` → `notification.setIsRead(true)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `NotificationService.markAsRead:56` → `NotificationMapper.updateById` **UPDATE** `notification`；字段：isRead（NotificationService.markAsRead 内变量 `notification` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`NotificationMapper.selectById`→`notification`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`notification` 先读后写（`NotificationMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 117 行）：`return ResponseEntity.ok(ApiResponse.success("标记已读成功", true));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        notificationService.markAsRead(id);
        return ResponseEntity.ok(ApiResponse.success("标记已读成功", true));
```

`NotificationService.markAsRead`（`src/main/java/com/petshop/service/NotificationService.java:52`；方法体共 5 行）：

```java
        Notification notification = notificationMapper.selectById(id);
        if (notification != null) {
            notification.setIsRead(true);
            notificationMapper.updateById(notification);
        }
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 74. `POST /api/admin/oa/notification/batch-read` — 批量标记已读：将多个通知批量标记为已读状态

- **接口标识**：`POST /api/admin/oa/notification/batch-read`（Controller：`NotificationController.markBatchAsRead`，`src/main/java/com/petshop/controller/admin/oa/NotificationController.java:127`；方法头行 `128`）
- **模块/用途**：`oa`；批量标记已读：将多个通知批量标记为已读状态
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `NotificationController.markBatchAsRead`（`src/main/java/com/petshop/controller/admin/oa/NotificationController.java:128`）
  - `NotificationService.markBatchAsRead`（`src/main/java/com/petshop/service/NotificationService.java:66`）
    - `NotificationMapper.markAsReadByIds` **[UPDATE]** 表 `notification`；条件：`WHERE id IN <foreach collection='ids' item='id' open='(' separator=',' close=')'> #{id} </foreach> AND user_id = #{userId} </script>`（来源 `src/main/java/com/petshop/mapper/NotificationMapper.java:23`）；SQL 来源：src/main/java/com/petshop/mapper/NotificationMapper.java:23 (@Update)

- **可能产生的副作用**：`UPDATE` `notification`（`NotificationMapper.markAsReadByIds`，字段：SQL SET: is_read = true）
- **关联数据表**：`notification`
- **事务边界**：
  - `NotificationService.markBatchAsRead`（`src/main/java/com/petshop/service/NotificationService.java:66`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`NotificationController.markBatchAsRead` → `NotificationService.markBatchAsRead` [遗留核心业务]（NotificationController:130）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `notification`：可写字段/赋值 [SQL SET: is_read = true]（自定义 UPDATE SQL）；`NotificationMapper.markAsReadByIds`，条件 `WHERE id IN <foreach collection='ids' item='id' open='(' separator=',' close=')'> #{id} </foreach> AND user_id = #{userId} </script>`。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `NotificationService.markBatchAsRead:67` `ids != null && !ids.isEmpty()` → `notificationMapper.markAsReadByIds(ids, userId)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `NotificationService.markBatchAsRead:68` → `NotificationMapper.markAsReadByIds` **UPDATE** `notification`；字段：SQL SET: is_read = true（自定义 UPDATE SQL）；SQL SET is_read = true
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在并发更新风险：未见乐观锁/行锁/条件更新影响行数校验或同步锁；先读后写或状态检查与更新分离时可能后写覆盖先写（待确认数据库隔离级别与业务容忍度）
- **返回数据组装逻辑**：
  - Controller 返回（第 131 行）：`return ResponseEntity.ok(ApiResponse.success("批量标记已读成功", true));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        notificationService.markBatchAsRead(ids, 0);
        return ResponseEntity.ok(ApiResponse.success("批量标记已读成功", true));
```

`NotificationService.markBatchAsRead`（`src/main/java/com/petshop/service/NotificationService.java:66`；方法体共 3 行）：

```java
        if (ids != null && !ids.isEmpty()) {
            notificationMapper.markAsReadByIds(ids, userId);
        }
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 75. `POST /api/admin/oa/notification/read-all` — 全部标记已读：将指定用户的所有通知标记为已读状态

- **接口标识**：`POST /api/admin/oa/notification/read-all`（Controller：`NotificationController.markAllAsRead`，`src/main/java/com/petshop/controller/admin/oa/NotificationController.java:141`；方法头行 `142`）
- **模块/用途**：`oa`；全部标记已读：将指定用户的所有通知标记为已读状态
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `NotificationController.markAllAsRead`（`src/main/java/com/petshop/controller/admin/oa/NotificationController.java:142`）
  - `NotificationService.markAllAsRead`（`src/main/java/com/petshop/service/NotificationService.java:61`）
    - `NotificationMapper.markAllAsReadByUserId` **[UPDATE]** 表 `notification`；条件：`WHERE user_id = #{userId}`（来源 `src/main/java/com/petshop/mapper/NotificationMapper.java:14`）；SQL 来源：src/main/java/com/petshop/mapper/NotificationMapper.java:14 (@Update)

- **可能产生的副作用**：`UPDATE` `notification`（`NotificationMapper.markAllAsReadByUserId`，字段：SQL SET: is_read = true）
- **关联数据表**：`notification`
- **事务边界**：
  - `NotificationService.markAllAsRead`（`src/main/java/com/petshop/service/NotificationService.java:61`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`NotificationController.markAllAsRead` → `NotificationService.markAllAsRead` [遗留核心业务]（NotificationController:144）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `notification`：可写字段/赋值 [SQL SET: is_read = true]（自定义 UPDATE SQL）；`NotificationMapper.markAllAsReadByUserId`，条件 `WHERE user_id = #{userId}`。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `NotificationService.markAllAsRead:62` → `NotificationMapper.markAllAsReadByUserId` **UPDATE** `notification`；字段：SQL SET: is_read = true（自定义 UPDATE SQL）；SQL SET is_read = true
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在并发更新风险：未见乐观锁/行锁/条件更新影响行数校验或同步锁；先读后写或状态检查与更新分离时可能后写覆盖先写（待确认数据库隔离级别与业务容忍度）
- **返回数据组装逻辑**：
  - Controller 返回（第 145 行）：`return ResponseEntity.ok(ApiResponse.success("全部标记已读成功", true));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        notificationService.markAllAsRead(userId);
        return ResponseEntity.ok(ApiResponse.success("全部标记已读成功", true));
```

`NotificationService.markAllAsRead`（`src/main/java/com/petshop/service/NotificationService.java:61`；方法体共 1 行）：

```java
        notificationMapper.markAllAsReadByUserId(userId);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 76. `GET /api/admin/oa/notification/unread-count` — 获取未读数量：获取指定用户的未读通知数量

- **接口标识**：`GET /api/admin/oa/notification/unread-count`（Controller：`NotificationController.getUnreadCount`，`src/main/java/com/petshop/controller/admin/oa/NotificationController.java:157`；方法头行 `158`）
- **模块/用途**：`oa`；获取未读数量：获取指定用户的未读通知数量
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `NotificationController.getUnreadCount`（`src/main/java/com/petshop/controller/admin/oa/NotificationController.java:158`）
  - `NotificationService.getUnreadCountResponse`（`src/main/java/com/petshop/service/NotificationService.java:95`）
    - `NotificationService.getUnreadCount`（`src/main/java/com/petshop/service/NotificationService.java:89`）
      - `NotificationMapper.selectCount` **[READ]** 表 `notification`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Notification>() .eq(Notification::getUserId, userId) .eq(Notification::getIsRead, false)`（来源 `src/main/java/com/petshop/mapper/NotificationMapper.java:14`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`notification`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`NotificationController.getUnreadCount` → `NotificationService.getUnreadCountResponse` [遗留核心业务]（NotificationController:160）；`NotificationService.getUnreadCountResponse` → `NotificationService.getUnreadCount` [遗留核心业务]（NotificationService:96）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`NotificationMapper.selectCount` 查 `notification`：Wrapper/条件对象：new LambdaQueryWrapper<Notification>() .eq(Notification::getUserId, userId) .eq(Notification::getIsRead, false)。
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
  - Controller 返回（第 161 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = notificationService.getUnreadCountResponse(userId);
        return ResponseEntity.ok(ApiResponse.success(result));
```

`NotificationService.getUnreadCountResponse`（`src/main/java/com/petshop/service/NotificationService.java:95`；方法体共 2 行）：

```java
        long count = getUnreadCount(userId);
        return Map.of("count", count);
```

`NotificationService.getUnreadCount`（`src/main/java/com/petshop/service/NotificationService.java:89`；方法体共 3 行）：

```java
        return notificationMapper.selectCount(new LambdaQueryWrapper<Notification>()
                .eq(Notification::getUserId, userId)
                .eq(Notification::getIsRead, false));
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 77. `GET /api/admin/oa/notification/stats` — 获取通知统计：获取通知统计数据，包括总通知数、已读数、未读数等

- **接口标识**：`GET /api/admin/oa/notification/stats`（Controller：`NotificationController.getNotificationStats`，`src/main/java/com/petshop/controller/admin/oa/NotificationController.java:170`；方法头行 `171`）
- **模块/用途**：`oa`；获取通知统计：获取通知统计数据，包括总通知数、已读数、未读数等
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `NotificationController.getNotificationStats`（`src/main/java/com/petshop/controller/admin/oa/NotificationController.java:171`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 176 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：`NotificationController.getNotificationStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalCount", 0);
        stats.put("readCount", 0);
        stats.put("unreadCount", 0);
        return ResponseEntity.ok(ApiResponse.success(stats));
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 78. `POST /api/admin/oa/role` — 创建角色：创建新的角色，包含角色名称、描述和权限列表

- **接口标识**：`POST /api/admin/oa/role`（Controller：`RoleController.createRole`，`src/main/java/com/petshop/controller/admin/oa/RoleController.java:47`；方法头行 `48`）
- **模块/用途**：`oa`；创建角色：创建新的角色，包含角色名称、描述和权限列表
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `RoleController.createRole`（`src/main/java/com/petshop/controller/admin/oa/RoleController.java:48`）
  - `RoleService.createRole`（`src/main/java/com/petshop/service/RoleService.java:38`）
    - `PermissionMapper.selectList` **[READ]** 表 `permission`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/mapper/PermissionMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `RoleMapper.insert` **[INSERT]** 表 `role`（来源 `src/main/java/com/petshop/mapper/RoleMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `role`（`RoleMapper.insert`，字段：name、description、createdAt、updatedAt、permissions）
- **关联数据表**：`permission`、`role`
- **事务边界**：
  - `RoleService.createRole`（`src/main/java/com/petshop/service/RoleService.java:38`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RoleController.createRole` → `RoleService.createRole` [遗留核心业务]（RoleController:55）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Valid。
  - 写入/修改规则：新增 `role`：写入字段 [name、description、createdAt、updatedAt、permissions]（RoleService.createRole 内变量 `role` 的 setter）；使用 `RoleMapper.insert`。
  - 处理分支规则：当 `permissionIds != null && !permissionIds.isEmpty()` 时 → `role.setPermissions(permissions)`（RoleService.createRole:45）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `RoleService.createRole:45` `permissionIds != null && !permissionIds.isEmpty()` → `role.setPermissions(permissions)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `RoleService.createRole:50` → `RoleMapper.insert` **INSERT** `role`；字段：name、description、createdAt、updatedAt、permissions（RoleService.createRole 内变量 `role` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；未发现唯一索引/锁保护，重复数据风险较高
- **返回数据组装逻辑**：
  - Controller 返回（第 56 行）：`return ResponseEntity.ok(ApiResponse.success("角色创建成功", role.getId()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        String name = (String) request.get("name");
        String description = (String) request.get("description");
        @SuppressWarnings("unchecked")
        List<Integer> permissionIds = (List<Integer>) request.get("permissionIds");

        Role role = roleService.createRole(name, description, permissionIds);
        return ResponseEntity.ok(ApiResponse.success("角色创建成功", role.getId()));
```

`RoleService.createRole`（`src/main/java/com/petshop/service/RoleService.java:38`；方法体共 13 行）：

```java
        Role role = new Role();
        role.setName(name);
        role.setDescription(description);
        role.setCreatedAt(LocalDateTime.now());
        role.setUpdatedAt(LocalDateTime.now());

        if (permissionIds != null && !permissionIds.isEmpty()) {
            Set<Permission> permissions = new HashSet<>(permissionRepository.selectList(null));
            role.setPermissions(permissions);
        }

        roleRepository.insert(role);
        return role;
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 79. `PUT /api/admin/oa/role/{id}` — 更新角色：更新角色信息，包括角色名称、描述和权限列表

- **接口标识**：`PUT /api/admin/oa/role/{id}`（Controller：`RoleController.updateRole`，`src/main/java/com/petshop/controller/admin/oa/RoleController.java:67`；方法头行 `68`）
- **模块/用途**：`oa`；更新角色：更新角色信息，包括角色名称、描述和权限列表
- **返回类型**：`ResponseEntity<ApiResponse<Role>>`

**主要调用链**

- `RoleController.updateRole`（`src/main/java/com/petshop/controller/admin/oa/RoleController.java:68`）
  - `RoleService.updateRole`（`src/main/java/com/petshop/service/RoleService.java:55`）
    - `RoleMapper.selectById` **[READ]** 表 `role`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/RoleMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `PermissionMapper.selectList` **[READ]** 表 `permission`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/mapper/PermissionMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `RoleMapper.updateById` **[UPDATE]** 表 `role`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/RoleMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `role`（`RoleMapper.updateById`，字段：name、description、updatedAt、permissions）
- **关联数据表**：`role`、`permission`
- **事务边界**：
  - `RoleService.updateRole`（`src/main/java/com/petshop/service/RoleService.java:55`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RoleController.updateRole` → `RoleService.updateRole` [遗留核心业务]（RoleController:76）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Valid。
  - 写入/修改规则：修改 `role`：可写字段/赋值 [name、description、updatedAt、permissions]（RoleService.updateRole 内变量 `role` 的 setter）；`RoleMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `role == null` 时 → `return ResponseEntity.ok(ApiResponse.success("角色不存在", null))`（RoleController.updateRole:77）。
  - 处理分支规则：当 `permissionIds != null` 时 → `role.setPermissions(permissions)`（RoleService.updateRole:65）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `RoleController.updateRole:77` `role == null` → `return ResponseEntity.ok(ApiResponse.success("角色不存在", null))`
  - [分支] `RoleService.updateRole:57` `role == null` → `return null`
  - [分支] `RoleService.updateRole:65` `permissionIds != null` → `role.setPermissions(permissions)`
  - [分支] `RoleService.updateRole:68` `else（前面条件均不满足）` → `role.getPermissions().clear()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `RoleService.updateRole:72` → `RoleMapper.updateById` **UPDATE** `role`；字段：name、description、updatedAt、permissions（RoleService.updateRole 内变量 `role` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`RoleMapper.selectById`→`role`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`role` 先读后写（`RoleMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 78 行）：`return ResponseEntity.ok(ApiResponse.success("角色不存在", null));`
  - Controller 返回（第 80 行）：`return ResponseEntity.ok(ApiResponse.success(role));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        String name = (String) request.get("name");
        String description = (String) request.get("description");
        @SuppressWarnings("unchecked")
        List<Integer> permissionIds = (List<Integer>) request.get("permissionIds");

        Role role = roleService.updateRole(id, name, description, permissionIds);
        if (role == null) {
            return ResponseEntity.ok(ApiResponse.success("角色不存在", null));
        }
        return ResponseEntity.ok(ApiResponse.success(role));
```

`RoleService.updateRole`（`src/main/java/com/petshop/service/RoleService.java:55`；方法体共 18 行）：

```java
        Role role = roleRepository.selectById(id);
        if (role == null) {
            return null;
        }

        role.setName(name);
        role.setDescription(description);
        role.setUpdatedAt(LocalDateTime.now());

        if (permissionIds != null) {
            Set<Permission> permissions = new HashSet<>(permissionRepository.selectList(null));
            role.setPermissions(permissions);
        } else {
            role.getPermissions().clear();
        }

    // …（已截断，共 18 行，其余见源码）
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 80. `DELETE /api/admin/oa/role/{id}` — 删除角色：删除角色

- **接口标识**：`DELETE /api/admin/oa/role/{id}`（Controller：`RoleController.deleteRole`，`src/main/java/com/petshop/controller/admin/oa/RoleController.java:90`；方法头行 `91`）
- **模块/用途**：`oa`；删除角色：删除角色
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `RoleController.deleteRole`（`src/main/java/com/petshop/controller/admin/oa/RoleController.java:91`）
  - `RoleService.deleteRole`（`src/main/java/com/petshop/service/RoleService.java:77`）
    - `RoleMapper.deleteById` **[DELETE]** 表 `role`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/mapper/RoleMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`DELETE` `role`（`RoleMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`role`
- **事务边界**：
  - `RoleService.deleteRole`（`src/main/java/com/petshop/service/RoleService.java:77`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RoleController.deleteRole` → `RoleService.deleteRole` [遗留核心业务]（RoleController:93）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：删除 `role`：物理删除（未发现 @TableLogic）；`RoleMapper.deleteById`。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `RoleService.deleteRole:78` → `RoleMapper.deleteById` **DELETE** `role`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在并发更新风险：未见乐观锁/行锁/条件更新影响行数校验或同步锁；先读后写或状态检查与更新分离时可能后写覆盖先写（待确认数据库隔离级别与业务容忍度）
- **返回数据组装逻辑**：
  - Controller 返回（第 94 行）：`return ResponseEntity.ok(ApiResponse.success("角色删除成功", true));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        roleService.deleteRole(id);
        return ResponseEntity.ok(ApiResponse.success("角色删除成功", true));
```

`RoleService.deleteRole`（`src/main/java/com/petshop/service/RoleService.java:77`；方法体共 1 行）：

```java
        roleRepository.deleteById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 81. `GET /api/admin/oa/role/{id}` — 获取角色详情：根据角色 ID 获取角色详细信息，包含权限列表

- **接口标识**：`GET /api/admin/oa/role/{id}`（Controller：`RoleController.getRoleDetail`，`src/main/java/com/petshop/controller/admin/oa/RoleController.java:104`；方法头行 `105`）
- **模块/用途**：`oa`；获取角色详情：根据角色 ID 获取角色详细信息，包含权限列表
- **返回类型**：`ResponseEntity<ApiResponse<Role>>`

**主要调用链**

- `RoleController.getRoleDetail`（`src/main/java/com/petshop/controller/admin/oa/RoleController.java:105`）
  - `RoleService.findById`（`src/main/java/com/petshop/service/RoleService.java:33`）
    - `RoleMapper.selectById` **[READ]** 表 `role`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/RoleMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`role`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RoleController.getRoleDetail` → `RoleService.findById` [遗留核心业务]（RoleController:107）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`RoleMapper.selectById` 查 `role`：主键 id = 入参。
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
  - Controller 返回（第 108 行）：`return ResponseEntity.ok(ApiResponse.success(role));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Role role = roleService.findById(id);
        return ResponseEntity.ok(ApiResponse.success(role));
```

`RoleService.findById`（`src/main/java/com/petshop/service/RoleService.java:33`；方法体共 1 行）：

```java
        return roleRepository.selectById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 82. `GET /api/admin/oa/role/list` — 获取角色列表：获取角色列表，支持分页

- **接口标识**：`GET /api/admin/oa/role/list`（Controller：`RoleController.getRoleList`，`src/main/java/com/petshop/controller/admin/oa/RoleController.java:119`；方法头行 `120`）
- **模块/用途**：`oa`；获取角色列表：获取角色列表，支持分页
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `RoleController.getRoleList`（`src/main/java/com/petshop/controller/admin/oa/RoleController.java:120`）
  - `RoleService.getRoles`（`src/main/java/com/petshop/service/RoleService.java:26`）
    - `RoleMapper.selectPage` **[READ]** 表 `role`；条件：`Wrapper/条件对象：rolePage, wrapper`（来源 `src/main/java/com/petshop/mapper/RoleMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`role`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RoleController.getRoleList` → `RoleService.getRoles` [遗留核心业务]（RoleController:124）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`RoleMapper.selectPage` 查 `role`：Wrapper/条件对象：rolePage, wrapper；Wrapper: wrapper..orderByDesc(Role::getId)。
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
  - Controller 返回（第 135 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - 组装/转换：`RoleController.getRoleList` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<Role> rolePage = roleService.getRoles(page, pageSize);

        Map<String, Object> result = new HashMap<>();
        result.put("content", rolePage.getRecords());
        result.put("totalElements", rolePage.getTotal());
        result.put("totalPages", rolePage.getPages());
        result.put("number", page);
        result.put("size", pageSize);
        result.put("hasNext", page < rolePage.getPages() - 1);
        result.put("hasPrevious", page > 0);

        return ResponseEntity.ok(ApiResponse.success(result));
```

`RoleService.getRoles`（`src/main/java/com/petshop/service/RoleService.java:26`；方法体共 4 行）：

```java
        Page<Role> rolePage = new Page<>(page, pageSize);
        LambdaQueryWrapper<Role> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(Role::getId);
        return roleRepository.selectPage(rolePage, wrapper);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 83. `DELETE /api/admin/oa/role/batch-delete` — 批量删除角色：批量删除多个角色

- **接口标识**：`DELETE /api/admin/oa/role/batch-delete`（Controller：`RoleController.batchDeleteRoles`，`src/main/java/com/petshop/controller/admin/oa/RoleController.java:145`；方法头行 `146`）
- **模块/用途**：`oa`；批量删除角色：批量删除多个角色
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `RoleController.batchDeleteRoles`（`src/main/java/com/petshop/controller/admin/oa/RoleController.java:146`）
  - `RoleService.batchDeleteRoles`（`src/main/java/com/petshop/service/RoleService.java:82`）
    - `RoleMapper.existsById` **[READ]** 表 `role`；条件：`WHERE id = #{id}`（来源 `src/main/java/com/petshop/mapper/RoleMapper.java:13`）；SQL 来源：src/main/java/com/petshop/mapper/RoleMapper.java:13 (@Select)
    - `RoleMapper.deleteById` **[DELETE]** 表 `role`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/mapper/RoleMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`DELETE` `role`（`RoleMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`role`
- **事务边界**：
  - `RoleService.batchDeleteRoles`（`src/main/java/com/petshop/service/RoleService.java:82`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RoleController.batchDeleteRoles` → `RoleService.batchDeleteRoles` [遗留核心业务]（RoleController:148）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：删除 `role`：物理删除（未发现 @TableLogic）；`RoleMapper.deleteById`。
  - 处理分支规则：当 `roleRepository.existsById(id)` 时 → `roleRepository.deleteById(id); count++`（RoleService.batchDeleteRoles:85）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `RoleService.batchDeleteRoles:85` `roleRepository.existsById(id)` → `roleRepository.deleteById(id); count++`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `RoleService.batchDeleteRoles:86` → `RoleMapper.deleteById` **DELETE** `role`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`RoleMapper.existsById`→`role`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`role` 先读后写（`RoleMapper.deleteById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 149 行）：`return ResponseEntity.ok(ApiResponse.success("批量删除成功", count));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        int count = roleService.batchDeleteRoles(ids);
        return ResponseEntity.ok(ApiResponse.success("批量删除成功", count));
```

`RoleService.batchDeleteRoles`（`src/main/java/com/petshop/service/RoleService.java:82`；方法体共 8 行）：

```java
        int count = 0;
        for (Integer id : ids) {
            if (roleRepository.existsById(id)) {
                roleRepository.deleteById(id);
                count++;
            }
        }
        return count;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 84. `GET /api/admin/oa/role/permissions` — 获取所有权限：获取系统所有权限列表

- **接口标识**：`GET /api/admin/oa/role/permissions`（Controller：`RoleController.getAllPermissions`，`src/main/java/com/petshop/controller/admin/oa/RoleController.java:160`；方法头行 `161`）
- **模块/用途**：`oa`；获取所有权限：获取系统所有权限列表
- **返回类型**：`ResponseEntity<ApiResponse<List<Permission>>>`

**主要调用链**

- `RoleController.getAllPermissions`（`src/main/java/com/petshop/controller/admin/oa/RoleController.java:161`）
  - `RoleService.getAllPermissions`（`src/main/java/com/petshop/service/RoleService.java:93`）
    - `PermissionMapper.selectList` **[READ]** 表 `permission`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/mapper/PermissionMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`permission`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RoleController.getAllPermissions` → `RoleService.getAllPermissions` [遗留核心业务]（RoleController:162）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`PermissionMapper.selectList` 查 `permission`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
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
  - Controller 返回（第 163 行）：`return ResponseEntity.ok(ApiResponse.success(permissions));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<Permission> permissions = roleService.getAllPermissions();
        return ResponseEntity.ok(ApiResponse.success(permissions));
```

`RoleService.getAllPermissions`（`src/main/java/com/petshop/service/RoleService.java:93`；方法体共 1 行）：

```java
        return permissionRepository.selectList(null);
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 85. `POST /api/admin/oa/role/permission` — 创建权限：创建新的权限，包含权限名称、编码、描述

- **接口标识**：`POST /api/admin/oa/role/permission`（Controller：`RoleController.createPermission`，`src/main/java/com/petshop/controller/admin/oa/RoleController.java:173`；方法头行 `174`）
- **模块/用途**：`oa`；创建权限：创建新的权限，包含权限名称、编码、描述
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `RoleController.createPermission`（`src/main/java/com/petshop/controller/admin/oa/RoleController.java:174`）
  - `PermissionMapper.insert` **[INSERT]** 表 `permission`（来源 `src/main/java/com/petshop/mapper/PermissionMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `permission`（`PermissionMapper.insert`，字段：createdAt）
- **关联数据表**：`permission`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；permission: @Valid。
  - 写入/修改规则：新增 `permission`：写入字段 [createdAt]（RoleController.createPermission 内变量 `permission` 的 setter）；使用 `PermissionMapper.insert`。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `RoleController.createPermission:177` → `PermissionMapper.insert` **INSERT** `permission`；字段：createdAt（RoleController.createPermission 内变量 `permission` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`permission` UNIQUE(code)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；数据库唯一约束：`permission` UNIQUE(code)（重复插入将触发约束异常，实际库约束待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 178 行）：`return ResponseEntity.ok(ApiResponse.success("权限创建成功", permission.getId()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        permission.setCreatedAt(java.time.LocalDateTime.now());
        permissionMapper.insert(permission);
        return ResponseEntity.ok(ApiResponse.success("权限创建成功", permission.getId()));
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 86. `PUT /api/admin/oa/role/permission/{id}` — 更新权限：更新权限信息

- **接口标识**：`PUT /api/admin/oa/role/permission/{id}`（Controller：`RoleController.updatePermission`，`src/main/java/com/petshop/controller/admin/oa/RoleController.java:189`；方法头行 `190`）
- **模块/用途**：`oa`；更新权限：更新权限信息
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `RoleController.updatePermission`（`src/main/java/com/petshop/controller/admin/oa/RoleController.java:190`）
  - `PermissionMapper.selectById` **[READ]** 表 `permission`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/PermissionMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PermissionMapper.updateById` **[UPDATE]** 表 `permission`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/PermissionMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `permission`（`PermissionMapper.updateById`，字段：id）
- **关联数据表**：`permission`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；permission: @Valid。
  - 写入/修改规则：修改 `permission`：可写字段/赋值 [id]（RoleController.updatePermission 内变量 `permission` 的 setter）；`PermissionMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `existing == null` 时 → `return ResponseEntity.ok(ApiResponse.success("权限不存在", false))`（RoleController.updatePermission:194）。
- **关键分支条件**：
  - [拒绝/异常] `RoleController.updatePermission:194` `existing == null` → `return ResponseEntity.ok(ApiResponse.success("权限不存在", false))`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `RoleController.updatePermission:198` → `PermissionMapper.updateById` **UPDATE** `permission`；字段：id（RoleController.updatePermission 内变量 `permission` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`PermissionMapper.selectById`→`permission`；查重/重复分支：RoleController.updatePermission:194 `existing == null` → “权限不存在”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：RoleController.updatePermission:194 `existing == null` → “权限不存在”；SQL 脚本定义的唯一约束：`permission` UNIQUE(code)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`permission` 先读后写（`PermissionMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 195 行）：`return ResponseEntity.ok(ApiResponse.success("权限不存在", false));`
  - Controller 返回（第 199 行）：`return ResponseEntity.ok(ApiResponse.success("权限更新成功", result > 0));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Permission existing = permissionMapper.selectById(id);
        if (existing == null) {
            return ResponseEntity.ok(ApiResponse.success("权限不存在", false));
        }
        permission.setId(id);
        int result = permissionMapper.updateById(permission);
        return ResponseEntity.ok(ApiResponse.success("权限更新成功", result > 0));
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 87. `DELETE /api/admin/oa/role/permission/{id}` — 删除权限：删除权限

- **接口标识**：`DELETE /api/admin/oa/role/permission/{id}`（Controller：`RoleController.deletePermission`，`src/main/java/com/petshop/controller/admin/oa/RoleController.java:209`；方法头行 `210`）
- **模块/用途**：`oa`；删除权限：删除权限
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `RoleController.deletePermission`（`src/main/java/com/petshop/controller/admin/oa/RoleController.java:210`）
  - `PermissionMapper.deleteById` **[DELETE]** 表 `permission`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/mapper/PermissionMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`DELETE` `permission`（`PermissionMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`permission`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：删除 `permission`：物理删除（未发现 @TableLogic）；`PermissionMapper.deleteById`。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `RoleController.deletePermission:212` → `PermissionMapper.deleteById` **DELETE** `permission`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`permission` UNIQUE(code)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在并发更新风险：未见乐观锁/行锁/条件更新影响行数校验或同步锁；先读后写或状态检查与更新分离时可能后写覆盖先写（待确认数据库隔离级别与业务容忍度）
- **返回数据组装逻辑**：
  - Controller 返回（第 213 行）：`return ResponseEntity.ok(ApiResponse.success("权限删除成功", result > 0));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        int result = permissionMapper.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success("权限删除成功", result > 0));
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 88. `GET /api/admin/oa/role/stats` — 获取角色统计：获取角色统计数据，包括总角色数、权限数量等

- **接口标识**：`GET /api/admin/oa/role/stats`（Controller：`RoleController.getRoleStats`，`src/main/java/com/petshop/controller/admin/oa/RoleController.java:224`；方法头行 `225`）
- **模块/用途**：`oa`；获取角色统计：获取角色统计数据，包括总角色数、权限数量等
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `RoleController.getRoleStats`（`src/main/java/com/petshop/controller/admin/oa/RoleController.java:225`）
  - `RoleService.getRoles`（`src/main/java/com/petshop/service/RoleService.java:26`）
    - `RoleMapper.selectPage` **[READ]** 表 `role`；条件：`Wrapper/条件对象：rolePage, wrapper`（来源 `src/main/java/com/petshop/mapper/RoleMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `RoleService.getAllPermissions`（`src/main/java/com/petshop/service/RoleService.java:93`）
    - `PermissionMapper.selectList` **[READ]** 表 `permission`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/mapper/PermissionMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`role`、`permission`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RoleController.getRoleStats` → `RoleService.getRoles` [遗留核心业务]（RoleController:227）；`RoleController.getRoleStats` → `RoleService.getAllPermissions` [遗留核心业务]（RoleController:229）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`RoleMapper.selectPage` 查 `role`：Wrapper/条件对象：rolePage, wrapper；Wrapper: wrapper..orderByDesc(Role::getId)；`PermissionMapper.selectList` 查 `permission`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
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
  - Controller 返回（第 230 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：`RoleController.getRoleStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> stats = new HashMap<>();
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<Role> rolePage = roleService.getRoles(0, 1000);
        stats.put("totalRoles", rolePage.getTotal());
        stats.put("totalPermissions", roleService.getAllPermissions().size());
        return ResponseEntity.ok(ApiResponse.success(stats));
```

`RoleService.getRoles`（`src/main/java/com/petshop/service/RoleService.java:26`；方法体共 4 行）：

```java
        Page<Role> rolePage = new Page<>(page, pageSize);
        LambdaQueryWrapper<Role> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(Role::getId);
        return roleRepository.selectPage(rolePage, wrapper);
```

`RoleService.getAllPermissions`（`src/main/java/com/petshop/service/RoleService.java:93`；方法体共 1 行）：

```java
        return permissionRepository.selectList(null);
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 89. `GET /api/merchant/oa/stats/overview` — 获取 OA 首页统计概览

- **接口标识**：`GET /api/merchant/oa/stats/overview`（Controller：`MerchantOaController.getDashboardStats`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:78`；方法头行 `79`）
- **模块/用途**：`oa`；获取 OA 首页统计概览
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `MerchantOaController.getDashboardStats`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:79`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaStatsServiceImpl.getDashboardOverview`（`src/main/java/com/petshop/service/impl/OaStatsServiceImpl.java:15`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.getDashboardStats` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:80）；`MerchantOaController.getDashboardStats` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:81）；`MerchantOaController.getDashboardStats` → `OaStatsServiceImpl.getDashboardOverview` [遗留核心业务]（MerchantOaController:83）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaStatsServiceImpl.getDashboardOverview`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 84 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();
        Integer userId = getCurrentUserId();

        Map<String, Object> stats = statsService.getDashboardOverview(merchantId, userId);
        return ResponseEntity.ok(ApiResponse.success(stats));
```

`OaStatsServiceImpl.getDashboardOverview`（`src/main/java/com/petshop/service/impl/OaStatsServiceImpl.java:15`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaStatsServiceImpl.getDashboardOverview），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 90. `GET /api/merchant/oa/stats/approvals` — 获取审批统计

- **接口标识**：`GET /api/merchant/oa/stats/approvals`（Controller：`MerchantOaController.getApprovalStats`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:88`；方法头行 `89`）
- **模块/用途**：`oa`；获取审批统计
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `MerchantOaController.getApprovalStats`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:89`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `OaStatsServiceImpl.getApprovalStats`（`src/main/java/com/petshop/service/impl/OaStatsServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.getApprovalStats` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:92）；`MerchantOaController.getApprovalStats` → `OaStatsServiceImpl.getApprovalStats` [遗留核心业务]（MerchantOaController:97）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaStatsServiceImpl.getApprovalStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 98 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();

        LocalDate start = startDate != null ? LocalDate.parse(startDate) : LocalDate.now().minusMonths(1);
        LocalDate end = endDate != null ? LocalDate.parse(endDate) : LocalDate.now();

        Map<String, Object> stats = statsService.getApprovalStats(merchantId, start, end);
        return ResponseEntity.ok(ApiResponse.success(stats));
```

`OaStatsServiceImpl.getApprovalStats`（`src/main/java/com/petshop/service/impl/OaStatsServiceImpl.java:20`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaStatsServiceImpl.getApprovalStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 91. `GET /api/merchant/oa/stats/tasks` — 获取任务统计

- **接口标识**：`GET /api/merchant/oa/stats/tasks`（Controller：`MerchantOaController.getTaskStats`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:102`；方法头行 `103`）
- **模块/用途**：`oa`；获取任务统计
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `MerchantOaController.getTaskStats`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:103`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `OaStatsServiceImpl.getTaskStats`（`src/main/java/com/petshop/service/impl/OaStatsServiceImpl.java:25`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.getTaskStats` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:106）；`MerchantOaController.getTaskStats` → `OaStatsServiceImpl.getTaskStats` [遗留核心业务]（MerchantOaController:111）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaStatsServiceImpl.getTaskStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 112 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();

        LocalDate start = startDate != null ? LocalDate.parse(startDate) : LocalDate.now().minusMonths(1);
        LocalDate end = endDate != null ? LocalDate.parse(endDate) : LocalDate.now();

        Map<String, Object> stats = statsService.getTaskStats(merchantId, start, end);
        return ResponseEntity.ok(ApiResponse.success(stats));
```

`OaStatsServiceImpl.getTaskStats`（`src/main/java/com/petshop/service/impl/OaStatsServiceImpl.java:25`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaStatsServiceImpl.getTaskStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 92. `GET /api/merchant/oa/stats/meetings` — 获取会议统计

- **接口标识**：`GET /api/merchant/oa/stats/meetings`（Controller：`MerchantOaController.getMeetingStats`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:116`；方法头行 `117`）
- **模块/用途**：`oa`；获取会议统计
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `MerchantOaController.getMeetingStats`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:117`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `OaStatsServiceImpl.getMeetingStats`（`src/main/java/com/petshop/service/impl/OaStatsServiceImpl.java:30`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.getMeetingStats` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:120）；`MerchantOaController.getMeetingStats` → `OaStatsServiceImpl.getMeetingStats` [遗留核心业务]（MerchantOaController:125）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaStatsServiceImpl.getMeetingStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 126 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();

        LocalDate start = startDate != null ? LocalDate.parse(startDate) : LocalDate.now().minusMonths(1);
        LocalDate end = endDate != null ? LocalDate.parse(endDate) : LocalDate.now();

        Map<String, Object> stats = statsService.getMeetingStats(merchantId, start, end);
        return ResponseEntity.ok(ApiResponse.success(stats));
```

`OaStatsServiceImpl.getMeetingStats`（`src/main/java/com/petshop/service/impl/OaStatsServiceImpl.java:30`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaStatsServiceImpl.getMeetingStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 93. `GET /api/merchant/oa/stats/export/approvals` — 导出审批报表

- **接口标识**：`GET /api/merchant/oa/stats/export/approvals`（Controller：`MerchantOaController.exportApprovalReport`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:130`；方法头行 `131`）
- **模块/用途**：`oa`；导出审批报表
- **返回类型**：`ResponseEntity<byte[]>`

**主要调用链**

- `MerchantOaController.exportApprovalReport`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:131`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `OaStatsServiceImpl.exportApprovalReport`（`src/main/java/com/petshop/service/impl/OaStatsServiceImpl.java:35`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.exportApprovalReport` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:135）；`MerchantOaController.exportApprovalReport` → `OaStatsServiceImpl.exportApprovalReport` [遗留核心业务]（MerchantOaController:140）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaStatsServiceImpl.exportApprovalReport`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 147 行）：`return ResponseEntity.ok().headers(headers).body(data);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();

        LocalDate start = startDate != null ? LocalDate.parse(startDate) : LocalDate.now().minusMonths(1);
        LocalDate end = endDate != null ? LocalDate.parse(endDate) : LocalDate.now();

        byte[] data = statsService.exportApprovalReport(merchantId, start, end, type);

        String filename = "审批报表_" + start + "_" + end + "." + (type.equals("csv") ? "csv" : "xlsx");
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
        headers.setContentDispositionFormData("attachment", filename);

        return ResponseEntity.ok().headers(headers).body(data);
```

`OaStatsServiceImpl.exportApprovalReport`（`src/main/java/com/petshop/service/impl/OaStatsServiceImpl.java:35`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaStatsServiceImpl.exportApprovalReport），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 94. `GET /api/merchant/oa/stats/export/tasks` — 导出任务报表

- **接口标识**：`GET /api/merchant/oa/stats/export/tasks`（Controller：`MerchantOaController.exportTaskReport`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:151`；方法头行 `152`）
- **模块/用途**：`oa`；导出任务报表
- **返回类型**：`ResponseEntity<byte[]>`

**主要调用链**

- `MerchantOaController.exportTaskReport`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:152`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `OaStatsServiceImpl.exportTaskReport`（`src/main/java/com/petshop/service/impl/OaStatsServiceImpl.java:40`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.exportTaskReport` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:156）；`MerchantOaController.exportTaskReport` → `OaStatsServiceImpl.exportTaskReport` [遗留核心业务]（MerchantOaController:161）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaStatsServiceImpl.exportTaskReport`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 168 行）：`return ResponseEntity.ok().headers(headers).body(data);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();

        LocalDate start = startDate != null ? LocalDate.parse(startDate) : LocalDate.now().minusMonths(1);
        LocalDate end = endDate != null ? LocalDate.parse(endDate) : LocalDate.now();

        byte[] data = statsService.exportTaskReport(merchantId, start, end, type);

        String filename = "任务报表_" + start + "_" + end + "." + (type.equals("csv") ? "csv" : "xlsx");
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
        headers.setContentDispositionFormData("attachment", filename);

        return ResponseEntity.ok().headers(headers).body(data);
```

`OaStatsServiceImpl.exportTaskReport`（`src/main/java/com/petshop/service/impl/OaStatsServiceImpl.java:40`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaStatsServiceImpl.exportTaskReport），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 95. `GET /api/merchant/oa/stats/export/meetings` — 导出会议报表

- **接口标识**：`GET /api/merchant/oa/stats/export/meetings`（Controller：`MerchantOaController.exportMeetingReport`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:172`；方法头行 `173`）
- **模块/用途**：`oa`；导出会议报表
- **返回类型**：`ResponseEntity<byte[]>`

**主要调用链**

- `MerchantOaController.exportMeetingReport`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:173`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `OaStatsServiceImpl.exportMeetingReport`（`src/main/java/com/petshop/service/impl/OaStatsServiceImpl.java:45`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.exportMeetingReport` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:177）；`MerchantOaController.exportMeetingReport` → `OaStatsServiceImpl.exportMeetingReport` [遗留核心业务]（MerchantOaController:182）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaStatsServiceImpl.exportMeetingReport`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 189 行）：`return ResponseEntity.ok().headers(headers).body(data);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();

        LocalDate start = startDate != null ? LocalDate.parse(startDate) : LocalDate.now().minusMonths(1);
        LocalDate end = endDate != null ? LocalDate.parse(endDate) : LocalDate.now();

        byte[] data = statsService.exportMeetingReport(merchantId, start, end, type);

        String filename = "会议报表_" + start + "_" + end + "." + (type.equals("csv") ? "csv" : "xlsx");
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
        headers.setContentDispositionFormData("attachment", filename);

        return ResponseEntity.ok().headers(headers).body(data);
```

`OaStatsServiceImpl.exportMeetingReport`（`src/main/java/com/petshop/service/impl/OaStatsServiceImpl.java:45`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaStatsServiceImpl.exportMeetingReport），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 96. `GET /api/merchant/oa/stats/export/comprehensive` — 导出综合报表

- **接口标识**：`GET /api/merchant/oa/stats/export/comprehensive`（Controller：`MerchantOaController.exportComprehensiveReport`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:193`；方法头行 `194`）
- **模块/用途**：`oa`；导出综合报表
- **返回类型**：`ResponseEntity<byte[]>`

**主要调用链**

- `MerchantOaController.exportComprehensiveReport`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:194`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `OaStatsServiceImpl.exportComprehensiveReport`（`src/main/java/com/petshop/service/impl/OaStatsServiceImpl.java:50`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.exportComprehensiveReport` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:198）；`MerchantOaController.exportComprehensiveReport` → `OaStatsServiceImpl.exportComprehensiveReport` [遗留核心业务]（MerchantOaController:203）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaStatsServiceImpl.exportComprehensiveReport`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 210 行）：`return ResponseEntity.ok().headers(headers).body(data);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();

        LocalDate start = startDate != null ? LocalDate.parse(startDate) : LocalDate.now().minusMonths(1);
        LocalDate end = endDate != null ? LocalDate.parse(endDate) : LocalDate.now();

        byte[] data = statsService.exportComprehensiveReport(merchantId, start, end, type);

        String filename = "综合报表_" + start + "_" + end + "." + (type.equals("csv") ? "csv" : "xlsx");
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
        headers.setContentDispositionFormData("attachment", filename);

        return ResponseEntity.ok().headers(headers).body(data);
```

`OaStatsServiceImpl.exportComprehensiveReport`（`src/main/java/com/petshop/service/impl/OaStatsServiceImpl.java:50`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaStatsServiceImpl.exportComprehensiveReport），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 97. `GET /api/merchant/oa/stats/dashboard` — 获取仪表盘统计数据

- **接口标识**：`GET /api/merchant/oa/stats/dashboard`（Controller：`MerchantOaController.getDashboard`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:214`；方法头行 `215`）
- **模块/用途**：`oa`；获取仪表盘统计数据
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `MerchantOaController.getDashboard`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:215`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaApprovalServiceImpl.getPendingCount`（`src/main/java/com/petshop/service/impl/OaApprovalServiceImpl.java:59`）
  - `OaTaskServiceImpl.getTaskStats`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:59`）
  - `OaReminderServiceImpl.getUnreadCount`（`src/main/java/com/petshop/service/impl/OaReminderServiceImpl.java:32`）
  - `OaMaterialServiceImpl.getMaterialCount`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:54`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.getDashboard` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:216）；`MerchantOaController.getDashboard` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:217）；`MerchantOaController.getDashboard` → `OaApprovalServiceImpl.getPendingCount` [遗留核心业务]（MerchantOaController:220）；`MerchantOaController.getDashboard` → `OaTaskServiceImpl.getTaskStats` [遗留核心业务]（MerchantOaController:221）；`MerchantOaController.getDashboard` → `OaReminderServiceImpl.getUnreadCount` [遗留核心业务]（MerchantOaController:222）；`MerchantOaController.getDashboard` → `OaMaterialServiceImpl.getMaterialCount` [遗留核心业务]（MerchantOaController:223）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaApprovalServiceImpl.getPendingCount`、`OaTaskServiceImpl.getTaskStats`、`OaReminderServiceImpl.getUnreadCount`、`OaMaterialServiceImpl.getMaterialCount`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 225 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：`MerchantOaController.getDashboard` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();

        Map<String, Object> stats = new HashMap<>();
        stats.put("pendingApprovals", approvalService.getPendingCount(merchantId.intValue(), userId.intValue()));
        stats.put("myTasks", taskService.getTaskStats(merchantId, userId));
        stats.put("unreadReminders", reminderService.getUnreadCount(userId));
        stats.put("myMaterials", materialService.getMaterialCount(merchantId, userId));

        return ResponseEntity.ok(ApiResponse.success(stats));
```

`OaApprovalServiceImpl.getPendingCount`（`src/main/java/com/petshop/service/impl/OaApprovalServiceImpl.java:59`；方法体共 1 行）：

```java
        return 0;
```

> 另有 3 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaApprovalServiceImpl.getPendingCount、OaTaskServiceImpl.getTaskStats、OaReminderServiceImpl.getUnreadCount、OaMaterialServiceImpl.getMaterialCount），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 98. `POST /api/merchant/oa/approvals` — 创建审批

- **接口标识**：`POST /api/merchant/oa/approvals`（Controller：`MerchantOaController.createApproval`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:229`；方法头行 `230`）
- **模块/用途**：`oa`；创建审批
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `MerchantOaController.createApproval`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:230`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaApprovalServiceImpl.createApproval`（`src/main/java/com/petshop/service/impl/OaApprovalServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.createApproval` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:232）；`MerchantOaController.createApproval` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:233）；`MerchantOaController.createApproval` → `OaApprovalServiceImpl.createApproval` [遗留核心业务]（MerchantOaController:235）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaApprovalServiceImpl.createApproval`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 236 行）：`return ResponseEntity.ok(ApiResponse.success("创建审批成功", approvalId));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();
        Integer userId = getCurrentUserId();

        Integer approvalId = approvalService.createApproval(request, merchantId, userId);
        return ResponseEntity.ok(ApiResponse.success("创建审批成功", approvalId));
```

`OaApprovalServiceImpl.createApproval`（`src/main/java/com/petshop/service/impl/OaApprovalServiceImpl.java:19`；方法体共 1 行）：

```java
        return 0;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaApprovalServiceImpl.createApproval），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 99. `GET /api/merchant/oa/approvals` — 获取审批列表

- **接口标识**：`GET /api/merchant/oa/approvals`（Controller：`MerchantOaController.getApprovals`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:240`；方法头行 `241`）
- **模块/用途**：`oa`；获取审批列表
- **返回类型**：`ResponseEntity<ApiResponse<List<ApprovalDTO>>>`

**主要调用链**

- `MerchantOaController.getApprovals`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:241`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaApprovalServiceImpl.getMyApprovals`（`src/main/java/com/petshop/service/impl/OaApprovalServiceImpl.java:44`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.getApprovals` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:243）；`MerchantOaController.getApprovals` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:244）；`MerchantOaController.getApprovals` → `OaApprovalServiceImpl.getMyApprovals` [遗留核心业务]（MerchantOaController:246）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaApprovalServiceImpl.getMyApprovals`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 247 行）：`return ResponseEntity.ok(ApiResponse.success(approvals));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();
        Integer userId = getCurrentUserId();

        List<ApprovalDTO> approvals = approvalService.getMyApprovals(merchantId, userId, status);
        return ResponseEntity.ok(ApiResponse.success(approvals));
```

`OaApprovalServiceImpl.getMyApprovals`（`src/main/java/com/petshop/service/impl/OaApprovalServiceImpl.java:44`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaApprovalServiceImpl.getMyApprovals），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 100. `GET /api/merchant/oa/approvals/{id}` — 获取审批详情

- **接口标识**：`GET /api/merchant/oa/approvals/{id}`（Controller：`MerchantOaController.getApprovalDetail`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:251`；方法头行 `252`）
- **模块/用途**：`oa`；获取审批详情
- **返回类型**：`ResponseEntity<ApiResponse<ApprovalDTO>>`

**主要调用链**

- `MerchantOaController.getApprovalDetail`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:252`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaApprovalServiceImpl.getApprovalDetail`（`src/main/java/com/petshop/service/impl/OaApprovalServiceImpl.java:54`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.getApprovalDetail` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:254）；`MerchantOaController.getApprovalDetail` → `OaApprovalServiceImpl.getApprovalDetail` [遗留核心业务]（MerchantOaController:256）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaApprovalServiceImpl.getApprovalDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 257 行）：`return ResponseEntity.ok(ApiResponse.success(approval));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer userId = getCurrentUserId();

        ApprovalDTO approval = approvalService.getApprovalDetail(id, userId);
        return ResponseEntity.ok(ApiResponse.success(approval));
```

`OaApprovalServiceImpl.getApprovalDetail`（`src/main/java/com/petshop/service/impl/OaApprovalServiceImpl.java:54`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaApprovalServiceImpl.getApprovalDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 101. `POST /api/merchant/oa/approvals/{id}/approve` — 审批通过

- **接口标识**：`POST /api/merchant/oa/approvals/{id}/approve`（Controller：`MerchantOaController.approve`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:261`；方法头行 `262`）
- **模块/用途**：`oa`；审批通过
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `MerchantOaController.approve`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:262`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaApprovalServiceImpl.approve`（`src/main/java/com/petshop/service/impl/OaApprovalServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.approve` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:265）；`MerchantOaController.approve` → `OaApprovalServiceImpl.approve` [遗留核心业务]（MerchantOaController:268）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaApprovalServiceImpl.approve`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 269 行）：`return ResponseEntity.ok(ApiResponse.success("审批通过", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer userId = getCurrentUserId();
        String comment = body.get("comment");

        boolean result = approvalService.approve(id, userId, comment);
        return ResponseEntity.ok(ApiResponse.success("审批通过", result));
```

`OaApprovalServiceImpl.approve`（`src/main/java/com/petshop/service/impl/OaApprovalServiceImpl.java:29`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaApprovalServiceImpl.approve），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 102. `POST /api/merchant/oa/approvals/{id}/reject` — 审批拒绝

- **接口标识**：`POST /api/merchant/oa/approvals/{id}/reject`（Controller：`MerchantOaController.reject`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:273`；方法头行 `274`）
- **模块/用途**：`oa`；审批拒绝
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `MerchantOaController.reject`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:274`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaApprovalServiceImpl.reject`（`src/main/java/com/petshop/service/impl/OaApprovalServiceImpl.java:34`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.reject` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:277）；`MerchantOaController.reject` → `OaApprovalServiceImpl.reject` [遗留核心业务]（MerchantOaController:280）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaApprovalServiceImpl.reject`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 281 行）：`return ResponseEntity.ok(ApiResponse.success("审批拒绝", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer userId = getCurrentUserId();
        String reason = body.get("reason");

        boolean result = approvalService.reject(id, userId, reason);
        return ResponseEntity.ok(ApiResponse.success("审批拒绝", result));
```

`OaApprovalServiceImpl.reject`（`src/main/java/com/petshop/service/impl/OaApprovalServiceImpl.java:34`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaApprovalServiceImpl.reject），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 103. `POST /api/merchant/oa/approvals/{id}/withdraw` — 撤回审批

- **接口标识**：`POST /api/merchant/oa/approvals/{id}/withdraw`（Controller：`MerchantOaController.withdraw`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:285`；方法头行 `286`）
- **模块/用途**：`oa`；撤回审批
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `MerchantOaController.withdraw`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:286`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaApprovalServiceImpl.withdraw`（`src/main/java/com/petshop/service/impl/OaApprovalServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.withdraw` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:288）；`MerchantOaController.withdraw` → `OaApprovalServiceImpl.withdraw` [遗留核心业务]（MerchantOaController:290）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaApprovalServiceImpl.withdraw`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 291 行）：`return ResponseEntity.ok(ApiResponse.success("撤回审批", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer userId = getCurrentUserId();

        boolean result = approvalService.withdraw(id, userId);
        return ResponseEntity.ok(ApiResponse.success("撤回审批", result));
```

`OaApprovalServiceImpl.withdraw`（`src/main/java/com/petshop/service/impl/OaApprovalServiceImpl.java:39`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaApprovalServiceImpl.withdraw），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 104. `GET /api/merchant/oa/approvals/my` — 我的审批

- **接口标识**：`GET /api/merchant/oa/approvals/my`（Controller：`MerchantOaController.getMyApprovals`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:295`；方法头行 `296`）
- **模块/用途**：`oa`；我的审批
- **返回类型**：`ResponseEntity<ApiResponse<List<ApprovalDTO>>>`

**主要调用链**

- `MerchantOaController.getMyApprovals`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:296`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaApprovalServiceImpl.getMyApprovals`（`src/main/java/com/petshop/service/impl/OaApprovalServiceImpl.java:44`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.getMyApprovals` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:298）；`MerchantOaController.getMyApprovals` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:299）；`MerchantOaController.getMyApprovals` → `OaApprovalServiceImpl.getMyApprovals` [遗留核心业务]（MerchantOaController:301）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaApprovalServiceImpl.getMyApprovals`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 302 行）：`return ResponseEntity.ok(ApiResponse.success(approvals));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();
        Integer userId = getCurrentUserId();

        List<ApprovalDTO> approvals = approvalService.getMyApprovals(merchantId, userId, status);
        return ResponseEntity.ok(ApiResponse.success(approvals));
```

`OaApprovalServiceImpl.getMyApprovals`（`src/main/java/com/petshop/service/impl/OaApprovalServiceImpl.java:44`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaApprovalServiceImpl.getMyApprovals），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 105. `GET /api/merchant/oa/approvals/pending` — 待我审批

- **接口标识**：`GET /api/merchant/oa/approvals/pending`（Controller：`MerchantOaController.getPendingApprovals`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:306`；方法头行 `307`）
- **模块/用途**：`oa`；待我审批
- **返回类型**：`ResponseEntity<ApiResponse<List<ApprovalDTO>>>`

**主要调用链**

- `MerchantOaController.getPendingApprovals`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:307`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaApprovalServiceImpl.getPendingApprovals`（`src/main/java/com/petshop/service/impl/OaApprovalServiceImpl.java:49`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.getPendingApprovals` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:308）；`MerchantOaController.getPendingApprovals` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:309）；`MerchantOaController.getPendingApprovals` → `OaApprovalServiceImpl.getPendingApprovals` [遗留核心业务]（MerchantOaController:311）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaApprovalServiceImpl.getPendingApprovals`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 312 行）：`return ResponseEntity.ok(ApiResponse.success(approvals));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();
        Integer userId = getCurrentUserId();

        List<ApprovalDTO> approvals = approvalService.getPendingApprovals(merchantId, userId);
        return ResponseEntity.ok(ApiResponse.success(approvals));
```

`OaApprovalServiceImpl.getPendingApprovals`（`src/main/java/com/petshop/service/impl/OaApprovalServiceImpl.java:49`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaApprovalServiceImpl.getPendingApprovals），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 106. `POST /api/merchant/oa/documents` — 创建公文

- **接口标识**：`POST /api/merchant/oa/documents`（Controller：`MerchantOaController.createDocument`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:316`；方法头行 `317`）
- **模块/用途**：`oa`；创建公文
- **返回类型**：`ResponseEntity<ApiResponse<Long>>`

**主要调用链**

- `MerchantOaController.createDocument`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:317`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaDocumentServiceImpl.createDocument`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:18`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.createDocument` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:319）；`MerchantOaController.createDocument` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:320）；`MerchantOaController.createDocument` → `OaDocumentServiceImpl.createDocument` [遗留核心业务]（MerchantOaController:322）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaDocumentServiceImpl.createDocument`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 323 行）：`return ResponseEntity.ok(ApiResponse.success("创建公文成功", documentId));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();

        Long documentId = documentService.createDocument(request, merchantId, userId);
        return ResponseEntity.ok(ApiResponse.success("创建公文成功", documentId));
```

`OaDocumentServiceImpl.createDocument`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:18`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaDocumentServiceImpl.createDocument），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 107. `GET /api/merchant/oa/documents` — 获取公文列表

- **接口标识**：`GET /api/merchant/oa/documents`（Controller：`MerchantOaController.getDocuments`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:327`；方法头行 `328`）
- **模块/用途**：`oa`；获取公文列表
- **返回类型**：`ResponseEntity<ApiResponse<List<OaDocumentDTO>>>`

**主要调用链**

- `MerchantOaController.getDocuments`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:328`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaDocumentServiceImpl.getMyDocuments`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.getDocuments` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:330）；`MerchantOaController.getDocuments` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:331）；`MerchantOaController.getDocuments` → `OaDocumentServiceImpl.getMyDocuments` [遗留核心业务]（MerchantOaController:333）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaDocumentServiceImpl.getMyDocuments`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 334 行）：`return ResponseEntity.ok(ApiResponse.success(documents));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();

        List<OaDocumentDTO> documents = documentService.getMyDocuments(merchantId, userId, status);
        return ResponseEntity.ok(ApiResponse.success(documents));
```

`OaDocumentServiceImpl.getMyDocuments`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:24`；方法体共 1 行）：

```java
 return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaDocumentServiceImpl.getMyDocuments），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 108. `GET /api/merchant/oa/documents/{id}` — 获取公文详情

- **接口标识**：`GET /api/merchant/oa/documents/{id}`（Controller：`MerchantOaController.getDocumentDetail`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:338`；方法头行 `339`）
- **模块/用途**：`oa`；获取公文详情
- **返回类型**：`ResponseEntity<ApiResponse<OaDocumentDTO>>`

**主要调用链**

- `MerchantOaController.getDocumentDetail`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:339`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaDocumentServiceImpl.getDocumentDetail`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.getDocumentDetail` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:341）；`MerchantOaController.getDocumentDetail` → `OaDocumentServiceImpl.getDocumentDetail` [遗留核心业务]（MerchantOaController:343）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaDocumentServiceImpl.getDocumentDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 344 行）：`return ResponseEntity.ok(ApiResponse.success(document));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId().longValue();

        OaDocumentDTO document = documentService.getDocumentDetail(id, userId);
        return ResponseEntity.ok(ApiResponse.success(document));
```

`OaDocumentServiceImpl.getDocumentDetail`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:26`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaDocumentServiceImpl.getDocumentDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 109. `PUT /api/merchant/oa/documents/{id}` — 更新公文

- **接口标识**：`PUT /api/merchant/oa/documents/{id}`（Controller：`MerchantOaController.updateDocument`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:348`；方法头行 `349`）
- **模块/用途**：`oa`；更新公文
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `MerchantOaController.updateDocument`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:349`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaDocumentServiceImpl.updateDocument`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.updateDocument` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:352）；`MerchantOaController.updateDocument` → `OaDocumentServiceImpl.updateDocument` [遗留核心业务]（MerchantOaController:354）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaDocumentServiceImpl.updateDocument`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 355 行）：`return ResponseEntity.ok(ApiResponse.success("更新公文成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId().longValue();

        boolean result = documentService.updateDocument(id, request, userId);
        return ResponseEntity.ok(ApiResponse.success("更新公文成功", result));
```

`OaDocumentServiceImpl.updateDocument`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:19`；方法体共 1 行）：

```java
 return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaDocumentServiceImpl.updateDocument），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 110. `DELETE /api/merchant/oa/documents/{id}` — 删除公文

- **接口标识**：`DELETE /api/merchant/oa/documents/{id}`（Controller：`MerchantOaController.deleteDocument`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:359`；方法头行 `360`）
- **模块/用途**：`oa`；删除公文
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `MerchantOaController.deleteDocument`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:360`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaDocumentServiceImpl.deleteDocument`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.deleteDocument` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:362）；`MerchantOaController.deleteDocument` → `OaDocumentServiceImpl.deleteDocument` [遗留核心业务]（MerchantOaController:364）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaDocumentServiceImpl.deleteDocument`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 365 行）：`return ResponseEntity.ok(ApiResponse.success("删除公文成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId().longValue();

        boolean result = documentService.deleteDocument(id, userId);
        return ResponseEntity.ok(ApiResponse.success("删除公文成功", result));
```

`OaDocumentServiceImpl.deleteDocument`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:21`；方法体共 1 行）：

```java
 return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaDocumentServiceImpl.deleteDocument），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 111. `POST /api/merchant/oa/documents/{id}/publish` — 发布公文

- **接口标识**：`POST /api/merchant/oa/documents/{id}/publish`（Controller：`MerchantOaController.publishDocument`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:369`；方法头行 `370`）
- **模块/用途**：`oa`；发布公文
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `MerchantOaController.publishDocument`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:370`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaDocumentServiceImpl.publishDocument`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.publishDocument` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:372）；`MerchantOaController.publishDocument` → `OaDocumentServiceImpl.publishDocument` [遗留核心业务]（MerchantOaController:374）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaDocumentServiceImpl.publishDocument`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 375 行）：`return ResponseEntity.ok(ApiResponse.success("发布公文成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId().longValue();

        boolean result = documentService.publishDocument(id, userId);
        return ResponseEntity.ok(ApiResponse.success("发布公文成功", result));
```

`OaDocumentServiceImpl.publishDocument`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:20`；方法体共 1 行）：

```java
 return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaDocumentServiceImpl.publishDocument），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 112. `POST /api/merchant/oa/documents/{id}/read` — 阅读公文

- **接口标识**：`POST /api/merchant/oa/documents/{id}/read`（Controller：`MerchantOaController.readDocument`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:379`；方法头行 `380`）
- **模块/用途**：`oa`；阅读公文
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `MerchantOaController.readDocument`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:380`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaDocumentServiceImpl.readDocument`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:22`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.readDocument` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:382）；`MerchantOaController.readDocument` → `OaDocumentServiceImpl.readDocument` [遗留核心业务]（MerchantOaController:384）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaDocumentServiceImpl.readDocument`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 385 行）：`return ResponseEntity.ok(ApiResponse.success("阅读成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId().longValue();

        boolean result = documentService.readDocument(id, userId);
        return ResponseEntity.ok(ApiResponse.success("阅读成功", result));
```

`OaDocumentServiceImpl.readDocument`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:22`；方法体共 1 行）：

```java
 return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaDocumentServiceImpl.readDocument），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 113. `GET /api/merchant/oa/documents/my` — 我的公文

- **接口标识**：`GET /api/merchant/oa/documents/my`（Controller：`MerchantOaController.getMyDocuments`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:389`；方法头行 `390`）
- **模块/用途**：`oa`；我的公文
- **返回类型**：`ResponseEntity<ApiResponse<List<OaDocumentDTO>>>`

**主要调用链**

- `MerchantOaController.getMyDocuments`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:390`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaDocumentServiceImpl.getMyDocuments`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.getMyDocuments` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:392）；`MerchantOaController.getMyDocuments` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:393）；`MerchantOaController.getMyDocuments` → `OaDocumentServiceImpl.getMyDocuments` [遗留核心业务]（MerchantOaController:395）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaDocumentServiceImpl.getMyDocuments`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 396 行）：`return ResponseEntity.ok(ApiResponse.success(documents));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();

        List<OaDocumentDTO> documents = documentService.getMyDocuments(merchantId, userId, status);
        return ResponseEntity.ok(ApiResponse.success(documents));
```

`OaDocumentServiceImpl.getMyDocuments`（`src/main/java/com/petshop/service/impl/OaDocumentServiceImpl.java:24`；方法体共 1 行）：

```java
 return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaDocumentServiceImpl.getMyDocuments），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 114. `POST /api/merchant/oa/meetings` — 创建会议

- **接口标识**：`POST /api/merchant/oa/meetings`（Controller：`MerchantOaController.createMeeting`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:400`；方法头行 `401`）
- **模块/用途**：`oa`；创建会议
- **返回类型**：`ResponseEntity<ApiResponse<Long>>`

**主要调用链**

- `MerchantOaController.createMeeting`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:401`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaMeetingServiceImpl.createMeeting`（`src/main/java/com/petshop/service/impl/OaMeetingServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.createMeeting` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:403）；`MerchantOaController.createMeeting` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:404）；`MerchantOaController.createMeeting` → `OaMeetingServiceImpl.createMeeting` [遗留核心业务]（MerchantOaController:406）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMeetingServiceImpl.createMeeting`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 407 行）：`return ResponseEntity.ok(ApiResponse.success("创建会议成功", meetingId));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();

        Long meetingId = meetingService.createMeeting(request, merchantId, userId);
        return ResponseEntity.ok(ApiResponse.success("创建会议成功", meetingId));
```

`OaMeetingServiceImpl.createMeeting`（`src/main/java/com/petshop/service/impl/OaMeetingServiceImpl.java:20`；方法体共 1 行）：

```java
        return 0L;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMeetingServiceImpl.createMeeting），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 115. `GET /api/merchant/oa/meetings` — 获取会议列表

- **接口标识**：`GET /api/merchant/oa/meetings`（Controller：`MerchantOaController.getMeetings`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:411`；方法头行 `412`）
- **模块/用途**：`oa`；获取会议列表
- **返回类型**：`ResponseEntity<ApiResponse<List<OaMeetingDTO>>>`

**主要调用链**

- `MerchantOaController.getMeetings`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:412`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaMeetingServiceImpl.getMyMeetings`（`src/main/java/com/petshop/service/impl/OaMeetingServiceImpl.java:45`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.getMeetings` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:414）；`MerchantOaController.getMeetings` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:415）；`MerchantOaController.getMeetings` → `OaMeetingServiceImpl.getMyMeetings` [遗留核心业务]（MerchantOaController:417）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMeetingServiceImpl.getMyMeetings`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 418 行）：`return ResponseEntity.ok(ApiResponse.success(meetings));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();

        List<OaMeetingDTO> meetings = meetingService.getMyMeetings(merchantId, userId, status);
        return ResponseEntity.ok(ApiResponse.success(meetings));
```

`OaMeetingServiceImpl.getMyMeetings`（`src/main/java/com/petshop/service/impl/OaMeetingServiceImpl.java:45`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMeetingServiceImpl.getMyMeetings），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 116. `GET /api/merchant/oa/meetings/{id}` — 获取会议详情

- **接口标识**：`GET /api/merchant/oa/meetings/{id}`（Controller：`MerchantOaController.getMeetingDetail`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:422`；方法头行 `423`）
- **模块/用途**：`oa`；获取会议详情
- **返回类型**：`ResponseEntity<ApiResponse<OaMeetingDTO>>`

**主要调用链**

- `MerchantOaController.getMeetingDetail`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:423`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaMeetingServiceImpl.getMeetingDetail`（`src/main/java/com/petshop/service/impl/OaMeetingServiceImpl.java:60`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.getMeetingDetail` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:425）；`MerchantOaController.getMeetingDetail` → `OaMeetingServiceImpl.getMeetingDetail` [遗留核心业务]（MerchantOaController:427）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMeetingServiceImpl.getMeetingDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 428 行）：`return ResponseEntity.ok(ApiResponse.success(meeting));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId().longValue();

        OaMeetingDTO meeting = meetingService.getMeetingDetail(id, userId);
        return ResponseEntity.ok(ApiResponse.success(meeting));
```

`OaMeetingServiceImpl.getMeetingDetail`（`src/main/java/com/petshop/service/impl/OaMeetingServiceImpl.java:60`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMeetingServiceImpl.getMeetingDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 117. `PUT /api/merchant/oa/meetings/{id}` — 更新会议

- **接口标识**：`PUT /api/merchant/oa/meetings/{id}`（Controller：`MerchantOaController.updateMeeting`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:432`；方法头行 `433`）
- **模块/用途**：`oa`；更新会议
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `MerchantOaController.updateMeeting`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:433`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaMeetingServiceImpl.updateMeeting`（`src/main/java/com/petshop/service/impl/OaMeetingServiceImpl.java:25`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.updateMeeting` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:436）；`MerchantOaController.updateMeeting` → `OaMeetingServiceImpl.updateMeeting` [遗留核心业务]（MerchantOaController:438）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMeetingServiceImpl.updateMeeting`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 439 行）：`return ResponseEntity.ok(ApiResponse.success("更新会议成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId().longValue();

        boolean result = meetingService.updateMeeting(id, request, userId);
        return ResponseEntity.ok(ApiResponse.success("更新会议成功", result));
```

`OaMeetingServiceImpl.updateMeeting`（`src/main/java/com/petshop/service/impl/OaMeetingServiceImpl.java:25`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMeetingServiceImpl.updateMeeting），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 118. `DELETE /api/merchant/oa/meetings/{id}` — 取消会议

- **接口标识**：`DELETE /api/merchant/oa/meetings/{id}`（Controller：`MerchantOaController.cancelMeeting`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:443`；方法头行 `444`）
- **模块/用途**：`oa`；取消会议
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `MerchantOaController.cancelMeeting`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:444`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaMeetingServiceImpl.cancelMeeting`（`src/main/java/com/petshop/service/impl/OaMeetingServiceImpl.java:30`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.cancelMeeting` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:446）；`MerchantOaController.cancelMeeting` → `OaMeetingServiceImpl.cancelMeeting` [遗留核心业务]（MerchantOaController:448）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMeetingServiceImpl.cancelMeeting`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 449 行）：`return ResponseEntity.ok(ApiResponse.success("取消会议成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId().longValue();

        boolean result = meetingService.cancelMeeting(id, userId);
        return ResponseEntity.ok(ApiResponse.success("取消会议成功", result));
```

`OaMeetingServiceImpl.cancelMeeting`（`src/main/java/com/petshop/service/impl/OaMeetingServiceImpl.java:30`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMeetingServiceImpl.cancelMeeting），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 119. `POST /api/merchant/oa/meetings/{id}/minutes` — 添加会议纪要

- **接口标识**：`POST /api/merchant/oa/meetings/{id}/minutes`（Controller：`MerchantOaController.addMinutes`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:453`；方法头行 `454`）
- **模块/用途**：`oa`；添加会议纪要
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `MerchantOaController.addMinutes`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:454`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaMeetingServiceImpl.addMinutes`（`src/main/java/com/petshop/service/impl/OaMeetingServiceImpl.java:35`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.addMinutes` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:457）；`MerchantOaController.addMinutes` → `OaMeetingServiceImpl.addMinutes` [遗留核心业务]（MerchantOaController:460）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMeetingServiceImpl.addMinutes`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 461 行）：`return ResponseEntity.ok(ApiResponse.success("添加纪要成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId().longValue();
        String content = body.get("content");

        boolean result = meetingService.addMinutes(id, content, userId);
        return ResponseEntity.ok(ApiResponse.success("添加纪要成功", result));
```

`OaMeetingServiceImpl.addMinutes`（`src/main/java/com/petshop/service/impl/OaMeetingServiceImpl.java:35`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMeetingServiceImpl.addMinutes），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 120. `GET /api/merchant/oa/meetings/my` — 我的会议

- **接口标识**：`GET /api/merchant/oa/meetings/my`（Controller：`MerchantOaController.getMyMeetings`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:465`；方法头行 `466`）
- **模块/用途**：`oa`；我的会议
- **返回类型**：`ResponseEntity<ApiResponse<List<OaMeetingDTO>>>`

**主要调用链**

- `MerchantOaController.getMyMeetings`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:466`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaMeetingServiceImpl.getMyMeetings`（`src/main/java/com/petshop/service/impl/OaMeetingServiceImpl.java:45`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.getMyMeetings` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:468）；`MerchantOaController.getMyMeetings` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:469）；`MerchantOaController.getMyMeetings` → `OaMeetingServiceImpl.getMyMeetings` [遗留核心业务]（MerchantOaController:471）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMeetingServiceImpl.getMyMeetings`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 472 行）：`return ResponseEntity.ok(ApiResponse.success(meetings));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();

        List<OaMeetingDTO> meetings = meetingService.getMyMeetings(merchantId, userId, status);
        return ResponseEntity.ok(ApiResponse.success(meetings));
```

`OaMeetingServiceImpl.getMyMeetings`（`src/main/java/com/petshop/service/impl/OaMeetingServiceImpl.java:45`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMeetingServiceImpl.getMyMeetings），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 121. `POST /api/merchant/oa/tasks` — 创建任务

- **接口标识**：`POST /api/merchant/oa/tasks`（Controller：`MerchantOaController.createTask`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:476`；方法头行 `477`）
- **模块/用途**：`oa`；创建任务
- **返回类型**：`ResponseEntity<ApiResponse<Long>>`

**主要调用链**

- `MerchantOaController.createTask`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:477`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaTaskServiceImpl.createTask`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.createTask` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:479）；`MerchantOaController.createTask` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:480）；`MerchantOaController.createTask` → `OaTaskServiceImpl.createTask` [遗留核心业务]（MerchantOaController:482）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaTaskServiceImpl.createTask`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 483 行）：`return ResponseEntity.ok(ApiResponse.success("创建任务成功", taskId));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();

        Long taskId = taskService.createTask(request, merchantId, userId);
        return ResponseEntity.ok(ApiResponse.success("创建任务成功", taskId));
```

`OaTaskServiceImpl.createTask`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:19`；方法体共 1 行）：

```java
        return 0L;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaTaskServiceImpl.createTask），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 122. `GET /api/merchant/oa/tasks` — 获取任务列表

- **接口标识**：`GET /api/merchant/oa/tasks`（Controller：`MerchantOaController.getTasks`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:487`；方法头行 `488`）
- **模块/用途**：`oa`；获取任务列表
- **返回类型**：`ResponseEntity<ApiResponse<List<OaTaskDTO>>>`

**主要调用链**

- `MerchantOaController.getTasks`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:488`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaTaskServiceImpl.getMyTasks`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:44`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.getTasks` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:490）；`MerchantOaController.getTasks` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:491）；`MerchantOaController.getTasks` → `OaTaskServiceImpl.getMyTasks` [遗留核心业务]（MerchantOaController:493）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaTaskServiceImpl.getMyTasks`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 494 行）：`return ResponseEntity.ok(ApiResponse.success(tasks));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();

        List<OaTaskDTO> tasks = taskService.getMyTasks(merchantId, userId, status);
        return ResponseEntity.ok(ApiResponse.success(tasks));
```

`OaTaskServiceImpl.getMyTasks`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:44`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaTaskServiceImpl.getMyTasks），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 123. `GET /api/merchant/oa/tasks/{id}` — 获取任务详情

- **接口标识**：`GET /api/merchant/oa/tasks/{id}`（Controller：`MerchantOaController.getTaskDetail`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:498`；方法头行 `499`）
- **模块/用途**：`oa`；获取任务详情
- **返回类型**：`ResponseEntity<ApiResponse<OaTaskDTO>>`

**主要调用链**

- `MerchantOaController.getTaskDetail`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:499`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaTaskServiceImpl.getTaskDetail`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:54`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.getTaskDetail` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:501）；`MerchantOaController.getTaskDetail` → `OaTaskServiceImpl.getTaskDetail` [遗留核心业务]（MerchantOaController:503）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaTaskServiceImpl.getTaskDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 504 行）：`return ResponseEntity.ok(ApiResponse.success(task));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId().longValue();

        OaTaskDTO task = taskService.getTaskDetail(id, userId);
        return ResponseEntity.ok(ApiResponse.success(task));
```

`OaTaskServiceImpl.getTaskDetail`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:54`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaTaskServiceImpl.getTaskDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 124. `PUT /api/merchant/oa/tasks/{id}` — 更新任务

- **接口标识**：`PUT /api/merchant/oa/tasks/{id}`（Controller：`MerchantOaController.updateTask`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:508`；方法头行 `509`）
- **模块/用途**：`oa`；更新任务
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `MerchantOaController.updateTask`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:509`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaTaskServiceImpl.assignTask`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.updateTask` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:512）；`MerchantOaController.updateTask` → `OaTaskServiceImpl.assignTask` [遗留核心业务]（MerchantOaController:516）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaTaskServiceImpl.assignTask`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `MerchantOaController.updateTask:515` `request.getAssigneeId() != null` → `success = taskService.assignTask(id, request.getAssigneeId(), userId)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 519 行）：`return ResponseEntity.ok(ApiResponse.success("更新任务成功", success));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId().longValue();

        boolean success = true;
        if (request.getAssigneeId() != null) {
            success = taskService.assignTask(id, request.getAssigneeId(), userId);
        }

        return ResponseEntity.ok(ApiResponse.success("更新任务成功", success));
```

`OaTaskServiceImpl.assignTask`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:24`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaTaskServiceImpl.assignTask），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 125. `DELETE /api/merchant/oa/tasks/{id}` — 取消任务

- **接口标识**：`DELETE /api/merchant/oa/tasks/{id}`（Controller：`MerchantOaController.cancelTask`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:523`；方法头行 `524`）
- **模块/用途**：`oa`；取消任务
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `MerchantOaController.cancelTask`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:524`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaTaskServiceImpl.cancelTask`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.cancelTask` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:527）；`MerchantOaController.cancelTask` → `OaTaskServiceImpl.cancelTask` [遗留核心业务]（MerchantOaController:530）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaTaskServiceImpl.cancelTask`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 531 行）：`return ResponseEntity.ok(ApiResponse.success("取消任务成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId().longValue();
        String reason = body != null ? body.get("reason") : null;

        boolean result = taskService.cancelTask(id, reason, userId);
        return ResponseEntity.ok(ApiResponse.success("取消任务成功", result));
```

`OaTaskServiceImpl.cancelTask`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:39`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaTaskServiceImpl.cancelTask），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 126. `POST /api/merchant/oa/tasks/{id}/progress` — 更新任务进度

- **接口标识**：`POST /api/merchant/oa/tasks/{id}/progress`（Controller：`MerchantOaController.updateProgress`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:535`；方法头行 `536`）
- **模块/用途**：`oa`；更新任务进度
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `MerchantOaController.updateProgress`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:536`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaTaskServiceImpl.updateProgress`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.updateProgress` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:541）；`MerchantOaController.updateProgress` → `OaTaskServiceImpl.updateProgress` [遗留核心业务]（MerchantOaController:543）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaTaskServiceImpl.updateProgress`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 544 行）：`return ResponseEntity.ok(ApiResponse.success("更新进度成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer progress = (Integer) body.get("progress");
        String description = (String) body.get("description");
        Long userId = getCurrentUserId().longValue();

        boolean result = taskService.updateProgress(id, progress, description, userId);
        return ResponseEntity.ok(ApiResponse.success("更新进度成功", result));
```

`OaTaskServiceImpl.updateProgress`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:29`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaTaskServiceImpl.updateProgress），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 127. `POST /api/merchant/oa/tasks/{id}/complete` — 完成任务

- **接口标识**：`POST /api/merchant/oa/tasks/{id}/complete`（Controller：`MerchantOaController.completeTask`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:548`；方法头行 `549`）
- **模块/用途**：`oa`；完成任务
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `MerchantOaController.completeTask`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:549`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaTaskServiceImpl.completeTask`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:34`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.completeTask` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:551）；`MerchantOaController.completeTask` → `OaTaskServiceImpl.completeTask` [遗留核心业务]（MerchantOaController:553）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaTaskServiceImpl.completeTask`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 554 行）：`return ResponseEntity.ok(ApiResponse.success("完成任务成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId().longValue();

        boolean result = taskService.completeTask(id, userId);
        return ResponseEntity.ok(ApiResponse.success("完成任务成功", result));
```

`OaTaskServiceImpl.completeTask`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:34`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaTaskServiceImpl.completeTask），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 128. `GET /api/merchant/oa/tasks/my` — 我的任务

- **接口标识**：`GET /api/merchant/oa/tasks/my`（Controller：`MerchantOaController.getMyTasks`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:558`；方法头行 `559`）
- **模块/用途**：`oa`；我的任务
- **返回类型**：`ResponseEntity<ApiResponse<List<OaTaskDTO>>>`

**主要调用链**

- `MerchantOaController.getMyTasks`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:559`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaTaskServiceImpl.getMyTasks`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:44`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.getMyTasks` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:561）；`MerchantOaController.getMyTasks` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:562）；`MerchantOaController.getMyTasks` → `OaTaskServiceImpl.getMyTasks` [遗留核心业务]（MerchantOaController:564）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaTaskServiceImpl.getMyTasks`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 565 行）：`return ResponseEntity.ok(ApiResponse.success(tasks));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();

        List<OaTaskDTO> tasks = taskService.getMyTasks(merchantId, userId, status);
        return ResponseEntity.ok(ApiResponse.success(tasks));
```

`OaTaskServiceImpl.getMyTasks`（`src/main/java/com/petshop/service/impl/OaTaskServiceImpl.java:44`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaTaskServiceImpl.getMyTasks），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 129. `POST /api/merchant/oa/materials/upload` — 上传资料

- **接口标识**：`POST /api/merchant/oa/materials/upload`（Controller：`MerchantOaController.uploadMaterial`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:569`；方法头行 `570`）
- **模块/用途**：`oa`；上传资料
- **返回类型**：`ResponseEntity<ApiResponse<Long>>`

**主要调用链**

- `MerchantOaController.uploadMaterial`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:570`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaMaterialServiceImpl.uploadMaterial`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.uploadMaterial` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:575）；`MerchantOaController.uploadMaterial` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:576）；`MerchantOaController.uploadMaterial` → `OaMaterialServiceImpl.uploadMaterial` [遗留核心业务]（MerchantOaController:578）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMaterialServiceImpl.uploadMaterial`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 579 行）：`return ResponseEntity.ok(ApiResponse.success("上传资料成功", materialId));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();

        Long materialId = materialService.uploadMaterial(file, title, description, permission, merchantId, userId);
        return ResponseEntity.ok(ApiResponse.success("上传资料成功", materialId));
```

`OaMaterialServiceImpl.uploadMaterial`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:19`；方法体共 1 行）：

```java
        return 0L;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMaterialServiceImpl.uploadMaterial），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 130. `GET /api/merchant/oa/materials` — 获取资料列表

- **接口标识**：`GET /api/merchant/oa/materials`（Controller：`MerchantOaController.getMaterials`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:583`；方法头行 `584`）
- **模块/用途**：`oa`；获取资料列表
- **返回类型**：`ResponseEntity<ApiResponse<List<OaMaterialDTO>>>`

**主要调用链**

- `MerchantOaController.getMaterials`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:584`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaMaterialServiceImpl.searchMaterials`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:44`）
  - `OaMaterialServiceImpl.getMyMaterials`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.getMaterials` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:586）；`MerchantOaController.getMaterials` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:587）；`MerchantOaController.getMaterials` → `OaMaterialServiceImpl.searchMaterials` [遗留核心业务]（MerchantOaController:591）；`MerchantOaController.getMaterials` → `OaMaterialServiceImpl.getMyMaterials` [遗留核心业务]（MerchantOaController:593）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMaterialServiceImpl.searchMaterials`、`OaMaterialServiceImpl.getMyMaterials`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `MerchantOaController.getMaterials:590` `keyword != null && !keyword.isEmpty()` → `materials = materialService.searchMaterials(merchantId, userId, keyword)`
  - [分支] `MerchantOaController.getMaterials:592` `else（前面条件均不满足）` → `materials = materialService.getMyMaterials(merchantId, userId)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 595 行）：`return ResponseEntity.ok(ApiResponse.success(materials));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();

        List<OaMaterialDTO> materials;
        if (keyword != null && !keyword.isEmpty()) {
            materials = materialService.searchMaterials(merchantId, userId, keyword);
        } else {
            materials = materialService.getMyMaterials(merchantId, userId);
        }
        return ResponseEntity.ok(ApiResponse.success(materials));
```

`OaMaterialServiceImpl.searchMaterials`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:44`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMaterialServiceImpl.searchMaterials、OaMaterialServiceImpl.getMyMaterials），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 131. `GET /api/merchant/oa/materials/{id}` — 获取资料详情

- **接口标识**：`GET /api/merchant/oa/materials/{id}`（Controller：`MerchantOaController.getMaterialDetail`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:599`；方法头行 `600`）
- **模块/用途**：`oa`；获取资料详情
- **返回类型**：`ResponseEntity<ApiResponse<OaMaterialDTO>>`

**主要调用链**

- `MerchantOaController.getMaterialDetail`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:600`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaMaterialServiceImpl.getMaterialDetail`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:49`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.getMaterialDetail` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:602）；`MerchantOaController.getMaterialDetail` → `OaMaterialServiceImpl.getMaterialDetail` [遗留核心业务]（MerchantOaController:604）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMaterialServiceImpl.getMaterialDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 605 行）：`return ResponseEntity.ok(ApiResponse.success(material));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId().longValue();

        OaMaterialDTO material = materialService.getMaterialDetail(id, userId);
        return ResponseEntity.ok(ApiResponse.success(material));
```

`OaMaterialServiceImpl.getMaterialDetail`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:49`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMaterialServiceImpl.getMaterialDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 132. `DELETE /api/merchant/oa/materials/{id}` — 删除资料

- **接口标识**：`DELETE /api/merchant/oa/materials/{id}`（Controller：`MerchantOaController.deleteMaterial`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:609`；方法头行 `610`）
- **模块/用途**：`oa`；删除资料
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `MerchantOaController.deleteMaterial`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:610`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaMaterialServiceImpl.deleteMaterial`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:34`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.deleteMaterial` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:612）；`MerchantOaController.deleteMaterial` → `OaMaterialServiceImpl.deleteMaterial` [遗留核心业务]（MerchantOaController:614）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMaterialServiceImpl.deleteMaterial`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 615 行）：`return ResponseEntity.ok(ApiResponse.success("删除资料成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId().longValue();

        boolean result = materialService.deleteMaterial(id, userId);
        return ResponseEntity.ok(ApiResponse.success("删除资料成功", result));
```

`OaMaterialServiceImpl.deleteMaterial`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:34`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMaterialServiceImpl.deleteMaterial），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 133. `POST /api/merchant/oa/materials/{id}/download` — 下载资料

- **接口标识**：`POST /api/merchant/oa/materials/{id}/download`（Controller：`MerchantOaController.downloadMaterial`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:619`；方法头行 `620`）
- **模块/用途**：`oa`；下载资料
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `MerchantOaController.downloadMaterial`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:620`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaMaterialServiceImpl.downloadMaterial`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.downloadMaterial` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:622）；`MerchantOaController.downloadMaterial` → `OaMaterialServiceImpl.downloadMaterial` [遗留核心业务]（MerchantOaController:624）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMaterialServiceImpl.downloadMaterial`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 625 行）：`return ResponseEntity.ok(ApiResponse.success("下载成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId().longValue();

        boolean result = materialService.downloadMaterial(id, userId);
        return ResponseEntity.ok(ApiResponse.success("下载成功", result));
```

`OaMaterialServiceImpl.downloadMaterial`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:24`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMaterialServiceImpl.downloadMaterial），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 134. `PUT /api/merchant/oa/materials/{id}/permission` — 更新资料权限

- **接口标识**：`PUT /api/merchant/oa/materials/{id}/permission`（Controller：`MerchantOaController.updatePermission`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:629`；方法头行 `630`）
- **模块/用途**：`oa`；更新资料权限
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `MerchantOaController.updatePermission`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:630`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaMaterialServiceImpl.updatePermission`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.updatePermission` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:634）；`MerchantOaController.updatePermission` → `OaMaterialServiceImpl.updatePermission` [遗留核心业务]（MerchantOaController:636）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMaterialServiceImpl.updatePermission`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 637 行）：`return ResponseEntity.ok(ApiResponse.success("更新权限成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        String permission = body.get("permission");
        Long userId = getCurrentUserId().longValue();

        boolean result = materialService.updatePermission(id, permission, userId);
        return ResponseEntity.ok(ApiResponse.success("更新权限成功", result));
```

`OaMaterialServiceImpl.updatePermission`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:29`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMaterialServiceImpl.updatePermission），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 135. `GET /api/merchant/oa/materials/my` — 我的资料

- **接口标识**：`GET /api/merchant/oa/materials/my`（Controller：`MerchantOaController.getMyMaterials`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:641`；方法头行 `642`）
- **模块/用途**：`oa`；我的资料
- **返回类型**：`ResponseEntity<ApiResponse<List<OaMaterialDTO>>>`

**主要调用链**

- `MerchantOaController.getMyMaterials`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:642`）
  - `MerchantOaController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:69`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaMaterialServiceImpl.getMyMaterials`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.getMyMaterials` → `MerchantOaController.getCurrentMerchantId` [遗留核心业务]（MerchantOaController:643）；`MerchantOaController.getMyMaterials` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:644）；`MerchantOaController.getMyMaterials` → `OaMaterialServiceImpl.getMyMaterials` [遗留核心业务]（MerchantOaController:646）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaMaterialServiceImpl.getMyMaterials`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 647 行）：`return ResponseEntity.ok(ApiResponse.success(materials));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();

        List<OaMaterialDTO> materials = materialService.getMyMaterials(merchantId, userId);
        return ResponseEntity.ok(ApiResponse.success(materials));
```

`OaMaterialServiceImpl.getMyMaterials`（`src/main/java/com/petshop/service/impl/OaMaterialServiceImpl.java:39`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaMaterialServiceImpl.getMyMaterials），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 136. `GET /api/merchant/oa/reminders` — 获取提醒列表

- **接口标识**：`GET /api/merchant/oa/reminders`（Controller：`MerchantOaController.getReminders`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:651`；方法头行 `652`）
- **模块/用途**：`oa`；获取提醒列表
- **返回类型**：`ResponseEntity<ApiResponse<List<OaReminder>>>`

**主要调用链**

- `MerchantOaController.getReminders`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:652`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaReminderServiceImpl.getMyReminders`（`src/main/java/com/petshop/service/impl/OaReminderServiceImpl.java:42`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.getReminders` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:656）；`MerchantOaController.getReminders` → `OaReminderServiceImpl.getMyReminders` [遗留核心业务]（MerchantOaController:658）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaReminderServiceImpl.getMyReminders`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 659 行）：`return ResponseEntity.ok(ApiResponse.success(reminders));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId().longValue();

        List<OaReminder> reminders = reminderService.getMyReminders(userId, type, isRead, limit);
        return ResponseEntity.ok(ApiResponse.success(reminders));
```

`OaReminderServiceImpl.getMyReminders`（`src/main/java/com/petshop/service/impl/OaReminderServiceImpl.java:42`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaReminderServiceImpl.getMyReminders），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 137. `GET /api/merchant/oa/reminders/unread-count` — 获取未读数量

- **接口标识**：`GET /api/merchant/oa/reminders/unread-count`（Controller：`MerchantOaController.getUnreadCount`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:663`；方法头行 `664`）
- **模块/用途**：`oa`；获取未读数量
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Integer>>>`

**主要调用链**

- `MerchantOaController.getUnreadCount`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:664`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaReminderServiceImpl.getUnreadCount`（`src/main/java/com/petshop/service/impl/OaReminderServiceImpl.java:32`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.getUnreadCount` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:665）；`MerchantOaController.getUnreadCount` → `OaReminderServiceImpl.getUnreadCount` [遗留核心业务]（MerchantOaController:668）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaReminderServiceImpl.getUnreadCount`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 670 行）：`return ResponseEntity.ok(ApiResponse.success(counts));`
  - 组装/转换：`MerchantOaController.getUnreadCount` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId().longValue();

        Map<String, Integer> counts = new HashMap<>();
        counts.put("total", reminderService.getUnreadCount(userId));

        return ResponseEntity.ok(ApiResponse.success(counts));
```

`OaReminderServiceImpl.getUnreadCount`（`src/main/java/com/petshop/service/impl/OaReminderServiceImpl.java:32`；方法体共 1 行）：

```java
        return 0;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaReminderServiceImpl.getUnreadCount），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 138. `POST /api/merchant/oa/reminders/{id}/read` — 标记已读

- **接口标识**：`POST /api/merchant/oa/reminders/{id}/read`（Controller：`MerchantOaController.markAsRead`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:674`；方法头行 `675`）
- **模块/用途**：`oa`；标记已读
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `MerchantOaController.markAsRead`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:675`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaReminderServiceImpl.markAsRead`（`src/main/java/com/petshop/service/impl/OaReminderServiceImpl.java:22`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.markAsRead` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:677）；`MerchantOaController.markAsRead` → `OaReminderServiceImpl.markAsRead` [遗留核心业务]（MerchantOaController:679）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaReminderServiceImpl.markAsRead`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 680 行）：`return ResponseEntity.ok(ApiResponse.success("标记成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId().longValue();

        boolean result = reminderService.markAsRead(id, userId);
        return ResponseEntity.ok(ApiResponse.success("标记成功", result));
```

`OaReminderServiceImpl.markAsRead`（`src/main/java/com/petshop/service/impl/OaReminderServiceImpl.java:22`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaReminderServiceImpl.markAsRead），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 139. `DELETE /api/merchant/oa/reminders/read` — 清除已读提醒

- **接口标识**：`DELETE /api/merchant/oa/reminders/read`（Controller：`MerchantOaController.clearReadReminders`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:684`；方法头行 `685`）
- **模块/用途**：`oa`；清除已读提醒
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `MerchantOaController.clearReadReminders`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:685`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaReminderServiceImpl.clearReadReminders`（`src/main/java/com/petshop/service/impl/OaReminderServiceImpl.java:47`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.clearReadReminders` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:686）；`MerchantOaController.clearReadReminders` → `OaReminderServiceImpl.clearReadReminders` [遗留核心业务]（MerchantOaController:688）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`OaReminderServiceImpl.clearReadReminders`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 689 行）：`return ResponseEntity.ok(ApiResponse.success("清除成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId().longValue();

        boolean result = reminderService.clearReadReminders(userId);
        return ResponseEntity.ok(ApiResponse.success("清除成功", result));
```

`OaReminderServiceImpl.clearReadReminders`（`src/main/java/com/petshop/service/impl/OaReminderServiceImpl.java:47`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（OaReminderServiceImpl.clearReadReminders），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 140. `POST /api/merchant/oa/reminders/test` — 生成测试提醒（开发环境使用）

- **接口标识**：`POST /api/merchant/oa/reminders/test`（Controller：`MerchantOaController.generateTestReminders`，`src/main/java/com/petshop/controller/api/MerchantOaController.java:693`；方法头行 `694`）
- **模块/用途**：`oa`；生成测试提醒（开发环境使用）
- **返回类型**：`ResponseEntity<ApiResponse<String>>`

**主要调用链**

- `MerchantOaController.generateTestReminders`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:694`）
  - `MerchantOaController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/MerchantOaController.java:73`）
  - `OaReminderTestUtil.generateTestReminders`（`src/main/java/com/petshop/util/OaReminderTestUtil.java:91`）
    - `OaReminderTestUtil.generateApprovalReminder`（`src/main/java/com/petshop/util/OaReminderTestUtil.java:23`）
      - `OaReminderMapper.insert` **[INSERT]** 表 `oa_reminder`（来源 `src/main/java/com/petshop/mapper/OaReminderMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `OaReminderTestUtil.generateMeetingReminder`（`src/main/java/com/petshop/util/OaReminderTestUtil.java:40`）
      - `OaReminderMapper.insert` **[INSERT]** 表 `oa_reminder`（来源 `src/main/java/com/petshop/mapper/OaReminderMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `OaReminderTestUtil.generateTaskReminder`（`src/main/java/com/petshop/util/OaReminderTestUtil.java:57`）
      - `OaReminderMapper.insert` **[INSERT]** 表 `oa_reminder`（来源 `src/main/java/com/petshop/mapper/OaReminderMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `OaReminderTestUtil.generateDocumentReminder`（`src/main/java/com/petshop/util/OaReminderTestUtil.java:74`）
      - `OaReminderMapper.insert` **[INSERT]** 表 `oa_reminder`（来源 `src/main/java/com/petshop/mapper/OaReminderMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `oa_reminder`（`OaReminderMapper.insert`，字段：receiverId、type、relatedType、relatedId、title、content、isRead、remindAt、createdAt）；`INSERT` `oa_reminder`（`OaReminderMapper.insert`，字段：receiverId、type、relatedType、relatedId、title、content、isRead、remindAt、createdAt）；`INSERT` `oa_reminder`（`OaReminderMapper.insert`，字段：receiverId、type、relatedType、relatedId、title、content、isRead、remindAt、createdAt）；`INSERT` `oa_reminder`（`OaReminderMapper.insert`，字段：receiverId、type、relatedType、relatedId、title、content、isRead、remindAt、createdAt）
- **关联数据表**：`oa_reminder`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantOaController.generateTestReminders` → `MerchantOaController.getCurrentUserId` [遗留核心业务]（MerchantOaController:695）；`MerchantOaController.generateTestReminders` → `OaReminderTestUtil.generateTestReminders` [遗留核心业务]（MerchantOaController:697）；`OaReminderTestUtil.generateTestReminders` → `OaReminderTestUtil.generateApprovalReminder` [遗留核心业务]（OaReminderTestUtil:92）；`OaReminderTestUtil.generateTestReminders` → `OaReminderTestUtil.generateMeetingReminder` [遗留核心业务]（OaReminderTestUtil:93）；`OaReminderTestUtil.generateTestReminders` → `OaReminderTestUtil.generateTaskReminder` [遗留核心业务]（OaReminderTestUtil:94）；`OaReminderTestUtil.generateTestReminders` → `OaReminderTestUtil.generateDocumentReminder` [遗留核心业务]（OaReminderTestUtil:95）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：新增 `oa_reminder`：写入字段 [receiverId、type、relatedType、relatedId、title、content、isRead、remindAt、createdAt]（OaReminderTestUtil.generateApprovalReminder 内变量 `reminder` 的 setter）；使用 `OaReminderMapper.insert`；新增 `oa_reminder`：写入字段 [receiverId、type、relatedType、relatedId、title、content、isRead、remindAt、createdAt]（OaReminderTestUtil.generateMeetingReminder 内变量 `reminder` 的 setter）；使用 `OaReminderMapper.insert`；新增 `oa_reminder`：写入字段 [receiverId、type、relatedType、relatedId、title、content、isRead、remindAt、createdAt]（OaReminderTestUtil.generateTaskReminder 内变量 `reminder` 的 setter）；使用 `OaReminderMapper.insert`；新增 `oa_reminder`：写入字段 [receiverId、type、relatedType、relatedId、title、content、isRead、remindAt、createdAt]（OaReminderTestUtil.generateDocumentReminder 内变量 `reminder` 的 setter）；使用 `OaReminderMapper.insert`。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `OaReminderTestUtil.generateApprovalReminder:34` → `OaReminderMapper.insert` **INSERT** `oa_reminder`；字段：receiverId、type、relatedType、relatedId、title、content、isRead、remindAt、createdAt（OaReminderTestUtil.generateApprovalReminder 内变量 `reminder` 的 setter）
  - `OaReminderTestUtil.generateMeetingReminder:51` → `OaReminderMapper.insert` **INSERT** `oa_reminder`；字段：receiverId、type、relatedType、relatedId、title、content、isRead、remindAt、createdAt（OaReminderTestUtil.generateMeetingReminder 内变量 `reminder` 的 setter）
  - `OaReminderTestUtil.generateTaskReminder:68` → `OaReminderMapper.insert` **INSERT** `oa_reminder`；字段：receiverId、type、relatedType、relatedId、title、content、isRead、remindAt、createdAt（OaReminderTestUtil.generateTaskReminder 内变量 `reminder` 的 setter）
  - `OaReminderTestUtil.generateDocumentReminder:85` → `OaReminderMapper.insert` **INSERT** `oa_reminder`；字段：receiverId、type、relatedType、relatedId、title、content、isRead、remindAt、createdAt（OaReminderTestUtil.generateDocumentReminder 内变量 `reminder` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；未发现唯一索引/锁保护，重复数据风险较高
- **返回数据组装逻辑**：
  - Controller 返回（第 698 行）：`return ResponseEntity.ok(ApiResponse.success("测试提醒生成成功"));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId().longValue();

        reminderTestUtil.generateTestReminders(userId);
        return ResponseEntity.ok(ApiResponse.success("测试提醒生成成功"));
```

`OaReminderTestUtil.generateTestReminders`（`src/main/java/com/petshop/util/OaReminderTestUtil.java:91`；方法体共 4 行）：

```java
        generateApprovalReminder(userId, "请假申请审批", 1);
        generateMeetingReminder(userId, "周例会", 1);
        generateTaskReminder(userId, "月度报告提交", 1);
        generateDocumentReminder(userId, "公司通知 2024 年第 1 号", 1);
```

`OaReminderTestUtil.generateApprovalReminder`（`src/main/java/com/petshop/util/OaReminderTestUtil.java:23`；方法体共 11 行）：

```java
        OaReminder reminder = new OaReminder();
        reminder.setReceiverId(userId.intValue());
        reminder.setType(com.petshop.enums.ReminderType.APPROVAL);
        reminder.setRelatedType("APPROVAL");
        reminder.setRelatedId(relatedId);
        reminder.setTitle(title);
        reminder.setContent("您有一个审批待处理：" + title);
        reminder.setIsRead(false);
        reminder.setRemindAt(LocalDateTime.now());
        reminder.setCreatedAt(LocalDateTime.now());
        reminderMapper.insert(reminder);
```

`OaReminderTestUtil.generateMeetingReminder`（`src/main/java/com/petshop/util/OaReminderTestUtil.java:40`；方法体共 11 行）：

```java
        OaReminder reminder = new OaReminder();
        reminder.setReceiverId(userId.intValue());
        reminder.setType(com.petshop.enums.ReminderType.MEETING);
        reminder.setRelatedType("MEETING");
        reminder.setRelatedId(relatedId);
        reminder.setTitle(title);
        reminder.setContent("会议即将开始：" + title);
        reminder.setIsRead(false);
        reminder.setRemindAt(LocalDateTime.now());
        reminder.setCreatedAt(LocalDateTime.now());
        reminderMapper.insert(reminder);
```

`OaReminderTestUtil.generateTaskReminder`（`src/main/java/com/petshop/util/OaReminderTestUtil.java:57`；方法体共 11 行）：

```java
        OaReminder reminder = new OaReminder();
        reminder.setReceiverId(userId.intValue());
        reminder.setType(com.petshop.enums.ReminderType.TASK);
        reminder.setRelatedType("TASK");
        reminder.setRelatedId(relatedId);
        reminder.setTitle(title);
        reminder.setContent("任务即将到期：" + title);
        reminder.setIsRead(false);
        reminder.setRemindAt(LocalDateTime.now());
        reminder.setCreatedAt(LocalDateTime.now());
        reminderMapper.insert(reminder);
```

`OaReminderTestUtil.generateDocumentReminder`（`src/main/java/com/petshop/util/OaReminderTestUtil.java:74`；方法体共 11 行）：

```java
        OaReminder reminder = new OaReminder();
        reminder.setReceiverId(userId.intValue());
        reminder.setType(com.petshop.enums.ReminderType.DOCUMENT);
        reminder.setRelatedType("DOCUMENT");
        reminder.setRelatedId(relatedId);
        reminder.setTitle(title);
        reminder.setContent("新公文发布：" + title);
        reminder.setIsRead(false);
        reminder.setRemindAt(LocalDateTime.now());
        reminder.setCreatedAt(LocalDateTime.now());
        reminderMapper.insert(reminder);
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。