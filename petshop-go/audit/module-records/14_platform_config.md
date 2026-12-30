# 模块 14：平台后台 / 配置中心 / 数据导出 / 监控 / 国际化 / 区域 / 货币——逐方法源码对照审计

审计对象：Java `/home/user/codebuddy/petshop/src/main/java/com/petshop/` 与 Go 重写 `/home/user/codebuddy/petshop/petshop-go/`。清单辅助：`/tmp/petshop_inventory.json`；真实端点/方法清单来自逐文件解析 Java 注解与方法签名（`@RequestMapping` 类级基路径 + 方法级映射、平衡括号参数解析），并打开关键源文件核对真实逻辑、输入、输出、副作用。

**核心结论先行**：本模块是 Go 侧唯一同时具备「真实内存状态」与「真实数据库持久化」的审计范围：`platform_service.go`（211 行）实现了配置中心 9 个内存方法 + 预警规则 2 个内存方法（`DataOverview`/`DataExportResponse` 为固定返回）；`monitor_service.go`（146 行）+ `monitor_repository.go`（73 行）实现了 8 个 GORM 告警方法（比 Java 直接对照 `MonitoringServiceImpl` 的全桩更进一步，但状态枚举、字段集、处理人信息与统计口径均不等价）。除此之外，Go 侧 `platform_handler.go` 93 个方法中仅 11 个接入真实内存服务、`monitor_handler.go` 11 个方法中 8 个接入 GORM，`open_api_handler.go` 84 条、`currency_handler.go` 16 条货币/i18n 路由、数据导出 10 条、数据统计 5 条、预警 5 条以及运营/平台设置 58 条全部为固定返回桩；Java 侧 `controller/admin/**` 27 个 OA/CRM 控制器、`controller/api/admin/**` 9 个控制器、`AdminApiController` 83 个端点、15 个 `mapper/platform/*.xml` 与 4 个 config 类在 Go 完全无对应。**Go 真实实现方法数 = 19 / 811（Java 方法口径：461 端点 + 350 服务方法；关联 `service/impl/` 根包 155 类 1496 方法另计）**。

---

## 1. Java 所有对外接口和内部业务方法

### 1.1 对外端点：指定清单 38 个 Controller（450 个端点，按类列完整清单）

