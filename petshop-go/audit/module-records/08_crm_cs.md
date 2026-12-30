# 模块 08：CRM 与客服——逐方法源码对照审计

审计对象：Java 源码 `/home/user/codebuddy/petshop/src/main/java/com/petshop/` 与 Go 重写 `/home/user/codebuddy/petshop/petshop-go/`。清单辅助：`/tmp/petshop_inventory.json`；关键逻辑均逐文件打开源码核对。

---

## 1. Java 所有对外接口和内部业务方法

### 1.1 对外端点（按类列完整清单）

#### `controller/ComplaintEscalationController.java`（base=`/api/v1/complaints`，9 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| POST | `/api/v1/complaints/check/{complaintId}` | `checkAndEscalate` | @Parameter(description = "投诉ID", example = "1" | ResponseEntity<ApiResponse<ComplaintEscalation>> |
| POST | `/api/v1/complaints/escalate` | `escalateComplaint` | @Parameter(description = "升级请求" | ResponseEntity<ApiResponse<ComplaintEscalation>> |
| GET | `/api/v1/complaints/status/{status}` | `getEscalationsByStatus` | @Parameter(description = "状态", example = "pending" | ResponseEntity<ApiResponse<List<ComplaintEscalation>>> |
| GET | `/api/v1/complaints/{complaintId}/escalations` | `getEscalationsByComplaint` | @Parameter(description = "投诉ID", example = "1" | ResponseEntity<ApiResponse<List<ComplaintEscalation>>> |
| GET | `/api/v1/complaints/escalations/{escalationId}` | `getEscalation` | @Parameter(description = "升级记录ID", example = "1" | ResponseEntity<ApiResponse<ComplaintEscalation>> |
| POST | `/api/v1/complaints/escalations/{escalationId}/approve` | `approveEscalation` | @Parameter(description = "升级记录ID", example = "1" | ResponseEntity<ApiResponse<Boolean>> |
| POST | `/api/v1/complaints/escalations/{escalationId}/notify` | `notifyEscalation` | @Parameter(description = "升级记录ID", example = "1" | ResponseEntity<ApiResponse<Void>> |
| POST | `/api/v1/complaints/escalations/check-timeout` | `checkTimeout` |  | ResponseEntity<ApiResponse<Void>> |
| GET | `/api/v1/complaints/{complaintId}/escalation-count` | `getEscalationCount` | @Parameter(description = "投诉ID", example = "1" | ResponseEntity<ApiResponse<Integer>> |

#### `controller/CustomerServiceWorkbenchController.java`（base=`/api/v1/workbench`，15 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| POST | `/api/v1/workbench/login` | `agentLogin` | @Parameter(description = "登录请求" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/v1/workbench/pending-sessions/{agentId}` | `getPendingSessions` | @Parameter(description = "客服ID" | ResponseEntity<ApiResponse<List<CustomerServiceSession>>> |
| POST | `/api/v1/workbench/assign` | `assignSession` | @Parameter(description = "分配请求" | ResponseEntity<ApiResponse<Boolean>> |
| POST | `/api/v1/workbench/take-over/{sessionId}` | `takeOverSession` | @Parameter(description = "会话ID" | ResponseEntity<ApiResponse<Boolean>> |
| POST | `/api/v1/workbench/record-call` | `recordCall` | @Parameter(description = "会话ID" | ResponseEntity<ApiResponse<Boolean>> |
| POST | `/api/v1/workbench/quality-check` | `performQualityCheck` | @Parameter(description = "质检请求" | ResponseEntity<ApiResponse<Boolean>> |
| GET | `/api/v1/workbench/sessions/{sessionId}` | `getSession` | @Parameter(description = "会话ID" | ResponseEntity<ApiResponse<CustomerServiceSession>> |
| GET | `/api/v1/workbench/sessions/agent/{agentId}` | `getSessionsByAgent` | @Parameter(description = "客服ID" | ResponseEntity<ApiResponse<List<CustomerServiceSession>>> |
| GET | `/api/v1/workbench/sessions/user/{userId}` | `getSessionsByUser` | @Parameter(description = "用户ID" | ResponseEntity<ApiResponse<List<CustomerServiceSession>>> |
| GET | `/api/v1/workbench/sessions/merchant/{merchantId}` | `getSessionsByMerchant` | @Parameter(description = "商家ID" | ResponseEntity<ApiResponse<List<CustomerServiceSession>>> |
| GET | `/api/v1/workbench/waiting-sessions` | `getWaitingSessions` |  | ResponseEntity<ApiResponse<List<CustomerServiceSession>>> |
| GET | `/api/v1/workbench/active-count/{agentId}` | `getActiveSessionCount` | @Parameter(description = "客服ID" | ResponseEntity<ApiResponse<Integer>> |
| GET | `/api/v1/workbench/statistics/{agentId}` | `getAgentStatistics` | @Parameter(description = "客服ID" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| POST | `/api/v1/workbench/close/{sessionId}` | `closeSession` | @Parameter(description = "会话ID" | ResponseEntity<ApiResponse<Boolean>> |
| POST | `/api/v1/workbench/transfer/{sessionId}` | `transferSession` | @Parameter(description = "会话ID" | ResponseEntity<ApiResponse<Boolean>> |

#### `controller/admin/crm/CrmCustomerServiceAgentController.java`（base=`/api/admin/crm/service/agents`，12 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/crm/service/agents` | `getAgents` | @Parameter(description = "页码", example = "1" | ApiResponse<PageResponse<CrmCustomerServiceAgent>> |
| GET | `/api/admin/crm/service/agents/active` | `getAllActiveAgents` |  | ApiResponse<List<CrmCustomerServiceAgent>> |
| GET | `/api/admin/crm/service/agents/{agentId}` | `getAgentDetail` | @Parameter(description = "客服人员 ID", required = true | ApiResponse<CrmCustomerServiceAgent> |
| POST | `/api/admin/crm/service/agents` | `createAgent` | @RequestBody CrmCustomerServiceAgent agent | ApiResponse<CrmCustomerServiceAgent> |
| PUT | `/api/admin/crm/service/agents/{agentId}` | `updateAgent` | @Parameter(description = "客服人员 ID", required = true | ApiResponse<CrmCustomerServiceAgent> |
| DELETE | `/api/admin/crm/service/agents/{agentId}` | `deleteAgent` | @Parameter(description = "客服人员 ID", required = true | ApiResponse<Boolean> |
| DELETE | `/api/admin/crm/service/agents/batch` | `batchDeleteAgents` | @Parameter(description = "客服人员 ID 列表", required = true | ApiResponse<Boolean> |
| PUT | `/api/admin/crm/service/agents/{agentId}/status` | `updateAgentStatus` | @Parameter(description = "客服人员 ID", required = true | ApiResponse<CrmCustomerServiceAgent> |
| GET | `/api/admin/crm/service/agents/statistics` | `getAgentStatistics` |  | ApiResponse<Map<String, Object>> |
| GET | `/api/admin/crm/service/agents/available` | `getAvailableAgents` |  | ApiResponse<List<CrmCustomerServiceAgent>> |
| POST | `/api/admin/crm/service/agents/{agentId}/assign-ticket` | `assignTicketToAgent` | @Parameter(description = "客服人员 ID", required = true | ApiResponse<CrmCustomerServiceAgent> |
| GET | `/api/admin/crm/service/agents/{agentId}/stats` | `getAgentStats` | @Parameter(description = "客服人员 ID", required = true | ApiResponse<Map<String, Object>> |

#### `controller/admin/crm/CrmCustomerServiceSatisfactionController.java`（base=`/api/admin/crm/service/satisfaction`，10 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/crm/service/satisfaction/list` | `getSatisfactionList` | @Parameter(description = "页码", example = "1" | ApiResponse<PageResponse<CrmCustomerServiceSatisfaction>> |
| GET | `/api/admin/crm/service/satisfaction/{satisfactionId}` | `getSatisfactionDetail` | @Parameter(description = "满意度 ID", required = true | ApiResponse<CrmCustomerServiceSatisfaction> |
| GET | `/api/admin/crm/service/satisfaction/overview` | `getSatisfactionOverview` |  | ApiResponse<Map<String, Object>> |
| GET | `/api/admin/crm/service/satisfaction/agents/{agentId}/performance` | `getAgentPerformance` | @Parameter(description = "客服人员 ID", required = true | ApiResponse<Map<String, Object>> |
| GET | `/api/admin/crm/service/satisfaction/trends` | `getSatisfactionTrends` | @Parameter(description = "开始日期", required = true | ApiResponse<List<Map<String, Object>>> |
| GET | `/api/admin/crm/service/satisfaction/agents/{agentId}/statistics` | `getAgentStatistics` | @Parameter(description = "客服人员 ID", required = true | ApiResponse<Map<String, Object>> |
| POST | `/api/admin/crm/service/satisfaction/{satisfactionId}/reply` | `replySatisfaction` | @Parameter(description = "满意度 ID", required = true | ApiResponse<CrmCustomerServiceSatisfaction> |
| POST | `/api/admin/crm/service/satisfaction` | `createSatisfaction` | @RequestBody CrmCustomerServiceSatisfaction satisfaction | ApiResponse<CrmCustomerServiceSatisfaction> |
| DELETE | `/api/admin/crm/service/satisfaction/{satisfactionId}` | `deleteSatisfaction` | @Parameter(description = "满意度 ID", required = true | ApiResponse<Boolean> |
| DELETE | `/api/admin/crm/service/satisfaction/batch` | `batchDeleteSatisfactions` | @Parameter(description = "满意度 ID 列表", required = true | ApiResponse<Boolean> |

#### `controller/admin/crm/CrmCustomerServiceScriptController.java`（base=`/api/admin/crm/service/scripts`，11 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/crm/service/scripts` | `getScripts` | @Parameter(description = "页码", example = "1" | ApiResponse<PageResponse<CrmCustomerServiceScript>> |
| GET | `/api/admin/crm/service/scripts/active` | `getAllActiveScripts` |  | ApiResponse<List<CrmCustomerServiceScript>> |
| GET | `/api/admin/crm/service/scripts/{scriptId}` | `getScriptDetail` | @Parameter(description = "话术 ID", required = true | ApiResponse<CrmCustomerServiceScript> |
| POST | `/api/admin/crm/service/scripts` | `createScript` | @RequestBody CrmCustomerServiceScript script | ApiResponse<CrmCustomerServiceScript> |
| PUT | `/api/admin/crm/service/scripts/{scriptId}` | `updateScript` | @Parameter(description = "话术 ID", required = true | ApiResponse<CrmCustomerServiceScript> |
| DELETE | `/api/admin/crm/service/scripts/{scriptId}` | `deleteScript` | @Parameter(description = "话术 ID", required = true | ApiResponse<Boolean> |
| DELETE | `/api/admin/crm/service/scripts/batch` | `batchDeleteScripts` | @Parameter(description = "话术 ID 列表", required = true | ApiResponse<Boolean> |
| PUT | `/api/admin/crm/service/scripts/{scriptId}/status` | `updateScriptStatus` | @Parameter(description = "话术 ID", required = true | ApiResponse<CrmCustomerServiceScript> |
| GET | `/api/admin/crm/service/scripts/statistics` | `getScriptStatistics` |  | ApiResponse<Map<String, Object>> |
| GET | `/api/admin/crm/service/scripts/search` | `searchScripts` | @Parameter(description = "搜索关键字", required = true | ApiResponse<List<CrmCustomerServiceScript>> |
| POST | `/api/admin/crm/service/scripts/{scriptId}/increment-usage` | `incrementUsageCount` | @Parameter(description = "话术 ID", required = true | ApiResponse<Boolean> |

#### `controller/admin/crm/CrmCustomerServiceTicketController.java`（base=`/api/admin/crm/service/tickets`，12 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/crm/service/tickets` | `getTickets` | @Parameter(description = "页码", example = "1" | ApiResponse<PageResponse<CrmCustomerServiceTicket>> |
| GET | `/api/admin/crm/service/tickets/{ticketId}` | `getTicketDetail` | @Parameter(description = "工单 ID", required = true | ApiResponse<CrmCustomerServiceTicket> |
| POST | `/api/admin/crm/service/tickets/assign` | `assignTicket` | @Parameter(description = "工单 ID", required = true | ApiResponse<CrmCustomerServiceTicket> |
| PUT | `/api/admin/crm/service/tickets/{ticketId}/resolve` | `resolveTicket` | @Parameter(description = "工单 ID", required = true | ApiResponse<CrmCustomerServiceTicket> |
| PUT | `/api/admin/crm/service/tickets/{ticketId}/status` | `updateTicketStatus` | @Parameter(description = "工单 ID", required = true | ApiResponse<CrmCustomerServiceTicket> |
| POST | `/api/admin/crm/service/tickets` | `createTicket` | @RequestBody CrmCustomerServiceTicket ticket | ApiResponse<CrmCustomerServiceTicket> |
| DELETE | `/api/admin/crm/service/tickets/{ticketId}` | `deleteTicket` | @Parameter(description = "工单 ID", required = true | ApiResponse<Boolean> |
| DELETE | `/api/admin/crm/service/tickets/batch` | `batchDeleteTickets` | @Parameter(description = "工单 ID 列表", required = true | ApiResponse<Boolean> |
| GET | `/api/admin/crm/service/tickets/statistics` | `getTicketStatistics` |  | ApiResponse<Map<String, Object>> |
| GET | `/api/admin/crm/service/tickets/unassigned` | `getUnassignedTickets` |  | ApiResponse<List<CrmCustomerServiceTicket>> |
| GET | `/api/admin/crm/service/tickets/agent/{agentId}` | `getAgentTickets` | @Parameter(description = "客服人员 ID", required = true | ApiResponse<List<CrmCustomerServiceTicket>> |
| POST | `/api/admin/crm/service/tickets/{ticketId}/satisfaction` | `addSatisfaction` | @Parameter(description = "工单 ID", required = true | ApiResponse<CrmCustomerServiceTicket> |

#### `controller/admin/crm/CrmMarketingCampaignController.java`（base=`/api/admin/crm/marketing/campaigns`，9 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/crm/marketing/campaigns` | `getCampaigns` | @Parameter(description = "页码", example = "1" | ResponseEntity<ApiResponse<Page<CrmMarketingCampaign>>> |
| GET | `/api/admin/crm/marketing/campaigns/{id}` | `getCampaign` | @Parameter(description = "活动 ID", example = "1" | ResponseEntity<ApiResponse<CrmMarketingCampaign>> |
| POST | `/api/admin/crm/marketing/campaigns` | `createCampaign` | @Parameter(description = "活动信息" | ResponseEntity<ApiResponse<CrmMarketingCampaign>> |
| PUT | `/api/admin/crm/marketing/campaigns/{id}` | `updateCampaign` | @Parameter(description = "活动 ID", example = "1" | ResponseEntity<ApiResponse<CrmMarketingCampaign>> |
| DELETE | `/api/admin/crm/marketing/campaigns/{id}` | `deleteCampaign` | @Parameter(description = "活动 ID", example = "1" | ResponseEntity<ApiResponse<Void>> |
| DELETE | `/api/admin/crm/marketing/campaigns/batch` | `batchDeleteCampaigns` | @Parameter(description = "活动 ID 列表", example = "[1,2,3]" | ResponseEntity<ApiResponse<Void>> |
| POST | `/api/admin/crm/marketing/campaigns/{id}/activate` | `activateCampaign` | @Parameter(description = "活动 ID", example = "1" | ResponseEntity<ApiResponse<CrmMarketingCampaign>> |
| POST | `/api/admin/crm/marketing/campaigns/{id}/deactivate` | `deactivateCampaign` | @Parameter(description = "活动 ID", example = "1" | ResponseEntity<ApiResponse<CrmMarketingCampaign>> |
| GET | `/api/admin/crm/marketing/campaigns/{id}/statistics` | `getCampaignStatistics` | @Parameter(description = "活动 ID", example = "1" | ResponseEntity<ApiResponse<Object>> |

#### `controller/admin/crm/CrmMarketingCouponController.java`（base=`/api/admin/crm/marketing/coupons`，12 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/crm/marketing/coupons` | `getCoupons` | @Parameter(description = "页码", example = "1" | ResponseEntity<ApiResponse<Page<CrmCoupon>>> |
| GET | `/api/admin/crm/marketing/coupons/{id}` | `getCoupon` | @Parameter(description = "优惠券 ID", example = "1" | ResponseEntity<ApiResponse<CrmCoupon>> |
| POST | `/api/admin/crm/marketing/coupons` | `createCoupon` | @Parameter(description = "优惠券信息" | ResponseEntity<ApiResponse<CrmCoupon>> |
| PUT | `/api/admin/crm/marketing/coupons/{id}` | `updateCoupon` | @Parameter(description = "优惠券 ID", example = "1" | ResponseEntity<ApiResponse<CrmCoupon>> |
| DELETE | `/api/admin/crm/marketing/coupons/{id}` | `deleteCoupon` | @Parameter(description = "优惠券 ID", example = "1" | ResponseEntity<ApiResponse<Void>> |
| DELETE | `/api/admin/crm/marketing/coupons/batch` | `batchDeleteCoupons` | @Parameter(description = "优惠券 ID 列表", example = "[1,2,3]" | ResponseEntity<ApiResponse<Void>> |
| POST | `/api/admin/crm/marketing/coupons/{id}/enable` | `enableCoupon` | @Parameter(description = "优惠券 ID", example = "1" | ResponseEntity<ApiResponse<CrmCoupon>> |
| POST | `/api/admin/crm/marketing/coupons/{id}/disable` | `disableCoupon` | @Parameter(description = "优惠券 ID", example = "1" | ResponseEntity<ApiResponse<CrmCoupon>> |
| POST | `/api/admin/crm/marketing/coupons/issue` | `issueCoupon` | @Parameter(description = "发放信息" | ResponseEntity<ApiResponse<CrmCouponInstance>> |
| POST | `/api/admin/crm/marketing/coupons/batch-issue` | `batchIssueCoupon` | @Parameter(description = "批量发放信息" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/admin/crm/marketing/coupons/statistics` | `getCouponStatistics` | @Parameter(description = "优惠券 ID", example = "1" | ResponseEntity<ApiResponse<Object>> |
| GET | `/api/admin/crm/marketing/coupons/{id}/instances` | `getCouponInstances` | @Parameter(description = "优惠券 ID", example = "1" | ResponseEntity<ApiResponse<List<CrmCouponInstance>>> |

#### `controller/admin/crm/CrmMarketingStatisticsController.java`（base=`/api/admin/crm/marketing/statistics`，6 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/crm/marketing/statistics/{campaignId}` | `getCampaignEffectiveness` | @Parameter(description = "活动 ID", example = "1" | ResponseEntity<ApiResponse<Object>> |
| GET | `/api/admin/crm/marketing/statistics/roi` | `getRoiAnalysis` | @Parameter(description = "开始日期", example = "2024-01-01" | ResponseEntity<ApiResponse<Object>> |
| GET | `/api/admin/crm/marketing/statistics/conversion` | `getConversionAnalysis` | @Parameter(description = "开始日期", example = "2024-01-01" | ResponseEntity<ApiResponse<Object>> |
| GET | `/api/admin/crm/marketing/statistics/overview` | `getMarketingOverview` |  | ResponseEntity<ApiResponse<Object>> |
| GET | `/api/admin/crm/marketing/statistics/trend` | `getCampaignTrend` | @Parameter(description = "开始日期", example = "2024-01-01" | ResponseEntity<ApiResponse<Object>> |
| GET | `/api/admin/crm/marketing/statistics/coupons` | `getCouponStatistics` | @Parameter(description = "优惠券 ID", example = "1" | ResponseEntity<ApiResponse<Object>> |

#### `controller/admin/crm/CrmMemberBenefitController.java`（base=`/api/admin/crm/members`，11 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/crm/members/benefits` | `getBenefits` | @Parameter(description = "页码", example = "1" | ResponseEntity<ApiResponse<Page<CrmMemberBenefit>>> |
| GET | `/api/admin/crm/members/benefits/{benefitId}` | `getBenefit` | @Parameter(description = "会员权益 ID", example = "1" | ResponseEntity<ApiResponse<CrmMemberBenefit>> |
| POST | `/api/admin/crm/members/benefits` | `createBenefit` | @Parameter(description = "会员权益信息" | ResponseEntity<ApiResponse<CrmMemberBenefit>> |
| PUT | `/api/admin/crm/members/benefits/{benefitId}` | `updateBenefit` | @Parameter(description = "会员权益 ID", example = "1" | ResponseEntity<ApiResponse<CrmMemberBenefit>> |
| DELETE | `/api/admin/crm/members/benefits/{benefitId}` | `deleteBenefit` | @Parameter(description = "会员权益 ID", example = "1" | ResponseEntity<ApiResponse<Void>> |
| DELETE | `/api/admin/crm/members/benefits/batch` | `batchDeleteBenefits` | @Parameter(description = "会员权益 ID 列表" | ResponseEntity<ApiResponse<Void>> |
| GET | `/api/admin/crm/members/levels/{levelId}/benefits` | `getBenefitsByLevel` | @Parameter(description = "会员等级 ID", example = "1" | ResponseEntity<ApiResponse<List<CrmMemberBenefit>>> |
| GET | `/api/admin/crm/members/benefits/active` | `getActiveBenefits` |  | ResponseEntity<ApiResponse<List<CrmMemberBenefit>>> |
| PUT | `/api/admin/crm/members/benefits/{benefitId}/enable` | `enableBenefit` | @Parameter(description = "会员权益 ID", example = "1" | ResponseEntity<ApiResponse<CrmMemberBenefit>> |
| PUT | `/api/admin/crm/members/benefits/{benefitId}/disable` | `disableBenefit` | @Parameter(description = "会员权益 ID", example = "1" | ResponseEntity<ApiResponse<CrmMemberBenefit>> |
| GET | `/api/admin/crm/members/benefits/statistics` | `getBenefitStatistics` |  | ResponseEntity<ApiResponse<Map<String, Object>>> |

#### `controller/admin/crm/CrmMemberLevelController.java`（base=`/api/admin/crm/members`，10 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/crm/members/levels` | `getLevels` | @Parameter(description = "页码", example = "1" | ResponseEntity<ApiResponse<Page<CrmMemberLevel>>> |
| GET | `/api/admin/crm/members/levels/{levelId}` | `getLevel` | @Parameter(description = "会员等级 ID", example = "1" | ResponseEntity<ApiResponse<CrmMemberLevel>> |
| POST | `/api/admin/crm/members/levels` | `createLevel` | @Parameter(description = "会员等级信息" | ResponseEntity<ApiResponse<CrmMemberLevel>> |
| PUT | `/api/admin/crm/members/levels/{levelId}` | `updateLevel` | @Parameter(description = "会员等级 ID", example = "1" | ResponseEntity<ApiResponse<CrmMemberLevel>> |
| DELETE | `/api/admin/crm/members/levels/{levelId}` | `deleteLevel` | @Parameter(description = "会员等级 ID", example = "1" | ResponseEntity<ApiResponse<Void>> |
| DELETE | `/api/admin/crm/members/levels/batch` | `batchDeleteLevels` | @Parameter(description = "会员等级 ID 列表" | ResponseEntity<ApiResponse<Void>> |
| PUT | `/api/admin/crm/members/levels/{levelId}/enable` | `enableLevel` | @Parameter(description = "会员等级 ID", example = "1" | ResponseEntity<ApiResponse<CrmMemberLevel>> |
| PUT | `/api/admin/crm/members/levels/{levelId}/disable` | `disableLevel` | @Parameter(description = "会员等级 ID", example = "1" | ResponseEntity<ApiResponse<CrmMemberLevel>> |
| GET | `/api/admin/crm/members/levels/active` | `getActiveLevels` |  | ResponseEntity<ApiResponse<List<CrmMemberLevel>>> |
| GET | `/api/admin/crm/members/levels/statistics` | `getLevelStatistics` |  | ResponseEntity<ApiResponse<Map<String, Object>>> |

#### `controller/admin/crm/CrmMemberPointsController.java`（base=`/api/admin/crm/members`，9 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/crm/members/points/user/{userId}` | `getPointsByUser` | @Parameter(description = "用户 ID", example = "1" | ResponseEntity<ApiResponse<CrmMemberPoints>> |
| GET | `/api/admin/crm/members/points/{memberId}` | `getPointsByMember` | @Parameter(description = "会员 ID", example = "1" | ResponseEntity<ApiResponse<CrmMemberPoints>> |
| POST | `/api/admin/crm/members/points/adjust` | `adjustPoints` | @Parameter(description = "积分调整信息" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| POST | `/api/admin/crm/members/points/adjust/batch` | `batchAdjustPoints` | @Parameter(description = "积分调整信息" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/admin/crm/members/points/{memberId}/history` | `getPointsHistory` | @Parameter(description = "会员 ID", example = "1" | ResponseEntity<ApiResponse<Page<CrmMemberPointsLog>>> |
| GET | `/api/admin/crm/members/points/{memberId}/statistics` | `getPointsStatistics` | @Parameter(description = "会员 ID", example = "1" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/admin/crm/members/points/{memberId}/trend` | `getPointsTrend` | @Parameter(description = "会员 ID", example = "1" | ResponseEntity<ApiResponse<List<Map<String, Object>>>> |
| POST | `/api/admin/crm/members/points` | `createPoints` | @Parameter(description = "积分账户信息" | ResponseEntity<ApiResponse<CrmMemberPoints>> |
| PUT | `/api/admin/crm/members/points/{pointsId}` | `updatePoints` | @Parameter(description = "积分账户 ID", example = "1" | ResponseEntity<ApiResponse<CrmMemberPoints>> |

#### `controller/admin/crm/CrmMemberStatisticsController.java`（base=`/api/admin/crm/members`，11 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/crm/members/statistics/overview` | `getOverview` |  | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/admin/crm/members/statistics/renewal` | `getRenewalAnalysis` |  | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/admin/crm/members/statistics/distribution` | `getLevelDistribution` |  | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/admin/crm/members/statistics/trend` | `getTrendAnalysis` | @Parameter(description = "开始日期", example = "2024-01-01" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/admin/crm/members/statistics` | `getStatistics` | @Parameter(description = "页码", example = "1" | ResponseEntity<ApiResponse<Page<CrmMemberStatistics>>> |
| GET | `/api/admin/crm/members/statistics/{date}` | `getStatisticsByDate` | @Parameter(description = "统计日期", example = "2024-01-01" | ResponseEntity<ApiResponse<CrmMemberStatistics>> |
| POST | `/api/admin/crm/members/statistics` | `createStatistics` | @Parameter(description = "统计数据信息" | ResponseEntity<ApiResponse<CrmMemberStatistics>> |
| PUT | `/api/admin/crm/members/statistics/{id}` | `updateStatistics` | @Parameter(description = "统计数据 ID", example = "1" | ResponseEntity<ApiResponse<CrmMemberStatistics>> |
| DELETE | `/api/admin/crm/members/statistics/{id}` | `deleteStatistics` | @Parameter(description = "统计数据 ID", example = "1" | ResponseEntity<ApiResponse<Void>> |
| POST | `/api/admin/crm/members/statistics/generate/{date}` | `generateDailyStatistics` | @Parameter(description = "统计日期", example = "2024-01-01" | ResponseEntity<ApiResponse<CrmMemberStatistics>> |
| POST | `/api/admin/crm/members/statistics/generate/all` | `generateAllStatistics` |  | ResponseEntity<ApiResponse<Void>> |

#### `controller/admin/crm/CrmReputationIncentiveController.java`（base=`/api/admin/crm/reputation/incentives`，10 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/crm/reputation/incentives` | `getIncentiveList` | @Parameter(description = "页码", example = "1" | ResponseEntity<ApiResponse<Page<CrmReputationIncentive>>> |
| GET | `/api/admin/crm/reputation/incentives/{incentiveId}` | `getIncentiveDetail` | @Parameter(description = "激励 ID", required = true | ResponseEntity<ApiResponse<CrmReputationIncentive>> |
| POST | `/api/admin/crm/reputation/incentives` | `createIncentive` | @Parameter(description = "激励策略信息", required = true | ResponseEntity<ApiResponse<CrmReputationIncentive>> |
| PUT | `/api/admin/crm/reputation/incentives/{incentiveId}` | `updateIncentive` | @Parameter(description = "激励 ID", required = true | ResponseEntity<ApiResponse<CrmReputationIncentive>> |
| DELETE | `/api/admin/crm/reputation/incentives/{incentiveId}` | `deleteIncentive` | @Parameter(description = "激励 ID", required = true | ResponseEntity<ApiResponse<Boolean>> |
| DELETE | `/api/admin/crm/reputation/incentives/batch` | `batchDeleteIncentives` | @Parameter(description = "激励 ID 列表", required = true | ResponseEntity<ApiResponse<Boolean>> |
| PUT | `/api/admin/crm/reputation/incentives/{incentiveId}/enable` | `enableIncentive` | @Parameter(description = "激励 ID", required = true | ResponseEntity<ApiResponse<CrmReputationIncentive>> |
| PUT | `/api/admin/crm/reputation/incentives/{incentiveId}/disable` | `disableIncentive` | @Parameter(description = "激励 ID", required = true | ResponseEntity<ApiResponse<CrmReputationIncentive>> |
| GET | `/api/admin/crm/reputation/incentives/active` | `getActiveIncentives` |  | ResponseEntity<ApiResponse<List<CrmReputationIncentive>>> |
| GET | `/api/admin/crm/reputation/incentives/statistics` | `getIncentiveStatistics` |  | ResponseEntity<ApiResponse<Map<String, Object>>> |

#### `controller/admin/crm/CrmReputationReviewController.java`（base=`/api/admin/crm/reputation`，8 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/crm/reputation/reviews` | `getReviewList` | @Parameter(description = "页码", example = "1" | ResponseEntity<ApiResponse<Page<CrmReputationReview>>> |
| GET | `/api/admin/crm/reputation/reviews/{reviewId}` | `getReviewDetail` | @Parameter(description = "评价 ID", required = true | ResponseEntity<ApiResponse<CrmReputationReview>> |
| PUT | `/api/admin/crm/reputation/reviews/{reviewId}/verify` | `verifyReview` | @Parameter(description = "评价 ID", required = true | ResponseEntity<ApiResponse<CrmReputationReview>> |
| PUT | `/api/admin/crm/reputation/reviews/{reviewId}/incentivize` | `incentivizeReview` | @Parameter(description = "评价 ID", required = true | ResponseEntity<ApiResponse<CrmReputationReview>> |
| DELETE | `/api/admin/crm/reputation/reviews/{reviewId}` | `deleteReview` | @Parameter(description = "评价 ID", required = true | ResponseEntity<ApiResponse<Boolean>> |
| DELETE | `/api/admin/crm/reputation/reviews/batch` | `batchDeleteReviews` | @Parameter(description = "评价 ID 列表", required = true | ResponseEntity<ApiResponse<Boolean>> |
| GET | `/api/admin/crm/reputation/statistics` | `getReviewStatistics` |  | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/admin/crm/reputation/rating-distribution` | `getRatingDistribution` |  | ResponseEntity<ApiResponse<List<Map<String, Object>>>> |

#### `controller/admin/crm/CrmReputationStatisticsController.java`（base=`/api/admin/crm/reputation/statistics`，7 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/crm/reputation/statistics/overview` | `getOverview` |  | ResponseEntity<ApiResponse<ReputationOverviewDTO>> |
| GET | `/api/admin/crm/reputation/statistics/trends` | `getTrends` | @Parameter(description = "开始日期", example = "2024-01-01" | ResponseEntity<ApiResponse<List<Map<String, Object>>>> |
| GET | `/api/admin/crm/reputation/statistics/distribution` | `getDistribution` |  | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/admin/crm/reputation/statistics/suggestions` | `getSuggestions` |  | ResponseEntity<ApiResponse<List<Map<String, Object>>>> |
| GET | `/api/admin/crm/reputation/statistics/list` | `getStatisticsList` | @Parameter(description = "页码", example = "1" | ResponseEntity<ApiResponse<com.baomidou.mybatisplus.extension.plugins.pagination.Page<CrmReputationStatistics>>> |
| GET | `/api/admin/crm/reputation/statistics/{id}` | `getStatisticsDetail` | @Parameter(description = "统计 ID", required = true | ResponseEntity<ApiResponse<CrmReputationStatistics>> |
| GET | `/api/admin/crm/reputation/statistics/merchant-ranking` | `getMerchantRanking` | @Parameter(description = "返回数量", example = "10" | ResponseEntity<ApiResponse<List<Map<String, Object>>>> |

#### `controller/admin/crm/CrmUserBehaviorController.java`（base=`/api/admin/crm/users`，7 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/crm/users/{userId}/behaviors` | `getUserBehaviors` | @Parameter(description = "用户 ID", required = true | ApiResponse<PageResponse<CrmUserBehavior>> |
| GET | `/api/admin/crm/users/{userId}/analytics` | `getUserBehaviorAnalytics` | @Parameter(description = "用户 ID", required = true | ApiResponse<Map<String, Object>> |
| GET | `/api/admin/crm/users/{userId}/behaviors/range` | `getUserBehaviorsByTimeRange` | @Parameter(description = "用户 ID", required = true | ApiResponse<List<CrmUserBehavior>> |
| GET | `/api/admin/crm/users/{userId}/behaviors/type/{behaviorType}` | `getUserBehaviorsByType` | @Parameter(description = "用户 ID", required = true | ApiResponse<List<CrmUserBehavior>> |
| POST | `/api/admin/crm/users/{userId}/behaviors` | `recordBehavior` | @Parameter(description = "用户 ID", required = true | ApiResponse<Boolean> |
| GET | `/api/admin/crm/users/behaviors/statistics` | `getBehaviorStatistics` |  | ApiResponse<Map<String, Object>> |
| GET | `/api/admin/crm/users/{userId}/behaviors/type/{behaviorType}/count` | `countUserBehaviorByType` | @Parameter(description = "用户 ID", required = true | ApiResponse<Integer> |

#### `controller/admin/crm/CrmUserProfileController.java`（base=`/api/admin/crm`，8 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/crm/users` | `getUsers` | @Parameter(description = "页码", example = "1" | ApiResponse<PageResponse<CrmUserProfile>> |
| GET | `/api/admin/crm/users/{userId}` | `getUserDetail` | @Parameter(description = "用户 ID", required = true | ApiResponse<CrmUserProfile> |
| PUT | `/api/admin/crm/users/{userId}/tags` | `updateUserTags` | @Parameter(description = "用户 ID", required = true | ApiResponse<Boolean> |
| PUT | `/api/admin/crm/users/{userId}/freeze` | `freezeUser` | @Parameter(description = "用户 ID", required = true | ApiResponse<Boolean> |
| PUT | `/api/admin/crm/users/{userId}/unfreeze` | `unfreezeUser` | @Parameter(description = "用户 ID", required = true | ApiResponse<Boolean> |
| GET | `/api/admin/crm/users/statistics` | `getUserStatistics` |  | ApiResponse<Map<String, Object>> |
| POST | `/api/admin/crm/users/profile` | `createProfile` | @Parameter(description = "用户档案信息", required = true | ApiResponse<CrmUserProfile> |
| PUT | `/api/admin/crm/users/profile` | `updateProfile` | @Parameter(description = "用户档案信息", required = true | ApiResponse<CrmUserProfile> |

#### `controller/admin/crm/CrmUserRiskController.java`（base=`/api/admin/crm`，9 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/crm/users/risks` | `getRiskUsers` | @Parameter(description = "页码", example = "1" | ApiResponse<PageResponse<CrmUserRisk>> |
| POST | `/api/admin/crm/users/{userId}/violation` | `recordViolation` | @Parameter(description = "用户 ID", required = true | ApiResponse<Boolean> |
| GET | `/api/admin/crm/users/churn-warning` | `getChurnWarningUsers` | @Parameter(description = "流失概率阈值", example = "0.6" | ApiResponse<List<CrmUserRisk>> |
| GET | `/api/admin/crm/users/{userId}/risk` | `getUserRisk` | @Parameter(description = "用户 ID", required = true | ApiResponse<CrmUserRisk> |
| PUT | `/api/admin/crm/users/{userId}/risk-level` | `updateUserRiskLevel` | @Parameter(description = "用户 ID", required = true | ApiResponse<Boolean> |
| PUT | `/api/admin/crm/users/{userId}/churn-probability` | `updateUserChurnProbability` | @Parameter(description = "用户 ID", required = true | ApiResponse<Boolean> |
| PUT | `/api/admin/crm/users/{userId}/warning` | `markUserWarning` | @Parameter(description = "用户 ID", required = true | ApiResponse<Boolean> |
| GET | `/api/admin/crm/users/high-risk` | `getHighRiskUsers` |  | ApiResponse<List<CrmUserRisk>> |
| GET | `/api/admin/crm/users/risks/statistics` | `getRiskStatistics` |  | ApiResponse<Map<String, Object>> |

#### `controller/api/ChatbotController.java`（base=`/api/v1/chatbot`，7 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| POST | `/api/v1/chatbot/chat` | `chat` | @Valid @RequestBody @Parameter(description = "对话请求" | ResponseEntity<ApiResponse<ChatbotResponse>> |
| POST | `/api/v1/chatbot/escalate` | `escalateToHuman` | @RequestBody @Parameter(description = "转人工请求" | ResponseEntity<ApiResponse<ChatbotResponse>> |
| GET | `/api/v1/chatbot/history` | `getChatHistory` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<ChatbotLog>>> |
| POST | `/api/v1/chatbot/feedback` | `submitFeedback` | @RequestBody @Parameter(description = "反馈请求" | ResponseEntity<ApiResponse<Boolean>> |
| GET | `/api/v1/chatbot/suggestions` | `getSuggestions` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<String>>> |
| POST | `/api/v1/chatbot/detect-intent` | `detectIntent` | @RequestBody @Parameter(description = "意图检测请求" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/v1/chatbot/stats` | `getChatStats` |  | ResponseEntity<ApiResponse<Map<String, Object>>> |

#### `controller/api/TicketController.java`（base=`/api/v1/tickets`，11 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| POST | `/api/v1/tickets` | `createTicket` | @Valid @RequestBody @Parameter(description = "工单创建请求" | ResponseEntity<ApiResponse<Long>> |
| PUT | `/api/v1/tickets/{id}/assign` | `assignTicket` | @PathVariable @Parameter(description = "工单ID" | ResponseEntity<ApiResponse<Boolean>> |
| PUT | `/api/v1/tickets/{id}/status` | `updateTicketStatus` | @PathVariable @Parameter(description = "工单ID" | ResponseEntity<ApiResponse<Boolean>> |
| GET | `/api/v1/tickets/{id}` | `getTicketById` | @PathVariable @Parameter(description = "工单ID" | ResponseEntity<ApiResponse<Ticket>> |
| GET | `/api/v1/tickets/assignee/{assigneeId}` | `getTicketsByAssignee` | @PathVariable @Parameter(description = "分配人ID" | ResponseEntity<ApiResponse<List<Ticket>>> |
| GET | `/api/v1/tickets/status/{status}` | `getTicketsByStatus` | @PathVariable @Parameter(description = "工单状态" | ResponseEntity<ApiResponse<List<Ticket>>> |
| GET | `/api/v1/tickets/merchant` | `getTicketsByMerchant` |  | ResponseEntity<ApiResponse<List<Ticket>>> |
| GET | `/api/v1/tickets/my` | `getMyTickets` |  | ResponseEntity<ApiResponse<List<Ticket>>> |
| PUT | `/api/v1/tickets/{id}` | `updateTicket` | @PathVariable @Parameter(description = "工单ID" | ResponseEntity<ApiResponse<Boolean>> |
| DELETE | `/api/v1/tickets/{id}` | `deleteTicket` | @PathVariable @Parameter(description = "工单ID" | ResponseEntity<ApiResponse<Boolean>> |
| GET | `/api/v1/tickets/stats` | `getTicketStats` |  | ResponseEntity<ApiResponse<Map<String, Object>>> |

小计：**204 个对外端点**（CRM 管理端 17 类 162 个 + 客服 4 类 42 个）。

### 1.2 内部业务方法（按类列完整清单）

- `service/cs/ChatbotService.java`（接口，方法由对应 impl 实现）
#### `service/cs/impl/ChatbotServiceImpl.java`（20 个 public 方法，全部为空壳）
`matchQuestion(String question)->ChatbotKnowledge`；`matchByKeyword(String keyword)->ChatbotKnowledge`；`matchByIntent(String message)->ChatbotKnowledge`；`chat(String sessionId, String message, Integer userId, Integer merchantId)->ChatbotConversation`；`recordConversation(String sessionId, String userMessage, String botMessage, Long knowledgeId, BigDecimal confidence, Boolean isTransferred, String transferReason, Integer userId, Integer merchantId)->ChatbotConversation`；`markHelpful(Long conversationId, Boolean isHelpful)->void`；`getConversationHistory(String sessionId)->List<ChatbotConversation>`；`getUserConversations(Integer userId, Integer limit)->List<ChatbotConversation>`；`searchKnowledge(String keyword, Integer limit)->List<ChatbotKnowledge>`；`createKnowledge(ChatbotKnowledge knowledge)->ChatbotKnowledge`；`updateKnowledge(Long id, ChatbotKnowledge knowledge)->ChatbotKnowledge`；`deleteKnowledge(Long id)->void`；`incrementHitCount(Long knowledgeId)->void`；`incrementUsefulCount(Long knowledgeId)->void`；`incrementNotUsefulCount(Long knowledgeId)->void`；`getStatistics()->Map<String, Object>`；`getAverageConfidence()->Double`；`getTotalConversations()->Long`；`getTransferredCount()->Long`；`getHelpfulCount()->Long`

- `service/crm/CrmCustomerServiceAgentService.java`（接口，方法由对应 impl 实现）
- `service/crm/CrmCustomerServiceSatisfactionService.java`（接口，方法由对应 impl 实现）
- `service/crm/CrmCustomerServiceScriptService.java`（接口，方法由对应 impl 实现）
- `service/crm/CrmCustomerServiceTicketService.java`（接口，方法由对应 impl 实现）
- `service/crm/CrmMemberBenefitService.java`（接口，方法由对应 impl 实现）
- `service/crm/CrmMemberLevelService.java`（接口，方法由对应 impl 实现）
- `service/crm/CrmMemberPointsService.java`（接口，方法由对应 impl 实现）
- `service/crm/CrmMemberStatisticsService.java`（接口，方法由对应 impl 实现）
- `service/crm/CrmReputationIncentiveService.java`（接口，方法由对应 impl 实现）
- `service/crm/CrmReputationReviewService.java`（接口，方法由对应 impl 实现）
- `service/crm/CrmReputationStatisticsService.java`（接口，方法由对应 impl 实现）
- `service/crm/CrmUserBehaviorService.java`（接口，方法由对应 impl 实现）
- `service/crm/CrmUserProfileService.java`（接口，方法由对应 impl 实现）
- `service/crm/CrmUserRiskService.java`（接口，方法由对应 impl 实现）
- `service/crm/CrmUserTagService.java`（接口，方法由对应 impl 实现）
#### `service/crm/impl/CrmCustomerServiceAgentServiceImpl.java`（11 个 public 方法，全部为空壳）
`getAgentById(Integer id)->CrmCustomerServiceAgent`；`getAgents(Integer page, Integer size, String status, String department, String keyword)->Page<CrmCustomerServiceAgent>`；`getAllActiveAgents()->List<CrmCustomerServiceAgent>`；`createAgent(CrmCustomerServiceAgent agent)->CrmCustomerServiceAgent`；`updateAgent(CrmCustomerServiceAgent agent)->CrmCustomerServiceAgent`；`deleteAgent(Integer id)->void`；`batchDeleteAgents(List<Integer> ids)->void`；`updateAgentStatus(Integer agentId, String status)->CrmCustomerServiceAgent`；`getAgentStatistics()->Map<String, Object>`；`getAvailableAgents()->List<CrmCustomerServiceAgent>`；`assignTicketToAgent(Integer agentId, Integer ticketId)->CrmCustomerServiceAgent`

#### `service/crm/impl/CrmCustomerServiceSatisfactionServiceImpl.java`（10 个 public 方法，全部为空壳）
`getSatisfactionById(Integer id)->CrmCustomerServiceSatisfaction`；`getSatisfactions(Integer page, Integer size, Integer agentId, Integer score, LocalDate startDate, LocalDate endDate)->Page<CrmCustomerServiceSatisfaction>`；`createSatisfaction(CrmCustomerServiceSatisfaction satisfaction)->CrmCustomerServiceSatisfaction`；`deleteSatisfaction(Integer id)->void`；`batchDeleteSatisfactions(List<Integer> ids)->void`；`getSatisfactionOverview()->Map<String, Object>`；`getAgentPerformance(Integer agentId)->Map<String, Object>`；`getSatisfactionTrends(LocalDate startDate, LocalDate endDate, String groupBy)->List<Map<String, Object>>`；`getAgentStatistics(Integer agentId)->Map<String, Object>`；`replySatisfaction(Integer satisfactionId, String replyContent)->CrmCustomerServiceSatisfaction`

#### `service/crm/impl/CrmCustomerServiceScriptServiceImpl.java`（11 个 public 方法，全部为空壳）
`getScriptById(Integer id)->CrmCustomerServiceScript`；`getScripts(Integer page, Integer size, String category, Boolean isActive, String keyword)->Page<CrmCustomerServiceScript>`；`getAllActiveScripts()->List<CrmCustomerServiceScript>`；`createScript(CrmCustomerServiceScript script)->CrmCustomerServiceScript`；`updateScript(CrmCustomerServiceScript script)->CrmCustomerServiceScript`；`deleteScript(Integer id)->void`；`batchDeleteScripts(List<Integer> ids)->void`；`updateScriptStatus(Integer scriptId, Boolean isActive)->CrmCustomerServiceScript`；`incrementUsageCount(Integer scriptId)->void`；`searchScriptsByKeyword(String keyword)->List<CrmCustomerServiceScript>`；`getScriptStatistics()->Map<String, Object>`

#### `service/crm/impl/CrmCustomerServiceTicketServiceImpl.java`（12 个 public 方法，全部为空壳）
`getTicketById(Integer id)->CrmCustomerServiceTicket`；`getTickets(Integer page, Integer size, String status, String priority, String keyword)->Page<CrmCustomerServiceTicket>`；`createTicket(CrmCustomerServiceTicket ticket)->CrmCustomerServiceTicket`；`assignTicket(Integer ticketId, Integer agentId)->CrmCustomerServiceTicket`；`resolveTicket(Integer ticketId, String responseContent)->CrmCustomerServiceTicket`；`updateTicketStatus(Integer ticketId, String status)->CrmCustomerServiceTicket`；`deleteTicket(Integer id)->void`；`batchDeleteTickets(List<Integer> ids)->void`；`getTicketStatistics()->Map<String, Object>`；`getUnassignedTickets()->List<CrmCustomerServiceTicket>`；`getAgentTickets(Integer agentId, String status)->List<CrmCustomerServiceTicket>`；`addSatisfaction(Integer ticketId, Integer score, String comment)->CrmCustomerServiceTicket`

#### `service/crm/impl/CrmMemberBenefitServiceImpl.java`（12 个 public 方法，全部为空壳）
`getBenefits(int page, int size, Integer levelId, String benefitType, String status)->Page<CrmMemberBenefit>`；`getBenefitById(Integer id)->CrmMemberBenefit`；`createBenefit(CrmMemberBenefit benefit)->CrmMemberBenefit`；`updateBenefit(Integer id, CrmMemberBenefit benefit)->CrmMemberBenefit`；`deleteBenefit(Integer id)->void`；`getBenefitsByLevelId(Integer levelId)->List<CrmMemberBenefit>`；`getBenefitsByType(String benefitType)->List<CrmMemberBenefit>`；`getAllActiveBenefits()->List<CrmMemberBenefit>`；`batchDeleteBenefits(List<Integer> ids)->void`；`enableBenefit(Integer id)->CrmMemberBenefit`；`disableBenefit(Integer id)->CrmMemberBenefit`；`getBenefitStatistics()->Map<String, Object>`

#### `service/crm/impl/CrmMemberLevelServiceImpl.java`（11 个 public 方法，全部为空壳）
`getLevels(int page, int size, String keyword, String status)->Page<CrmMemberLevel>`；`getLevelById(Integer id)->CrmMemberLevel`；`createLevel(CrmMemberLevel level)->CrmMemberLevel`；`updateLevel(Integer id, CrmMemberLevel level)->CrmMemberLevel`；`deleteLevel(Integer id)->void`；`getAllActiveLevels()->List<CrmMemberLevel>`；`getLevelByCode(String levelCode)->CrmMemberLevel`；`batchDeleteLevels(List<Integer> ids)->void`；`enableLevel(Integer id)->CrmMemberLevel`；`disableLevel(Integer id)->CrmMemberLevel`；`getLevelStatistics()->Map<String, Object>`

#### `service/crm/impl/CrmMemberPointsServiceImpl.java`（11 个 public 方法，全部为空壳）
`getPointsByUserId(Integer userId)->CrmMemberPoints`；`getPointsByMemberId(Integer memberId)->CrmMemberPoints`；`createPoints(CrmMemberPoints points)->CrmMemberPoints`；`updatePoints(Integer id, CrmMemberPoints points)->CrmMemberPoints`；`adjustPoints(Integer memberId, Integer points, String type, String reason, Integer operatorId)->Map<String, Object>`；`getPointsHistory(Integer memberId, Integer page, int size)->List<CrmMemberPointsLog>`；`getPointsLogsPage(Integer memberId, int page, int size, String changeType)->Page<CrmMemberPointsLog>`；`addPointsLog(CrmMemberPointsLog pointsLog)->CrmMemberPointsLog`；`batchAdjustPoints(List<Integer> memberIds, Integer points, String type, String reason, Integer operatorId)->void`；`getPointsStatistics(Integer memberId)->Map<String, Object>`；`getPointsTrend(LocalDateTime startDate, LocalDateTime endDate)->List<Map<String, Object>>`

#### `service/crm/impl/CrmMemberStatisticsServiceImpl.java`（12 个 public 方法，全部为空壳）
`getStatisticsByDate(LocalDate date)->CrmMemberStatistics`；`getStatisticsByDateRange(LocalDate startDate, LocalDate endDate)->List<CrmMemberStatistics>`；`createStatistics(CrmMemberStatistics statistics)->CrmMemberStatistics`；`updateStatistics(Integer id, CrmMemberStatistics statistics)->CrmMemberStatistics`；`deleteStatistics(Integer id)->void`；`getOverview()->Map<String, Object>`；`getRenewalAnalysis()->Map<String, Object>`；`getLevelDistribution()->Map<String, Object>`；`getTrendAnalysis(LocalDate startDate, LocalDate endDate)->Map<String, Object>`；`generateDailyStatistics(LocalDate date)->CrmMemberStatistics`；`generateAllStatistics()->void`；`getStatisticsPage(int page, int size, LocalDate startDate, LocalDate endDate)->Page<CrmMemberStatistics>`

#### `service/crm/impl/CrmReputationIncentiveServiceImpl.java`（12 个 public 方法，全部为空壳）
`getIncentivePage(Integer page, Integer size, String type, String status, String keyword)->Page<CrmReputationIncentive>`；`getActiveIncentives()->List<CrmReputationIncentive>`；`getIncentiveById(Integer id)->CrmReputationIncentive`；`createIncentive(CrmReputationIncentive incentive)->CrmReputationIncentive`；`updateIncentive(CrmReputationIncentive incentive)->CrmReputationIncentive`；`deleteIncentive(Integer id)->void`；`batchDeleteIncentives(List<Integer> ids)->void`；`enableIncentive(Integer id)->CrmReputationIncentive`；`disableIncentive(Integer id)->CrmReputationIncentive`；`getIncentivesByMerchantId(Integer merchantId)->List<CrmReputationIncentive>`；`getIncentivesByType(String type)->List<CrmReputationIncentive>`；`getIncentiveStatistics()->Map<String, Object>`

#### `service/crm/impl/CrmReputationReviewServiceImpl.java`（10 个 public 方法，全部为空壳）
`getReviewPage(Integer page, Integer size, Integer merchantId, Integer userId, String verifyStatus, Integer minRating, Integer maxRating, LocalDateTime startDate, LocalDateTime endDate, String keyword)->Page<CrmReputationReview>`；`getReviewById(Integer id)->CrmReputationReview`；`getReviewByReviewId(Integer reviewId)->CrmReputationReview`；`verifyReview(Integer id, String verifyStatus, String verifyRemark, Integer verifiedBy)->CrmReputationReview`；`incentivizeReview(Integer id, Integer incentiveId, java.math.BigDecimal incentiveAmount)->CrmReputationReview`；`deleteReview(Integer id)->void`；`batchDeleteReviews(List<Integer> ids)->void`；`getReviewStatistics()->Map<String, Object>`；`getRatingDistribution()->List<Map<String, Object>>`；`updateReview(CrmReputationReview review)->CrmReputationReview`

#### `service/crm/impl/CrmReputationStatisticsServiceImpl.java`（11 个 public 方法，全部为空壳）
`getOverview()->ReputationOverviewDTO`；`getTrends(LocalDate startDate, LocalDate endDate, String dimension)->List<Map<String, Object>>`；`getDistribution()->Map<String, Object>`；`getSuggestions()->List<Map<String, Object>>`；`getStatisticsPage(Integer page, Integer size, Integer merchantId, LocalDate startDate, LocalDate endDate)->Page<CrmReputationStatistics>`；`getStatisticsById(Integer id)->CrmReputationStatistics`；`getStatisticsByMerchantIdAndDate(Integer merchantId, LocalDate date)->CrmReputationStatistics`；`calculateDailyStatistics(Integer merchantId, LocalDate date)->void`；`calculateAllStatistics()->void`；`getRecentStatistics(Integer merchantId, int days)->List<CrmReputationStatistics>`；`getMerchantRanking(int limit)->List<Map<String, Object>>`

#### `service/crm/impl/CrmUserBehaviorServiceImpl.java`（8 个 public 方法，全部为空壳）
`getUserBehaviors(Integer userId, Integer limit)->List<CrmUserBehavior>`；`getUserBehaviorsByType(Integer userId, String behaviorType)->List<CrmUserBehavior>`；`getUserBehaviorsByTimeRange(Integer userId, LocalDateTime startTime, LocalDateTime endTime)->List<CrmUserBehavior>`；`getBehaviors(int page, int size, Integer userId, String behaviorType)->Page<CrmUserBehavior>`；`recordBehavior(Integer userId, String behaviorType, String behaviorContent, String targetType, Integer targetId)->void`；`analyzeUserBehavior(Integer userId)->Map<String, Object>`；`getBehaviorStatistics()->Map<String, Object>`；`countUserBehaviorByType(Integer userId, String behaviorType)->int`

#### `service/crm/impl/CrmUserProfileServiceImpl.java`（11 个 public 方法，全部为空壳）
`getProfileByUserId(Integer userId)->CrmUserProfile`；`createProfile(CrmUserProfile profile)->CrmUserProfile`；`updateProfile(CrmUserProfile profile)->CrmUserProfile`；`getProfiles(int page, int size, String keyword, String riskLevel, String churnRisk)->Page<CrmUserProfile>`；`updateRiskLevel(Integer userId, String riskLevel)->CrmUserProfile`；`updateChurnRisk(Integer userId, String churnRisk)->CrmUserProfile`；`getUserTags(Integer userId)->List<CrmUserTag>`；`updateUserTags(Integer userId, List<CrmUserTag> tags)->void`；`freezeUser(Integer userId, String reason)->void`；`unfreezeUser(Integer userId)->void`；`getUserStatistics()->Map<String, Object>`

#### `service/crm/impl/CrmUserRiskServiceImpl.java`（11 个 public 方法，全部为空壳）
`getRiskByUserId(Integer userId)->CrmUserRisk`；`getRisksByRiskLevel(String riskLevel)->List<CrmUserRisk>`；`getRisksByWarningLevel(String warningLevel)->List<CrmUserRisk>`；`getChurnWarningUsers(Double threshold)->List<CrmUserRisk>`；`getRisks(int page, int size, String riskLevel, String status)->Page<CrmUserRisk>`；`recordViolation(Integer userId, String violationType, String description)->void`；`updateRiskLevel(Integer userId, String riskLevel, String description)->void`；`updateChurnProbability(Integer userId, Double probability, String reason)->void`；`markUserAsWarning(Integer userId, String warningLevel, String remark)->void`；`getRiskStatistics()->Map<String, Object>`；`getHighRiskUsers()->List<CrmUserRisk>`

#### `service/crm/impl/CrmUserTagServiceImpl.java`（9 个 public 方法，全部为空壳）
`getTagsByUserId(Integer userId)->List<CrmUserTag>`；`getTagsByUserIdAndType(Integer userId, String tagType)->List<CrmUserTag>`；`createTag(CrmUserTag tag)->CrmUserTag`；`updateTag(CrmUserTag tag)->CrmUserTag`；`deleteTag(Integer tagId)->void`；`deleteTagsByUserId(Integer userId)->void`；`batchDeleteTags(List<Integer> tagIds)->void`；`getTagsByTagName(String tagName)->List<CrmUserTag>`；`getTagsByTagType(String tagType)->List<CrmUserTag>`

#### `service/impl/CustomerServiceWorkbenchServiceImpl.java`（15 个 public 方法，全部为空壳）
`agentLogin(AgentLoginRequest request)->Map<String, Object>`；`getPendingSessions(Long agentId)->List<CustomerServiceSession>`；`assignSession(SessionAssignRequest request, Long operatorId)->boolean`；`takeOverSession(Long sessionId, Long agentId, String agentName)->boolean`；`recordCall(Long sessionId, String recordingUrl, Integer duration)->boolean`；`performQualityCheck(Long sessionId, CustomerServiceQualityCheckRequest request)->boolean`；`getSessionById(Long sessionId)->CustomerServiceSession`；`getSessionsByAgent(Long agentId)->List<CustomerServiceSession>`；`getSessionsByUser(Long userId)->List<CustomerServiceSession>`；`getSessionsByMerchant(Long merchantId)->List<CustomerServiceSession>`；`getWaitingSessions()->List<CustomerServiceSession>`；`getActiveSessionCount(Long agentId)->int`；`getAgentStatistics(Long agentId)->Map<String, Object>`；`closeSession(Long sessionId, String solution, Long operatorId)->boolean`；`transferSession(Long sessionId, Long targetAgentId, String transferReason, Long operatorId)->boolean`

#### `task/Crm*.java`（8 个定时方法）
- `CrmMarketingTask.java`：`checkExpiringCoupons()`（cron `${crm.task.coupon.expiring-check:0 0 10 * * ?}`）、`autoStartCampaigns()`（`0 0 * * * ?`）、`autoEndCampaigns()`（`0 0 * * * ?`）。
- `CrmMemberTask.java`：`checkExpiringMembers()`（`0 0 9 * * ?`，查 7 天内到期会员）、`checkMemberUpgrades()`（`0 0 2 * * ?`）、`expirePoints()`（`0 0 3 1 * ?`，**空方法仅打日志**）。
- `CrmRepurchaseTask.java`：`generateRepurchaseReminders()`（`0 0 11 * * ?`）、`checkChurnedCustomers()`（`0 0 8 ? * MON`）。

#### Mapper / XML / 实体 / DTO（无业务方法，列出核对范围）
- `mapper/crm/` 14 个、`mapper/cs/` 6 个；`entity/crm/` 15 个、`entity/cs/` 7 个；`dto/crm/` 3 个。
- `src/main/resources/mapper/crm/*.xml` 共 3 个文件、14 条自定义 SQL（`selectByIdWithDetails`、`selectPageList`、`updateUsedCount`、`resetDailyCount`、`getRatingDistribution`、`updateVerifyStatus`、`updateIncentiveStatus`、`getMerchantRanking`、`getTrendAnalysis`、`insertOrUpdate` 等）。
---

## 2. 对应 Go 实现

### 2.1 `internal/api/handler/crm_handler.go`（80 行）

- `type CRMHandler struct{}`（`:11`）、`NewCRMHandler()`（`:13`）：**无 service/repository/db 注入**。
- 固定路径表：
  - `crmDataNone`（`:15-24`，8 条）：`/api/admin/crm/members/benefits`、`/api/admin/crm/members/levels`、`/api/admin/crm/members/statistics`、`/api/admin/crm/reputation/incentives`、`/api/merchant/crm/customers`、`/api/merchant/crm/service/requests`、`/api/merchant/crm/service/surveys`、`/api/merchant/crm/marketing/campaigns` → `data=nil`。
  - `crmDataList`（`:26-31`，4 条）：`/api/admin/crm/service/scripts/active`、`/api/admin/crm/service/agents/active`、`/api/admin/crm/service/agents/available`、`/api/admin/satisfaction-survey/platform/active` → `data=[]any{}`。
  - `crmDataDictRecords`（`:33-35`，1 条）：`/api/admin/satisfaction-survey/platform` → `data={"records":[]any{}}`；`:76-78` 又对同一路径重复赋值。
- `Handle(c)`（`:37-80`）：
  1. `id, _ := middleware.GetIdentity(c)`（`:38`）；`path := c.FullPath()`（`:39`）。
  2. POST/PUT 缺/空 JSON body → HTTP 400 `{"code":400,"message":"参数验证失败","data":null,"success":false}`（`:43-49`）。
  3. `/api/merchant/crm/` 前缀（`:52-64`）：`id==nil || id.UserType!="merchant"` → 403 `"权限不足"`；否则 `crmDataNone[path]` → 200 `data=nil`，其余 → 200 `data={}`。
  4. 其余（主要为 `/api/admin/crm/*`）：`data` 默认 `map[string]any{}`，命中上述 3 张路径表改为 `nil`/`[]any{}`/`{"records":[]}`，恒 `response.Success(c, "success", data)`（`:67-79`）。
- `router.go:1149-1411`：CRM 段 256 条路由全部指向 `crmHandler.Handle`，其中 **162 条**精确对应本模块 `controller/admin/crm/**` 的 162 个端点，另 94 条为 merchant CRM / 满意度调查路由（Java 定义在其他控制器，本模块仅记录）。

### 2.2 `internal/api/handler/cs_handler.go`（236 行，42 个方法）

- `type CSHandler struct{}`（`:11`）、`NewCSHandler()`（`:13`）：**无 service/repository/db 注入**。
- `router.go:450-499`：`cs := router.Group("/api/v1")`，挂 `JWTAuth`+`RoleByPath`，42 条路由分别指向 42 个方法，与 Java 4 个 CS 控制器 42 个端点一一对应（Chatbot 7、ComplaintEscalation 9、Workbench 15、Ticket 11）。
- 全部 42 个方法均为固定参数校验 + `response.Success`/`response.Error` 常量返回，详见§3.2。

### 2.3 关于 `riskSpecs` 的澄清

任务描述中提到「`cs_handler.go`（含 riskSpecs/路径表）」，经逐文件核对：**`riskSpecs` 不在 `cs_handler.go`，而在 `internal/api/handler/risk_handler.go:23-252`**（`type riskSpec` `:13-21`，`var riskSpecs` 228 条路径→固定响应，`RiskHandler.Handle` `:254-296` 按 `normalizeSegments` 将数字段归一为 `:id` 后查表，返回固定 404/500/200 `{}`/`[]`/`0`/`true`/`nil` / 空二进制；`router.go:2219-2452` 228 条 `/api/risk/*`、`/api/admin/risk/*` 路由）。CRM/CS 路由**不调用** `RiskHandler`；`riskSpecs` 属于独立风控模块（另一个路径查表桩），仅在此说明归属，不纳入本模块方法计数。

---

## 3. 逐方法对照输入、输出、执行逻辑和副作用

### 3.1 CRM 管理端（17 个 Controller、162 个端点）→ `crmHandler.Handle`

| Java 类（端点数） | Java 输入/输出/逻辑/副作用 | Go 对应（`crm_handler.go` 行号 / 返回） | 判定 |
|---|---|---|---|
| `CrmCustomerServiceAgentController`(12)、`CrmCustomerServiceSatisfactionController`(10)、`CrmCustomerServiceScriptController`(11)、`CrmCustomerServiceTicketController`(12) | 分页 `page=1,size=10`，按状态/优先级/关键字筛选，客服分配、满意度回复、话术使用计数、工单解决/统计；底层 `service/crm/impl/*ServiceImpl.java` **全空壳**（`return null`/`List.of()`/`Map.of()`/`false`/`0`） | `router.go:1154+` → `crmHandler.Handle`；`active`/`available` 路径返回 200 `[]any{}`（`:26-31,70-71`），其余返回 200 `data={}`；POST/PUT 空 body 400 `"参数验证失败"`（`:43-49`） | **偏差（固定空列表/空 dict；Java 底层亦空壳）** |
| `CrmMarketingCampaignController`(9)、`CrmMarketingCouponController`(12)、`CrmMarketingStatisticsController`(6) | 活动/优惠券 CRUD、启停、发放与批量发放、ROI/转化/趋势统计；底层 `CrmMarketingServiceImpl`/`CrmCouponServiceImpl`（非本清单范围）与 3 个 `resources/mapper/crm/*.xml` 14 条 SQL | `crmHandler.Handle` 恒 200 `data={}`；POST/PUT 空 body 400 | **偏差（无真实业务逻辑）** |
| `CrmMemberBenefitController`(11)、`CrmMemberLevelController`(10)、`CrmMemberPointsController`(9)、`CrmMemberStatisticsController`(11) | 会员权益/等级/积分账户/积分调整与历史/每日统计生成；`service/crm/impl` 对应 4 个 impl 共 46 方法全空壳 | `crmDataNone` 命中 `/api/admin/crm/members/benefits`、`/levels`、`/statistics` → 200 `data=nil`（`:16-18,68-69`）；其余 `data={}` | **偏差（固定 nil / 空 dict）** |
| `CrmReputationIncentiveController`(10)、`CrmReputationReviewController`(8)、`CrmReputationStatisticsController`(7) | 口碑激励/评价核验/评分分布/商家排名；`service/crm/impl` 3 个 impl 共 33 方法全空壳；3 个 XML 含 `getRatingDistribution`、`getMerchantRanking`、`getTrendAnalysis`、`insertOrUpdate` 等 SQL | `crmDataNone` 命中 `/api/admin/crm/reputation/incentives` → `data=nil`（`:19`）；其余 `data={}` | **偏差（固定 nil / 空 dict；XML SQL 未用）** |
| `CrmUserBehaviorController`(7)、`CrmUserProfileController`(8)、`CrmUserRiskController`(9) | 用户行为记录/分析、标签/冻结/解冻、违规记录、流失预警（阈值示例 `0.6`）、高风险用户、风险统计；`service/crm/impl` 3 个 impl 共 28 方法全空壳 | `crmHandler.Handle` 恒 200 `data={}`；POST/PUT 空 body 400 | **偏差（无真实业务逻辑）** |

### 3.2 客服 CS（4 个 Controller、42 个端点）逐方法对照

#### 3.2.1 `ChatbotController.java`（7 个端点，`/api/v1/chatbot`）

| Java 方法（文件:行号） | Java 输入/输出/逻辑/副作用 | Go 方法（`cs_handler.go`） | 判定 |
|---|---|---|---|
| `chat`（`:32-49`） | `@Valid ChatbotRequest`；`userId==null` 时填 `getCurrentUserId()` 硬编码 `1L`（`:27-29`）；调 `chatbotService.chat(request)`（`ChatbotServiceImpl.java:35-37` 恒 `null`）→ 200 `ApiResponse.success(null)` | `Chat`（`:16-27`）：`ShouldBindJSON` 失败 400 `"参数验证失败"`；`body["question"]` 为空 400 `"问题内容不能为空"`；否则 200 `"success", nil` | **偏差（Java 校验 `userId` 默认 1L，Go 校验 `question` 非空；双方均无真实对话）** |
| `escalateToHuman`（`:52-66`） | `sessionId` 为空时生成 `UUID.randomUUID()`；`chatbotService.escalateToHuman`（`ChatbotServiceImpl.java:38-39` 空壳）→ 200 `"已为您转接人工客服", null` | `Escalate`（`:29-33`）：`_ = c.ShouldBindJSON(&body)` 忽略错误；200 `"已为您转接人工客服", nil` | **偏差（Go 无 UUID 默认会话生成、无持久化）** |
| `getChatHistory`（`:69-77`） | `sessionId` 可选，按 `userId=1L` 查 `ChatbotServiceImpl.getChatHistory` → `List.of()` | `History`（`:35-37`）：200 `"success", []any{}` | **一致（双方均空列表；Java 无真实逻辑）** |
| `submitFeedback`（`:80-91`） | `Long.valueOf(body.get("logId").toString())`（缺 `logId` 会 NPE）、`feedback`、`rating` 可空 → `saveFeedback`（空方法）→ 200 `"感谢您的反馈", true` | `Feedback`（`:39-50`）：`body["logId"]==nil` → 400 `"参数验证失败"`，否则 200 `"感谢您的反馈", true` | **偏差（Go 有 400 判空；Java 缺 logId 会 NPE）** |
| `getIntentSuggestions`（`:94-100`） | `query` 可选 → `List.of()` | `Suggestions`（`:52-54`）：200 `[]any{}` | **一致（双方均空列表；Java 无真实逻辑）** |
| `detectIntent`（`:103-117`） | `question` 空/空白 → HTTP 200 `ApiResponse.error(400,"问题不能为空")`；否则 `chatbotService.detectIntent`（空壳 `matchByIntent` 恒 null）→ `{intent:null, question}` | `DetectIntent`（`:56-65`）：`question==""` → HTTP 200 `{"code":400,"message":"问题不能为空","data":null,"success":false}`；否则 200 `{"intent":"unknown","question":question}` | **偏差（Java `intent=null`，Go 硬编码 `"unknown"`；Java 用 `trim().isEmpty()`）** |
| `getChatStats`（`:120-140`） | 从 `getChatHistory(1L,null)` 计算 `totalConversations`、`escalatedCount`、`intentDistribution`、`averageRating`（无评分 `0.0`） | `Stats`（`:67-74`）：200 固定 `{"totalConversations":0,"escalatedCount":0,"intentDistribution":{},"averageRating":0.0}` | **一致（双方均零值；Java 数据源为空）** |

#### 3.2.2 `ComplaintEscalationController.java`（9 个端点，`/api/v1/complaints`）

| Java 方法（文件:行号） | Java 输入/输出/逻辑/副作用 | Go 方法（`cs_handler.go`） | 判定 |
|---|---|---|---|
| `checkAndEscalate`（`:29-42`） | 有升级记录 → `"投诉已自动升级"`；无 → `"投诉暂不满足升级条件", null`；异常 → 400 | `CheckEscalation`（`:77-79`）：恒 200 `"投诉暂不满足升级条件", nil` | **偏差（硬编码单分支；无查询）** |
| `escalateComplaint`（`:46-55`） | 成功 `"投诉升级成功", escalation`；失败 400 | `EscalateComplaint`（`:81-88`）：校验 `complaintId`/`escalationReason` 非空，否则 400 `"参数验证失败"`；否则 200 `"success", {"id":1}`（**硬编码 id=1**） | **偏差（模拟数据 id=1，无持久化）** |
| `getEscalationsByStatus`（`:58-63`） | 按 `status` 查列表 | `EscalationsByStatus`（`:90-92`）：200 `[]any{}` | **偏差（固定空列表）** |
| `getEscalationsByComplaint`（`:66-72`） | 按 `complaintId` 查升级列表 | `ComplaintEscalations`（`:94-96`）：200 `[]any{}` | **偏差（固定空列表）** |
| `getEscalation`（`:75-82`） | 不存在 → HTTP 200 `ApiResponse.error(404,"升级记录不存在")` | `EscalationDetail`（`:98-100`）：`response.Error(c, 200, 404, "升级记录不存在")` → **HTTP 200 + body code=404** | **一致（含 Java 特有的 HTTP 200 + code 404 契约）** |
| `approveEscalation`（`:86-99`） | `approved` 布尔 → `"升级已批准"`/`"升级已拒绝"` + 结果；失败 400 | `ApproveEscalation`（`:102-108`）：校验 `approverId`/`approverName`/`approved` query 非空，否则 400；否则恒 200 `"升级已批准", false` | **偏差（硬编码批准文案 + `false` 结果，忽略 `approved` 值）** |
| `notifyEscalation`（`:103-112`） | 成功 `"通知发送成功"`；失败 400 | `NotifyEscalation`（`:110-112`）：恒 200 `"通知发送成功", nil` | **偏差（无通知副作用）** |
| `checkTimeout`（`:116-123`） | 成功 `"超时检查完成"`；失败 400 | `CheckTimeout`（`:114-116`）：恒 200 `"超时检查完成", nil` | **偏差（无超时扫描）** |
| `getEscalationCount`（`:126-132`） | 返回 `Integer` 计数 | `EscalationCount`（`:118-120`）：恒 200 `0` | **偏差（固定 0）** |

#### 3.2.3 `CustomerServiceWorkbenchController.java`（15 个端点，`/api/v1/workbench`）

| Java 方法 | Java 输入/输出/逻辑/副作用（`CustomerServiceWorkbenchServiceImpl.java:21-92` 全空壳） | Go 方法（`cs_handler.go`） | 判定 |
|---|---|---|---|
| `agentLogin`（`:21-22`） | `AgentLoginRequest` → `Map.of()` | `AgentLogin`（`:123-130`）：JSON 绑定后 200 `"登录成功", {}`（**无鉴权**） | **偏差（伪造登录成功）** |
| `getPendingSessions`（`:26-27`） | `agentId` → `List.of()` | `PendingSessions`（`:132`）200 `[]` | **一致（双方空列表）** |
| `assignSession`（`:31-32`） | `SessionAssignRequest` → `false` | `AssignSession`（`:141-148`）：JSON 绑定后 200 `"分配失败", false` | **一致（双方 false，仅文案不同）** |
| `takeOverSession`（`:36-37`） | `false` | `TakeOverSession`（`:150-156`）：`agentId` 空 → 400；否则 200 `"接手失败", false` | **一致（双方 false；Go 多 query 校验）** |
| `recordCall`（`:41-42`） | `false` | `RecordCall`（`:158-164`）：`sessionId/recordingUrl/duration` 全必填否则 400；否则 200 `"记录失败", false` | **一致（双方 false；Go 多 3 项 query 校验）** |
| `performQualityCheck`（`:46-47`） | `false` | `QualityCheck`（`:166-173`）：JSON 绑定后 200 `"质检失败", false` | **一致** |
| `getSession`（`:51-52`）/ `getWaitingSessions`（`:71-72`） | `null` / `List.of()` | `SessionDetail`（`:137`）`null` / `WaitingSessions`（`:133`）`[]` | **一致（均为空）** |
| `getSessionsByAgent/User/Merchant`（`:56-66`） | `List.of()` | `SessionsByAgent/User/Merchant`（`:134-136`）`[]` | **一致（均为空）** |
| `getActiveSessionCount`（`:76-77`） | `0` | `ActiveCount`（`:138`）`0` | **一致** |
| `getAgentStatistics`（`:81-82`） | `Map.of()` | `AgentStatistics`（`:139`）`{}` | **一致** |
| `closeSession`（`:86-87`）/ `transferSession`（`:91-92`） | `false` | `CloseSession`（`:175-181`）/ `TransferSession`（`:183-189`）：query 校验 + 200 `"关闭失败"/"转接失败", false` | **一致（双方 false）** |

#### 3.2.4 `TicketController.java`（11 个端点，`/api/v1/tickets`）

| Java 方法 | Java 输入/输出/逻辑/副作用 | Go 方法（`cs_handler.go`） | 判定 |
|---|---|---|---|
| `createTicket` | `TicketServiceImpl` 空壳 → `null` | `CreateTicket`（`:192-203`）：`title` 必填否则 400；否则 200 `"创建工单成功", 1`（**硬编码 id=1**） | **偏差（模拟创建成功 id=1）** |
| `assignTicket` | `false` | `AssignTicket`（`:205-212`）：JSON 绑定后 200 `"分配工单成功", false`（**消息称成功、数据为 false**） | **偏差（消息与数据矛盾）** |
| `updateTicketStatus` | 空方法 | `UpdateTicketStatus`（`:214-223`）：`status` 空 → HTTP 200 `{"code":400,"message":"状态不能为空",...}`；否则 200 `"更新状态成功", false` | **偏差（消息与数据矛盾）** |
| `getTicketById` | `null` | `GetTicket`（`:225`）`null` | **一致** |
| `getTicketsByAssignee/Status/Merchant/MyTickets` | `List.of()` | `TicketsByAssignee/Status/Merchant/MyTickets`（`:226-229`）`[]` | **一致（均为空列表）** |
| `getTicketStats` | 统计空壳 | `TicketStats`（`:230-234`）：200 固定 `{"activeCount":0,"pendingCount":0,"inProgressCount":0,"resolvedCount":0,"closedCount":0}` | **一致（双方零值）** |
| `updateTicket` / `deleteTicket` | `false` | `UpdateTicket`（`:235`）/ `DeleteTicket`（`:236`）：200 `"更新工单成功"/"删除工单成功", false` | **偏差（消息与数据矛盾）** |

---

## 4. Java 有、Go 无的功能

1. **全部 CRM/CS 数据模型与表**：`entity/crm/` 15 个 + `entity/cs/` 7 个 + `dto/crm/` 3 个；`mapper/crm/` 14 个 + `mapper/cs/` 6 个；`resources/mapper/crm/*.xml` 3 个文件 14 条 SQL（`getRatingDistribution`、`getMerchantRanking`、`getTrendAnalysis`、`insertOrUpdate`、`updateVerifyStatus`、`updateIncentiveStatus`、`resetDailyCount` 等）。Go `models.go` 中无 CRM/CS 实体，无对应 repository/service。
2. **33 个 CRM/CS Service 文件（17 个 impl + 16 个接口）共 197 个 impl 方法**：`service/crm/impl` 15 类 162 方法、`service/cs/impl/ChatbotServiceImpl` 20 方法、`service/impl/CustomerServiceWorkbenchServiceImpl` 15 方法，全部空壳；Go 虽有 42 个 CS 方法签名，但全为常量返回，无真实业务层。
3. **8 个 `task/Crm*.java` 定时任务**：3 个营销任务（优惠券到期 10 点、活动自动开始/结束每小时）、3 个会员任务（7 天到期提醒 9 点、自动升级 2 点、积分过期 3 点）、2 个复购任务（11 点提醒、周一 8 点流失检查）；Go 无任何 cron 调度。
4. **CRM 管理端 162 个端点的 DTO/分页/业务参数**：`page=1,size=10`、`churnWarningThreshold=0.6`、活动 ID/优惠券 ID/会员等级 ID/积分账户 ID/评价 ID 等实体操作，Go 仅返回 `nil`/`{}`/`[]`。
5. **CS 的身份与会话管理**：`ChatbotController.getCurrentUserId()`、会话 UUID 生成、`MerchantUserDetails` 归属；Go `CSHandler` 不读 `middleware.GetIdentity`（仅 `CRMHandler.Handle:38` 读取 `UserType`）。
6. **Java CS 的业务异常分支**：`ComplaintEscalationController` 多处 400 失败分支、`ChatbotController.detectIntent` 空白校验（`trim().isEmpty()`）；Go 仅模拟部分参数非空校验。

---

## 5. 只实现接口/路由但没有真实业务逻辑的情况

| Go 路由/Handler | 文件:行号 | 返回内容 | 判定 |
|---|---|---|---|
| 162 条 `/api/admin/crm/*` 路由 | `crm_handler.go:67-79` | 3 条 `data=nil`（`:16-18,19,68-69`）、4 条 `data=[]any{}`（`:26-31,70-71`）、1 条 `data={"records":[]}`（`:33-35,72-78`）、其余 `data={}`；POST/PUT 空 body 400 `"参数验证失败"`（`:43-49`） | **无真实业务逻辑** |
| 94 条 `/api/merchant/crm/*` 与满意度调查路由 | `crm_handler.go:52-64` | 非 merchant 身份 403 `"权限不足"`；merchant 命中 `crmDataNone` → `data=nil`，其余 → `data={}` | **无真实业务逻辑** |
| 42 条 `csHandler.*` 路由 | `cs_handler.go:16-236` | 零值/空列表/固定文案/`false`/`{"id":1}`/常量统计；`EscalationDetail` 固定 HTTP 200 `code=404 "升级记录不存在"`；`DetectIntent` 固定 `intent="unknown"`；`TicketStats` 固定 5 个 0 | **无真实业务逻辑（42/42）** |
| `riskSpecs`（非本模块路由，任务描述提及需澄清） | `risk_handler.go:23-252,254-296` | 228 条路径查表：404 `"日志不存在"`/`"规则不存在"`/`"记录不存在"`、500 伪造 Java NPE 文案、200 `{}`/`[]`/`0`/`true`/空二进制 | **无真实业务逻辑** |

**汇总：CRM 162/162 + CS 42/42 = 204/204 条路由全部为固定响应，真实实现方法数 = 0。**

---

## 6. 空函数、TODO、默认返回、硬编码、模拟数据和未完成分支

### 6.1 Go 侧

- `crm_handler.go:11` `CRMHandler struct{}`；`:15-35` 13 条硬编码路径表；`:76-78` 对 `/api/admin/satisfaction-survey/platform` 重复赋值 `data`；无 service/repo/db；恒 200 `"success"`。
- `cs_handler.go:11` `CSHandler struct{}`；42 个方法全部常量返回：
  - 硬编码模拟数据：`:64` `"intent":"unknown"`；`:87` `map[string]any{"id": 1}`；`:202` `1`（创建工单 id）；`:68-73` 统计 4 个零值；`:231-233` 工单统计 5 个零值；`:119` `0`；`:132-139` 全空列表/0/`{}`；`:226-229` 全空列表。
  - 消息与数据矛盾：`:147` `"分配失败", false`、`:155` `"接手失败", false`、`:163` `"记录失败", false`、`:172` `"质检失败", false`、`:180` `"关闭失败", false`、`:188` `"转接失败", false`、`:211` `"分配工单成功", false`、`:222` `"更新状态成功", false`、`:235` `"更新工单成功", false`、`:236` `"删除工单成功", false`。
  - 忽略错误：`:31` `_ = c.ShouldBindJSON(&body)`、`:58` `_ = c.ShouldBindJSON(&body)`、`:216` `_ = c.ShouldBindJSON(&body)`；`:107` 忽略 `approved` 查询值恒返回 `"升级已批准", false`。
  - 固定单分支：`:78` `"投诉暂不满足升级条件"`、`:99` HTTP 200 + code 404 `"升级记录不存在"`、`:111` `"通知发送成功"`、`:115` `"超时检查完成"`。
- `router.go:1150-1151,451-452` 与 `middleware/auth.go:187-215` 组级 `JWTAuth`+`RoleByPath` 与 handler 内校验重复；`cs_handler.go` 42 个方法完全不读身份。

### 6.2 Java 侧存量空壳/硬编码（基线）

- `service/crm/impl/*` 15 个类共 162 方法全部 `return null`/`List.of()`/`Map.of()`/`false`/`0`（如 `CrmCustomerServiceTicketServiceImpl.java:12-40` 12 方法全 `null`）；`ChatbotServiceImpl.java:20-116` 20 方法全空壳 + 6 处 `// TODO`；`CustomerServiceWorkbenchServiceImpl.java:21-92` 15 方法全空壳。
- `ChatbotController.java:27-29` `getCurrentUserId()` 硬编码 `1L`；`:54` `escalateToHuman` 空 `sessionId` 生成 UUID；`:88` `Long.valueOf(body.get("logId").toString())` 缺 `logId` 触发 NPE。
- `task/CrmMemberTask.java:54-62` `expirePoints()` 仅打日志，无积分过期处理；其余 7 个定时任务调用的服务impl 亦多为空壳。
- `resources/mapper/crm/*.xml` 14 条 SQL 无 service 调用方。

---

## 7. Java 特殊业务判断、默认值、边界条件是否完整迁移（逐条）

| Java 条件/默认值/边界（源码位置） | Go 现状 | 迁移判定 |
|---|---|---|
| `ChatbotController.getCurrentUserId()` 硬编码 `1L`（`:27-29`）；`userId==null` 时回填（`:36-44`） | `cs_handler.go:16-27 Chat` 不解析 `userId`、不回填，改校验 `question` 非空 | **偏差** |
| `ChatbotController.escalateToHuman` 空 `sessionId` → `UUID.randomUUID()`（`:58-62`） | `Escalate`（`:29-33`）忽略 body，不生成 sessionId | **未迁移** |
| `ChatbotController.detectIntent` `question==null || question.trim().isEmpty()` → 200 code 400 `"问题不能为空"`（`:109-112`）；否则 `{intent: service.detectIntent(question), question}` | `DetectIntent`（`:56-65`）：`question==""`（不 trim）→ 200 code 400 `"问题不能为空"`；否则 `intent="unknown"` 硬编码 | **偏差（未 trim、intent 硬编码）** |
| `ChatbotController.submitFeedback` 缺 `logId` 会 NPE（`:88`）、`rating` 可空（`:90`） | `Feedback`（`:39-50`）：`logId==nil` → 400 `"参数验证失败"` | **偏差（Go 补了判空，非等价迁移）** |
| `ChatbotController.getChatStats` 按 `isEscalated`/`intent`/`feedbackRating` 计算 4 项统计（`:120-140`） | `Stats`（`:67-74`）固定全零 + 空 map | **仅签名** |
| `ComplaintEscalationController.checkAndEscalate` 双分支（`"投诉已自动升级"` / `"投诉暂不满足升级条件"`）+ 异常 400（`:29-42`） | `CheckEscalation`（`:77-79`）恒 `"投诉暂不满足升级条件"` | **偏差（单分支硬编码）** |
| `ComplaintEscalationController.getEscalation` 不存在 → HTTP 200 `ApiResponse.error(404,"升级记录不存在")`（`:78-80`） | `EscalationDetail`（`:98-100`）`response.Error(c,200,404,...)` → HTTP 200 + code 404 | **一致（保留了 Java 特殊 HTTP 200/body 404 契约）** |
| `ComplaintEscalationController.approveEscalation` 按 `approved` 返回 `"升级已批准"`/`"升级已拒绝"`（`:94`） | `ApproveEscalation`（`:102-108`）校验 3 个 query，恒 `"升级已批准", false` | **偏差（忽略 `approved`，文案与数据矛盾）** |
| `TicketController` / `CustomerServiceWorkbenchController` 的业务 `false` 返回（`CustomerServiceWorkbenchServiceImpl.java:31-47,86-92`） | `cs_handler.go:141-189,205-212,214-223,235-236` 返回 `false`，但部分成功文案与 `false` 矛盾 | **部分一致（数据一致，文案偏差）** |
| `CRMHandler` `/api/merchant/crm/` 身份校验 `id.UserType=="merchant"`（`crm_handler.go:52-56`） | Java 管理端 Controller 无 `@PreAuthorize` 统一前缀校验，按各业务方法归属；Go 对所有 `/api/merchant/crm/*` 仅判 `UserType`，**不校验 `MerchantID`** | **偏差（越权风险）** |
| CRM 分页 `page=1,size=10`、流失阈值 `0.6`、活动/优惠券/会员/积分状态筛选 | `crm_handler.go` 不解析 query，固定 `nil`/`{}`/`[]` | **未迁移** |
| 8 个 `task/Crm*.java` cron 表达式与 7 天到期阈值（`CrmMemberTask.java:26`） | Go 无定时任务 | **未迁移** |
| 3 个 `resources/mapper/crm/*.xml` 14 条 SQL | Go 无 SQL | **未迁移** |

---

## 8. 原有业务功能是否被合并、拆分或改变

1. **162 个 CRM 管理端点被合并为单一 `CRMHandler.Handle` 路径查表**（`crm_handler.go:37-80`），仅用 3 张 13 条路径表区分 `nil`/`[]`/`{"records":[]}`/`{}`，全部业务参数与副作用消失。
2. **42 个 CS 方法签名被保留但逻辑被掏空**：`cs_handler.go:16-236` 42 个方法与 Java 4 个 Controller 42 个端点一一对应，但全部为参数校验 + 固定返回；`ComplaintEscalationController` 的失败 400 分支、`ChatbotController` 的 UUID 生成/统计计算均未迁移。
3. **模块边界扩展**：Go `CRMHandler` 的 256 条路由除 162 条 `controller/admin/crm/**` 外，还包含 94 条 merchant CRM 与满意度调查路由（Java 定义在其他控制器）；`riskSpecs` 228 条风控路径表独立在 `risk_handler.go`，与 CRM 的「CrmUserRiskController」仅名称相近、无调用关系。
4. **Ticket 领域双实现**：Java `CrmCustomerServiceTicketController`（12 条 `/api/admin/crm/service/tickets/*`，落 `crmHandler.Handle` 200 `{}`）与 `TicketController`（11 条 `/api/v1/tickets/*`，落 `csHandler.*` 固定响应）在 Go 分成两套空壳，消息/data 契约各自不同。
5. **响应契约变化**：Java `ApiResponse{code,message,data}` → Go `Envelope{code,message,data,success}`；Go 引入 400 `"参数验证失败"` 前置拦截和 `"分配工单成功", false` 等自相矛盾的返回。

---

## 9. Go 中是否存在功能重复或调用链断裂

- **CRM/CS 均无业务层**：`CRMHandler struct{}`（`crm_handler.go:11`）、`CSHandler struct{}`（`cs_handler.go:11`）零依赖，`router.go:1150-1151,451-452` 的 `JWTAuth`+`RoleByPath` 之后调用链直接终止于常量响应；`CRMHandler` 只在 merchant 分支读 `UserType`，`CSHandler` 42 个方法完全不读身份。
- **路径表重复与死代码**：`crm_handler.go:33-35` 与 `:72-78` 对 `/api/admin/satisfaction-survey/platform` 双重判断；`crmDataList` 中 4 条路径在 `Handle` 内仍与 `crmDataNone` 依次比较；`risk_handler.go` 的 `riskSpecs` 228 条路径表与 `router.go:2219-2452` 228 条路由双份维护，未命中时默认 200 `{}`（`:260-263`）。
- **Ticket 领域重复**：`crmHandler.Handle` 与 `csHandler.*` 各有一套工单空壳，且 `cs_handler.go` 的 `AssignTicket`/`UpdateTicketStatus`/`UpdateTicket`/`DeleteTicket` 返回「成功文案 + `false`」，调用链与语义均断裂。
- **权限中间件与 handler 双检查**：`router.go:1150-1151,451-452` 的 `RoleByPath()` 对 `/api/admin` 已做粗粒度校验，`crm_handler.go:52-56` 再判 `UserType=="merchant"`，但二者都不使用 `Identity.MerchantID` 或 `Permissions`，形成重复检查而无数据归属校验。
- **Java 侧自身调用链断裂**：17 个 CRM/CS ServiceImpl 共 197 方法全空壳、8 个定时任务调用空服务、14 条 `resources/mapper/crm/*.xml` SQL 无调用方；`ChatbotController.java:36-44` 的 `ChatbotRequest` → `ChatbotServiceImpl.chat` → `null` 链路无法产出任何对话。

---

## 10. 待验证映射

| 项 | 标记 | 原因 |
|---|---|---|
| `entity/crm/` 15 个、`entity/cs/` 7 个、`dto/crm/` 3 个与 `mapper/crm/` 14 个、`mapper/cs/` 6 个的表结构对应关系 | 待验证 | 已核对文件清单与 3 个 XML 的 14 条 SQL；未逐字段比对 Flyway DDL |
| `CrmMarketingServiceImpl`、`CrmCouponServiceImpl`、`TicketServiceImpl`、`ComplaintEscalationServiceImpl`、`ChatbotServiceImpl`（接口层）是否确有真实实现 | 待验证 | 已确认本清单内 33 个 impl 全空壳；`CrmMarketingService`/`CrmCouponService`/`TicketService`/`ComplaintEscalationService` 位于清单外包，仅通过 Controller 调用点确认存在 |
| `cs_handler.go` 42 个方法与 `router.go:450-499` 42 条路由在真实 HTTP 下的状态码（尤其 `EscalationDetail` 的 HTTP 200+code 404 与 `DetectIntent` 的 HTTP 200+code 400） | 待验证 | 静态已读 `cs_handler.go:16-236` 与 `response.Error` 定义（`pkg/response/response.go:22-24`）；未启动服务实测 |
| `riskSpecs` 228 条路径表与 `router.go:2219-2452` 228 条路由是否完全一一对应 | 待验证 | 已确认 `riskSpecs` 位于 `risk_handler.go:23-252` 而非 `cs_handler.go`，并抽查条目；未逐条 diff 228 个键 |
| 8 个 `task/Crm*.java` 定时任务在 Java 运行期是否被 `@EnableScheduling` 激活 | 待验证 | 已读全部 3 个任务类 8 个方法与 cron；未检查启动类 `@EnableScheduling` 及 `application*.yml` 覆盖值 |

---

## 模块结论

- **真实实现方法数 / Java 方法总数**：Java 本模块共 **204 个对外端点**（17 个 `controller/admin/crm/*` 162 个 + 4 个 CS 控制器 42 个）+ `service/crm/impl` **162 个方法** + `service/cs/impl/ChatbotServiceImpl` **20 个方法** + `service/impl/CustomerServiceWorkbenchServiceImpl` **15 个方法** + `task/Crm*.java` **8 个定时方法** + 3 个 XML **14 条 SQL** = **423 项**。Java 真实业务逻辑方法数 = **0**（197 个 Service 方法全空壳、8 个定时任务仅打日志或调用空服务、14 条 XML SQL 无调用方；Controller 仅保留参数校验、UUID 生成、统计组装等少量框架逻辑）。Go 侧 **真实实现方法数 = 0 / 204 端点**：`CRMHandler.Handle`（`crm_handler.go:37-80`）与 `CSHandler` 42 个方法（`cs_handler.go:16-236`）全为固定响应/参数校验/模拟数据，无任何数据库读写或业务副作用；另 `riskSpecs`（`risk_handler.go:23-252`，228 条）亦为路径查表桩，不属于本模块调用链。按端点真实迁移率 **0%**；仅 5 组空响应契约与 Java 空壳一致（`getChatHistory`、`getIntentSuggestions`、`getChatStats`、Workbench 多项 `false`/空列表、`TicketStats` 全零、`EscalationDetail` HTTP 200+code 404）。
- **迁移状态**：**完全未迁移（纯固定响应/模拟数据层）**。CRM 162 条路由仅返回 `nil`/`{}`/`[]`/`{"records":[]}`；CS 42 个方法仅返回零值、空列表、固定文案、`false` 或硬编码 `{"id":1}`/`1`/`"unknown"`；无 CRM/CS 模型、SQL、仓储、服务、定时任务。Java 基线本身亦大面积空心化（197 个 CRM/CS Service 方法全空），属于「空壳对空壳」迁移，且 Go 额外引入了 POST/PUT 非空 JSON 前置拦截、`"分配工单成功", false` 类自相矛盾返回与硬编码模拟成功，风险高于单纯 501。
- **P0 缺陷清单**：
  1. `crm_handler.go:11,37-80` 162 条 CRM 管理端点全部固定返回 `nil`/`{}`/`[]`，无 service/repo/db，**真实业务实现 0 项**；POST/PUT 空 body 400 `"参数验证失败"`（`:43-49`）。
  2. `cs_handler.go:11,16-236` 42 个 CS 方法全部常量返回/硬编码模拟，无 service/repo/db，**真实业务实现 0 项**；`cs_handler.go:87` `{"id":1}`、`:202` `1`、`:64` `"intent":"unknown"`、`:68-73` 与 `:231-233` 全零统计均为伪造数据。
  3. `cs_handler.go:123-130 AgentLogin` 对任意非空 JSON 返回 200 `"登录成功", {}`，**无凭据校验、无会话签发**，构成伪造认证成功。
  4. `cs_handler.go:81-88 EscalateComplaint` 与 `:192-203 CreateTicket` 在仅校验参数非空后返回硬编码 `{"id":1}`/`1` 与 `"创建工单成功"`，**无任何持久化**，调用方误判工单/投诉升级已创建。
  5. `cs_handler.go:205-212,214-223,235-236` 返回 `"分配工单成功"/"更新状态成功"/"更新工单成功"/"删除工单成功"` 但 `data=false`，**消息与结果自相矛盾**；`:102-108 ApproveEscalation` 忽略 `approved` 参数恒返回 `"升级已批准", false`。
  6. `crm_handler.go:52-56` 仅检查 `id.UserType=="merchant"`，不校验 `Identity.MerchantID`；`cs_handler.go` 42 个方法完全不读 JWT 身份，无法做用户/商家数据隔离。
  7. Java 基线 P0：`service/crm/impl` 15 类 162 方法、`ChatbotServiceImpl` 20 方法、`CustomerServiceWorkbenchServiceImpl` 15 方法全空壳；8 个 `task/Crm*.java` 定时方法中 `CrmMemberTask.expirePoints()`（`:54-62`）为空实现，其余调用空服务；`resources/mapper/crm/*.xml` 14 条 SQL 无调用方。
- **P1 缺陷清单**：
  1. `cs_handler.go:16-27 Chat` 与 Java `ChatbotController.java:32-49` 的入参契约不同（Go 校验 `question`，Java 回填 `userId=1L`）；`:29-33 Escalate` 忽略 body，未实现 Java 的 UUID 会话生成（`:58-62`）。
  2. `cs_handler.go:56-65 DetectIntent` 未做 `trim().isEmpty()`，且 `intent` 硬编码 `"unknown"`（Java 为 `service.detectIntent` 返回值，当前空壳为 `null`）。
  3. `cs_handler.go:39-50 Feedback` 补了 `logId==nil` 400 校验（Java 缺 `logId` 触发 NPE），属行为差异而非等价迁移。
  4. `crm_handler.go:33-35,72-78` 对 `/api/admin/satisfaction-survey/platform` 重复判断；`crmDataList` 4 条路径与默认 `{}` 逻辑分散，路径表需与 `router.go:1154-1409` 256 条路由手工同步。
  5. `riskSpecs` 实际位于 `risk_handler.go:23-252`（228 条），非任务描述所称 `cs_handler.go`；其 `Handle` 未命中路径表时默认 200 `{}`（`:260-263`），并硬编码伪造 Java NPE/业务异常 500 文案（如 `:47,56,67-69,78,101,119,133,161,163`），与风控模块 228 条路由构成另一套纯路径桩。
  6. `router.go:1150-1151,451-452` 的 `RoleByPath()` 与 handler 内身份/权限检查重复且均不细粒度；`pkg/response/response.go:10-15` 的 `Envelope` 多出 `success` 字段，与 Java `ApiResponse{code,message,data}` 契约不完全一致。
  7. `ChatbotController.java:88` 的 `Long.valueOf(body.get("logId").toString())` 缺 `logId` 会 NPE，且 `PrescriptionController`/`ChatbotController` 等存在硬编码错误成功文案，属 Java 存量缺陷，Go 未继承也未修正。
