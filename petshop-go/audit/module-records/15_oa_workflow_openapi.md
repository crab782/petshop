# 模块 15：OA / 工作流 / 开放平台 / Webhook——逐方法源码对照审计

审计对象：Java `/home/user/codebuddy/petshop/src/main/java/com/petshop/` 与 Go 重写 `/home/user/codebuddy/petshop/petshop-go/`。清单辅助：`/tmp/petshop_inventory.json`；所有端点、方法、条件、默认值与副作用均逐文件打开真实源码核对，未依据 README/既有审计文档或函数名相同作结论。

**核心结论先行**：Go 侧 `workflow_handler.go` 与 `oa_handler.go` 使用进程内内存 map 模拟了 34 个有状态操作（流程定义/实例/任务/审批 + OA 活动/公告/通知/角色 CRUD），但丢失了数据库持久化、事务、校验、挂起判断、实例状态联动、评论与 owner 语义；`open_api_handler.go` 仅 22 行，71 条开放平台/Webhook/开发者路由全部返回空 map；`event/bus.go` 与 `main.go` 的事件总线、调度器完全空转。Java 侧 Webhook HmacSHA256 签名投递、指数退避重试、Activiti/BPMN 金额分支、API 网关鉴权与统计、事件驱动 CRM/托管账户副作用、15 个 `mapper/*Oa*.xml` 与 22 个工单方法全部缺失。**Go 真实实现方法数 = 46 / 244（清单口径 18.9%，其中直接对应清单 Java 方法 34 / 244 = 13.9%）。**

---

## 1. Java 所有对外接口和内部业务方法

### 1.1 清单内 Controller 端点（12 个类，81 个端点）

#### `controller/admin/oa/ActivityController.java`（基路径 `/api/admin/oa/activity`，11 端点）