| POST | `/api/v1/monitoring/alerts` | `createAlert` | @Parameter(description = "告警创建请求") @Valid @RequestBody AlertCreateRequest request | `ResponseEntity<ApiResponse<Long>>` | 28 |
| POST | `/api/v1/monitoring/health` | `checkServiceHealth` | @Parameter(description = "健康检查请求") @Valid @RequestBody HealthCheckRequest request | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 36 |
| POST | `/api/v1/monitoring/anomaly` | `detectAnomaly` | @Parameter(description = "指标类型") @RequestParam String metricType, @Parameter(description = "阈值") @RequestParam Double threshold | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 44 |
| GET | `/api/v1/monitoring/alerts/status/{status}` | `getAlertsByStatus` | @Parameter(description = "告警状态") @PathVariable String status | `ResponseEntity<ApiResponse<List<MonitoringAlert>>>` | 53 |
| GET | `/api/v1/monitoring/alerts/{alertId}` | `getAlertById` | @Parameter(description = "告警ID") @PathVariable Long alertId | `ResponseEntity<ApiResponse<MonitoringAlert>>` | 61 |
| POST | `/api/v1/monitoring/alerts/{alertId}/notify` | `sendAlertNotification` | @Parameter(description = "告警ID") @PathVariable Long alertId | `ResponseEntity<ApiResponse<Boolean>>` | 69 |
| POST | `/api/v1/monitoring/alerts/{alertId}/handle` | `handleAlert` | @Parameter(description = "告警ID") @PathVariable Long alertId, @Parameter(description = "处理人ID") @RequestParam Long handlerId, @Parameter(description = "处理人姓名") @RequestParam(require | `ResponseEntity<ApiResponse<Boolean>>` | 77 |
| POST | `/api/v1/monitoring/alerts/{alertId}/ignore` | `ignoreAlert` | @Parameter(description = "告警ID") @PathVariable Long alertId, @Parameter(description = "处理人ID") @RequestParam Long handlerId, @Parameter(description = "处理人姓名") @RequestParam(require | `ResponseEntity<ApiResponse<Boolean>>` | 89 |
| GET | `/api/v1/monitoring/alerts/statistics` | `getAlertStatistics` |  | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 100 |
| GET | `/api/v1/monitoring/alerts/service/{serviceName}` | `getAlertsByServiceName` | @Parameter(description = "服务名称") @PathVariable String serviceName | `ResponseEntity<ApiResponse<List<MonitoringAlert>>>` | 107 |
| GET | `/api/v1/monitoring/alerts/level/{alertLevel}` | `getAlertsByAlertLevel` | @Parameter(description = "告警级别") @PathVariable String alertLevel | `ResponseEntity<ApiResponse<List<MonitoringAlert>>>` | 115 |
### controller/admin/OaApprovalController.java (11)
| POST | `/api/admin/oa/approval/process` | `createProcess` | @Valid @RequestBody @Parameter(description = "审批流程创建请求") ApprovalProcessRequest request | `ResponseEntity<ApiResponse<Integer>>` | 48 |
| PUT | `/api/admin/oa/approval/process/{id}` | `updateProcess` | @PathVariable @Parameter(description = "流程定义 ID") Integer id, @Valid @RequestBody @Parameter(description = "审批流程更新请求") ApprovalProcessRequest request | `ResponseEntity<ApiResponse<Boolean>>` | 57 |
| DELETE | `/api/admin/oa/approval/process/{id}` | `deleteProcess` | @PathVariable @Parameter(description = "流程定义 ID") Integer id | `ResponseEntity<ApiResponse<Boolean>>` | 67 |
| GET | `/api/admin/oa/approval/process/list` | `getProcessList` | @RequestParam(required = false) @Parameter(description = "审批类型") String type, @RequestParam(required = false) @Parameter(description = "是否只查询启用的流程") Boolean active | `ResponseEntity<ApiResponse<List<ApprovalProcessDTO>>>` | 76 |
| POST | `/api/admin/oa/approval/instance` | `createInstance` | @Valid @RequestBody @Parameter(description = "审批创建请求") CreateApprovalRequest request | `ResponseEntity<ApiResponse<Integer>>` | 95 |
| GET | `/api/admin/oa/approval/instance/list` | `getInstanceList` | @RequestParam(required = false) @Parameter(description = "实例状态") String status, @RequestParam(required = false) @Parameter(description = "审批类型") String type | `ResponseEntity<ApiResponse<List<ApprovalInstanceDTO>>>` | 104 |
| POST | `/api/admin/oa/approval/action/approve` | `approve` | @Valid @RequestBody @Parameter(description = "审批操作请求") ApprovalActionDTO actionDTO | `ResponseEntity<ApiResponse<Boolean>>` | 117 |
| POST | `/api/admin/oa/approval/action/reject` | `reject` | @Valid @RequestBody @Parameter(description = "审批操作请求") ApprovalActionDTO actionDTO | `ResponseEntity<ApiResponse<Boolean>>` | 126 |
| GET | `/api/admin/oa/approval/todo` | `getTodoList` |  | `ResponseEntity<ApiResponse<List<ApprovalInstanceDTO>>>` | 137 |
| GET | `/api/admin/oa/approval/done` | `getDoneList` |  | `ResponseEntity<ApiResponse<List<ApprovalInstanceDTO>>>` | 145 |
| GET | `/api/admin/oa/approval/stats` | `getApprovalStats` |  | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 155 |
### controller/admin/OaDocumentController.java (12)
| POST | `/api/admin/oa/document` | `createDocument` | @Valid @RequestBody @Parameter(description = "公文创建请求") OaDocumentRequest request | `ResponseEntity<ApiResponse<Long>>` | 42 |
| PUT | `/api/admin/oa/document/{id}` | `updateDocument` | @PathVariable @Parameter(description = "公文 ID") Integer id, @Valid @RequestBody @Parameter(description = "公文更新请求") OaDocumentRequest request | `ResponseEntity<ApiResponse<Boolean>>` | 51 |
| DELETE | `/api/admin/oa/document/{id}` | `deleteDocument` | @PathVariable @Parameter(description = "公文 ID") Integer id | `ResponseEntity<ApiResponse<Boolean>>` | 61 |
| POST | `/api/admin/oa/document/{id}/publish` | `publishDocument` | @PathVariable @Parameter(description = "公文 ID") Integer id | `ResponseEntity<ApiResponse<Boolean>>` | 70 |
| GET | `/api/admin/oa/document/{id}` | `getDocumentDetail` | @PathVariable @Parameter(description = "公文 ID") Integer id | `ResponseEntity<ApiResponse<OaDocumentDTO>>` | 79 |
| GET | `/api/admin/oa/document/list` | `getDocumentList` | @RequestParam(required = false) @Parameter(description = "公文状态") String status, @RequestParam(required = false) @Parameter(description = "公文类型") String type, @RequestParam(required | `ResponseEntity<ApiResponse<List<OaDocumentDTO>>>` | 88 |
| POST | `/api/admin/oa/document/{id}/read` | `readDocument` | @PathVariable @Parameter(description = "公文 ID") Integer id | `ResponseEntity<ApiResponse<Boolean>>` | 103 |
| POST | `/api/admin/oa/document/{id}/confirm` | `confirmDocument` | @PathVariable @Parameter(description = "公文 ID") Integer id | `ResponseEntity<ApiResponse<Boolean>>` | 112 |
| GET | `/api/admin/oa/document/{id}/reads` | `getDocumentReads` | @PathVariable @Parameter(description = "公文 ID") Integer id, @RequestParam(required = false) @Parameter(description = "是否已确认") Boolean confirmed | `ResponseEntity<ApiResponse<List<DocumentReadDTO>>>` | 121 |
| GET | `/api/admin/oa/document/{id}/stats` | `getDocumentStats` | @PathVariable @Parameter(description = "公文 ID") Integer id | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 131 |
| GET | `/api/admin/oa/document/stats/overview` | `getOverviewStats` |  | `ResponseEntity<ApiResponse<DocumentStatsDTO>>` | 145 |
| GET | `/api/admin/oa/document/stats/trend` | `getTrendStats` | @RequestParam @Parameter(description = "开始日期", required = true) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @RequestParam @Parameter(description = "结束日期", required | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 153 |
### controller/admin/OaMaterialController.java (7)
| POST | `/api/admin/oa/material/category` | `createMaterialCategory` | @Valid @RequestBody @Parameter(description = "分类创建请求") MaterialCategoryDTO dto | `ResponseEntity<ApiResponse<Integer>>` | 43 |
| GET | `/api/admin/oa/material/category/tree` | `getMaterialCategoryTree` |  | `ResponseEntity<ApiResponse<List<MaterialCategoryDTO>>>` | 54 |
| POST | `/api/admin/oa/material/upload` | `uploadMaterial` | @RequestParam("file") @Parameter(description = "文件") MultipartFile file, @RequestParam(required = false) @Parameter(description = "资料标题") String title, @RequestParam(required = fal | `ResponseEntity<ApiResponse<Long>>` | 76 |
| GET | `/api/admin/oa/material/list` | `getMaterialList` | @RequestParam(required = false) @Parameter(description = "搜索关键字") String keyword, @RequestParam(required = false) @Parameter(description = "资料分类") Integer category, @RequestParam(r | `ResponseEntity<ApiResponse<List<OaMaterialDTO>>>` | 99 |
| GET | `/api/admin/oa/material/{id}` | `getMaterialDetail` | @PathVariable @Parameter(description = "资料 ID") Long id | `ResponseEntity<ApiResponse<OaMaterialDTO>>` | 116 |
| GET | `/api/admin/oa/material/{id}/download` | `downloadMaterial` | @PathVariable @Parameter(description = "资料 ID") Long id | `ResponseEntity<ApiResponse<Map<String, String>>>` | 127 |
| GET | `/api/admin/oa/material/stats` | `getMaterialStats` |  | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 141 |
### controller/admin/OaMeetingController.java (6)
| POST | `/api/admin/oa/meeting/room` | `createMeetingRoom` | @Valid @RequestBody @Parameter(description = "会议室创建请求") MeetingRoomRequest request | `ResponseEntity<ApiResponse<Integer>>` | 46 |
| GET | `/api/admin/oa/meeting/room/list` | `getMeetingRoomList` | @RequestParam(required = false) @Parameter(description = "是否只查询可用会议室") Boolean available | `ResponseEntity<ApiResponse<List<MeetingRoomDTO>>>` | 55 |
| POST | `/api/admin/oa/meeting` | `createMeeting` | @Valid @RequestBody @Parameter(description = "会议创建请求") OaMeetingRequest request | `ResponseEntity<ApiResponse<Integer>>` | 71 |
| GET | `/api/admin/oa/meeting/list` | `getMeetingList` | @RequestParam(required = false) @Parameter(description = "会议状态") String status, @RequestParam(required = false) @Parameter(description = "开始日期") @DateTimeFormat(pattern = "yyyy-MM- | `ResponseEntity<ApiResponse<List<OaMeetingDTO>>>` | 80 |
| POST | `/api/admin/oa/meeting/{id}/checkin` | `checkIn` | @PathVariable @Parameter(description = "会议 ID") Long id, @Valid @RequestBody @Parameter(description = "签到信息") MeetingCheckinDTO checkinDTO | `ResponseEntity<ApiResponse<Boolean>>` | 99 |
| GET | `/api/admin/oa/meeting/stats` | `getMeetingStats` | @RequestParam @Parameter(description = "开始日期", required = true) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @RequestParam @Parameter(description = "结束日期", required | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 111 |
### controller/admin/OaTaskController.java (7)
| POST | `/api/admin/oa/task` | `createTask` | @Valid @RequestBody @Parameter(description = "任务创建请求") OaTaskRequest request | `ResponseEntity<ApiResponse<Integer>>` | 36 |
| PUT | `/api/admin/oa/task/{id}` | `updateTask` | @PathVariable @Parameter(description = "任务 ID") Integer id, @Valid @RequestBody @Parameter(description = "任务更新请求") OaTaskRequest request | `ResponseEntity<ApiResponse<Boolean>>` | 45 |
| GET | `/api/admin/oa/task/list` | `getTaskList` | @RequestParam(required = false) @Parameter(description = "任务状态") String status, @RequestParam(required = false) @Parameter(description = "优先级") String priority | `ResponseEntity<ApiResponse<List<OaTaskDTO>>>` | 55 |
| POST | `/api/admin/oa/task/{id}/progress` | `updateProgress` | @PathVariable @Parameter(description = "任务 ID") Integer id, @Valid @RequestBody @Parameter(description = "进度更新请求") TaskProgressDTO progressDTO | `ResponseEntity<ApiResponse<Boolean>>` | 67 |
| GET | `/api/admin/oa/task/my-tasks` | `getMyTasks` | @RequestParam(required = false) @Parameter(description = "任务状态") String status | `ResponseEntity<ApiResponse<List<OaTaskDTO>>>` | 80 |
| GET | `/api/admin/oa/task/stats` | `getTaskStats` |  | `ResponseEntity<ApiResponse<TaskStatsDTO>>` | 91 |
| GET | `/api/admin/oa/task/{id}` | `getTaskDetail` | @PathVariable @Parameter(description = "任务 ID") Integer id | `ResponseEntity<ApiResponse<OaTaskDTO>>` | 106 |
### controller/admin/crm/CrmCustomerServiceAgentController.java (12)
| GET | `/api/admin/crm/service/agents` | `getAgents` | @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int page, @Parameter(description = "每页数量", example = "10") @RequestParam(defaultValue = "10") int si | `ApiResponse<PageResponse<CrmCustomerServiceAgent>>` | 40 |
| GET | `/api/admin/crm/service/agents/active` | `getAllActiveAgents` |  | `ApiResponse<List<CrmCustomerServiceAgent>>` | 66 |
| GET | `/api/admin/crm/service/agents/{agentId}` | `getAgentDetail` | @Parameter(description = "客服人员 ID", required = true) @PathVariable Integer agentId | `ApiResponse<CrmCustomerServiceAgent>` | 77 |
| POST | `/api/admin/crm/service/agents` | `createAgent` | @RequestBody CrmCustomerServiceAgent agent | `ApiResponse<CrmCustomerServiceAgent>` | 94 |
| PUT | `/api/admin/crm/service/agents/{agentId}` | `updateAgent` | @Parameter(description = "客服人员 ID", required = true) @PathVariable Integer agentId, @RequestBody CrmCustomerServiceAgent agent | `ApiResponse<CrmCustomerServiceAgent>` | 111 |
| DELETE | `/api/admin/crm/service/agents/{agentId}` | `deleteAgent` | @Parameter(description = "客服人员 ID", required = true) @PathVariable Integer agentId | `ApiResponse<Boolean>` | 130 |
| DELETE | `/api/admin/crm/service/agents/batch` | `batchDeleteAgents` | @Parameter(description = "客服人员 ID 列表", required = true) @RequestBody List<Integer> ids | `ApiResponse<Boolean>` | 147 |
| PUT | `/api/admin/crm/service/agents/{agentId}/status` | `updateAgentStatus` | @Parameter(description = "客服人员 ID", required = true) @PathVariable Integer agentId, @Parameter(description = "状态", required = true) @RequestParam String status | `ApiResponse<CrmCustomerServiceAgent>` | 164 |
| GET | `/api/admin/crm/service/agents/statistics` | `getAgentStatistics` |  | `ApiResponse<Map<String, Object>>` | 182 |
| GET | `/api/admin/crm/service/agents/available` | `getAvailableAgents` |  | `ApiResponse<List<CrmCustomerServiceAgent>>` | 193 |
| POST | `/api/admin/crm/service/agents/{agentId}/assign-ticket` | `assignTicketToAgent` | @Parameter(description = "客服人员 ID", required = true) @PathVariable Integer agentId, @Parameter(description = "工单 ID", required = true) @RequestParam Integer ticketId | `ApiResponse<CrmCustomerServiceAgent>` | 204 |
| GET | `/api/admin/crm/service/agents/{agentId}/stats` | `getAgentStats` | @Parameter(description = "客服人员 ID", required = true) @PathVariable Integer agentId | `ApiResponse<Map<String, Object>>` | 222 |
### controller/admin/crm/CrmCustomerServiceSatisfactionController.java (10)
| GET | `/api/admin/crm/service/satisfaction/list` | `getSatisfactionList` | @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int page, @Parameter(description = "每页数量", example = "10") @RequestParam(defaultValue = "10") int si | `ApiResponse<PageResponse<CrmCustomerServiceSatisfaction>>` | 42 |
| GET | `/api/admin/crm/service/satisfaction/{satisfactionId}` | `getSatisfactionDetail` | @Parameter(description = "满意度 ID", required = true) @PathVariable Integer satisfactionId | `ApiResponse<CrmCustomerServiceSatisfaction>` | 70 |
| GET | `/api/admin/crm/service/satisfaction/overview` | `getSatisfactionOverview` |  | `ApiResponse<Map<String, Object>>` | 87 |
| GET | `/api/admin/crm/service/satisfaction/agents/{agentId}/performance` | `getAgentPerformance` | @Parameter(description = "客服人员 ID", required = true) @PathVariable Integer agentId | `ApiResponse<Map<String, Object>>` | 98 |
| GET | `/api/admin/crm/service/satisfaction/trends` | `getSatisfactionTrends` | @Parameter(description = "开始日期", required = true) @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @Parameter(description = "结束日期", required = true) @Requ | `ApiResponse<List<Map<String, Object>>>` | 111 |
| GET | `/api/admin/crm/service/satisfaction/agents/{agentId}/statistics` | `getAgentStatistics` | @Parameter(description = "客服人员 ID", required = true) @PathVariable Integer agentId | `ApiResponse<Map<String, Object>>` | 127 |
| POST | `/api/admin/crm/service/satisfaction/{satisfactionId}/reply` | `replySatisfaction` | @Parameter(description = "满意度 ID", required = true) @PathVariable Integer satisfactionId, @Parameter(description = "回复内容", required = true) @RequestParam String replyContent | `ApiResponse<CrmCustomerServiceSatisfaction>` | 140 |
| POST | `/api/admin/crm/service/satisfaction` | `createSatisfaction` | @RequestBody CrmCustomerServiceSatisfaction satisfaction | `ApiResponse<CrmCustomerServiceSatisfaction>` | 158 |
| DELETE | `/api/admin/crm/service/satisfaction/{satisfactionId}` | `deleteSatisfaction` | @Parameter(description = "满意度 ID", required = true) @PathVariable Integer satisfactionId | `ApiResponse<Boolean>` | 175 |
| DELETE | `/api/admin/crm/service/satisfaction/batch` | `batchDeleteSatisfactions` | @Parameter(description = "满意度 ID 列表", required = true) @RequestBody List<Integer> ids | `ApiResponse<Boolean>` | 192 |
### controller/admin/crm/CrmCustomerServiceScriptController.java (11)
| GET | `/api/admin/crm/service/scripts` | `getScripts` | @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int page, @Parameter(description = "每页数量", example = "10") @RequestParam(defaultValue = "10") int si | `ApiResponse<PageResponse<CrmCustomerServiceScript>>` | 40 |
| GET | `/api/admin/crm/service/scripts/active` | `getAllActiveScripts` |  | `ApiResponse<List<CrmCustomerServiceScript>>` | 66 |
| GET | `/api/admin/crm/service/scripts/{scriptId}` | `getScriptDetail` | @Parameter(description = "话术 ID", required = true) @PathVariable Integer scriptId | `ApiResponse<CrmCustomerServiceScript>` | 77 |
| POST | `/api/admin/crm/service/scripts` | `createScript` | @RequestBody CrmCustomerServiceScript script | `ApiResponse<CrmCustomerServiceScript>` | 94 |
| PUT | `/api/admin/crm/service/scripts/{scriptId}` | `updateScript` | @Parameter(description = "话术 ID", required = true) @PathVariable Integer scriptId, @RequestBody CrmCustomerServiceScript script | `ApiResponse<CrmCustomerServiceScript>` | 111 |
| DELETE | `/api/admin/crm/service/scripts/{scriptId}` | `deleteScript` | @Parameter(description = "话术 ID", required = true) @PathVariable Integer scriptId | `ApiResponse<Boolean>` | 130 |
| DELETE | `/api/admin/crm/service/scripts/batch` | `batchDeleteScripts` | @Parameter(description = "话术 ID 列表", required = true) @RequestBody List<Integer> ids | `ApiResponse<Boolean>` | 147 |
| PUT | `/api/admin/crm/service/scripts/{scriptId}/status` | `updateScriptStatus` | @Parameter(description = "话术 ID", required = true) @PathVariable Integer scriptId, @Parameter(description = "是否启用", required = true) @RequestParam Boolean isActive | `ApiResponse<CrmCustomerServiceScript>` | 164 |
| GET | `/api/admin/crm/service/scripts/statistics` | `getScriptStatistics` |  | `ApiResponse<Map<String, Object>>` | 182 |
| GET | `/api/admin/crm/service/scripts/search` | `searchScripts` | @Parameter(description = "搜索关键字", required = true) @RequestParam String keyword | `ApiResponse<List<CrmCustomerServiceScript>>` | 193 |
| POST | `/api/admin/crm/service/scripts/{scriptId}/increment-usage` | `incrementUsageCount` | @Parameter(description = "话术 ID", required = true) @PathVariable Integer scriptId | `ApiResponse<Boolean>` | 206 |
### controller/admin/crm/CrmCustomerServiceTicketController.java (12)
| GET | `/api/admin/crm/service/tickets` | `getTickets` | @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int page, @Parameter(description = "每页数量", example = "10") @RequestParam(defaultValue = "10") int si | `ApiResponse<PageResponse<CrmCustomerServiceTicket>>` | 41 |
| GET | `/api/admin/crm/service/tickets/{ticketId}` | `getTicketDetail` | @Parameter(description = "工单 ID", required = true) @PathVariable Integer ticketId | `ApiResponse<CrmCustomerServiceTicket>` | 67 |
| POST | `/api/admin/crm/service/tickets/assign` | `assignTicket` | @Parameter(description = "工单 ID", required = true) @RequestParam Integer ticketId, @Parameter(description = "客服人员 ID", required = true) @RequestParam Integer agentId | `ApiResponse<CrmCustomerServiceTicket>` | 84 |
| PUT | `/api/admin/crm/service/tickets/{ticketId}/resolve` | `resolveTicket` | @Parameter(description = "工单 ID", required = true) @PathVariable Integer ticketId, @Parameter(description = "处理内容", required = true) @RequestParam String responseContent | `ApiResponse<CrmCustomerServiceTicket>` | 102 |
| PUT | `/api/admin/crm/service/tickets/{ticketId}/status` | `updateTicketStatus` | @Parameter(description = "工单 ID", required = true) @PathVariable Integer ticketId, @Parameter(description = "状态", required = true) @RequestParam String status | `ApiResponse<CrmCustomerServiceTicket>` | 120 |
| POST | `/api/admin/crm/service/tickets` | `createTicket` | @RequestBody CrmCustomerServiceTicket ticket | `ApiResponse<CrmCustomerServiceTicket>` | 138 |
| DELETE | `/api/admin/crm/service/tickets/{ticketId}` | `deleteTicket` | @Parameter(description = "工单 ID", required = true) @PathVariable Integer ticketId | `ApiResponse<Boolean>` | 155 |
| DELETE | `/api/admin/crm/service/tickets/batch` | `batchDeleteTickets` | @Parameter(description = "工单 ID 列表", required = true) @RequestBody List<Integer> ids | `ApiResponse<Boolean>` | 172 |
| GET | `/api/admin/crm/service/tickets/statistics` | `getTicketStatistics` |  | `ApiResponse<Map<String, Object>>` | 189 |
| GET | `/api/admin/crm/service/tickets/unassigned` | `getUnassignedTickets` |  | `ApiResponse<List<CrmCustomerServiceTicket>>` | 200 |
| GET | `/api/admin/crm/service/tickets/agent/{agentId}` | `getAgentTickets` | @Parameter(description = "客服人员 ID", required = true) @PathVariable Integer agentId, @Parameter(description = "工单状态") @RequestParam(required = false) String status | `ApiResponse<List<CrmCustomerServiceTicket>>` | 211 |
| POST | `/api/admin/crm/service/tickets/{ticketId}/satisfaction` | `addSatisfaction` | @Parameter(description = "工单 ID", required = true) @PathVariable Integer ticketId, @Parameter(description = "满意度评分", required = true) @RequestParam Integer score, @Parameter(descri | `ApiResponse<CrmCustomerServiceTicket>` | 225 |
### controller/admin/crm/CrmMarketingCampaignController.java (9)
| GET | `/api/admin/crm/marketing/campaigns` | `getCampaigns` | @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") long current, @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") lo | `ResponseEntity<ApiResponse<Page<CrmMarketingCampaign>>>` | 64 |
| GET | `/api/admin/crm/marketing/campaigns/{id}` | `getCampaign` | @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id | `ResponseEntity<ApiResponse<CrmMarketingCampaign>>` | 91 |
| POST | `/api/admin/crm/marketing/campaigns` | `createCampaign` | @Parameter(description = "活动信息") @Valid @RequestBody CrmMarketingCampaign campaign | `ResponseEntity<ApiResponse<CrmMarketingCampaign>>` | 105 |
| PUT | `/api/admin/crm/marketing/campaigns/{id}` | `updateCampaign` | @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id, @Parameter(description = "活动信息") @Valid @RequestBody CrmMarketingCampaign campaign | `ResponseEntity<ApiResponse<CrmMarketingCampaign>>` | 126 |
| DELETE | `/api/admin/crm/marketing/campaigns/{id}` | `deleteCampaign` | @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id | `ResponseEntity<ApiResponse<Void>>` | 148 |
| DELETE | `/api/admin/crm/marketing/campaigns/batch` | `batchDeleteCampaigns` | @Parameter(description = "活动 ID 列表", example = "[1,2,3]") @RequestBody List<Integer> ids | `ResponseEntity<ApiResponse<Void>>` | 164 |
| POST | `/api/admin/crm/marketing/campaigns/{id}/activate` | `activateCampaign` | @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id | `ResponseEntity<ApiResponse<CrmMarketingCampaign>>` | 184 |
| POST | `/api/admin/crm/marketing/campaigns/{id}/deactivate` | `deactivateCampaign` | @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id | `ResponseEntity<ApiResponse<CrmMarketingCampaign>>` | 200 |
| GET | `/api/admin/crm/marketing/campaigns/{id}/statistics` | `getCampaignStatistics` | @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id | `ResponseEntity<ApiResponse<Object>>` | 216 |
### controller/admin/crm/CrmMarketingCouponController.java (12)
| GET | `/api/admin/crm/marketing/coupons` | `getCoupons` | @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") long current, @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") lo | `ResponseEntity<ApiResponse<Page<CrmCoupon>>>` | 61 |
| GET | `/api/admin/crm/marketing/coupons/{id}` | `getCoupon` | @Parameter(description = "优惠券 ID", example = "1") @PathVariable Integer id | `ResponseEntity<ApiResponse<CrmCoupon>>` | 86 |
| POST | `/api/admin/crm/marketing/coupons` | `createCoupon` | @Parameter(description = "优惠券信息") @Valid @RequestBody CrmCoupon coupon | `ResponseEntity<ApiResponse<CrmCoupon>>` | 100 |
| PUT | `/api/admin/crm/marketing/coupons/{id}` | `updateCoupon` | @Parameter(description = "优惠券 ID", example = "1") @PathVariable Integer id, @Parameter(description = "优惠券信息") @Valid @RequestBody CrmCoupon coupon | `ResponseEntity<ApiResponse<CrmCoupon>>` | 121 |
| DELETE | `/api/admin/crm/marketing/coupons/{id}` | `deleteCoupon` | @Parameter(description = "优惠券 ID", example = "1") @PathVariable Integer id | `ResponseEntity<ApiResponse<Void>>` | 143 |
| DELETE | `/api/admin/crm/marketing/coupons/batch` | `batchDeleteCoupons` | @Parameter(description = "优惠券 ID 列表", example = "[1,2,3]") @RequestBody List<Integer> ids | `ResponseEntity<ApiResponse<Void>>` | 159 |
| POST | `/api/admin/crm/marketing/coupons/{id}/enable` | `enableCoupon` | @Parameter(description = "优惠券 ID", example = "1") @PathVariable Integer id | `ResponseEntity<ApiResponse<CrmCoupon>>` | 179 |
| POST | `/api/admin/crm/marketing/coupons/{id}/disable` | `disableCoupon` | @Parameter(description = "优惠券 ID", example = "1") @PathVariable Integer id | `ResponseEntity<ApiResponse<CrmCoupon>>` | 195 |
| POST | `/api/admin/crm/marketing/coupons/issue` | `issueCoupon` | @Parameter(description = "发放信息") @RequestBody Map<String, Integer> request | `ResponseEntity<ApiResponse<CrmCouponInstance>>` | 211 |
| POST | `/api/admin/crm/marketing/coupons/batch-issue` | `batchIssueCoupon` | @Parameter(description = "批量发放信息") @RequestBody Map<String, Object> request | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 238 |
| GET | `/api/admin/crm/marketing/coupons/statistics` | `getCouponStatistics` | @Parameter(description = "优惠券 ID", example = "1") @RequestParam(required = false) Integer couponId | `ResponseEntity<ApiResponse<Object>>` | 276 |
| GET | `/api/admin/crm/marketing/coupons/{id}/instances` | `getCouponInstances` | @Parameter(description = "优惠券 ID", example = "1") @PathVariable Integer id | `ResponseEntity<ApiResponse<List<CrmCouponInstance>>>` | 296 |
### controller/admin/crm/CrmMarketingStatisticsController.java (6)
| GET | `/api/admin/crm/marketing/statistics/{campaignId}` | `getCampaignEffectiveness` | @Parameter(description = "活动 ID", example = "1") @PathVariable Integer campaignId | `ResponseEntity<ApiResponse<Object>>` | 59 |
| GET | `/api/admin/crm/marketing/statistics/roi` | `getRoiAnalysis` | @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(required = false) @org.springframework.format.annotation.DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate sta | `ResponseEntity<ApiResponse<Object>>` | 74 |
| GET | `/api/admin/crm/marketing/statistics/conversion` | `getConversionAnalysis` | @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(required = false) @org.springframework.format.annotation.DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate sta | `ResponseEntity<ApiResponse<Object>>` | 151 |
| GET | `/api/admin/crm/marketing/statistics/overview` | `getMarketingOverview` |  | `ResponseEntity<ApiResponse<Object>>` | 251 |
| GET | `/api/admin/crm/marketing/statistics/trend` | `getCampaignTrend` | @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(required = false) @org.springframework.format.annotation.DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate sta | `ResponseEntity<ApiResponse<Object>>` | 265 |
| GET | `/api/admin/crm/marketing/statistics/coupons` | `getCouponStatistics` | @Parameter(description = "优惠券 ID", example = "1") @RequestParam(required = false) Integer couponId | `ResponseEntity<ApiResponse<Object>>` | 329 |
### controller/admin/crm/CrmMemberBenefitController.java (11)
| GET | `/api/admin/crm/members/benefits` | `getBenefits` | @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int page, @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int si | `ResponseEntity<ApiResponse<Page<CrmMemberBenefit>>>` | 51 |
| GET | `/api/admin/crm/members/benefits/{benefitId}` | `getBenefit` | @Parameter(description = "会员权益 ID", example = "1") @PathVariable Integer benefitId | `ResponseEntity<ApiResponse<CrmMemberBenefit>>` | 65 |
| POST | `/api/admin/crm/members/benefits` | `createBenefit` | @Parameter(description = "会员权益信息") @Valid @RequestBody CrmMemberBenefit benefit | `ResponseEntity<ApiResponse<CrmMemberBenefit>>` | 79 |
| PUT | `/api/admin/crm/members/benefits/{benefitId}` | `updateBenefit` | @Parameter(description = "会员权益 ID", example = "1") @PathVariable Integer benefitId, @Parameter(description = "会员权益信息") @Valid @RequestBody CrmMemberBenefit benefit | `ResponseEntity<ApiResponse<CrmMemberBenefit>>` | 97 |
| DELETE | `/api/admin/crm/members/benefits/{benefitId}` | `deleteBenefit` | @Parameter(description = "会员权益 ID", example = "1") @PathVariable Integer benefitId | `ResponseEntity<ApiResponse<Void>>` | 118 |
| DELETE | `/api/admin/crm/members/benefits/batch` | `batchDeleteBenefits` | @Parameter(description = "会员权益 ID 列表") @RequestBody List<Integer> benefitIds | `ResponseEntity<ApiResponse<Void>>` | 135 |
| GET | `/api/admin/crm/members/levels/{levelId}/benefits` | `getBenefitsByLevel` | @Parameter(description = "会员等级 ID", example = "1") @PathVariable Integer levelId | `ResponseEntity<ApiResponse<List<CrmMemberBenefit>>>` | 152 |
| GET | `/api/admin/crm/members/benefits/active` | `getActiveBenefits` |  | `ResponseEntity<ApiResponse<List<CrmMemberBenefit>>>` | 166 |
| PUT | `/api/admin/crm/members/benefits/{benefitId}/enable` | `enableBenefit` | @Parameter(description = "会员权益 ID", example = "1") @PathVariable Integer benefitId | `ResponseEntity<ApiResponse<CrmMemberBenefit>>` | 179 |
| PUT | `/api/admin/crm/members/benefits/{benefitId}/disable` | `disableBenefit` | @Parameter(description = "会员权益 ID", example = "1") @PathVariable Integer benefitId | `ResponseEntity<ApiResponse<CrmMemberBenefit>>` | 196 |
| GET | `/api/admin/crm/members/benefits/statistics` | `getBenefitStatistics` |  | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 213 |
### controller/admin/crm/CrmMemberLevelController.java (10)
| GET | `/api/admin/crm/members/levels` | `getLevels` | @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int page, @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int si | `ResponseEntity<ApiResponse<Page<CrmMemberLevel>>>` | 52 |
| GET | `/api/admin/crm/members/levels/{levelId}` | `getLevel` | @Parameter(description = "会员等级 ID", example = "1") @PathVariable Integer levelId | `ResponseEntity<ApiResponse<CrmMemberLevel>>` | 64 |
| POST | `/api/admin/crm/members/levels` | `createLevel` | @Parameter(description = "会员等级信息") @Valid @RequestBody CrmMemberLevel level | `ResponseEntity<ApiResponse<CrmMemberLevel>>` | 78 |
| PUT | `/api/admin/crm/members/levels/{levelId}` | `updateLevel` | @Parameter(description = "会员等级 ID", example = "1") @PathVariable Integer levelId, @Parameter(description = "会员等级信息") @Valid @RequestBody CrmMemberLevel level | `ResponseEntity<ApiResponse<CrmMemberLevel>>` | 96 |
| DELETE | `/api/admin/crm/members/levels/{levelId}` | `deleteLevel` | @Parameter(description = "会员等级 ID", example = "1") @PathVariable Integer levelId | `ResponseEntity<ApiResponse<Void>>` | 117 |
| DELETE | `/api/admin/crm/members/levels/batch` | `batchDeleteLevels` | @Parameter(description = "会员等级 ID 列表") @RequestBody List<Integer> levelIds | `ResponseEntity<ApiResponse<Void>>` | 134 |
| PUT | `/api/admin/crm/members/levels/{levelId}/enable` | `enableLevel` | @Parameter(description = "会员等级 ID", example = "1") @PathVariable Integer levelId | `ResponseEntity<ApiResponse<CrmMemberLevel>>` | 151 |
| PUT | `/api/admin/crm/members/levels/{levelId}/disable` | `disableLevel` | @Parameter(description = "会员等级 ID", example = "1") @PathVariable Integer levelId | `ResponseEntity<ApiResponse<CrmMemberLevel>>` | 168 |
| GET | `/api/admin/crm/members/levels/active` | `getActiveLevels` |  | `ResponseEntity<ApiResponse<List<CrmMemberLevel>>>` | 185 |
| GET | `/api/admin/crm/members/levels/statistics` | `getLevelStatistics` |  | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 198 |
### controller/admin/crm/CrmMemberPointsController.java (9)
| GET | `/api/admin/crm/members/points/user/{userId}` | `getPointsByUser` | @Parameter(description = "用户 ID", example = "1") @PathVariable Integer userId | `ResponseEntity<ApiResponse<CrmMemberPoints>>` | 55 |
| GET | `/api/admin/crm/members/points/{memberId}` | `getPointsByMember` | @Parameter(description = "会员 ID", example = "1") @PathVariable Integer memberId | `ResponseEntity<ApiResponse<CrmMemberPoints>>` | 76 |
| POST | `/api/admin/crm/members/points/adjust` | `adjustPoints` | @Parameter(description = "积分调整信息") @Valid @RequestBody Map<String, Object> request | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 97 |
| POST | `/api/admin/crm/members/points/adjust/batch` | `batchAdjustPoints` | @Parameter(description = "积分调整信息") @RequestBody Map<String, Object> request | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 130 |
| GET | `/api/admin/crm/members/points/{memberId}/history` | `getPointsHistory` | @Parameter(description = "会员 ID", example = "1") @PathVariable Integer memberId, @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int page, @Paramete | `ResponseEntity<ApiResponse<Page<CrmMemberPointsLog>>>` | 157 |
| GET | `/api/admin/crm/members/points/{memberId}/statistics` | `getPointsStatistics` | @Parameter(description = "会员 ID", example = "1") @PathVariable Integer memberId | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 175 |
| GET | `/api/admin/crm/members/points/{memberId}/trend` | `getPointsTrend` | @Parameter(description = "会员 ID", example = "1") @PathVariable Integer memberId, @Parameter(description = "开始时间", example = "2024-01-01 00:00:00") @RequestParam @DateTimeFormat(pat | `ResponseEntity<ApiResponse<List<Map<String, Object>>>>` | 192 |
| POST | `/api/admin/crm/members/points` | `createPoints` | @Parameter(description = "积分账户信息") @Valid @RequestBody CrmMemberPoints points | `ResponseEntity<ApiResponse<CrmMemberPoints>>` | 210 |
| PUT | `/api/admin/crm/members/points/{pointsId}` | `updatePoints` | @Parameter(description = "积分账户 ID", example = "1") @PathVariable Integer pointsId, @Parameter(description = "积分账户信息") @Valid @RequestBody CrmMemberPoints points | `ResponseEntity<ApiResponse<CrmMemberPoints>>` | 228 |
### controller/admin/crm/CrmMemberStatisticsController.java (11)
| GET | `/api/admin/crm/members/statistics/overview` | `getOverview` |  | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 53 |
| GET | `/api/admin/crm/members/statistics/renewal` | `getRenewalAnalysis` |  | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 66 |
| GET | `/api/admin/crm/members/statistics/distribution` | `getLevelDistribution` |  | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 79 |
| GET | `/api/admin/crm/members/statistics/trend` | `getTrendAnalysis` | @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @Parameter(description = "结束日期", example = "2024 | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 92 |
| GET | `/api/admin/crm/members/statistics` | `getStatistics` | @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int page, @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int si | `ResponseEntity<ApiResponse<Page<CrmMemberStatistics>>>` | 109 |
| GET | `/api/admin/crm/members/statistics/{date}` | `getStatisticsByDate` | @Parameter(description = "统计日期", example = "2024-01-01") @PathVariable @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate date | `ResponseEntity<ApiResponse<CrmMemberStatistics>>` | 129 |
| POST | `/api/admin/crm/members/statistics` | `createStatistics` | @Parameter(description = "统计数据信息") @Valid @RequestBody CrmMemberStatistics statistics | `ResponseEntity<ApiResponse<CrmMemberStatistics>>` | 148 |
| PUT | `/api/admin/crm/members/statistics/{id}` | `updateStatistics` | @Parameter(description = "统计数据 ID", example = "1") @PathVariable Integer id, @Parameter(description = "统计数据信息") @Valid @RequestBody CrmMemberStatistics statistics | `ResponseEntity<ApiResponse<CrmMemberStatistics>>` | 166 |
| DELETE | `/api/admin/crm/members/statistics/{id}` | `deleteStatistics` | @Parameter(description = "统计数据 ID", example = "1") @PathVariable Integer id | `ResponseEntity<ApiResponse<Void>>` | 187 |
| POST | `/api/admin/crm/members/statistics/generate/{date}` | `generateDailyStatistics` | @Parameter(description = "统计日期", example = "2024-01-01") @PathVariable @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate date | `ResponseEntity<ApiResponse<CrmMemberStatistics>>` | 204 |
| POST | `/api/admin/crm/members/statistics/generate/all` | `generateAllStatistics` |  | `ResponseEntity<ApiResponse<Void>>` | 223 |
### controller/admin/crm/CrmReputationIncentiveController.java (10)
| GET | `/api/admin/crm/reputation/incentives` | `getIncentiveList` | @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page, @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") In | `ResponseEntity<ApiResponse<Page<CrmReputationIncentive>>>` | 31 |
| GET | `/api/admin/crm/reputation/incentives/{incentiveId}` | `getIncentiveDetail` | @Parameter(description = "激励 ID", required = true) @PathVariable Integer incentiveId | `ResponseEntity<ApiResponse<CrmReputationIncentive>>` | 50 |
| POST | `/api/admin/crm/reputation/incentives` | `createIncentive` | @Parameter(description = "激励策略信息", required = true) @RequestBody CrmReputationIncentive incentive | `ResponseEntity<ApiResponse<CrmReputationIncentive>>` | 64 |
| PUT | `/api/admin/crm/reputation/incentives/{incentiveId}` | `updateIncentive` | @Parameter(description = "激励 ID", required = true) @PathVariable Integer incentiveId, @Parameter(description = "激励策略信息", required = true) @RequestBody CrmReputationIncentive incent | `ResponseEntity<ApiResponse<CrmReputationIncentive>>` | 86 |
| DELETE | `/api/admin/crm/reputation/incentives/{incentiveId}` | `deleteIncentive` | @Parameter(description = "激励 ID", required = true) @PathVariable Integer incentiveId | `ResponseEntity<ApiResponse<Boolean>>` | 110 |
| DELETE | `/api/admin/crm/reputation/incentives/batch` | `batchDeleteIncentives` | @Parameter(description = "激励 ID 列表", required = true) @RequestBody List<Integer> ids | `ResponseEntity<ApiResponse<Boolean>>` | 124 |
| PUT | `/api/admin/crm/reputation/incentives/{incentiveId}/enable` | `enableIncentive` | @Parameter(description = "激励 ID", required = true) @PathVariable Integer incentiveId | `ResponseEntity<ApiResponse<CrmReputationIncentive>>` | 138 |
| PUT | `/api/admin/crm/reputation/incentives/{incentiveId}/disable` | `disableIncentive` | @Parameter(description = "激励 ID", required = true) @PathVariable Integer incentiveId | `ResponseEntity<ApiResponse<CrmReputationIncentive>>` | 152 |
| GET | `/api/admin/crm/reputation/incentives/active` | `getActiveIncentives` |  | `ResponseEntity<ApiResponse<List<CrmReputationIncentive>>>` | 166 |
| GET | `/api/admin/crm/reputation/incentives/statistics` | `getIncentiveStatistics` |  | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 179 |
### controller/admin/crm/CrmReputationReviewController.java (8)
| GET | `/api/admin/crm/reputation/reviews` | `getReviewList` | @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page, @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") In | `ResponseEntity<ApiResponse<Page<CrmReputationReview>>>` | 48 |
| GET | `/api/admin/crm/reputation/reviews/{reviewId}` | `getReviewDetail` | @Parameter(description = "评价 ID", required = true) @PathVariable Integer reviewId | `ResponseEntity<ApiResponse<CrmReputationReview>>` | 72 |
| PUT | `/api/admin/crm/reputation/reviews/{reviewId}/verify` | `verifyReview` | @Parameter(description = "评价 ID", required = true) @PathVariable Integer reviewId, @Parameter(description = "审核信息", required = true) @RequestBody Map<String, Object> request | `ResponseEntity<ApiResponse<CrmReputationReview>>` | 86 |
| PUT | `/api/admin/crm/reputation/reviews/{reviewId}/incentivize` | `incentivizeReview` | @Parameter(description = "评价 ID", required = true) @PathVariable Integer reviewId, @Parameter(description = "激励信息", required = true) @RequestBody Map<String, Object> request | `ResponseEntity<ApiResponse<CrmReputationReview>>` | 113 |
| DELETE | `/api/admin/crm/reputation/reviews/{reviewId}` | `deleteReview` | @Parameter(description = "评价 ID", required = true) @PathVariable Integer reviewId | `ResponseEntity<ApiResponse<Boolean>>` | 139 |
| DELETE | `/api/admin/crm/reputation/reviews/batch` | `batchDeleteReviews` | @Parameter(description = "评价 ID 列表", required = true) @RequestBody List<Integer> ids | `ResponseEntity<ApiResponse<Boolean>>` | 153 |
| GET | `/api/admin/crm/reputation/statistics` | `getReviewStatistics` |  | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 167 |
| GET | `/api/admin/crm/reputation/rating-distribution` | `getRatingDistribution` |  | `ResponseEntity<ApiResponse<List<Map<String, Object>>>>` | 180 |
### controller/admin/crm/CrmReputationStatisticsController.java (7)
| GET | `/api/admin/crm/reputation/statistics/overview` | `getOverview` |  | `ResponseEntity<ApiResponse<ReputationOverviewDTO>>` | 33 |
| GET | `/api/admin/crm/reputation/statistics/trends` | `getTrends` | @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @Parameter(description = "结束日期 | `ResponseEntity<ApiResponse<List<Map<String, Object>>>>` | 46 |
| GET | `/api/admin/crm/reputation/statistics/distribution` | `getDistribution` |  | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 70 |
| GET | `/api/admin/crm/reputation/statistics/suggestions` | `getSuggestions` |  | `ResponseEntity<ApiResponse<List<Map<String, Object>>>>` | 83 |
| GET | `/api/admin/crm/reputation/statistics/list` | `getStatisticsList` | @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page, @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") In | `ResponseEntity<ApiResponse<com.baomidou.mybatisplus.extension.plugins.pagination.Page<CrmReputationStatistics>>>` | 96 |
| GET | `/api/admin/crm/reputation/statistics/{id}` | `getStatisticsDetail` | @Parameter(description = "统计 ID", required = true) @PathVariable Integer id | `ResponseEntity<ApiResponse<CrmReputationStatistics>>` | 115 |
| GET | `/api/admin/crm/reputation/statistics/merchant-ranking` | `getMerchantRanking` | @Parameter(description = "返回数量", example = "10") @RequestParam(defaultValue = "10") Integer limit | `ResponseEntity<ApiResponse<List<Map<String, Object>>>>` | 129 |
### controller/admin/crm/CrmUserBehaviorController.java (7)
| GET | `/api/admin/crm/users/{userId}/behaviors` | `getUserBehaviors` | @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId, @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int page, @Paramete | `ApiResponse<PageResponse<CrmUserBehavior>>` | 41 |
| GET | `/api/admin/crm/users/{userId}/analytics` | `getUserBehaviorAnalytics` | @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId | `ApiResponse<Map<String, Object>>` | 66 |
| GET | `/api/admin/crm/users/{userId}/behaviors/range` | `getUserBehaviorsByTimeRange` | @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId, @Parameter(description = "开始时间", required = true) @RequestParam @DateTimeFormat(iso = DateTimeForma | `ApiResponse<List<CrmUserBehavior>>` | 79 |
| GET | `/api/admin/crm/users/{userId}/behaviors/type/{behaviorType}` | `getUserBehaviorsByType` | @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId, @Parameter(description = "行为类型", required = true) @PathVariable String behaviorType | `ApiResponse<List<CrmUserBehavior>>` | 94 |
| POST | `/api/admin/crm/users/{userId}/behaviors` | `recordBehavior` | @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId, @Parameter(description = "行为类型", required = true) @RequestParam String behaviorType, @Parameter(des | `ApiResponse<Boolean>` | 108 |
| GET | `/api/admin/crm/users/behaviors/statistics` | `getBehaviorStatistics` |  | `ApiResponse<Map<String, Object>>` | 129 |
| GET | `/api/admin/crm/users/{userId}/behaviors/type/{behaviorType}/count` | `countUserBehaviorByType` | @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId, @Parameter(description = "行为类型", required = true) @PathVariable String behaviorType | `ApiResponse<Integer>` | 140 |
### controller/admin/crm/CrmUserProfileController.java (8)
| GET | `/api/admin/crm/users` | `getUsers` | @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int page, @Parameter(description = "每页数量", example = "10") @RequestParam(defaultValue = "10") int si | `ApiResponse<PageResponse<CrmUserProfile>>` | 41 |
| GET | `/api/admin/crm/users/{userId}` | `getUserDetail` | @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId | `ApiResponse<CrmUserProfile>` | 67 |
| PUT | `/api/admin/crm/users/{userId}/tags` | `updateUserTags` | @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId, @Parameter(description = "标签列表", required = true) @RequestBody List<CrmUserTag> tags | `ApiResponse<Boolean>` | 84 |
| PUT | `/api/admin/crm/users/{userId}/freeze` | `freezeUser` | @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId, @Parameter(description = "冻结原因") @RequestBody Map<String, String> body | `ApiResponse<Boolean>` | 102 |
| PUT | `/api/admin/crm/users/{userId}/unfreeze` | `unfreezeUser` | @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId | `ApiResponse<Boolean>` | 121 |
| GET | `/api/admin/crm/users/statistics` | `getUserStatistics` |  | `ApiResponse<Map<String, Object>>` | 138 |
| POST | `/api/admin/crm/users/profile` | `createProfile` | @Parameter(description = "用户档案信息", required = true) @RequestBody CrmUserProfile profile | `ApiResponse<CrmUserProfile>` | 149 |
| PUT | `/api/admin/crm/users/profile` | `updateProfile` | @Parameter(description = "用户档案信息", required = true) @RequestBody CrmUserProfile profile | `ApiResponse<CrmUserProfile>` | 166 |
### controller/admin/crm/CrmUserRiskController.java (9)
| GET | `/api/admin/crm/users/risks` | `getRiskUsers` | @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int page, @Parameter(description = "每页数量", example = "10") @RequestParam(defaultValue = "10") int si | `ApiResponse<PageResponse<CrmUserRisk>>` | 40 |
| POST | `/api/admin/crm/users/{userId}/violation` | `recordViolation` | @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId, @Parameter(description = "违规类型", required = true) @RequestParam String violationType, @Parameter(de | `ApiResponse<Boolean>` | 65 |
| GET | `/api/admin/crm/users/churn-warning` | `getChurnWarningUsers` | @Parameter(description = "流失概率阈值", example = "0.6") @RequestParam(defaultValue = "0.6") Double threshold | `ApiResponse<List<CrmUserRisk>>` | 84 |
| GET | `/api/admin/crm/users/{userId}/risk` | `getUserRisk` | @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId | `ApiResponse<CrmUserRisk>` | 97 |
| PUT | `/api/admin/crm/users/{userId}/risk-level` | `updateUserRiskLevel` | @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId, @Parameter(description = "风险等级", required = true) @RequestParam String riskLevel, @Parameter(descri | `ApiResponse<Boolean>` | 114 |
| PUT | `/api/admin/crm/users/{userId}/churn-probability` | `updateUserChurnProbability` | @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId, @Parameter(description = "流失概率", required = true) @RequestParam Double probability, @Parameter(desc | `ApiResponse<Boolean>` | 133 |
| PUT | `/api/admin/crm/users/{userId}/warning` | `markUserWarning` | @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId, @Parameter(description = "预警等级", required = true) @RequestParam String warningLevel, @Parameter(des | `ApiResponse<Boolean>` | 152 |
| GET | `/api/admin/crm/users/high-risk` | `getHighRiskUsers` |  | `ApiResponse<List<CrmUserRisk>>` | 171 |
| GET | `/api/admin/crm/users/risks/statistics` | `getRiskStatistics` |  | `ApiResponse<Map<String, Object>>` | 182 |
### controller/admin/oa/ActivityController.java (11)
| POST | `/api/admin/oa/activity` | `createActivity` | @Valid @RequestBody @Parameter(description = "活动信息") Activity activity | `ResponseEntity<ApiResponse<Integer>>` | 38 |
| PUT | `/api/admin/oa/activity/{id}` | `updateActivity` | @PathVariable @Parameter(description = "活动 ID") Integer id, @Valid @RequestBody @Parameter(description = "活动信息") Activity activity | `ResponseEntity<ApiResponse<Activity>>` | 47 |
| DELETE | `/api/admin/oa/activity/{id}` | `deleteActivity` | @PathVariable @Parameter(description = "活动 ID") Integer id | `ResponseEntity<ApiResponse<Boolean>>` | 57 |
| GET | `/api/admin/oa/activity/{id}` | `getActivityDetail` | @PathVariable @Parameter(description = "活动 ID") Integer id | `ResponseEntity<ApiResponse<Activity>>` | 66 |
| GET | `/api/admin/oa/activity/list` | `getActivityList` | @RequestParam(required = false) @Parameter(description = "搜索关键字") String keyword, @RequestParam(required = false) @Parameter(description = "活动类型") String type, @RequestParam(requir | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 75 |
| POST | `/api/admin/oa/activity/{id}/enable` | `enableActivity` | @PathVariable @Parameter(description = "活动 ID") Integer id | `ResponseEntity<ApiResponse<Boolean>>` | 109 |
| POST | `/api/admin/oa/activity/{id}/disable` | `disableActivity` | @PathVariable @Parameter(description = "活动 ID") Integer id | `ResponseEntity<ApiResponse<Boolean>>` | 118 |
| POST | `/api/admin/oa/activity/batch-enable` | `batchEnableActivities` | @RequestBody @Parameter(description = "活动 ID 列表", required = true) List<Integer> ids | `ResponseEntity<ApiResponse<Integer>>` | 127 |
| POST | `/api/admin/oa/activity/batch-disable` | `batchDisableActivities` | @RequestBody @Parameter(description = "活动 ID 列表", required = true) List<Integer> ids | `ResponseEntity<ApiResponse<Integer>>` | 136 |
| DELETE | `/api/admin/oa/activity/batch-delete` | `batchDeleteActivities` | @RequestBody @Parameter(description = "活动 ID 列表", required = true) List<Integer> ids | `ResponseEntity<ApiResponse<Integer>>` | 145 |
| GET | `/api/admin/oa/activity/stats` | `getActivityStats` | @RequestParam @Parameter(description = "开始日期", required = true) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @RequestParam @Parameter(description = "结束日期", required | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 156 |
### controller/admin/oa/AnnouncementController.java (8)
| POST | `/api/admin/oa/announcement` | `createAnnouncement` | @Valid @RequestBody @Parameter(description = "公告信息") Announcement announcement | `ResponseEntity<ApiResponse<Integer>>` | 37 |
| PUT | `/api/admin/oa/announcement/{id}` | `updateAnnouncement` | @PathVariable @Parameter(description = "公告 ID") Integer id, @Valid @RequestBody @Parameter(description = "公告信息") Announcement announcement | `ResponseEntity<ApiResponse<Boolean>>` | 46 |
| DELETE | `/api/admin/oa/announcement/{id}` | `deleteAnnouncement` | @PathVariable @Parameter(description = "公告 ID") Integer id | `ResponseEntity<ApiResponse<Boolean>>` | 56 |
| POST | `/api/admin/oa/announcement/{id}/publish` | `publishAnnouncement` | @PathVariable @Parameter(description = "公告 ID") Integer id | `ResponseEntity<ApiResponse<Boolean>>` | 65 |
| POST | `/api/admin/oa/announcement/{id}/unpublish` | `unpublishAnnouncement` | @PathVariable @Parameter(description = "公告 ID") Integer id | `ResponseEntity<ApiResponse<Boolean>>` | 78 |
| GET | `/api/admin/oa/announcement/{id}` | `getAnnouncementDetail` | @PathVariable @Parameter(description = "公告 ID") Integer id | `ResponseEntity<ApiResponse<Announcement>>` | 91 |
| GET | `/api/admin/oa/announcement/list` | `getAnnouncementList` | @RequestParam(required = false) @Parameter(description = "公告状态") String status, @RequestParam(required = false) @Parameter(description = "搜索关键字") String keyword, @RequestParam(requ | `ResponseEntity<ApiResponse<List<Announcement>>>` | 100 |
| GET | `/api/admin/oa/announcement/stats` | `getAnnouncementStats` |  | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 115 |
### controller/admin/oa/LogController.java (6)
| GET | `/api/admin/oa/log/list` | `getLogList` | @RequestParam(required = false) @Parameter(description = "操作人 ID") Integer operatorId, @RequestParam(required = false) @Parameter(description = "操作类型") String operationType, @Reque | `ResponseEntity<ApiResponse<List<OaOperationLog>>>` | 37 |
| GET | `/api/admin/oa/log/{id}` | `getLogDetail` | @PathVariable @Parameter(description = "日志 ID") Long id | `ResponseEntity<ApiResponse<OaOperationLog>>` | 64 |
| GET | `/api/admin/oa/log/stats` | `getLogStats` | @RequestParam @Parameter(description = "开始日期", required = true) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @RequestParam @Parameter(description = "结束日期", required | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 75 |
| GET | `/api/admin/oa/log/stats/operator` | `getOperatorStats` | @RequestParam @Parameter(description = "开始日期", required = true) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @RequestParam @Parameter(description = "结束日期", required | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 103 |
| GET | `/api/admin/oa/log/stats/type` | `getTypeStats` | @RequestParam @Parameter(description = "开始日期", required = true) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @RequestParam @Parameter(description = "结束日期", required | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 125 |
| GET | `/api/admin/oa/log/export` | `exportLogs` | @RequestParam @Parameter(description = "开始日期", required = true) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @RequestParam @Parameter(description = "结束日期", required | `ResponseEntity<ApiResponse<Map<String, String>>>` | 149 |
### controller/admin/oa/NotificationController.java (9)
| POST | `/api/admin/oa/notification` | `createNotification` | @RequestBody @Parameter(description = "通知信息") Notification notification | `ResponseEntity<ApiResponse<Integer>>` | 35 |
| GET | `/api/admin/oa/notification/{id}` | `getNotificationDetail` | @PathVariable @Parameter(description = "通知 ID") Integer id | `ResponseEntity<ApiResponse<Notification>>` | 44 |
| DELETE | `/api/admin/oa/notification/{id}` | `deleteNotification` | @PathVariable @Parameter(description = "通知 ID") Integer id | `ResponseEntity<ApiResponse<Boolean>>` | 53 |
| GET | `/api/admin/oa/notification/list` | `getNotificationList` | @RequestParam(required = false) @Parameter(description = "用户 ID") Integer userId, @RequestParam(required = false) @Parameter(description = "通知类型") String type, @RequestParam(requir | `ResponseEntity<ApiResponse<List<NotificationDTO>>>` | 64 |
| POST | `/api/admin/oa/notification/{id}/read` | `markAsRead` | @PathVariable @Parameter(description = "通知 ID") Integer id | `ResponseEntity<ApiResponse<Boolean>>` | 83 |
| POST | `/api/admin/oa/notification/batch-read` | `markBatchAsRead` | @RequestBody @Parameter(description = "通知 ID 列表") List<Integer> ids | `ResponseEntity<ApiResponse<Boolean>>` | 92 |
| POST | `/api/admin/oa/notification/read-all` | `markAllAsRead` | @RequestParam @Parameter(description = "用户 ID", required = true) Integer userId | `ResponseEntity<ApiResponse<Boolean>>` | 101 |
| GET | `/api/admin/oa/notification/unread-count` | `getUnreadCount` | @RequestParam @Parameter(description = "用户 ID", required = true) Integer userId | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 112 |
| GET | `/api/admin/oa/notification/stats` | `getNotificationStats` |  | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 121 |
### controller/admin/oa/RoleController.java (11)
| POST | `/api/admin/oa/role` | `createRole` | @Valid @RequestBody @Parameter(description = "角色创建请求") Map<String, Object> request | `ResponseEntity<ApiResponse<Integer>>` | 39 |
| PUT | `/api/admin/oa/role/{id}` | `updateRole` | @PathVariable @Parameter(description = "角色 ID") Integer id, @Valid @RequestBody @Parameter(description = "角色更新请求") Map<String, Object> request | `ResponseEntity<ApiResponse<Role>>` | 53 |
| DELETE | `/api/admin/oa/role/{id}` | `deleteRole` | @PathVariable @Parameter(description = "角色 ID") Integer id | `ResponseEntity<ApiResponse<Boolean>>` | 71 |
| GET | `/api/admin/oa/role/{id}` | `getRoleDetail` | @PathVariable @Parameter(description = "角色 ID") Integer id | `ResponseEntity<ApiResponse<Role>>` | 80 |
| GET | `/api/admin/oa/role/list` | `getRoleList` | @RequestParam(defaultValue = "0") @Parameter(description = "页码") int page, @RequestParam(defaultValue = "10") @Parameter(description = "每页大小") int pageSize | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 89 |
| DELETE | `/api/admin/oa/role/batch-delete` | `batchDeleteRoles` | @RequestBody @Parameter(description = "角色 ID 列表", required = true) List<Integer> ids | `ResponseEntity<ApiResponse<Integer>>` | 110 |
| GET | `/api/admin/oa/role/permissions` | `getAllPermissions` |  | `ResponseEntity<ApiResponse<List<Permission>>>` | 121 |
| POST | `/api/admin/oa/role/permission` | `createPermission` | @Valid @RequestBody @Parameter(description = "权限信息") Permission permission | `ResponseEntity<ApiResponse<Integer>>` | 129 |
| PUT | `/api/admin/oa/role/permission/{id}` | `updatePermission` | @PathVariable @Parameter(description = "权限 ID") Integer id, @Valid @RequestBody @Parameter(description = "权限信息") Permission permission | `ResponseEntity<ApiResponse<Boolean>>` | 139 |
| DELETE | `/api/admin/oa/role/permission/{id}` | `deletePermission` | @PathVariable @Parameter(description = "权限 ID") Integer id | `ResponseEntity<ApiResponse<Boolean>>` | 154 |
| GET | `/api/admin/oa/role/stats` | `getRoleStats` |  | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 165 |
### controller/api/AdminApiController.java (83)
| GET | `/api/admin/users` | `getUsers` | HttpSession session | `ResponseEntity<List<User>>` | 140 |
| DELETE | `/api/admin/users/{id}` | `deleteUser` | @Parameter(description = "用户ID", required = true) @PathVariable Integer id, HttpSession session | `ResponseEntity<Void>` | 154 |
| GET | `/api/admin/users/{id}` | `getUserDetail` | @Parameter(description = "用户ID", required = true) @PathVariable Integer id, HttpSession session | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 171 |
| PUT | `/api/admin/users/{id}/status` | `updateUserStatus` | @Parameter(description = "用户ID", required = true) @PathVariable Integer id, @io.swagger.v3.oas.annotations.parameters.RequestBody( description = "状态更新请求，包含目标状态", content = @Content | `ResponseEntity<ApiResponse<User>>` | 229 |
| PUT | `/api/admin/users/batch/status` | `batchUpdateUserStatus` | @io.swagger.v3.oas.annotations.parameters.RequestBody( description = "批量更新请求，包含用户ID列表和目标状态", content = @Content(schema = @Schema(example = "{\"ids\": [1, 2, 3], \"status\": \"activ | `ResponseEntity<ApiResponse<Map<String, Integer>>>` | 271 |
| DELETE | `/api/admin/users/batch` | `batchDeleteUsers` | @io.swagger.v3.oas.annotations.parameters.RequestBody( description = "批量删除请求，包含用户ID列表", content = @Content(schema = @Schema(example = "{\"ids\": [1, 2, 3]}")) ) @RequestBody Map<St | `ResponseEntity<ApiResponse<Map<String, Integer>>>` | 327 |
| GET | `/api/admin/merchants` | `getMerchants` | HttpSession session | `ResponseEntity<List<Merchant>>` | 369 |
| PUT | `/api/admin/merchants/{id}/status` | `updateMerchantStatus` | @Parameter(description = "商家ID", required = true) @PathVariable Integer id, @io.swagger.v3.oas.annotations.parameters.RequestBody( description = "状态更新请求，包含目标状态", content = @Content | `ResponseEntity<ApiResponse<Merchant>>` | 385 |
| DELETE | `/api/admin/merchants/{id}` | `deleteMerchant` | @Parameter(description = "商家ID", required = true) @PathVariable Integer id, HttpSession session | `ResponseEntity<Void>` | 420 |
| GET | `/api/admin/merchants/{id}` | `getMerchantDetail` | @Parameter(description = "商家ID", required = true) @PathVariable Integer id, HttpSession session | `ResponseEntity<ApiResponse<MerchantDetailDTO>>` | 437 |
| PUT | `/api/admin/merchants/batch/status` | `batchUpdateMerchantStatus` | @io.swagger.v3.oas.annotations.parameters.RequestBody( description = "批量更新请求，包含商家ID列表和目标状态", content = @Content(schema = @Schema(example = "{\"ids\": [1, 2, 3], \"status\": \"appro | `ResponseEntity<ApiResponse<Map<String, Integer>>>` | 461 |
| DELETE | `/api/admin/merchants/batch` | `batchDeleteMerchants` | @io.swagger.v3.oas.annotations.parameters.RequestBody( description = "批量删除请求，包含商家ID列表", content = @Content(schema = @Schema(example = "{\"ids\": [1, 2, 3]}")) ) @RequestBody Map<St | `ResponseEntity<ApiResponse<Map<String, Integer>>>` | 504 |
| GET | `/api/admin/merchants/pending` | `getPendingMerchantsList` | @Parameter(description = "页码，从0开始") @RequestParam(defaultValue = "0") int page, @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") int pageSize, @Parameter(descrip | `ResponseEntity<ApiResponse<PageResponse<Merchant>>>` | 540 |
| PUT | `/api/admin/merchants/{id}/audit` | `auditMerchant` | @Parameter(description = "商家ID", required = true) @PathVariable Integer id, @io.swagger.v3.oas.annotations.parameters.RequestBody( description = "审核请求，包含审核状态和原因", content = @Conten | `ResponseEntity<ApiResponse<Merchant>>` | 571 |
| GET | `/api/admin/dashboard` | `getDashboardStats` | HttpSession session | `ResponseEntity<ApiResponse<DashboardStatsDTO>>` | 607 |
| GET | `/api/admin/users/recent` | `getRecentUsers` | @Parameter(description = "页码，从0开始") @RequestParam(defaultValue = "0") int page, @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") int pageSize, HttpSession sessio | `ResponseEntity<ApiResponse<PageResponse<User>>>` | 634 |
| GET | `/api/admin/announcements` | `getAnnouncements` | @Parameter(description = "页码，从0开始") @RequestParam(defaultValue = "0") int page, @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") int pageSize, @Parameter(descrip | `ResponseEntity<ApiResponse<PageResponse<Announcement>>>` | 663 |
| POST | `/api/admin/announcements` | `createAnnouncement` | @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "公告信息", required = true) @RequestBody Announcement announcement, HttpSession session | `ResponseEntity<ApiResponse<Announcement>>` | 699 |
| PUT | `/api/admin/announcements/{id}` | `updateAnnouncement` | @Parameter(description = "公告ID", required = true) @PathVariable Integer id, @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "公告信息", required = true) @RequestBod | `ResponseEntity<ApiResponse<Announcement>>` | 719 |
| DELETE | `/api/admin/announcements/{id}` | `deleteAnnouncement` | @Parameter(description = "公告ID", required = true) @PathVariable Integer id, HttpSession session | `ResponseEntity<Void>` | 745 |
| PUT | `/api/admin/announcements/{id}/publish` | `publishAnnouncement` | @Parameter(description = "公告ID", required = true) @PathVariable Integer id, HttpSession session | `ResponseEntity<ApiResponse<Announcement>>` | 767 |
| PUT | `/api/admin/announcements/{id}/unpublish` | `unpublishAnnouncement` | @Parameter(description = "公告ID", required = true) @PathVariable Integer id, HttpSession session | `ResponseEntity<ApiResponse<Announcement>>` | 791 |
| PUT | `/api/admin/announcements/batch/publish` | `batchPublishAnnouncements` | @io.swagger.v3.oas.annotations.parameters.RequestBody( description = "批量发布请求，包含公告ID列表", content = @Content(schema = @Schema(example = "{\"ids\": [1, 2, 3]}")) ) @RequestBody Map<St | `ResponseEntity<ApiResponse<Map<String, Integer>>>` | 815 |
| PUT | `/api/admin/announcements/batch/unpublish` | `batchUnpublishAnnouncements` | @io.swagger.v3.oas.annotations.parameters.RequestBody( description = "批量下架请求，包含公告ID列表", content = @Content(schema = @Schema(example = "{\"ids\": [1, 2, 3]}")) ) @RequestBody Map<St | `ResponseEntity<ApiResponse<Map<String, Integer>>>` | 853 |
| DELETE | `/api/admin/announcements/batch` | `batchDeleteAnnouncements` | @io.swagger.v3.oas.annotations.parameters.RequestBody( description = "批量删除请求，包含公告ID列表", content = @Content(schema = @Schema(example = "{\"ids\": [1, 2, 3]}")) ) @RequestBody Map<St | `ResponseEntity<ApiResponse<Map<String, Integer>>>` | 891 |
| GET | `/api/admin/system/settings` | `getSystemSettings` | HttpSession session | `ResponseEntity<ApiResponse<SystemSettings>>` | 928 |
| PUT | `/api/admin/system/settings` | `updateSystemSettings` | @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "系统设置信息", required = true) @RequestBody SystemSettings settings, HttpSession session | `ResponseEntity<ApiResponse<SystemSettings>>` | 945 |
| GET | `/api/admin/system/settings/email` | `getEmailSettings` | HttpSession session | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 964 |
| GET | `/api/admin/system/settings/sms` | `getSmsSettings` | HttpSession session | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 987 |
| GET | `/api/admin/system/settings/payment` | `getPaymentSettings` | HttpSession session | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 1009 |
| GET | `/api/admin/system/settings/upload` | `getUploadSettings` | HttpSession session | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 1039 |
| GET | `/api/admin/dashboard/pending-merchants` | `getPendingMerchants` | @Parameter(description = "页码，从0开始") @RequestParam(defaultValue = "0") int page, @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") int pageSize, HttpSession sessio | `ResponseEntity<ApiResponse<PageResponse<Merchant>>>` | 1061 |
| GET | `/api/admin/products` | `getProducts` | @Parameter(description = "页码，从0开始") @RequestParam(defaultValue = "0") int page, @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") int pageSize, @Parameter(descrip | `ResponseEntity<ApiResponse<PageResponse<Product>>>` | 1090 |
| GET | `/api/admin/products/{id}` | `getProductDetail` | @Parameter(description = "商品ID", required = true) @PathVariable Integer id, HttpSession session | `ResponseEntity<ApiResponse<Product>>` | 1131 |
| PUT | `/api/admin/products/{id}` | `updateProduct` | @Parameter(description = "商品ID", required = true) @PathVariable Integer id, @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "商品信息", required = true) @RequestBod | `ResponseEntity<ApiResponse<Product>>` | 1154 |
| PUT | `/api/admin/products/{id}/status` | `updateProductStatus` | @Parameter(description = "商品ID", required = true) @PathVariable Integer id, @io.swagger.v3.oas.annotations.parameters.RequestBody( description = "状态更新请求，包含目标状态", content = @Content | `ResponseEntity<ApiResponse<Product>>` | 1186 |
| DELETE | `/api/admin/products/{id}` | `deleteProduct` | @Parameter(description = "商品ID", required = true) @PathVariable Integer id, HttpSession session | `ResponseEntity<Void>` | 1228 |
| PUT | `/api/admin/products/batch/status` | `batchUpdateProductStatus` | @io.swagger.v3.oas.annotations.parameters.RequestBody( description = "批量更新请求，包含商品ID列表和目标状态", content = @Content(schema = @Schema(example = "{\"ids\": [1, 2, 3], \"status\": \"enabl | `ResponseEntity<ApiResponse<Map<String, Integer>>>` | 1250 |
| DELETE | `/api/admin/products/batch` | `batchDeleteProducts` | @io.swagger.v3.oas.annotations.parameters.RequestBody( description = "批量删除请求，包含商品ID列表", content = @Content(schema = @Schema(example = "{\"ids\": [1, 2, 3]}")) ) @RequestBody Map<St | `ResponseEntity<ApiResponse<Map<String, Integer>>>` | 1299 |
| GET | `/api/admin/services` | `getServices` | @Parameter(description = "页码，从0开始") @RequestParam(defaultValue = "0") int page, @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") int pageSize, @Parameter(descrip | `ResponseEntity<ApiResponse<PageResponse<com.petshop.entity.PetService>>>` | 1336 |
| PUT | `/api/admin/services/{id}/status` | `updateServiceStatus` | @Parameter(description = "服务ID", required = true) @PathVariable Integer id, @io.swagger.v3.oas.annotations.parameters.RequestBody( description = "状态更新请求，包含目标状态", content = @Content | `ResponseEntity<ApiResponse<com.petshop.entity.PetService>>` | 1374 |
| DELETE | `/api/admin/services/{id}` | `deleteService` | @Parameter(description = "服务ID", required = true) @PathVariable Integer id, HttpSession session | `ResponseEntity<Void>` | 1416 |
| PUT | `/api/admin/services/batch/status` | `batchUpdateServiceStatus` | @io.swagger.v3.oas.annotations.parameters.RequestBody( description = "批量更新请求，包含服务ID列表和目标状态", content = @Content(schema = @Schema(example = "{\"ids\": [1, 2, 3], \"status\": \"enabl | `ResponseEntity<ApiResponse<Map<String, Integer>>>` | 1438 |
| DELETE | `/api/admin/services/batch` | `batchDeleteServices` | @io.swagger.v3.oas.annotations.parameters.RequestBody( description = "批量删除请求，包含服务ID列表", content = @Content(schema = @Schema(example = "{\"ids\": [1, 2, 3]}")) ) @RequestBody Map<St | `ResponseEntity<ApiResponse<Map<String, Integer>>>` | 1495 |
| GET | `/api/admin/reviews` | `getReviews` | @Parameter(description = "页码，从0开始") @RequestParam(defaultValue = "0") int page, @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") int pageSize, @Parameter(descrip | `ResponseEntity<ApiResponse<PageResponse<Review>>>` | 1538 |
| GET | `/api/admin/reviews/pending` | `getPendingReviews` | @Parameter(description = "页码，从0开始") @RequestParam(defaultValue = "0") int page, @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") int pageSize, @Parameter(descrip | `ResponseEntity<ApiResponse<PageResponse<Review>>>` | 1579 |
| PUT | `/api/admin/reviews/{id}/audit` | `auditReview` | @Parameter(description = "评价ID", required = true) @PathVariable Integer id, @io.swagger.v3.oas.annotations.parameters.RequestBody( description = "审核请求，包含审核状态和原因", content = @Conten | `ResponseEntity<ApiResponse<Review>>` | 1610 |
| DELETE | `/api/admin/reviews/{id}` | `deleteReview` | @Parameter(description = "评价ID", required = true) @PathVariable Integer id, HttpSession session | `ResponseEntity<Void>` | 1647 |
| PUT | `/api/admin/reviews/{id}/approve` | `approveReview` | @Parameter(description = "评价ID", required = true) @PathVariable Integer id, HttpSession session | `ResponseEntity<ApiResponse<Review>>` | 1669 |
| PUT | `/api/admin/reviews/{id}/violation` | `markReviewViolation` | @Parameter(description = "评价ID", required = true) @PathVariable Integer id, HttpSession session | `ResponseEntity<ApiResponse<Review>>` | 1694 |
| PUT | `/api/admin/reviews/batch/status` | `batchUpdateReviewStatus` | @io.swagger.v3.oas.annotations.parameters.RequestBody( description = "批量更新请求，包含评价ID列表和目标状态", content = @Content(schema = @Schema(example = "{\"ids\": [1, 2, 3], \"status\": \"appro | `ResponseEntity<ApiResponse<Map<String, Integer>>>` | 1719 |
| DELETE | `/api/admin/reviews/batch` | `batchDeleteReviews` | @io.swagger.v3.oas.annotations.parameters.RequestBody( description = "批量删除请求，包含评价ID列表", content = @Content(schema = @Schema(example = "{\"ids\": [1, 2, 3]}")) ) @RequestBody Map<St | `ResponseEntity<ApiResponse<Map<String, Integer>>>` | 1762 |
| GET | `/api/admin/system/config` | `getSystemConfig` | HttpSession session | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 1798 |
| PUT | `/api/admin/system/config` | `updateSystemConfig` | @io.swagger.v3.oas.annotations.parameters.RequestBody( description = "系统配置信息", content = @Content(schema = @Schema(example = "{\"siteName\": \"宠物家园\", \"contactEmail\": \"support@p | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 1836 |
| GET | `/api/admin/activities` | `getActivities` | @Parameter(description = "页码，从0开始") @RequestParam(defaultValue = "0") int page, @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") int pageSize, @Parameter(descrip | `ResponseEntity<ApiResponse<PageResponse<Activity>>>` | 1913 |
| POST | `/api/admin/activities` | `createActivity` | @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "活动信息", required = true) @RequestBody Activity activity, HttpSession session | `ResponseEntity<ApiResponse<Activity>>` | 1969 |
| PUT | `/api/admin/activities/{id}` | `updateActivity` | @Parameter(description = "活动ID", required = true) @PathVariable Integer id, @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "活动信息", required = true) @RequestBod | `ResponseEntity<ApiResponse<Activity>>` | 1995 |
| DELETE | `/api/admin/activities/{id}` | `deleteActivity` | @Parameter(description = "活动ID", required = true) @PathVariable Integer id, HttpSession session | `ResponseEntity<Void>` | 2027 |
| PUT | `/api/admin/activities/{id}/status` | `updateActivityStatus` | @Parameter(description = "活动ID", required = true) @PathVariable Integer id, @io.swagger.v3.oas.annotations.parameters.RequestBody( description = "状态更新请求，包含目标状态", content = @Content | `ResponseEntity<ApiResponse<Activity>>` | 2050 |
| GET | `/api/admin/shops/pending` | `getPendingShops` | @Parameter(description = "页码，从0开始") @RequestParam(defaultValue = "0") int page, @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") int pageSize, @Parameter(descrip | `ResponseEntity<ApiResponse<PageResponse<Merchant>>>` | 2095 |
| PUT | `/api/admin/shops/{id}/audit` | `auditShop` | @Parameter(description = "店铺ID", required = true) @PathVariable Integer id, @io.swagger.v3.oas.annotations.parameters.RequestBody( description = "审核请求，包含审核状态和原因", content = @Conten | `ResponseEntity<ApiResponse<Merchant>>` | 2126 |
| GET | `/api/admin/tasks` | `getTasks` | @Parameter(description = "页码，从0开始") @RequestParam(defaultValue = "0") int page, @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") int pageSize, @Parameter(descrip | `ResponseEntity<ApiResponse<PageResponse<ScheduledTask>>>` | 2162 |
| POST | `/api/admin/tasks` | `createTask` | @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "任务信息", required = true) @RequestBody ScheduledTask task, HttpSession session | `ResponseEntity<ApiResponse<ScheduledTask>>` | 2194 |
| PUT | `/api/admin/tasks/{id}` | `updateTask` | @Parameter(description = "任务ID", required = true) @PathVariable Integer id, @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "任务信息", required = true) @RequestBod | `ResponseEntity<ApiResponse<ScheduledTask>>` | 2225 |
| DELETE | `/api/admin/tasks/{id}` | `deleteTask` | @Parameter(description = "任务ID", required = true) @PathVariable Integer id, HttpSession session | `ResponseEntity<Void>` | 2257 |
| POST | `/api/admin/tasks/{id}/execute` | `executeTask` | @Parameter(description = "任务ID", required = true) @PathVariable Integer id, HttpSession session | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 2280 |
| GET | `/api/admin/roles` | `getRoles` | @Parameter(description = "页码，从1开始") @RequestParam(defaultValue = "1") int page, @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") int pageSize, HttpSession sessio | `ResponseEntity<ApiResponse<PageResponse<Role>>>` | 2312 |
| POST | `/api/admin/roles` | `addRole` | @RequestBody RoleRequest request, HttpSession session | `ResponseEntity<ApiResponse<Role>>` | 2341 |
| PUT | `/api/admin/roles/{id}` | `updateRole` | @Parameter(description = "角色ID", required = true) @PathVariable Integer id, @RequestBody RoleRequest request, HttpSession session | `ResponseEntity<ApiResponse<Role>>` | 2366 |
| DELETE | `/api/admin/roles/{id}` | `deleteRole` | @Parameter(description = "角色ID", required = true) @PathVariable Integer id, HttpSession session | `ResponseEntity<ApiResponse<Void>>` | 2397 |
| GET | `/api/admin/permissions` | `getPermissions` | HttpSession session | `ResponseEntity<ApiResponse<List<Permission>>>` | 2421 |
| GET | `/api/admin/operation-logs` | `getOperationLogs` | @Parameter(description = "页码，从1开始") @RequestParam(defaultValue = "1") int page, @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") int pageSize, @Parameter(descrip | `ResponseEntity<ApiResponse<PageResponse<OperationLog>>>` | 2437 |
| DELETE | `/api/admin/operation-logs/{id}` | `deleteOperationLog` | @Parameter(description = "日志ID", required = true) @PathVariable Integer id, HttpSession session | `ResponseEntity<ApiResponse<Void>>` | 2485 |
| DELETE | `/api/admin/operation-logs` | `clearOperationLogs` | HttpSession session | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 2509 |
| GET | `/api/admin/reviews/audit` | `getAuditReviews` | @Parameter(description = "页码，从0开始") @RequestParam(defaultValue = "0") int page, @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") int pageSize, @Parameter(descrip | `ResponseEntity<ApiResponse<PageResponse<Review>>>` | 2527 |
| GET | `/api/admin/no-show-records` | `getAllNoShowRecords` | @Parameter(description = "页码，从1开始") @RequestParam(defaultValue = "1") int page, @Parameter(description = "每页数量") @RequestParam(defaultValue = "20") int size, HttpSession session | `ResponseEntity<ApiResponse<PageResponse<NoShowRecordDTO>>>` | 2559 |
| GET | `/api/admin/no-show-records/user/{userId}` | `getUserNoShowRecords` | @Parameter(description = "用户ID") @PathVariable Integer userId, @Parameter(description = "页码，从1开始") @RequestParam(defaultValue = "1") int page, @Parameter(description = "每页数量") @Req | `ResponseEntity<ApiResponse<PageResponse<NoShowRecordDTO>>>` | 2615 |
| GET | `/api/admin/user-bans` | `getAllActiveBans` | @Parameter(description = "页码，从1开始") @RequestParam(defaultValue = "1") int page, @Parameter(description = "每页数量") @RequestParam(defaultValue = "20") int size, HttpSession session | `ResponseEntity<ApiResponse<PageResponse<UserBanDTO>>>` | 2672 |
| POST | `/api/admin/user-bans` | `manualBan` | @Parameter(description = "用户ID") @RequestParam Integer userId, @Parameter(description = "封禁天数") @RequestParam int days, @Parameter(description = "封禁原因") @RequestParam String reason | `ResponseEntity<ApiResponse<UserBanDTO>>` | 2725 |
| DELETE | `/api/admin/user-bans/{id}` | `unban` | @Parameter(description = "封禁记录ID") @PathVariable Integer id, HttpSession session | `ResponseEntity<ApiResponse<Void>>` | 2765 |
| GET | `/api/admin/user-bans/check/{userId}` | `checkBanStatus` | @Parameter(description = "用户ID") @PathVariable Integer userId, HttpSession session | `ResponseEntity<ApiResponse<BanStatusDTO>>` | 2788 |
| GET | `/api/admin/service-categories/by-type/{type}` | `getServiceCategoriesByType` | @Parameter(description = "服务类型：grooming/medical/boarding/training/transportation/funeral/other", required = true) @PathVariable String type, HttpSession session | `ResponseEntity<ApiResponse<List<ServiceCategory>>>` | 2812 |
| POST | `/api/admin/service-categories/batch-import` | `batchImportServices` | @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "服务列表", required = true) @RequestBody List<Map<String, Object>> services, HttpSession session | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 2850 |
### controller/api/ConfigCenterController.java (9)
| POST | `/api/v1/configs` | `createConfig` | @Valid @RequestBody ConfigItemRequest request | `ResponseEntity<ApiResponse<ConfigCenterDTO>>` | 26 |
| PUT | `/api/v1/configs/{id}` | `updateConfig` | @PathVariable Long id, @Valid @RequestBody ConfigItemRequest request | `ResponseEntity<ApiResponse<ConfigCenterDTO>>` | 38 |
| GET | `/api/v1/configs/{key}` | `getConfig` | @PathVariable String key | `ResponseEntity<ApiResponse<ConfigCenterDTO>>` | 52 |
| GET | `/api/v1/configs/{key}/value` | `getConfigValue` | @PathVariable String key | `ResponseEntity<ApiResponse<String>>` | 62 |
| GET | `/api/v1/configs/{id}/history` | `getConfigHistory` | @PathVariable Long id | `ResponseEntity<ApiResponse<List<ConfigHistoryDTO>>>` | 72 |
| DELETE | `/api/v1/configs/{id}` | `deleteConfig` | @PathVariable Long id | `ResponseEntity<ApiResponse<Boolean>>` | 78 |
| GET | `/api/v1/configs/module/{module}` | `getConfigsByModule` | @PathVariable String module | `ResponseEntity<ApiResponse<List<ConfigCenterDTO>>>` | 95 |
| POST | `/api/v1/configs/query` | `queryConfigs` | @RequestBody ConfigQueryRequest request | `ResponseEntity<ApiResponse<Page<ConfigCenterDTO>>>` | 101 |
| GET | `/api/v1/configs/detail/{id}` | `getConfigById` | @PathVariable Long id | `ResponseEntity<ApiResponse<ConfigCenterDTO>>` | 107 |
### controller/api/admin/CategoryAccessRuleController.java (13)
| GET | `/api/admin/category-access-rules` | `getRules` |  | `ResponseEntity<ApiResponse<List<CategoryAccessRuleDTO>>>` | 27 |
| GET | `/api/admin/category-access-rules/category/{categoryId}` | `getRulesByCategory` | @PathVariable Integer categoryId, @RequestParam String categoryType | `ResponseEntity<ApiResponse<List<CategoryAccessRuleDTO>>>` | 35 |
| GET | `/api/admin/category-access-rules/by-type/{categoryType}` | `getRulesByType` | @PathVariable String categoryType | `ResponseEntity<ApiResponse<List<CategoryAccessRuleDTO>>>` | 45 |
| POST | `/api/admin/category-access-rules` | `createRule` | @RequestBody @Valid CategoryAccessRuleCreateRequest request | `ResponseEntity<ApiResponse<CategoryAccessRuleDTO>>` | 54 |
| PUT | `/api/admin/category-access-rules/{id}` | `updateRule` | @PathVariable Integer id, @RequestBody @Valid CategoryAccessRuleUpdateRequest request | `ResponseEntity<ApiResponse<CategoryAccessRuleDTO>>` | 63 |
| DELETE | `/api/admin/category-access-rules/{id}` | `deleteRule` | @PathVariable Integer id | `ResponseEntity<ApiResponse<Boolean>>` | 73 |
| PUT | `/api/admin/category-access-rules/{id}/toggle` | `toggleRuleStatus` | @PathVariable Integer id | `ResponseEntity<ApiResponse<CategoryAccessRuleDTO>>` | 81 |
| DELETE | `/api/admin/category-access-rules/batch` | `batchDelete` | @RequestBody List<Integer> ids | `ResponseEntity<ApiResponse<Boolean>>` | 90 |
| PUT | `/api/admin/category-access-rules/batch/enable` | `batchEnable` | @RequestBody List<Integer> ids | `ResponseEntity<ApiResponse<Integer>>` | 98 |
| PUT | `/api/admin/category-access-rules/batch/disable` | `batchDisable` | @RequestBody List<Integer> ids | `ResponseEntity<ApiResponse<Integer>>` | 106 |
| POST | `/api/admin/category-access-rules/validate` | `validateQualification` | @RequestBody @Valid QualificationValidationRequest request | `ResponseEntity<ApiResponse<QualificationValidationResult>>` | 114 |
| GET | `/api/admin/category-access-rules/statistics` | `getStatistics` |  | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 124 |
| GET | `/api/admin/category-access-rules/{id}` | `getRuleDetail` | @PathVariable Integer id | `ResponseEntity<ApiResponse<CategoryAccessRuleDTO>>` | 132 |
### controller/api/admin/CategoryOperationLogController.java (5)
| GET | `/api/admin/category-logs` | `getLogs` | @RequestParam(required = false) @Parameter(description = "操作人 ID") Integer operatorId, @RequestParam(required = false) @Parameter(description = "操作人类型（admin/merchant）") String oper | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 38 |
| GET | `/api/admin/category-logs/{id}` | `getLogDetail` | @PathVariable @Parameter(description = "日志 ID") Integer id | `ResponseEntity<ApiResponse<CategoryOperationLogDTO>>` | 97 |
| GET | `/api/admin/category-logs/export` | `exportLogs` | @RequestParam(required = false) @Parameter(description = "操作人 ID") Integer operatorId, @RequestParam(required = false) @Parameter(description = "操作人类型（admin/merchant）") String oper | `ResponseEntity<byte[]>` | 112 |
| GET | `/api/admin/category-logs/target/{targetType}/{targetId}` | `getLogsByTarget` | @PathVariable @Parameter(description = "目标类型") String targetType, @PathVariable @Parameter(description = "目标 ID") Integer targetId | `ResponseEntity<ApiResponse<List<CategoryOperationLogDTO>>>` | 149 |
| GET | `/api/admin/category-logs/operator/{operatorType}/{operatorId}` | `getLogsByOperator` | @PathVariable @Parameter(description = "操作人类型") String operatorType, @PathVariable @Parameter(description = "操作人 ID") Integer operatorId | `ResponseEntity<ApiResponse<List<CategoryOperationLogDTO>>>` | 176 |
### controller/api/admin/DataStatisticsController.java (16)
| GET | `/api/admin/data/overview` | `getOverview` |  | `ResponseEntity<DataOverviewDTO>` | 52 |
| GET | `/api/admin/data/revenue` | `getRevenueStats` | @Parameter(description = "开始日期 (yyyy-MM-dd)") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @Parameter(description = "结束日期 (yyyy-MM-dd)") @RequestParam | `ResponseEntity<RevenueStatsDTO>` | 65 |
| GET | `/api/admin/data/orders` | `getOrderStats` | @Parameter(description = "开始日期 (yyyy-MM-dd)") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @Parameter(description = "结束日期 (yyyy-MM-dd)") @RequestParam | `ResponseEntity<OrderStatsDTO>` | 82 |
| GET | `/api/admin/data/users` | `getUserStats` | @Parameter(description = "开始日期 (yyyy-MM-dd)") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @Parameter(description = "结束日期 (yyyy-MM-dd)") @RequestParam | `ResponseEntity<UserStatsDTO>` | 99 |
| GET | `/api/admin/data/shops` | `getShopStats` | @Parameter(description = "开始日期 (yyyy-MM-dd)") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @Parameter(description = "结束日期 (yyyy-MM-dd)") @RequestParam | `ResponseEntity<ShopStatsDTO>` | 116 |
| GET | `/api/admin/data/products` | `getProductStats` | @Parameter(description = "开始日期 (yyyy-MM-dd)") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate, @Parameter(description = "结束日期 (yyyy-MM-dd)") @RequestParam | `ResponseEntity<ProductStatsDTO>` | 133 |
| POST | `/api/admin/data/export` | `exportData` | @RequestBody DataExportRequest request | `ResponseEntity<DataExportResponse>` | 150 |
| GET | `/api/admin/data/warnings` | `getWarnings` | @Parameter(description = "预警状态：pending/processing/resolved/ignored") @RequestParam(required = false) String status, @Parameter(description = "预警级别：low/medium/high/critical") @Reque | `ResponseEntity<List<DataWarningDTO>>` | 163 |
| PUT | `/api/admin/data/warnings/{id}/handle` | `handleWarning` | @Parameter(description = "预警 ID") @PathVariable Long id, @Parameter(description = "处理人") @RequestParam String handler, @Parameter(description = "处理备注") @RequestParam(required = fal | `ResponseEntity<Boolean>` | 180 |
| GET | `/api/admin/data/warnings/rules` | `getWarningRules` |  | `ResponseEntity<List<WarningRuleDTO>>` | 196 |
| PUT | `/api/admin/data/warnings/rules` | `updateWarningRule` | @RequestBody WarningRuleDTO rule | `ResponseEntity<Boolean>` | 209 |
| POST | `/api/admin/data/check/revenue` | `checkRevenueAnomaly` |  | `ResponseEntity<Void>` | 222 |
| POST | `/api/admin/data/check/orders` | `checkOrderAnomaly` |  | `ResponseEntity<Void>` | 235 |
| POST | `/api/admin/data/check/users` | `checkUserAnomaly` |  | `ResponseEntity<Void>` | 248 |
| POST | `/api/admin/data/check/shops` | `checkShopAnomaly` |  | `ResponseEntity<Void>` | 261 |
| POST | `/api/admin/data/check/products` | `checkProductAnomaly` |  | `ResponseEntity<Void>` | 274 |
### controller/api/admin/OperationController.java (25)
| GET | `/api/admin/operation/users` | `getUsers` | @RequestParam(required = false) @Parameter(description = "关键字（用户名/姓名/员工编号/邮箱）") String keyword, @RequestParam(required = false) @Parameter(description = "部门") String department, @R | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 46 |
| POST | `/api/admin/operation/users` | `createUser` | @Valid @RequestBody @Parameter(description = "运营人员创建请求") OperationUserCreateRequest request | `ResponseEntity<ApiResponse<Integer>>` | 67 |
| PUT | `/api/admin/operation/users/{id}` | `updateUser` | @PathVariable @Parameter(description = "运营人员 ID") Integer id, @Valid @RequestBody @Parameter(description = "运营人员更新请求") OperationUserUpdateRequest request | `ResponseEntity<ApiResponse<OperationUserDTO>>` | 77 |
| DELETE | `/api/admin/operation/users/{id}` | `deleteUser` | @PathVariable @Parameter(description = "运营人员 ID") Integer id | `ResponseEntity<ApiResponse<Boolean>>` | 92 |
| PUT | `/api/admin/operation/users/{id}/status` | `updateUserStatus` | @PathVariable @Parameter(description = "运营人员 ID") Integer id, @Valid @RequestBody @Parameter(description = "状态更新请求") OperationUserStatusUpdateRequest request | `ResponseEntity<ApiResponse<OperationUserDTO>>` | 101 |
| GET | `/api/admin/operation/roles` | `getRoles` | @RequestParam(required = false) @Parameter(description = "关键字") String keyword, @RequestParam(required = false) @Parameter(description = "状态") String status, @RequestParam(defaultV | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 117 |
| POST | `/api/admin/operation/roles` | `createRole` | @Valid @RequestBody @Parameter(description = "角色创建请求") OperationRoleCreateRequest request | `ResponseEntity<ApiResponse<Integer>>` | 137 |
| PUT | `/api/admin/operation/roles/{id}` | `updateRole` | @PathVariable @Parameter(description = "角色 ID") Integer id, @Valid @RequestBody @Parameter(description = "角色更新请求") OperationRoleUpdateRequest request | `ResponseEntity<ApiResponse<OperationRoleDTO>>` | 150 |
| DELETE | `/api/admin/operation/roles/{id}` | `deleteRole` | @PathVariable @Parameter(description = "角色 ID") Integer id | `ResponseEntity<ApiResponse<Boolean>>` | 167 |
| PUT | `/api/admin/operation/roles/{id}/permissions` | `updateRolePermissions` | @PathVariable @Parameter(description = "角色 ID") Integer id, @Valid @RequestBody @Parameter(description = "权限配置请求") OperationRolePermissionsRequest request | `ResponseEntity<ApiResponse<Boolean>>` | 176 |
| GET | `/api/admin/operation/permissions` | `getAllPermissions` |  | `ResponseEntity<ApiResponse<List<OperationPermissionDTO>>>` | 186 |
| GET | `/api/admin/operation/attendance` | `getAttendances` | @RequestParam(required = false) @Parameter(description = "用户 ID") Integer userId, @RequestParam(required = false) @Parameter(description = "开始日期") String startDate, @RequestParam(r | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 203 |
| POST | `/api/admin/operation/attendance/clock` | `clock` | @Valid @RequestBody @Parameter(description = "打卡请求") OperationAttendanceClockRequest request | `ResponseEntity<ApiResponse<OperationAttendanceDTO>>` | 231 |
| GET | `/api/admin/operation/attendance/stats` | `getAttendanceStats` | @RequestParam(required = false) @Parameter(description = "用户 ID") Integer userId, @RequestParam @Parameter(description = "开始日期") String startDate, @RequestParam @Parameter(descript | `ResponseEntity<ApiResponse<OperationAttendanceService.AttendanceStats>>` | 246 |
| GET | `/api/admin/operation/salary` | `getSalaries` | @RequestParam(required = false) @Parameter(description = "用户 ID") Integer userId, @RequestParam(required = false) @Parameter(description = "薪资月份") String salaryMonth, @RequestParam | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 265 |
| POST | `/api/admin/operation/salary/calculate` | `calculateSalary` | @Valid @RequestBody @Parameter(description = "薪资计算请求") OperationSalaryCalculateRequest request | `ResponseEntity<ApiResponse<OperationSalaryDTO>>` | 289 |
| PUT | `/api/admin/operation/salary/settings` | `updateSalarySettings` | @Valid @RequestBody @Parameter(description = "薪资设置请求") OperationSalarySettingsRequest request, @RequestParam @Parameter(description = "用户 ID") Integer userId, @RequestParam @Parame | `ResponseEntity<ApiResponse<OperationSalaryDTO>>` | 302 |
| PUT | `/api/admin/operation/salary/{id}/pay` | `paySalary` | @PathVariable @Parameter(description = "薪资 ID") Integer id | `ResponseEntity<ApiResponse<OperationSalaryDTO>>` | 320 |
| GET | `/api/admin/operation/salary/stats` | `getSalaryStats` | @RequestParam(required = false) @Parameter(description = "薪资月份") String salaryMonth | `ResponseEntity<ApiResponse<OperationSalaryService.SalaryStats>>` | 333 |
| GET | `/api/admin/operation/performance` | `getPerformances` | @RequestParam(required = false) @Parameter(description = "用户 ID") Integer userId, @RequestParam(required = false) @Parameter(description = "考核月份") String assessmentMonth, @RequestP | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 344 |
| POST | `/api/admin/operation/performance/evaluate` | `evaluate` | @Valid @RequestBody @Parameter(description = "绩效考核请求") OperationPerformanceEvaluateRequest request | `ResponseEntity<ApiResponse<OperationPerformanceDTO>>` | 371 |
| PUT | `/api/admin/operation/performance/{id}/approve` | `approvePerformance` | @PathVariable @Parameter(description = "绩效 ID") Integer id, @RequestParam(required = false) @Parameter(description = "审批意见") String comment | `ResponseEntity<ApiResponse<OperationPerformanceDTO>>` | 385 |
| GET | `/api/admin/operation/performance/kpi` | `getKpiList` |  | `ResponseEntity<ApiResponse<List<OperationKpiDTO>>>` | 399 |
| PUT | `/api/admin/operation/performance/kpi` | `setKpi` | @Valid @RequestBody @Parameter(description = "KPI 设置请求") OperationKpiSetRequest request | `ResponseEntity<ApiResponse<Boolean>>` | 408 |
| GET | `/api/admin/operation/performance/stats` | `getPerformanceStats` | @RequestParam(required = false) @Parameter(description = "考核月份") String assessmentMonth | `ResponseEntity<ApiResponse<OperationPerformanceService.PerformanceStats>>` | 417 |
### controller/api/admin/OperationUserController.java (2)
| GET | `/api/admin/operation/users/{id}` | `getUserDetail` | @PathVariable @Parameter(description = "运营人员 ID") Integer id | `ResponseEntity<ApiResponse<OperationUserDTO>>` | 39 |
| GET | `/api/admin/operation/users/me` | `getCurrentUser` |  | `ResponseEntity<ApiResponse<OperationUserDTO>>` | 59 |
### controller/api/admin/PlatformInfoController.java (13)
| GET | `/api/admin/platform/info` | `getPlatformInfo` |  | `ResponseEntity<ApiResponse<PlatformInfoDTO>>` | 44 |
| PUT | `/api/admin/platform/info` | `updatePlatformInfo` | @RequestBody @Validated PlatformInfoUpdateRequest request | `ResponseEntity<ApiResponse<PlatformInfoDTO>>` | 52 |
| POST | `/api/admin/platform/logo/upload` | `uploadLogo` | @RequestParam("file") MultipartFile file | `ResponseEntity<ApiResponse<Map<String, String>>>` | 61 |
| PUT | `/api/admin/platform/status` | `updatePlatformStatus` | @RequestBody @Validated PlatformStatusUpdateRequest request | `ResponseEntity<ApiResponse<Boolean>>` | 87 |
| GET | `/api/admin/platform/announcements` | `getAnnouncements` | @RequestParam(required = false) String status | `ResponseEntity<ApiResponse<List<Map<String, Object>>>>` | 96 |
| POST | `/api/admin/platform/announcements` | `createAnnouncement` | @RequestBody @Validated AnnouncementCreateRequest request | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 115 |
| PUT | `/api/admin/platform/announcements/{id}` | `updateAnnouncement` | @PathVariable Integer id, @RequestBody @Validated AnnouncementUpdateRequest request | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 124 |
| DELETE | `/api/admin/platform/announcements/{id}` | `deleteAnnouncement` | @PathVariable Integer id | `ResponseEntity<ApiResponse<Boolean>>` | 134 |
| PUT | `/api/admin/platform/announcements/{id}/pin` | `pinAnnouncement` | @PathVariable Integer id | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 142 |
| PUT | `/api/admin/platform/announcements/{id}/publish` | `publishAnnouncement` | @PathVariable Integer id | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 151 |
| GET | `/api/admin/platform/rules` | `getRules` |  | `ResponseEntity<ApiResponse<List<PlatformRule>>>` | 160 |
| PUT | `/api/admin/platform/rules/{type}` | `updateRule` | @PathVariable String type, @RequestBody @Validated RuleUpdateRequest request | `ResponseEntity<ApiResponse<PlatformRule>>` | 168 |
| PUT | `/api/admin/platform/rules/{type}/publish` | `publishRule` | @PathVariable String type | `ResponseEntity<ApiResponse<PlatformRule>>` | 178 |
### controller/api/admin/PlatformSettingController.java (18)
| GET | `/api/admin/platform/settings` | `getSettings` | HttpSession session | `ResponseEntity<ApiResponse<List<PlatformSettingResponse>>>` | 75 |
| GET | `/api/admin/platform/settings/{id}` | `getSetting` | @PathVariable Integer id, HttpSession session | `ResponseEntity<ApiResponse<PlatformSettingResponse>>` | 84 |
| POST | `/api/admin/platform/settings` | `createSetting` | @Valid @RequestBody PlatformSettingRequest request, HttpSession session | `ResponseEntity<ApiResponse<PlatformSettingResponse>>` | 95 |
| PUT | `/api/admin/platform/settings` | `updateSetting` | @Valid @RequestBody PlatformSettingRequest request, HttpSession session | `ResponseEntity<ApiResponse<PlatformSettingResponse>>` | 106 |
| DELETE | `/api/admin/platform/settings/{id}` | `deleteSetting` | @PathVariable Integer id, HttpSession session | `ResponseEntity<ApiResponse<Void>>` | 121 |
| GET | `/api/admin/platform/pricing-rules` | `getPricingRules` | HttpSession session | `ResponseEntity<ApiResponse<List<PricingRuleResponse>>>` | 132 |
| POST | `/api/admin/platform/pricing-rules` | `createPricingRule` | @Valid @RequestBody PricingRuleRequest request, HttpSession session | `ResponseEntity<ApiResponse<PricingRuleResponse>>` | 141 |
| PUT | `/api/admin/platform/pricing-rules/{id}` | `updatePricingRule` | @PathVariable Integer id, @Valid @RequestBody PricingRuleRequest request, HttpSession session | `ResponseEntity<ApiResponse<PricingRuleResponse>>` | 152 |
| DELETE | `/api/admin/platform/pricing-rules/{id}` | `deletePricingRule` | @PathVariable Integer id, HttpSession session | `ResponseEntity<ApiResponse<Void>>` | 164 |
| PUT | `/api/admin/platform/pricing-rules/batch/status` | `batchUpdatePricingRuleStatus` | @RequestBody BatchStatusUpdateRequest request, HttpSession session | `ResponseEntity<ApiResponse<Integer>>` | 175 |
| GET | `/api/admin/platform/promotion-rules` | `getPromotionRules` | HttpSession session | `ResponseEntity<ApiResponse<List<PromotionRuleResponse>>>` | 186 |
| POST | `/api/admin/platform/promotion-rules` | `createPromotionRule` | @Valid @RequestBody PromotionRuleRequest request, HttpSession session | `ResponseEntity<ApiResponse<PromotionRuleResponse>>` | 195 |
| PUT | `/api/admin/platform/promotion-rules/{id}` | `updatePromotionRule` | @PathVariable Integer id, @Valid @RequestBody PromotionRuleRequest request, HttpSession session | `ResponseEntity<ApiResponse<PromotionRuleResponse>>` | 206 |
| DELETE | `/api/admin/platform/promotion-rules/{id}` | `deletePromotionRule` | @PathVariable Integer id, HttpSession session | `ResponseEntity<ApiResponse<Void>>` | 218 |
| GET | `/api/admin/platform/appointment-rules` | `getAppointmentRules` | HttpSession session | `ResponseEntity<ApiResponse<List<AppointmentRuleResponse>>>` | 229 |
| PUT | `/api/admin/platform/appointment-rules` | `updateAppointmentRule` | @RequestBody AppointmentRuleRequest request, HttpSession session | `ResponseEntity<ApiResponse<AppointmentRuleResponse>>` | 238 |
| GET | `/api/admin/platform/transaction-rules` | `getTransactionRules` | HttpSession session | `ResponseEntity<ApiResponse<List<TransactionRuleResponse>>>` | 253 |
| PUT | `/api/admin/platform/transaction-rules` | `updateTransactionRule` | @RequestBody TransactionRuleRequest request, HttpSession session | `ResponseEntity<ApiResponse<TransactionRuleResponse>>` | 262 |
### controller/api/admin/ServiceCategoryController.java (6)
| GET | `/api/admin/service-categories/{id}/children` | `getChildren` | @PathVariable @Parameter(description = "父类目 ID") Integer id, @RequestParam(required = false, defaultValue = "false") @Parameter(description = "是否懒加载") boolean lazy | `ResponseEntity<ApiResponse<List<ServiceCategoryDTO>>>` | 36 |
| PUT | `/api/admin/service-categories/{id}/sort` | `updateSort` | @PathVariable @Parameter(description = "类目 ID") Integer id, @RequestParam @Parameter(description = "排序值") Integer sortOrder | `ResponseEntity<ApiResponse<Boolean>>` | 56 |
| PUT | `/api/admin/service-categories/{id}/move` | `moveCategory` | @PathVariable @Parameter(description = "类目 ID") Integer id, @Validated @RequestBody @Parameter(description = "移动类目请求") MoveCategoryDTO request | `ResponseEntity<ApiResponse<Boolean>>` | 73 |
| GET | `/api/admin/service-categories/{id}/services` | `getServicesByCategory` | @PathVariable @Parameter(description = "类目 ID") Integer id | `ResponseEntity<ApiResponse<List<ServiceCategory>>>` | 90 |
| POST | `/api/admin/service-categories/import` | `importCategories` | @RequestParam @Parameter(description = "导入文件") MultipartFile file | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 106 |
| GET | `/api/admin/service-categories/export` | `exportCategories` |  | `ResponseEntity<ApiResponse<List<Map<String, Object>>>>` | 128 |
### controller/api/admin/ServiceTemplateController.java (10)
| GET | `/api/admin/service-templates` | `getTemplates` | @RequestParam(required = false) @Parameter(description = "关键字（模板名称/描述）") String keyword, @RequestParam(required = false) @Parameter(description = "类目 ID") Integer categoryId, @Requ | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 29 |
| GET | `/api/admin/service-templates/{id}` | `getTemplate` | @PathVariable @Parameter(description = "模板 ID") Integer id | `ResponseEntity<ApiResponse<ServiceTemplateDTO>>` | 46 |
| POST | `/api/admin/service-templates` | `createTemplate` | @Valid @RequestBody @Parameter(description = "服务模板创建请求") ServiceTemplateCreateRequest request | `ResponseEntity<ApiResponse<ServiceTemplateDTO>>` | 56 |
| PUT | `/api/admin/service-templates/{id}` | `updateTemplate` | @PathVariable @Parameter(description = "模板 ID") Integer id, @Valid @RequestBody @Parameter(description = "服务模板更新请求") ServiceTemplateUpdateRequest request | `ResponseEntity<ApiResponse<ServiceTemplateDTO>>` | 66 |
| DELETE | `/api/admin/service-templates/{id}` | `deleteTemplate` | @PathVariable @Parameter(description = "模板 ID") Integer id | `ResponseEntity<ApiResponse<Boolean>>` | 77 |
| POST | `/api/admin/service-templates/{id}/copy` | `copyTemplate` | @PathVariable @Parameter(description = "模板 ID") Integer id, @Valid @RequestBody @Parameter(description = "复制请求") ServiceTemplateCopyRequest request | `ResponseEntity<ApiResponse<ServiceTemplateDTO>>` | 87 |
| PUT | `/api/admin/service-templates/{id}/toggle` | `toggleTemplateStatus` | @PathVariable @Parameter(description = "模板 ID") Integer id | `ResponseEntity<ApiResponse<ServiceTemplateDTO>>` | 98 |
| GET | `/api/admin/service-templates/{id}/usage-stats` | `getUsageStats` | @PathVariable @Parameter(description = "模板 ID") Integer id | `ResponseEntity<ApiResponse<ServiceTemplateUsageStats>>` | 109 |
| GET | `/api/merchant/service-templates/available` | `getAvailableTemplates` |  | `ResponseEntity<ApiResponse<List<ServiceTemplateDTO>>>` | 119 |
| POST | `/api/merchant/service-templates/{id}/apply` | `applyTemplate` | @PathVariable @Parameter(description = "模板 ID") Integer id, @Valid @RequestBody(required = false) @Parameter(description = "应用请求") ServiceTemplateApplyRequest request | `ResponseEntity<ApiResponse<ServiceTemplateDTO>>` | 128 |

### 1.2 关联 Java 控制器（Go `monitor_handler.go` 的真实上游，11 个端点）

### controller/MonitoringController.java (11)
| POST | `/api/v1/monitoring/alerts` | `createAlert` | @Parameter(description = "告警创建请求") @Valid @RequestBody AlertCreateRequest request | `ResponseEntity<ApiResponse<Long>>` | 28 |
| POST | `/api/v1/monitoring/health` | `checkServiceHealth` | @Parameter(description = "健康检查请求") @Valid @RequestBody HealthCheckRequest request | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 36 |
| POST | `/api/v1/monitoring/anomaly` | `detectAnomaly` | @Parameter(description = "指标类型") @RequestParam String metricType, @Parameter(description = "阈值") @RequestParam Double threshold | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 44 |
| GET | `/api/v1/monitoring/alerts/status/{status}` | `getAlertsByStatus` | @Parameter(description = "告警状态") @PathVariable String status | `ResponseEntity<ApiResponse<List<MonitoringAlert>>>` | 53 |
| GET | `/api/v1/monitoring/alerts/{alertId}` | `getAlertById` | @Parameter(description = "告警ID") @PathVariable Long alertId | `ResponseEntity<ApiResponse<MonitoringAlert>>` | 61 |
| POST | `/api/v1/monitoring/alerts/{alertId}/notify` | `sendAlertNotification` | @Parameter(description = "告警ID") @PathVariable Long alertId | `ResponseEntity<ApiResponse<Boolean>>` | 69 |
| POST | `/api/v1/monitoring/alerts/{alertId}/handle` | `handleAlert` | @Parameter(description = "告警ID") @PathVariable Long alertId, @Parameter(description = "处理人ID") @RequestParam Long handlerId, @Parameter(description = "处理人姓名") @RequestParam(require | `ResponseEntity<ApiResponse<Boolean>>` | 77 |
| POST | `/api/v1/monitoring/alerts/{alertId}/ignore` | `ignoreAlert` | @Parameter(description = "告警ID") @PathVariable Long alertId, @Parameter(description = "处理人ID") @RequestParam Long handlerId, @Parameter(description = "处理人姓名") @RequestParam(require | `ResponseEntity<ApiResponse<Boolean>>` | 89 |
| GET | `/api/v1/monitoring/alerts/statistics` | `getAlertStatistics` |  | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 100 |
| GET | `/api/v1/monitoring/alerts/service/{serviceName}` | `getAlertsByServiceName` | @Parameter(description = "服务名称") @PathVariable String serviceName | `ResponseEntity<ApiResponse<List<MonitoringAlert>>>` | 107 |
| GET | `/api/v1/monitoring/alerts/level/{alertLevel}` | `getAlertsByAlertLevel` | @Parameter(description = "告警级别") @PathVariable String alertLevel | `ResponseEntity<ApiResponse<List<MonitoringAlert>>>` | 115 |

### 1.3 内部业务方法：指定清单 48 个服务类（350 个方法，按类列完整清单）

### service/api/ApiApplicationService.java (0)
### service/api/ApiCallLogService.java (0)
### service/api/ApiGatewayService.java (0)
### service/api/ApiKeyService.java (0)
### service/api/ApiPermissionService.java (0)
### service/api/SdkVersionService.java (0)
### service/api/WebhookEventService.java (0)
### service/api/WebhookService.java (0)
### service/api/WebhookSubscriptionService.java (0)
### service/api/impl/ApiApplicationServiceImpl.java (7)
| `createApplication` | ApiApplicationRequest request, Integer userId, String ownerType | `ApiApplication` | 28 |
| `auditApplication` | Integer applicationId, ApiApplicationAuditRequest request, Integer auditorId | `ApiApplication` | 61 |
| `getApplicationById` | Integer applicationId | `ApiApplication` | 90 |
| `getApplicationsByOwnerId` | Integer ownerId, String ownerType | `List<ApiApplication>` | 99 |
| `getPendingApplications` |  | `List<ApiApplication>` | 110 |
| `updateApplicationStatus` | Integer applicationId, String status | `boolean` | 118 |
| `getApplicationsByStatus` | String status | `List<ApiApplication>` | 143 |
### service/api/impl/ApiCallLogServiceImpl.java (6)
| `save` | ApiCallLog apiCallLog | `ApiCallLog` | 10 |
| `getById` | Long id | `ApiCallLog` | 15 |
| `getByApiKeyId` | Long apiKeyId | `List<ApiCallLog>` | 20 |
| `getByAccessKey` | String accessKey | `List<ApiCallLog>` | 25 |
| `getRecentLogs` | int limit | `List<ApiCallLog>` | 30 |
| `deleteOldLogs` | int daysToKeep | `void` | 35 |
### service/api/impl/ApiGatewayServiceImpl.java (15)
| `validateApiKey` | String accessKey, String secretKey | `ApiKey` | 15 |
| `validatePermission` | Integer appId, String apiPath, String method | `boolean` | 20 |
| `checkRateLimit` | String accessKey, String apiPath | `boolean` | 25 |
| `logApiAccess` | String accessKey, String apiPath, String method, Integer statusCode, Long responseTime, String ipAddress | `void` | 30 |
| `getApiKeysByAppId` | Integer appId | `List<ApiKey>` | 34 |
| `createApiKey` | Integer appId, String keyName | `ApiKey` | 39 |
| `disableApiKey` | Integer keyId | `boolean` | 44 |
| `enableApiKey` | Integer keyId | `boolean` | 49 |
| `deleteApiKey` | Integer keyId | `boolean` | 54 |
| `getPermissionsByAppId` | Integer appId | `List<ApiPermission>` | 59 |
| `grantPermission` | Integer appId, String apiPath, String apiName, String permissionType | `ApiPermission` | 64 |
| `revokePermission` | Integer permissionId | `boolean` | 69 |
| `updateLastUsedTime` | String accessKey | `void` | 74 |
| `isApiKeyExpired` | String accessKey | `boolean` | 78 |
| `getApiAccessStats` | Integer appId, String startTime, String endTime | `Object` | 83 |
### service/api/impl/ApiKeyServiceImpl.java (8)
| `createApiKey` | ApiKeyCreateDTO dto | `ApiKeyDTO` | 17 |
| `getApiKeyById` | Integer keyId | `ApiKeyDTO` | 22 |
| `getApiKeysByAppId` | Integer appId | `List<ApiKeyDTO>` | 27 |
| `updateApiKeyPermissions` | Integer keyId, String ipWhitelist, Integer dailyLimit, Integer rateLimit | `ApiKeyDTO` | 32 |
| `rotateApiKey` | Integer keyId | `ApiKeyDTO` | 37 |
| `revokeApiKey` | Integer keyId | `boolean` | 42 |
| `validateApiKey` | String accessKey, String secretKey | `boolean` | 47 |
| `getApiKeyByAccessKey` | String accessKey | `ApiKey` | 52 |
### service/api/impl/ApiPermissionServiceImpl.java (4)
| `getPermissionsByAppId` | Integer appId | `List<ApiPermission>` | 15 |
| `grantPermission` | Integer appId, String apiPath, String apiName, String permissionType | `ApiPermission` | 20 |
| `revokePermission` | Integer permissionId | `boolean` | 25 |
| `hasPermission` | Integer appId, String apiPath | `boolean` | 30 |
### service/api/impl/SdkVersionServiceImpl.java (7)
| `publishVersion` | String sdkName, String version, String language, String downloadUrl, String docUrl, String changelog | `SdkVersionDTO` | 16 |
| `getVersionById` | Integer versionId | `SdkVersionDTO` | 22 |
| `getLatestVersion` | String language | `SdkVersionDTO` | 27 |
| `getVersionsByLanguage` | String language | `List<SdkVersionDTO>` | 32 |
| `incrementDownloadCount` | Integer versionId | `boolean` | 37 |
| `markAsLatest` | String language, Integer versionId | `boolean` | 42 |
| `deprecateVersion` | Integer versionId | `boolean` | 47 |
### service/api/impl/WebhookEventServiceImpl.java (6)
| `createEvent` | Integer subscriptionId, String eventType, String eventData | `WebhookEvent` | 15 |
| `getEventById` | Integer eventId | `WebhookEvent` | 20 |
| `getEventsBySubscriptionId` | Integer subscriptionId, Integer limit | `List<WebhookEvent>` | 25 |
| `getFailedEvents` | Integer limit | `List<WebhookEvent>` | 30 |
| `updateEventStatus` | Integer eventId, String status, Integer httpStatus, String responseBody | `boolean` | 35 |
| `incrementRetryCount` | Integer eventId | `boolean` | 40 |
### service/api/impl/WebhookSubscriptionServiceImpl.java (7)
| `createSubscription` | WebhookSubscriptionCreateDTO dto | `WebhookSubscriptionDTO` | 17 |
| `getSubscriptionById` | Integer subscriptionId | `WebhookSubscriptionDTO` | 22 |
| `getSubscriptionsByAppId` | Integer appId | `List<WebhookSubscriptionDTO>` | 27 |
| `getSubscriptionsByEventType` | String eventType | `List<WebhookSubscription>` | 32 |
| `deleteSubscription` | Integer subscriptionId | `boolean` | 37 |
| `enableSubscription` | Integer subscriptionId | `boolean` | 42 |
| `disableSubscription` | Integer subscriptionId | `boolean` | 47 |
### service/currency/CurrencyService.java (0)
### service/currency/impl/CurrencyServiceImpl.java (13)
| `getSupportedCurrencies` |  | `List<CurrencyConfig>` | 18 |
| `getBaseCurrency` |  | `CurrencyConfig` | 23 |
| `switchCurrency` | String currencyCode | `boolean` | 28 |
| `getRate` | String fromCurrency, String toCurrency | `BigDecimal` | 33 |
| `getLiveRate` | String fromCurrency, String toCurrency | `BigDecimal` | 38 |
| `convert` | BigDecimal amount, String fromCurrency, String toCurrency | `BigDecimal` | 43 |
| `format` | BigDecimal amount, String currencyCode | `String` | 48 |
| `updateRate` | String fromCurrency, String toCurrency, BigDecimal rate, String rateSource | `boolean` | 53 |
| `batchUpdateRates` | List<CurrencyRate> rates, String rateSource | `boolean` | 58 |
| `autoUpdateRates` |  | `boolean` | 63 |
| `getRateHistory` | String fromCurrency, String toCurrency, int days | `List<CurrencyRate>` | 68 |
| `getCurrencyConfig` | String currencyCode | `CurrencyConfig` | 73 |
| `getRegionDefaultCurrency` | String regionCode | `CurrencyConfig` | 78 |
### service/i18n/I18nService.java (0)
### service/i18n/impl/I18nServiceImpl.java (12)
| `getSupportedLanguages` |  | `List<I18nLanguage>` | 19 |
| `getDefaultLanguage` |  | `I18nLanguage` | 24 |
| `switchLanguage` | String languageCode | `boolean` | 29 |
| `getContent` | String entityType, Long entityId, String fieldName, String languageCode | `String` | 34 |
| `getEntityContent` | String entityType, Long entityId, String languageCode | `Map<String, String>` | 39 |
| `saveContent` | String entityType, Long entityId, String fieldName, String languageCode, String content | `boolean` | 44 |
| `batchSaveContent` | String entityType, Long entityId, Map<String, String> contents, String languageCode | `boolean` | 49 |
| `translate` | String text, String sourceLanguage, String targetLanguage | `String` | 54 |
| `findFromMemory` | String sourceText, String sourceLanguage, String targetLanguage | `String` | 59 |
| `saveToMemory` | String sourceText, String targetText, String sourceLanguage, String targetLanguage, String contentType | `boolean` | 64 |
| `deleteEntityContent` | String entityType, Long entityId | `boolean` | 69 |
| `getLanguageConfig` | String languageCode | `I18nLanguage` | 74 |
### service/monitor/AlertService.java (0)
### service/monitor/BusinessMonitorService.java (0)
### service/monitor/MonitorService.java (0)
### service/monitor/impl/AlertServiceImpl.java (26)
| `listRules` | String ruleType, String alertLevel, Integer enabled, int page, int size | `Page<AlertRule>` | 19 |
| `getRuleDetail` | Integer id | `AlertRule` | 24 |
| `createRule` | AlertRule rule | `AlertRule` | 29 |
| `updateRule` | Integer id, AlertRule rule | `AlertRule` | 34 |
| `deleteRule` | Integer id | `void` | 39 |
| `batchDeleteRules` | List<Integer> ids | `void` | 44 |
| `enableRule` | Integer id | `AlertRule` | 49 |
| `disableRule` | Integer id | `AlertRule` | 54 |
| `getRulesByType` | String ruleType | `List<AlertRule>` | 59 |
| `getRulesByLevel` | String alertLevel | `List<AlertRule>` | 64 |
| `getRulesByMetric` | Integer metricId | `List<AlertRule>` | 69 |
| `triggerAlert` | Integer ruleId, BigDecimal triggerValue | `void` | 74 |
| `checkAndTriggerAlerts` |  | `void` | 79 |
| `acknowledgeAlert` | Integer alertLogId, Integer acknowledgedBy, String note | `void` | 84 |
| `handleAlert` | Integer alertLogId, Integer handledBy, String handleResult, String handleNote | `void` | 89 |
| `resolveAlert` | Integer alertLogId | `void` | 94 |
| `getAlertStatistics` | LocalDateTime startTime, LocalDateTime endTime | `Map<String, Object>` | 99 |
| `getAlertTrend` | String interval, LocalDateTime startTime, LocalDateTime endTime | `List<Map<String, Object>>` | 104 |
| `getAlertDistribution` | String groupBy, LocalDateTime startTime, LocalDateTime endTime | `List<Map<String, Object>>` | 109 |
| `sendNotification` | Integer alertLogId, String channel, String receiverType, Integer receiverId | `void` | 114 |
| `retryFailedNotifications` |  | `void` | 119 |
| `getNotificationStatistics` | LocalDateTime startTime, LocalDateTime endTime | `Map<String, Object>` | 124 |
| `getRulesByEntity` | String entityType, Integer entityId | `List<AlertRule>` | 129 |
| `updateRuleThreshold` | Integer ruleId, BigDecimal thresholdValue, BigDecimal thresholdUpper | `void` | 134 |
| `updateRuleNotifyConfig` | Integer ruleId, String notifyChannels, String notifyReceivers | `void` | 139 |
| `testRule` | Integer ruleId | `void` | 144 |
### service/monitor/impl/BusinessMonitorServiceImpl.java (22)
| `getOrderStats` | LocalDateTime startTime, LocalDateTime endTime | `Map<String, Object>` | 19 |
| `getOrderTrend` | String interval, LocalDateTime startTime, LocalDateTime endTime | `Map<String, Object>` | 24 |
| `getOrderRanking` | String orderBy, int limit, LocalDateTime startTime, LocalDateTime endTime | `List<Map<String, Object>>` | 29 |
| `getUserActivityStats` | LocalDateTime startTime, LocalDateTime endTime | `Map<String, Object>` | 34 |
| `getUserActivityTrend` | String interval, LocalDateTime startTime, LocalDateTime endTime | `Map<String, Object>` | 39 |
| `getUserActivityRanking` | String orderBy, int limit, LocalDateTime startTime, LocalDateTime endTime | `List<Map<String, Object>>` | 44 |
| `getTransactionStats` | LocalDateTime startTime, LocalDateTime endTime | `Map<String, Object>` | 49 |
| `getTransactionTrend` | String interval, LocalDateTime startTime, LocalDateTime endTime | `Map<String, Object>` | 54 |
| `getTransactionRanking` | String orderBy, int limit, LocalDateTime startTime, LocalDateTime endTime | `List<Map<String, Object>>` | 59 |
| `getBusinessOverview` |  | `Map<String, Object>` | 64 |
| `getBusinessAlerts` |  | `List<Map<String, Object>>` | 69 |
| `getServiceOrderStats` | Integer merchantId, LocalDateTime startTime, LocalDateTime endTime | `Map<String, Object>` | 74 |
| `getProductOrderStats` | Integer merchantId, LocalDateTime startTime, LocalDateTime endTime | `Map<String, Object>` | 79 |
| `getMerchantRevenueStats` | Integer merchantId, LocalDateTime startTime, LocalDateTime endTime | `Map<String, Object>` | 84 |
| `getPlatformRevenueStats` | LocalDateTime startTime, LocalDateTime endTime | `Map<String, Object>` | 89 |
| `getTopMerchants` | String orderBy, int limit, LocalDateTime startTime, LocalDateTime endTime | `List<Map<String, Object>>` | 94 |
| `getTopServices` | String orderBy, int limit, LocalDateTime startTime, LocalDateTime endTime | `List<Map<String, Object>>` | 99 |
| `getTopProducts` | String orderBy, int limit, LocalDateTime startTime, LocalDateTime endTime | `List<Map<String, Object>>` | 104 |
| `getUserRetentionStats` | LocalDateTime startTime, LocalDateTime endTime | `Map<String, Object>` | 109 |
| `getConversionRateStats` | LocalDateTime startTime, LocalDateTime endTime | `Map<String, Object>` | 114 |
| `collectBusinessMetrics` |  | `void` | 119 |
| `getRealtimeBusinessStats` |  | `Map<String, Object>` | 124 |
### service/monitor/impl/MonitorServiceImpl.java (28)
| `listMetrics` | String metricType, String metricCategory, String status, Integer enabled, int page, int size | `Page<MonitorMetric>` | 19 |
| `getMetricDetail` | Integer id | `MonitorMetric` | 24 |
| `createMetric` | MonitorMetric metric | `MonitorMetric` | 29 |
| `updateMetric` | Integer id, MonitorMetric metric | `MonitorMetric` | 34 |
| `deleteMetric` | Integer id | `void` | 39 |
| `batchDeleteMetrics` | List<Integer> ids | `void` | 44 |
| `enableMetric` | Integer id | `MonitorMetric` | 49 |
| `disableMetric` | Integer id | `MonitorMetric` | 54 |
| `getMetricsByType` | String metricType | `List<MonitorMetric>` | 59 |
| `getMetricsByCategory` | String metricCategory | `List<MonitorMetric>` | 64 |
| `collectMetricValue` | Integer metricId | `void` | 69 |
| `batchCollectMetrics` | List<Integer> metricIds | `void` | 74 |
| `collectAllMetrics` |  | `void` | 79 |
| `getMetricCurrentValue` | Integer metricId | `BigDecimal` | 84 |
| `getMetricStatistics` | Integer metricId, LocalDateTime startTime, LocalDateTime endTime | `Map<String, Object>` | 89 |
| `getApiLatencyStats` | String apiName, LocalDateTime startTime, LocalDateTime endTime | `Map<String, Object>` | 94 |
| `getServiceAvailabilityStats` | String serviceName, LocalDateTime startTime, LocalDateTime endTime | `Map<String, Object>` | 99 |
| `getResourceUsageStats` | String resourceType, LocalDateTime startTime, LocalDateTime endTime | `Map<String, Object>` | 104 |
| `getApiLatencyRanking` | int limit, LocalDateTime startTime, LocalDateTime endTime | `List<Map<String, Object>>` | 109 |
| `getServiceAvailabilityRanking` | int limit, LocalDateTime startTime, LocalDateTime endTime | `List<Map<String, Object>>` | 114 |
| `getResourceUsageRanking` | int limit, LocalDateTime startTime, LocalDateTime endTime | `List<Map<String, Object>>` | 119 |
| `getSystemHealthOverview` |  | `Map<String, Object>` | 124 |
| `getAbnormalMetrics` |  | `List<Map<String, Object>>` | 129 |
| `checkMetricThreshold` | Integer metricId | `void` | 134 |
| `checkAllMetricsThreshold` |  | `void` | 139 |
| `getMetricTrend` | Integer metricId, String interval, LocalDateTime startTime, LocalDateTime endTime | `Map<String, Object>` | 144 |
| `getMetricsByEntity` | String entityType, Integer entityId | `List<MonitorMetric>` | 149 |
| `updateMetricThreshold` | Integer metricId, BigDecimal thresholdMin, BigDecimal thresholdMax, BigDecimal warningThresholdMin, BigDecimal warningThresholdMax | `void` | 154 |
### service/platform/AppointmentRuleService.java (7)
| `getAllRules` |  | `List<AppointmentRuleResponse>` | 22 |
| `getRuleById` | Integer id | `AppointmentRuleResponse` | 29 |
| `getRulesByType` | String ruleType | `List<AppointmentRuleResponse>` | 37 |
| `getRulesByStatus` | String status | `List<AppointmentRuleResponse>` | 44 |
| `updateRule` | Integer id, AppointmentRuleRequest request, Integer updatedBy | `AppointmentRuleResponse` | 51 |
| `batchUpdateStatus` | List<Integer> ids, String status | `int` | 65 |
| `convertToResponse` | AppointmentRule rule | `AppointmentRuleResponse` | 80 |
### service/platform/DataExportService.java (0)
### service/platform/DataStatisticsService.java (0)
### service/platform/DataWarningService.java (0)
### service/platform/OperationAttendanceService.java (6)
| `getAttendances` | Integer userId, LocalDate startDate, LocalDate endDate, String status, int page, int pageSize | `Page<OperationAttendance>` | 29 |
| `findById` | Integer id | `OperationAttendance` | 56 |
| `clockIn` | Integer userId, String type, String location, String remark | `OperationAttendance` | 65 |
| `getMonthlyStats` | Integer userId, String yearMonth | `List<OperationAttendance>` | 101 |
| `getStats` | Integer userId, LocalDate startDate, LocalDate endDate | `AttendanceStats` | 112 |
| `getAttendancesList` | Integer userId, LocalDate startDate, LocalDate endDate | `List<OperationAttendance>` | 145 |
### service/platform/OperationPerformanceService.java (14)
| `getPerformances` | Integer userId, String assessmentMonth, String status, int page, int pageSize | `Page<OperationPerformance>` | 27 |
| `findById` | Integer id | `OperationPerformance` | 49 |
| `getByUserIdAndMonth` | Integer userId, String assessmentMonth | `OperationPerformance` | 63 |
| `evaluate` | OperationPerformanceEvaluateRequest request, Integer assessorId | `OperationPerformance` | 81 |
| `approve` | Integer id, String comment | `OperationPerformance` | 117 |
| `updateKpi` | Integer userId, String assessmentMonth, BigDecimal kpiScore, BigDecimal workAttitude, BigDecimal workQuality, BigDecimal workEfficiency, BigDecimal teamCooperation | `OperationPerformance` | 133 |
| `calculateLevel` | BigDecimal totalScore | `String` | 162 |
| `getByUserId` | Integer userId | `List<OperationPerformance>` | 176 |
| `getStats` | String assessmentMonth | `PerformanceStats` | 183 |
| `setsCount` | int sCount | `void` | 229 |
| `setaCount` | int aCount | `void` | 231 |
| `setbCount` | int bCount | `void` | 232 |
| `setcCount` | int cCount | `void` | 233 |
| `setdCount` | int dCount | `void` | 234 |
### service/platform/OperationRoleService.java (15)
| `getRoles` | String keyword, String status, int page, int pageSize | `Page<OperationRole>` | 32 |
| `findById` | Integer id | `OperationRole` | 50 |
| `createRole` | String roleName, String roleCode, String roleDescription, Integer roleLevel, List<Integer> permissionIds, Integer createdBy | `OperationRole` | 59 |
| `updateRole` | Integer id, String roleName, String roleCode, String roleDescription, Integer roleLevel, List<Integer> permissionIds | `OperationRole` | 85 |
| `deleteRole` | Integer id | `void` | 115 |
| `updateRoleStatus` | Integer id, String status | `OperationRole` | 120 |
| `getAllPermissions` |  | `List<OperationPermission>` | 133 |
| `getPermissionsByRoleId` | Integer roleId | `List<OperationPermission>` | 140 |
| `updateRolePermissions` | Integer roleId, List<Integer> permissionIds | `void` | 144 |
| `getRolePermissions` | Integer roleId | `Set<OperationPermission>` | 155 |
| `getPermissionIdsByRoleId` | Integer roleId | `List<Integer>` | 164 |
| `saveRolePermissions` | Integer roleId, List<Integer> permissionIds | `void` | 171 |
| `findPermissionById` | Integer id | `OperationPermission` | 181 |
| `createPermission` | String permissionName, String permissionCode, String permissionType, String resourcePath, Integer parentId, Integer sortOrder, String icon, String description | `OperationPermission` | 185 |
| `deletePermission` | Integer id | `void` | 207 |
### service/platform/OperationSalaryService.java (8)
| `getSalaries` | Integer userId, String salaryMonth, String paymentStatus, int page, int pageSize | `Page<OperationSalary>` | 27 |
| `findById` | Integer id | `OperationSalary` | 49 |
| `getByUserIdAndMonth` | Integer userId, String salaryMonth | `OperationSalary` | 58 |
| `calculateSalary` | OperationSalaryCalculateRequest request | `OperationSalary` | 71 |
| `updateSalarySettings` | Integer userId, String salaryMonth, BigDecimal baseSalary, BigDecimal performanceSalaryRatio, BigDecimal socialSecurityRatio, BigDecimal taxRatio | `OperationSalary` | 106 |
| `paySalary` | Integer id | `OperationSalary` | 140 |
| `getByUserId` | Integer userId | `List<OperationSalary>` | 154 |
| `getStats` | String salaryMonth | `SalaryStats` | 161 |
### service/platform/OperationUserService.java (12)
| `getUsers` | String keyword, String department, String status, int page, int pageSize | `Page<OperationUser>` | 39 |
| `findById` | Integer id | `OperationUser` | 62 |
| `createUser` | OperationUserCreateRequest request, Integer createdBy | `OperationUser` | 71 |
| `updateUser` | Integer id, OperationUserUpdateRequest request, Integer operatorId | `OperationUser` | 102 |
| `deleteUser` | Integer id | `void` | 152 |
| `updateUserStatus` | Integer id, String status | `OperationUser` | 157 |
| `updateUserLastLogin` | Integer id, String ip | `void` | 170 |
| `getUserRoles` | Integer userId | `Set<OperationRole>` | 180 |
| `getRoleIdsByUserId` | Integer userId | `List<Integer>` | 189 |
| `saveUserRoles` | Integer userId, List<Integer> roleIds | `void` | 196 |
| `updateUserRoles` | Integer userId, List<Integer> roleIds | `void` | 206 |
| `findByUsername` | String username | `OperationUser` | 217 |
### service/platform/PlatformAnnouncementService.java (14)
| `findAll` | String status | `List<AnnouncementDTO>` | 24 |
| `findAll` | Pageable pageable | `org.springframework.data.domain.Page<Announcement>` | 37 |
| `findById` | Integer id | `AnnouncementDTO` | 44 |
| `findEntityById` | Integer id | `Announcement` | 49 |
| `create` | AnnouncementCreateRequest request | `AnnouncementDTO` | 53 |
| `update` | Integer id, AnnouncementUpdateRequest request | `AnnouncementDTO` | 64 |
| `delete` | Integer id | `void` | 82 |
| `pin` | Integer id | `Announcement` | 91 |
| `publish` | Integer id | `Announcement` | 103 |
| `unpublish` | Integer id | `Announcement` | 115 |
| `batchPublish` | List<Integer> ids | `int` | 127 |
| `batchUnpublish` | List<Integer> ids | `int` | 144 |
| `batchDelete` | List<Integer> ids | `int` | 161 |
| `toDTO` | Announcement announcement | `AnnouncementDTO` | 176 |
### service/platform/PlatformInfoService.java (3)
| `getPlatformInfo` |  | `PlatformInfoDTO` | 16 |
| `updatePlatformInfo` | PlatformInfoUpdateRequest request | `PlatformInfoDTO` | 39 |
| `updatePlatformStatus` | String status | `void` | 90 |
### service/platform/PlatformRuleService.java (6)
| `findAll` |  | `List<PlatformRule>` | 18 |
| `findByType` | String ruleType | `PlatformRule` | 25 |
| `findEntityById` | Integer id | `PlatformRule` | 34 |
| `updateRule` | String ruleType, RuleUpdateRequest request | `PlatformRule` | 38 |
| `publishRule` | String ruleType | `PlatformRule` | 65 |
| `unpublishRule` | String ruleType | `PlatformRule` | 100 |
### service/platform/PlatformSettingService.java (9)
| `getAllSettings` |  | `List<PlatformSettingResponse>` | 22 |
| `getSettingById` | Integer id | `PlatformSettingResponse` | 29 |
| `getSettingByKey` | String settingKey | `PlatformSettingResponse` | 37 |
| `getSettingsByGroup` | String settingGroup | `List<PlatformSettingResponse>` | 45 |
| `createSetting` | PlatformSettingRequest request, Integer createdBy | `PlatformSettingResponse` | 52 |
| `updateSetting` | Integer id, PlatformSettingRequest request, Integer updatedBy | `PlatformSettingResponse` | 69 |
| `deleteSetting` | Integer id | `void` | 90 |
| `batchDeleteSettings` | List<Integer> ids | `int` | 99 |
| `convertToResponse` | PlatformSetting setting | `PlatformSettingResponse` | 112 |
### service/platform/PricingRuleService.java (12)
| `getAllRules` |  | `List<PricingRuleResponse>` | 24 |
| `getRulesByPage` | Pageable pageable | `Page<PricingRuleResponse>` | 31 |
| `getRuleById` | Integer id | `PricingRuleResponse` | 50 |
| `getRulesByType` | String ruleType | `List<PricingRuleResponse>` | 58 |
| `getRulesByStatus` | String status | `List<PricingRuleResponse>` | 65 |
| `createRule` | PricingRuleRequest request, Integer createdBy | `PricingRuleResponse` | 72 |
| `updateRule` | Integer id, PricingRuleRequest request, Integer updatedBy | `PricingRuleResponse` | 84 |
| `deleteRule` | Integer id | `void` | 98 |
| `batchUpdateStatus` | List<Integer> ids, String status | `int` | 107 |
| `batchDeleteRules` | List<Integer> ids | `int` | 122 |
| `toggleRuleStatus` | Integer id | `PricingRuleResponse` | 135 |
| `convertToResponse` | PricingRule rule | `PricingRuleResponse` | 149 |
### service/platform/PromotionRuleService.java (10)
| `getAllRules` |  | `List<PromotionRuleResponse>` | 22 |
| `getRuleById` | Integer id | `PromotionRuleResponse` | 29 |
| `getRulesByType` | String promotionType | `List<PromotionRuleResponse>` | 37 |
| `getRulesByStatus` | String status | `List<PromotionRuleResponse>` | 44 |
| `createRule` | PromotionRuleRequest request, Integer createdBy | `PromotionRuleResponse` | 51 |
| `updateRule` | Integer id, PromotionRuleRequest request, Integer updatedBy | `PromotionRuleResponse` | 63 |
| `deleteRule` | Integer id | `void` | 77 |
| `batchUpdateStatus` | List<Integer> ids, String status | `int` | 86 |
| `batchDeleteRules` | List<Integer> ids | `int` | 101 |
| `convertToResponse` | PromotionRule rule | `PromotionRuleResponse` | 114 |
### service/platform/TransactionRuleService.java (7)
| `getAllRules` |  | `List<TransactionRuleResponse>` | 22 |
| `getRuleById` | Integer id | `TransactionRuleResponse` | 29 |
| `getRulesByType` | String ruleType | `List<TransactionRuleResponse>` | 37 |
| `getRulesByStatus` | String status | `List<TransactionRuleResponse>` | 44 |
| `updateRule` | Integer id, TransactionRuleRequest request, Integer updatedBy | `TransactionRuleResponse` | 51 |
| `batchUpdateStatus` | List<Integer> ids, String status | `int` | 65 |
| `convertToResponse` | TransactionRule rule | `TransactionRuleResponse` | 80 |
### service/platform/impl/DataExportServiceImpl.java (14)
| `exportData` | DataExportRequest request | `DataExportResponse` | 30 |
| `exportOverview` | LocalDate startDate, LocalDate endDate, String format | `DataExportResponse` | 53 |
| `exportRevenue` | LocalDate startDate, LocalDate endDate, String format | `DataExportResponse` | 58 |
| `exportOrders` | LocalDate startDate, LocalDate endDate, String format | `DataExportResponse` | 64 |
| `exportUsers` | LocalDate startDate, LocalDate endDate, String format | `DataExportResponse` | 70 |
| `exportShops` | LocalDate startDate, LocalDate endDate, String format | `DataExportResponse` | 76 |
| `exportProducts` | LocalDate startDate, LocalDate endDate, String format | `DataExportResponse` | 82 |
| `exportReviews` | LocalDate startDate, LocalDate endDate, String format | `DataExportResponse` | 88 |
| `exportServices` | LocalDate startDate, LocalDate endDate, String format | `DataExportResponse` | 93 |
| `exportSurveys` | LocalDate startDate, LocalDate endDate, String format | `DataExportResponse` | 98 |
| `exportAppointments` | LocalDate startDate, LocalDate endDate, String format | `DataExportResponse` | 103 |
| `exportMerchantDetails` | LocalDate startDate, LocalDate endDate, String format | `DataExportResponse` | 109 |
| `buildResponse` | String type, LocalDate startDate, LocalDate endDate, String format, Object payload | `DataExportResponse` | 115 |
| `parseDate` | String value, LocalDate fallback | `LocalDate` | 142 |
### service/platform/impl/DataStatisticsServiceImpl.java (18)
| `getOverview` |  | `DataOverviewDTO` | 29 |
| `getRevenueStats` | LocalDate startDate, LocalDate endDate | `RevenueStatsDTO` | 73 |
| `getOrderStats` | LocalDate startDate, LocalDate endDate | `OrderStatsDTO` | 146 |
| `getUserStats` | LocalDate startDate, LocalDate endDate | `UserStatsDTO` | 200 |
| `getShopStats` | LocalDate startDate, LocalDate endDate | `ShopStatsDTO` | 246 |
| `getProductStats` | LocalDate startDate, LocalDate endDate | `ProductStatsDTO` | 295 |
| `getOverviewAsync` |  | `CompletableFuture<DataOverviewDTO>` | 356 |
| `getRevenueStatsAsync` | LocalDate startDate, LocalDate endDate | `CompletableFuture<RevenueStatsDTO>` | 361 |
| `getOrderStatsAsync` | LocalDate startDate, LocalDate endDate | `CompletableFuture<OrderStatsDTO>` | 366 |
| `clearCache` |  | `void` | 371 |
| `normalizeRange` | LocalDate startDate, LocalDate endDate | `LocalDate[]` | 376 |
| `count` | String sql, Object... args | `long` | 389 |
| `decimal` | String sql, Object... args | `BigDecimal` | 394 |
| `statusCounts` | String table, LocalDateTime start, LocalDateTime end | `Map<String, Long>` | 399 |
| `value` | Map<String, Long> map, String key | `long` | 407 |
| `round` | double v | `double` | 411 |
| `buildWeekly` | Map<String, BigDecimal> dailyRevenue, Map<String, Long> dailyCounts | `List<RevenueStatsDTO.WeeklyRevenueStats>` | 415 |
| `buildMonthly` | Map<String, BigDecimal> dailyRevenue, Map<String, Long> dailyCounts | `List<RevenueStatsDTO.MonthlyRevenueStats>` | 437 |
### service/platform/impl/DataWarningServiceImpl.java (17)
| `getWarnings` | String status, String level | `List<DataWarningDTO>` | 39 |
| `getWarningById` | Long id | `DataWarningDTO` | 63 |
| `handleWarning` | Long id, String handler, String remark | `boolean` | 69 |
| `getWarningRules` |  | `List<WarningRuleDTO>` | 94 |
| `getWarningRuleById` | Long id | `WarningRuleDTO` | 103 |
| `updateWarningRule` | WarningRuleDTO rule | `boolean` | 113 |
| `createWarning` | String warningType, String level, String title, String content, String dataValue, String threshold | `Long` | 182 |
| `checkRevenueAnomaly` |  | `void` | 202 |
| `checkOrderAnomaly` |  | `void` | 220 |
| `checkUserAnomaly` |  | `void` | 243 |
| `checkShopAnomaly` |  | `void` | 260 |
| `checkProductAnomaly` |  | `void` | 276 |
| `seedDefaultRules` |  | `void` | 292 |
| `ruleByType` | String type | `WarningRuleDTO` | 321 |
| `violates` | BigDecimal value, WarningRuleDTO rule | `boolean` | 329 |
| `parseDecimal` | String value | `BigDecimal` | 349 |
| `toWarningDTO` | ShopDataWarning w | `DataWarningDTO` | 360 |
### service/region/RegionComplianceService.java (0)
### service/region/impl/RegionComplianceServiceImpl.java (17)
| `getAllRegions` |  | `List<RegionConfig>` | 18 |
| `getActiveRegions` |  | `List<RegionConfig>` | 20 |
| `getRegionConfig` | String regionCode | `RegionConfig` | 21 |
| `updateRegionConfig` | RegionConfig regionConfig | `boolean` | 22 |
| `getRegionCompliances` | String regionCode | `List<RegionCompliance>` | 23 |
| `getRegionCompliance` | String regionCode, String complianceType | `RegionCompliance` | 24 |
| `checkCompliance` | String regionCode, String entityType, Long entityId | `Map<String, Object>` | 25 |
| `getComplianceReminders` | String regionCode | `List<Map<String, Object>>` | 26 |
| `getRegionPaymentConfigs` | String regionCode | `List<RegionPaymentConfig>` | 27 |
| `getRegionDefaultPayment` | String regionCode | `RegionPaymentConfig` | 28 |
| `getRegionDataProtections` | String regionCode | `List<RegionDataProtection>` | 29 |
| `checkDataProtection` | String regionCode, String dataType, String operation | `boolean` | 30 |
| `getRegionTaxConfig` | String regionCode | `Map<String, Object>` | 31 |
| `calculateTax` | String regionCode, java.math.BigDecimal amount, boolean taxIncluded | `java.math.BigDecimal` | 32 |
| `validateRegionAccess` | String regionCode, Long userId | `boolean` | 33 |
| `getRegionSupportedLanguages` | String regionCode | `List<String>` | 34 |
| `getRegionSupportedCurrencies` | String regionCode | `List<String>` | 35 |
TOTAL_METHODS 350

### 1.4 关联根包 `service/impl/**`（真实逻辑所在，按类列完整方法清单）

Java `service/impl/` 根包共 155 个 `.java` 文件、1496 个方法，其中 **37 个文件为 0 字节空文件**（如 `AdminServiceImpl.java`、`SystemSettingsServiceImpl.java`、`AnnouncementServiceImpl.java`、`MerchantSettingsServiceImpl.java`、`ApiPermissionServiceImpl.java`、`OperationLogServiceImpl.java`）。其余 132 个类分属模块 01–11；下表列出与模块 14 平台后台/配置中心/监控/API 网关直接相关的 23 个类（145 个方法），其余类已在对应模块审计，不在本模块重复计数。

### service/impl/AdminServiceImpl.java (0)
### service/impl/SystemSettingsServiceImpl.java (0)
### service/impl/ConfigCenterServiceImpl.java (15)
| `createConfig` | ConfigItemRequest request | `ConfigCenterDTO` | 32 |
| `updateConfig` | Long configId, ConfigItemRequest request | `ConfigCenterDTO` | 63 |
| `getConfig` | String configKey | `String` | 102 |
| `getConfigByKey` | String configKey | `ConfigCenterDTO` | 111 |
| `getConfigById` | Long configId | `ConfigCenterDTO` | 117 |
| `getConfigHistory` | Long configId | `List<ConfigHistoryDTO>` | 123 |
| `deleteConfig` | Long configId | `boolean` | 137 |
| `queryConfigs` | ConfigQueryRequest request | `Page<ConfigCenterDTO>` | 149 |
| `getConfigsByModule` | String module | `List<ConfigCenterDTO>` | 179 |
| `findByKey` | String key | `ConfigCenter` | 188 |
| `requireConfig` | Long id | `ConfigCenter` | 199 |
| `isEnabled` | ConfigCenter entity | `boolean` | 210 |
| `addHistory` | ConfigCenter config, String oldValue, String newValue, String changeType, String reason | `void` | 214 |
| `toDTO` | ConfigCenter e | `ConfigCenterDTO` | 228 |
| `toHistoryDTO` | ConfigHistory h | `ConfigHistoryDTO` | 245 |
### service/impl/LanguageServiceImpl.java (8)
| `switchLanguage` | String languageCode | `LanguageConfig` | 15 |
| `getSupportedLanguages` |  | `List<LanguageConfig>` | 20 |
| `translateContent` | TranslationRequest request | `Map<String, Object>` | 25 |
| `getLanguageConfig` | String languageCode | `LanguageConfig` | 30 |
| `getDefaultLanguage` |  | `LanguageConfig` | 35 |
| `isLanguageSupported` | String languageCode | `boolean` | 40 |
| `getLanguageResources` | String languageCode, String module | `Map<String, String>` | 45 |
| `updateUserLanguage` | Long userId, String languageCode | `void` | 50 |
### service/impl/PlatformRevenueServiceImpl.java (12)
| `recordRevenue` | PlatformRevenue revenue | `PlatformRevenue` | 16 |
| `getRevenueSummary` | RevenueSummaryRequest request | `Map<String, Object>` | 21 |
| `generateRevenueReport` | String period | `RevenueReportDTO` | 26 |
| `generateTaxFilingData` | String period | `TaxFiling` | 31 |
| `getRevenueByType` | String revenueType, LocalDateTime startTime, LocalDateTime endTime | `List<PlatformRevenue>` | 36 |
| `getById` | Long id | `PlatformRevenue` | 41 |
| `getRevenuePage` | LocalDateTime startTime, LocalDateTime endTime, Integer revenueType, Integer pageNum, Integer pageSize | `Map<String, Object>` | 46 |
| `updateRevenue` | PlatformRevenue revenue | `PlatformRevenue` | 52 |
| `deleteRevenue` | Long id | `boolean` | 57 |
| `getRevenueTrend` | Integer days | `List<Map<String, Object>>` | 62 |
| `getTaxFiling` | String period | `TaxFiling` | 67 |
| `updateTaxFilingStatus` | Long id, Integer status, String remark | `TaxFiling` | 72 |
### service/impl/MonitoringServiceImpl.java (11)
| `createAlert` | AlertCreateRequest request | `Long` | 18 |
| `checkServiceHealth` | HealthCheckRequest request | `Map<String, Object>` | 23 |
| `detectAnomaly` | String metricType, Double threshold | `Map<String, Object>` | 28 |
| `sendAlertNotification` | Long alertId | `boolean` | 33 |
| `getAlertsByStatus` | String status | `List<MonitoringAlert>` | 38 |
| `getAlertById` | Long alertId | `MonitoringAlert` | 43 |
| `handleAlert` | Long alertId, Long handlerId, String handlerName, String handleRemark, String solution | `boolean` | 48 |
| `ignoreAlert` | Long alertId, Long handlerId, String handlerName, String handleRemark | `boolean` | 53 |
| `getAlertStatistics` |  | `Map<String, Object>` | 58 |
| `getAlertsByServiceName` | String serviceName | `List<MonitoringAlert>` | 63 |
| `getAlertsByAlertLevel` | String alertLevel | `List<MonitoringAlert>` | 68 |
### service/impl/AnnouncementServiceImpl.java (0)
### service/impl/AdminCategoryServiceImpl.java (0)
### service/impl/OperationLogServiceImpl.java (0)
### service/impl/ApiCallLogServiceImpl.java (7)
| `logApiCall` | String accessKey, String apiPath, String method, Long duration, Integer statusCode | `void` | 14 |
| `logApiCall` | String accessKey, String apiPath, String method, Long duration, Integer statusCode, String requestId, String clientIp, String userAgent | `void` | 17 |
| `logApiCall` | String accessKey, String apiPath, String method, Long duration, Integer statusCode, String requestId, String clientIp, String userAgent, String requestParams, String requestBody, S | `void` | 20 |
| `getApiCallLogs` | String accessKey, LocalDateTime startTime, LocalDateTime endTime | `List<ApiCallLog>` | 23 |
| `getApiCallLogs` | String accessKey, LocalDateTime startTime, LocalDateTime endTime, Integer limit | `List<ApiCallLog>` | 26 |
| `getCallCountByAccessKey` | String accessKey, LocalDateTime startTime, LocalDateTime endTime | `Long` | 29 |
| `getAverageDuration` | String accessKey, LocalDateTime startTime, LocalDateTime endTime | `Double` | 32 |
### service/impl/ApiPermissionServiceImpl.java (0)
### service/impl/WebhookEventServiceImpl.java (0)
### service/impl/SdkVersionServiceImpl.java (6)
| `publishVersion` | SdkVersionRequest request | `SdkVersionDTO` | 17 |
| `getVersionById` | Long versionId | `SdkVersionDTO` | 22 |
| `getLatestVersion` | String sdkLanguage | `SdkVersionDTO` | 27 |
| `getVersionsByLanguage` | String sdkLanguage | `List<SdkVersionDTO>` | 32 |
| `incrementDownloadCount` | Long versionId | `boolean` | 37 |
| `markAsLatest` | String sdkLanguage, Long versionId | `boolean` | 42 |
### service/impl/SessionMonitorServiceImpl.java (6)
| `startSession` | Long userId, String sessionId, String deviceType | `UserSession` | 11 |
| `endSession` | String sessionId | `UserSession` | 16 |
| `getSessionDuration` | String sessionId | `Long` | 21 |
| `getActiveSessions` |  | `List<SessionInfoDTO>` | 26 |
| `getSessionBySessionId` | String sessionId | `UserSession` | 31 |
| `countActiveSessions` |  | `Long` | 36 |
### service/impl/ScheduledTaskManageServiceImpl.java (6)
| `getTasks` | String keyword, String type, String status, int page, int pageSize | `Page<ScheduledTask>` | 12 |
| `findById` | Integer id | `ScheduledTask` | 17 |
| `create` | ScheduledTask task | `ScheduledTask` | 22 |
| `update` | Integer id, ScheduledTask task | `ScheduledTask` | 27 |
| `delete` | Integer id | `void` | 32 |
| `executeTask` | Integer id | `Map<String, Object>` | 37 |
### service/impl/ThirdPartyIntegrationServiceImpl.java (5)
| `createLogisticsOrder` | LogisticsOrderRequest request | `Map<String, Object>` | 18 |
| `getLogisticsTracking` | String orderNo | `LogisticsTrackingResponse` | 23 |
| `syncSaaSData` | Long integrationId | `Map<String, Object>` | 28 |
| `receiveDeviceData` | DeviceDataRequest request | `Map<String, Object>` | 33 |
| `getDeviceStatus` | Long deviceId | `Map<String, Object>` | 38 |
### service/impl/GrayReleaseServiceImpl.java (15)
| `createGrayRelease` | GrayReleaseRequest request | `ApiResponse<GrayRelease>` | 15 |
| `updatePercentage` | Integer releaseId, Integer percentage | `ApiResponse<GrayRelease>` | 20 |
| `createABTest` | ABTestRequest request | `ApiResponse<AbTest>` | 25 |
| `getGrayReleaseEffect` | Integer releaseId | `ApiResponse<Map<String, Object>>` | 30 |
| `rollbackGrayRelease` | Integer releaseId | `ApiResponse<Void>` | 35 |
| `getGrayReleaseById` | Integer releaseId | `ApiResponse<GrayRelease>` | 40 |
| `getGrayReleaseList` | String serviceName, String status, int page, int size | `ApiResponse<Map<String, Object>>` | 45 |
| `startGrayRelease` | Integer releaseId | `ApiResponse<Void>` | 50 |
| `pauseGrayRelease` | Integer releaseId | `ApiResponse<Void>` | 55 |
| `completeGrayRelease` | Integer releaseId | `ApiResponse<Void>` | 60 |
| `getABTestById` | Integer abTestId | `ApiResponse<AbTest>` | 65 |
| `getABTestList` | String status, int page, int size | `ApiResponse<Map<String, Object>>` | 70 |
| `startABTest` | Integer abTestId | `ApiResponse<Void>` | 75 |
| `stopABTest` | Integer abTestId | `ApiResponse<Void>` | 80 |
| `getABTestResult` | Integer abTestId | `ApiResponse<Map<String, Object>>` | 85 |
### service/impl/CacheServiceImpl.java (14)
| `put` | String key, T value | `void` | 13 |
| `put` | String key, T value, long expireAfterWriteMinutes | `void` | 15 |
| `get` | String key, Class<T> type | `Optional<T>` | 16 |
| `getOrDefault` | String key, Class<T> type, Supplier<T> supplier | `T` | 17 |
| `getOrDefault` | String key, Class<T> type, Supplier<T> supplier, long expireAfterWriteMinutes | `T` | 18 |
| `evict` | String key | `void` | 19 |
| `clear` |  | `void` | 20 |
| `containsKey` | String key | `boolean` | 21 |
| `size` |  | `long` | 22 |
| `getStats` |  | `CacheStats` | 23 |
| `increment` | String key | `long` | 24 |
| `increment` | String key, long delta | `long` | 25 |
| `decrement` | String key | `long` | 26 |
| `decrement` | String key, long delta | `long` | 27 |
### service/impl/DatabaseLockServiceImpl.java (10)
| `tryLock` | String lockKey, long timeoutSeconds | `boolean` | 29 |
| `tryLockInternal` | String lockKey, String holderId, long timeoutSeconds | `boolean` | 36 |
| `unlock` | String lockKey | `void` | 69 |
| `isLocked` | String lockKey | `boolean` | 83 |
| `executeWithLock` | String lockKey, long timeoutSeconds, Supplier<T> task | `T` | 96 |
| `executeWithLock` | String lockKey, long timeoutSeconds, Runnable task | `void` | 108 |
| `getActiveLock` | String lockKey | `DistributedLock` | 120 |
| `releaseExpiredLocks` | String lockKey | `void` | 129 |
| `generateHolderId` |  | `String` | 133 |
| `getCurrentHolderId` | String lockKey | `String` | 137 |
### service/impl/LockServiceImpl.java (5)
| `tryLock` | String lockKey, long timeoutSeconds | `boolean` | 13 |
| `unlock` | String lockKey | `void` | 18 |
| `isLocked` | String lockKey | `boolean` | 23 |
| `executeWithLock` | String lockKey, long timeoutSeconds, Supplier<T> task | `T` | 28 |
| `executeWithLock` | String lockKey, long timeoutSeconds, Runnable task | `void` | 33 |
### service/impl/RiskRuleConfigServiceImpl.java (13)
| `getRuleById` | Integer id | `RiskRuleConfigDTO` | 17 |
| `getRuleByCode` | String ruleCode | `RiskRuleConfigDTO` | 22 |
| `getAllRules` |  | `List<RiskRuleConfigDTO>` | 27 |
| `getRulesByType` | String ruleType | `List<RiskRuleConfigDTO>` | 32 |
| `getEnabledRules` |  | `List<RiskRuleConfigDTO>` | 37 |
| `getRulesByPage` | int page, int size | `Page<RiskRuleConfigDTO>` | 42 |
| `createRule` | RiskRuleCreateRequest request, Integer operatorId | `RiskRuleConfigDTO` | 47 |
| `updateRule` | Integer id, RiskRuleUpdateRequest request, Integer operatorId | `RiskRuleConfigDTO` | 52 |
| `deleteRule` | Integer id | `boolean` | 57 |
| `enableRule` | Integer id | `boolean` | 62 |
| `disableRule` | Integer id | `boolean` | 67 |
| `incrementRuleVersion` | Integer id | `boolean` | 72 |
| `evaluateRules` | String ruleType, Object context | `List<RiskRuleConfig>` | 77 |
### service/impl/PrivacyConfigServiceImpl.java (12)
| `getAllConfigs` |  | `List<PrivacyConfigDTO>` | 19 |
| `getConfigById` | Integer id | `PrivacyConfigDTO` | 24 |
| `createConfig` | PrivacyConfigDTO dto | `PrivacyConfigDTO` | 29 |
| `updateConfig` | Integer id, PrivacyConfigDTO dto | `PrivacyConfigDTO` | 34 |
| `deleteConfig` | Integer id | `void` | 39 |
| `getConfigsByType` | String configType | `List<PrivacyConfigDTO>` | 44 |
| `getConfigByKey` | String configKey | `PrivacyConfigDTO` | 49 |
| `saveConsent` | ConsentDTO dto | `void` | 54 |
| `getUserConsents` | Integer userId | `List<ConsentDTO>` | 59 |
| `getAllConsents` |  | `List<ConsentDTO>` | 64 |
| `withdrawConsent` | Integer consentId, String reason | `void` | 69 |
| `batchDeleteConfigs` | List<Integer> ids | `void` | 74 |
### service/impl/MerchantSettingsServiceImpl.java (0)

### 1.5 配置类与 Mapper XML（指定清单）

| 文件 | 方法/内容 | 行号 |
|---|---|---|
| `config/SwaggerConfig.java` | `customOpenAPI()` → `OpenAPI`：`title="宠物服务平台 API"`、`version="1.0.0"`、contact `support@petshop.com`、license Apache 2.0、`server.url="http://localhost:"+serverPort`（默认 8080）、`sessionAuth` APIKEY Cookie `JSESSIONID` | 22-55 |
| `config/WebMvcConfig.java` | `addResourceHandlers`：`/uploads/**` → `${app.upload.dir:uploads}` 绝对路径；`addInterceptors`：`ApiAuditInterceptor` 作用于 `/api/**` 排除 `/api/auth/**`、`/api/public/**`、`/api/actuator/**`（order 1）；`LoginAuditInterceptor` 作用于 `/api/auth/login/**`（order 2） | 29-56 |
| `config/ApiGatewayConfig.java` | `addInterceptors`：`ApiGatewayInterceptor` 作用于 `${api.gateway.path-patterns:/api/gateway/**}`，排除 `/api/gateway/public/**`、`/api/gateway/health`，order `${api.gateway.order:0}` | 25-30 |
| `config/DataInitializer.java` | `run(String...)`（`@Profile("!integration")`）：若 `adminMapper.selectByUsername("admin") == null` 则创建默认管理员 `admin` / `passwordEncoder.encode("251010")` | 22-34 |
| `resources/mapper/platform/*.xml` | 15 个 XML：`AppointmentRuleMapper.xml`（1798B）、`OperationAttendanceMapper.xml`（1336B）、`OperationPerformanceMapper.xml`（1825B）、`OperationPermissionMapper.xml`（1411B）、`OperationRoleMapper.xml`（1106B）、`OperationSalaryMapper.xml`（1617B）、`OperationUserMapper.xml`（1717B）、`PlatformAnnouncementMapper.xml`（1564B）、`PlatformInfoMapper.xml`（1664B）、`PlatformPolicyMapper.xml`（1570B）、`PlatformRuleMapper.xml`（1459B）、`PlatformSettingMapper.xml`（1343B）、`PricingRuleMapper.xml`（1693B）、`PromotionRuleMapper.xml`（1778B）、`TransactionRuleMapper.xml`（1843B） | — |

---

## 2. 对应 Go 实现

### 2.1 Go 路由组与 handler 对应（`internal/api/router.go`）

| 路由组 | 前缀 | 路由数 | handler 文件 | 中间件 | 服务层 | 真实业务方法数 |
|---|---|---|---|---|---|---|
| `monitor` | `/api/v1/monitoring` | 11 | `internal/api/handler/monitor_handler.go`（153 行，11 方法） | `JWTAuth` + `RoleByPath`（L135-136） | `MonitoringService` + `MonitorRepository` | 8 / 11 |
| `de` | `/api/admin/data-export` | 10 | `platform_handler.go:22-51` | `JWTAuth`+`RoleByPath`+`RequireRoles("admin")`（L318-320） | 无 | 0 / 10 |
| `cfgs` | `/api/v1/configs` | 9 | `platform_handler.go:72-159` | `JWTAuth`+`RoleByPath`（L335-336） | `PlatformService` 内存 map | 9 / 9（均有偏差） |
| `data` | `/api/admin/data` | 16 | `platform_handler.go:162-190` | `JWTAuth`+`RoleByPath`+`RequireRoles("admin")`（L350-352） | `PlatformService`（仅 `DataOverview`/`DataExportResponse`/`GetWarningRules`/`UpdateWarningRule`） | 2 / 16（预警规则 2 个有内存状态；其余 14 个含 overview/export 均固定返回） |
| `op` + `ou` | `/api/admin/operation` | 27 | `platform_handler.go:193-367` | `JWTAuth`+`RoleByPath`+`RequireRoles("admin")`（L373-375） | 无 | 0 / 27 |
| `plat` | `/api/admin/platform` | 31 | `platform_handler.go:370-572` | `JWTAuth`+`RoleByPath`+**重复两次** `RequireRoles("admin")`（L411-412） | 无 | 0 / 31 |
| `currency`（前 16 条） | `/api/v1/currency`、`/api/v1/i18n` | 16 | `internal/api/handler/currency_handler.go:13-15` | `JWTAuth`+`RoleByPath`（L2546-2547） | 无 | 0 / 16 |
| `openapi` | `/api` | 84 | `internal/api/handler/open_api_handler.go:15-22` | `JWTAuth`+`RoleByPath`（L2455-2456） | 无 | 0 / 84 |

**Go `platform_handler.go` 路由明细（93 条，与 93 个 handler 方法 1:1 绑定，由 `cmd/server/main.go:69-70` 注入 `NewPlatformService()`）**：

| HTTP | 完整路径 | handler | 行号 |
|---|---|---|---|
| GET | `/api/admin/data-export/reviews` | `platformHandler.ExportReviews` | 322 |
| GET | `/api/admin/data-export/services` | `platformHandler.ExportServices` | 323 |
| GET | `/api/admin/data-export/platform-surveys` | `platformHandler.ExportPlatformSurveys` | 324 |
| GET | `/api/admin/data-export/crm-surveys` | `platformHandler.ExportCrmSurveys` | 325 |
| GET | `/api/admin/data-export/appointments` | `platformHandler.ExportAppointments` | 326 |
| GET | `/api/admin/data-export/merchant-details` | `platformHandler.ExportMerchantDetails` | 327 |
| GET | `/api/admin/data-export/products` | `platformHandler.ExportProducts` | 328 |
| GET | `/api/admin/data-export/users` | `platformHandler.ExportUsers` | 329 |
| GET | `/api/admin/data-export/survey-responses` | `platformHandler.ExportSurveyResponses` | 330 |
| GET | `/api/admin/data-export/statistics` | `platformHandler.ExportStatistics` | 331 |
| POST | `/api/v1/configs` | `platformHandler.CreateConfig` | 338 |
| PUT | `/api/v1/configs/:id` | `platformHandler.UpdateConfig` | 339 |
| GET | `/api/v1/configs/:key` | `platformHandler.GetConfig` | 340 |
| GET | `/api/v1/configs/:key/value` | `platformHandler.GetConfigValue` | 341 |
| GET | `/api/v1/configs/:key/history` | `platformHandler.GetConfigHistory` | 342 |
| DELETE | `/api/v1/configs/:id` | `platformHandler.DeleteConfig` | 343 |
| GET | `/api/v1/configs/module/:module` | `platformHandler.GetConfigsByModule` | 344 |
| POST | `/api/v1/configs/query` | `platformHandler.QueryConfigs` | 345 |
| GET | `/api/v1/configs/detail/:id` | `platformHandler.GetConfigByID` | 346 |
| GET | `/api/admin/data/overview` | `platformHandler.DataOverview` | 354 |
| GET | `/api/admin/data/revenue` | `platformHandler.RevenueStats` | 355 |
| GET | `/api/admin/data/orders` | `platformHandler.OrderStats` | 356 |
| GET | `/api/admin/data/users` | `platformHandler.UserStats` | 357 |
| GET | `/api/admin/data/shops` | `platformHandler.ShopStats` | 358 |
| GET | `/api/admin/data/products` | `platformHandler.ProductStats` | 359 |
| POST | `/api/admin/data/export` | `platformHandler.ExportData` | 360 |
| GET | `/api/admin/data/warnings` | `platformHandler.GetWarnings` | 361 |
| PUT | `/api/admin/data/warnings/:id/handle` | `platformHandler.HandleWarning` | 362 |
| GET | `/api/admin/data/warnings/rules` | `platformHandler.GetWarningRules` | 363 |
| PUT | `/api/admin/data/warnings/rules` | `platformHandler.UpdateWarningRule` | 364 |
| POST | `/api/admin/data/check/revenue` | `platformHandler.CheckRevenue` | 365 |
| POST | `/api/admin/data/check/orders` | `platformHandler.CheckOrders` | 366 |
| POST | `/api/admin/data/check/users` | `platformHandler.CheckUsers` | 367 |
| POST | `/api/admin/data/check/shops` | `platformHandler.CheckShops` | 368 |
| POST | `/api/admin/data/check/products` | `platformHandler.CheckProducts` | 369 |
| GET | `/api/admin/operation/users` | `platformHandler.GetUsers` | 377 |
| POST | `/api/admin/operation/users` | `platformHandler.CreateUser` | 378 |
| PUT | `/api/admin/operation/users/:id` | `platformHandler.UpdateUser` | 379 |
| DELETE | `/api/admin/operation/users/:id` | `platformHandler.DeleteUser` | 380 |
| PUT | `/api/admin/operation/users/:id/status` | `platformHandler.UpdateUserStatus` | 381 |
| GET | `/api/admin/operation/roles` | `platformHandler.GetRoles` | 382 |
| POST | `/api/admin/operation/roles` | `platformHandler.CreateRole` | 383 |
| PUT | `/api/admin/operation/roles/:id` | `platformHandler.UpdateRole` | 384 |
| DELETE | `/api/admin/operation/roles/:id` | `platformHandler.DeleteRole` | 385 |
| PUT | `/api/admin/operation/roles/:id/permissions` | `platformHandler.UpdateRolePermissions` | 386 |
| GET | `/api/admin/operation/permissions` | `platformHandler.GetPermissions` | 387 |
| GET | `/api/admin/operation/attendance` | `platformHandler.GetAttendance` | 388 |
| POST | `/api/admin/operation/attendance/clock` | `platformHandler.ClockAttendance` | 389 |
| GET | `/api/admin/operation/attendance/stats` | `platformHandler.GetAttendanceStats` | 390 |
| GET | `/api/admin/operation/salary` | `platformHandler.GetSalary` | 391 |
| POST | `/api/admin/operation/salary/calculate` | `platformHandler.CalculateSalary` | 392 |
| PUT | `/api/admin/operation/salary/settings` | `platformHandler.UpdateSalarySettings` | 393 |
| PUT | `/api/admin/operation/salary/:id/pay` | `platformHandler.PaySalary` | 394 |
| GET | `/api/admin/operation/salary/stats` | `platformHandler.GetSalaryStats` | 395 |
| GET | `/api/admin/operation/performance` | `platformHandler.GetPerformance` | 396 |
| POST | `/api/admin/operation/performance/evaluate` | `platformHandler.EvaluatePerformance` | 397 |
| PUT | `/api/admin/operation/performance/:id/approve` | `platformHandler.ApprovePerformance` | 398 |
| GET | `/api/admin/operation/performance/kpi` | `platformHandler.GetKPI` | 399 |
| PUT | `/api/admin/operation/performance/kpi` | `platformHandler.UpdateKPI` | 400 |
| GET | `/api/admin/operation/performance/stats` | `platformHandler.GetPerformanceStats` | 401 |
| GET | `/api/admin/operation/users/me` | `platformHandler.GetCurrentUser` | 405 |
| GET | `/api/admin/operation/users/:id` | `platformHandler.GetUserDetail` | 406 |
| GET | `/api/admin/platform/info` | `platformHandler.GetPlatformInfo` | 416 |
| PUT | `/api/admin/platform/info` | `platformHandler.UpdatePlatformInfo` | 417 |
| POST | `/api/admin/platform/logo/upload` | `platformHandler.UploadLogo` | 418 |
| PUT | `/api/admin/platform/status` | `platformHandler.UpdatePlatformStatus` | 419 |
| GET | `/api/admin/platform/announcements` | `platformHandler.GetAnnouncements` | 420 |
| POST | `/api/admin/platform/announcements` | `platformHandler.CreateAnnouncement` | 421 |
| PUT | `/api/admin/platform/announcements/:id` | `platformHandler.UpdateAnnouncement` | 422 |
| DELETE | `/api/admin/platform/announcements/:id` | `platformHandler.DeleteAnnouncement` | 423 |
| PUT | `/api/admin/platform/announcements/:id/pin` | `platformHandler.PinAnnouncement` | 424 |
| PUT | `/api/admin/platform/announcements/:id/publish` | `platformHandler.PublishAnnouncement` | 425 |
| GET | `/api/admin/platform/rules` | `platformHandler.GetRules` | 426 |
| PUT | `/api/admin/platform/rules/:type` | `platformHandler.UpdateRule` | 427 |
| PUT | `/api/admin/platform/rules/:type/publish` | `platformHandler.PublishRule` | 428 |
| GET | `/api/admin/platform/settings` | `platformHandler.GetSettings` | 429 |
| GET | `/api/admin/platform/settings/:id` | `platformHandler.GetSetting` | 430 |
| POST | `/api/admin/platform/settings` | `platformHandler.CreateSetting` | 431 |
| PUT | `/api/admin/platform/settings` | `platformHandler.UpdateSetting` | 432 |
| DELETE | `/api/admin/platform/settings/:id` | `platformHandler.DeleteSetting` | 433 |
| GET | `/api/admin/platform/pricing-rules` | `platformHandler.GetPricingRules` | 434 |
| POST | `/api/admin/platform/pricing-rules` | `platformHandler.CreatePricingRule` | 435 |
| PUT | `/api/admin/platform/pricing-rules/:id` | `platformHandler.UpdatePricingRule` | 436 |
| DELETE | `/api/admin/platform/pricing-rules/:id` | `platformHandler.DeletePricingRule` | 437 |
| PUT | `/api/admin/platform/pricing-rules/batch/status` | `platformHandler.BatchUpdatePricingRuleStatus` | 438 |
| GET | `/api/admin/platform/promotion-rules` | `platformHandler.GetPromotionRules` | 439 |
| POST | `/api/admin/platform/promotion-rules` | `platformHandler.CreatePromotionRule` | 440 |
| PUT | `/api/admin/platform/promotion-rules/:id` | `platformHandler.UpdatePromotionRule` | 441 |
| DELETE | `/api/admin/platform/promotion-rules/:id` | `platformHandler.DeletePromotionRule` | 442 |
| GET | `/api/admin/platform/appointment-rules` | `platformHandler.GetAppointmentRules` | 443 |
| PUT | `/api/admin/platform/appointment-rules` | `platformHandler.UpdateAppointmentRules` | 444 |
| GET | `/api/admin/platform/transaction-rules` | `platformHandler.GetTransactionRules` | 445 |
| PUT | `/api/admin/platform/transaction-rules` | `platformHandler.UpdateTransactionRules` | 446 |

### 2.2 Go service / repository / dto / model / middleware 对应

| Go 文件 | 类型与方法 | 说明 |
|---|---|---|
| `internal/service/platform_service.go`（211 行） | `PlatformService` 13 方法：`NewPlatformService` L38、`CreateConfig` L54、`UpdateConfig` L63、`GetConfigByKey` L80、`GetConfigValue` L90、`GetConfigHistory` L97、`GetConfigsByModule` L106、`QueryConfigs` L120、`GetConfigByID` L151、`DeleteConfig` L156、`GetWarningRules` L167、`UpdateWarningRule` L174、`DataOverview` L195、`DataExportResponse` L204 | 内存 `configs map[int64]*PlatformConfig`、`history map[int64][]PlatformConfigHistory`、`warningRules []map[string]any` + `sync.Mutex`；无 DB |
| `internal/service/monitor_service.go`（146 行） | `MonitoringService` 11 方法：`NewMonitoringService` L18、`CreateAlert` L26、`CheckServiceHealth` L51、`DetectAnomaly` L55、`SendAlertNotification` L59、`GetAlertsByStatus` L63、`GetAlertByID` L74、`HandleAlert` L85、`IgnoreAlert` L100、`GetAlertStatistics` L115、`GetAlertsByServiceName` L126、`GetAlertsByAlertLevel` L137 | 唯一 GORM 持久化业务链；`cmd/server/main.go:60-62` 注入 `NewMonitorRepository(db)` |
| `internal/repository/monitor_repository.go`（73 行） | 7 方法：`Create` L29、`GetByID` L33、`ListByStatus` L45、`ListByServiceName` L51、`ListByAlertLevel` L57、`Update` L63、`Statistics` L67 | GORM `model.MonitoringAlert`，`GetByID` 把 `gorm.ErrRecordNotFound` 转为 `nil, nil` |
| `internal/dto/monitor.go`（29 行） | `AlertCreateRequest` L4-19、`HealthCheckRequest` L22-29 | 缺 Java `@Size(max=200/2000)` 校验；多出 `NotificationMethod`/`NotificationRecipient` 但未被 service 使用 |
| `internal/model/monitor.go`（25 行） | `MonitoringAlert` L6-23、`TableName()` L25 → `monitoring_alert` | 仅 16 字段；缺 Java 12 字段 |
| `internal/api/middleware/error.go`（28 行） | `ErrorHandler()` L14-28 | 仅 `c.Errors` + `*apperr.Error`，否则 HTTP 500 `"Internal Server Error"`；`pkg/response/response.go` 的 `Envelope` 含 `code/message/data/success` |

### 2.3 Java 范围中 Go 明确「无」的部分

| Java 范围 | Java 端点/方法数 | Go 对应 |
|---|---|---|
| `controller/admin/**`（OA 根 5 + CRM 17 + OA 子目录 5） | 27 类 / 250 端点（43 + 162 + 45） | **无** |
| `controller/api/admin/**`（9 类） | 9 类 / 108 端点 | **无**（仅 OperationController 25、PlatformSettingController 18、PlatformInfoController 13、DataStatisticsController 16 的**路径前缀**被 `/api/admin/operation`、`/api/admin/platform`、`/api/admin/data` 等桩覆盖，类名与方法逻辑无对应） |
| `controller/api/AdminApiController.java` | 83 端点 | **无**（Java `/api/admin/users`、`/dashboard`、`/merchants`、`/announcements`、`/system/settings`、`/products`、`/services`、`/reviews`、`/activities`、`/shops/pending`、`/tasks`、`/roles`、`/permissions`、`/operation-logs`、`/no-show-records`、`/user-bans` 等；Go 仅 `/admin/dashboard` 等 6 条挂 `coreHandler.Handle`，且无 `/api` 前缀） |
| `service/{platform,api,monitor,i18n,region,currency}/**` | 48 类 / 350 方法 | **无**（仅 `platform_service.go` 11 个内存方法与 `monitor_service.go` 8 个 GORM 方法覆盖其中 19 个方法的部分语义） |
| `service/impl/` 根包（关联） | 155 类 / 1496 方法（37 个 0 字节） | **无**（与模块 14 相关的 23 类 145 方法见 §1.4，其余分属模块 01–11） |
| `resources/mapper/platform/*.xml` | 15 个 XML | **无**（Go 无对应 SQL 与 MyBatis XML） |
| `config/{SwaggerConfig,WebMvcConfig,ApiGatewayConfig,DataInitializer}.java` | 4 类 / 5 方法 | **无**（Go 无 OpenAPI 文档、静态资源映射、API 网关拦截器、默认管理员初始化；`JWTAuth`/`RoleByPath` 见 `internal/api/middleware/`） |
| `exception/ExceptionProxyHandler.java` | 13 个 `@ExceptionHandler` | **无**（仅 `middleware/error.go` 的统一 500） |

---

## 3. 逐方法对照输入、输出、执行逻辑和副作用

### 3.1 配置中心 9 端点逐方法对照（`ConfigCenterController.java` + `ConfigCenterServiceImpl.java` ↔ `platform_handler.go:72-159` + `platform_service.go:54-164`）

| Java 端点 / 方法:行号 | Java 输入、输出、逻辑与副作用 | Go 路由 / handler:行号 → service:行号 | Go 输入、输出、逻辑与副作用 | 判定 |
|---|---|---|---|---|
| `POST /api/v1/configs` `createConfig` L26 → `ConfigCenterServiceImpl.createConfig` L35-62 | `@Valid ConfigItemRequest`；校验 `configKey` 非空 L36-37（`"配置键不能为空"`）、`configValue` 非空 L39-40（`"配置值不能为空"`）、重复 key L42-45（`"配置键已存在："+key`）；默认 `configType="STRING"` L50、`status="enabled"` L53、`version=1` L54、`createdAt/updatedAt=now` L55-56、`createdBy/updatedBy="admin"` L57-58；`@Transactional` 写 `ConfigCenter` + `CREATE` 历史 L59-60；异常 HTTP 500 `"创建失败："+e.getMessage()` L32-34；成功 200 `"创建配置项成功"` L29 | `POST /api/v1/configs` `CreateConfig` L72-80 → `CreateConfig` L54-62 | `cfgReq` 仅 `configKey/configValue` `binding:"required"` L55-56；**不校验空白字符串、不校验重复 key、不忽略 `req.Status`、不设 `configType` 默认 `"STRING"`**；`Status:"active"` L58（Java `"enabled"`）、`Version:1`、无 `CreatedAt/UpdatedAt/CreatedBy/UpdatedBy`；历史 `ID:1, ChangeType:"CREATE"` L60（忽略 `ChangeReason`）；返回 200 `"创建配置项成功"` L79；绑定失败 HTTP 400 `"参数验证失败"` L75 | **偏差** |
| `PUT /api/v1/configs/{id}` `updateConfig` L38 → `updateConfig` L66-101 | `requireConfig` L200-209（`"配置项ID不能为空"` / `"配置项不存在"`）；**仅更新非 null 字段** L69-93；改 key 时重复校验 L70-77（`"配置键已存在："+key`）；`version = version==null?2:version+1` L94、`updatedAt=now` L95、`updatedBy="admin"` L96；写 `UPDATE` 历史含 `oldValue/newValue/changeReason` L98-99；异常 HTTP 500 `"更新失败："+e.getMessage()` L44-46；成功 200 `"更新配置项成功"` L41 | `PUT /api/v1/configs/:id` `UpdateConfig` L81-94 → `UpdateConfig` L63-79 | `id` 解析失败静默为 0；`cfgReq` 全部 `binding:"required"` 字段校验（连 `configType/module/description` 都要传）；**无条件覆盖全部字段**（空串会清空），无重复 key 校验、无 `updatedBy/updatedAt`；`Version++` L76；历史 `ID: len+1` L77（忽略 `ChangeReason`）；不存在返回 HTTP 404 `"配置项不存在"` L90（Java 业务异常经 `ExceptionProxyHandler:179-185` 为 HTTP 400 + `ApiResponse.error(400,"配置项不存在")`） | **偏差** |
| `GET /api/v1/configs/{key}` `getConfig` L52 → `getConfigByKey` L113-116 | `findByKey` L189-198 按 `configKey` 查并 `orderByDesc(id)` 取最新；返回 `ConfigCenterDTO`（含 `createdBy/updatedBy/createdAt/updatedAt`）；不存在 HTTP 404 `"配置项不存在"` L56-58；成功 200 `"获取配置项成功"` L59 | `GET /api/v1/configs/:key` `GetConfig` L95-103 → `GetConfigByKey` L80-89 | map 遍历取首个匹配（**无 ID desc 排序**），返回 `PlatformConfig` 指针（缺 4 个审计字段）；不存在 HTTP 404 `"配置项不存在"` L99；成功 200 `"获取配置项成功"` L102 | **偏差** |
| `GET /api/v1/configs/{key}/value` `getConfigValue` L62 → `getConfig` L104-110 | `findByKey` 后 `isEnabled` L211-213：`status==null` 或 `!"disabled".equalsIgnoreCase(status)` 才返回值；disabled 或不存在返回 null → HTTP 404 `ApiResponse.error(404)`（body `message="error"`）L66-68；成功 200 `"获取配置值成功"` L69 | `GET /api/v1/configs/:key/value` `GetConfigValue` L104-112 → `GetConfigValue` L90-96 | **不校验 `status`**，disabled 配置仍返回值；不存在 HTTP 404 `message=""` L108（Java `message="error"`）；成功 200 `"获取配置值成功"` L111 | **偏差** |
| `GET /api/v1/configs/{id}/history` `getConfigHistory` L72 → `getConfigHistory` L125-136 | `configId==null → List.of()`；按 `ConfigHistory::getId` **DESC** 排序 L132；`ConfigHistoryDTO` 含 `changeReason/createdAt/createdBy` L246-257；200 `ApiResponse.success(history)` | `GET /api/v1/configs/:key/history` `GetConfigHistory` L113-125 → `GetConfigHistory` L97-105 | 路径参数名为 `:key` 但先尝试 `strconv.ParseInt` 当 ID，失败再 `GetConfigByKey` 转 ID（兼容两种形式）；返回 `[]PlatformConfigHistory` **按插入顺序 ASC** L100-104；结构体仅 `id/configId/configKey/oldValue/newValue/changeType`（L29-36），**缺 `changeReason/createdAt/createdBy`**；`DeleteConfig` 不写 `DELETE` 历史 | **偏差** |
| `DELETE /api/v1/configs/{id}` `deleteConfig` L78 → `deleteConfig` L140-148 | `@Transactional` 删除后写 `DELETE` 历史（`oldValue=配置值, newValue=null`）L145-146；不存在 HTTP 404 `"配置项不存在"` L86-88；异常 HTTP 500 `"删除失败："+e.getMessage()` L90-92；成功 200 `"删除配置项成功", true` L83 | `DELETE /api/v1/configs/:id` `DeleteConfig` L126-133 → `DeleteConfig` L156-164 | 仅 `delete(s.configs, id)`，**不写 `DELETE` 历史**；不存在 HTTP 404 `"配置项不存在"` L129；成功 200 `"删除配置项成功", true` L132 | **偏差** |
| `GET /api/v1/configs/module/{module}` `getConfigsByModule` L96 → `getConfigsByModule` L181-187 | `eq(module)` + `orderByDesc(id)` L182-185；200 `"获取模块配置成功"` L98 | `GET /api/v1/configs/module/:module` `GetConfigsByModule` L134-137 → `GetConfigsByModule` L106-119 | 仅按 `module` 过滤，**无 ID desc 排序**；空结果返回 `[]`；200 `"获取模块配置成功"` L136 | **偏差** |
| `POST /api/v1/configs/query` `queryConfigs` L102 → `queryConfigs` L151-178 | `pageNum<1→1`、`pageSize<1→10` L153-154；`configKey like` L157、`module eq` L160、`status eq` L163、`configType eq` L166、`orderByDesc(id)` L168；`Page<>(pageNum,pageSize,all.size())` 自动算 `pages` L175-177；200 `ApiResponse.success(page)` | `POST /api/v1/configs/query` `QueryConfigs` L138-150 → `QueryConfigs` L120-150 | `cfgQueryReq` 用 JSON binding 且忽略绑定错误 L140；`pageNum==0→1` L142（**负数未归 1**，但 service L137 兜底）；`configKey` **精确匹配**而非 `like` L128；**完全忽略 `status` 与 `configType`**；无排序、无切片分页（返回全部 `records`），`total=len(records)` 且 `pages` 硬编码 `0` L148；返回键 `pageNum/pageSize` 而非 MyBatis-Plus `Page` 的 `current/size` | **偏差** |
| `GET /api/v1/configs/detail/{id}` `getConfigById` L108 → `getConfigById` L119-122 | `selectById` → `ConfigCenterDTO`；不存在 HTTP 404 `ApiResponse.error(404)` L112-114；200 `ApiResponse.success(dto)` | `GET /api/v1/configs/detail/:id` `GetConfigByID` L151-159 → `GetConfigByID` L151-155 | `id` 解析失败静默为 0；直接返回 `PlatformConfig` 指针（缺审计字段）；不存在 HTTP 404 `message=""` L155；200 `response.Success(c,"success",cfg)` L158 | **偏差** |

### 3.2 `platform_service.go` 13 方法逐方法对照（含配置历史、分页、默认值、导出、预警阈值）

| Go 方法:行号 | Go 真实实现（输入/输出/副作用） | Java 对应方法:行号 | Java 真实实现 | 判定 |
|---|---|---|---|---|
| `NewPlatformService` L38-51 | 初始化空 `configs/history` 与 5 条 `warningRules`：`{"revenue","100","lt","high"}`、`{"order","10","lt","medium"}`、`{"user","5","lt","medium"}`、`{"shop","3","lt","low"}`、`{"product","2","lt","low"}` L43-49 | `DataWarningServiceImpl()` L36-37 → `seedDefaultRules` L295-320 | 5 条默认规则：`revenue/dailyRevenue/lt/0/high`、`order/cancelRate/gt/50/high`、`user/activeUsers/lt/0/medium`、`shop/pendingShops/gt/100/medium`、`product/lowStockProducts/gt/100/medium`（**指标名、操作符、阈值、级别全部不同**） | **偏差（P0）** |
| `CreateConfig` L54-62 | 见 §3.1 | `createConfig` L35-62 | 见 §3.1 | **偏差** |
| `UpdateConfig` L63-79 | 见 §3.1 | `updateConfig` L66-101 | 见 §3.1 | **偏差** |
| `GetConfigByKey` L80-89 | 见 §3.1 | `getConfigByKey` L113-116 / `findByKey` L189-198 | 见 §3.1 | **偏差** |
| `GetConfigValue` L90-96 | 见 §3.1 | `getConfig` L104-110 / `isEnabled` L211-213 | 见 §3.1 | **偏差** |
| `GetConfigHistory` L97-105 | 见 §3.1 | `getConfigHistory` L125-136 | 见 §3.1 | **偏差** |
| `GetConfigsByModule` L106-119 | 见 §3.1 | `getConfigsByModule` L181-187 | 见 §3.1 | **偏差** |
| `QueryConfigs` L120-150 | 见 §3.1 | `queryConfigs` L151-178 | 见 §3.1 | **偏差** |
| `GetConfigByID` L151-155 | 见 §3.1 | `getConfigById` L119-122 | 见 §3.1 | **偏差** |
| `DeleteConfig` L156-164 | 见 §3.1 | `deleteConfig` L140-148 | 见 §3.1 | **偏差** |
| `GetWarningRules` L167-173 | `copy` 切片返回 5 个 `map[string]any`，每条仅 4 键 `ruleType/threshold/operator/level`；浅拷贝内部 map 仍共享 | `DataWarningServiceImpl.getWarningRules` L96-103 | 返回 `List<WarningRuleDTO>`，14 字段 L7-31；`seedDefaultRules` L295-320 设置 `enabled=true`、`checkFrequency="daily"`、`notificationMethods=["system"]`、`receivers=["admin"]` L312-316 | **偏差** |
| `UpdateWarningRule` L174-192 | 仅 4 参数 `(ruleType,threshold,operator,level)`；非空字段覆盖；**找不到 `ruleType` 仍 `return true`** L191；handler `platform_handler.go:176-185` 忽略 JSON 绑定错误并恒 `c.JSON(200,true)` | `DataWarningServiceImpl.updateWarningRule` L115-181 | 入参 `WarningRuleDTO`，支持按 `id` 或 `ruleType` 合并；新规则默认 `enabled=true`、`checkFrequency="daily"`、`notificationMethods=["system"]`、`receivers=["admin"]`、`ruleType="revenue"`、`ruleName=ruleType+"异常预警"`、`threshold="0"` L132-134,170；找不到返回 `false`；支持 `enabled/notificationMethods/receivers/checkFrequency/level` 全字段 | **偏差** |
| `DataOverview` L195-203 | 固定返回 16 个字段全 `0`（`totalUsers/todayNewUsers/totalMerchants/pendingMerchants/todayOrders/todayServiceOrders/todayProductOrders/monthRevenue/monthServiceRevenue/monthProductRevenue/totalOrders/totalReviews/averageRating/activeMerchants/activeUsers`） | `DataStatisticsServiceImpl.getOverview` L31-72 | 真实 JdbcTemplate SQL：`user` 总数、`merchant status='pending'`、`product_order`、`appointment`、`product_review`、`review`、近 7 天活跃商家/用户、`averageRating` 等 16 字段；无权限返回 HTTP 401（`DataStatisticsController.java:45-52,61`） | **仅签名（全零固定返回）** |
| `DataExportResponse` L204-211 | 固定 `{"status":"SUCCESS","fileName":"export.xlsx","fileSize":1024,"fileUrl":"/files/export.xlsx"}` | `DataExportServiceImpl.exportData` L32-52 + `buildResponse` L116-141 | `exportType` 默认 `"overview"` L34，`startDate` 默认 `now-29`、`endDate` 默认 `now` L35-37，`format` 默认 `"excel"` L38；switch 10 种类型 L39-49；序列化为 JSON 字节并按 `excel/xlsx→xlsx`、`pdf→pdf`、其他 `csv` 定扩展名 L121-122；写 `java.io.tmpdir/petshop-exports` L124；文件名 `platform_<type>_<yyyyMMddHHmmss>.<ext>` L126-128；`fileUrl="/api/admin/data/export/download/"+fileName` L129；成功 `"SUCCESS"` / 异常 `"FAILED"` L131-134 | **仅签名（硬编码固定返回）** |

**Java `DataWarningServiceImpl` 预警阈值与检测逻辑对照（Go 全部缺失）**：

| Java 方法:行号 | Java 阈值/指标/条件 | Go 现状 |
|---|---|---|
| `checkRevenueAnomaly` L204-219 | 近 24h `product_order` 状态 `paid/shipped/completed` 收入，按 `ruleByType("revenue")` 默认 `dailyRevenue lt 0 high` 触发 `createWarning("revenue", rule.getLevel(), "营收异常预警", ...)` | 无（`platform_handler.go:186` `CheckRevenue` 仅 `c.Status(200)` 空响应体） |
| `checkOrderAnomaly` L222-242 | 近 24h 取消率，默认 `cancelRate gt 50 high` | 无（`CheckOrders` L187 空 200） |
| `checkUserAnomaly` L245-259 | 近 7 天活跃用户，默认 `activeUsers lt 0 medium` | 无（`CheckUsers` L188 空 200） |
| `checkShopAnomaly` L262-275 | `merchant status='pending'`，默认 `pendingShops gt 100 medium` | 无（`CheckShops` L189 空 200） |
| `checkProductAnomaly` L278-291 | `stock <= COALESCE(low_stock_threshold, 10)`，默认 `lowStockProducts gt 100 medium` | 无（`CheckProducts` L190 空 200） |
| `violates` L330-348 | 6 个操作符 `gt/gte/lt/lte/eq/ne`，默认 `operator==null→"gt"` L337；`BigDecimal` 比较 | 无；Go `warningRules` 仅保存字符串，无任何检测/比较执行路径 |
| `handleWarning` L72-93 | 设置 `isHandled=true`、`handledTime`、`handleRemark`，`Integer.parseInt(handler.trim())` | `platform_handler.go:174` `HandleWarning` 恒 `c.JSON(200,false)` |
| `createWarning` L185-201 | `level==null→"medium"` L190 | 无 |
| `normalizeRange`（`DataStatisticsServiceImpl` L379-388） | `end==null→today`、`start==null→end-29`、`start>end` 交换 | 无；Go `RevenueStats` 等忽略 `startDate/endDate` |

### 3.3 数据统计与数据导出 26 端点逐项对照

| Java 端点（`DataStatisticsController.java` / 导出 Controller） | Java 真实逻辑 | Go 路由 → handler:行号 | Go 返回 | 判定 |
|---|---|---|---|---|
| `GET /api/admin/data/overview` L58 → `DataStatisticsServiceImpl.getOverview` L31-72 | 16 字段真实 SQL；非 admin 401 L61 | `data.GET("/overview")` L354 → `DataOverview` L162-164 | `c.JSON(200, h.svc.DataOverview())` → 16 个字段全 0 | **仅签名** |
| `GET /api/admin/data/revenue` L73 → `getRevenueStats` L75-145 | 商品收入 `paid/shipped/completed` + 服务收入 `completed`，环比上一等长周期，daily/weekly/monthly/composition | `data.GET("/revenue")` L355 → `RevenueStats` L165 | `c.JSON(200, map[string]any{})` | **缺失（空返回）** |
| `GET /api/admin/data/orders` L92 → `getOrderStats` L148-175 | status distribution、`completionRate`、`cancellationRate` | `data.GET("/orders")` L356 → `OrderStats` L166 | `{}` | **缺失** |
| `GET /api/admin/data/users` L111 → `getUserStats` L202-247 | 新增/活跃/留存 | `data.GET("/users")` L357 → `UserStats` L167 | `{}` | **缺失** |
| `GET /api/admin/data/shops` L130 → `getShopStats` L248-296 | 商家统计 | `data.GET("/shops")` L358 → `ShopStats` L168 | `{}` | **缺失** |
| `GET /api/admin/data/products` L149 → `getProductStats` L297-357 | 商品统计 | `data.GET("/products")` L359 → `ProductStats` L169 | `{}` | **缺失** |
| `POST /api/admin/data/export` L168 → `DataExportServiceImpl.exportData` L32-52 | 10 类导出 + 真实文件落盘 | `data.POST("/export")` L360 → `ExportData` L170-172 | `response.Success("success", h.svc.DataExportResponse())` → 固定 `export.xlsx/1024` | **仅签名** |
| `GET /api/admin/data/warnings` L184 → `getWarnings(status,level)` L41-63 | 按 status/level 筛选 `DataWarningDTO` | `data.GET("/warnings")` L361 → `GetWarnings` L173 | `c.JSON(200, []any{})` | **缺失** |
| `PUT /api/admin/data/warnings/{id}/handle` L202 → `handleWarning` L72-93 | 更新处理状态/备注 | `data.PUT("/warnings/:id/handle")` L362 → `HandleWarning` L174 | `c.JSON(200, false)` | **缺失** |
| `GET /api/admin/data/warnings/rules` → `getWarningRules` L96 | 14 字段规则 | `data.GET("/warnings/rules")` L363 → `GetWarningRules` L175 | `c.JSON(200, h.svc.GetWarningRules())` → 4 键 map | **偏差** |
| `PUT /api/admin/data/warnings/rules` → `updateWarningRule` L115 | 全字段合并 | `data.PUT("/warnings/rules")` L364 → `UpdateWarningRule` L176-185 | `c.JSON(200, true)`；不存在的 ruleType 也返回 true | **偏差** |
| `POST /api/admin/data/check/{revenue,orders,users,shops,products}` | 5 项真实异常检测 | `data.POST("/check/*")` L365-369 → L186-190 | `c.Status(200)` 空响应体 | **缺失** |
| `GET /api/admin/data-export/{reviews,services,platform-surveys,crm-surveys,appointments,merchant-details,products,users,survey-responses,statistics}` | 真实 Excel/CSV 文件生成与下载头 | `de.GET(...)` L322-331 → `ExportReviews` 等 L22-51 | `c.String(200,"评价数据（模拟 Excel）...")` 等 9 条模拟文本；`ExportStatistics` 返回 `{"totalReviews":0,"totalUsers":0}` | **仅签名（模拟文本）** |

### 3.4 监控告警 11 端点逐方法对照（`MonitoringController.java` + `MonitoringServiceImpl.java` + `MonitoringAlert.java` ↔ `monitor_handler.go` + `monitor_service.go` + `monitor_repository.go`）

> **关键事实**：Java `service/impl/MonitoringServiceImpl.java`（73 行）**11 个方法全为桩**（`createAlert` 返回 `0L`、`checkServiceHealth`/`detectAnomaly`/`getAlertStatistics` 返回 `Map.of()`、`sendAlertNotification`/`handleAlert`/`ignoreAlert` 返回 `false`、`getAlertsBy*` 返回 `List.of()`、`getAlertById` 返回 `null`）；而 Go `monitor_service.go` 有 8 个方法接入 GORM `monitoring_alert` 表，实际上**比 Java 直接对照实现更完整**。但 Go 与 Java 的实体契约（`entity/MonitoringAlert.java` 29 字段）和 `MonitoringController` 注解语义仍存在系统性偏差，且 Java 真正复杂的告警规则/指标采集在 `service/monitor/impl/{AlertServiceImpl,MonitorServiceImpl,BusinessMonitorServiceImpl}.java`（76 方法，全为 `return null`/`Map.of()`/`// TODO` 桩）。

| Java 端点 / 方法:行号 | Java Controller + `MonitoringServiceImpl` 行为 | Go 路由 / handler:行号 → service:行号 → repo:行号 | Go 真实逻辑与副作用 | 判定 |
|---|---|---|---|---|
| `POST /api/v1/monitoring/alerts` `createAlert` L28 → `createAlert` L18-21 | `@Valid AlertCreateRequest`（`@NotBlank` 3 项 + `@Size(max=200)` title + `@Size(max=2000)` description）；Service 恒返回 `0L`；200 `"告警创建成功", 0` | L138 → `CreateAlert` L23-31 → `CreateAlert` L26-49 → `Create` L29-31 | `dto.AlertCreateRequest` 仅 3 个 `required`，**缺长度校验**；`AlertCreateRequest.NotificationMethod/NotificationRecipient` L17-18 **被丢弃**；构造 `model.MonitoringAlert` 12 字段 + `Status:"active"` L43（Java 状态枚举为 `pending/processing/resolved/ignored`）；`repo.Create` GORM INSERT；成功返回自增 `int64(alert.ID)` + 200 `"告警创建成功"`；DB 错误返回 `0` 且仍 200；`repo==nil` 返回 `0` | **偏差（Go 有持久化，但状态与字段不等价）** |
| `POST /api/v1/monitoring/health` `checkServiceHealth` L36 → L23-26 | `@Valid HealthCheckRequest`；Service 恒 `Map.of()`；200 | L139 → `CheckServiceHealth` L33-41 → L51-53 | `dto.HealthCheckRequest` L22-29（含 `Timeout`/`Detailed`）；Service **恒 `map[string]any{}`**；200 `"success", {}` | **一致（同为桩）** |
| `POST /api/v1/monitoring/anomaly` `detectAnomaly` L44 → L28-31 | `@RequestParam String metricType, Double threshold`；Service 恒 `Map.of()`；200 | L140 → `DetectAnomaly` L48-56 → L55-57 | `detectAnomalyQuery` 用 `form:"metricType" binding:"required"`、`form:"threshold" binding:"required"` L43-46；缺参 HTTP 400 `"参数验证失败"`（Java Spring 缺参同样 400，但文案不同）；Service 恒 `{}` | **一致（同为桩，校验文案偏差）** |
| `GET /api/v1/monitoring/alerts/status/{status}` `getAlertsByStatus` L53 → L33-36 | Service 恒 `List.of()`；200 `ApiResponse.success([])` | L141 → `GetAlertsByStatus` L58-61 → L63-72 → `ListByStatus` L45-49 | GORM `Where("status = ?", status).Find`；返回 `[]model.MonitoringAlert`（仅 16 字段）；repo 错误吞掉返回 `[]`；200 `"success", list` | **偏差（Go 真实查询，字段少于 Java 实体）** |
| `GET /api/v1/monitoring/alerts/{alertId}` `getAlertById` L61 → L38-41 | Service 恒 `null`；200 `ApiResponse.success(null)` | L142 → `GetAlertByID` L63-70 → L74-83 → `GetByID` L33-43 | `alertId` 非数字返回 HTTP 400 `"参数验证失败"`；GORM `First(&out, id)`，`ErrRecordNotFound→nil,nil`；200 `"success", nil`；**成功/不存在均为 HTTP 200**（Java 同样 200），仅字段集不等价 | **偏差（Go 真实查询）** |
| `POST /api/v1/monitoring/alerts/{alertId}/notify` `sendAlertNotification` L69 → L43-46 | `@PathVariable Long alertId`；Service 恒 `false`；200 `"通知发送失败", false` | L143 → `SendAlertNotification` L72-84 → L59-61 | `alertId` 非数字 400；Service **恒 `false`**；200 `"通知发送失败", false` L79-83 | **一致（同为桩）** |
| `POST /api/v1/monitoring/alerts/{alertId}/handle` `handleAlert` L77 → L49-52 | `@RequestParam Long handlerId` 必填 + `handlerName/handleRemark/solution` 可选；Service 恒 `false`；200 `"处理失败", false` | L144 → `HandleAlert` L93-110 → L85-98 → `GetByID` + `Update` L63-65 | `handleAlertQuery` L86-91 `handlerId` required；仅写 `alert.Status = "handled"` L93 并 `repo.Update`（GORM `Save` 全行覆盖 L64）；**完全忽略 `handlerID/handlerName/handleRemark/solution`**，且 `"handled"` 不在 Java 状态枚举内（Java 注解称“标记为已解决” → `resolved`）；成功返回 200 `"处理成功", true`；不存在/DB 错误返回 200 `"处理失败", false` | **偏差（Go 有持久化，但状态值和处理人信息丢失）** |
| `POST /api/v1/monitoring/alerts/{alertId}/ignore` `ignoreAlert` L89 → L55-58 | `@RequestParam Long handlerId` 必填 + 2 可选；Service 恒 `false`；200 `"忽略失败", false` | L145 → `IgnoreAlert` L118-135 → L100-113 → `GetByID` + `Update` | 仅写 `alert.Status = "ignored"` L108 并 `Save`；**忽略 `handlerID/handlerName/handleRemark`**；成功 200 `"忽略成功", true` | **偏差（Go 有持久化，处理人信息丢失）** |
| `GET /api/v1/monitoring/alerts/statistics` `getAlertStatistics` L100 → L61-64 | Service 恒 `Map.of()`；200 | L146 → `GetAlertStatistics` L137-140 → L115-124 → `Statistics` L67-73 | GORM `COUNT(*)` 仅返回 `{"total": total}` L72；无按级别/状态/服务分组统计；repo 错误 → `{}`；200 `"success", stats` | **偏差（Go 仅总数统计）** |
| `GET /api/v1/monitoring/alerts/service/{serviceName}` `getAlertsByServiceName` L107 → L67-70 | Service 恒 `List.of()`；200 | L147 → `GetAlertsByServiceName` L142-145 → L126-135 → `ListByServiceName` L51-55 | GORM `Where("service_name = ?", name).Find`；错误吞掉返回 `[]`；200 | **偏差（Go 真实查询，字段少）** |
| `GET /api/v1/monitoring/alerts/level/{alertLevel}` `getAlertsByAlertLevel` L115 → L73-76 | Service 恒 `List.of()`；200 | L148 → `GetAlertsByAlertLevel` L147-150 → L137-146 → `ListByAlertLevel` L57-61 | GORM `Where("alert_level = ?", level).Find`；错误吞掉返回 `[]`；200 | **偏差（Go 真实查询，字段少）** |

**监控 DTO / Model 字段差异（`dto/AlertCreateRequest.java` + `entity/MonitoringAlert.java` ↔ `dto/monitor.go` + `model/monitor.go`）**：

| Java 定义 | Go 定义 | 差异 |
|---|---|---|
| `AlertCreateRequest` L10-19：`@NotBlank(message="告警类型不能为空")` / `@NotBlank(message="告警级别不能为空")` / `@NotBlank(message="告警标题不能为空")` + `@Size(max=200, message="告警标题长度不能超过200个字符")` + `@Size(max=2000, message="告警描述长度不能超过2000个字符")` | `dto/monitor.go:4-19` 仅 3 个 `binding:"required"` | 无中文校验文案；缺标题/描述长度上限；`NotificationMethod`/`NotificationRecipient` 接收但未落库 |
| `MonitoringAlert` 29 字段 L19-104：状态枚举 `pending/processing/resolved/ignored` L48；`notificationMethod/notificationStatus/notificationRecipient/notificationTime` L64-78；`handlerId/handlerName/handledAt/handleRemark/solution` L80-94；`triggerCount/firstTriggeredAt/lastTriggeredAt` L96-102 | `model/monitor.go:6-23` 仅 16 字段，缺上述 **12 个字段**；`Status` 实际写入 `active/handled/ignored` | 状态语义不兼容；通知/处理/触发次数链路无法表达；`repo.Update` 用 `Save` 全行覆盖，会清零数据库中这些列 |

### 3.5 货币 / 国际化 / 区域 16 条 Go 路由对照

| Go 路由（`router.go:2549-2564`） | Java 对应 Controller / Service | 判定 |
|---|---|---|
| `POST /api/v1/currency/rate` | `CurrencyController.updateExchangeRate` L32（`rateSource` 默认 `"MANUAL"` L38；成功 `"汇率更新成功", true`，失败 `ApiResponse.error("汇率更新失败")`）→ `CurrencyServiceImpl.updateRate` L55（恒 `false`） | **仅签名（Go `Handle` 恒 `{}`）** |
| `POST /api/v1/currency/convert` | `CurrencyController.convertCurrency` L58（返回 `originalAmount/fromCurrency/toCurrency/convertedAmount/exchangeRate/formattedAmount` 6 键）→ `CurrencyServiceImpl.convert` L45（恒 `null`） | **仅签名** |
| `GET /api/v1/currency/list` / `base` / `config/:id` / `region/:id` / `history/:fromCurrency/:id` / `GET /rate/:fromCurrency/:id` / `POST /auto-update` | `CurrencyController` L96/143/195/213/160/110/177；`CurrencyServiceImpl` L20-80 全为 `List.of()`/`null`/`false` | **缺失（Java 服务亦为桩；Go 路径参数名 `:id` 与 Java `{to}`/`{currencyCode}`/`{regionCode}` 不同但位置等价）** |
| `POST /api/v1/i18n/language/switch`、`GET /languages`、`POST /translate`、`GET /config/:id`、`GET /language/default`、`GET /language/check/:id`、`GET /resources/:id` | `LanguageController` L28/41/48/56/67/74/82；`I18nServiceImpl` L21-76 全为 `List.of()`/`null`/`false`/`Map.of()`；`LanguageController.getLanguageResources` 默认 `module="common"` L82 | **缺失（Go 路径参数名 `:id` vs Java `{code}`；`module` 默认参数未迁移）** |
| （Go 无）区域合规 | `service/region/impl/RegionComplianceServiceImpl` L19-35：**17 方法全桩**（`emptyList()/null/false/emptyMap()`） | **Go 无**（区域相关仅 `CurrencyController.getRegionDefaultCurrency` 一条路由） |

### 3.6 OpenAPI 84 路由、平台/运营/数据导出剩余桩对照

- `internal/api/handler/open_api_handler.go:15-22`：`Handle` 对 `/api/*` 84 条路由仅做一次特判——`strings.HasSuffix(path, "/sdk/latest")` 返回 HTTP 404 `{"code":404,"message":"not found","data":nil,"success":false}` L17-19，其余 **全部固定 `response.Success(c,"success",map[string]any{})`** L21。对应 Java `service/api/impl/*`（9 个实现类 60 方法）与根包 `service/impl/{ApiCallLogServiceImpl(7),SdkVersionServiceImpl(6),ApiPermissionServiceImpl(0),WebhookEventServiceImpl(0)}`：
  - `service/api/impl/ApiApplicationServiceImpl.createApplication` L28-60、`auditApplication` L61-89、`getPendingApplications` L110-117 等有真实 `@Transactional` + MyBatis-Plus 逻辑（重复名校验 `"应用名称已存在"`、默认 `ownerType="user"`、`status="pending"`）；
  - `service/api/impl/ApiGatewayServiceImpl`（15 方法）、`ApiKeyServiceImpl`（8 方法）、`WebhookEventServiceImpl`（7 方法）等亦为自动桩或基础 CRUD；
  - 判定：Go **全部 84 条为仅签名/缺失**。
- `platform_handler.go` 除 11 个配置/预警规则委托方法外，其余 **82 个方法全为固定返回**，详见 §5、§6。

### 3.7 Java 异常处理 13 类 vs Go `middleware/error.go`

`exception/ExceptionProxyHandler.java`（`@RestControllerAdvice` L30）共 13 个 `@ExceptionHandler`，与 Go `internal/api/middleware/error.go:14-28` 对照：

| Java 异常 | Java HTTP / body | Go 现状 |
|---|---|---|
| `ResourceNotFoundException` L39、`UsernameNotFoundException` L111 | HTTP 404 + `ApiResponse.error(...)` | 无区分，统一 500 `"Internal Server Error"` L26 |
| `BadRequestException` L51、`MethodArgumentNotValidException` L147、`BusinessException` L179、`PaymentException` L191 | HTTP 400；`BusinessException` body `ApiResponse.error(400, ex.getMessage())` L184；校验异常返回字段错误 map L160 | 仅 handler 内手写 `response.Error(c,400,400,"参数验证失败")`；未走 `c.Errors` 自动转换 |
| `UnauthorizedException` L63、`BadCredentialsException` L99、`AuthenticationException` L123、`JwtException` L135 | HTTP 401 | 由 `middleware.JWTAuth` 处理，但 `ErrorHandler` 无 401 分类 |
| `PermissionDeniedException` L75、`AccessDeniedException` L87 | HTTP 403 | 由 `RequireRoles("admin")` 处理，但 `ErrorHandler` 无 403 分类 |
| `ApiGatewayException` L166 | `HttpStatus.valueOf(ex.getCode())` + `ApiResponse.error(ex.getCode(), ex.getMessage())` L170-173 | 无 |
| `Exception` L203 | HTTP 500 + `ApiResponse.error` | HTTP 500 `"Internal Server Error"` L26 |

---

## 4. Java 有、Go 无的功能

1. **OA 管理后台 5 个控制器 / 43 端点**：`controller/admin/{OaApprovalController(11),OaDocumentController(12),OaMaterialController(7),OaMeetingController(6),OaTaskController(7)}`，以及 `controller/admin/oa/{ActivityController(11),AnnouncementController(8),LogController(6),NotificationController(9),RoleController(11)}` 共 45 端点；对应 `service/impl/Oa*ServiceImpl` 全部无 Go 映射。
2. **CRM 管理后台 17 个控制器 / 162 端点**：`controller/admin/crm/CrmCustomerService*`(45)、`CrmMarketing*`(27)、`CrmMember*`(41)、`CrmReputation*`(25)、`CrmUser*`(24)；对应 `service/impl/Crm*ServiceImpl` 无 Go 映射。
3. **平台 Admin API `AdminApiController` 83 端点**：`/api/admin/users`、`/merchants`、`/dashboard`、`/announcements`、`/system/settings`、`/products`、`/services`、`/reviews`、`/activities`、`/shops/pending`、`/tasks`、`/roles`、`/permissions`、`/operation-logs`、`/no-show-records`、`/user-bans`、`/service-categories/by-type/{type}`、`/service-categories/batch-import` 及批量导入/封禁/审核/任务执行等业务。
4. **`controller/api/admin/**` 9 个控制器 / 108 端点**：`CategoryAccessRuleController`(13)、`CategoryOperationLogController`(5)、`DataStatisticsController`(16)、`OperationController`(25)、`OperationUserController`(2)、`PlatformInfoController`(13)、`PlatformSettingController`(18)、`ServiceCategoryController`(6)、`ServiceTemplateController`(10)。
5. **真实统计 SQL 与预警检测引擎**：`DataStatisticsServiceImpl` L31-388（16 字段概览、营收/订单/用户/店铺/商品 5 套 JdbcTemplate SQL、日期归一化、环比、周/月聚合、异步 `CompletableFuture`）；`DataWarningServiceImpl` L41-378（预警 CRUD、5 项定时检测、6 操作符比较、规则合并默认值）；15 个 `resources/mapper/platform/*.xml`。
6. **真实文件导出**：`DataExportServiceImpl` L116-141 生成 `xlsx/csv/pdf` 文件并写入 `java.io.tmpdir/petshop-exports`，返回真实 `fileSize`、`fileUrl` 与下载端点；Go 仅返回模拟文本或固定 `1024`。
7. **配置中心事务与审计字段**：`@Transactional`、重复 key 校验、`status="disabled"` 禁用语义、`CREATE/UPDATE/DELETE` 完整历史（含 `changeReason/createdBy/createdAt`）、`like` 查询、`id DESC` 排序、真实 `pages` 计算。
8. **API 开放平台与网关**：`service/api/impl/*`（9 类 60 方法，含 `ApiGatewayServiceImpl` 15、`ApiApplicationServiceImpl` 7、`ApiKeyServiceImpl` 8、`WebhookEventServiceImpl` 7）与根包 `service/impl/ApiCallLogServiceImpl`(7)、`SdkVersionServiceImpl`(6)，Go `open_api_handler.go` 84 路由全空。
9. **配置类与初始化**：`SwaggerConfig`（OpenAPI 文档 + `JSESSIONID` Cookie 认证）、`WebMvcConfig`（`/uploads/**` 静态资源、审计拦截器）、`ApiGatewayConfig`（`/api/gateway/**` 拦截）、`DataInitializer`（默认管理员 `admin/251010`）。
10. **Java 异常细分治理**：`ExceptionProxyHandler` 13 类 `@ExceptionHandler` 与 13 种 HTTP 状态码/文案映射。
11. **货币/国际化/区域服务**：`CurrencyServiceImpl`(13)、`I18nServiceImpl`(12)、`RegionComplianceServiceImpl`(17) 共 42 方法（Java 侧亦为桩，但 Go 连 DTO/路由参数与默认 `module="common"` 也未对齐）。

---

## 5. 只实现接口/路由但没有真实业务逻辑的情况（附 Go 文件:行号与返回内容）

| Go 文件:行号 | 方法/路由范围 | 固定返回内容 |
|---|---|---|
| `platform_handler.go:22-48` | 9 条 `/api/admin/data-export/*` | `c.String(200, "评价数据（模拟 Excel）...")` 等 9 条中文模拟文本 |
| `platform_handler.go:49-51` | `/statistics` | `{"totalReviews":0,"totalUsers":0}` |
| `platform_handler.go:162-164` | `/api/admin/data/overview` | `h.svc.DataOverview()` → 16 字段全 `0`（`platform_service.go:195-203`） |
| `platform_handler.go:165-169` | `/revenue`, `/orders`, `/users`, `/shops`, `/products` | `c.JSON(200, map[string]any{})` → `{}` |
| `platform_handler.go:170-172` | `/export` | `h.svc.DataExportResponse()` → `{"status":"SUCCESS","fileName":"export.xlsx","fileSize":1024,"fileUrl":"/files/export.xlsx"}` |
| `platform_handler.go:173-174` | `/warnings`, `/warnings/{id}/handle` | `[]any{}` / `false` |
| `platform_handler.go:186-190` | 5 条 `/check/*` | `c.Status(200)` 空响应体 |
| `platform_handler.go:193-195,225-227,264-269,283-289,319-324` | `/op/users`, `/op/roles`, `/op/attendance*`, `/op/salary*`, `/op/performance*` | `{"records":[],"total":0,"pages":0,"page":0,"pageSize":10}` 或 `{"records":[],"total":0}` / `{}` / `[]` |
| `platform_handler.go:203-210,233-240,275-282,295-302,311-318,332-339,405-412,470-477,497-504,532-539` | 各 `Create*/Update*/CalculateSalary/EvaluatePerformance/CalculateSalary` 等 | 校验通过后固定 `response.Success(c,"...",1)` / `map[string]any{}` / 恒 `response.Error(c,400,400,"参数验证失败")` |
| `platform_handler.go:219-224,303-305,362-367,378-396` | `DeleteUser`/`UpdateUserStatus`/`UpdateSalarySettings`/`GetUserDetail`/`GetCurrentUser`/`UpdatePlatformInfo`/`UploadLogo`/`UpdatePlatformStatus` | 恒 `true` / 恒 `500 "更新失败"` / `"用户不存在", nil` / `400 "参数验证失败"` / `500 "multipart file required"` |
| `platform_handler.go:397-572` | 31 条 `/api/admin/platform/*`（公告、规则、设置、定价规则、促销规则、预约规则、交易规则） | `[]any{}` / `map[string]any{}` / `1` / `true`，无 service 调用 |
| `open_api_handler.go:15-22` | `openapi` 组 84 条 `/api/*` | 仅 `/sdk/latest` 返回 404 not found；其余 `response.Success(c,"success",map[string]any{})` |
| `currency_handler.go:13-15` | `currency` 组前 16 条货币/i18n 路由 | 恒 `response.Success(c,"success",map[string]any{})` |
| `monitor_handler.go:33-41,48-56,72-84` | `/health`, `/anomaly`, `/alerts/:alertId/notify` | `monitor_service.go:51-61` 恒 `{}` / `{}` / `false` |

---

## 6. 空函数、TODO、默认返回、硬编码、模拟数据和未完成分支（附文件:行号）

**Go 侧**：

1. `platform_service.go:7` 注释自述 `// PlatformService provides in-memory stubs for platform module.`；`DataOverview` L195-203 16 字段全 0；`DataExportResponse` L204-211 硬编码 `export.xlsx` / `1024` / `/files/export.xlsx`。
2. `platform_service.go:58` 硬编码 `Status:"active"`（Java `"enabled"`）；L60 历史 `ID:1`；L77 历史 `ID: len+1`；L148 `pages:0`；L191 `UpdateWarningRule` 未匹配仍 `return true`。
3. `platform_handler.go:22-48` 9 条硬编码中文模拟 Excel 文本；L194 `page:0`；L209 `CreateUser` 恒返回 ID `1`；L239/411/476/503/538 所有 `Create*` 恒返回 `1`；L363 `GetUserDetail` 与 L366 `GetCurrentUser` 恒返回 `"用户不存在", nil`；L223/304 恒 500 `"更新失败"`；L387 恒 500 `"multipart file required"`；L301/338 参数校验通过后仍恒 400 `"参数验证失败"`。
4. `platform_handler.go:574-575` `var _ = fmt.Sprintf`、`var _ = strconv.Itoa` 占位以避免未使用 import；`monitor_handler.go:152-153` `var _ = model.MonitoringAlert{}`、`var _ = fmt.Sprint` 同类占位。
5. `monitor_service.go:51-61` 3 个空函数（`CheckServiceHealth`/`DetectAnomaly`/`SendAlertNotification`）恒 `{}`/`{}`/`false`；`monitor_repository.go:67-73` `Statistics` 仅 `COUNT(*)`；L36-40 吞掉所有 DB 错误（除 NotFound 外也返回 `nil,nil`）。
6. `open_api_handler.go:17-20` 唯一硬编码分支 `/sdk/latest` → 404；`currency_handler.go:13-15` 无分支固定返回。
7. `router.go:334` 注释 `// Config center (public? tests use admin token; endpoints no auth in Java? Actually SecurityConfig may require auth for /api/v1/configs? p0p1 unauth expects 401/403/404. We'll protect with JWTAuth)` 表明鉴权策略未经确认；L410-411 `plat.Use(middleware.RequireRoles("admin"))` 重复注册两次。
8. `middleware/error.go:26` 非 `*apperr.Error` 一律 500 `"Internal Server Error"`，无 Java 13 类 `@ExceptionHandler` 细分。

**Java 侧（说明迁移基线本身也含大量桩）**：

9. `service/impl/MonitoringServiceImpl.java:18-70` 11 方法全桩：`0L`/`Map.of()`/`List.of()`/`null`/`false`。
10. `service/monitor/impl/AlertServiceImpl.java:21-149`（26 方法）、`BusinessMonitorServiceImpl.java`（22 方法）、`MonitorServiceImpl.java`（28 方法）：全为 `return null`/`Map.of()`/`List.of()`/`// TODO`（如 `AlertServiceImpl.java:76-83` `triggerAlert`/`checkAndTriggerAlerts`/`acknowledgeAlert` 为 `// TODO`）。
11. `service/currency/impl/CurrencyServiceImpl.java:20-82`（13 方法）、`service/i18n/impl/I18nServiceImpl.java:21-78`（12 方法）、`service/region/impl/RegionComplianceServiceImpl.java:19-35`（17 方法）：全为 `List.of()`/`null`/`false`/`Map.of()`。
12. `service/platform/impl/DataStatisticsServiceImpl.java:373-375` `clearCache()` 空实现（无内存缓存）；`service/impl/` 根包 **37 个 0 字节空文件**（含 `AdminServiceImpl.java`、`SystemSettingsServiceImpl.java`、`AnnouncementServiceImpl.java`）。
13. `service/impl/ConfigCenterServiceImpl.java` 和 `service/platform/impl/{DataStatisticsServiceImpl,DataExportServiceImpl,DataWarningServiceImpl}` 是本模块 Java 侧少数有真实逻辑的实现，见 §3.1–3.3。

---

## 7. Java 特殊业务判断、默认值、边界条件是否完整迁移（逐条列出 Java 条件与 Go 现状）

| # | Java 条件 / 默认值 / 边界 | Java 源码位置 | Go 现状 | 是否完整迁移 |
|---|---|---|---|---|
| 1 | `configKey` 为空/空白 → `BusinessException("配置键不能为空")`；`configValue` 空 → `"配置值不能为空"` | `ConfigCenterServiceImpl.java:36-41` | `platform_handler.go:55-56` 仅 `binding:"required"`，空白字符串 `"  "` 可通过；`platform_service.go:54` 无校验 | **否** |
| 2 | 创建/改 key 重复校验 `"配置键已存在："+key` | `ConfigCenterServiceImpl.java:42-45,70-77` | `platform_service.go:54,63` 完全缺失，允许重复 key | **否** |
| 3 | `configType` 默认 `"STRING"`；`status` 默认 `"enabled"`；`version=1`；`createdBy/updatedBy="admin"`；`createdAt/updatedAt=now` | `ConfigCenterServiceImpl.java:50-58` | `platform_service.go:58` 无 `configType` 默认、`Status:"active"`、无时间戳与审计人 | **否** |
| 4 | `getConfig` 仅 `status==null` 或 `!"disabled".equalsIgnoreCase(status)` 返回值 | `ConfigCenterServiceImpl.java:104-110,211-213` | `platform_service.go:90-96` 无禁用判断 | **否** |
| 5 | `findByKey` 按 `orderByDesc(id)` 取最新；`getConfigHistory` 按 `ConfigHistory::getId` DESC | `ConfigCenterServiceImpl.java:189-198,125-136` | `platform_service.go:80-89` map 遍历无序；L97-105 按插入顺序 ASC | **否** |
| 6 | 更新为**局部更新**（仅非 null 字段）；`version==null?2:version+1`；`updatedAt/updatedBy` | `ConfigCenterServiceImpl.java:69-96` | `platform_service.go:63-79` 无条件全字段覆盖；`Version++`；无 `updatedAt/updatedBy` | **否** |
| 7 | `deleteConfig` 写 `DELETE` 历史（`oldValue=配置值,newValue=null`） | `ConfigCenterServiceImpl.java:140-148` | `platform_service.go:156-164` 仅删 map 项，不写历史 | **否** |
| 8 | `queryConfigs`：`pageNum<1→1`、`pageSize<1→10`、`configKey like`、`module/status/configType eq`、`id DESC`、`pages=ceil(total/pageSize)` | `ConfigCenterServiceImpl.java:151-178` | `platform_service.go:120-150`：忽略 `status/configType`，`configKey` 精确匹配，无排序/no切片，`pages` 恒 `0` | **否** |
| 9 | `getConfigById(null)` / `requireConfig(null)` → `"配置项ID不能为空"` / `"配置项不存在"` | `ConfigCenterServiceImpl.java:200-209` | `platform_handler.go:82,127,152` `strconv.ParseInt` 错误静默为 `0`；`UpdateConfig` 不存在的 id 返回 HTTP 404 而非 Java 400，且文案 `"参数验证失败"` 非 `"配置项ID不能为空"` | **否** |
| 10 | `ApiResponse.error(404)` → `{"code":404,"message":"error","data":null}` | `dto/ApiResponse.java:45-48`、`ConfigCenterController.java:66,112` | `platform_handler.go:108,155` `response.Error(c,404,404,"")` → `message=""` | **否** |
| 11 | `BusinessException` 全局 HTTP 400 + `ApiResponse.error(400, ex.getMessage())`；创建/更新/删除异常 HTTP 500 `"创建失败："+e.getMessage()` 等 | `exception/ExceptionProxyHandler.java:179-185`、`ConfigCenterController.java:32-34,44-46,90-92` | `platform_handler.go:75,85,140` 校验失败 HTTP 400 `"参数验证失败"`；业务异常不会到达 handler；`UpdateConfig` 不存在 HTTP 404 | **否** |
| 12 | 默认预警规则 5 条：`revenue dailyRevenue lt 0 high`、`order cancelRate gt 50 high`、`user activeUsers lt 0 medium`、`shop pendingShops gt 100 medium`、`product lowStockProducts gt 100 medium` | `DataWarningServiceImpl.java:295-320` | `platform_service.go:43-49`：`revenue 100 lt high`、`order 10 lt medium`、`user 5 lt medium`、`shop 3 lt low`、`product 2 lt low` | **否** |
| 13 | `warningRules` 完整 DTO 14 字段；新规则默认 `enabled=true`、`checkFrequency="daily"`、`notificationMethods=["system"]`、`receivers=["admin"]` | `dto/platform/WarningRuleDTO.java:9-31`、`DataWarningServiceImpl.java:132-134,170,312-316` | `platform_service.go:167-192` 仅 4 键 map，无默认值/查找失败返回 `false` | **否** |
| 14 | `violates` 支持 `gt/gte/lt/lte/eq/ne`，默认 `gt`；6 个真实检测含时间窗与 `stock <= COALESCE(low_stock_threshold,10)` | `DataWarningServiceImpl.java:204-291,330-348` | 5 个 `/check/*` 仅 `c.Status(200)`（`platform_handler.go:186-190`） | **否** |
| 15 | `createWarning` 默认 `level="medium"`；`handleWarning` 设 `isHandled/handledTime/handleRemark` | `DataWarningServiceImpl.java:72-93,185-201` | `GetWarnings` 恒 `[]`、`HandleWarning` 恒 `false`（`platform_handler.go:173-174`） | **否** |
| 16 | `DataStatisticsController.isAdminAuthenticated` 非 admin → HTTP 401 空响应体；5 个统计接口 `startDate/endDate` 必填 | `controller/api/admin/DataStatisticsController.java:45-52,61,80,99` | `router.go:350-352` 用 JWT + `RequireRoles("admin")`，但缺参/非 admin 错误格式由中间件决定；`RevenueStats` 等忽略日期参数 | **否** |
| 17 | `normalizeRange`：`end==null→today`、`start==null→end-29`、`start>end` 交换 | `DataStatisticsServiceImpl.java:379-388` | 无 | **否** |
| 18 | 导出默认 `exportType="overview"`、`startDate=now-29`、`endDate=now`、`format="excel"`；10 种类型；`excel/xlsx→xlsx`、`pdf→pdf`、其他 `csv` | `DataExportServiceImpl.java:32-52,116-141` | `platform_handler.go:170-172` + `platform_service.go:204-211` 固定 `export.xlsx/1024`；`de` 组 9 条返回中文模拟文本 | **否** |
| 19 | 导出文件名 `platform_<type>_<yyyyMMddHHmmss>.<ext>`、`fileUrl="/api/admin/data/export/download/"+fileName`、失败状态 `"FAILED"` | `DataExportServiceImpl.java:23,124-134` | `export.xlsx`、`/files/export.xlsx`、恒 `"SUCCESS"` | **否** |
| 20 | `MonitoringAlert` 状态枚举 `pending/processing/resolved/ignored`；级别 `info/warning/critical/emergency` | `entity/MonitoringAlert.java:48,26` | `monitor_service.go:43` 写 `"active"`；L93 写 `"handled"`；L108 写 `"ignored"`；无枚举校验 | **否** |
| 21 | `AlertCreateRequest` `@NotBlank` 3 项 + `@Size(max=200)` + `@Size(max=2000)` + 中文文案 | `dto/AlertCreateRequest.java:10-27` | `dto/monitor.go:4-19` 仅 3 个 `required`，无长度限制，统一 `"参数验证失败"` | **否** |
| 22 | `handleAlert` 需记录 `handlerId/handlerName/handledAt/handleRemark/solution`；`ignoreAlert` 需记录处理人/备注 | `MonitoringController.java:77-97`、`entity/MonitoringAlert.java:80-94` | `monitor_service.go:85-113` 仅改 `Status`，全部处理人参数被丢弃 | **否** |
| 23 | `MonitoringAlert` 通知字段 `notificationMethod/Status/Recipient/Time` 与触发次数/首末触发时间 | `entity/MonitoringAlert.java:64-102` | `model/monitor.go:6-23` 全缺；`dto/monitor.go:17-18` 接收但不落库 | **否** |
| 24 | `getAlertStatistics` Java 为 `Map.of()`；`AlertServiceImpl.getAlertStatistics(startTime,endTime)` 未实现；真实统计应含分组 | `MonitoringServiceImpl.java:61-64`、`AlertServiceImpl.java:101` | `monitor_repository.go:67-73` 仅 `COUNT(*)` → `{"total":total}` | **部分（超过 Java 桩，但无分组）** |
| 25 | `CurrencyController.updateExchangeRate` 默认 `rateSource="MANUAL"`；`convertCurrency` 6 键响应；`LanguageController.getLanguageResources` 默认 `module="common"` | `controller/CurrencyController.java:38,66-72`、`controller/LanguageController.java:82` | `currency_handler.go:13-15` 恒 `{}`；`router.go:2561` 路径为 `/v1/i18n/resources/:id`，无 `module` 默认值处理 | **否** |
| 26 | `ConfigCenterController.createConfig` HTTP 200 + `"创建配置项成功"`；`updateConfig` 异常 HTTP 500 `"更新失败："+msg` | `controller/api/ConfigCenterController.java:29,44-46` | `platform_handler.go:79` 文案一致；L85 绑定错误为 HTTP 400 `"参数验证失败"`；业务异常不进入 controller catch | **部分** |

---

## 8. 原有业务功能是否被合并、拆分或改变

1. **配置中心鉴权方式改变**：Java `ConfigCenterController` 在 `/api/v1/configs` 上依赖 Spring Security 会话/JWT 配置；Go `router.go:334-336` 明确加 `JWTAuth`+`RoleByPath`，并使用内存 map 而非数据库。
2. **配置历史路径与参数语义改变**：Java `GET /api/v1/configs/{id}/history`（`Long id`）；Go `router.go:345` 注册为 `GET /:key/history`，`platform_handler.go:113-125` 先按数字解析为 ID、失败再按 key 查——虽兼容 key 形式，但返回历史为插入顺序且缺 3 个字段。
3. **数据导出被拆成两套互不兼容实现**：Java `DataStatisticsController./export` + 10 类 `data-export/*` 均由 `DataExportServiceImpl` 生成真实文件；Go 拆为 `data.POST("/export")`（固定 JSON 元数据）与 `de.GET(...)`（9 条中文模拟文本），且 Go 没有 Java 的 `/api/admin/data/export/download/{fileName}` 下载端点。
4. **预警规则与监控告警分离且语义混淆**：Java `DataWarningServiceImpl` 管业务数据预警（5 条 `revenue/order/user/shop/product` 阈值），`MonitoringController`/`MonitoringServiceImpl` 管技术告警；Go 把业务预警规则放进 `platform_service.go`（5 条完全不同阈值），技术告警放 `monitor_service.go`（GORM），且 `monitor` 用 `active/handled/ignored` 而非 Java 的 `pending/processing/resolved/ignored`。
5. **运营与平台设置被压缩为静态响应**：Java `OperationController`(25)、`PlatformSettingController`(18)、`PlatformInfoController`(13) 在 Go 被合并进单一 `platform_handler.go` 的 `op`(27) 与 `plat`(31) 分组，统一返回 `1/true/{}/[]`，分页结构亦不统一（`{"records":[],"total":0,"pages":0,"page":0,"pageSize":10}` vs `{"records":[],"total":0}` vs `[]`）。
6. **AdminApiController 的 `/api/admin/*` 路由被替换**：Java `/api/admin/users`、`/dashboard`、`/merchants` 等 83 端点在 Go 无 `/api` 前缀版本（`/admin/dashboard`、`/admin/users` 等 6 条挂 `coreHandler.Handle` 无鉴权），另有 `/api/admin/operation`、`/api/admin/platform`、`/api/admin/data` 三组不同路径，前端调用路径语义被彻底改变。
7. **开放平台 84 条路由合并到单一 `OpenAPIHandler.Handle`**：Java 分散在 `service/api/impl/*` 与 `controller/api/*` 的应用申请、API Key、网关、SDK 版本、Webhook 业务被统一折叠为一个固定空 map 函数（仅 `/sdk/latest` 特判 404）。
8. **货币/i18n/运营纠纷共用 `CurrencyHandler.Handle`**：16 条货币/i18n 路由与 41 条运营路由（模块 13）共用同一个 3 行固定返回函数，模块边界被打乱。
9. **Go 监控实现反向增加持久化**：Java `MonitoringServiceImpl` 全桩，Go 引入 `monitor_repository.go` 真实 GORM 表，属于实现深度改变（功能超集但契约不等价）。
10. **响应包装差异**：Java `DataStatisticsController` 返回裸 DTO、`ConfigCenterController` 返回 `ResponseEntity<ApiResponse<...>>`；Go `platform_handler.go` 混用 `c.JSON(200, ...)`、`c.String(200, ...)`、`c.Status(200)` 与 `response.Success/Error`，同一 `/api/admin/data` 组内 4 种响应风格并存。

---

## 9. Go 中是否存在功能重复或调用链断裂

1. **调用链大面积断裂**：`platform_handler.go` 仅 import `internal/service`（L7），且 93 个方法中只有 11 个调用 `h.svc`；`open_api_handler.go`（L3-9）、`currency_handler.go` 均不 import `service`/`repository`；`cmd/server/main.go:69-70` 注入的 `PlatformService` 仅服务 11 个入口，`openAPIHandler`（L96）与 `currencyHandler`（L97）为无服务空壳。
2. **配置中心与预警规则共用 `PlatformService` 内存状态，无持久化**：`configs/history/warningRules` 仅存在于进程内存（`platform_service.go:11-15`），重启即丢失；与 `monitor_service.go` 的 GORM 持久化割裂。
3. **数据重复与分区**：`platform_handler.go:162-190` 的 `/api/admin/data/*`（overview/export/warnings/rules/check）与 `platform_handler.go:22-51` 的 `/api/admin/data-export/*` 存在「导出」语义重复但实现完全不同；`GetWarningRules`/`UpdateWarningRule` 与 `Check*` 各自独立，规则更新永不触发任何检测。
4. **中间件重复注册**：`router.go:410-411` 对 `plat` 组连续两次 `plat.Use(middleware.RequireRoles("admin"))`；`router.go:334` 注释明确表达对 `/api/v1/configs` 是否需要鉴权的不确定。
5. **路径参数与 Java 契约不一致**：`cfgs` 组 `/:key/history`（`router.go:345`）vs Java `/{id}/history`；`currency` 组 `/v1/currency/rate/:fromCurrency/:id`、`/v1/i18n/resources/:id`（`router.go:2552,2561`）vs Java `{to}`/`{code}`；位置等价但语义名称改变。
6. **监控仓储错误处理掩盖故障**：`monitor_service.go:79-82` 对 `repo.GetByID` 的任何 error 都返回 `nil`；`monitor_repository.go:36-40` 把非 NotFound 的 DB 错误也转成 `nil,nil`，导致 `HandleAlert`/`IgnoreAlert` 把数据库故障误判为「告警不存在」并返回 `false`；`monitor_repository.go:64` 的 `Save` 全行覆盖可能清零 Go model 未映射的 Java 列。
7. **路由覆盖空缺**：Java `AdminApiController` 83 个 `/api/admin/*` 端点在 Go 无对应注册，仅 `/admin/dashboard`、`/admin/users`、`/admin/merchants` 等 6 条无鉴权路由挂 `coreHandler.Handle`（`router.go:2608-2613`），路径与鉴权均不一致。
8. **死代码占位**：`platform_handler.go:574-575`、`monitor_handler.go:152-153` 的 `var _ = ...` 仅用于消除未使用 import；`platform_handler.go:374-376` 定义 `platformInfoReq` 但 `UpdatePlatformInfo` L378 使用 `map[string]any`，结构体完全未用。

---

## 10. 待验证映射（标记「待验证」并说明原因）

1. **待验证**：Go `currency` 组 `/api/v1/currency/rate/:fromCurrency/:id`（`router.go:2552`）与 Java `CurrencyController.java:110` `/api/v1/currency/rate/{from}/{to}` 的运行时位置参数绑定。原因：两者第二段参数名不同（`:id` vs `{to}`），但 Gin 与 Spring 均按位置取值，需 HTTP 实测确认前端传参方式。
2. **待验证**：Go `router.go:334` 注释「Config center (public? ... p0p1 unauth expects 401/403/404. We'll protect with JWTAuth)」中 `/api/v1/configs` 的实际 Java SecurityConfig 鉴权要求。原因：需读取 `config/SecurityConfig.java` 与集成测试确认匿名访问应返回 401/403 还是 404。
3. **待验证**：Go `monitor_repository.go:25` `NewMonitorRepository(db)` 所连数据库中 `monitoring_alert` 表的实际列定义。原因：若该表由 Java Flyway 迁移创建（含 `notification_*`/`handler_*`/`trigger_count` 等 12 列），Go `model.MonitoringAlert` 的 `Save` 全行覆盖是否会导致这些列被清零，需数据库 schema 与实测确认。
4. **待验证**：`controller/api/AdminApiController.java` 83 个 `/api/admin/*` 端点与 Go `coreHandler.Handle`（`router.go:2608-2613`，`/admin/*` 无 `/api` 前缀）及 `platformHandler` 三组路径的实际前端调用关系。原因：需对照前端请求日志或 API 网关路由表确认是否存在路径重写。
5. **待验证**：`resources/mapper/platform/*.xml` 15 个 XML 与 `mapper/platform/**` 3 个 Java Mapper 接口的实际注入与 SQL 调用链。原因：`service/platform/impl/**` 若仅继承 MyBatis-Plus `ServiceImpl` 而未注入这些 Mapper，XML 可能未被使用；需运行时 SQL 追踪确认。
6. **待验证**：`service/impl/` 根包 37 个 0 字节 `.java` 文件是否为构建产物缺失或刻意占位。原因：静态源码为空，无法确认是否有其他模块依赖其 Bean 名称（如 `AdminServiceImpl`、`SystemSettingsServiceImpl`）。
7. **待验证**：`config/ApiGatewayConfig.java`  `/api/gateway/**` 拦截链路与 Go `internal/api/middleware/` 中 `JWTAuth`/`RoleByPath`/`RequireRoles` 的等价性。原因：需读取 `interceptor/ApiGatewayInterceptor.java` 与 `config/SecurityConfig.java` 才能确认限流、签名与白名单规则。

---

## 模块结论

- **Java 方法总数**：**811**（指定清单 38 个 Controller 450 端点 + 关联 `MonitoringController` 11 端点 + 指定清单 48 个服务类 350 方法；不含 `service/impl/` 根包 155 类 1496 个关联方法、4 个 config 类 5 个方法与 15 个 Mapper XML）。其中 Java 侧具真实计算/持久化/文件生成的核心方法集中在 `ConfigCenterServiceImpl`（15 方法）、`DataStatisticsServiceImpl`（18 方法，SQL 查询为主）、`DataExportServiceImpl`（14 方法）、`DataWarningServiceImpl`（17 方法）与 `ApiApplicationServiceImpl`/`ApiGatewayServiceImpl` 等少量类；`MonitoringServiceImpl`、`CurrencyServiceImpl`、`I18nServiceImpl`、`RegionComplianceServiceImpl`、`service/monitor/impl/*` 全为桩。
- **Go 真实实现方法数**：**19 / 811**（服务层唯一业务方法口径：`platform_service.go` 11 个内存配置/规则方法 + `monitor_service.go` 8 个 GORM 告警方法，均有行为偏差；对应 `platform_handler.go` 11 个、`monitor_handler.go` 8 个委托入口，不重复计数；`monitor_repository.go` 7 个 GORM 方法为底层支撑另计）。按 Go 路由入口口径：93 条 `platform_handler` 路由中 11 条接入真实内存服务、11 条 `monitor` 路由中 8 条接入 GORM、84 条 `openapi` + 16 条 `currency/i18n` + 10 条 `data-export` + 14 条 `data` 统计/预警 + 58 条运营/平台设置共 **182 条路由真实实现数为 0**。
- **迁移状态**：**极小部分实现（内存配置中心 + GORM 告警 CRUD），其余全部未迁移（固定返回 / 空响应 / 模拟文本）**；其中监控告警持久化超过 Java 基线但契约不等价。

### P0 缺陷清单

1. `platform_service.go:54-164` 配置中心与 `ConfigCenterServiceImpl.java:35-178` 在**默认值**（`active` vs `enabled`、无 `STRING`）、**重复 key 校验**、**禁用状态 `isEnabled`**、**局部更新**、**DELETE 历史**、**历史排序与字段**、**`configKey like` 与 `status/configType` 过滤**、**真实分页与 `pages`** 上系统性偏差，且纯内存无持久化。
2. `platform_service.go:43-49` 5 条预警规则阈值与 `DataWarningServiceImpl.java:295-320` **完全不同**（如 `revenue 100 lt high` vs `dailyRevenue lt 0 high`；`order 10 lt medium` vs `cancelRate gt 50 high`），且 `platform_handler.go:186-190` 5 个 `/check/*` 为空 200，检测引擎与 6 操作符比较全缺失。
3. `platform_handler.go:162-190` 与 `platform_service.go:195-211`：统计概览 16 字段全 0、5 项统计恒 `{}`、导出固定 `export.xlsx/1024`、`GetWarnings` 恒 `[]`、`HandleWarning` 恒 `false`；Java `DataStatisticsServiceImpl`（458 行真实 SQL）与 `DataExportServiceImpl`（153 行真实文件生成）完全未迁移。
4. `monitor_service.go:43,93` 使用 Java 未定义的状态值 `"active"`/`"handled"`（Java 枚举 `pending/processing/resolved/ignored`），且 `HandleAlert`/`IgnoreAlert` L85-113 完全丢弃 `handlerId/handlerName/handleRemark/solution`；`model/monitor.go:6-23` 缺 Java `MonitoringAlert` 12 个字段，`monitor_repository.go:64` `Save` 全行覆盖可能清零数据库列。
5. `controller/admin/**`（27 类 / 250 端点）、`controller/api/admin/**`（9 类 / 108 端点）、`AdminApiController`（83 端点）与 15 个 `mapper/platform/*.xml` 在 Go 完全无对应；`open_api_handler.go:21` 84 条开放平台路由与 `currency_handler.go:13-15` 16 条货币/i18n 路由全为固定 `{}`。

### P1 缺陷清单

1. 状态码与错误文案不一致：`platform_handler.go:108,155` 404 `message=""`（Java `"error"`）；`platform_handler.go:90` 404 `"配置项不存在"`（Java `BusinessException` 经 `ExceptionProxyHandler.java:179-185` 为 HTTP 400）；`platform_handler.go:75,85` 400 `"参数验证失败"` vs Java `"配置键不能为空"`/`"配置值不能为空"`；`middleware/error.go:26` 无 Java 13 类 `@ExceptionHandler` 细分。
2. `platform_handler.go:82,127,152` `strconv.ParseInt` 错误静默为 `0`；`UpdateWarningRule` L176-185 与 `platform_service.go:174-192` 对未知 `ruleType` 仍返回 `true`；`QueryConfigs` L140 忽略 JSON 绑定错误；负数 `pageNum` 仅在 service 层兜底。
3. `platform_handler.go:22-49` 9 条数据导出返回中文模拟文本，且 `ExportStatistics` 返回 `{"totalReviews":0,"totalUsers":0}`；Java 导出为二进制文件 + `Content-Disposition` 下载头与 `/api/admin/data/export/download/{fileName}`。
4. 运营/平台设置 58 条路由（`platform_handler.go:193-572`）全部返回固定 `1/true/{}/[]`，分页结构至少 4 种互不兼容；`UpdatePlatformInfo`/`UpdatePlatformStatus`/`CalculateSalary`/`EvaluatePerformance` 等参数校验通过后仍恒 400/500；`platformInfoReq` L374-376 定义未使用。
5. 监控 3 个方法 `monitor_service.go:51-61` 为桩；`dto/monitor.go:4-19` 缺 `@Size(max=200/2000)` 与中文错误文案；`monitor_repository.go:36-40,67-73` 吞掉 DB 错误且统计仅 `COUNT(*)`；`monitor_handler.go:152-153` 死代码占位。
6. `config/{SwaggerConfig,WebMvcConfig,ApiGatewayConfig,DataInitializer}.java` 无 Go 对应（OpenAPI 文档、`/uploads/**` 静态资源、API 网关拦截器、默认管理员初始化）；`router.go:410-411` 重复注册 `RequireRoles("admin")`；`router.go:334` 鉴权策略待确认。
