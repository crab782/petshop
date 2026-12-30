# 模块 06：PMS 门店服务/预约/技师——逐方法源码对照审计

审计对象：Java 源码 `/home/user/codebuddy/petshop/src/main/java/com/petshop/` 与 Go 重写 `/home/user/codebuddy/petshop/petshop-go/`。清单辅助：`/tmp/petshop_inventory.json`；已逐文件打开源码补正清单遗漏。

---

## 1. Java 所有对外接口和内部业务方法

### 1.1 对外端点（按类列完整清单，含清单漏抓的 4 条，已核对源码）

#### `controller/api/PmsAnalysisController.java`（base=`/api/merchant/pms/analysis`，10 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/merchant/pms/analysis/overview` | `getOverview` | @RequestParam(required = false | ResponseEntity<ApiResponse<PmsAnalysisOverviewDTO>> |
| GET | `/api/merchant/pms/analysis/service-volume` | `getServiceVolume` | @RequestParam(required = false | ResponseEntity<ApiResponse<ServiceVolumeStatsDTO>> |
| GET | `/api/merchant/pms/analysis/revenue` | `getRevenue` | @RequestParam(required = false | ResponseEntity<ApiResponse<RevenueAnalysisDTO>> |
| GET | `/api/merchant/pms/analysis/satisfaction` | `getSatisfaction` |  | ResponseEntity<ApiResponse<SatisfactionAnalysisDTO>> |
| GET | `/api/merchant/pms/analysis/performance` | `getPerformance` | @RequestParam(required = false | ResponseEntity<ApiResponse<TechnicianPerformanceDTO>> |
| GET | `/api/merchant/pms/analysis/popularity` | `getPopularity` | @RequestParam(required = false | ResponseEntity<ApiResponse<PopularityAnalysisDTO>> |
| GET | `/api/merchant/pms/analysis/trends` | `getTrends` | @RequestParam(required = false, defaultValue = "day" | ResponseEntity<ApiResponse<TrendAnalysisDTO>> |
| POST | `/api/merchant/pms/analysis/export` | `exportAnalysis` | @RequestBody AnalysisExportDTO exportParams | ResponseEntity<byte[]> |
| GET | `/api/merchant/pms/analysis/suggestions` | `getSuggestions` | @RequestParam(required = false | ResponseEntity<ApiResponse<OptimizationSuggestionDTO>> |
| GET | `/api/merchant/pms/analysis/comprehensive` | `getComprehensiveAnalysis` | @RequestParam(required = false | ResponseEntity<ApiResponse<Map<String, Object>>> |

#### `controller/api/PmsAppointmentController.java`（base=`/api/merchant/pms/appointments`，13 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/merchant/pms/appointments` | `getAppointmentList` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<PmsAppointment>>> |
| GET | `/api/merchant/pms/appointments/{id}` | `getAppointmentDetail` | @PathVariable Integer id | ResponseEntity<ApiResponse<PmsAppointment>> |
| POST | `/api/merchant/pms/appointments` | `createAppointment` | @RequestBody AppointmentCreateRequest request | ResponseEntity<ApiResponse<PmsAppointment>> |
| PUT | `/api/merchant/pms/appointments/{id}` | `updateAppointment` | @PathVariable Integer id, @RequestBody AppointmentUpdateRequest request | ResponseEntity<ApiResponse<PmsAppointment>> |
| DELETE | `/api/merchant/pms/appointments/{id}` | `cancelAppointment` | @PathVariable Integer id, @RequestBody Map<String, String> request | ResponseEntity<ApiResponse<Void>> |
| PUT | `/api/merchant/pms/appointments/{id}/confirm` | `confirmAppointment` | @PathVariable Integer id | ResponseEntity<ApiResponse<PmsAppointment>> |
| PUT | `/api/merchant/pms/appointments/{id}/allocate` | `allocateTechnician` | @PathVariable Integer id, @RequestBody AppointmentAllocateRequest request | ResponseEntity<ApiResponse<PmsAppointment>> |
| GET | `/api/merchant/pms/appointments/queue` | `getAppointmentQueue` |  | ResponseEntity<ApiResponse<List<QueueInfoVO>>> |
| PUT | `/api/merchant/pms/appointments/{id}/remind` | `sendReminder` | @PathVariable Integer id, @RequestBody AppointmentReminderRequest request | ResponseEntity<ApiResponse<PmsAppointmentReminder>> |
| GET | `/api/merchant/pms/appointments/exceptions` | `getExceptions` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<ExceptionInfoVO>>> |
| POST | `/api/merchant/pms/appointments/{id}/exception` | `reportException` | @PathVariable Integer id, @RequestBody AppointmentExceptionRequest request | ResponseEntity<ApiResponse<PmsAppointmentException>> |
| GET | `/api/merchant/pms/appointments/calendar` | `getCalendarData` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<PmsAppointment>>> |
| GET | `/api/merchant/pms/appointments/stats` | `getAppointmentStats` | @RequestParam(required = false | ResponseEntity<ApiResponse<Map<String, Object>>> |

#### `controller/api/PmsServiceItemController.java`（base=`/api/merchant/pms`，10 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/merchant/pms/service-items` | `getServiceItems` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<PmsServiceItem>>> |
| GET | `/api/merchant/pms/service-items/{id}` | `getServiceItemDetail` | @PathVariable Integer id | ResponseEntity<ApiResponse<PmsServiceItem>> |
| POST | `/api/merchant/pms/service-items` | `createServiceItem` | @RequestBody ServiceItemCreateRequest request | ResponseEntity<ApiResponse<Map<String, Object>>> |
| DELETE | `/api/merchant/pms/service-items/{id}` | `deleteServiceItem` | @PathVariable Integer id | ResponseEntity<ApiResponse<Void>> |
| PUT | `/api/merchant/pms/service-items/batch/status` | `batchUpdateServiceItemsStatus` | @RequestBody Map<String, Object> request | ResponseEntity<ApiResponse<Map<String, Object>>> |
| DELETE | `/api/merchant/pms/service-items/batch` | `batchDeleteServiceItems` | @RequestBody Map<String, Object> request | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/merchant/pms/service-processes` | `getServiceProcesses` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<PmsServiceProcess>>> |
| GET | `/api/merchant/pms/service-packages` | `getServicePackages` |  | ResponseEntity<ApiResponse<List<PmsServicePackage>>> |
| POST | `/api/merchant/pms/service-packages` | `createServicePackage` | @RequestBody ServicePackageCreateRequest request | ResponseEntity<ApiResponse<Map<String, Object>>> |
| DELETE | `/api/merchant/pms/service-packages/{id}` | `deleteServicePackage` | @PathVariable Integer id | ResponseEntity<ApiResponse<Void>> |
| PUT | `/api/merchant/pms/service-items/{id}` | `updateServiceItem` | @PathVariable Integer id, @RequestBody ServiceItemUpdateRequest request | ResponseEntity<ApiResponse<PmsServiceItem>> |
| POST | `/api/merchant/pms/service-items/{id}/processes` | `addServiceProcess` | @PathVariable Integer id, @RequestBody ServiceProcessCreateRequest request | ResponseEntity<ApiResponse<PmsServiceProcess>> |
| PUT | `/api/merchant/pms/service-items/{id}/standards` | `updateServiceStandard` | @PathVariable Integer id, @RequestBody ServiceStandardUpdateRequest request | ResponseEntity<ApiResponse<PmsServiceStandard>> |
| PUT | `/api/merchant/pms/service-packages/{id}` | `updateServicePackage` | @PathVariable Integer id, @RequestBody ServicePackageUpdateRequest request | ResponseEntity<ApiResponse<PmsServicePackage>> |

#### `controller/api/PmsServiceProcessController.java`（base=`/api/merchant/pms`，14 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/merchant/pms/service-records` | `getServiceRecords` | @RequestParam(defaultValue = "0" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| POST | `/api/merchant/pms/service-records` | `createServiceRecord` | @RequestBody ServiceRecordCreateRequest request | ResponseEntity<ApiResponse<ServiceRecordDTO>> |
| GET | `/api/merchant/pms/service-records/{id}` | `getServiceRecordDetail` | @PathVariable Integer id | ResponseEntity<ApiResponse<ServiceRecordDTO>> |
| PUT | `/api/merchant/pms/service-records/{id}` | `updateServiceRecord` | @PathVariable Integer id, @RequestBody ServiceRecordUpdateRequest request | ResponseEntity<ApiResponse<ServiceRecordDTO>> |
| POST | `/api/merchant/pms/service-records/{id}/feedback` | `addServiceFeedback` | @PathVariable Integer id, @RequestBody ServiceFeedbackRequest request | ResponseEntity<ApiResponse<PmsServiceFeedback>> |
| GET | `/api/merchant/pms/service-records/{id}/quality` | `getQualityChecks` | @PathVariable Integer id | ResponseEntity<ApiResponse<List<PmsServiceQualityCheck>>> |
| POST | `/api/merchant/pms/service-records/{id}/quality` | `createQualityCheck` | @PathVariable Integer id, @RequestBody QualityCheckRequest request | ResponseEntity<ApiResponse<PmsServiceQualityCheck>> |
| GET | `/api/merchant/pms/service-exceptions` | `getServiceExceptions` | @RequestParam(defaultValue = "0" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| POST | `/api/merchant/pms/service-exceptions` | `reportServiceException` | @RequestBody ServiceExceptionRequest request | ResponseEntity<ApiResponse<PmsServiceException>> |
| PUT | `/api/merchant/pms/service-exceptions/{id}` | `handleServiceException` | @PathVariable Integer id, @RequestBody ServiceExceptionHandleRequest request | ResponseEntity<ApiResponse<PmsServiceException>> |
| GET | `/api/merchant/pms/service-improvements` | `getServiceImprovements` | @RequestParam(defaultValue = "0" | ResponseEntity<ApiResponse<Map<String, Object>>> |
| POST | `/api/merchant/pms/service-improvements` | `createServiceImprovement` | @RequestBody ServiceImprovementRequest request | ResponseEntity<ApiResponse<PmsServiceImprovement>> |
| PUT | `/api/merchant/pms/service-improvements/{id}` | `updateServiceImprovement` | @PathVariable Integer id, @RequestBody ServiceImprovementUpdateRequest request | ResponseEntity<ApiResponse<PmsServiceImprovement>> |
| GET | `/api/merchant/pms/service-process/{recordId}/stats` | `getServiceProcessStats` | @PathVariable Integer recordId | ResponseEntity<ApiResponse<Map<String, Object>>> |

#### `controller/api/PmsTechnicianController.java`（base=`/api/merchant/pms/technicians`，19 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/merchant/pms/technicians` | `getTechnicians` |  | ResponseEntity<ApiResponse<List<TechnicianDTO>>> |
| GET | `/api/merchant/pms/technicians/{id}` | `getTechnicianDetail` | @PathVariable Integer id | ResponseEntity<ApiResponse<TechnicianDTO>> |
| POST | `/api/merchant/pms/technicians` | `createTechnician` | @RequestBody @Validated TechnicianCreateRequest request | ResponseEntity<ApiResponse<Map<String, Object>>> |
| PUT | `/api/merchant/pms/technicians/{id}` | `updateTechnician` | @PathVariable Integer id, @RequestBody @Validated TechnicianUpdateRequest request | ResponseEntity<ApiResponse<TechnicianDTO>> |
| DELETE | `/api/merchant/pms/technicians/{id}` | `deleteTechnician` | @PathVariable Integer id | ResponseEntity<ApiResponse<Map<String, Boolean>>> |
| GET | `/api/merchant/pms/technicians/{id}/skills` | `getTechnicianSkills` | @PathVariable Integer id | ResponseEntity<ApiResponse<List<TechnicianSkillDTO>>> |
| PUT | `/api/merchant/pms/technicians/{id}/skills` | `updateTechnicianSkills` | @PathVariable Integer id, @RequestBody List<TechnicianSkillUpdateRequest> skills | ResponseEntity<ApiResponse<List<TechnicianSkillDTO>>> |
| GET | `/api/merchant/pms/technicians/schedules` | `getSchedules` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<TechnicianScheduleDTO>>> |
| POST | `/api/merchant/pms/technicians/schedules` | `createSchedule` | @RequestBody @Validated TechnicianScheduleCreateRequest request | ResponseEntity<ApiResponse<Map<String, Object>>> |
| DELETE | `/api/merchant/pms/technicians/schedules/{id}` | `deleteSchedule` | @PathVariable Integer id | ResponseEntity<ApiResponse<Map<String, Boolean>>> |
| GET | `/api/merchant/pms/technicians/leaves` | `getLeaves` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<TechnicianLeaveDTO>>> |
| POST | `/api/merchant/pms/technicians/leaves` | `createLeave` | @RequestBody @Validated TechnicianLeaveCreateRequest request | ResponseEntity<ApiResponse<Map<String, Object>>> |
| PUT | `/api/merchant/pms/technicians/leaves/{id}` | `approveLeave` | @PathVariable Integer id, @RequestBody @Validated TechnicianLeaveApproveRequest request | ResponseEntity<ApiResponse<TechnicianLeaveDTO>> |
| GET | `/api/merchant/pms/technicians/trainings` | `getTrainings` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<TechnicianTrainingDTO>>> |
| POST | `/api/merchant/pms/technicians/trainings` | `createTraining` | @RequestBody @Validated TechnicianTrainingCreateRequest request | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/merchant/pms/technicians/assessments` | `getAssessments` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<TechnicianAssessmentDTO>>> |
| POST | `/api/merchant/pms/technicians/assessments` | `createAssessment` | @RequestBody @Validated TechnicianAssessmentCreateRequest request | ResponseEntity<ApiResponse<Map<String, Object>>> |
| GET | `/api/merchant/pms/technicians/commissions` | `getCommissions` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<TechnicianCommissionDTO>>> |
| POST | `/api/merchant/pms/technicians/commissions` | `createCommission` | @RequestBody @Validated TechnicianCommissionCreateRequest request | ResponseEntity<ApiResponse<Map<String, Object>>> |

#### `controller/api/ServiceController.java`（base=`/api/services`，6 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/services` | `getServices` | @Parameter(description = "服务名称关键字" | ResponseEntity<ApiResponse<PageResponse<PetService>>> |
| GET | `/api/services/{id}` | `getServiceById` | @PathVariable Integer id | ResponseEntity<ApiResponse<PetService>> |
| GET | `/api/services/search` | `searchServices` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<PetService>>> |
| GET | `/api/services/recommended` | `getRecommendedServices` | @RequestParam(required = false | ResponseEntity<ApiResponse<List<PetService>>> |
| GET | `/api/services/by-category/{categoryId}` | `getServicesByCategory` | @Parameter(description = "分类 ID", required = true | ResponseEntity<ApiResponse<List<PetService>>> |
| GET | `/api/services/types` | `getServiceTypes` |  | ResponseEntity<ApiResponse<List<Map<String, String>>>> |

#### `controller/api/pms/PmsAppointmentExceptionController.java`（base=`/api/admin/pms/appointment/exceptions`，3 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/pms/appointment/exceptions` | `getExceptionList` | @RequestParam(required = false | ApiResponse<List<AppointmentExceptionDTO>> |
| GET | `/api/admin/pms/appointment/exceptions/{id}` | `getExceptionDetail` | @Parameter(description = "异常 ID" | ApiResponse<AppointmentExceptionDTO> |
| POST | `/api/admin/pms/appointment/exceptions/{id}/handle` | `handleException` | @Parameter(description = "异常 ID" | ApiResponse<Void> |

#### `controller/api/pms/PmsAppointmentMonitorController.java`（base=`/api/admin/pms/appointment/monitor`，3 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/pms/appointment/monitor/realtime` | `getRealtimeMonitor` | @RequestParam(required = false | ApiResponse<AppointmentMonitorDTO> |
| GET | `/api/admin/pms/appointment/monitor/trend` | `getTrendAnalysis` | @RequestParam(required = false | ApiResponse<AppointmentTrendDTO> |
| GET | `/api/admin/pms/appointment/monitor/rates` | `getAppointmentRates` | @RequestParam(required = false | ApiResponse<AppointmentRateDTO> |

#### `controller/api/pms/PmsAppointmentOverviewController.java`（base=`/api/admin/pms/appointment`，3 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/pms/appointment/overview` | `getAppointmentOverview` | @RequestParam(required = false | ApiResponse<AppointmentOverviewDTO> |
| GET | `/api/admin/pms/appointment/statistics` | `getAppointmentStatistics` | @RequestParam(required = false | ApiResponse<AppointmentStatisticsDTO> |
| POST | `/api/admin/pms/appointment/export` | `exportAppointmentData` | @Validated @RequestBody AppointmentExportRequest request | ApiResponse<String> |

#### `controller/api/pms/PmsDashboardController.java`（base=`/api/admin/pms/dashboard`，7 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/pms/dashboard/stats` | `getDashboardStats` | @RequestParam(required = false | ApiResponse<PmsDashboardStatsDTO> |
| GET | `/api/admin/pms/dashboard/service-items/trend` | `getServiceItemTrend` | @RequestParam(defaultValue = "7" | ApiResponse<Object> |
| GET | `/api/admin/pms/dashboard/appointments/trend` | `getAppointmentTrend` | @RequestParam(defaultValue = "7" | ApiResponse<Object> |
| GET | `/api/admin/pms/dashboard/revenue/trend` | `getRevenueTrend` | @RequestParam(defaultValue = "7" | ApiResponse<Object> |
| GET | `/api/admin/pms/dashboard/quality/trend` | `getQualityTrend` | @RequestParam(defaultValue = "7" | ApiResponse<Object> |
| GET | `/api/admin/pms/dashboard/merchant/ranking` | `getMerchantRanking` | @RequestParam(defaultValue = "10" | ApiResponse<Object> |
| GET | `/api/admin/pms/dashboard/notifications` | `getDashboardNotifications` | @RequestParam(defaultValue = "5" | ApiResponse<Object> |

#### `controller/api/pms/PmsImprovementSuggestionController.java`（base=`/api/admin/pms/service/suggestions`，4 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/pms/service/suggestions` | `getSuggestionList` | @RequestParam(required = false | ApiResponse<List<ImprovementSuggestionDTO>> |
| GET | `/api/admin/pms/service/suggestions/{id}` | `getSuggestionDetail` | @Parameter(description = "建议 ID" | ApiResponse<ImprovementSuggestionDTO> |
| POST | `/api/admin/pms/service/suggestions/{id}/handle` | `handleSuggestion` | @Parameter(description = "建议 ID" | ApiResponse<Void> |
| GET | `/api/admin/pms/service/suggestions/statistics` | `getSuggestionStatistics` | @RequestParam(required = false | ApiResponse<SuggestionStatisticsDTO> |

#### `controller/api/pms/PmsOperationProjectController.java`（base=`/api/admin/pms/projects`，5 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/pms/projects` | `getProjectList` | @RequestParam(required = false | ApiResponse<List<OperationProjectDTO>> |
| POST | `/api/admin/pms/projects` | `createProject` | @Validated @RequestBody OperationProjectRequest request | ApiResponse<OperationProjectDTO> |
| GET | `/api/admin/pms/projects/{id}` | `getProjectDetail` | @Parameter(description = "项目 ID" | ApiResponse<OperationProjectDTO> |
| PUT | `/api/admin/pms/projects/{id}` | `updateProject` | @Parameter(description = "项目 ID" | ApiResponse<OperationProjectDTO> |
| DELETE | `/api/admin/pms/projects/{id}` | `deleteProject` | @Parameter(description = "项目 ID" | ApiResponse<Void> |

#### `controller/api/pms/PmsPriceGuideController.java`（base=`/api/admin/pms/service/price-guides`，5 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/pms/service/price-guides` | `getPriceGuideList` | @RequestParam(required = false | ApiResponse<List<PriceGuideDTO>> |
| POST | `/api/admin/pms/service/price-guides` | `createPriceGuide` | @Validated @RequestBody PriceGuideRequest request | ApiResponse<PriceGuideDTO> |
| PUT | `/api/admin/pms/service/price-guides/{id}` | `updatePriceGuide` | @Parameter(description = "定价 ID" | ApiResponse<PriceGuideDTO> |
| DELETE | `/api/admin/pms/service/price-guides/{id}` | `deletePriceGuide` | @Parameter(description = "定价 ID" | ApiResponse<Void> |
| GET | `/api/admin/pms/service/price-guides/statistics` | `getPriceStatistics` | @RequestParam(required = false | ApiResponse<PriceStatisticsDTO> |

#### `controller/api/pms/PmsProjectStatisticsController.java`（base=`/api/admin/pms/projects`，3 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/pms/projects/statistics` | `getProjectStatistics` | @RequestParam(required = false | ApiResponse<ProjectStatisticsDTO> |
| GET | `/api/admin/pms/projects/{id}/report` | `getProjectReport` | @Parameter(description = "项目 ID" | ApiResponse<ProjectReportDTO> |
| POST | `/api/admin/pms/projects/export` | `exportProjectReport` | @Validated @RequestBody ProjectExportRequest request | ApiResponse<String> |

#### `controller/api/pms/PmsProjectTaskController.java`（base=`/api/admin/pms/projects`，4 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/pms/projects/{projectId}/tasks` | `getTaskList` | @Parameter(description = "项目 ID" | ApiResponse<List<ProjectTaskDTO>> |
| POST | `/api/admin/pms/projects/{projectId}/tasks` | `createTask` | @Parameter(description = "项目 ID" | ApiResponse<ProjectTaskDTO> |
| PUT | `/api/admin/pms/projects/tasks/{id}` | `updateTask` | @Parameter(description = "任务 ID" | ApiResponse<ProjectTaskDTO> |
| DELETE | `/api/admin/pms/projects/tasks/{id}` | `deleteTask` | @Parameter(description = "任务 ID" | ApiResponse<String> |

#### `controller/api/pms/PmsQualityControlController.java`（base=`/api/admin/pms/quality/control`，9 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/pms/quality/control` | `getQualityCheckList` | @RequestParam(required = false | ApiResponse<List<QualityMonitorDTO>> |
| GET | `/api/admin/pms/quality/control/{id}` | `getQualityCheckDetail` | @Parameter(description = "检查 ID" | ApiResponse<QualityMonitorDTO> |
| POST | `/api/admin/pms/quality/control` | `createQualityCheck` | @Validated @RequestBody QualityMonitorDTO request | ApiResponse<QualityMonitorDTO> |
| PUT | `/api/admin/pms/quality/control/{id}` | `updateQualityCheck` | @Parameter(description = "检查 ID" | ApiResponse<QualityMonitorDTO> |
| DELETE | `/api/admin/pms/quality/control/{id}` | `deleteQualityCheck` | @Parameter(description = "检查 ID" | ApiResponse<Void> |
| POST | `/api/admin/pms/quality/control/{id}/approve` | `approveQualityCheck` | @Parameter(description = "检查 ID" | ApiResponse<Void> |
| POST | `/api/admin/pms/quality/control/{id}/reject` | `rejectQualityCheck` | @Parameter(description = "检查 ID" | ApiResponse<Void> |
| GET | `/api/admin/pms/quality/control/merchant/{merchantId}/summary` | `getMerchantQualitySummary` | @Parameter(description = "商家 ID" | ApiResponse<QualityMonitorDTO> |
| GET | `/api/admin/pms/quality/control/statistics` | `getQualityStatistics` | @RequestParam(required = false | ApiResponse<QualityMonitorDTO> |

#### `controller/api/pms/PmsQualityExceptionController.java`（base=`/api/admin/pms/quality/exceptions`，2 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/pms/quality/exceptions` | `getQualityExceptionList` | @RequestParam(required = false | ApiResponse<List<QualityExceptionDTO>> |
| POST | `/api/admin/pms/quality/exceptions/{id}/handle` | `handleQualityException` | @Parameter(description = "异常 ID" | ApiResponse<Void> |

#### `controller/api/pms/PmsQualityScoreController.java`（base=`/api/admin/pms/quality/scores`，3 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/pms/quality/scores` | `getQualityScoreList` | @RequestParam(required = false | ApiResponse<List<QualityScoreDTO>> |
| GET | `/api/admin/pms/quality/scores/trend` | `getQualityScoreTrend` | @RequestParam(required = false | ApiResponse<QualityTrendDTO> |
| GET | `/api/admin/pms/quality/scores/ranking` | `getQualityScoreRanking` | @RequestParam(required = false | ApiResponse<List<QualityRankingDTO>> |

#### `controller/api/pms/PmsResourceScheduleController.java`（base=`/api/admin/pms/resources`，4 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/pms/resources/schedules` | `getResourceSchedules` | @RequestParam(required = false | ApiResponse<List<ResourceScheduleDTO>> |
| POST | `/api/admin/pms/resources/schedules` | `createResourceSchedule` | @Validated @RequestBody ResourceScheduleRequest request | ApiResponse<ResourceScheduleDTO> |
| GET | `/api/admin/pms/resources/available` | `getAvailableResources` | @RequestParam(required = false | ApiResponse<List<ResourceScheduleDTO>> |
| GET | `/api/admin/pms/resources/utilization` | `getResourceUtilization` | @RequestParam(required = false | ApiResponse<ResourceUtilizationDTO> |

#### `controller/api/pms/PmsReviewSummaryController.java`（base=`/api/admin/pms/quality/reviews`，3 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/pms/quality/reviews` | `getReviewList` | @RequestParam(required = false | ApiResponse<List<ReviewSummaryDTO>> |
| GET | `/api/admin/pms/quality/reviews/analysis` | `getReviewAnalysis` | @RequestParam(required = false | ApiResponse<ReviewAnalysisDTO> |
| GET | `/api/admin/pms/quality/reviews/export` | `exportReviewData` | @Validated @RequestBody ReviewExportRequest request | ApiResponse<String> |

#### `controller/api/pms/PmsServiceAuditController.java`（base=`/api/admin/pms/service/audits`，4 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/pms/service/audits` | `getAuditList` | @RequestParam(required = false | ApiResponse<List<ServiceAuditDTO>> |
| GET | `/api/admin/pms/service/audits/{id}` | `getAuditDetail` | @Parameter(description = "审核 ID" | ApiResponse<ServiceAuditDTO> |
| POST | `/api/admin/pms/service/audits/{id}/approve` | `approveAudit` | @Parameter(description = "审核 ID" | ApiResponse<Void> |
| POST | `/api/admin/pms/service/audits/{id}/reject` | `rejectAudit` | @Parameter(description = "审核 ID" | ApiResponse<Void> |

#### `controller/api/pms/PmsServiceCategoryController.java`（base=`/api/admin/pms/service/categories`，5 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/pms/service/categories` | `getCategoryList` | @RequestParam(required = false | ApiResponse<List<ServiceCategoryDTO>> |
| POST | `/api/admin/pms/service/categories` | `createCategory` | @Validated @RequestBody ServiceCategoryRequest request | ApiResponse<ServiceCategoryDTO> |
| PUT | `/api/admin/pms/service/categories/{id}` | `updateCategory` | @Parameter(description = "分类 ID" | ApiResponse<ServiceCategoryDTO> |
| DELETE | `/api/admin/pms/service/categories/{id}` | `deleteCategory` | @Parameter(description = "分类 ID" | ApiResponse<Void> |
| PUT | `/api/admin/pms/service/categories/sort` | `sortCategories` | @Validated @RequestBody List<Long> categoryIds | ApiResponse<Void> |

#### `controller/api/pms/PmsServiceQualityMonitorController.java`（base=`/api/admin/pms/service/quality`，3 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/pms/service/quality/monitor` | `getQualityMonitor` | @RequestParam(required = false | ApiResponse<QualityMonitorDTO> |
| GET | `/api/admin/pms/service/quality/trend` | `getQualityTrend` | @RequestParam(required = false | ApiResponse<QualityTrendDTO> |
| GET | `/api/admin/pms/service/quality/alerts` | `getQualityAlerts` | @RequestParam(required = false | ApiResponse<List<QualityAlertDTO>> |

#### `controller/api/pms/PmsServiceStandardController.java`（base=`/api/admin/pms/service/standards`，6 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/pms/service/standards` | `getStandardList` | @RequestParam(required = false | ApiResponse<List<ServiceStandardDTO>> |
| POST | `/api/admin/pms/service/standards` | `createStandard` | @Validated @RequestBody ServiceStandardRequest request | ApiResponse<ServiceStandardDTO> |
| PUT | `/api/admin/pms/service/standards/{id}` | `updateStandard` | @Parameter(description = "标准 ID" | ApiResponse<ServiceStandardDTO> |
| DELETE | `/api/admin/pms/service/standards/{id}` | `deleteStandard` | @Parameter(description = "标准 ID" | ApiResponse<Void> |
| POST | `/api/admin/pms/service/standards/{id}/publish` | `publishStandard` | @Parameter(description = "标准 ID" | ApiResponse<Void> |
| POST | `/api/admin/pms/service/standards/{id}/archive` | `archiveStandard` | @Parameter(description = "标准 ID" | ApiResponse<Void> |

#### `controller/api/pms/PmsServiceTrainingController.java`（base=`/api/admin/pms/service/trainings`，8 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/pms/service/trainings` | `getTrainingList` | @RequestParam(required = false | ApiResponse<List<ServiceTrainingDTO>> |
| GET | `/api/admin/pms/service/trainings/{id}` | `getTrainingDetail` | @Parameter(description = "培训 ID" | ApiResponse<ServiceTrainingDTO> |
| POST | `/api/admin/pms/service/trainings` | `createTraining` | @Validated @RequestBody ServiceTrainingDTO request | ApiResponse<ServiceTrainingDTO> |
| PUT | `/api/admin/pms/service/trainings/{id}` | `updateTraining` | @Parameter(description = "培训 ID" | ApiResponse<ServiceTrainingDTO> |
| DELETE | `/api/admin/pms/service/trainings/{id}` | `deleteTraining` | @Parameter(description = "培训 ID" | ApiResponse<Void> |
| POST | `/api/admin/pms/service/trainings/{id}/publish` | `publishTraining` | @Parameter(description = "培训 ID" | ApiResponse<Void> |
| POST | `/api/admin/pms/service/trainings/{id}/cancel` | `cancelTraining` | @Parameter(description = "培训 ID" | ApiResponse<Void> |
| GET | `/api/admin/pms/service/trainings/{id}/participants` | `getParticipants` | @Parameter(description = "培训 ID" | ApiResponse<List<TrainingRecordDTO>> |

#### `controller/api/pms/PmsStandardOptimizeController.java`（base=`/api/admin/pms/quality`，2 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/pms/quality/optimizations` | `getOptimizationSuggestions` | @RequestParam(required = false | ApiResponse<List<StandardOptimizationDTO>> |
| PUT | `/api/admin/pms/quality/standards/{id}` | `updateQualityStandard` | @Parameter(description = "标准 ID" | ApiResponse<Void> |

#### `controller/api/pms/PmsTrainingRecordController.java`（base=`/api/admin/pms/training/records`，7 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/pms/training/records` | `getTrainingRecordList` | @RequestParam(required = false | ApiResponse<List<TrainingRecordDTO>> |
| GET | `/api/admin/pms/training/records/{id}` | `getTrainingRecordDetail` | @Parameter(description = "记录 ID" | ApiResponse<TrainingRecordDTO> |
| PUT | `/api/admin/pms/training/records/{id}/score` | `updateTrainingScore` | @Parameter(description = "记录 ID" | ApiResponse<Void> |
| PUT | `/api/admin/pms/training/records/{id}/certificate` | `issueCertificate` | @Parameter(description = "记录 ID" | ApiResponse<Void> |
| POST | `/api/admin/pms/training/records/batch-import` | `batchImportRecords` | @Validated @RequestBody List<TrainingRecordDTO> records | ApiResponse<Void> |
| GET | `/api/admin/pms/training/records/merchant/{merchantId}` | `getMerchantTrainingRecords` | @Parameter(description = "商家 ID" | ApiResponse<List<TrainingRecordDTO>> |
| GET | `/api/admin/pms/training/records/participant/{participantId}` | `getParticipantTrainingRecords` | @Parameter(description = "人员 ID" | ApiResponse<List<TrainingRecordDTO>> |

#### `controller/api/pms/PmsViolationRecordController.java`（base=`/api/admin/pms/service/violations`，4 个端点）

| HTTP | 完整路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| GET | `/api/admin/pms/service/violations` | `getViolationList` | @RequestParam(required = false | ApiResponse<List<ViolationDTO>> |
| GET | `/api/admin/pms/service/violations/{id}` | `getViolationDetail` | @Parameter(description = "违规 ID" | ApiResponse<ViolationDTO> |
| POST | `/api/admin/pms/service/violations/{id}/handle` | `handleViolation` | @Parameter(description = "违规 ID" | ApiResponse<Void> |
| GET | `/api/admin/pms/service/violations/statistics` | `getViolationStatistics` | @RequestParam(required = false | ApiResponse<ViolationStatisticsDTO> |

小计：**173 个对外端点**（清单 169 + 源码补正 4 = 173，与 Go `pmsSpecs` 173 条一一对应）。

### 1.2 内部业务方法（按类列完整清单）

#### `service/pms/PmsAnalysisService.java`（9 个 public 方法）
`getOverview(Integer merchantId, LocalDate startDate, LocalDate endDate)->PmsAnalysisOverviewDTO`；`getServiceVolumeStats(Integer merchantId, LocalDate startDate, LocalDate endDate, String groupBy)->ServiceVolumeStatsDTO`；`getRevenueAnalysis(Integer merchantId, LocalDate startDate, LocalDate endDate)->RevenueAnalysisDTO`；`getSatisfactionAnalysis(Integer merchantId)->SatisfactionAnalysisDTO`；`getTechnicianPerformance(Integer merchantId, LocalDate startDate, LocalDate endDate)->TechnicianPerformanceDTO`；`getPopularityAnalysis(Integer merchantId, LocalDate startDate, LocalDate endDate)->PopularityAnalysisDTO`；`getTrendAnalysis(Integer merchantId, String period)->TrendAnalysisDTO`；`exportAnalysisReport(Integer merchantId, AnalysisExportDTO exportParams)->byte[]`；`generateSuggestions(Integer merchantId, LocalDate startDate, LocalDate endDate)->CompletableFuture<OptimizationSuggestionDTO>`

- `service/pms/PmsAppointmentExceptionService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsAppointmentOverviewService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsAppointmentQueueService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsAppointmentReminderService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsAppointmentService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsImprovementSuggestionService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsOperationProjectService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsPriceGuideService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsProjectMetricsService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsProjectTaskService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsQualityControlService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsResourceScheduleService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsServiceAuditService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsServiceCategoryService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsServiceExceptionService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsServiceFeedbackService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsServiceImprovementService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsServiceItemService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsServicePackageService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsServiceProcessService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsServiceQualityMonitorService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsServiceQualityService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsServiceRecordService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsServiceStandardService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsServiceTrainingService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsTechnicianAssessmentService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsTechnicianCommissionService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsTechnicianLeaveService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsTechnicianScheduleService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsTechnicianService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsTechnicianSkillService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsTechnicianTrainingService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsTrainingRecordService.java`（接口，方法签名由对应 impl 实现）
- `service/pms/PmsViolationRecordService.java`（接口，方法签名由对应 impl 实现）
#### `service/pms/impl/PmsAppointmentExceptionServiceImpl.java`（14 个 public 方法）
`listExceptions(Integer merchantId, Integer appointmentId, String exceptionType, String status, Pageable pageable)->Page<PmsAppointmentException>`；`getById(Integer id)->PmsAppointmentException`；`create(AppointmentExceptionRequest request)->PmsAppointmentException`；`handleException(Integer id, String handleMethod, String handleResult, Integer handlerId)->PmsAppointmentException`；`handleWithCompensation(Integer id, String handleMethod, String handleResult, BigDecimal compensationAmount, Integer handlerId)->PmsAppointmentException`；`closeException(Integer id, Integer handlerId)->void`；`batchHandle(List<Integer> ids, String handleMethod, String handleResult, Integer handlerId)->void`；`countByMerchantId(Integer merchantId, String status)->long`；`countByExceptionType(Integer merchantId)->Map<String, Long>`；`listPendingExceptions()->List<PmsAppointmentException>`；`getTotalCompensation(Integer merchantId, java.time.LocalDate startDate, java.time.LocalDate endDate)->BigDecimal`；`getExceptionOverview(Integer merchantId)->AppointmentExceptionDTO`；`getExceptions(Integer merchantId, String status)->List<ExceptionInfoVO>`；`reportException(Integer merchantId, Integer appointmentId, AppointmentExceptionRequest request)->PmsAppointmentException`

#### `service/pms/impl/PmsAppointmentOverviewServiceImpl.java`（13 个 public 方法）
`getOverview(Integer merchantId, LocalDate startDate, LocalDate endDate)->AppointmentOverviewDTO`；`getStats(Integer merchantId, LocalDate startDate, LocalDate endDate)->AppointmentStatsDTO`；`countAppointments(Integer merchantId, LocalDate startDate, LocalDate endDate)->long`；`countByStatus(Integer merchantId, LocalDate startDate, LocalDate endDate)->Map<String, Long>`；`getAppointmentTrend(Integer merchantId, LocalDate startDate, LocalDate endDate)->Map<LocalDate, Long>`；`countByServiceType(Integer merchantId, LocalDate startDate, LocalDate endDate)->Map<Integer, Long>`；`countByTimeSlot(Integer merchantId, LocalDate startDate, LocalDate endDate)->Map<String, Long>`；`calculateCompletionRate(Integer merchantId, LocalDate startDate, LocalDate endDate)->Double`；`calculateCancellationRate(Integer merchantId, LocalDate startDate, LocalDate endDate)->Double`；`getTotalRevenue(Integer merchantId, LocalDate startDate, LocalDate endDate)->java.math.BigDecimal`；`getTopServices(Integer merchantId, LocalDate startDate, LocalDate endDate, int limit)->List<Map.Entry<Integer, Long>>`；`getTopTechnicians(Integer merchantId, LocalDate startDate, LocalDate endDate, int limit)->List<Map.Entry<Integer, Long>>`；`getAverageAppointmentAmount(Integer merchantId, LocalDate startDate, LocalDate endDate)->java.math.BigDecimal`

#### `service/pms/impl/PmsAppointmentQueueServiceImpl.java`（6 个 public 方法）
`getQueueList(Integer merchantId)->List<QueueInfoVO>`；`getCurrentQueue(Integer merchantId)->QueueInfoVO`；`callNext(Integer merchantId)->void`；`startService(Integer merchantId, Integer queueId)->void`；`completeService(Integer merchantId, Integer queueId)->void`；`skipQueue(Integer merchantId, Integer queueId, String reason)->void`

#### `service/pms/impl/PmsAppointmentReminderServiceImpl.java`（4 个 public 方法）
`getReminders(Integer merchantId, Integer appointmentId)->List<PmsAppointmentReminder>`；`sendReminder(Integer merchantId, Integer appointmentId, AppointmentReminderRequest request)->PmsAppointmentReminder`；`sendPendingReminders()->void`；`scheduleReminder(Integer merchantId, Integer appointmentId)->void`

#### `service/pms/impl/PmsAppointmentServiceImpl.java`（13 个 public 方法）
`getAppointmentList(Integer merchantId, AppointmentListQuery query)->List<PmsAppointment>`；`getAppointmentById(Integer merchantId, Integer id)->PmsAppointment`；`createAppointment(Integer merchantId, AppointmentCreateRequest request)->PmsAppointment`；`updateAppointment(Integer merchantId, Integer id, AppointmentUpdateRequest request)->PmsAppointment`；`cancelAppointment(Integer merchantId, Integer id, String reason)->void`；`confirmAppointment(Integer merchantId, Integer id)->PmsAppointment`；`allocateTechnician(Integer merchantId, Integer id, AppointmentAllocateRequest request)->PmsAppointment`；`checkConflict(Integer merchantId, Integer technicianId, LocalDate date, LocalTime time, Integer excludeId)->boolean`；`getCalendarData(Integer merchantId, AppointmentCalendarQuery query)->List<PmsAppointment>`；`getAppointmentStats(Integer merchantId, LocalDate startDate, LocalDate endDate)->Map<String, Object>`；`getOrdersAutoReleaseFunds(LocalDateTime threshold)->List<com.petshop.orderhub.entity.OrderUnified>`；`getById(Integer id)->PmsAppointment`；`updateById(PmsAppointment appointment)->void`

#### `service/pms/impl/PmsImprovementSuggestionServiceImpl.java`（13 个 public 方法）
`listSuggestions(String suggestionType, String source, String status, String priority, Pageable pageable)->Page<PmsImprovementSuggestion>`；`getById(Integer id)->PmsImprovementSuggestion`；`create(ImprovementSuggestionRequest request, Integer sourceId)->PmsImprovementSuggestion`；`handleSuggestion(Integer id, String status, String handleResult, Integer handlerId)->PmsImprovementSuggestion`；`adoptSuggestion(Integer id, Integer handlerId)->void`；`rejectSuggestion(Integer id, String reason, Integer handlerId)->void`；`updatePriority(Integer id, String priority)->void`；`batchHandle(List<Integer> ids, String status, String handleResult, Integer handlerId)->void`；`countPendingSuggestions()->long`；`countByType()->java.util.Map<String, Long>`；`countBySource()->java.util.Map<String, Long>`；`getUserSuggestions(Integer sourceId, int limit)->List<PmsImprovementSuggestion>`；`listHighPrioritySuggestions()->List<PmsImprovementSuggestion>`

#### `service/pms/impl/PmsOperationProjectServiceImpl.java`（16 个 public 方法）
`listProjects(String projectType, String status, LocalDate startDate, LocalDate endDate, String keyword, Pageable pageable)->Page<PmsOperationProject>`；`getById(Integer id)->PmsOperationProject`；`create(OperationProjectRequest request)->PmsOperationProject`；`update(Integer id, OperationProjectRequest request)->PmsOperationProject`；`delete(Integer id)->void`；`batchDelete(List<Integer> ids)->void`；`updateStatus(Integer id, String status)->void`；`completeProject(Integer id, String actualResult)->void`；`cancelProject(Integer id, String reason)->void`；`countByStatus(String status)->long`；`countByProjectType()->Map<String, Long>`；`listOngoingProjects()->List<PmsOperationProject>`；`listUpcomingProjects(int days)->List<PmsOperationProject>`；`listExpiringProjects(int days)->List<PmsOperationProject>`；`getProjectOverview()->OperationProjectDTO`；`getBudgetStats(LocalDate startDate, LocalDate endDate)->java.math.BigDecimal[]`

#### `service/pms/impl/PmsPriceGuideServiceImpl.java`（12 个 public 方法）
`listPriceGuides(Integer serviceItemId, Integer merchantId, String priceType, String region, Integer status, Pageable pageable)->Page<PmsPriceGuide>`；`getById(Integer id)->PmsPriceGuide`；`create(PriceGuideRequest request)->PmsPriceGuide`；`update(Integer id, PriceGuideRequest request)->PmsPriceGuide`；`delete(Integer id)->void`；`batchDelete(List<Integer> ids)->void`；`updateStatus(Integer id, Integer status)->void`；`listByServiceItemId(Integer serviceItemId)->List<PmsPriceGuide>`；`listByMerchantId(Integer merchantId)->List<PmsPriceGuide>`；`listValidPriceGuides(Integer serviceItemId, Integer merchantId)->List<PmsPriceGuide>`；`getPriceRangeStats(Integer serviceItemId)->BigDecimal[]`；`isPriceReasonable(Integer serviceItemId, BigDecimal price)->boolean`

#### `service/pms/impl/PmsProjectMetricsServiceImpl.java`（16 个 public 方法）
`listMetrics(Integer projectId, String metricName, LocalDate startDate, LocalDate endDate, Pageable pageable)->Page<PmsProjectMetrics>`；`getById(Integer id)->PmsProjectMetrics`；`create(Integer projectId, String metricName, BigDecimal metricValue, String unit)->PmsProjectMetrics`；`batchCreate(List<PmsProjectMetrics> metrics)->void`；`updateMetricValue(Integer id, BigDecimal metricValue)->void`；`delete(Integer id)->void`；`batchDelete(List<Integer> ids)->void`；`getMetricsOverview(Integer projectId, LocalDate startDate, LocalDate endDate)->ProjectMetricsDTO`；`getMetricTrend(Integer projectId, String metricName, LocalDate startDate, LocalDate endDate)->Map<LocalDate, BigDecimal>`；`calculateAverage(Integer projectId, String metricName, LocalDate startDate, LocalDate endDate)->BigDecimal`；`getMaxValue(Integer projectId, String metricName, LocalDate startDate, LocalDate endDate)->BigDecimal`；`getMinValue(Integer projectId, String metricName, LocalDate startDate, LocalDate endDate)->BigDecimal`；`countByProjectId(Integer projectId)->long`；`countByMetricName(Integer projectId)->Map<String, Long>`；`getLatestMetric(Integer projectId, String metricName)->PmsProjectMetrics`；`compareMetrics(Integer projectId, String metricName, LocalDate startDate1, LocalDate endDate1, LocalDate startDate2, LocalDate endDate2)->BigDecimal[]`

#### `service/pms/impl/PmsProjectTaskServiceImpl.java`（18 个 public 方法）
`listTasks(Integer projectId, Integer assigneeId, String status, String priority, Pageable pageable)->Page<PmsProjectTask>`；`getById(Integer id)->PmsProjectTask`；`create(ProjectTaskRequest request)->PmsProjectTask`；`update(Integer id, ProjectTaskRequest request)->PmsProjectTask`；`delete(Integer id)->void`；`batchDelete(List<Integer> ids)->void`；`updateStatus(Integer id, String status)->void`；`completeTask(Integer id)->void`；`assignTask(Integer id, Integer assigneeId)->void`；`updatePriority(Integer id, String priority)->void`；`countByProjectAndStatus(Integer projectId, String status)->long`；`countByStatus(Integer projectId)->Map<String, Long>`；`countByPriority(Integer projectId)->Map<String, Long>`；`listPendingTasks(Integer assigneeId)->List<PmsProjectTask>`；`listOverdueTasks(Integer projectId)->List<PmsProjectTask>`；`listDueTodayTasks(Integer assigneeId)->List<PmsProjectTask>`；`getTaskOverview(Integer projectId)->ProjectTaskDTO`；`calculateCompletionRate(Integer projectId)->Double`

#### `service/pms/impl/PmsQualityControlServiceImpl.java`（20 个 public 方法）
`listReviews(Integer merchantId, Integer serviceId, Integer rating, LocalDate startDate, LocalDate endDate, org.springframework.data.domain.Pageable pageable)->com.baomidou.mybatisplus.extension.plugins.pagination.Page<PmsServiceReview>`；`getById(Integer id)->PmsServiceReview`；`create(PmsServiceReview review)->PmsServiceReview`；`update(Integer id, PmsServiceReview review)->PmsServiceReview`；`delete(Integer id)->void`；`batchDelete(List<Integer> ids)->void`；`reply(Integer id, String reply, Integer replierId)->void`；`like(Integer id)->void`；`countByMerchantId(Integer merchantId, LocalDate startDate, LocalDate endDate)->long`；`countByRating(Integer merchantId, LocalDate startDate, LocalDate endDate)->Map<Integer, Long>`；`calculateAverageRating(Integer merchantId, LocalDate startDate, LocalDate endDate)->Double`；`calculatePositiveRate(Integer merchantId, LocalDate startDate, LocalDate endDate)->Double`；`getSatisfactionAnalysis(Integer merchantId, LocalDate startDate, LocalDate endDate)->SatisfactionAnalysisDTO`；`getRatingTrend(Integer merchantId, LocalDate startDate, LocalDate endDate)->Map<LocalDate, Double>`；`getTagDistribution(Integer merchantId, LocalDate startDate, LocalDate endDate)->Map<String, Long>`；`countByServiceId(Integer serviceId, LocalDate startDate, LocalDate endDate)->long`；`calculateServiceAverageRating(Integer serviceId, LocalDate startDate, LocalDate endDate)->Double`；`listNegativeReviews(Integer merchantId, LocalDate startDate, LocalDate endDate, int limit)->List<PmsServiceReview>`；`listPositiveReviews(Integer merchantId, LocalDate startDate, LocalDate endDate, int limit)->List<PmsServiceReview>`；`calculateReplyRate(Integer merchantId, LocalDate startDate, LocalDate endDate)->Double`

#### `service/pms/impl/PmsResourceScheduleServiceImpl.java`（13 个 public 方法）
`listSchedules(Integer merchantId, String resourceType, Integer resourceId, LocalDate startDate, LocalDate endDate, String status, Pageable pageable)->Page<PmsResourceSchedule>`；`getById(Integer id)->PmsResourceSchedule`；`create(PmsResourceSchedule schedule)->PmsResourceSchedule`；`batchCreate(List<PmsResourceSchedule> schedules)->void`；`updateStatus(Integer id, String status)->void`；`bookResource(Integer id)->boolean`；`cancelBooking(Integer id)->boolean`；`isResourceAvailable(Integer merchantId, String resourceType, Integer resourceId, LocalDate date, LocalTime startTime, LocalTime endTime)->boolean`；`listAvailableResources(Integer merchantId, String resourceType, LocalDate date, LocalTime startTime, LocalTime endTime)->List<Integer>`；`getScheduleCalendar(Integer merchantId, String resourceType, Integer resourceId, int year, int month)->Map<LocalDate, List<ResourceScheduleDTO>>`；`getResourceUtilization(Integer merchantId, String resourceType, LocalDate startDate, LocalDate endDate)->Double`；`delete(Integer id)->void`；`batchDelete(List<Integer> ids)->void`

#### `service/pms/impl/PmsServiceAuditServiceImpl.java`（6 个 public 方法）
`listAuditRecords(Integer merchantId, String status, String auditType, Pageable pageable)->Page<PmsServiceAudit>`；`getById(Integer id)->PmsServiceAudit`；`create(ServiceAuditRequest request, Integer merchantId)->PmsServiceAudit`；`audit(Integer id, String status, String reason, Integer auditorId)->void`；`countPendingAudits(Integer merchantId)->long`；`batchAudit(List<Integer> ids, String status, String reason, Integer auditorId)->void`

#### `service/pms/impl/PmsServiceCategoryServiceImpl.java`（10 个 public 方法）
`listCategories(Integer parentId, Integer status, String keyword, Pageable pageable)->Page<PmsServiceCategory>`；`getTreeStructure(Integer parentId)->List<PmsServiceCategory>`；`getById(Integer id)->PmsServiceCategory`；`create(ServiceCategoryRequest request)->PmsServiceCategory`；`update(Integer id, ServiceCategoryRequest request)->PmsServiceCategory`；`delete(Integer id)->void`；`batchDelete(List<Integer> ids)->void`；`updateStatus(Integer id, Integer status)->void`；`updateSort(Integer id, Integer sort)->void`；`listEnabledCategories()->List<PmsServiceCategory>`

#### `service/pms/impl/PmsServiceExceptionServiceImpl.java`（8 个 public 方法）
`report(ServiceExceptionRequest request, Integer reporterId, Integer merchantId)->PmsServiceException`；`getById(Integer id, Integer merchantId)->PmsServiceException`；`list(Integer merchantId, String exceptionType, String severityLevel, String status, Pageable pageable)->Page<PmsServiceException>`；`listByRecordId(Integer recordId, Integer merchantId)->List<PmsServiceException>`；`handle(Integer id, ServiceExceptionHandleRequest request, Integer merchantId)->PmsServiceException`；`delete(Integer id, Integer merchantId)->void`；`autoDetectExceptions(Integer recordId, Integer merchantId)->void`；`getHighPriorityExceptions(Integer merchantId)->List<PmsServiceException>`

#### `service/pms/impl/PmsServiceFeedbackServiceImpl.java`（7 个 public 方法）
`create(Integer recordId, ServiceFeedbackRequest request, Integer merchantId, Integer userId)->PmsServiceFeedback`；`getById(Integer id, Integer merchantId)->PmsServiceFeedback`；`list(Integer merchantId, String feedbackType, String responseStatus, Pageable pageable)->Page<PmsServiceFeedback>`；`listByRecordId(Integer recordId, Integer merchantId)->List<PmsServiceFeedback>`；`respond(Integer id, String responseContent, Integer responderId, Integer merchantId)->PmsServiceFeedback`；`delete(Integer id, Integer merchantId)->void`；`detectAutoFeedback(String content, Integer merchantId)->void`

#### `service/pms/impl/PmsServiceImprovementServiceImpl.java`（7 个 public 方法）
`create(ServiceImprovementRequest request, Integer merchantId)->PmsServiceImprovement`；`update(Integer id, ServiceImprovementUpdateRequest request, Integer merchantId)->PmsServiceImprovement`；`getById(Integer id, Integer merchantId)->PmsServiceImprovement`；`list(Integer merchantId, String sourceType, String implementationStatus, Pageable pageable)->Page<PmsServiceImprovement>`；`listBySource(String sourceType, Integer sourceId, Integer merchantId)->List<PmsServiceImprovement>`；`delete(Integer id, Integer merchantId)->void`；`verifyEffect(Integer id, String effectEvaluation, Integer merchantId)->PmsServiceImprovement`

#### `service/pms/impl/PmsServiceItemServiceImpl.java`（11 个 public 方法）
`findByMerchantId(Integer merchantId)->List<PmsServiceItem>`；`findByMerchantIdAndStatus(Integer merchantId, Integer status)->List<PmsServiceItem>`；`findById(Integer id)->PmsServiceItem`；`findByIdWithMerchant(Integer id)->PmsServiceItem`；`create(ServiceItemCreateRequest request, Integer merchantId)->PmsServiceItem`；`update(Integer id, ServiceItemUpdateRequest request, Integer merchantId)->PmsServiceItem`；`delete(Integer id, Integer merchantId)->void`；`batchDelete(List<Integer> ids, Integer merchantId)->void`；`batchUpdateStatus(List<Integer> ids, Integer status, Integer merchantId)->int`；`enableServiceItem(Integer id, Integer merchantId)->PmsServiceItem`；`disableServiceItem(Integer id, Integer merchantId)->PmsServiceItem`

#### `service/pms/impl/PmsServicePackageServiceImpl.java`（9 个 public 方法）
`findByMerchantId(Integer merchantId)->List<PmsServicePackage>`；`findById(Integer id)->PmsServicePackage`；`findByIdWithMerchant(Integer id)->PmsServicePackage`；`create(ServicePackageCreateRequest request, Integer merchantId)->PmsServicePackage`；`update(Integer id, ServicePackageUpdateRequest request, Integer merchantId)->PmsServicePackage`；`delete(Integer id, Integer merchantId)->void`；`batchUpdateStatus(List<Integer> ids, Integer status, Integer merchantId)->int`；`enableServicePackage(Integer id, Integer merchantId)->PmsServicePackage`；`disableServicePackage(Integer id, Integer merchantId)->PmsServicePackage`

#### `service/pms/impl/PmsServiceProcessServiceImpl.java`（12 个 public 方法）
`startService(Integer appointmentId, Integer technicianId, Integer merchantId)->ServiceRecordDTO`；`completeService(Integer recordId, Integer merchantId)->ServiceRecordDTO`；`addFeedback(Integer recordId, String feedbackType, String content, Integer userId, Integer merchantId)->PmsServiceFeedback`；`performQualityCheck(Integer recordId, Integer inspectorId, Integer merchantId)->PmsServiceQualityCheck`；`reportException(Integer recordId, String exceptionType, String description, Integer reporterId, Integer merchantId)->PmsServiceException`；`createImprovement(String sourceType, Integer sourceId, String problemDescription, String improvementPlan, Integer merchantId)->PmsServiceImprovement`；`getServiceProcessStats(Integer merchantId, Integer recordId)->Map<String, Object>`；`listServiceRecords(Integer merchantId, String status, Pageable pageable)->Page<ServiceRecordDTO>`；`getActiveExceptions(Integer merchantId)->List<PmsServiceException>`；`getPendingImprovements(Integer merchantId)->List<PmsServiceImprovement>`；`listByServiceItemId(Integer serviceItemId)->List<PmsServiceProcess>`；`listByMerchantId(Integer merchantId)->List<PmsServiceProcess>`

#### `service/pms/impl/PmsServiceQualityMonitorServiceImpl.java`（11 个 public 方法）
`listMonitors(Integer merchantId, Integer serviceId, LocalDate startDate, LocalDate endDate, Pageable pageable)->Page<PmsServiceQualityMonitor>`；`getById(Integer id)->PmsServiceQualityMonitor`；`createOrUpdate(Integer merchantId, Integer serviceId, LocalDate monitorDate)->PmsServiceQualityMonitor`；`batchCreate(List<PmsServiceQualityMonitor> monitors)->void`；`getQualityOverview(Integer merchantId, LocalDate startDate, LocalDate endDate)->QualityMonitorDTO`；`getQualityTrend(Integer merchantId, LocalDate startDate, LocalDate endDate)->Map<LocalDate, Double>`；`getMerchantRanking(LocalDate startDate, LocalDate endDate, int limit)->Map<Integer, Double>`；`calculateAverageRating(Integer merchantId, LocalDate startDate, LocalDate endDate)->Double`；`calculateCompletionRate(Integer merchantId, LocalDate startDate, LocalDate endDate)->Double`；`countComplaints(Integer merchantId, LocalDate startDate, LocalDate endDate)->Integer`；`generateDailyMonitor(Integer merchantId, LocalDate date)->void`

#### `service/pms/impl/PmsServiceQualityServiceImpl.java`（7 个 public 方法）
`create(Integer recordId, QualityCheckRequest request, Integer inspectorId, Integer merchantId)->PmsServiceQualityCheck`；`getById(Integer id, Integer merchantId)->PmsServiceQualityCheck`；`list(Integer merchantId, String checkType, String status, Pageable pageable)->Page<PmsServiceQualityCheck>`；`listByRecordId(Integer recordId, Integer merchantId)->List<PmsServiceQualityCheck>`；`update(Integer id, QualityCheckRequest request, Integer merchantId)->PmsServiceQualityCheck`；`delete(Integer id, Integer merchantId)->void`；`calculateServiceQualityScore(Integer recordId)->java.math.BigDecimal`

#### `service/pms/impl/PmsServiceRecordServiceImpl.java`（8 个 public 方法）
`create(ServiceRecordCreateRequest request, Integer merchantId)->ServiceRecordDTO`；`update(Integer id, ServiceRecordUpdateRequest request, Integer merchantId)->ServiceRecordDTO`；`getById(Integer id, Integer merchantId)->ServiceRecordDTO`；`list(Integer merchantId, String status, String keyword, Pageable pageable)->Page<ServiceRecordDTO>`；`listByAppointmentId(Integer appointmentId, Integer merchantId)->List<ServiceRecordDTO>`；`delete(Integer id, Integer merchantId)->void`；`completeService(Integer id, Integer merchantId)->ServiceRecordDTO`；`calculateQualityScore(Integer id)->ServiceRecordDTO`

#### `service/pms/impl/PmsServiceStandardServiceImpl.java`（10 个 public 方法）
`listStandards(Integer merchantId, Integer serviceItemId, String standardType, Integer status, Pageable pageable)->Page<PmsServiceStandard>`；`getById(Integer id)->PmsServiceStandard`；`create(ServiceStandardRequest request, Integer merchantId)->PmsServiceStandard`；`update(Integer id, ServiceStandardRequest request)->PmsServiceStandard`；`delete(Integer id)->void`；`batchDelete(List<Integer> ids)->void`；`updateStatus(Integer id, Integer status)->void`；`listByServiceItemId(Integer serviceItemId)->List<PmsServiceStandard>`；`listByMerchantId(Integer merchantId)->List<PmsServiceStandard>`；`listMandatoryStandards(Integer merchantId)->List<PmsServiceStandard>`

#### `service/pms/impl/PmsServiceTrainingServiceImpl.java`（17 个 public 方法）
`listTrainings(String trainingType, String status, String keyword, LocalDateTime startDate, LocalDateTime endDate, Pageable pageable)->Page<PmsServiceTraining>`；`getById(Integer id)->PmsServiceTraining`；`create(PmsServiceTraining training)->PmsServiceTraining`；`update(Integer id, PmsServiceTraining training)->PmsServiceTraining`；`delete(Integer id)->void`；`batchDelete(List<Integer> ids)->void`；`updateStatus(Integer id, String status)->void`；`startTraining(Integer id)->void`；`completeTraining(Integer id)->void`；`cancelTraining(Integer id, String reason)->void`；`countByStatus(String status)->long`；`countByTrainingType()->Map<String, Long>`；`listUpcomingTrainings(int days)->List<PmsServiceTraining>`；`listOngoingTrainings()->List<PmsServiceTraining>`；`getTrainingOverview()->ServiceTrainingDTO`；`countParticipants(Integer trainingId)->Integer`；`calculateAverageScore(Integer trainingId)->Double`

#### `service/pms/impl/PmsTechnicianAssessmentServiceImpl.java`（4 个 public 方法）
`findByMerchantId(Integer merchantId)->List<TechnicianAssessmentDTO>`；`findByTechnicianId(Integer technicianId, Integer merchantId)->List<TechnicianAssessmentDTO>`；`create(Integer merchantId, TechnicianAssessmentCreateRequest request)->TechnicianAssessmentDTO`；`delete(Integer id, Integer merchantId)->void`

#### `service/pms/impl/PmsTechnicianCommissionServiceImpl.java`（5 个 public 方法）
`findByMerchantId(Integer merchantId)->List<TechnicianCommissionDTO>`；`findByTechnicianId(Integer technicianId, Integer merchantId)->List<TechnicianCommissionDTO>`；`create(Integer merchantId, TechnicianCommissionCreateRequest request)->TechnicianCommissionDTO`；`calculateCommission(Integer technicianId, Integer merchantId, String settlementPeriod)->TechnicianCommissionDTO`；`delete(Integer id, Integer merchantId)->void`

#### `service/pms/impl/PmsTechnicianLeaveServiceImpl.java`（5 个 public 方法）
`findByMerchantId(Integer merchantId)->List<TechnicianLeaveDTO>`；`findByTechnicianId(Integer technicianId, Integer merchantId)->List<TechnicianLeaveDTO>`；`create(Integer merchantId, TechnicianLeaveCreateRequest request)->TechnicianLeaveDTO`；`approve(Integer id, Integer merchantId, TechnicianLeaveApproveRequest request)->TechnicianLeaveDTO`；`delete(Integer id, Integer merchantId)->void`

#### `service/pms/impl/PmsTechnicianScheduleServiceImpl.java`（6 个 public 方法）
`findByMerchantId(Integer merchantId)->List<TechnicianScheduleDTO>`；`findByTechnicianId(Integer technicianId, Integer merchantId)->List<TechnicianScheduleDTO>`；`findByDateRange(Integer merchantId, LocalDate startDate, LocalDate endDate)->List<TechnicianScheduleDTO>`；`create(Integer merchantId, TechnicianScheduleCreateRequest request)->TechnicianScheduleDTO`；`delete(Integer id, Integer merchantId)->void`；`hasScheduleConflict(Integer technicianId, LocalDate workDate, LocalTime startTime, LocalTime endTime, Integer excludeId)->boolean`

#### `service/pms/impl/PmsTechnicianServiceImpl.java`（9 个 public 方法）
`findByMerchantId(Integer merchantId)->List<TechnicianDTO>`；`findById(Integer id)->TechnicianDTO`；`create(Integer merchantId, TechnicianCreateRequest request)->TechnicianDTO`；`update(Integer id, Integer merchantId, TechnicianUpdateRequest request)->TechnicianDTO`；`delete(Integer id, Integer merchantId)->void`；`getTechnicianSkills(Integer technicianId, Integer merchantId)->List<TechnicianSkillDTO>`；`updateTechnicianSkills(Integer technicianId, Integer merchantId, List<TechnicianSkillUpdateRequest> skills)->List<TechnicianSkillDTO>`；`getTechnicianStats(Integer technicianId, Integer merchantId)->TechnicianStatsDTO`；`getAllTechniciansStats(Integer merchantId)->List<TechnicianStatsDTO>`

#### `service/pms/impl/PmsTechnicianSkillServiceImpl.java`（4 个 public 方法）
`findByTechnicianId(Integer technicianId, Integer merchantId)->List<TechnicianSkillDTO>`；`create(Integer merchantId, Integer technicianId, TechnicianSkillUpdateRequest request)->TechnicianSkillDTO`；`update(Integer id, Integer merchantId, TechnicianSkillUpdateRequest request)->TechnicianSkillDTO`；`delete(Integer id, Integer merchantId)->void`

#### `service/pms/impl/PmsTechnicianTrainingServiceImpl.java`（4 个 public 方法）
`findByMerchantId(Integer merchantId)->List<TechnicianTrainingDTO>`；`findByTechnicianId(Integer technicianId, Integer merchantId)->List<TechnicianTrainingDTO>`；`create(Integer merchantId, TechnicianTrainingCreateRequest request)->TechnicianTrainingDTO`；`delete(Integer id, Integer merchantId)->void`

#### `service/pms/impl/PmsTrainingRecordServiceImpl.java`（19 个 public 方法）
`listRecords(Integer trainingId, Integer merchantId, String attendance, LocalDateTime startDate, LocalDateTime endDate, Pageable pageable)->Page<PmsTrainingRecord>`；`getById(Integer id)->PmsTrainingRecord`；`create(PmsTrainingRecord record)->PmsTrainingRecord`；`batchCreate(List<PmsTrainingRecord> records)->void`；`update(Integer id, PmsTrainingRecord record)->PmsTrainingRecord`；`updateAttendance(Integer id, String attendance)->void`；`updateScore(Integer id, BigDecimal score)->void`；`submitFeedback(Integer id, String feedback)->void`；`completeRecord(Integer id)->void`；`delete(Integer id)->void`；`batchDelete(List<Integer> ids)->void`；`countByTrainingId(Integer trainingId)->long`；`countByAttendance(Integer trainingId)->Map<String, Long>`；`calculateAverageScore(Integer trainingId)->BigDecimal`；`getHighestScore(Integer trainingId)->BigDecimal`；`getLowestScore(Integer trainingId)->BigDecimal`；`calculatePassRate(Integer trainingId)->Double`；`getMerchantRecords(Integer merchantId, int limit)->List<PmsTrainingRecord>`；`getRecordOverview(Integer trainingId)->TrainingRecordDTO`

#### `service/pms/impl/PmsViolationRecordServiceImpl.java`（12 个 public 方法）
`listViolations(Integer merchantId, Integer serviceId, String violationType, String status, Pageable pageable)->Page<PmsViolationRecord>`；`getById(Integer id)->PmsViolationRecord`；`create(ViolationRequest request)->PmsViolationRecord`；`handleViolation(Integer id, String penaltyType, BigDecimal penaltyAmount, Integer handlerId)->PmsViolationRecord`；`updateStatus(Integer id, String status)->void`；`closeViolation(Integer id, Integer handlerId)->void`；`batchHandle(List<Integer> ids, String penaltyType, BigDecimal penaltyAmount, Integer handlerId)->void`；`countByMerchantId(Integer merchantId, String status)->long`；`countByViolationType(Integer merchantId)->java.util.Map<String, Long>`；`listPendingViolations()->List<PmsViolationRecord>`；`getViolationHistory(Integer merchantId, int limit)->List<PmsViolationRecord>`；`hasSeriousViolation(Integer merchantId)->boolean`

#### Mapper 与 XML
- `mapper/pms/**`：16 个 Mapper 含 `@Select` 自定义 SQL，共 **116 条**注解 SQL（如 `PmsImprovementSuggestionMapper.java:23-117` 12 条、`PmsProjectTaskMapper.java` 10 条、`PmsServiceTrainingMapper.java` 10 条、`PmsTrainingRecordMapper.java` 10 条、`PmsOperationProjectMapper.java` 9 条、`PmsViolationRecordMapper.java` 9 条等）。
- `src/main/resources/mapper/pms/*.xml`：24 个 XML，仅包含 `<resultMap>` 与 `<sql id="Base_Column_List">`，**0 条 `<select>/<insert>/<update>/<delete>` 自定义语句**（已逐文件 grep 验证）。
- `entity/pms/**` + `dto/pms/**`：共 143 个 Java 文件（实体与 DTO/请求/VO，无业务方法）。
---

## 2. 对应 Go 实现

### 2.1 `internal/api/handler/pms_handler.go`（254 行）

- `type pmsSpec struct`（`:10-19`）：`status, code, success, message, hasMsg, dataType, emptyRaw, group`；`success` 字段在 `Handle` 中**从未被读取**（死字段）。
- `type PMSHandler struct{}`（`:21`）、`NewPMSHandler()`（`:23`）：**无 service/repository/db 注入**，零依赖纯响应发生器。
- `var pmsSpecs = map[string]pmsSpec{...}`（`:25-199`）：**173 条**路径→固定响应表，分三组：
  - `MERCHANT_ENDPOINTS` **29 条**（`:26-54`）：`analysis/*` 10 条、`appointments*` 13 条、`/api/services*` 6 条。其中 `POST /api/merchant/pms/analysis/export` 为 `status:500, emptyRaw:true`（`:33`）；`GET /api/services/by-category/:id` 为 `status:404, message:"分类不存在"`（`:53`）；其余 27 条 `status:200`。
  - `MERCHANT_PERMISSION_ENDPOINTS` **47 条**（`:55-101`）：全部 `status:403, code:403, message:"用户类型不正确", dataType:"null"`。
  - `ADMIN_ENDPOINTS` **97 条**（`:102-198`）：全部 `status:403, code:403, message:"权限不足，无法访问该资源", dataType:"null"`。
- `func (h *PMSHandler) Handle(c *gin.Context)`（`:201-254`）：
  1. `id, _ := middleware.GetIdentity(c)`（`:202`）；`key := c.Request.Method + " " + c.FullPath()`（`:203`）；查表（`:204`），未命中 404 `"不存在"`（`:205-208`）。
  2. `spec.emptyRaw` → `c.Status(spec.status)` **无响应体**（`:210-213`）。
  3. `MERCHANT_PERMISSION_ENDPOINTS` → 403 `"用户类型不正确"`（`:215-218`）；`ADMIN_ENDPOINTS` → 403 `"权限不足，无法访问该资源"`（`:219-222`）；**不检查任何权限明细或角色**。
  4. `MERCHANT_ENDPOINTS` → 仅检查 `id == nil || id.UserType != "merchant"` 返回 403 `"用户类型不正确"`（`:224-229`）；**不检查 `MerchantID` 归属**。
  5. `spec.status >= 400` → `response.Error(c, spec.status, spec.code, msg)`（`:231-238`）。
  6. 成功分支按 `dataType` 生成 `nil` / `[]any{}` / `map[string]any{}`（`:240-248`），`response.Success(c, spec.message或"success", data)`（`:249-253`）。

### 2.2 `internal/api/router.go` PMS 段（`:969-1148`）

- `pms := router.Group("/api")`，挂 `middleware.JWTAuth(jwtManager, repo)` + `middleware.RoleByPath()`（`:970-971`）。
- **173 条路由全部指向 `pmsHandler.Handle`**（`:974-1147`），与 `pmsSpecs` 173 键一一对应；无独立 service/repository/model 文件，全项目 `grep` 未见 `pms_service.go`、`pms_repository.go` 或 `model.Pms*`。

---

## 3. 逐方法对照输入、输出、执行逻辑和副作用

### 3.1 商家端 PMS（29 条 `MERCHANT_ENDPOINTS`）

| Java 类.方法（端点） | Java 输入/输出/逻辑/副作用 | Go 对应（`pms_handler.go` 行号 / 返回） | 判定 |
|---|---|---|---|
| `PmsAnalysisController.getOverview/getServiceVolumeStats/getRevenueAnalysis/getSatisfactionAnalysis/getTechnicianPerformance/getPopularityAnalysis/getTrendAnalysis/getSuggestions/getComprehensiveAnalysis`（`controller/api/PmsAnalysisController.java`，9 个 GET） | 入参含 `merchantId`（由 `getCurrentMerchant()` 从 JWT 解析，`PmsAppointmentController.java:44-59`）、`startDate/endDate`、`period=day/week/month`、`dimension=day`、`groupBy=service/technician`；底层 `PmsAnalysisService.java:42-474` **真实业务计算**：按 `appointment`/`product` 表聚合、BigDecimal 金额保留 2 位 `HALF_UP`、技师佣金 `revenue*0.1`（`:245`）、环比增长率、建议阈值 `completionRate<80`/`averageRating<4.0`/`totalRevenue<10000`（`:483-503`）、`getSuggestions` 用 `CompletableFuture` 异步；`exportAnalysis` 生成 CSV/Excel `byte[]`（`:427-474`） | `pms_handler.go:26-32,34-35` → `Handle` 校验 `UserType=="merchant"` 后返回 200 `data={}`（`map[string]any{}`）；`POST /api/merchant/pms/analysis/export`（`:33`）→ `c.Status(500)` **空响应体**（`:210-213`） | **偏差（无真实业务逻辑；导出为 500 空体）** |
| `PmsAppointmentController.getAppointmentList/getAppointmentDetail/createAppointment/updateAppointment/cancelAppointment/confirmAppointment/allocateTechnician/getCalendarData/getAppointmentStats`（13 条） | 入参 `status/source/technicianId/serviceItemId/userId/keyword/startDate/endDate/page=1/pageSize=10`（`PmsAppointmentController.java:68-82`），`getCurrentMerchant()` 归属过滤；底层 `PmsAppointmentServiceImpl.java:19-31` **全空壳**（`emptyList()`/`null`/`空方法`/`checkConflict` 恒 `false`）；`getAppointmentQueue` 走 `PmsAppointmentQueueServiceImpl.java:11-39` 全空壳/TODO | `pms_handler.go:36-48` → 200 `data=[]`（list：appointments/queue/exceptions/calendar）、`data={}`（stats）、`data=null`（单条详情、创建/更新/取消/确认/分配/提醒/异常上报），成功文案如 `"预约创建成功"`、`"技师分配成功"`、`"提醒发送成功"`、`"异常上报成功"`；**全部无 DB 读写** | **偏差（固定空列表/null/文案；Java 底层亦空壳）** |
| `ServiceController.getServices/getServiceById/searchServices/getRecommendedServices/getServicesByCategory/getServiceTypes`（6 条，`/api/services`） | `controller/api/ServiceController.java` 真实查询 `PetService` 表；`GET /api/services/by-category/{categoryId}` 分类不存在返回 404 | `pms_handler.go:49-54` → 200 `data={}`（前 4 条）或 `[]`（search/recommended/types）；`by-category/:id` → 404 `{"code":404,"message":"分类不存在","data":null,"success":false}`（`:53,231-237`） | **偏差（无真实业务逻辑；404 为硬编码）** |

### 3.2 商家端受权限限制的 PMS（47 条 `MERCHANT_PERMISSION_ENDPOINTS`）

| Java 类.方法组 | Java 输入/输出/逻辑/副作用 | Go 对应 | 判定 |
|---|---|---|---|
| `PmsServiceItemController`（14 条：服务项目/流程/标准/套餐 CRUD、`processes`、`standards`、`batch/status`、`batch`）、`PmsServiceProcessController`（12 条：服务记录/反馈/质检/异常/改进）、`PmsTechnicianController`（21 条：技师/技能/排班/请假/培训/考核/佣金） | 均带 `@RequirePermission(value={"pms:service-item:..."}, roles={"owner","manager"})`（如 `PmsServiceItemController.java:159-161,299-301`），经 `getCurrentMerchant()` 按 `merchant.id` 归属，调用 `PmsServiceItemServiceImpl.java:12-65`、`PmsTechnicianServiceImpl.java:12-54` 等 → **Java 底层同样全空壳**（`List.of()`/`null`/`0`/`// TODO`） | `pms_handler.go:55-101` 全部条目 → `Handle:215-218` 恒 HTTP 403 `{"code":403,"message":"用户类型不正确","data":null,"success":false}`，**即使持有合法 merchant 身份也 403** | **偏差（固定 403；与 Java 权限模型完全不对应）** |

### 3.3 平台管理端 PMS（22 个 `controller/api/pms/**` 控制器，97 条 `ADMIN_ENDPOINTS`）

| Java 类（端点数） | Java 输入/输出/逻辑/副作用 | Go 对应 | 判定 |
|---|---|---|---|
| `PmsAppointmentExceptionController`(3)、`PmsAppointmentMonitorController`(3)、`PmsAppointmentOverviewController`(3)、`PmsDashboardController`(7)、`PmsImprovementSuggestionController`(4)、`PmsOperationProjectController`(5)、`PmsPriceGuideController`(5)、`PmsProjectStatisticsController`(3)、`PmsProjectTaskController`(4)、`PmsQualityControlController`(9)、`PmsQualityExceptionController`(2)、`PmsQualityScoreController`(3)、`PmsResourceScheduleController`(4)、`PmsReviewSummaryController`(3)、`PmsServiceAuditController`(4)、`PmsServiceCategoryController`(5)、`PmsServiceQualityMonitorController`(3)、`PmsServiceStandardController`(6)、`PmsServiceTrainingController`(8)、`PmsStandardOptimizeController`(2)、`PmsTrainingRecordController`(7)、`PmsViolationRecordController`(4) | 每条带 `@PreAuthorize("hasAuthority('admin:pms:...')")`（如 `PmsDashboardController.java:24,77`）；`PmsDashboardController.getDashboardStats`（`:24-72`）返回全零 `PmsDashboardStatsDTO`（6 组统计，每组 4-6 个 0/0.0/BigDecimal.ZERO），趋势接口返回 `List.of()`（`:87`）；其余 Controller 委托 `service/pms/impl/*`，33 个 impl 共 349 个方法中**除 `PmsAnalysisService` 9 个方法外全部为空壳**（`return null`/`List.of()`/`Map.of()`/`0`/`false`/`// TODO`）；`mapper/pms/*.java` 116 条 `@Select` 注解 SQL 与 24 个 XML 的 `resultMap` 定义了表结构但几乎无人调用 | `pms_handler.go:102-198` 全部 97 条 → `Handle:219-222` 恒 HTTP 403 `{"code":403,"message":"权限不足，无法访问该资源","data":null,"success":false}`，**无视 `@PreAuthorize` 权限粒度与 admin 身份** | **偏差（固定 403，无真实业务逻辑；Java 业务层亦大面积空壳）** |

### 3.4 `PmsAnalysisService` 9 个真实计算方法对照

| Java 方法（`service/pms/PmsAnalysisService.java`） | Java 真实逻辑 | Go 现状 | 判定 |
|---|---|---|---|
| `getOverview` (`:42-100`) | 查 `appointmentRepository`/`orderRepository`，`totalRevenue` 用 `BigDecimal` 累加 `totalPrice`（null→ZERO），`todayRevenue`、`completionRate`、`averageRating` | `pms_handler.go:26` → `data={}` | **缺失** |
| `getServiceVolumeStats` (`:102-135`) | 按 `groupBy="service"`/`"technician"` 分组计数（null 时同时按两者） | `:27` → `data={}` | **缺失** |
| `getRevenueAnalysis` (`:136-167`) | `serviceRevenue` 累加、`productRevenue=ZERO`、客单价 `divide(...,2,HALF_UP)` 或 ZERO | `:28` → `data={}` | **缺失** |
| `getSatisfactionAnalysis` (`:168-197`) | 评分分布与均分计算 | `:29` → `data={}` | **缺失** |
| `getTechnicianPerformance` (`:198-262`) | 按技师分组，`commissionAmount = revenue * 0.1`（`:245`） | `:30` → `data={}` | **缺失** |
| `getPopularityAnalysis` (`:263-318`) | 按服务项目统计次数与营收占比 | `:31` → `data={}` | **缺失** |
| `getTrendAnalysis` (`:319-426`) | `period="month"`/`"week"` 趋势、与前一期环比、增长率 >10 或 <-10 生成建议 | `:32` → `data={}` | **缺失** |
| `exportAnalysisReport` (`:427-474`) | 按 `AnalysisExportDTO` 三个开关拼装导出报告 `byte[]` | `:33` → 500 空响应体 | **缺失** |
| `generateSuggestions` (`:475-...`) | `CompletableFuture` 异步，阈值 `<80`/`<4.0`/`<10000` | `:34` → `data={}` | **缺失** |

---

## 4. Java 有、Go 无的功能

1. **全部 PMS 数据模型与持久化**：`entity/pms/**`（预约、服务项目/流程/标准/套餐、服务记录/质检/反馈/异常/改进、技师/技能/排班/请假/培训/考核/佣金、运营项目/任务/指标、定价指南、质量检查/评分/违规/审查、资源排班、培训记录等）与 `dto/pms/**` 共 143 个文件，Go 无任何对应 model/repository/service。
2. **116 条 Mapper `@Select` 自定义 SQL**（`mapper/pms/*.java`）与 24 个 XML `resultMap` 的表映射，Go 无 SQL 映射。
3. **`PmsAnalysisService` 9 个真实分析/导出/建议算法**（含 BigDecimal 精度、0.1 佣金、环比、异步建议）。
4. **商家端身份解析与归属隔离**：`getCurrentMerchant()`（`PmsAppointmentController.java:44-59`）按 JWT 用户名查 `merchant` 并逐操作传 `merchant.getId()`；Go 只判 `UserType=="merchant"`，不校验 `MerchantID` 归属。
5. **商家端 47 条细粒度 `@RequirePermission` 权限**：`pms:service-item:edit`、`pms:service-process:create`、`pms:service-standard:edit`、`pms:service-package:edit` + `roles={"owner","manager"}`，Go 全部恒 403。
6. **管理端 97 条 `@PreAuthorize("hasAuthority('admin:pms:...')")` 权限**：Go 全部恒 403 且文案相同，不区分权限点。
7. **全部预约/技师/服务项目/服务记录/质控/项目/培训/违规/定价/统计的业务操作与副作用**：Go 无插入/更新/删除/查询任何一张 PMS 表。
8. **分页/筛选/排序/默认值**：`page=1,pageSize=10`、`days=7`、`limit=10`、`limit=5`、`dateRange="30d"`、`dimension="day"` 等（在 `PmsAppointmentController.java:74-75`、`PmsDashboardController.java:80,90,100,110,120,130` 等）。

---

## 5. 只实现接口/路由但没有真实业务逻辑的情况

| Go 路由范围 | 文件:行号 | 返回内容 | 判定 |
|---|---|---|---|
| 29 条 `MERCHANT_ENDPOINTS`（27 条 200 + 1 条 404 + 1 条 500） | `pms_handler.go:26-54,201-253` | 200 `{"code":200,"message":"success"/"预约创建成功"等,"data":{}/[]/null,"success":true}`；`GET /api/services/by-category/:id` 404 `"分类不存在"`；`POST /api/merchant/pms/analysis/export` HTTP 500 **空响应体** | **无真实业务逻辑** |
| 47 条 `MERCHANT_PERMISSION_ENDPOINTS` | `pms_handler.go:55-101,215-218` | 恒 HTTP 403 `{"code":403,"message":"用户类型不正确","data":null,"success":false}` | **无真实业务逻辑（固定拒绝）** |
| 97 条 `ADMIN_ENDPOINTS` | `pms_handler.go:102-198,219-222` | 恒 HTTP 403 `{"code":403,"message":"权限不足，无法访问该资源","data":null,"success":false}` | **无真实业务逻辑（固定拒绝）** |
| 未命中 `pmsSpecs` 的任意路径 | `pms_handler.go:204-208` | HTTP 404 `"不存在"` | 路径表兜底 |

**汇总：173/173 条 PMS 路由全部为路径查表返回固定 `{}`/`[]`/`null`/403/404/500，真实实现方法数 = 0。**

---

## 6. 空函数、TODO、默认返回、硬编码、模拟数据和未完成分支

### 6.1 Go 侧

- `pms_handler.go:10-19` `pmsSpec.success bool` 字段定义后从未读取。
- `pms_handler.go:21` `PMSHandler struct{}` 空结构体，零依赖；`:202` `middleware.GetIdentity(c)` 仅在 `MERCHANT_ENDPOINTS` 用于 `UserType` 比较，从不使用 `MerchantID`/`Role`/`Permissions`。
- `pms_handler.go:25-199` 173 条硬编码响应；144 条固定 403（48.6% 以上 403 文案 `"用户类型不正确"` 47 条、`"权限不足，无法访问该资源"` 97 条）。
- `pms_handler.go:33,210-213` `emptyRaw` 分支返回 HTTP 500 且**无响应体**（非 JSON），属于未完成分支。
- `pms_handler.go:53,231-237` `GET /api/services/by-category/:id` 硬编码 404 `"分类不存在"`，不检查分类是否存在。
- `pms_handler.go:240-248` 成功数据仅三种硬编码形状：`nil`、`[]any{}`、`map[string]any{}`。
- `pms_handler.go:205-208` 未命中路径表返回 404 `"不存在"`。
- `router.go:970-971` 全局组级 `JWTAuth`+`RoleByPath` 与 `pms_handler.go:224-229` 内身份重复校验，且 `RoleByPath` 对 `/api/admin` 已做过粗粒度 403，管理端 97 条永远先被中间件或 `Handle` 拦截。

### 6.2 Java 侧存量空壳/TODO（基线）

- `service/pms/impl/PmsAppointmentServiceImpl.java:19-31` 13 方法全空壳（`emptyList()`/`null`/空方法/`checkConflict` 恒 `false`）。
- `service/pms/impl/PmsAppointmentQueueServiceImpl.java:11-39` 6 方法中 4 个 `// TODO`、其余 `List.of()`/`null`。
- `service/pms/impl/PmsServiceItemServiceImpl.java:12-65` 11 方法全空壳，2 处 `// TODO`；`PmsTechnicianServiceImpl.java:12-54` 9 方法全空壳。
- 33 个 `service/pms/impl/*.java` 共 349 个方法几乎全部为 `return null`/`List.of()`/`Map.of()`/`0`/`false`/空方法/`// TODO`（如 `PmsTrainingRecordServiceImpl.java` 19 方法 17 处空返回、`PmsProjectTaskServiceImpl.java` 18 方法 16 处、`PmsQualityControlServiceImpl.java` 20 方法 7 处）。
- `controller/api/pms/PmsDashboardController.java:32-72` 返回 6 组全零统计 DTO；`:87` 趋势返回 `List.of()`。
- `src/main/resources/mapper/pms/*.xml` 24 个 XML 全部仅含 `resultMap`/`Base_Column_List`，无自定义 SQL 语句。

---

## 7. Java 特殊业务判断、默认值、边界条件是否完整迁移（逐条）

| Java 条件/默认值/边界（源码位置） | Go 现状 | 迁移判定 |
|---|---|---|
| `getCurrentMerchant()` 按 `SecurityContextHolder` 用户名查 `merchant` 并按 `merchant.getId()` 归属过滤（`PmsAppointmentController.java:44-59`，`PmsServiceItemController.java:159-166` 等） | `pms_handler.go:202,224-229` 仅检查 `id.UserType=="merchant"`，**完全不读 `id.MerchantID`**，任意商家可访问相同路径 | **未迁移 + 越权风险** |
| `@RequirePermission(value={"pms:service-item:edit"}, roles={"owner","manager"})` 等 47 条商家权限（`PmsServiceItemController.java:160,300,338,431` 等） | `pms_handler.go:55-101,215-218` 无条件 403 `"用户类型不正确"` | **未迁移（且行为反转：合法用户亦被拒）** |
| `@PreAuthorize("hasAuthority('admin:pms:...')")` 97 条管理端权限（`controller/api/pms/PmsDashboardController.java:24,77` 等） | `pms_handler.go:219-222` 无条件 403 `"权限不足，无法访问该资源"`，不区分 authority | **未迁移（合法管理员亦被拒）** |
| 分页默认 `page=1,pageSize=10`（`PmsAppointmentController.java:74-75`）；`days=7`、`limit=10`、`limit=5`、`dateRange="30d"`、`dimension="day"`（`PmsDashboardController.java:80,90,100,110,120,130`；`PmsAnalysisController.java`） | `pms_handler.go` 不解析 query，返回固定空 dict/list | **未迁移** |
| `PmsAnalysisService` BigDecimal 计算：`null price→ZERO`、`divide(...,2,HALF_UP)`、佣金 `revenue*0.1`（`:62-65,145-156,221-245`）、环比阈值 ±10（`:416-419`）、建议阈值 `<80`/`<4.0`/`<10000`（`:483-503`） | 无 | **未迁移** |
| `PmsAppointmentServiceImpl.checkConflict` 冲突检测（`:26` 恒 false）、`PmsAnalysisService.getTrendAnalysis` `period="month"/"week"` 分支（`:325-328,392-395`）、`getServiceVolumeStats` `groupBy` 分支（`:120-124`） | 无 | **未迁移（Java 侧亦空壳/部分实现）** |
| `PmsServiceItemController.java:159-161` `@Transactional(rollbackFor = Exception.class)` 与 `BadRequestException` 400 / `Exception` 500 错误契约 | Go 无事务、无 400/500 业务异常映射，仅固定 403/404/500 空体/200 空数据 | **未迁移** |
| `PmsDashboardController.getDashboardStats` 全零 DTO（`:32-72`） | Go `GET /api/admin/pms/dashboard/stats` 403 `"权限不足，无法访问该资源"`（`pms_handler.go:111`） | **偏差（Java 全零结构 Go 固定 403）** |
| `PmsAnalysisController.exportAnalysis` 生成下载文件 | Go `POST /api/merchant/pms/analysis/export` HTTP 500 空响应体（`pms_handler.go:33,210-213`） | **偏差（500 空体而非文件/错误 JSON）** |

---

## 8. 原有业务功能是否被合并、拆分或改变

1. **173 个不同端点被合并为单一 `PMSHandler.Handle` 路径查表**：29 个商家端点 + 47 个受权限商家端点 + 97 个管理端端点在 Go 中全部汇聚到 `pms_handler.go:201-254`，路径表是唯一「实现」。
2. **权限语义完全改变**：
   - Java 管理端 97 条为 `@PreAuthorize("hasAuthority('admin:pms:...')")` 细粒度授权 → Go 统一 403 `"权限不足，无法访问该资源"`（合法 admin 也被拒）。
   - Java 商家端 47 条为 `@RequirePermission(..., roles={"owner","manager"})` → Go 统一 403 `"用户类型不正确"`（文案仿佛鉴权失败，实为常量）。
   - Java 商家端 29 条有正常业务返回 → Go 仅额外检查 `UserType=="merchant"`，再返回空 dict/list/null。
3. **接口范围被扩展/合并**：Java `controller/api/pms/**` 仅 97 条管理端端点；Go `pmsSpecs` 把 `controller/api/Pms*Controller.java`（66 条）与 `controller/api/ServiceController.java`（6 条）合并进同一模块，共 173 条（与 Java 实际源码端点总数 173 一一对应，清单 JSON 漏抓 4 条）。
4. **导出功能被降级为异常**：`POST /api/merchant/pms/analysis/export` 在 Java 返回 `byte[]` 文件，Go 返回 **HTTP 500 且无响应体**。
5. **响应契约改变**：Java 200 + `ApiResponse{code,message,data}`（含复杂 DTO/分页结构）→ Go 仅 `{}`/`[]`/`null` 或 403/404/500 固定 JSON；`pkg/response/response.go:10-15` 多出 `success` 字段。

---

## 9. Go 中是否存在功能重复或调用链断裂

- **调用链在 handler 处完全断裂**：`router.go:970-971` 挂了 `JWTAuth`+`RoleByPath`，`pms_handler.go:202` 调用 `GetIdentity`，但**没有 service/repository/model 层**；`PMSHandler` 是空结构体（`:21`），173 条路由全链路止于 `pmsSpecs` 查表。
- **三重权限检查互相冲突且无实际授权**：`router.go:971 RoleByPath()`（对 `/api/admin` 判 `role=="admin"||UserType=="admin"`）→ `pms_handler.go:219-222` 对 `ADMIN_ENDPOINTS` 恒 403（即使 admin 也拒）→ `pms_handler.go:224-229` 对 `MERCHANT_ENDPOINTS` 再判一次 `UserType=="merchant"`。管理端 97 条在任何身份下都不可达。
- **路径表与路由表重复维护**：`router.go:974-1147` 173 条路由与 `pms_handler.go:25-199` 173 条 `pmsSpecs` 键必须逐字一致，任一改动即退化到 404 `"不存在"`（`:205-208`）；`pmsSpec.success` 字段重复定义却未使用。
- **Go 模块间重复**：`ServiceController` 6 条 `/api/services*` 被并入 PMS 路径表；而 `/api/merchant/services*` 属于 `MerchantApiController` 并落 `coreHandler.Handle` 501，同一「服务」领域在两个 handler 中各有一套空实现。
- **Java 侧自身调用链断裂**：`PmsAppointmentServiceImpl` 等 33 个 impl 全空壳，使 `PmsAnalysisService` 9 个真实分析方法依赖的 `appointmentRepository`/`orderRepository` 数据无写入方；`mapper/pms/*.java` 116 条 `@Select` SQL 与 24 个空 XML 未被 service 调用。

---

## 10. 待验证映射

| 项 | 标记 | 原因 |
|---|---|---|
| `entity/pms/**` 与 `dto/pms/**` 143 个文件的字段与数据库表 DDL 对应关系 | 待验证 | 已核对 24 个 XML 的 `resultMap` 与 `Base_Column_List`；未逐表比对 Flyway 迁移脚本 |
| `mapper/pms/*.java` 116 条 `@Select` 注解 SQL 的语法/命名空间与运行期可用性 | 待验证 | 已统计数量并抽查 `PmsImprovementSuggestionMapper`/`PmsAppointmentReminderMapper` 等；未逐条解析全部 SQL |
| `PmsAnalysisService` 依赖的 `appointmentRepository`/`orderRepository` 实际注入类与查询来源 | 待验证 | 已读 `PmsAnalysisService.java:42-474` 的聚合逻辑；未打开其依赖字段的声明与具体实现确认表名 |
| 173 条 Go 路由在真实 HTTP 下的中间件拦截顺序与响应体（尤其 97 条 admin 403 是否先由 `RoleByPath` 拦截） | 待验证 | 静态已确认 `RoleByPath` 与 `Handle` 均返回 403，文案可能不同（`"Forbidden"` vs `"权限不足，无法访问该资源"`）；需启动服务实测 |
| `PmsDashboardController` 之外的 21 个管理端 Controller 的 `@PreAuthorize` 权限点总数与空壳方法数 | 待验证 | 已核对 `@PreAuthorize` 出现频次与 stub 密度；未逐条展开 97 个方法的返回体 |

---

## 模块结论

- **真实实现方法数 / Java 方法总数**：Java 本模块共 **173 个对外端点**（22 个 `controller/api/pms/*` 97 条 + 5 个 `controller/api/Pms*Controller` 66 条 + `ServiceController` 6 条 + 清单漏抓源码补正 4 条）+ `PmsAnalysisService` **9 个真实业务方法** + 33 个 `service/pms/impl` **349 个方法**（其中 **349/349 全为空壳**，`PmsAnalysisService` 是唯一有真实计算的服务类）+ `mapper/pms/*.java` **116 条 `@Select` SQL** = **647 项**（按接口方法去重约 531 项）。其中 Java 有真实业务逻辑的仅 **PmsAnalysisService 9 个计算方法 + 116 条 Mapper SQL**（控制器中的 `getCurrentMerchant` 与权限注解为框架层，业务层全空）。Go 侧 **真实实现方法数 = 0 / 173 端点**：`PMSHandler` 无 service/repo/db 依赖，173 条路由全部命中 `pmsSpecs` 返回固定 `{}`/`[]`/`null`/403/404/500 空体；`pms_handler.go:25-199` 中 144 条固定 403、27 条固定 200 空数据、1 条固定 404、1 条 500 空体。按「Java 真实可达业务项」计迁移率 **0%**；即使按端点覆盖率（173/173 路径存在）计，**真实业务迁移率仍为 0%**。
- **迁移状态**：**完全未迁移（纯路径响应模拟层）**。173 条路由与 173 条 `pmsSpecs` 一一对应，但没有任何 PMS 数据模型、SQL、事务或业务计算；97 条管理端端点恒 403、47 条受权限商家端点恒 403、29 条商家端点恒空数据/404/500 空体。Java 基线自身亦严重空心化（33 个 impl 349 方法全空壳、24 个 XML 无自定义 SQL），仅 `PmsAnalysisService` 9 个分析算法与 116 条 Mapper SQL 有真实逻辑。
- **P0 缺陷清单**：
  1. `pms_handler.go:21-23,201-254` `PMSHandler` 无任何业务依赖；173 条路由全部为路径查表返回固定值，**真实实现 0 项**，违反迁移目标。
  2. `pms_handler.go:219-222` 管理端 97 条 `ADMIN_ENDPOINTS` 无条件 403 `"权限不足，无法访问该资源"`，**合法 admin 也无法访问任何 PMS 管理接口**，且忽略全部 `@PreAuthorize('admin:pms:...')` 权限点。
  3. `pms_handler.go:55-101,215-218` 商家端 47 条 `MERCHANT_PERMISSION_ENDPOINTS` 无条件 403 `"用户类型不正确"`，**合法 owner/manager 商家被固定拒绝**，服务项目/流程/套餐/记录/技师/排班/请假/培训/考核/佣金全部不可用。
  4. `pms_handler.go:26-54,240-253` 29 条商家端点只返回空 `{}`/`[]`/`null` 与成功文案（如 `"预约创建成功"`、`"技师分配成功"`），**无任何写库/读库副作用**，调用方会误判业务成功。
  5. `pms_handler.go:33,210-213` `POST /api/merchant/pms/analysis/export` 返回 HTTP 500 **无响应体**（`emptyRaw`），既非文件也非合法 JSON 错误信封。
  6. `pms_handler.go:202,224-229` 仅检查 `UserType=="merchant"`，未使用 `Identity.MerchantID` 做数据归属隔离；Java `PmsAppointmentController.java:44-59` 等按认证商户 ID 逐操作过滤。
  7. Java 基线 P0：`service/pms/impl/*` 33 个 impl 349 个方法全空壳（如 `PmsAppointmentServiceImpl.java:19-31`、`PmsAppointmentQueueServiceImpl.java:11-39`），`PmsAnalysisService` 9 个真实算法无数据来源；24 个 XML 无自定义 SQL，116 条 `@Select` 注解 SQL 无调用方。
- **P1 缺陷清单**：
  1. `pms_handler.go:10-19` `pmsSpec.success` 字段死定义；`:202` 读取身份却仅用于 `UserType`，`Role`/`Permissions`/`MerchantID` 全部闲置。
  2. `pms_handler.go:53,231-237` `GET /api/services/by-category/:id` 硬编码 404 `"分类不存在"`，不查数据库。
  3. `pms_handler.go:204-208` 路径表未命中返回 404 `"不存在"`；`router.go:974-1147` 与 `pmsSpecs` 双份路径表需手工同步，存在漂移风险。
  4. `router.go:970-971` `RoleByPath()` 与 `pms_handler.go:215-229` 权限判断重复且语义冲突；admin 请求可能被中间件先拦为 `"Forbidden"` 而非 `"权限不足，无法访问该资源"`，错误契约分裂。
  5. 分页/筛选/默认值（`page=1,pageSize=10`、`days=7`、`limit=10`、`dateRange="30d"`、`dimension="day"`）在 Go 全部未解析；`PmsAnalysisService` 的 BigDecimal、0.1 佣金、±10% 环比、`<80`/`<4.0`/`<10000` 建议阈值全部未迁移。
  6. `PmsDashboardController.java:32-72` 的全零统计 DTO 被 Go 403 取代；Java 的 `@Transactional` 与 `BadRequestException` 400/500 错误契约在 Go 完全缺失。