| HTTP | 完整路径 | 方法名 | 参数 | 返回 |
|---|---|---|---|---|
| POST | `/api/admin/oa/activity` | `createActivity` | @Valid @RequestBody @Parameter(description = "活动信息" | `ResponseEntity<ApiResponse<Integer>>` |
| PUT | `/api/admin/oa/activity/{id}` | `updateActivity` | @PathVariable @Parameter(description = "活动 ID" | `ResponseEntity<ApiResponse<Activity>>` |
| DELETE | `/api/admin/oa/activity/{id}` | `deleteActivity` | @PathVariable @Parameter(description = "活动 ID" | `ResponseEntity<ApiResponse<Boolean>>` |
| GET | `/api/admin/oa/activity/{id}` | `getActivityDetail` | @PathVariable @Parameter(description = "活动 ID" | `ResponseEntity<ApiResponse<Activity>>` |
| GET | `/api/admin/oa/activity/list` | `getActivityList` | @RequestParam(required = false | `ResponseEntity<ApiResponse<Map<String, Object>>>` |
| POST | `/api/admin/oa/activity/{id}/enable` | `enableActivity` | @PathVariable @Parameter(description = "活动 ID" | `ResponseEntity<ApiResponse<Boolean>>` |
| POST | `/api/admin/oa/activity/{id}/disable` | `disableActivity` | @PathVariable @Parameter(description = "活动 ID" | `ResponseEntity<ApiResponse<Boolean>>` |
| POST | `/api/admin/oa/activity/batch-enable` | `batchEnableActivities` | @RequestBody @Parameter(description = "活动 ID 列表", required = true | `ResponseEntity<ApiResponse<Integer>>` |
| POST | `/api/admin/oa/activity/batch-disable` | `batchDisableActivities` | @RequestBody @Parameter(description = "活动 ID 列表", required = true | `ResponseEntity<ApiResponse<Integer>>` |
| DELETE | `/api/admin/oa/activity/batch-delete` | `batchDeleteActivities` | @RequestBody @Parameter(description = "活动 ID 列表", required = true | `ResponseEntity<ApiResponse<Integer>>` |
| GET | `/api/admin/oa/activity/stats` | `getActivityStats` | @RequestParam @Parameter(description = "开始日期", required = true | `ResponseEntity<ApiResponse<Map<String, Object>>>` |

#### `controller/admin/oa/AnnouncementController.java`（基路径 `/api/admin/oa/announcement`，8 端点）

| HTTP | 完整路径 | 方法名 | 参数 | 返回 |
|---|---|---|---|---|
| POST | `/api/admin/oa/announcement` | `createAnnouncement` | @Valid @RequestBody @Parameter(description = "公告信息" | `ResponseEntity<ApiResponse<Integer>>` |
| PUT | `/api/admin/oa/announcement/{id}` | `updateAnnouncement` | @PathVariable @Parameter(description = "公告 ID" | `ResponseEntity<ApiResponse<Boolean>>` |
| DELETE | `/api/admin/oa/announcement/{id}` | `deleteAnnouncement` | @PathVariable @Parameter(description = "公告 ID" | `ResponseEntity<ApiResponse<Boolean>>` |
| POST | `/api/admin/oa/announcement/{id}/publish` | `publishAnnouncement` | @PathVariable @Parameter(description = "公告 ID" | `ResponseEntity<ApiResponse<Boolean>>` |
| POST | `/api/admin/oa/announcement/{id}/unpublish` | `unpublishAnnouncement` | @PathVariable @Parameter(description = "公告 ID" | `ResponseEntity<ApiResponse<Boolean>>` |
| GET | `/api/admin/oa/announcement/{id}` | `getAnnouncementDetail` | @PathVariable @Parameter(description = "公告 ID" | `ResponseEntity<ApiResponse<Announcement>>` |
| GET | `/api/admin/oa/announcement/list` | `getAnnouncementList` | @RequestParam(required = false | `ResponseEntity<ApiResponse<List<Announcement>>>` |
| GET | `/api/admin/oa/announcement/stats` | `getAnnouncementStats` |  | `ResponseEntity<ApiResponse<Map<String, Object>>>` |

#### `controller/admin/oa/LogController.java`（基路径 `/api/admin/oa/log`，6 端点）

| HTTP | 完整路径 | 方法名 | 参数 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/oa/log/list` | `getLogList` | @RequestParam(required = false | `ResponseEntity<ApiResponse<List<OaOperationLog>>>` |
| GET | `/api/admin/oa/log/{id}` | `getLogDetail` | @PathVariable @Parameter(description = "日志 ID" | `ResponseEntity<ApiResponse<OaOperationLog>>` |
| GET | `/api/admin/oa/log/stats` | `getLogStats` | @RequestParam @Parameter(description = "开始日期", required = true | `ResponseEntity<ApiResponse<Map<String, Object>>>` |
| GET | `/api/admin/oa/log/stats/operator` | `getOperatorStats` | @RequestParam @Parameter(description = "开始日期", required = true | `ResponseEntity<ApiResponse<Map<String, Object>>>` |
| GET | `/api/admin/oa/log/stats/type` | `getTypeStats` | @RequestParam @Parameter(description = "开始日期", required = true | `ResponseEntity<ApiResponse<Map<String, Object>>>` |
| GET | `/api/admin/oa/log/export` | `exportLogs` | @RequestParam @Parameter(description = "开始日期", required = true | `ResponseEntity<ApiResponse<Map<String, String>>>` |

#### `controller/admin/oa/NotificationController.java`（基路径 `/api/admin/oa/notification`，9 端点）

| HTTP | 完整路径 | 方法名 | 参数 | 返回 |
|---|---|---|---|---|
| POST | `/api/admin/oa/notification` | `createNotification` | @RequestBody @Parameter(description = "通知信息" | `ResponseEntity<ApiResponse<Integer>>` |
| GET | `/api/admin/oa/notification/{id}` | `getNotificationDetail` | @PathVariable @Parameter(description = "通知 ID" | `ResponseEntity<ApiResponse<Notification>>` |
| DELETE | `/api/admin/oa/notification/{id}` | `deleteNotification` | @PathVariable @Parameter(description = "通知 ID" | `ResponseEntity<ApiResponse<Boolean>>` |
| GET | `/api/admin/oa/notification/list` | `getNotificationList` | @RequestParam(required = false | `ResponseEntity<ApiResponse<List<NotificationDTO>>>` |
| POST | `/api/admin/oa/notification/{id}/read` | `markAsRead` | @PathVariable @Parameter(description = "通知 ID" | `ResponseEntity<ApiResponse<Boolean>>` |
| POST | `/api/admin/oa/notification/batch-read` | `markBatchAsRead` | @RequestBody @Parameter(description = "通知 ID 列表" | `ResponseEntity<ApiResponse<Boolean>>` |
| POST | `/api/admin/oa/notification/read-all` | `markAllAsRead` | @RequestParam @Parameter(description = "用户 ID", required = true | `ResponseEntity<ApiResponse<Boolean>>` |
| GET | `/api/admin/oa/notification/unread-count` | `getUnreadCount` | @RequestParam @Parameter(description = "用户 ID", required = true | `ResponseEntity<ApiResponse<Map<String, Object>>>` |
| GET | `/api/admin/oa/notification/stats` | `getNotificationStats` |  | `ResponseEntity<ApiResponse<Map<String, Object>>>` |

#### `controller/admin/oa/RoleController.java`（基路径 `/api/admin/oa/role`，11 端点）

| HTTP | 完整路径 | 方法名 | 参数 | 返回 |
|---|---|---|---|---|
| POST | `/api/admin/oa/role` | `createRole` | @Valid @RequestBody @Parameter(description = "角色创建请求" | `ResponseEntity<ApiResponse<Integer>>` |
| PUT | `/api/admin/oa/role/{id}` | `updateRole` | @PathVariable @Parameter(description = "角色 ID" | `ResponseEntity<ApiResponse<Role>>` |
| DELETE | `/api/admin/oa/role/{id}` | `deleteRole` | @PathVariable @Parameter(description = "角色 ID" | `ResponseEntity<ApiResponse<Boolean>>` |
| GET | `/api/admin/oa/role/{id}` | `getRoleDetail` | @PathVariable @Parameter(description = "角色 ID" | `ResponseEntity<ApiResponse<Role>>` |
| GET | `/api/admin/oa/role/list` | `getRoleList` | @RequestParam(defaultValue = "0" | `ResponseEntity<ApiResponse<Map<String, Object>>>` |
| DELETE | `/api/admin/oa/role/batch-delete` | `batchDeleteRoles` | @RequestBody @Parameter(description = "角色 ID 列表", required = true | `ResponseEntity<ApiResponse<Integer>>` |
| GET | `/api/admin/oa/role/permissions` | `getAllPermissions` |  | `ResponseEntity<ApiResponse<List<Permission>>>` |
| POST | `/api/admin/oa/role/permission` | `createPermission` | @Valid @RequestBody @Parameter(description = "权限信息" | `ResponseEntity<ApiResponse<Integer>>` |
| PUT | `/api/admin/oa/role/permission/{id}` | `updatePermission` | @PathVariable @Parameter(description = "权限 ID" | `ResponseEntity<ApiResponse<Boolean>>` |
| DELETE | `/api/admin/oa/role/permission/{id}` | `deletePermission` | @PathVariable @Parameter(description = "权限 ID" | `ResponseEntity<ApiResponse<Boolean>>` |
| GET | `/api/admin/oa/role/stats` | `getRoleStats` |  | `ResponseEntity<ApiResponse<Map<String, Object>>>` |

#### `controller/api/AdminWebhookEventController.java`（基路径 `/api/v1/admin/webhook-events`，4 端点）

| HTTP | 完整路径 | 方法名 | 参数 | 返回 |
|---|---|---|---|---|
| GET | `/api/v1/admin/webhook-events` | `listEvents` | @RequestParam(required = false | `ResponseEntity<ApiResponse<List<WebhookEvent>>>` |
| GET | `/api/v1/admin/webhook-events/{id}` | `getEvent` | @Parameter(description = "事件 ID", required = true | `ResponseEntity<ApiResponse<WebhookEvent>>` |
| GET | `/api/v1/admin/webhook-events/failed` | `getFailedEvents` | @RequestParam(defaultValue = "50" | `ResponseEntity<ApiResponse<List<WebhookEvent>>>` |
| POST | `/api/v1/admin/webhook-events/{id}/retry` | `retryEvent` | @Parameter(description = "事件 ID", required = true | `ResponseEntity<ApiResponse<Boolean>>` |

#### `controller/api/DeveloperApiKeyController.java`（基路径 `/api/v1/developer/api-keys`，6 端点）

| HTTP | 完整路径 | 方法名 | 参数 | 返回 |
|---|---|---|---|---|
| POST | `/api/v1/developer/api-keys` | `createApiKey` | @Valid @RequestBody ApiKeyCreateDTO dto | `ResponseEntity<ApiResponse<ApiKeyDTO>>` |
| GET | `/api/v1/developer/api-keys/{id}` | `getApiKey` | @Parameter(description = "密钥 ID", required = true | `ResponseEntity<ApiResponse<ApiKeyDTO>>` |
| GET | `/api/v1/developer/api-keys/app/{appId}` | `getApiKeysByAppId` | @Parameter(description = "应用 ID", required = true | `ResponseEntity<ApiResponse<List<ApiKeyDTO>>>` |
| PUT | `/api/v1/developer/api-keys/{id}/permissions` | `updatePermissions` | @Parameter(description = "密钥 ID", required = true | `ResponseEntity<ApiResponse<ApiKeyDTO>>` |
| POST | `/api/v1/developer/api-keys/{id}/rotate` | `rotateApiKey` | @Parameter(description = "密钥 ID", required = true | `ResponseEntity<ApiResponse<ApiKeyDTO>>` |
| DELETE | `/api/v1/developer/api-keys/{id}` | `revokeApiKey` | @Parameter(description = "密钥 ID", required = true | `ResponseEntity<ApiResponse<Boolean>>` |

#### `controller/api/DeveloperApiStatsController.java`（基路径 `/api/v1/developer/api-stats`，2 端点）

| HTTP | 完整路径 | 方法名 | 参数 | 返回 |
|---|---|---|---|---|
| GET | `/api/v1/developer/api-stats/app/{appId}` | `getStats` | @Parameter(description = "应用 ID", required = true | `ResponseEntity<ApiResponse<ApiStatsDTO>>` |
| GET | `/api/v1/developer/api-stats/app/{appId}/daily` | `getDailyStats` | @Parameter(description = "应用 ID", required = true | `ResponseEntity<ApiResponse<ApiStatsDTO>>` |

#### `controller/api/DeveloperApplicationController.java`（基路径 `/api/v1/developer/applications`，5 端点）

| HTTP | 完整路径 | 方法名 | 参数 | 返回 |
|---|---|---|---|---|
| POST | `/api/v1/developer/applications` | `createApplication` | @Valid @RequestBody ApiApplicationRequest request, @Parameter(description = "开发者 ID", required = true | `ResponseEntity<ApiResponse<ApiApplicationDTO>>` |
| GET | `/api/v1/developer/applications/{id}` | `getApplication` | @Parameter(description = "应用 ID", required = true | `ResponseEntity<ApiResponse<ApiApplicationDTO>>` |
| GET | `/api/v1/developer/applications` | `getApplications` | @Parameter(description = "开发者 ID", required = true | `ResponseEntity<ApiResponse<List<ApiApplicationDTO>>>` |
| PUT | `/api/v1/developer/applications/{id}` | `updateApplication` | @Parameter(description = "应用 ID", required = true | `ResponseEntity<ApiResponse<ApiApplicationDTO>>` |
| DELETE | `/api/v1/developer/applications/{id}` | `deleteApplication` | @Parameter(description = "应用 ID", required = true | `ResponseEntity<ApiResponse<Boolean>>` |

#### `controller/api/DeveloperSdkController.java`（基路径 `/api/v1/developer/sdk`，4 端点）

| HTTP | 完整路径 | 方法名 | 参数 | 返回 |
|---|---|---|---|---|
| GET | `/api/v1/developer/sdk/latest` | `getLatestVersion` | @Parameter(description = "编程语言", required = true | `ResponseEntity<ApiResponse<SdkVersionDTO>>` |
| GET | `/api/v1/developer/sdk/versions` | `getVersions` | @Parameter(description = "编程语言", required = true | `ResponseEntity<ApiResponse<List<SdkVersionDTO>>>` |
| GET | `/api/v1/developer/sdk/{id}` | `getVersion` | @Parameter(description = "版本 ID", required = true | `ResponseEntity<ApiResponse<SdkVersionDTO>>` |
| POST | `/api/v1/developer/sdk/{id}/download` | `recordDownload` | @Parameter(description = "版本 ID", required = true | `ResponseEntity<ApiResponse<Boolean>>` |

#### `controller/api/DeveloperWebhookSubscriptionController.java`（基路径 `/api/v1/developer/webhook-subscriptions`，6 端点）

| HTTP | 完整路径 | 方法名 | 参数 | 返回 |
|---|---|---|---|---|
| POST | `/api/v1/developer/webhook-subscriptions` | `createSubscription` | @Valid @RequestBody WebhookSubscriptionCreateDTO dto | `ResponseEntity<ApiResponse<WebhookSubscriptionDTO>>` |
| GET | `/api/v1/developer/webhook-subscriptions/{id}` | `getSubscription` | @Parameter(description = "订阅 ID", required = true | `ResponseEntity<ApiResponse<WebhookSubscriptionDTO>>` |
| GET | `/api/v1/developer/webhook-subscriptions/app/{appId}` | `getSubscriptionsByAppId` | @Parameter(description = "应用 ID", required = true | `ResponseEntity<ApiResponse<List<WebhookSubscriptionDTO>>>` |
| PUT | `/api/v1/developer/webhook-subscriptions/{id}/enable` | `enableSubscription` | @Parameter(description = "订阅 ID", required = true | `ResponseEntity<ApiResponse<Boolean>>` |
| PUT | `/api/v1/developer/webhook-subscriptions/{id}/disable` | `disableSubscription` | @Parameter(description = "订阅 ID", required = true | `ResponseEntity<ApiResponse<Boolean>>` |
| DELETE | `/api/v1/developer/webhook-subscriptions/{id}` | `deleteSubscription` | @Parameter(description = "订阅 ID", required = true | `ResponseEntity<ApiResponse<Boolean>>` |

#### `controller/api/WebhookController.java`（基路径 `/api/v1/webhooks`，9 端点）

| HTTP | 完整路径 | 方法名 | 参数 | 返回 |
|---|---|---|---|---|
| POST | `/api/v1/webhooks/subscriptions` | `createSubscription` | @RequestBody WebhookSubscriptionRequest request | `ResponseEntity<ApiResponse<WebhookSubscription>>` |
| GET | `/api/v1/webhooks/subscriptions` | `getSubscriptions` | @RequestParam(required = false | `ResponseEntity<ApiResponse<List<WebhookSubscription>>>` |
| GET | `/api/v1/webhooks/subscriptions/{id}` | `getSubscriptionById` | @PathVariable Integer id | `ResponseEntity<ApiResponse<WebhookSubscription>>` |
| DELETE | `/api/v1/webhooks/subscriptions/{id}` | `deleteSubscription` | @PathVariable Integer id | `ResponseEntity<ApiResponse<Boolean>>` |
| GET | `/api/v1/webhooks/events` | `getEvents` | @RequestParam(required = false | `ResponseEntity<ApiResponse<List<WebhookEvent>>>` |
| GET | `/api/v1/webhooks/events/{id}` | `getEventById` | @PathVariable Long id | `ResponseEntity<ApiResponse<WebhookEvent>>` |
| POST | `/api/v1/webhooks/events/{id}/retry` | `retryEvent` | @PathVariable Long id | `ResponseEntity<ApiResponse<Boolean>>` |
| POST | `/api/v1/webhooks/retry-failed` | `retryFailedWebhooks` |  | `ResponseEntity<ApiResponse<Boolean>>` |
| POST | `/api/v1/webhooks/trigger` | `triggerEvent` | @RequestParam String eventType, @RequestBody Object eventData | `ResponseEntity<ApiResponse<Boolean>>` |

### 1.2 清单内 Service 业务方法（12 个实现类，118 个方法；8 个接口仅声明无实现体）

#### `service/workflow/ApprovalWorkflowService.java`（接口）（0 方法）

- 接口声明，无方法体，具体方法见同名 `impl` 实现类。

#### `service/workflow/OrderWorkflowService.java`（接口）（0 方法）

- 接口声明，无方法体，具体方法见同名 `impl` 实现类。

#### `service/workflow/WorkflowService.java`（接口）（0 方法）

- 接口声明，无方法体，具体方法见同名 `impl` 实现类。

#### `service/workflow/impl/ApprovalWorkflowServiceImpl.java`（5 方法）

| 方法名 | 参数 | 返回 | 方法体长度/桩标记 |
|---|---|---|---|
| `startApprovalProcess` | String approvalId, String approvalType, String title, String initiator | `ProcessInstanceDTO` | 587 / 有实现 |
| `approveTask` | String taskId, String userId, String comment | `void` | 218 / 有实现 |
| `rejectTask` | String taskId, String userId, String comment | `void` | 219 / 有实现 |
| `getApprovalStatus` | String processInstanceId | `String` | 147 / 有实现 |
| `cancelApproval` | String processInstanceId, String reason | `void` | 68 / 有实现 |

#### `service/workflow/impl/OrderWorkflowServiceImpl.java`（8 方法）

| 方法名 | 参数 | 返回 | 方法体长度/桩标记 |
|---|---|---|---|
| `startOrderApprovalProcess` | Long orderId, String orderNo, BigDecimal orderAmount, String userId | `ProcessInstanceDTO` | 664 / 有实现 |
| `startRefundApprovalProcess` | Long refundId, String refundNo, BigDecimal refundAmount, String userId, String reason | `ProcessInstanceDTO` | 710 / 有实现 |
| `approveOrder` | String taskId, String userId, String comment | `void` | 40 / 有实现 |
| `rejectOrder` | String taskId, String userId, String comment | `void` | 41 / 有实现 |
| `approveRefund` | String taskId, String userId, String comment | `void` | 40 / 有实现 |
| `rejectRefund` | String taskId, String userId, String comment | `void` | 41 / 有实现 |
| `getOrderApprovalStatus` | Long orderId | `String` | 54 / 有实现 |
| `getRefundApprovalStatus` | Long refundId | `String` | 56 / 有实现 |

#### `service/workflow/impl/WorkflowServiceImpl.java`（23 方法）

| 方法名 | 参数 | 返回 | 方法体长度/桩标记 |
|---|---|---|---|
| `deployProcess` | ProcessDefinitionCreateRequest request | `ProcessDefinitionDTO` | 1751 / 有实现 |
| `getProcessDefinition` | String processDefinitionId | `ProcessDefinitionDTO` | 141 / 有实现 |
| `listProcessDefinitions` | String category | `List<ProcessDefinitionDTO>` | 556 / 有实现 |
| `suspendProcessDefinition` | String processDefinitionId | `void` | 215 / 有实现 |
| `activateProcessDefinition` | String processDefinitionId | `void` | 216 / 有实现 |
| `deleteProcessDefinition` | String processDefinitionId | `void` | 129 / 有实现 |
| `exportProcessDefinition` | String processDefinitionId | `String` | 112 / 有实现 |
| `getProcessDiagram` | String processInstanceId | `byte[]` | 183 / 有实现 |
| `startProcess` | ProcessInstanceStartRequest request | `ProcessInstanceDTO` | 2296 / 有实现 |
| `getProcessInstance` | String processInstanceId | `ProcessInstanceDTO` | 219 / 桩 |
| `listProcessInstances` | String status, int page, int size | `PageResult<ProcessInstanceDTO>` | 1243 / 有实现 |
| `suspendProcessInstance` | String processInstanceId | `void` | 203 / 有实现 |
| `activateProcessInstance` | String processInstanceId | `void` | 201 / 有实现 |
| `terminateProcessInstance` | String processInstanceId, String reason | `void` | 310 / 有实现 |
| `getTask` | String taskId | `TaskDTO` | 85 / 有实现 |
| `listMyTasks` | String userId, String status, int page, int size | `PageResult<TaskDTO>` | 1087 / 有实现 |
| `completeTask` | TaskCompleteRequest request, String userId | `void` | 1241 / 有实现 |
| `claimTask` | String taskId, String userId | `void` | 336 / 有实现 |
| `transferTask` | TaskTransferRequest request | `void` | 719 / 有实现 |
| `delegateTask` | String taskId, String targetUserId | `void` | 329 / 有实现 |
| `getTaskComments` | String taskId | `List<TaskCommentDTO>` | 490 / 有实现 |
| `addTaskComment` | String taskId, String userId, String message | `void` | 206 / 有实现 |
| `getProcessMonitor` | String processInstanceId | `ProcessMonitorDTO` | 1954 / 桩 |

#### `service/oa/WorkOrderService.java`（接口）（0 方法）

- 接口声明，无方法体，具体方法见同名 `impl` 实现类。

#### `service/oa/impl/WorkOrderServiceImpl.java`（22 方法）

| 方法名 | 参数 | 返回 | 方法体长度/桩标记 |
|---|---|---|---|
| `getWorkOrderPage` | Integer typeId, Integer handlerId, Integer creatorId, String status, Integer priority, String keyword, Integer pageNum, Integer pageSize | `ApiResponse<Map<String, Object>>` | 33 / 有实现 |
| `getWorkOrderDetail` | Integer id | `ApiResponse<WorkOrder>` | 33 / 有实现 |
| `createWorkOrder` | WorkOrder workOrder | `ApiResponse<WorkOrder>` | 33 / 有实现 |
| `updateWorkOrder` | WorkOrder workOrder | `ApiResponse<WorkOrder>` | 33 / 有实现 |
| `deleteWorkOrder` | Integer id | `ApiResponse<String>` | 33 / 有实现 |
| `assignWorkOrder` | Integer id, Integer handlerId, String handlerName, Integer operatorId, String operatorName | `ApiResponse<WorkOrder>` | 33 / 有实现 |
| `transferWorkOrder` | Integer id, Integer newHandlerId, String newHandlerName, String reason, Integer operatorId, String operatorName | `ApiResponse<WorkOrder>` | 33 / 有实现 |
| `updateStatus` | Integer id, String status, String solution, Integer operatorId, String operatorName | `ApiResponse<WorkOrder>` | 33 / 有实现 |
| `resolveWorkOrder` | Integer id, String solution, Integer operatorId, String operatorName | `ApiResponse<WorkOrder>` | 33 / 有实现 |
| `closeWorkOrder` | Integer id, Integer operatorId, String operatorName | `ApiResponse<WorkOrder>` | 33 / 有实现 |
| `reopenWorkOrder` | Integer id, String reason, Integer operatorId, String operatorName | `ApiResponse<WorkOrder>` | 33 / 有实现 |
| `rateWorkOrder` | Integer id, Integer rating, String ratingComment | `ApiResponse<WorkOrder>` | 33 / 有实现 |
| `getWorkOrderLogs` | Integer workOrderId | `ApiResponse<List<WorkOrderLog>>` | 33 / 有实现 |
| `getMyWorkOrders` | Integer userId, String status | `ApiResponse<List<WorkOrder>>` | 33 / 有实现 |
| `getPendingWorkOrders` | Integer handlerId | `ApiResponse<List<WorkOrder>>` | 33 / 有实现 |
| `getOverdueWorkOrders` |  | `ApiResponse<List<WorkOrder>>` | 33 / 有实现 |
| `getUpcomingWorkOrders` | int hours | `ApiResponse<List<WorkOrder>>` | 33 / 有实现 |
| `getWorkOrderStatistics` | Integer handlerId | `ApiResponse<Map<String, Object>>` | 33 / 有实现 |
| `getSlaStatistics` | LocalDateTime startTime, LocalDateTime endTime | `ApiResponse<Map<String, Object>>` | 33 / 有实现 |
| `generateOrderNo` |  | `ApiResponse<String>` | 33 / 有实现 |
| `checkSlaViolation` |  | `void` | 7 / 桩 |
| `createWorkOrderLog` | Integer workOrderId, String action, String actionDesc, String beforeStatus, String afterStatus, Integer operatorId, String operatorName, String remark | `WorkOrder` | 12 / 桩 |

#### `service/api/ApiApplicationService.java`（接口）（0 方法）

- 接口声明，无方法体，具体方法见同名 `impl` 实现类。

#### `service/api/ApiCallLogService.java`（接口）（0 方法）

- 接口声明，无方法体，具体方法见同名 `impl` 实现类。

#### `service/api/ApiGatewayService.java`（接口）（0 方法）

- 接口声明，无方法体，具体方法见同名 `impl` 实现类。

#### `service/api/ApiKeyService.java`（接口）（0 方法）

- 接口声明，无方法体，具体方法见同名 `impl` 实现类。

#### `service/api/ApiPermissionService.java`（接口）（0 方法）

- 接口声明，无方法体，具体方法见同名 `impl` 实现类。

#### `service/api/SdkVersionService.java`（接口）（0 方法）

- 接口声明，无方法体，具体方法见同名 `impl` 实现类。

#### `service/api/WebhookEventService.java`（接口）（0 方法）

- 接口声明，无方法体，具体方法见同名 `impl` 实现类。

#### `service/api/WebhookSubscriptionService.java`（接口）（0 方法）

- 接口声明，无方法体，具体方法见同名 `impl` 实现类。

#### `service/api/impl/ApiApplicationServiceImpl.java`（7 方法）

| 方法名 | 参数 | 返回 | 方法体长度/桩标记 |
|---|---|---|---|
| `createApplication` | ApiApplicationRequest request, Integer userId, String ownerType | `ApiApplication` | 1344 / 有实现 |
| `auditApplication` | Integer applicationId, ApiApplicationAuditRequest request, Integer auditorId | `ApiApplication` | 988 / 有实现 |
| `getApplicationById` | Integer applicationId | `ApiApplication` | 188 / 有实现 |
| `getApplicationsByOwnerId` | Integer ownerId, String ownerType | `List<ApiApplication>` | 367 / 有实现 |
| `getPendingApplications` |  | `List<ApiApplication>` | 234 / 有实现 |
| `updateApplicationStatus` | Integer applicationId, String status | `boolean` | 701 / 有实现 |
| `getApplicationsByStatus` | String status | `List<ApiApplication>` | 232 / 有实现 |

#### `service/api/impl/ApiCallLogServiceImpl.java`（6 方法）

| 方法名 | 参数 | 返回 | 方法体长度/桩标记 |
|---|---|---|---|
| `save` | ApiCallLog apiCallLog | `ApiCallLog` | 12 / 桩 |
| `getById` | Long id | `ApiCallLog` | 12 / 桩 |
| `getByApiKeyId` | Long apiKeyId | `List<ApiCallLog>` | 17 / 桩 |
| `getByAccessKey` | String accessKey | `List<ApiCallLog>` | 17 / 桩 |
| `getRecentLogs` | int limit | `List<ApiCallLog>` | 17 / 桩 |
| `deleteOldLogs` | int daysToKeep | `void` | 7 / 桩 |

#### `service/api/impl/ApiGatewayServiceImpl.java`（15 方法）

| 方法名 | 参数 | 返回 | 方法体长度/桩标记 |
|---|---|---|---|
| `validateApiKey` | String accessKey, String secretKey | `ApiKey` | 12 / 桩 |
| `validatePermission` | Integer appId, String apiPath, String method | `boolean` | 13 / 桩 |
| `checkRateLimit` | String accessKey, String apiPath | `boolean` | 12 / 有实现 |
| `logApiAccess` | String accessKey, String apiPath, String method, Integer statusCode, Long responseTime, String ipAddress | `void` | 0 / 桩 |
| `getApiKeysByAppId` | Integer appId | `List<ApiKey>` | 17 / 桩 |
| `createApiKey` | Integer appId, String keyName | `ApiKey` | 12 / 桩 |
| `disableApiKey` | Integer keyId | `boolean` | 13 / 桩 |
| `enableApiKey` | Integer keyId | `boolean` | 13 / 桩 |
| `deleteApiKey` | Integer keyId | `boolean` | 13 / 桩 |
| `getPermissionsByAppId` | Integer appId | `List<ApiPermission>` | 17 / 桩 |
| `grantPermission` | Integer appId, String apiPath, String apiName, String permissionType | `ApiPermission` | 12 / 桩 |
| `revokePermission` | Integer permissionId | `boolean` | 13 / 桩 |
| `updateLastUsedTime` | String accessKey | `void` | 0 / 桩 |
| `isApiKeyExpired` | String accessKey | `boolean` | 13 / 桩 |
| `getApiAccessStats` | Integer appId, String startTime, String endTime | `Object` | 12 / 桩 |

#### `service/api/impl/ApiKeyServiceImpl.java`（8 方法）

| 方法名 | 参数 | 返回 | 方法体长度/桩标记 |
|---|---|---|---|
| `createApiKey` | ApiKeyCreateDTO dto | `ApiKeyDTO` | 12 / 桩 |
| `getApiKeyById` | Integer keyId | `ApiKeyDTO` | 12 / 桩 |
| `getApiKeysByAppId` | Integer appId | `List<ApiKeyDTO>` | 17 / 桩 |
| `updateApiKeyPermissions` | Integer keyId, String ipWhitelist, Integer dailyLimit, Integer rateLimit | `ApiKeyDTO` | 12 / 桩 |
| `rotateApiKey` | Integer keyId | `ApiKeyDTO` | 12 / 桩 |
| `revokeApiKey` | Integer keyId | `boolean` | 13 / 桩 |
| `validateApiKey` | String accessKey, String secretKey | `boolean` | 13 / 桩 |
| `getApiKeyByAccessKey` | String accessKey | `ApiKey` | 12 / 桩 |

#### `service/api/impl/ApiPermissionServiceImpl.java`（4 方法）

| 方法名 | 参数 | 返回 | 方法体长度/桩标记 |
|---|---|---|---|
| `getPermissionsByAppId` | Integer appId | `List<ApiPermission>` | 17 / 桩 |
| `grantPermission` | Integer appId, String apiPath, String apiName, String permissionType | `ApiPermission` | 12 / 桩 |
| `revokePermission` | Integer permissionId | `boolean` | 13 / 桩 |
| `hasPermission` | Integer appId, String apiPath | `boolean` | 13 / 桩 |

#### `service/api/impl/SdkVersionServiceImpl.java`（7 方法）

| 方法名 | 参数 | 返回 | 方法体长度/桩标记 |
|---|---|---|---|
| `publishVersion` | String sdkName, String version, String language, String downloadUrl, String docUrl, String changelog | `SdkVersionDTO` | 12 / 桩 |
| `getVersionById` | Integer versionId | `SdkVersionDTO` | 12 / 桩 |
| `getLatestVersion` | String language | `SdkVersionDTO` | 12 / 桩 |
| `getVersionsByLanguage` | String language | `List<SdkVersionDTO>` | 17 / 桩 |
| `incrementDownloadCount` | Integer versionId | `boolean` | 13 / 桩 |
| `markAsLatest` | String language, Integer versionId | `boolean` | 13 / 桩 |
| `deprecateVersion` | Integer versionId | `boolean` | 13 / 桩 |

#### `service/api/impl/WebhookEventServiceImpl.java`（6 方法）

| 方法名 | 参数 | 返回 | 方法体长度/桩标记 |
|---|---|---|---|
| `createEvent` | Integer subscriptionId, String eventType, String eventData | `WebhookEvent` | 12 / 桩 |
| `getEventById` | Integer eventId | `WebhookEvent` | 12 / 桩 |
| `getEventsBySubscriptionId` | Integer subscriptionId, Integer limit | `List<WebhookEvent>` | 17 / 桩 |
| `getFailedEvents` | Integer limit | `List<WebhookEvent>` | 17 / 桩 |
| `updateEventStatus` | Integer eventId, String status, Integer httpStatus, String responseBody | `boolean` | 13 / 桩 |
| `incrementRetryCount` | Integer eventId | `boolean` | 13 / 桩 |

#### `service/api/impl/WebhookSubscriptionServiceImpl.java`（7 方法）

| 方法名 | 参数 | 返回 | 方法体长度/桩标记 |
|---|---|---|---|
| `createSubscription` | WebhookSubscriptionCreateDTO dto | `WebhookSubscriptionDTO` | 12 / 桩 |
| `getSubscriptionById` | Integer subscriptionId | `WebhookSubscriptionDTO` | 12 / 桩 |
| `getSubscriptionsByAppId` | Integer appId | `List<WebhookSubscriptionDTO>` | 17 / 桩 |
| `getSubscriptionsByEventType` | String eventType | `List<WebhookSubscription>` | 17 / 桩 |
| `deleteSubscription` | Integer subscriptionId | `boolean` | 13 / 桩 |
| `enableSubscription` | Integer subscriptionId | `boolean` | 13 / 桩 |
| `disableSubscription` | Integer subscriptionId | `boolean` | 13 / 桩 |

---

### 1.3 清单内其余 Java 类方法（事件、监听器、配置、Webhook 实际服务实现）

| 类 | 方法 | 输入 / 输出 / 真实副作用（源码行号） |
|---|---|---|
| `event/WebhookEventListener.java` | `retryFailedEvents()` | `@Scheduled(fixedRate=300000)`，取 `getFailedEvents(50)`，循环调用 `incrementRetryCount`，`successCount` 恒为 0、`failCount` 恒增（30-64 行）——真实业务重试逻辑缺失；`cleanupExpiredEvents()` | `@Scheduled(cron="0 0 2 * * ?")`，`now().minusDays(30)` 删除 30 天前事件（69-86 行） |
| `event/WebhookEventPublisher.java` | `publishEvent(String,Object)`（29-38 行，构造 `WebhookEventData` 并发布 Spring 事件）、`handleEvent(WebhookEventData)`（`@Async`+`AFTER_COMMIT`，按 eventType 找订阅、JSON 序列化、逐订阅 `createEvent` 后调用私有 `sendWebhook`，40-74 行）、`publishEventSync(String,Object)`（80-82 行）；私有 `sendWebhook(WebhookEvent)`（76-78 行仅打日志） |
| `event/WebhookPushService.java` | `pushAsync(WebhookEvent)`（`@Async("webhookExecutor")`，校验订阅存在且 enabled，成功 `updateEventStatus(id,"success",200,"推送成功")`，失败 `incrementRetryCount`，40-68 行）、`pushSync(WebhookEvent)`（76-93 行）、私有 `sendWebhook`（95-123 行，POST 回调、2xx 判定）、`buildPayload`（125-134 行，eventId/eventType/eventData/eventTime/subscriptionId/timestamp）、`parseEventData`（136-142 行）、`buildHeaders`（144-151 行，Content-Type、`X-Webhook-Secret`、`X-Webhook-Signature`、`User-Agent: Petshop-Webhook/1.0`）、`generateSignature`（153-165 行，HmacSHA256 + Base64），`DEFAULT_TIMEOUT_SECONDS=30`（33 行） |
| `event/WebhookRetryService.java` | `retryWithBackoff(WebhookEvent)`（`@Async("webhookExecutor")` + `@Retryable` maxAttempts=5、delay=1000、multiplier=2、maxDelay=60000，34-49 行）、`manualRetry(Integer)`（57-73 行，已 success 直接 true，否则 `retryCount=0` 后 `pushSync`）、`calculateNextRetryTime(int)`（81-86 行，`min(1000*2^n,60000)` ms）、`canRetry(WebhookEvent)`（94-104 行，`retryCount < maxRetries`） |
| `listener/OrderCompletionListener.java` | `handleOrderCompletion(OrderCompletionEvent)`（`AFTER_COMMIT`+`@Async`，同步客户数据+更新会员积分，28-43 行）、`handlePaymentSuccess(PaymentSuccessEvent)`（45-58 行）；私有 `syncCustomerData`（60-86 行，`userId==null` 跳过，按 `"online".equals(orderType)` 决定来源 `"线上"`/`"到店"`）、`createCustomerFromUserId`（88-105 行，默认 `status=active`、`level=normal`、`totalConsumption=0`、`points=0`、`joinDate=today`、按 `merchantId!=null` 决定来源）、`updateMemberPoints`（107-124 行） |
| `orderhub/listener/PaymentSuccessListener.java` | `setApplicationContext(ApplicationContext)`（24-27 行）、`handlePaymentSuccess(PaymentSuccessEvent)`（`@Async`+`@EventListener`+`@Transactional`，创建/获取 USER 与 MERCHANT 托管账户，`transferIn`+`freezeAmount`+`updateOrderEscrowStatus(...,"IN_ESCROW")`，33-69 行）；私有 `updateOrderEscrowStatus`（74-98 行，仅 `APPOINTMENT`/`PRODUCT` 分支）、`getSpringBean`（100-110 行） |
| `config/WebhookConfig.java` | `webhookRestTemplate()`（connectTimeout=30000、readTimeout=30000，14-20 行）、`webhookAsyncExecutor()`（固定 10 线程池，22-25 行） |
| `config/ActivitiConfig.java` | `processEngineConfiguration`（`DB_SCHEMA_UPDATE_TRUE`、`asyncExecutorActivate=true`、`HistoryLevel.FULL`，25-36 行）、`processEngine`、`repositoryService`、`runtimeService`、`taskService`、`historyService`、`managementService`（38-66 行）；IdentityService/FormService 已注释（68-77 行） |
| `config/ApiGatewayConfig.java` | `addInterceptors`（默认 `/api/gateway/**`，排除 `/api/gateway/public/**`、`/api/gateway/health`，order=0，16-31 行） |
| `service/impl/WebhookSubscriptionServiceImpl.java`（`WebhookController` 实际注入的实现） | `createSubscription`（19-21 行 `return null`）、`triggerEvent`（24-26 行 `// TODO`）、`sendWebhook`（29-31 行 `return false`）、`retryFailedWebhooks`（34-36 行 `// TODO`）、`getSubscriptionsByEventType`（39-41 行 `List.of()`）、`getSubscriptionsByAppId`（44-46 行 `List.of()`）、`deleteSubscription`（49-51 行 `return false`） |
| `service/impl/WebhookEventServiceImpl.java`、`service/impl/WebhookLogServiceImpl.java` | 仅继承 `ServiceImpl<BaseMapper<...>,...>`，无自定义方法（各 14 行） |

**补充对照类（不在指定 Java 路径清单内，但为 Go `workflow_handler.go` 的真实 Java 对应）**：`controller/api/WorkflowController.java`（`/api/workflow` 23 个端点，逐项对应 `workflow_handler.go` 23 个方法）；`controller/ApprovalWorkflowController.java`（`/api/v1/approvals` 9 个端点）与 `service/impl/ApprovalWorkflowServiceImpl.java`（9 个业务方法，对应 `workflow_handler.go` 的 Approvals 9 个方法）。

**Java 方法总计（清单口径）= 81 端点 + 118 Service 方法 + 45 事件/监听器/配置/Webhook 实现方法 = 244 个**（另有 8 个 `service/api/*` 与 `service/oa/WorkOrderService` 接口只声明签名，不重复计数；15 个 `mapper/*Oa*.xml` 共 100+ SQL 语句、`resources/processes/*.bpmn20.xml` 2 份流程定义另计）。

---

## 2. 对应 Go 实现

| Go 文件 | 实际实现 | 说明 |
|---|---|---|
| `internal/api/handler/oa_handler.go`（621 行） | `OAHandler` 结构体持有 `activities/announcements/notifications/roles/perms` 5 个内存 map 与 `nextID`；`Handle`→`handleMerchant`/`handleAdmin`→`handleActivity`/`handleAnnouncement`/`handleNotification`/`handleRole`；路由 `router.go:1705-1844` 共 140 条全部指向同一个 `oaHandler.Handle`。其中 13 处具备真实内存状态操作（见 §3），其余为固定返回 | 无 DB、无 Redis、无持久化，进程重启即丢失；服务重启后 `nextID` 从 1 开始 |
| `internal/api/handler/workflow_handler.go`（537 行） | `WorkflowHandler` 结构体持有 `defs/defByKey/insts/tasks/approvals` 5 个内存 map；23 个端点方法（router.go:765-787）+ 9 个审批方法（router.go:789-797），其中 21+9=30 个具备内存状态变更/查询，`DiagramInstance` 与 `Monitor` 为桩/部分实现 | 无 Activiti 引擎、无 BPMN 解析、无数据库、无事务、无 `@Async`；`idDef/idTask/idApproval` 与 `str` 为内部辅助 |
| `internal/api/handler/open_api_handler.go`（22 行） | 仅 `NewOpenAPIHandler()` 与 `Handle(c)` | 71 条 OpenAPI 路由（router.go:2458-2530）**全部**指向 `Handle`；除 `/sdk/latest` 返回 404 外，其余一律 `response.Success(c, "success", map[string]any{})` |
| `internal/event/bus.go`（34 行） | `Event`、`Handler`、`Bus{mu,handlers}`、`NewBus`、`Subscribe`、`Publish`（异步 goroutine 分发） | `cmd/server/main.go:123-124` 仅订阅 `"order.completed"` 并 `log.Println("async event:", e.Name)`；`bus` 未注入任何 handler，也未发布任何事件（调用链断裂，见 §9） |
| `cmd/server/main.go`（154 行） | 无 Webhook/Activiti/ApiGateway 初始化；只构造 `workflowHandler := handler.NewWorkflowHandler()`（84 行）、`oaHandler := handler.NewOAHandler()`（90 行）、`openAPIHandler := handler.NewOpenAPIHandler()`（96 行）、`bus := event.NewBus()`（123 行） | 无 `WebhookConfig`（RestTemplate/30s 超时/10 线程池）、无 HmacSHA256 签名、无 5 分钟定时重试、无 30 天清理、无 `ApiGatewayInterceptor` 注册 |

---

## 3. 逐方法对照输入、输出、执行逻辑和副作用

判定口径：**一致**=输入/输出/条件/状态变更等价；**偏差**=有真实逻辑但条件、默认值、字段、状态码或副作用不等价；**仅签名**=仅有路由或入口但返回固定值；**缺失**=Go 侧不存在。

### 3.1 OA 控制器（`controller/admin/oa/**` ↔ `oa_handler.go`）

| Java 方法 | Go 对应 | 输入差异 | 输出/状态/副作用对照（含文件:行号） | 判定 |
|---|---|---|---|---|
| `ActivityController.createActivity` (ActivityController.java:47-51) | `handleActivity` (oa_handler.go:355-361) | Java `@Valid @RequestBody Activity`；Go 完全忽略请求体 | Java 写 DB 并返回 `created.getId()` / "活动创建成功"；Go 仅内存写 `&oaActivity{Name:"OA测试活动",Type:"training"}` 并返回自增 id、消息 `"success"` | 偏差 |
| `ActivityController.updateActivity` (62-67) | `handleActivity` (378-393) | Java `Integer id`+`@Valid Activity`；Go 解析路径 id 与 `body["name"]` | Java 更新全字段并返回 `Activity`；Go 仅更新 `Name`，缺 id 时 `act` 为 nil、392 行 `act.Name` 触发 **nil 指针 panic** | 偏差 |
| `ActivityController.deleteActivity` (77-81) | `handleActivity` (425-427) | Java `Integer id` | Java 删 DB 返 "活动删除成功", true；Go 无条件返 true、不删 map | 仅签名 |
| `ActivityController.getActivityDetail` (91-95) | `handleActivity` (363-376) | Java `Integer id` | Java 返回完整 `Activity`；Go 仅 `{"name": act.Name}`；但 363 行 `GET /activity/` 先于 415 行 `/activity/list` 命中，导致 `/activity/list` 也走详情分支返 nil | 偏差 |
| `ActivityController.getActivityList` (111-138) | `handleActivity` (415-417) | Java keyword/type/status/startDate/endDate/page(默认0)/pageSize(默认10) | Java 返回 `content,totalElements,totalPages,number,size,first,last,hasNext,hasPrevious`；Go 返空 map `{}` 且该分支不可达（被 363 行抢先匹配） | 仅签名 |
| `ActivityController.enableActivity` / `disableActivity` (150-168) | `handleActivity` (395-401) | Java `id` | Java `updateStatus(id,"enabled"/"disabled")`；Go 仅返文案 true，不改状态 | 仅签名 |
| `batchEnableActivities` / `batchDisableActivities` / `batchDeleteActivities` (178-210) | `handleActivity` (403-424) | Java `List<Integer> ids` | Java 返回 DB 实际影响条数；Go `len(ids)` 作为计数，无状态变更 | 偏差 |
| `getActivityStats` (223-249) | `handleActivity` (429) | Java 必填 startDate/endDate (`yyyy-MM-dd`)，endDate 取 `23:59:59`，查 1000 条 | Java 返回 `totalCount/enabledCount/disabledCount/typeStats`；Go 走默认 `nil` | 缺失 |
| `AnnouncementController.createAnnouncement` (46-50) | `handleAnnouncement` (433-439) | Java `@Valid Announcement`，默认草稿 | Java 写 DB 返 id/"公告创建成功"；Go 内存写 `Title:"OA测试公告"`、返 `"success"` | 偏差 |
| `updateAnnouncement` (61-66) | `handleAnnouncement` (455-471) | Java `id`+body | Java 仅草稿可改；Go 改 `Title`，不校验状态，不存在仍返 `"公告更新成功", true`（467 行 `_ = ann`） | 偏差 |
| `deleteAnnouncement` (76-80) | `handleAnnouncement` (481-483) | Java `id` | Go 不删 map，仅返 true | 仅签名 |
| `publishAnnouncement` / `unpublishAnnouncement` (90-116) | `handleAnnouncement` (473-480) | Java 先 `findEntityById`，不存在返 `"公告不存在", false` | Go 无存在性校验，无条件返 `"公告发布成功"/"公告下架成功", true` | 偏差 |
| `getAnnouncementDetail` (126-130) | `handleAnnouncement` (441-453) | Java `id` | Go 仅 `{"title": ann.Title}`；且 441 行 `/announcement/` 抢先匹配 `/announcement/list` 与 `/announcement/stats`（Go 侧根本没有对应分支） | 偏差 |
| `getAnnouncementList` (143-151) | 无 | Java status/keyword/startDate/endDate（参数接收后未实际用于过滤，149 行 `findAll(unpaged())`） | Go 全部被 441 行吞掉返 nil | 缺失 |
| `getAnnouncementStats` (162-171) | 无 | Java 统计 `totalCount/publishedCount/draftCount/unpublishedCount` | Go 被 441 行吞掉返 nil | 缺失 |
| `LogController.getLogList` (51-73) | `handleAdmin` (334-341) | Java 5 个可选筛选参数，分支优先级 operatorId > (objectType,objectId) > operationType > (startDate,endDate) > list() | Go 仅 `/log/list` 返 `[]any{}`，其余路径返 nil | 仅签名 |
| `LogController.getLogDetail` (83-87) | `handleAdmin` (338-340) | Java `Long id` | Go 返 nil | 缺失 |
| `getLogStats` / `getOperatorStats` / `getTypeStats` (100-179) | `handleAdmin` (326-328) | Java 必填 startDate/endDate，结束日 23:59:59，merchantId=0 过滤 | Go 仅返空 `{}` | 仅签名 |
| `exportLogs` (193-204) | `handleAdmin` (330-332) | Java 返回 `downloadUrl` 与 `"导出准备中，请稍后下载"` | Go 返空 `{}` | 缺失 |
| `NotificationController.createNotification` (44-48) | `handleNotification` (489-495) | Java `Notification` 持久化，`notification.getId()` | Go 内存写 `Title:"OA测试通知"`，`UserID/Title/Content/Type/IsRead` 其余字段零值 | 偏差 |
| `getNotificationDetail` (58-62) | `handleNotification` (497-509) | Java `Integer id` | Go 仅 `{"title": n.Title}`；497 行 `/notification/` 抢先匹配 `/notification/unread-count`（解析 "unread-count"→0→返 nil） | 偏差 |
| `deleteNotification` (72-76) | `handleNotification` (531-533) | Java `deleteNotification(id)` | Go 不删 map，仅返 true | 仅签名 |
| `getNotificationList` (90-102) | `handleNotification` (523-525) | Java userId/type/isRead，`userId==null` 时传 0 | Go 返 `[]any{}`，无法按用户/类型/已读过滤 | 仅签名 |
| `markAsRead` / `markBatchAsRead` / `markAllAsRead` (114-146) | `handleNotification` (511-522) | Java 分别调用 `markAsRead(id)`、`markBatchAsRead(ids,0)`、`markAllAsRead(userId)` | Go 仅返 `"标记已读成功"/"批量标记已读成功"/"全部标记已读成功", true`，`IsRead` 从未被修改 | 仅签名 |
| `getUnreadCount` (158-162) | `handleNotification` (497-509) | Java 必填 `userId`，返回 `getUnreadCountResponse(userId)` | Go 命中 GET 详情分支返 nil，完全未实现 | 缺失 |
| `getNotificationStats` (171-177) | `handleNotification` (527-529) | Java 固定返回 `totalCount/readCount/unreadCount = 0`（Java 本身即桩） | Go 返 `{}` 而非三键 0 | 偏差 |
| `RoleController.createRole` (48-57) | `handleRole` (539-545) | Java `name/description/permissionIds` → `roleService.createRole` | Go 内存写 `Name:"OA测试角色"`、`PermissionIDs=nil`，忽略全部入参 | 偏差 |
| `updateRole` (68-81) | `handleRole` (581-596) | Java 不存在返 `"角色不存在", null` | Go 仅改 `Name`，忽略 description/permissionIds；不存在时 593 行 `r.Name` **panic** | 偏差 |
| `deleteRole` (91-95) | `handleRole` (608-614) | Java `roleService.deleteRole(id)` | Go 不删 map，返 `"角色删除成功", true` | 仅签名 |
| `getRoleDetail` (105-109) | `handleRole` (555-567) | Java 含权限列表 `Role` | Go 仅 `{"name": r.Name}`；555 行 `/role/` 还吞掉 `/role/list` 与 `/role/stats` | 偏差 |
| `getRoleList` (120-136) | `handleRole` (577-579，不可达) | Java page 默认 0、pageSize 默认 10，返回 `content/totalElements/totalPages/number/size/hasNext/hasPrevious` | Go 被 555 行命中返 nil，577 行不可达 | 仅签名 |
| `batchDeleteRoles` (146-150) | `handleRole` (602-606) | Java `roleService.batchDeleteRoles(ids)` 返实际删除数 | Go 读 `[]any` 后固定返 0 | 仅签名 |
| `getAllPermissions` (161-164) | `handleRole` (569-571) | Java 返回全量 `Permission` 列表 | Go 返 `[]any{}` | 仅签名 |
| `createPermission` (174-179) | `handleRole` (547-553) | Java 设置 `createdAt=now` 并 `permissionMapper.insert` | Go 内存写 `Name:"OA测试权限"`、`Code/Description` 为空，返自增 id | 偏差 |
| `updatePermission` (190-200) | `handleRole` (598-600) | Java 不存在返 `"权限不存在", false`；存在则 `updateById` 返 `result>0` | Go 无条件返 `"权限更新成功", true`，既不改 `h.perms` 也不校验存在性 | 仅签名 |
| `deletePermission` (210-214) | `handleRole` (608-611) | Java `deleteById` 返 `result>0` | Go 无条件返 `"权限删除成功", true`，不删 map | 仅签名 |
| `getRoleStats` (225-231) | `handleRole` (573-575，不可达) | Java `totalRoles`、`totalPermissions` | Go 被 555 行命中返 nil | 缺失 |

### 3.2 开放平台 / Webhook 控制器 ↔ `open_api_handler.go`

| Java 方法 | Go 对应 | 对照 | 判定 |
|---|---|---|---|
| `WebhookController` 全部 9 个端点（WebhookController.java:29-190） | `openAPIHandler.Handle`（open_api_handler.go:15-22；路由 router.go:2523-2530） | Java 含 `createSubscription` 500 异常包装 `"创建失败："+msg`、分页 `page=1,size=20`、404 `"Webhook订阅不存在"`、`retryEvent` 实际推送并置 `status=success`、`retryFailedWebhooks`、`triggerEvent`；Go 一律 200 + `{"code":200,"message":"success","data":{},"success":true}`（无 404/500、无订阅/事件存储、无 HTTP 回调） | 仅签名 |
| `AdminWebhookEventController` 4 个端点（AdminWebhookEventController.java:26-71） | 同上（router.go:2473-2476） | Java `getEvent` 不存在时 HTTP 200 + `ApiResponse.error(404,"事件不存在")`；`retryEvent` 将状态置 `"pending"` 返 `"重试请求已提交"`；Go 一律空 map | 仅签名 |
| `DeveloperWebhookSubscriptionController` 6 个端点（31-84 行） | 同上（router.go:2509-2514） | Java 404 `"订阅不存在"` / `"订阅创建成功"` / `"订阅已启用"` / `"订阅已禁用"` / `"订阅已删除"`；Go 空 map | 仅签名 |
| `DeveloperApiKeyController` 6 个端点（28-86 行） | 同上（router.go:2492-2497） | Java 404 `"密钥不存在"`、`rotateApiKey` 重生成 Secret、`updatePermissions` 改 IP 白名单/限流；Go 空 map；且 Go 自身 8 个 Service 实现全为 `return null/false/List.of()` | 仅签名 |
| `DeveloperApiStatsController.getStats` / `getDailyStats`（24-72 行） | 同上（router.go:2498-2499） | Java `getStats` 从 gateway 统计映射 `totalRequests/successRequests/failedRequests/avgResponseTime` 并算 `successRate=success/total*100`；`getDailyStats` 固定 0 值 + `startTime=date+" 00:00:00"`、`endTime=date+" 23:59:59"`；Go 空 map | 仅签名 |
| `DeveloperApplicationController` 5 个端点（30-93 行） | 同上（router.go:2500-2504） | Java 依赖 `ApiApplicationServiceImpl`（真实 DB 创建、重名校验 `"应用名称已存在"`、默认 `ownerType="user"`、`status="pending"`、审核通过自动生成默认密钥）；Go 空 map | 仅签名 |
| `DeveloperSdkController` 4 个端点（26-66 行） | 同上（router.go:2505-2508） | Java 404 `"未找到该语言的 SDK 版本"` / `"版本不存在"`、`incrementDownloadCount`；Go `open_api_handler.go:17-20` 对 `/sdk/latest` 硬编码返回 404 `not found`，其余空 map | 仅签名 |
| `WebhookPushService.pushAsync/pushSync/sendWebhook/buildHeaders/generateSignature` | 无 | 无 HTTP 回调客户端、无 `X-Webhook-Signature` HmacSHA256、无 `X-Webhook-Secret`、无 30s 超时 | 缺失 |
| `WebhookRetryService` 4 方法 | 无 | 无指数退避、无 maxAttempts=5、无 `manualRetry` | 缺失 |
| `WebhookEventListener.retryFailedEvents` / `cleanupExpiredEvents` | 无 | `scheduler.go` 只注册了 `"0 0 2 * * *"` 打日志任务（main.go:117-121） | 缺失 |
| `WebhookEventPublisher.publishEvent/handleEvent/publishEventSync` | `event.Bus.Publish/Subscribe`（bus.go:21-33） | Java 事务提交后异步按 eventType 查订阅并逐条建事件；Go 仅按事件名 goroutine 分发，无订阅者（仅 main.go:124 一条打印） | 偏差 |
| `OrderCompletionListener` 5 方法、`PaymentSuccessListener` 4 方法 | 无 | 无 CRM 客户同步、会员积分、托管账户入账/冻结、订单 `IN_ESCROW` 更新 | 缺失 |
| `WebhookConfig` 2 Bean、`ActivitiConfig` 8 Bean、`ApiGatewayConfig.addInterceptors` | 无 | 无 Activiti 引擎、无 `ApiGatewayInterceptor`、无网关鉴权/限流/访问日志 | 缺失 |

### 3.3 工作流服务与控制器（`service/workflow/**` + `WorkflowController` ↔ `workflow_handler.go`）

| Java 方法 | Go 对应 | 输入/输出/逻辑/副作用对照（文件:行号） | 判定 |
|---|---|---|---|
| `WorkflowServiceImpl.deployProcess` (51-85) | `CreateDefinition` (workflow_handler.go:99-109) | Java 校验 processKey/processName/bpmnXml 非空否则 `BusinessException("流程标识不能为空"/"流程名称不能为空"/"BPMN XML不能为空")`，按同 key 最大版本 +1，`deploymentId="deploy-"+16位UUID`，写 DB；Go 无校验，`Version` 恒 1，`DeploymentID="dep-1"` 硬编码 | 偏差 |
| `getProcessDefinition` (88-91) | `GetDefinition` (110-120) | Java 不存在返 null（HTTP 200）；Go 返 404 `"流程定义不存在"` | 偏差 |
| `listProcessDefinitions` (94-105) | `ListDefinitions` (121-132) | Java 过滤 `deleted!=true`、按 createTime/id 倒序；Go 按 category 过滤但无排序、无 deleted 概念、返回体不含 `description/createTime/updateTime` | 偏差 |
| `suspendProcessDefinition` / `activateProcessDefinition` (109-123) | `SuspendDefinition`/`ActivateDefinition`→`setDefSuspended` (133-148) | Java 不存在抛 `BusinessException("流程定义不存在：...")`；Go 返 404 "流程定义不存在"，内存态变更等价 | 偏差 |
| `deleteProcessDefinition` (127-130) | `DeleteDefinition` (149-159) | Java 不存在抛异常；Go 无条件返 true | 偏差 |
| `exportProcessDefinition` (133-136) | `ExportDefinition` (160-170) | Java 返 `application/xml` + `Content-Disposition: attachment; filename=process.bpmn20.xml`（WorkflowController.java:75-78）；Go `c.String(200, def.BpmnXml)` 无 XML 头；不存在时 Java 抛异常、Go `c.String(404,"")` | 偏差 |
| `getProcessDiagram` (139-145) | `DiagramInstance` (257-261) | Java 校验实例存在否则 `"流程实例不存在"`，返回 68 字节 1x1 透明 PNG（WorkflowServiceImpl.java:34-35）；Go 不校验存在性，返回 8 字节 PNG 文件头（无 IHDR/IDAT/IEND，非合法图片） | 偏差 |
| `startProcess` (149-194) | `StartInstance` (173-200) | Java 校验 key 非空、定义存在、定义未挂起（`Suspended` 抛 `"流程定义已挂起，无法启动"`）；`initiator` 默认 `"system"`、`assignee` 默认 `initiator`；实例 ID `"PI-"+16位UUID`；任务 ID `"T-"+16位UUID`、taskName=`processName+"审批"+("："+title)`、priority=`NORMAL`、dueDate=`now+3天`；Go **未校验挂起**，assignee 默认 `"admin"`（190 行），ID 为 `"inst-N"`/数字任务 ID，无 taskName/priority/dueDate/initiator | 偏差 |
| `getProcessInstance` (197-203) | `GetInstance` (201-211) | Java 不存在返 null；Go 404 `"流程实例不存在"`；Go 输出缺 `id/processDefinitionId/businessKey/businessType/title/initiator/startTime/endTime/createTime` | 偏差 |
| `listProcessInstances` (206-232) | `ListInstances` (212-224) | Java `page=Math.max(page,1)`、`size=Math.max(size,1)`、倒序、返回 `PageResult{list,total,pageNum,pageSize,pages,current,size}`；Go 仅 `{total,list}`，无分页/排序 | 偏差 |
| `suspendProcessInstance` / `activateProcessInstance` / `terminateProcessInstance` (236-262) | `SuspendInstance`/`ActivateInstance`/`TerminateInstance` (225-256) | Java 终止还写 `endTime`；Go `reason` 来自 `c.Query("reason")` 而 Java 是 `@RequestParam String reason`（必填，400 缺失），Go 不校验；状态值一致 | 偏差 |
| `getTask` (265-268) | `GetTask` (264-274) | Java 不存在返 null；Go 404 `"任务不存在"`；Go 输出缺 `taskName/owner/priority/dueDate/businessKey/processName` | 偏差 |
| `listMyTasks` (271-297) | `MyTasks` (275-286) | Java 从 `@AuthenticationPrincipal` 取 `userId` 并按 `assignee=userId` 过滤、分页（默认 page=1,size=10）、返回 `PageResult`；Go **完全忽略 userId/page/size**，返回全部任务 `{list:[...]}` | 偏差 |
| `completeTask` (301-329) | `CompleteTask` (343-356) | Java 校验 taskId 非空、禁止重复完成 `"任务已结束，无法重复完成"`；置 task `COMPLETED/assignee=userId/endTime`；按 `approved`(默认 true) 置实例 `COMPLETED` 或 `REJECTED` + `endReason="审批拒绝"`；非空 comment 写评论（`type=COMPLETE`）；Go 仅置 `task.Status="COMPLETED"`，不更新实例、不写评论、不校验重复，返回 `{taskId,status}` 而非 `null` | 偏差 |
| `claimTask` (333-342) | `ClaimTask` (287-302) | Java 保留 `owner=原assignee`（为空才置 userId），置 `CLAIMED`+`claimTime`；Go 不写 `owner`、不校验 userId | 偏差 |
| `transferTask` (346-361) | `TransferTask` (303-322) | Java 校验 `targetUserId` 非空否则 `"目标用户不能为空"`，`owner=原assignee`，reason 非空写 `"转办原因："+reason` 评论；Go 仅认 `newAssignee`/`assignee`，无校验、无 owner、无评论 | 偏差 |
| `delegateTask` (365-374) | `DelegateTask` (323-342) | Java 校验 `targetUserId` 非空否则 `"目标用户不能为空"`，保留状态不变、写 `owner`；Go 字段 `delegateTo` 可为空仍置 `DELEGATED` 且不写 owner | 偏差 |
| `getTaskComments` (377-387) | `ListComments` (357-367) | Java 按 `createTime/id` 升序返回 `TaskCommentDTO(id,taskId,processInstanceId,userId,userName,message,type,createTime)`；Go 返回原始 body map | 偏差 |
| `addTaskComment` (391-397) | `AddComment` (368-383) | Java `@RequestParam String message` 必填、非空白否则 `"评论内容不能为空"`，评论落库含 `userId/message/type=COMMENT`；Go 把整个 JSON body 原样 append，无字段/空白校验 | 偏差 |
| `getProcessMonitor` (400-439) | `Monitor` (384-386) | Java 返回 `ProcessMonitorDTO{processInstanceId,processName,status,currentNode,variables,statistics{totalTasks,completedTasks,pendingTasks,averageDuration,estimatedRemainingTime}}` 且实例不存在返 null；Go 忽略 `:id` 返回 `{"totalInstances":len(insts),"totalTasks":len(tasks)}` | 偏差 |
| `ApprovalWorkflowServiceImpl` 9 方法 ↔ `ApprovalWorkflowController` 9 端点 | `workflow_handler.go:389-537` 9 方法 | `createWorkflow` Java 校验 type/title/applicantId/reason 非空、生成 `workflowNo="AP"+yyyyMMddHHmmss+4位UUID`、默认 `urgencyLevel=1`、`currentNodeId=1`、`currentNodeName="提交申请"`、写 `ApprovalHistory`；Go `CreateApproval` 无校验、无 workflowNo/urgencyLevel/currentNodeName。`approve/reject` Java 允许 `PENDING`/`APPROVING` 并拒绝其他状态 `"当前审批状态不可操作：..."`，写 `finishedAt` 与操作人/评论历史；Go 仅允许 `PENDING`（485/508 行 `"状态不正确"`），历史只记 `{"action":"approve"}` 丢弃操作人/评论。`withdraw` Java 校验申请人+状态 `PENDING/APPROVING`，错误 `"无权撤回该审批申请"`/`"当前状态不可撤回"`；Go `uid==0` 时跳过校验（528 行），且不校验状态 | 偏差 |
| `ApprovalWorkflowServiceImpl` / `OrderWorkflowServiceImpl` 8 方法（订单/退款流程启动与审批） | 无 | 无 `order_approval`/`refund_approval` 流程 Key、无 `businessType=ORDER/REFUND` 状态查询 | 缺失 |
| `WorkOrderServiceImpl` 22 方法 | 无 | 无工单分页/指派/转派/SLA/逾期/统计（Java 侧 22 个方法体均为 33 字节 `return ApiResponse.error(...)` 桩） | 缺失 |
| `service/api/impl/*` 60 方法 | 无 | 仅 `ApiApplicationServiceImpl` 7 方法有真实 DB 逻辑，其余 53 个均为 `return null/false/List.of()` 桩 | 缺失 |

---

## 4. Java 有、Go 无的功能

1. **Webhook 真实投递全链路**：`WebhookPushService`（30s RestTemplate 超时、HmacSHA256+Base64 签名、`X-Webhook-Secret`、`User-Agent: Petshop-Webhook/1.0`、2xx 判定、payload 6 字段）、`WebhookRetryService`（5 次指数退避 1s→60s）、`WebhookEventListener`（5 分钟失败重试、每日 2 点清理 30 天前事件）、`WebhookConfig`（10 线程池）。
2. **Activiti 流程引擎与 BPMN 资产**：`ActivitiConfig` 8 个 Bean（`HistoryLevel.FULL`、异步执行器）与 `OrderApprovalProcess.bpmn20.xml`（订单金额 >1000 走经理审批，≤1000 自动审批）、`RefundApprovalProcess.bpmn20.xml`（>500 财务审批、100~500 经理审批、≤100 自动退款）；`AutoApprovalService`/`AutoRefundService`/`ProcessRefundService` 服务任务类（Java 资源中引用）在 Go 无对应。
3. **API 网关鉴权与审计**：`ApiGatewayConfig` + `ApiGatewayInterceptor`（`/api/gateway/**` 默认拦截、排除 public/health、order=0）、`ApiGatewayServiceImpl` 15 方法、`ApiCallLogServiceImpl` 6 方法、`ApiKeyServiceImpl` 8 方法、`ApiPermissionServiceImpl` 4 方法、`SdkVersionServiceImpl` 7 方法、`WebhookEventServiceImpl`/`WebhookSubscriptionServiceImpl` 各 6/7 方法。
4. **开发者应用审核闭环**：`ApiApplicationServiceImpl.auditApplication` 审核通过自动生成 `"默认密钥"`、状态流转约束（仅 `approved` 可改状态为 `approved/suspended`）。
5. **事件驱动业务副作用**：`OrderCompletionListener`（CRM 客户同步、来源 `"线上"`/`"到店"` 判定、会员积分）、`PaymentSuccessListener`（托管账户创建、`transferIn`+`freezeAmount`+订单 `IN_ESCROW` 更新）。
6. **OA 审计与统计**：`LogController` 6 端点（按操作人/类型/对象/日期筛选、统计、导出链接）、`ActivityController.getActivityStats`、`AnnouncementController.getAnnouncementStats`、`NotificationController.getUnreadCount/getNotificationStats`、`RoleController.getRoleStats`、`OaApproval*/OaDocument*/OaTask*/OaMeeting*/OaMaterial*/OaReminder*` 15 个 Mapper XML 共 100+ SQL 语句。
7. **工单与 SLA**：`WorkOrderServiceImpl` 22 方法（分页、派单、转派、解决/关闭/重开、评分、SLA 违规检查与统计）。
8. **订单/退款审批业务封装**：`OrderWorkflowServiceImpl` 8 方法、`ApprovalWorkflowServiceImpl` 5 方法。

---

## 5. 只实现接口/路由但没有真实业务逻辑的情况

| Go 路由组 | Go 文件:行号 | 实际返回内容 |
|---|---|---|
| OpenAPI 全部 71 条路由（`router.go:2458-2530`） | `open_api_handler.go:15-22` | 除 `/sdk/latest`（17-20 行）返回 `404 {"code":404,"message":"not found","data":null,"success":false}` 外，一律 `200 {"code":200,"message":"success","data":{},"success":true}`；包含全部 `WebhookController` 9 条、`AdminWebhookEventController` 4 条、`Developer*` 23 条、`/v1/api-keys/validate`、`/v1/admin/sdk-versions` 等 |
| `oa_handler.go` 的 `handleMerchant` 全部分支 | `oa_handler.go:81-162` | 统计 `{}`（84 行）、导出空字节 `[]byte{}`（88 行）、dashboard 全 0（92 行）、创建审批 `0`（98 行）、审批通过/拒绝/撤回 `false`（117 行）、列表 `[]any{}`（102/128 行）等 |
| `oa_handler.go` 的 `handleAdmin` 非内存分支 | `oa_handler.go:186-352` | 资料/会议/任务/文档/审批/日志/统计各分支均返回 `[]any{}`、`map[string]any{}` 或 `nil`；如 `/material/list`→`[]any{}`（213 行）、`/document/list`→`[]any{}`（300 行）、`/approval/list`→`[]any{}`（314 行）、`/log/export`→`{}`（331 行）、默认 `nil`（351 行） |
| `workflow_handler.go:257-261` `DiagramInstance` | `workflow_handler.go:258-260` | `c.Data(200,"image/png",[]byte{0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a})`（仅 PNG 文件头，无图像内容） |
| `cmd/server/main.go:117-124` 调度/事件 | `main.go:118` / `main.go:124` | `log.Println("scheduled task tick")`（`0 0 2 * * *`）、`log.Println("async event:", e.Name)`（`"order.completed"`） |

---

## 6. 空函数、TODO、默认返回、硬编码、模拟数据和未完成分支

**Java 侧**
- `service/impl/WebhookSubscriptionServiceImpl.java:24-26` `triggerEvent`、`34-36` `retryFailedWebhooks` 为 `// TODO`；`19-21` `createSubscription` 返 `null`、`29-31` `sendWebhook` 返 `false`、`39-51` 列表/删除返 `List.of()`/`false`。
- `event/WebhookEventPublisher.java:76-78` `sendWebhook(WebhookEvent)` 仅 `log.info("发送 Webhook 事件，eventId: {}")`；`event/WebhookEventListener.java:44-51` `successCount` 恒 0、`failCount` 恒增（只调 `incrementRetryCount`，未真正推送）。
- `service/api/impl/{ApiCallLogServiceImpl,ApiGatewayServiceImpl,ApiKeyServiceImpl,ApiPermissionServiceImpl,SdkVersionServiceImpl,WebhookEventServiceImpl,WebhookSubscriptionServiceImpl}.java` 共 53 个方法为 `return null/false/List.of()` 空实现；`ApiGatewayServiceImpl.checkRateLimit` 恒返 `true`（22 行）、`logApiAccess`/`updateLastUsedTime` 空方法体（25-26、65-66 行）。
- `controller/admin/oa/NotificationController.java:171-177` `getNotificationStats` 固定返回 `totalCount/readCount/unreadCount=0`；`controller/api/DeveloperApiStatsController.java:61-71` `getDailyStats` 固定全 0；`controller/admin/oa/LogController.java:200-203` `exportLogs` 仅返回 `"导出准备中，请稍后下载"` 的下载链接，无真实导出。
- `service/oa/impl/WorkOrderServiceImpl.java` 22 个方法体均为 33 字节统一错误返回，`checkSlaViolation` 7 字节空方法、`createWorkOrderLog` 12 字节桩。
- `config/ActivitiConfig.java:68-77` `IdentityService`/`FormService` Bean 被注释；BPMN 中 `com.petshop.workflow.service.AutoApprovalService`/`AutoRefundService`/`ProcessRefundService` 在源码树中无对应类。

**Go 侧**
- `open_api_handler.go:21` 全量默认 `map[string]any{}`；`:18` 硬编码 404 `not found`。
- `oa_handler.go:358` `"OA测试活动"`、`:436` `"OA测试公告"`、`:492` `"OA测试通知"`、`:542` `"OA测试角色"`、`:550` `"OA测试权限"` 全为固定模拟数据；`:196` `strings.HasSuffix(path, "/material/1")` 硬编码字面量 `"1"`；`:406/412/422` 返回 `len(ids)` 而不校验实际影响行数；`:605` `batch-delete` 固定返 0。
- `oa_handler.go:619-621` `strToTime` 未被任何逻辑调用（`var _ = strToTime` 仅消除编译错误）。
- `workflow_handler.go:103` `DeploymentID:"dep-1"` 硬编码、`:184` `"inst-"+N`、`:190` `assignee:="admin"`、`:259` 8 字节 PNG 头、`:385` `Monitor` 只统计全局 `len(insts)`/`len(tasks)` 且忽略 `:id`。
- `main.go:118` 定时任务仅打印 `"scheduled task tick"`；`:124` 事件订阅仅打印日志；`bus := event.NewBus()` 未传给任何 handler。

---

## 7. Java 特殊业务判断、默认值、边界条件是否完整迁移（逐条）

| # | Java 条件 / 默认值 / 边界（文件:行号） | Go 现状 | 结论 |
|---|---|---|---|
| 1 | `@PreAuthorize("hasRole('ADMIN')")` 覆盖 `controller/admin/oa/**` 全部 5 个类（如 ActivityController.java:28） | `router.go:1704` 仅 `JWTAuth` + `RoleByPath()`，OA 控制器内无 ADMIN 角色判定 | 未迁移 |
| 2 | `ActivityController.java:117-118` `page=0, pageSize=10`；`:122-123` startDate→`atStartOfDay()`、endDate→`atTime(23,59,59)` | `oa_handler.go` 完全不解析这些参数 | 未迁移 |
| 3 | `ActivityController.java:229-246` 统计 `enabled`/`disabled`/`typeStats`，查询上限 1000 条 | `oa_handler.go:429` 返 nil | 未迁移 |
| 4 | `AnnouncementController.java:92-95,110-113` 不存在返 `"公告不存在", false` | `oa_handler.go:473-480` 无条件 true | 未迁移 |
| 5 | `LogController.java:60-71` 筛选优先级 `operatorId > (objectType,objectId) > operationType > (startDate,endDate) > list()`；日期上界 23:59:59、merchantId=0 | `oa_handler.go:325-343` 无筛选逻辑 | 未迁移 |
| 6 | `NotificationController.java:95-100` `userId==null` 时按 0 查；`:130` `markBatchAsRead(ids,0)` | `oa_handler.go:515-525` 无用户维度与已读状态变更 | 未迁移 |
| 7 | `RoleController.java:77-79` 角色不存在返 `"角色不存在", null`；`:194-196` 权限不存在返 `"权限不存在", false`；`:132` `hasNext = page < pages-1` | `oa_handler.go:593-595` 角色不存在 panic；`:598-600` 权限不存在仍返 true | 未迁移且引入崩溃 |
| 8 | `WorkflowServiceImpl.java:52-60` 3 项非空校验；`:61-78` version=max+1、deploymentId UUID；`:157-159` 定义挂起禁止启动；`:160-162` `initiator` 默认 `"system"`、`assignee` 默认 `initiator` | `workflow_handler.go:99-109` 无校验、version 恒 1、DeploymentID 恒 `"dep-1"`；`:173-200` 无挂起校验、assignee 默认 `"admin"` | 未迁移 |
| 9 | `WorkflowServiceImpl.java:187` `dueDate=now.plusDays(3)`、`priority="NORMAL"`、`taskName=processName+"审批"+("："+title)` | `workflow_handler.go:194` 无这三个字段 | 未迁移 |
| 10 | `WorkflowServiceImpl.java:207-208` `pageNum=Math.max(page,1)`、`pageSize=Math.max(size,1)`；`:271-278` `listMyTasks` 按 `@AuthenticationPrincipal` 用户名过滤 | `workflow_handler.go:212-224` 无分页；`:275-286` 忽略 userId | 未迁移 |
| 11 | `WorkflowServiceImpl.java:306-328` 禁止重复完成、按 `approved`(默认 true) 置实例 `COMPLETED/REJECTED`+`endReason="审批拒绝"`、写 `COMPLETE` 评论 | `workflow_handler.go:343-356` 无重复校验、不更新实例、不写评论 | 未迁移 |
| 12 | `WorkflowServiceImpl.java:336` `claimTask` 保留 `owner`；`:354/370` `transferTask`/`delegateTask` 校验 `targetUserId` 非空、写 `owner`，transfer 含 `"转办原因："+reason` 评论 | `workflow_handler.go:287-342` 均无 owner、无目标用户非空校验、无原因评论；字段名不一致（`targetUserId` vs `newAssignee`/`delegateTo`） | 未迁移 |
| 13 | `WorkflowServiceImpl.java:392` 评论内容非空白校验；`:378-383` 按 createTime/id 升序 | `workflow_handler.go:368-383` 无校验、无排序、无字段映射 | 未迁移 |
| 14 | `WorkflowServiceImpl.java:400-438` 监控统计 5 指标 + `currentNode`+`estimatedRemainingTime = pending>0 ? 60 : 0` | `workflow_handler.go:384-386` 只返 2 个全局计数 | 未迁移 |
| 15 | `ApprovalWorkflowServiceImpl.java:35-43` 必填校验、`:46-47` workflowNo `"AP"+yyyyMMddHHmmss+4位UUID`、`:65` `urgencyLevel` 默认 1、`:179-181` `PENDING/APPROVING` 允许、`:157-158` 仅该状态可撤回 | `workflow_handler.go:389-537` 无必填校验、无 workflowNo/urgencyLevel；`:485/508` 仅 `PENDING`；`:528` `uid==0` 跳过申请人校验、无状态校验 | 未迁移 |
| 16 | `WebhookPushService.java:103` 超时默认 30s、`:117` 2xx 判定、`:147-149` 签名头、`WebhookRetryService.java:26-27` 5 次/1s×2 退避 | 全部无 | 未迁移 |
| 17 | `ApiApplicationServiceImpl.java:32-38` 同名同 owner 重复抛 `"应用名称已存在"`、`:45` ownerType 默认 `"user"`、`:46` status=`"pending"`、`:80-83` 审核通过生成默认密钥、`:127-133` 仅 approved 可改 approved/suspended | `open_api_handler.go:21` 空 map | 未迁移 |

---

## 8. 原有业务功能是否被合并、拆分或改变

- **全部 OA 端点合流到单一 `oaHandler.Handle`**（`router.go:1705-1844` 共 140 条路由），内部靠 `strings.Contains`/`strings.HasSuffix` 路径字符串匹配分发。这导致多处路径前缀抢占：如 `/activity/list`、`/activity/stats` 被 `GET /activity/`（oa_handler.go:363）吞掉；`/announcement/list`、`/announcement/stats` 被 `GET /announcement/`（441 行）吞掉；`/notification/unread-count` 被 `GET /notification/`（497 行）吞掉；`/role/list`、`/role/stats` 被 `GET /role/`（555 行）吞掉；`/document/stats/overview`、`/document/stats/trend` 被 `strings.HasSuffix(path,"/stats")`（287 行）先命中返 `{}`，使 291/295 行分支不可达。
- **全部 OpenAPI/Webhook/开发者端点合流到单一 `openAPIHandler.Handle`**（`router.go:2458-2530` 共 71 条路由），原有 `WebhookController`、`AdminWebhookEventController`、`Developer*Controller` 与 `ApiApplicationController`/`ApiKeyController`/`SdkVersionController` 的边界被抹平，只剩一个 22 行空壳。
- **工作流与审批被拆分到两个不同 Java 体系但合并进一个 `WorkflowHandler`**：Java 的 `/api/workflow/**`（`WorkflowController` + `WorkflowServiceImpl` 的 23 方法）与 `/api/v1/approvals/**`（`ApprovalWorkflowController` + `ApprovalWorkflowServiceImpl`）在 Go 中均由 `workflow_handler.go` 承接，共享 `nextApproval` 等内存状态但与 `OAHandler` 的 `/admin/oa/approval/**` 互不联通，形成三套彼此割裂的审批状态。
- **事务/异步/持久化语义被降级**：Java `@Transactional`、`@Async("webhookExecutor")`、`@TransactionalEventListener(AFTER_COMMIT)`、`@Scheduled` 全部替换为进程内同步 map 操作或单条 `log.Println`；错误语义从 HTTP 404/500 + 业务文案变为统一 200 + `success:true`。
- **路径参数语义改变**：Go `c.FullPath()` 返回带 `:id` 的路由模板而非真实值，导致 `oa_handler.go:196` 的 `"material/:id"` 是模板匹配，而 `"material/1"` 永远不匹配；`workflow_handler.go` 多处 `strconv.ParseInt(c.Param("id"))` 对非数字 ID 静默得到 0（Java 支持数字 ID 或 processKey 字符串，WorkflowServiceImpl.java:447-459）。

---

## 9. Go 中是否存在功能重复或调用链断裂

1. **三套审批实现互不联通**：`OAHandler` 的 `/admin/oa/approval/*`（oa_handler.go:312-323 全返空）、`WorkflowHandler` 的 `/workflow/instances|tasks`（workflow_handler.go:173-386）、`WorkflowHandler` 的 `/v1/approvals/*`（workflow_handler.go:389-537）各自维护独立状态；Java 中 `OaApprovalController` 与 `ApprovalWorkflowController` 分别走不同 Service，但 Go 连 `/admin/oa/approval/action/approve` 都不写入任何审批状态。
2. **事件总线完全断裂**：`event.NewBus()` 在 `main.go:123` 创建后仅注册一个打印订阅（124 行），`bus` 未作为参数传给 `api.SetupRouter`（103 行）或任何 handler；`Publish` 在整个 `petshop-go` 中没有业务调用点，与 Java `WebhookEventPublisher`→`WebhookPushService`→`WebhookEventService` 链路完全脱节。
3. **调度器空转**：`main.go:117-121` 只注册 `"0 0 2 * * *"` 打印任务；Java `WebhookEventListener` 的 5 分钟重试与 2 点清理均未被调度。
4. **OA 内存状态与列表/详情断裂**：`handleActivity`/`handleAnnouncement`/`handleNotification`/`handleRole` 的 POST 写入内存，但对应 `/list` 一律返回空数组或 nil（`oa_handler.go:213/300/314/524/577` 等），创建出的实体无法被列表查询；`markAsRead`/`enable`/`publish` 等状态变更也不修改内存对象。
5. **OpenAPI 路由重复且语义混乱**：`/v1/api-keys/*` 与 `/v1/developer/api-keys/*`、`/v1/api-applications/*` 与 `/v1/developer/applications/*`、`/v1/sdk/versions/*` 与 `/v1/developer/sdk/*` 均指向同一 `openAPIHandler.Handle`，且 `/v1/developer/sdk/latest` 特判 404；Java 侧这些是不同控制器与服务。
6. **Java 侧也有重复实现（非 Go 引入）**：`service/api/impl/*` 与 `service/impl/Webhook*ServiceImpl` 对同一接口给出两套实现，其中 `service/api/impl` 全为 null 桩，`WebhookController` 注入的是 `service/WebhookSubscriptionService`（`service/impl/WebhookSubscriptionServiceImpl` 实现，同样为桩）。

---

## 10. 待验证映射（标记「待验证」并说明原因）

| 项 | 标记 | 原因 |
|---|---|---|
| Java `controller/api/AdminOa*` | 待验证 | 在 `src/main/java` 全树按 `AdminOa*` 检索无匹配文件；相关平台端 OA 控制器实际位于 `controller/admin/Oa{Approval,Document,Material,Meeting,Task}Controller.java`，已在模块 14 审计范围中，此处按零端点计入 |
| `resources/processes/*.bpmn20.xml` 中 `AutoApprovalService`/`AutoRefundService`/`ProcessRefundService` | 待验证 | BPMN `activiti:class` 引用这三个类，但 Java 源码树中检索不到对应实现文件；无法确认 Java 运行时是否真正执行自动审批/自动退款 |
| `ActivitiConfig` 与实际工作流运行 | 待验证 | `WorkflowServiceImpl` 使用 MyBatis 表 `wf_process_definition/wf_process_instance/wf_task/wf_task_comment` 而非 `RuntimeService`/`TaskService`；`ActivitiConfig` 注入的流程引擎是否与 `WorkflowServiceImpl` 存在真实调用关系需运行时确认 |
| `service/api/impl/*` 60 方法与 `service/impl/Webhook*ServiceImpl` 的 Bean 冲突 | 待验证 | `WebhookEventService`/`WebhookSubscriptionService` 存在 `service/api/impl` 与 `service/impl` 两套 `@Service` 实现，`WebhookController` 按 `com.petshop.service.Webhook*Service` 注入，`AdminWebhookEventController`/`DeveloperWebhookSubscriptionController` 按 `com.petshop.service.api.Webhook*Service` 注入；实际 Spring 容器中是否有歧义/覆盖需编译运行验证 |
| `mapper/*Oa*.xml` 15 个 Mapper 与 Go 内存模型字段映射 | 待验证 | 无法从 Go 侧找到任何对应 SQL/表结构；map 字段仅 `ID/Name/Title/Type/Content/UserID/IsRead/PermissionIDs` 等极简集合，需确认是否依赖其他模块迁移表 |
| `oa_handler.go:358` 等硬编码 `"OA测试*"` 及 `nextID` 是否是测试夹具 | 待验证 | 从代码看为测试夹具遗留（配合 `internal/api/*_test.go` 的断言风格），但无文档声明其上线前替换计划 |

---

## 模块结论

- **Java 方法总数（清单口径）= 244**：81 个 Controller 端点 + 118 个 Service 方法 + 45 个事件/监听器/配置/Webhook 实际服务实现方法；另有 15 个 `mapper/*Oa*.xml`、2 个 BPMN 流程定义与补充对照 `WorkflowController`（23 端点）+ `ApprovalWorkflowController`（9 端点）。
- **Go 真实实现方法数 = 46 / 244（18.9%）**：`workflow_handler.go` 21 个流程定义/实例/任务内存方法 + 9 个审批内存方法 + `oa_handler.go` 13 个内存状态操作 + `event/bus.go` 3 个基础方法。其中与清单 Java 方法直接对应的为 **34 / 244（13.9%）**（9 个审批方法对应补充对照的 `ApprovalWorkflowController`，3 个 `event.Bus` 方法为 Go 侧基础设施）。Go 侧 71 条 OpenAPI 路由、140 条 OA 路由中除上述 34 处外，其余全部为固定返回桩。
- **迁移状态：严重未完成（P0）**。Java 中真实的 Webhook 签名投递与重试、Activiti/BPMN 金额分支、API 网关鉴权与统计、事件驱动 CRM/托管账户副作用、OA 15 个 Mapper 的持久化查询、工单 SLA 全部缺失；Go 仅有进程内内存模拟，且存在路由抢占、nil 指针 panic、参数彻底忽略、事件总线空转等结构性缺陷。

**P0 缺陷清单**
1. `open_api_handler.go:15-22` 71 条开放平台/Webhook/开发者路由全部返回空 map，无任何鉴权、密钥、订阅、事件持久化与 HTTP 回调（Java `WebhookPushService.java:95-165` HmacSHA256 签名投递与 `WebhookRetryService.java:34-49` 指数退避全缺）。
2. `oa_handler.go` 路由分发靠 `strings.Contains`/`HasSuffix` 导致大面积路径抢占与不可达分支（363/441/497/555/287/415/573/577 行），`/notification/unread-count`、`/activity/list`、`/announcement/list`、`/role/list` 等契约完全失效。
3. `oa_handler.go:390-392`、`oa_handler.go:593-595` 在 map 中不存在 key 时解引用 nil 指针，触发 panic（HTTP 500 且无错误封装）。
4. `workflow_handler.go:173-200` `StartInstance` 未校验流程定义挂起状态（Java `WorkflowServiceImpl.java:157-159`），且 `CompleteTask`（343-356 行）不更新流程实例状态、不写评论、不防重复完成，流程状态机被破坏。
5. `cmd/server/main.go:123-124` + `event/bus.go` 事件总线无发布方、无业务订阅方；`main.go:117-121` 调度任务仅打印日志，Webhook 定时重试/清理完全未迁移。
6. OpenAPI 与 OA 路由全部套用 `middleware.JWTAuth`（`router.go:2455,1704`），而 Java Webhook 回调/开放平台公共端点（`/api/v1/webhooks/trigger`、`/api/gateway/public/**`）具有不同鉴权边界；且 `controller/admin/oa/**` 的 `@PreAuthorize("hasRole('ADMIN')")` 未迁移。

**P1 缺陷清单**
1. `workflow_handler.go:99-109` `CreateDefinition` 无必填校验、version 恒 1、`DeploymentID` 恒 `"dep-1"`；`:257-261` `DiagramInstance` 返回 8 字节非法 PNG 头。
2. `workflow_handler.go:275-286` `MyTasks` 忽略用户身份与分页；`:212-224` `ListInstances` 无分页；`:384-386` `Monitor` 忽略 `:id` 且统计字段与 Java `ProcessMonitorDTO` 不一致。
3. `workflow_handler.go:287-342` 认领/转办/委托字段与 Java 不一致（`targetUserId` vs `newAssignee`/`delegateTo`）、无空值校验、不写 `owner` 与转办原因评论；`:389-537` 审批创建无必填校验、无 workflowNo/urgencyLevel，撤回在 `uid==0` 时跳过权限校验。
4. `oa_handler.go` 所有写操作仅存内存且列表/详情/状态变更互不相通；`:358/436/492/542/550` 硬编码 `"OA测试*"` 模拟数据；`:196` 硬编码 `"/material/1"`。
5. `oa_handler.go:287-298` `/document/stats/overview` 与 `/document/stats/trend` 被 `/stats` 后缀分支抢先命中返 `{}`；`LogController.exportLogs` 的 `downloadUrl`/导出文案、`NotificationController.getNotificationStats` 三键 0 值均未迁移。
6. `service/api/impl/*` 53 个方法与 `service/impl/WebhookSubscriptionServiceImpl` 7 个方法在 Java 侧本身即为 null/空桩，`WorkOrderServiceImpl` 22 方法亦为桩；Go 侧缺失对应的真实业务实现，需先补齐 Java 基线再判定迁移。
