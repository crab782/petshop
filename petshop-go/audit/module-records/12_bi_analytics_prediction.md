# 模块 12：BI / 分析 / 预测——逐方法源码对照审计

审计对象：Java `/home/user/codebuddy/petshop/src/main/java/com/petshop/` 与 Go 重写 `/home/user/codebuddy/petshop/petshop-go/`。清单辅助：`/tmp/petshop_inventory.json`（清单 `java_controllers` 中 `controller/bi/**` 4 个类共 51 端点与源码一致；`java_services` 覆盖本模块服务类，但清单将 `service/bi/impl/BiPredictionService.java` 与 `BiPredictionServiceImpl.java` 两个 `@Service` 实现并列为两套 21 方法，源码 diff 仅类名不同，属重复实现；Java 侧 BI 分析的 5 个 XML Mapper（`src/main/resources/mapper/bi/*.xml`）含真实 SQL，但对应 `ServiceImpl` 均未注入/调用 Mapper，为死代码）。

**核心结论先行**：Go 侧 `bi_handler.go`（104 条路由）与 `analytics_handler.go`（78 条路由）全部为固定返回 `{"code":200,"message":"success","data":{}}` 的查表桩，仅按路径关键字/名单做「缺请求体 → HTTP 500」启发式模拟；`prediction_handler.go` 8 个方法使用进程内 map 与硬编码常量（`predictedValue:10`/`5`、`confidenceLevel:0.85`、`ProductName:"测试商品"`、`Accuracy=0.9`），既无 Java `PredictionServiceImpl` 的 30 天移动平均/库存/预约/供需计算，也无 Java `BiPredictionService` 的线性回归与模型状态。**Go 侧真实实现方法数 = 0 / 402（Java 业务方法口径）；8 个预测方法为模拟内存桩，182 条 BI/Analytics 路由为固定返回。**

---

## 1. Java 所有对外接口和内部业务方法

### 1.1 对外端点：`controller/bi/**`（4 个类 / 51 个端点，按类列完整清单）

#### `controller/bi/BiAnalysisController.java`（27 个端点）
| HTTP | 路径 | 方法名 | 入参 | 返回 | 行号 |
|---|---|---|---|---|---|
| GET | `/api/admin/bi/analysis/users` | `getUserBehaviorAnalysis` | @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam String startDate, @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam String endDate, @Parameter(description = "分析维度", example = "daily") @RequestParam(defaultValue = "da | `ApiResponse<Map<String, Object>>` | 43 |
| GET | `/api/admin/bi/analysis/users/path/{userId}` | `getUserPathAnalysis` | @Parameter(description = "用户 ID", example = "1") @PathVariable Long userId | `ApiResponse<Map<String, Object>>` | 56 |
| GET | `/api/admin/bi/analysis/users/retention` | `getUserRetentionAnalysis` | @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam String startDate, @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam String endDate | `ApiResponse<Map<String, Object>>` | 65 |
| GET | `/api/admin/bi/analysis/users/conversion-funnel` | `getUserConversionFunnel` | @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam String startDate, @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam String endDate | `ApiResponse<Map<String, Object>>` | 76 |
| GET | `/api/admin/bi/analysis/users/profile/{userId}` | `getUserProfile` | @Parameter(description = "用户 ID", example = "1") @PathVariable Long userId | `ApiResponse<Map<String, Object>>` | 87 |
| GET | `/api/admin/bi/analysis/shops/activity` | `getShopActivityAnalysis` | @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam String startDate, @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam String endDate | `ApiResponse<Map<String, Object>>` | 96 |
| GET | `/api/admin/bi/analysis/shops/ranking` | `getSalesRanking` | @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam String startDate, @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam String endDate, @Parameter(description = "返回数量限制", example = "10") @RequestParam(defaultValue = "10" | `ApiResponse<Map<String, Object>>` | 107 |
| GET | `/api/admin/bi/analysis/shops/quality/{merchantId}` | `getServiceQualityAnalysis` | @Parameter(description = "商家 ID", example = "1") @PathVariable Long merchantId | `ApiResponse<Map<String, Object>>` | 120 |
| GET | `/api/admin/bi/analysis/shops/health/{merchantId}` | `getShopHealthScore` | @Parameter(description = "商家 ID", example = "1") @PathVariable Long merchantId | `ApiResponse<Map<String, Object>>` | 129 |
| GET | `/api/admin/bi/analysis/shops/compare` | `compareShops` | @Parameter(description = "商家 ID 列表", example = "1,2,3") @RequestParam List<Long> merchantIds, @Parameter(description = "对比指标", example = "sales") @RequestParam String metric | `ApiResponse<Map<String, Object>>` | 138 |
| GET | `/api/admin/bi/analysis/products/sales-trend/{productId}` | `getSalesTrendAnalysis` | @Parameter(description = "产品 ID", example = "1") @PathVariable Long productId, @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam String startDate, @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam String endDate, @Para | `ApiResponse<Map<String, Object>>` | 149 |
| GET | `/api/admin/bi/analysis/products/inventory-turnover` | `getInventoryTurnoverAnalysis` | @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam String startDate, @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam String endDate | `ApiResponse<Map<String, Object>>` | 164 |
| GET | `/api/admin/bi/analysis/products/profit/{productId}` | `getProfitAnalysis` | @Parameter(description = "产品 ID", example = "1") @PathVariable Long productId, @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam String startDate, @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam String endDate | `ApiResponse<Map<String, Object>>` | 175 |
| GET | `/api/admin/bi/analysis/products/abc-classification` | `getAbcClassification` | @Parameter(description = "分类", example = "all") @RequestParam(defaultValue = "all") String category | `ApiResponse<Map<String, Object>>` | 188 |
| GET | `/api/admin/bi/analysis/products/hot-selling` | `getHotSellingProducts` | @Parameter(description = "返回数量限制", example = "10") @RequestParam(defaultValue = "10") Integer limit | `ApiResponse<Map<String, Object>>` | 197 |
| GET | `/api/admin/bi/analysis/products/slow-moving` | `getSlowMovingProducts` | @Parameter(description = "返回数量限制", example = "10") @RequestParam(defaultValue = "10") Integer limit | `ApiResponse<Map<String, Object>>` | 206 |
| GET | `/api/admin/bi/analysis/marketing/campaign/{campaignId}` | `getCampaignParticipation` | @Parameter(description = "活动 ID", example = "1") @PathVariable Long campaignId, @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam String startDate, @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam String endDate | `ApiResponse<Map<String, Object>>` | 215 |
| GET | `/api/admin/bi/analysis/marketing/conversion/{campaignId}` | `getConversionRateAnalysis` | @Parameter(description = "活动 ID", example = "1") @PathVariable Long campaignId, @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam String startDate, @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam String endDate | `ApiResponse<Map<String, Object>>` | 228 |
| GET | `/api/admin/bi/analysis/marketing/roi/{campaignId}` | `getRoiAnalysis` | @Parameter(description = "活动 ID", example = "1") @PathVariable Long campaignId, @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam String startDate, @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam String endDate | `ApiResponse<Map<String, Object>>` | 241 |
| GET | `/api/admin/bi/analysis/marketing/campaigns/compare` | `compareCampaigns` | @Parameter(description = "活动 ID 列表", example = "1,2,3") @RequestParam List<Long> campaignIds | `ApiResponse<Map<String, Object>>` | 254 |
| GET | `/api/admin/bi/analysis/marketing/channel/{channel}` | `getChannelEffectivenessAnalysis` | @Parameter(description = "渠道名称", example = "wechat") @PathVariable String channel | `ApiResponse<Map<String, Object>>` | 263 |
| GET | `/api/admin/bi/analysis/multi-dimension/time` | `analyzeByTimeDimension` | @Parameter(description = "时间维度", example = "day") @RequestParam(defaultValue = "day") String dimension, @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam String startDate, @Parameter(description = "结束日期", example = "2024-12-31") @RequestPa | `ApiResponse<Map<String, Object>>` | 272 |
| GET | `/api/admin/bi/analysis/multi-dimension/region` | `analyzeByRegionDimension` | @Parameter(description = "地区级别", example = "province") @RequestParam(defaultValue = "province") String regionLevel, @Parameter(description = "分析指标列表", example = "sales,orders,users") @RequestParam List<String> metrics | `ApiResponse<Map<String, Object>>` | 287 |
| GET | `/api/admin/bi/analysis/multi-dimension/category` | `analyzeByCategoryDimension` | @Parameter(description = "分类类型", example = "product") @RequestParam(defaultValue = "product") String categoryType, @Parameter(description = "分析指标列表", example = "sales,orders,users") @RequestParam List<String> metrics | `ApiResponse<Map<String, Object>>` | 298 |
| GET | `/api/admin/bi/analysis/multi-dimension/user` | `analyzeByUserDimension` | @Parameter(description = "用户类型", example = "all") @RequestParam(defaultValue = "all") String userType, @Parameter(description = "分析指标列表", example = "sales,orders,users") @RequestParam List<String> metrics | `ApiResponse<Map<String, Object>>` | 309 |
| GET | `/api/admin/bi/analysis/multi-dimension/custom` | `customDimensionAnalysis` | @Parameter(description = "分析维度列表", example = "time,region,category") @RequestParam List<String> dimensions, @Parameter(description = "分析指标列表", example = "sales,orders,users") @RequestParam List<String> metrics, @Parameter(description = "过滤条件") @RequestParam Ma | `ApiResponse<Map<String, Object>>` | 320 |
| POST | `/api/admin/bi/analysis/multi-dimension/drill-down` | `drillDown` | @Parameter(description = "下钻维度", example = "category") @RequestParam String dimension, @Parameter(description = "下钻值", example = "electronics") @RequestParam String value, @Parameter(description = "分析指标列表", example = "sales,orders,users") @RequestParam List<St | `ApiResponse<Map<String, Object>>` | 333 |
#### `controller/bi/BiCollectionController.java`（7 个端点）
| HTTP | 路径 | 方法名 | 入参 | 返回 | 行号 |
|---|---|---|---|---|---|
| POST | `/api/admin/bi/collection/manual` | `manualTriggerCollection` | @Parameter(description = "采集类型", required = true, example = "user") @RequestParam String collectionType | `ApiResponse<Void>` | 36 |
| GET | `/api/admin/bi/collection/logs` | `getCollectionLogs` | @Parameter(description = "当前页码", example = "1") @RequestParam(defaultValue = "1") Integer current, @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer size, @Parameter(description = "任务类型") @RequestParam(required = false | `ApiResponse<IPage<BiCollectionLog>>` | 56 |
| GET | `/api/admin/bi/collection/tasks` | `getCollectionTasks` | @Parameter(description = "当前页码", example = "1") @RequestParam(defaultValue = "1") Integer current, @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer size | `ApiResponse<IPage<BiCollectionTask>>` | 83 |
| POST | `/api/admin/bi/collection/tasks` | `createCollectionTask` | @Parameter(description = "采集任务 DTO", required = true) @RequestBody BiCollectionTaskDTO taskDTO | `ApiResponse<BiCollectionTask>` | 102 |
| PUT | `/api/admin/bi/collection/tasks/{id}` | `updateCollectionTask` | @Parameter(description = "任务 ID", required = true) @PathVariable Long id, @Parameter(description = "采集任务 DTO", required = true) @RequestBody BiCollectionTaskDTO taskDTO | `ApiResponse<BiCollectionTask>` | 123 |
| DELETE | `/api/admin/bi/collection/tasks/{id}` | `deleteCollectionTask` | @Parameter(description = "任务 ID", required = true) @PathVariable Long id | `ApiResponse<Void>` | 145 |
| POST | `/api/admin/bi/collection/tasks/{id}/execute` | `executeCollectionTask` | @Parameter(description = "任务 ID", required = true) @PathVariable Long id | `ApiResponse<Void>` | 165 |
#### `controller/bi/BiDashboardController.java`（5 个端点）
| HTTP | 路径 | 方法名 | 入参 | 返回 | 行号 |
|---|---|---|---|---|---|
| GET | `/api/admin/bi/dashboard/overview` | `getOverview` | @Parameter(description = "是否刷新缓存", example = "false") @RequestParam(defaultValue = "false") boolean refresh | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 27 |
| GET | `/api/admin/bi/dashboard/trends` | `getTrends` | @Parameter(description = "开始日期，格式：yyyy-MM-dd") @RequestParam(required = false) String startDate, @Parameter(description = "结束日期，格式：yyyy-MM-dd") @RequestParam(required = false) String endDate, @Parameter(description = "指标类型：revenue(收入), orders(订单), users(用户), a | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 44 |
| GET | `/api/admin/bi/dashboard/rankings` | `getRankings` | @Parameter(description = "排行类型：shops(商家), products(商品), services(服务), users(用户)", example = "shops") @RequestParam(defaultValue = "shops") String rankingType, @Parameter(description = "返回数量限制", example = "10") @RequestParam(defaultValue = "10") Integer limit | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 68 |
| GET | `/api/admin/bi/dashboard/alerts` | `getAlerts` | @Parameter(description = "返回数量限制", example = "20") @RequestParam(defaultValue = "20") Integer limit | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 89 |
| GET | `/api/admin/bi/dashboard/realtime` | `getRealtime` |  | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 106 |
#### `controller/bi/BiReportController.java`（12 个端点）
| HTTP | 路径 | 方法名 | 入参 | 返回 | 行号 |
|---|---|---|---|---|---|
| GET | `/api/admin/bi/reports` | `getReports` | @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int current, @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") int size, @Parameter(description = "报表类型") @RequestParam(required = false) String r | `ApiResponse<com.baomidou.mybatisplus.core.metadata.IPage<BiReport>>` | 42 |
| GET | `/api/admin/bi/reports/{id}` | `getReportById` | @Parameter(description = "报表 ID", required = true) @PathVariable Long id | `ApiResponse<BiReport>` | 57 |
| POST | `/api/admin/bi/reports` | `createReport` | @Parameter(description = "报表信息", required = true) @RequestBody BiReportDTO reportDTO | `ApiResponse<BiReport>` | 66 |
| PUT | `/api/admin/bi/reports/{id}` | `updateReport` | @Parameter(description = "报表 ID", required = true) @PathVariable Long id, @Parameter(description = "报表信息", required = true) @RequestBody BiReportDTO reportDTO | `ApiResponse<BiReport>` | 75 |
| DELETE | `/api/admin/bi/reports/{id}` | `deleteReport` | @Parameter(description = "报表 ID", required = true) @PathVariable Long id | `ApiResponse<Void>` | 85 |
| GET | `/api/admin/bi/reports/templates` | `getReportTemplates` | @Parameter(description = "模板类型") @RequestParam(required = false) String templateType | `ApiResponse<List<BiReportTemplate>>` | 94 |
| GET | `/api/admin/bi/reports/{id}/export/excel` | `exportToExcel` | @Parameter(description = "报表 ID", required = true) @PathVariable Long id | `ResponseEntity<ByteArrayResource>` | 103 |
| GET | `/api/admin/bi/reports/{id}/export/pdf` | `exportToPdf` | @Parameter(description = "报表 ID", required = true) @PathVariable Long id | `ResponseEntity<ByteArrayResource>` | 114 |
| GET | `/api/admin/bi/reports/{id}/export/csv` | `exportToCsv` | @Parameter(description = "报表 ID", required = true) @PathVariable Long id | `ResponseEntity<ByteArrayResource>` | 125 |
| POST | `/api/admin/bi/reports/{id}/share` | `shareReport` | @Parameter(description = "报表 ID", required = true) @PathVariable Long id, @Parameter(description = "分享配置", required = true) @RequestBody ReportShareConfig shareConfig | `ApiResponse<Map<String, String>>` | 136 |
| GET | `/api/admin/bi/reports/scheduled` | `getScheduledReports` |  | `ApiResponse<List<Map<String, Object>>>` | 151 |
| POST | `/api/admin/bi/reports/{id}/schedule` | `scheduleReport` | @Parameter(description = "报表 ID", required = true) @PathVariable Long id, @Parameter(description = "Cron 表达式", required = true) @RequestParam String cronExpression | `ApiResponse<Void>` | 159 |

### 1.2 关联 Java 控制器（用于 Go `analyticsHandler` / `predictionHandler` 对照，非指定清单但为真实上游）

下表 11 个控制器共 87 个端点；其中 `controller/api/BiPredictionController.java`（6 端点）与 `controller/api/PredictionController.java`（8 端点）是 Go `prediction_handler.go` 与 `biHandler.Handle` 预测段的直接对照基准。

#### 端点表（按类列完整方法名、路径、行号）

| HTTP | 路径 | 方法名 | 行号 |
|---|---|---|---|
#### `controller/api/AnalyticsChartController.java`（11 个端点）
| GET | `/api/analytics/charts/{chartCode}` | `getChartData` | L26 |
| POST | `/api/analytics/charts/batch` | `getChartDatas` | L36 |
| GET | `/api/analytics/charts/dashboards` | `getDashboards` | L46 |
| GET | `/api/analytics/charts/dashboards/{dashboardCode}` | `getDashboard` | L55 |
| GET | `/api/analytics/charts/dashboards/{id}/detail` | `getDashboardById` | L64 |
| POST | `/api/analytics/charts/dashboards` | `createDashboard` | L73 |
| PUT | `/api/analytics/charts/dashboards/{id}` | `updateDashboard` | L80 |
| DELETE | `/api/analytics/charts/dashboards/{id}` | `deleteDashboard` | L90 |
| GET | `/api/analytics/charts/dashboards/{dashboardCode}/data` | `getDashboardChartData` | L99 |
| POST | `/api/analytics/charts/cache/{chartCode}/refresh` | `refreshChartCache` | L109 |
| DELETE | `/api/analytics/charts/cache/{chartCode}` | `clearChartCache` | L118 |
#### `controller/api/AnalyticsPredictionController.java`（8 个端点）
| GET | `/api/analytics/predictions/revenue` | `predictRevenue` | L27 |
| GET | `/api/analytics/predictions/orders` | `predictOrders` | L38 |
| GET | `/api/analytics/predictions/users` | `predictUserGrowth` | L49 |
| GET | `/api/analytics/predictions/inventory` | `predictInventory` | L60 |
| GET | `/api/analytics/predictions/algorithms` | `getAvailableAlgorithms` | L72 |
| GET | `/api/analytics/predictions/history` | `getPredictionHistory` | L79 |
| POST | `/api/analytics/predictions/train` | `trainModel` | L90 |
| GET | `/api/analytics/predictions/accuracy` | `calculateAccuracy` | L102 |
#### `controller/api/AnalyticsReportController.java`（15 个端点）
| GET | `/api/analytics/reports` | `getReportConfigs` | L34 |
| GET | `/api/analytics/reports/{id}` | `getReportConfig` | L44 |
| POST | `/api/analytics/reports` | `createReportConfig` | L53 |
| PUT | `/api/analytics/reports/{id}` | `updateReportConfig` | L60 |
| DELETE | `/api/analytics/reports/{id}` | `deleteReportConfig` | L70 |
| POST | `/api/analytics/reports/{id}/generate` | `generateReport` | L79 |
| POST | `/api/analytics/reports/custom/generate` | `generateCustomReport` | L93 |
| GET | `/api/analytics/reports/{id}/export/excel` | `exportReportToExcel` | L107 |
| GET | `/api/analytics/reports/{id}/export/pdf` | `exportReportToPdf` | L127 |
| GET | `/api/analytics/reports/{id}/export/csv` | `exportReportToCsv` | L147 |
| POST | `/api/analytics/reports/export/excel` | `exportDataToExcel` | L167 |
| POST | `/api/analytics/reports/export/pdf` | `exportDataToPdf` | L182 |
| POST | `/api/analytics/reports/export/csv` | `exportDataToCsv` | L197 |
| POST | `/api/analytics/reports/{id}/schedule` | `scheduleReport` | L212 |
| DELETE | `/api/analytics/reports/{id}/schedule` | `cancelSchedule` | L222 |
#### `controller/api/AnalyticsStatisticsController.java`（7 个端点）
| GET | `/api/analytics/dashboard` | `getDashboardStats` | L25 |
| GET | `/api/analytics/realtime` | `getRealtimeMetrics` | L42 |
| GET | `/api/analytics/business` | `getBusinessStats` | L49 |
| GET | `/api/analytics/user` | `getUserAnalysis` | L61 |
| GET | `/api/analytics/service` | `getServiceAnalysis` | L71 |
| POST | `/api/analytics/refresh/daily` | `refreshDailyStats` | L83 |
| POST | `/api/analytics/refresh/hourly` | `refreshHourlyStats` | L91 |
#### `controller/api/BiPredictionController.java`（6 个端点）
| GET | `/api/admin/bi/predictions/sales` | `predictSalesTrend` | L23 |
| GET | `/api/admin/bi/predictions/demand` | `predictUserDemand` | L37 |
| GET | `/api/admin/bi/predictions/trend` | `predictMarketTrend` | L49 |
| GET | `/api/admin/bi/predictions/seasonal` | `predictSeasonalFluctuation` | L59 |
| POST | `/api/admin/bi/predictions/train` | `trainMachineLearningModel` | L69 |
| GET | `/api/admin/bi/predictions/model/status` | `getModelStatus` | L77 |
#### `controller/api/PredictionController.java`（8 个端点）
| POST | `/api/v1/predictions/inventory` | `predictInventory` | L28 |
| POST | `/api/v1/predictions/medical-resource` | `predictMedicalResource` | L41 |
| POST | `/api/v1/predictions/supply-demand` | `analyzeSupplyDemand` | L54 |
| GET | `/api/v1/predictions/replenishment-suggestions/{merchantId}` | `getReplenishmentSuggestions` | L67 |
| GET | `/api/v1/predictions/inventory-predictions/{merchantId}` | `getInventoryPredictions` | L78 |
| POST | `/api/v1/predictions/refresh/{merchantId}` | `refreshPredictions` | L95 |
| GET | `/api/v1/predictions/prediction/{id}` | `getPredictionById` | L106 |
| PUT | `/api/v1/predictions/prediction/{id}/accuracy` | `updatePredictionAccuracy` | L123 |
#### `controller/api/UserSegmentController.java`（16 个端点）
| POST | `/api/v1/segments` | `createSegment` | L32 |
| GET | `/api/v1/segments` | `getAllSegments` | L46 |
| GET | `/api/v1/segments/active` | `getActiveSegments` | L58 |
| GET | `/api/v1/segments/{segmentId}` | `getSegmentById` | L70 |
| GET | `/api/v1/segments/{segmentId}/users` | `getSegmentUsers` | L87 |
| POST | `/api/v1/segments/high-value` | `identifyHighValueUsers` | L102 |
| POST | `/api/v1/segments/churn-risk` | `identifyChurnRiskUsers` | L120 |
| PUT | `/api/v1/segments/{segmentId}` | `updateSegment` | L138 |
| DELETE | `/api/v1/segments/{segmentId}` | `deleteSegment` | L153 |
| POST | `/api/v1/segments/{segmentId}/refresh` | `updateSegmentUserCount` | L170 |
| POST | `/api/v1/segments/{segmentId}/users` | `addUsersToSegment` | L187 |
| DELETE | `/api/v1/segments/{segmentId}/users` | `removeUsersFromSegment` | L205 |
| POST | `/api/v1/segments/identify` | `identifyUsersByRule` | L223 |
| GET | `/api/v1/segments/users/{userId}/value-score` | `calculateUserValueScore` | L236 |
| GET | `/api/v1/segments/users/{userId}/churn-risk-score` | `calculateChurnRiskScore` | L253 |
| POST | `/api/v1/segments/refresh-all` | `refreshAllSegments` | L270 |
#### `controller/TrackingController.java`（8 个端点）
| POST | `/api/tracking/events` | `trackEvent` | L30 |
| POST | `/api/tracking/events/batch` | `trackEvents` | L37 |
| GET | `/api/tracking/events` | `queryEvents` | L44 |
| GET | `/api/tracking/events/stats` | `getEventStats` | L51 |
| GET | `/api/tracking/dashboard/stats` | `getDashboardStats` | L58 |
| GET | `/api/tracking/dashboard/trends` | `getEventTrends` | L74 |
| GET | `/api/tracking/dashboard/events` | `getEventDistribution` | L91 |
| GET | `/api/tracking/dashboard/users` | `getUserActivity` | L107 |
#### `controller/EventTrackingController.java`（6 个端点）
| POST | `/api/tracking/events/click` | `trackClick` | L20 |
| POST | `/api/tracking/events/page-view` | `trackPageView` | L35 |
| POST | `/api/tracking/events/search` | `trackSearch` | L49 |
| GET | `/api/tracking/events/user/{userId}` | `getEventsByUser` | L63 |
| GET | `/api/tracking/events/type/{eventType}` | `getEventsByType` | L74 |
| GET | `/api/tracking/events/count/{eventType}` | `countEventsByType` | L85 |
#### `controller/ConversionFunnelController.java`（7 个端点）
| POST | `/api/tracking/funnels` | `createFunnel` | L23 |
| POST | `/api/tracking/funnels/{funnelId}/steps` | `trackStep` | L35 |
| GET | `/api/tracking/funnels/{funnelId}/statistics` | `getStatistics` | L52 |
| GET | `/api/tracking/funnels/{funnelId}` | `getFunnel` | L69 |
| GET | `/api/tracking/funnels` | `getAllFunnels` | L84 |
| DELETE | `/api/tracking/funnels/{funnelId}` | `deleteFunnel` | L95 |
| GET | `/api/tracking/funnels/{funnelId}/users/{userId}/progress` | `getUserProgress` | L109 |
#### `controller/RecommendationController.java`（7 个端点）
| POST | `/api/v1/recommendations/prescription-food` | `recommendPrescriptionFood` | L21 |
| POST | `/api/v1/recommendations/collaborative` | `recommendByCollaborative` | L41 |
| POST | `/api/v1/recommendations/content` | `recommendByContent` | L61 |
| POST | `/api/v1/recommendations/hybrid` | `getHybridRecommendations` | L81 |
| POST | `/api/v1/recommendations/track` | `trackRecommendationEffect` | L101 |
| GET | `/api/v1/recommendations/statistics/{userId}` | `getRecommendationStatistics` | L127 |
| GET | `/api/v1/recommendations/algorithm-performance` | `getAlgorithmPerformance` | L144 |

### 1.3 内部业务方法（按类列完整方法清单，共 402 个 Java 方法）

统计口径：`controller/bi/**` 51 端点 + `service/bi/**`、`service/analytics/**`、`service/prediction/**` 313 方法 + `bi/**` 37 方法 + `config/BiScheduledTasks.java` 9 方法 + `schedule/BiCollectionSchedule.java` 4 方法 = **402**。POJO/DTO/Entity 的 Lombok getter/setter 与 Mapper 接口继承的 MyBatis-Plus 方法不计入业务方法。

#### `bi/broker/BiMessageBroker.java`（8 方法）
`broadcast`(L34)；`broadcast`(L38)；`sendToUser`(L49)；`sendMessageToAll`(L60)；`sendMessageToUser`(L89)；`checkRateLimit`(L118)；`cleanupInactiveRateLimiters`(L123)；`tryAcquire`(L137)
#### `bi/config/BiWebSocketManager.java`（4 方法）
`cleanupInactiveConnections`(L19)；`logConnectionStats`(L34)；`getActiveConnectionCount`(L44)；`isConnectionLimitReached`(L48)
#### `bi/config/WebSocketConfig.java`（5 方法）
`configureMessageBroker`(L23)；`registerStompEndpoints`(L34)；`configureClientInboundChannel`(L46)；`configureClientOutboundChannel`(L51)；`configureWebSocketTransport`(L56)
#### `bi/handler/BiWebSocketHandler.java`（7 方法）
`afterConnectionEstablished`(L20)；`afterConnectionClosed`(L32)；`handleTransportError`(L41)；`handleTextMessage`(L51)；`getActiveSessions`(L63)；`getActiveConnectionCount`(L67)；`checkHeartbeat`(L71)
#### `bi/interceptor/BiAuthInterceptor.java`（3 方法）
`beforeHandshake`(L22)；`afterHandshake`(L50)；`extractToken`(L55)
#### `bi/schedule/BiPushSchedule.java`（4 方法）
`pushMetrics`(L54)；`pushRegionData`(L118)；`pushRanking`(L163)；`pushCriticalAlerts`(L233)
#### `bi/service/impl/BiPushServiceImpl.java`（6 方法）
`pushMetrics`(L21)；`pushAlert`(L32)；`pushRegionData`(L55)；`pushRanking`(L66)；`pushToUser`(L77)；`pushToRole`(L87)
#### `config/BiScheduledTasks.java`（9 方法）
`calculateRealtimeMetrics`(L31)；`detectAlerts`(L56)；`aggregateRegionData`(L72)；`detectRegionAnomalies`(L92)；`cleanupExpiredData`(L111)；`biDailyReportTask`(L122)；`biWeeklyReportTask`(L138)；`biMonthlyReportTask`(L154)；`biDataAggregationTask`(L170)
#### `schedule/BiCollectionSchedule.java`（4 方法）
`dailyCollectionTask`(L18)；`weeklyAggregationTask`(L53)；`monthlyAggregationTask`(L82)；`hourlyStatusCheckTask`(L111)
#### `service/analytics/impl/AnalyticsChartServiceImpl.java`（11 方法）
`getChartData`(L27)；`getChartDatas`(L33)；`getDashboard`(L39)；`getDashboardById`(L45)；`getDashboards`(L51)；`createDashboard`(L57)；`updateDashboard`(L63)；`deleteDashboard`(L69)；`getDashboardChartData`(L74)；`refreshChartCache`(L80)；`clearChartCache`(L85)
#### `service/analytics/impl/AnalyticsEventServiceImpl.java`（16 方法）
`trackEvent`(L18)；`batchTrackEvents`(L23)；`validateEvent`(L28)；`asyncWriteEvents`(L33)；`getUserEvents`(L38)；`getSessionEvents`(L43)；`getEventsPage`(L48)；`countByEventType`(L54)；`countByDate`(L59)；`countDistinctUsers`(L64)；`topEventsByType`(L69)；`countByUserIdAndEventType`(L75)；`topViewedProducts`(L80)；`getUserBehaviorPath`(L85)；`analyzeFunnel`(L90)；`cleanExpiredEvents`(L95)
#### `service/analytics/impl/AnalyticsPredictionServiceImpl.java`（8 方法）
`predictRevenue`(L19)；`predictOrders`(L25)；`predictUserGrowth`(L31)；`predictInventory`(L37)；`getAvailableAlgorithms`(L43)；`getPredictionHistory`(L49)；`trainModel`(L55)；`calculateAccuracy`(L60)
#### `service/analytics/impl/AnalyticsReportServiceImpl.java`（15 方法）
`getReportConfigs`(L23)；`getReportConfig`(L29)；`createReportConfig`(L35)；`updateReportConfig`(L41)；`deleteReportConfig`(L47)；`generateReport`(L52)；`generateCustomReport`(L58)；`exportReportToExcel`(L64)；`exportReportToPdf`(L70)；`exportReportToCsv`(L76)；`exportDataToExcel`(L82)；`exportDataToPdf`(L88)；`exportDataToCsv`(L94)；`scheduleReport`(L100)；`cancelSchedule`(L105)
#### `service/analytics/impl/AnalyticsStatisticsServiceImpl.java`（10 方法）
`getDashboardStats`(L19)；`getRealtimeMetrics`(L25)；`getBusinessStats`(L31)；`getUserAnalysis`(L37)；`getServiceAnalysis`(L43)；`refreshDailyStats`(L49)；`refreshHourlyStats`(L54)；`aggregateUserBehavior`(L59)；`aggregateBusinessMetrics`(L64)；`aggregateServiceStats`(L69)
#### `service/analytics/impl/RecommendationServiceImpl.java`（28 方法）
`createStrategy`(L15)；`updateStrategy`(L22)；`deleteStrategy`(L28)；`toggleStrategy`(L33)；`getActiveStrategies`(L38)；`getByStrategyCode`(L43)；`getByApplyScene`(L48)；`getByStrategyType`(L53)；`getDefaultStrategy`(L58)；`getStrategiesPage`(L63)；`collaborativeFilteringRecommend`(L69)；`contentBasedRecommend`(L74)；`hotRecommend`(L79)；`personalizedRecommend`(L84)；`generateRecommendations`(L89)；`batchGenerateRecommendations`(L94)；`getUserRecommendations`(L99)；`getUserRecommendationsByStrategy`(L104)；`getUserRecommendationsByType`(L109)；`markAsExposed`(L114)；`markAsClicked`(L119)；`markAsConverted`(L124)；`getStrategyStats`(L129)；`topRecommendedItems`(L134)；`calculateSimilarity`(L139)；`updateRecommendationModel`(L144)；`cleanExpiredRecommendations`(L149)；`analyzeRecommendationEffect`(L154)
#### `service/analytics/impl/UserSegmentServiceImpl.java`（20 方法）
`createSegment`(L17)；`updateSegment`(L23)；`deleteSegment`(L28)；`toggleSegment`(L33)；`getActiveSegments`(L38)；`getBySegmentCode`(L43)；`getDynamicSegments`(L48)；`getBySegmentType`(L53)；`getSegmentsPage`(L58)；`calculateRealtimeSegment`(L64)；`calculateOfflineSegment`(L69)；`evaluateSegmentRule`(L74)；`getSegmentUsers`(L79)；`addUsersToSegment`(L84)；`removeUsersFromSegment`(L89)；`updateUserCount`(L94)；`refreshDynamicSegments`(L99)；`getUserSegments`(L104)；`getSegmentStatistics`(L109)；`exportSegmentUsers`(L114)
#### `service/bi/impl/BiAggregationServiceImpl.java`（9 方法）
`aggregateDailyStats`(L16)；`aggregateDailyStats`(L22)；`aggregateMonthlyStats`(L27)；`aggregateMonthlyStats`(L33)；`aggregateMerchantStats`(L38)；`aggregateServiceStats`(L43)；`aggregateProductStats`(L48)；`clearDailyStats`(L53)；`clearMonthlyStats`(L58)
#### `service/bi/impl/BiAlertActionServiceImpl.java`（8 方法）
`executeAction`(L19)；`demoteMerchant`(L25)；`freezeMerchant`(L30)；`removeProduct`(L35)；`confirmAction`(L40)；`undoAction`(L45)；`getAllActions`(L50)；`getActionById`(L56)
#### `service/bi/impl/BiAlertServiceImpl.java`（11 方法）
`getAlertRules`(L21)；`createAlertRule`(L27)；`updateAlertRule`(L33)；`deleteAlertRule`(L39)；`testAlertRule`(L45)；`getAlertLogs`(L50)；`getAlertLogsPage`(L56)；`handleAlert`(L62)；`sendAlertNotification`(L67)；`triggerAlert`(L72)；`checkAlertRules`(L77)
#### `service/bi/impl/BiCacheServiceImpl.java`（8 方法）
`clearOverviewCache`(L16)；`clearTrendCache`(L21)；`clearRankingCache`(L26)；`clearAlertCache`(L31)；`clearRealtimeCache`(L36)；`clearAllCache`(L41)；`warmupCache`(L46)；`getCacheStatistics`(L51)
#### `service/bi/impl/BiCollectionServiceImpl.java`（17 方法）
`manualTriggerCollection`(L22)；`getCollectionLogs`(L27)；`getCollectionTasks`(L33)；`createCollectionTask`(L39)；`updateCollectionTask`(L45)；`deleteCollectionTask`(L51)；`executeCollectionTask`(L57)；`collectUserData`(L62)；`collectMerchantData`(L67)；`collectProductData`(L72)；`collectOrderData`(L77)；`collectServiceData`(L82)；`collectMarketingData`(L87)；`deduplicate`(L92)；`handleOutliers`(L97)；`fillMissingValues`(L102)；`unifyFormat`(L107)
#### `service/bi/impl/BiDashboardServiceImpl.java`（5 方法）
`getOverviewData`(L16)；`getTrendData`(L27)；`getRankingData`(L33)；`getAlertData`(L39)；`getRealtimeData`(L45)
#### `service/bi/impl/BiMarketingAnalysisServiceImpl.java`（5 方法）
`getCampaignParticipation`(L17)；`getConversionRateAnalysis`(L23)；`getRoiAnalysis`(L29)；`compareCampaigns`(L35)；`getChannelEffectivenessAnalysis`(L41)
#### `service/bi/impl/BiMultiDimensionAnalysisServiceImpl.java`（6 方法）
`analyzeByTimeDimension`(L17)；`analyzeByRegionDimension`(L23)；`analyzeByCategoryDimension`(L29)；`analyzeByUserDimension`(L35)；`customDimensionAnalysis`(L41)；`drillDown`(L47)
#### `service/bi/impl/BiPredictionService.java`（21 方法）
`predictSalesTrend`(L27)；`predictUserDemand`(L68)；`predictMarketTrend`(L103)；`predictSeasonalFluctuation`(L130)；`trainMachineLearningModel`(L157)；`getModelStatus`(L188)；`generateHistoricalSalesData`(L199)；`performLinearRegression`(L227)；`calculateTrend`(L270)；`calculateConfidenceLevel`(L278)；`generateSalesRecommendation`(L283)；`generateDemandData`(L296)；`calculateGrowthRate`(L325)；`evaluateDemandLevel`(L330)；`generateDemandSuggestion`(L338)；`generateMarketTrendData`(L349)；`generateSeasonalFluctuationData`(L385)；`loadHistoricalData`(L418)；`performFeatureEngineering`(L424)；`trainLinearRegressionModel`(L430)；`evaluateModel`(L436)
#### `service/bi/impl/BiPredictionServiceImpl.java`（21 方法）
`predictSalesTrend`(L29)；`predictUserDemand`(L70)；`predictMarketTrend`(L105)；`predictSeasonalFluctuation`(L132)；`trainMachineLearningModel`(L159)；`getModelStatus`(L190)；`generateHistoricalSalesData`(L201)；`performLinearRegression`(L229)；`calculateTrend`(L272)；`calculateConfidenceLevel`(L280)；`generateSalesRecommendation`(L285)；`generateDemandData`(L298)；`calculateGrowthRate`(L327)；`evaluateDemandLevel`(L332)；`generateDemandSuggestion`(L340)；`generateMarketTrendData`(L351)；`generateSeasonalFluctuationData`(L387)；`loadHistoricalData`(L420)；`performFeatureEngineering`(L426)；`trainLinearRegressionModel`(L432)；`evaluateModel`(L438)
#### `service/bi/impl/BiProductAnalysisServiceImpl.java`（6 方法）
`getSalesTrendAnalysis`(L16)；`getInventoryTurnoverAnalysis`(L22)；`getProfitAnalysis`(L28)；`getAbcClassification`(L34)；`getHotSellingProducts`(L40)；`getSlowMovingProducts`(L46)
#### `service/bi/impl/BiRealtimeServiceImpl.java`（6 方法）
`getAllMetrics`(L18)；`getRealtimeGmv`(L24)；`getRealtimeOrders`(L30)；`getActiveMerchants`(L36)；`getUserRetention`(L42)；`refreshCache`(L48)
#### `service/bi/impl/BiRecommendationServiceImpl.java`（9 方法）
`getOperationalRecommendations`(L20)；`getMarketingRecommendations`(L26)；`getProductOptimizationSuggestions`(L32)；`getShopManagementSuggestions`(L38)；`getRecommendations`(L44)；`getRecommendationById`(L50)；`submitFeedback`(L56)；`adoptRecommendation`(L61)；`generateRecommendations`(L66)
#### `service/bi/impl/BiRegionServiceImpl.java`（6 方法）
`getRegionStats`(L21)；`getRegionAnomalies`(L27)；`getRegionDrillDown`(L33)；`getHeatmapData`(L39)；`detectRegionAnomalies`(L45)；`refreshRegionCache`(L50)
#### `service/bi/impl/BiReportServiceImpl.java`（11 方法）
`getReports`(L23)；`getReportById`(L29)；`createReport`(L35)；`updateReport`(L42)；`deleteReport`(L48)；`getReportTemplates`(L54)；`exportReportToExcel`(L60)；`exportReportToPdf`(L66)；`exportReportToCsv`(L72)；`shareReport`(L78)；`scheduleReportGeneration`(L84)
#### `service/bi/impl/BiShopAnalysisServiceImpl.java`（5 方法）
`getShopActivityAnalysis`(L17)；`getSalesRanking`(L23)；`getServiceQualityAnalysis`(L29)；`getShopHealthScore`(L35)；`compareShops`(L41)
#### `service/bi/impl/BiUserAnalysisServiceImpl.java`（5 方法）
`getUserBehaviorAnalysis`(L16)；`getUserPathAnalysis`(L22)；`getUserRetentionAnalysis`(L28)；`getUserConversionFunnel`(L34)；`getUserProfile`(L40)
#### `service/bi/impl/MerchantWeightServiceImpl.java`（5 方法）
`getMerchantWeight`(L19)；`updateMerchantWeight`(L25)；`demoteMerchant`(L39)；`restoreMerchant`(L51)；`getMerchantWeights`(L63)
#### `service/prediction/impl/InventoryPredictionServiceImpl.java`（14 方法）
`getReplenishmentPage`(L19)；`getReplenishmentDetail`(L26)；`analyzeHistoricalSales`(L31)；`analyzeWeatherImpact`(L36)；`generateReplenishmentPrediction`(L41)；`batchGeneratePredictions`(L47)；`updateReplenishmentStatus`(L52)；`calculateSafetyStock`(L57)；`calculateReorderPoint`(L63)；`getUrgentReplenishments`(L69)；`analyzePredictionAccuracy`(L74)；`createManualReplenishment`(L80)；`deleteReplenishment`(L85)；`getReplenishmentOverview`(L90)
#### `service/prediction/impl/MedicalResourceServiceImpl.java`（14 方法）
`getSchedulePage`(L18)；`getScheduleDetail`(L23)；`predictFluSeason`(L28)；`predictResourceDemand`(L33)；`generateScheduleStrategy`(L38)；`optimizeResourceAllocation`(L43)；`updateScheduleStatus`(L48)；`calculateUtilizationRate`(L53)；`getResourceLoadWarnings`(L58)；`analyzeHistoricalSchedule`(L63)；`createManualSchedule`(L68)；`deleteSchedule`(L73)；`getScheduleOverview`(L78)；`batchAdjustResources`(L83)
#### `service/prediction/impl/PetSupplyDemandServiceImpl.java`（13 方法）
`getSupplyDemandPage`(L18)；`getSupplyDemandDetail`(L23)；`collectSupplyDemandData`(L28)；`analyzeSupplyDemandBalance`(L33)；`recommendBreedingFarms`(L38)；`predictSupplyDemand`(L43)；`updateSupplyDemandStatus`(L48)；`getMarketAnalysis`(L53)；`getPriceTrend`(L58)；`createSupplyDemandRecord`(L63)；`deleteSupplyDemandRecord`(L68)；`getSupplyDemandOverview`(L73)；`getGapAnalysis`(L78)

### 1.4 关联 Java 服务方法（非指定清单，`PredictionServiceImpl` 与 `service/impl/Analytics*Service`）

`service/impl/PredictionServiceImpl.java`：`predictInventoryReplenishment`(L62)、`predictMedicalResourceDemand`(L88)、`analyzeSupplyDemandMatch`(L141)、`getReplenishmentSuggestions`(L188)、`getInventoryPredictions`(L217)、`getMedicalResourceSchedules`(L244)、`getSupplyDemandMatches`(L254)、`refreshPredictions`(L267)、`getPredictionById`(L287)、`updatePredictionAccuracy`(L317)、`buildPrediction`(L361)、`toSuggestion`(L426)、`toInventoryPredictionResult`(L472)、`toMedicalResult`(L501)、`toSupplyDemandResult`(L521)、`buildFlatTrend`(L540)、`factor`(L553)、`calcDeviationRate`(L561)、`calcAccuracy`(L569)、`firstNonNull`(L576)。

`service/impl/AnalyticsChartServiceImpl.java`、`AnalyticsEventServiceImpl.java`、`AnalyticsPredictionServiceImpl.java`、`AnalyticsReportServiceImpl.java`、`AnalyticsStatisticsServiceImpl.java`、`RecommendationServiceImpl.java`、`UserSegmentServiceImpl.java`、`TrackingServiceImpl.java` 等为 `analytics_handler.go` 对应 Java 服务（详见模块 08/09 关联审计，本模块仅就 Go `analytics_handler.go` 路由覆盖做对照）。

---

## 2. 对应 Go 实现

Go 侧无 `internal/service/bi*`、`internal/service/analytics*`、`internal/service/prediction*` 服务文件，无 `internal/repository` 对应实现，全部逻辑集中在 3 个 handler 文件：

| Go 文件 | 路由数（router.go） | 函数/结构 | 实际行为 |
|---|---|---|---|
| `internal/api/handler/bi_handler.go` | 104（`router.go:2023-2133`，`bi := router.Group("/api")`） | `BIHandler.Handle`(L15)、`NewBIHandler`(L13) | 对 POST/PUT 且路径含 `drill-down`/`create`/`update`/`schedule`/`feedback`/`adopt`/`trigger`/`execute`/`demote`/`freeze`/`remove-product`/`collection/create`/`collection/update` 且 JSON 为空时返回 HTTP 500 `{"code":500,"message":"Required request parameter","data":null,"success":false}`（L25-34）；其余全部 `response.Success(c,"success",map[string]any{})`（L36）。L20-24 的 GET 分支 `if strings.Contains(path,"requires") {}` 为空分支。 |
| `internal/api/handler/analytics_handler.go` | 78（`router.go:2134-2218`） | `AnalyticsHandler.Handle`(L28)、`analyticsRequiresBody`(L13-26，12 条路径) | 仅对名单内 12 条路径做缺 body → HTTP 500 `Required request parameter`（L32-38）；其余全部 `response.Success(c,"success",map[string]any{})`（L40）。 |
| `internal/api/handler/prediction_handler.go` | 8（`router.go:642-656`，`pred := router.Group("/api/v1/predictions")`） | `PredictionHandler` + `predictionRecord` + `Inventory`(L48)、`MedicalResource`(L89)、`SupplyDemand`(L109)、`ReplenishmentSuggestions`(L129)、`InventoryPredictions`(L168)、`Refresh`(L203)、`GetPrediction`(L207)、`UpdateAccuracy`(L229) | 进程内 `store map[int64]predictionRecord` + `nextID` 互斥锁；返回固定模拟值（`10`/`5`/`0.85`/`"测试商品"`/`"建议补货"`/`0.9`），无 DB 读写、无销量/库存/预约查询。 |

`response.Success` 定义见 `pkg/response/response.go:21-23`（HTTP 200、`code:200`、`success:true`）；`response.Error` 见 `pkg/response/response.go:30-32`。

---

## 3. 逐方法对照输入、输出、执行逻辑和副作用

### 3.1 `prediction_handler.go` 8 个方法逐条对照（对照 Java `controller/api/PredictionController.java` + `service/impl/PredictionServiceImpl.java`）

| # | Java 方法（输入 / 输出 / 逻辑 / 副作用） | Go 方法（输入 / 输出 / 逻辑 / 副作用） | 判定 |
|---|---|---|---|
| 1 | `predictInventoryReplenishment(Long merchantId, Long productId)`（`PredictionController.java:28-39`，`PredictionServiceImpl.java:62-85`）：`@Valid InventoryPredictionRequest`（`merchantId`/`productId` 均 `@NotNull` L156-161）；空值抛 `BusinessException("商家ID和商品ID不能为空")`(L63-65)；`productMapper.selectById`(L66)，不存在抛 `ResourceNotFoundException("商品不存在")`(L67-69)；归属校验 `product.getMerchantId()!=merchantId` 抛 `BusinessException("商品不属于该商家")`(L70-72)；`buildPrediction`(L361-424) 使用近 30 天销量 `sumSalesSince`、近 7 天/前 7 天销量、`avgDailySales=totalSales/30`、`safetyStock=lowStockThreshold?:10`、`currentStock=stock?:0`、`predictedDemand=ceil(avgDailySales*7)`（`totalSales>0 && predictedDemand==0 → 1`）、`replenishmentQuantity=max(predictedDemand+safetyStock-currentStock,0)`、优先级 1/2/3（`≤7天`/`≤14天`/其他）、`confidence=0.85?0.60`、`trend=up/down/stable`、`model="moving_average_30d"`、`validUntil=now+7天`；优先复用 `inventoryPredictionMapper` 最新持久化 ID(L75-83)。副作用：读 product/inventory_prediction 表。 | `Inventory`(L48-87)：`ShouldBindJSON` 忽略错误(L50)，`merchantId`/`productId` 默认 `1`(L51-58)；写入内存 `store[rec.ID]`，`PredictionType:"INVENTORY_REPLENISHMENT"`、`ProductName:"测试商品"`、`PredictedValue:10`、`ConfidenceLevel:0.85`、`Recommendation:"建议补货"`、`TrendData:[{"day":1,"value":10}]`、`FactorImpacts` 3 个 `{"factor":"a"/"b"/"c"}`、`Accuracy:nil`(L60-75)；响应不含 `id`/`trend`/`priority`/`validUntil`/`accuracy`(L76-86)。副作用：仅内存 map 自增。 | **偏差（模拟数据）**：无商品校验/归属校验/30 天销量计算/DB 持久化；默认 merchantId/productId=1 与 Java 的 `@NotNull` 相反；字段名与 Java `PredictionResult` 不匹配。 |
| 2 | `predictMedicalResourceDemand(Long merchantId, String resourceType)`（`PredictionController.java:41-52`，`PredictionServiceImpl.java:88-138`）：空 `merchantId` 或空白 `resourceType` 抛 `BusinessException("商家ID和资源类型不能为空")`(L89-91)；统计非 cancelled 预约数 `appointmentMapper.selectCount(...ne("cancelled"))`(L92-95)；读 `medicalScheduleMapper` 汇总 `predictedDemand`/`totalCapacity`(L96-112)；无调度或 `predictedDemand==0` 时 `ceil(appointmentCount*0.3)`；`confidence=schedules.isEmpty()?0.70:0.85`，`accuracy=0.80`，`trend=(predictedDemand>capacity && capacity>0)?"up":"stable"`，`priority=predictedDemand>capacity?1:3`，`capacity>0 && predictedDemand>capacity ? "预测需求超过当前容量，建议增加资源排班" : "当前资源容量可满足预测需求"`(L114-137)；`factorImpacts` 含「历史预约量」「资源容量」，`validUntil=now+7天`。 | `MedicalResource`(L89-107)：`merchantId` 默认 `1`，`resourceType` 默认 `"doctor"`(L92-99)；固定 `predictedValue:5`、`recommendation:"当前资源容量可满足预测需求"`(L100-106)；无 `confidenceLevel`/`accuracy`/`trend`/`priority`/`trendData`/`factorImpacts`/`validUntil`，不写 `store`。 | **偏差（模拟数据）**：容量预警分支、0.3 系数、0.70/0.85 置信度、空参校验全缺失；硬编码默认 `"doctor"`。 |
| 3 | `analyzeSupplyDemandMatch(String petBreed, String region)`（`PredictionController.java:54-65`，`PredictionServiceImpl.java:141-185`）：空白 `petBreed`/`region` 抛 `BusinessException("宠物品种和区域不能为空")`(L142-144)；先查 `supplyDemandMatchMapper`（region+petBreed），无则回退 `petSupplyDemandMapper`（`demandQuantity?:predictedDemand`、`supplyQuantity?:predictedSupply`）(L145-158)；`gap=demand-supply`，`matchRate=demand==0?0:min(supply,demand)*100/demand`（2 位 HALF_UP）；`confidence=matches.isEmpty()?0.60:0.85`，`accuracy=0.75`，`trend=gap>0?"up":gap<0?"down":"stable"`，`priority=gap>0?1:3`，`recommendation` 三分支「需求缺口 N，建议增加供给」/「供给过剩 N，建议控制新增供给」/「供需基本平衡」(L164-184)。 | `SupplyDemand`(L109-127)：`petBreed` 默认 `"dog"`、`region` 默认 `"北京"`(L112-119)；固定 `predictedValue:10`、`recommendation:"供需匹配"`(L120-126)，无 `confidenceLevel`/`accuracy`/`trend`/`priority`/`factorImpacts`。 | **偏差（模拟数据）**：无供需表查询、无缺口/匹配率计算、无空参校验；默认品种/区域硬编码。 |
| 4 | `getReplenishmentSuggestions(Long merchantId)`（`PredictionController.java:67-76`，`PredictionServiceImpl.java:188-214`）：`merchantId==null → List.of()`；按 `productMapper.selectList(merchantId)` 查商品，空则 `List.of()`；按 `InventoryPrediction` 最新记录复用 ID；每商品 `buildPrediction` + `toSuggestion`(L426-470)：`leadTime:3`、`supplierName:"默认供应商"`、`estimatedCost=price*replenishmentQuantity`、`potentialRevenue=estimatedCost`、`urgencyScore=0/90/60/30`（按补货量与优先级 1/2/3）、`daysUntilStockout=ceil(currentStock/avgDailySales)`、`recommendation="建议补货 N 件（安全库存 S）"`或`"库存充足，无需补货"`；按 `urgencyScore` 降序排序。 | `ReplenishmentSuggestions`(L129-166)：路径参数 `merchantId`，解析失败或 0 → 默认 `1`(L130-133)；每次调用 `newID()` 并写一条内存 `predictionRecord`（`PredictedValue:5`、`Accuracy:nil`）；固定返回**单元素数组** `{"id":id,"productId":1,"productName":"测试商品","currentStock":5,"predictedDemand":10,"replenishmentQuantity":5,"urgencyScore":5,"recommendation":"建议补货","confidenceLevel":0.85,"merchantId":merchantID}`(L135-165)。 | **偏差（模拟数据）**：无商品/库存/销量查询、无排序、无 `safetyStock`/`avgDailySales`/`salesTrend`/`daysUntilStockout`/`leadTime`/`supplierName`/`estimatedCost`/`potentialRevenue`；`urgencyScore` 固定 5 而非 0/90/60/30；副作用为污染内存 `store`。 |
| 5 | `getInventoryPredictions(Long merchantId, Integer days)`（`PredictionController.java:78-93`，`days` 默认 `"7"`，`PredictionServiceImpl.java:217-241`）：`merchantId==null → List.of()`；`forecastDays=(days==null||days<=0)?7:days`；优先查 `inventoryPredictionMapper` 按 `replenishmentPriority` 升序并过滤 `predictedDays<=forecastDays`；否则按商品实时 `buildPrediction` 并设置 `predictedDays=forecastDays`。 | `InventoryPredictions`(L168-201)：`merchantId` 解析失败/0 → 默认 `1`；**完全忽略 `days` 查询参数**；每次调用 `newID()` 写内存 `store`，返回单元素数组 `{"id","predictionType","merchantId","productId":1,"productName":"测试商品","predictedValue":5,"confidenceLevel":0.85,"recommendation":"建议补货"}`(L173-200)。 | **偏差**：`days` 默认值 7 与 `<=0` 回退未迁移；无 DB/实时计算；`predictedValue` 与 `ReplenishmentSuggestions` 内部记录不一致（5 vs 10）。 |
| 6 | `refreshPredictions(Long merchantId)`（`PredictionController.java:95-104`，`PredictionServiceImpl.java:267-284`）：`merchantId==null` 抛 `BusinessException("商家ID不能为空")`；`@Transactional` 先按 merchantId 删除 `inventory_prediction` 全量旧记录，再遍历该商家所有 `Product` 调 `buildPrediction`，设置 `predictionDate=now`、`validUntil=now+7天`、`predictedDays=7`、`predictionStatus=1` 并逐条 `insert`。 | `Refresh`(L203-205)：`response.Success(c,"预测数据刷新成功",nil)`；无参数解析（连 `merchantId` 路径参数都不读）、无删除/重建、无任何副作用。 | **仅签名（空桩）**：文案与 Java `ApiResponse.success("预测数据刷新成功", null)` 一致，但业务逻辑全无。 |
| 7 | `getPredictionById(Long id, String predictionType)`（`PredictionController.java:106-121`，`PredictionServiceImpl.java:287-313`）：`id`/`predictionType` 任一 null → `null`；`predictionType.trim().toLowerCase()` 含 `inventory`/`replenish` → `inventoryPredictionMapper.selectById` + `toInventoryPredictionResult`；含 `medical`/`resource` → `medicalScheduleMapper` + `toMedicalResult`；含 `supply`/`demand` → `supplyDemandMatchMapper` + `toSupplyDemandResult`；否则 `null`；Controller 对 null 返回 `ApiResponse.error(404,"预测数据不存在")`(L116-118)。 | `GetPrediction`(L207-227)：仅按 `id` 查 `h.store`（**不读必需的 `predictionType` 查询参数**）；不存在 → `response.Error(c,200,404,"预测数据不存在")`(L213)（HTTP 200 + code 404，与 Java `ApiResponse.error(404,...)` 需核对 HTTP 状态）；存在返回 `predictionType`/`merchantId`/`productId`/`productName`/`predictedValue`/`confidenceLevel`/`recommendation`/`accuracy`，无 `trend`/`priority`/`predictionDate`/`validUntil`/`trendData`/`factorImpacts`。 | **偏差**：仅能读取 `Inventory`/`ReplenishmentSuggestions`/`InventoryPredictions` 写入的内存记录；`MedicalResource`/`SupplyDemand` 未写 store 故必查不到；缺少 3 类预测表分支；错误文案一致但 HTTP 状态需验证。 |
| 8 | `updatePredictionAccuracy(Long id, String predictionType, Integer actualValue)`（`PredictionController.java:123-136`，`PredictionServiceImpl.java:317-357`）：3 参任一 null 抛 `BusinessException("预测ID、类型和实际值不能为空")`；按 `predictionType` 分 3 类表查记录（不存在抛 `"预测数据不存在"`）；库存类写 `actualDemand`、`deviationRate=calcDeviationRate(predicted,actual)`(L561-567，`predicted<=0 ? (actual==0?0:1) : |actual-predicted|/predicted`)、`predictionAccuracy=calcAccuracy(predicted,actual)`(L569-574，`100*(1-|actual-predicted|/max(max(predicted,actual),1))` 截断 2 位且 ≥0)、`predictionStatus=2`；医疗类写 `predictedDemand` 与 `utilizationRate`；供需类写 `predictionAccuracy`；未知类型抛 `"不支持的预测类型："+predictionType`；`@Transactional`。 | `UpdateAccuracy`(L229-243)：只解析 `id`，**不读 `predictionType` 与 `actualValue`**；若 `store[id]` 存在则无条件 `rec.Accuracy = 0.9`(L234)（Java 准确率为 0~100 的百分数并依赖 actualValue）；不存在 → `response.Error(c,200,404,"预测数据不存在")`（与 Java `BusinessException` 不同）；成功返回 `response.Success(c,"预测准确率更新成功",nil)`。 | **偏差（硬编码）**：`0.9` 硬编码，未实现 `calcAccuracy`/`calcDeviationRate`，无 3 类分支、无空参校验、无事务与 DB 更新。 |

### 3.2 `bi_handler.go` 104 条路由对照（对照 `controller/bi/**` 51 端点 + `controller/api/BiPredictionController.java` 6 端点等）

- **输入**：Go `BIHandler.Handle` 仅读 `c.FullPath()`、`c.Request.Method` 与 POST/PUT 的 `c.ShouldBindJSON(&body)`（L16-27）；Java 各端点有 `@RequestParam` 默认值（`refresh=false`、`metricType="revenue"`、`rankingType="shops"`、`limit=10/20`、`current=1,size=10`、`dimension="daily"/"day"`、`regionLevel="province"`、`categoryType="product"`、`userType="all"`、`category="all"`、`startDate`/`endDate`、`cronExpression` 必填等）与 `@RequestBody`/`@PathVariable`、`@PreAuthorize("hasRole('ADMIN')")`（`BiCollectionController.java:29`、`BiAnalysisController.java:21`、`BiReportController.java:43,58,67,76,86,95,104,115,126,137,152,160`）。
- **输出**：Go 恒返回 `response.Success(c,"success",map[string]any{})`（L36），即 HTTP 200 `{"code":200,"message":"success","data":{},"success":true}`；仅对 L29 关键字集合中的 POST/PUT 且空 body 返回 HTTP 500 `Required request parameter`（L30）。Java `BiReportController.exportToExcel/Pdf/Csv`（L103-133）返回 `ResponseEntity<ByteArrayResource>` 与 `Content-Disposition: attachment; filename="<URLEncoder>"`、`Content-Type: application/octet-stream|application/pdf|text/plain`，Go 对应 3 条导出路由（`router.go:2164-2166` 对应 `bi` 组 L142-144）返回空 JSON，破坏下载协议。
- **执行逻辑与副作用**：Java 侧真实逻辑仅存在于 `BiPredictionService.java`/`BiPredictionServiceImpl.java`（线性回归、趋势/置信度/建议、模型状态）与 `MerchantWeightServiceImpl.java`（MyBatis-Plus `saveOrUpdate`/`updateById` 改 `isActive`、`penaltyScore`、`penaltyReason`）；其余 Java BI 服务大多数为日志桩（见 §6）。Go 侧 `BIHandler` 无任何服务调用、无 DB/缓存/WebSocket 副作用，甚至 L20-24 的 GET「requires」分支为 `if strings.Contains(path,"requires") {}` 空实现。
- **判定**：BI/预测 104 条路由统一判 **缺失 / 仅签名**（其中 `POST /api/admin/bi/predictions/train`、`GET /api/admin/bi/predictions/model/status`、`GET /api/admin/bi/predictions/sales|demand|trend|seasonal` 对照 Java `BiPredictionController.java` 有明确算法/状态，Go 全为空 `{}`）；仅 L25-34 的参数缺失启发式属 **偏差**（用路径关键字替代 Java 的 `@RequestParam`/`@Valid` 绑定与 400 校验，且错误 HTTP 500 而非 Spring 400）。

### 3.3 `analytics_handler.go` 78 条路由对照

- **输入**：`analyticsRequiresBody`（L13-26）列出 12 条需 body 的路径：`/api/tracking/funnels/:id/steps`、`/api/tracking/events/click|page-view|search`、`/api/tracking/events`、`/api/tracking/events/batch`、`/api/analytics/charts/batch`、`/api/analytics/predictions/train`、`/api/analytics/reports/:id/schedule`、`/api/analytics/refresh/daily`、`/api/v1/segments/:id/refresh`、`/api/v1/segments/:id/users`。注意其中 `/api/tracking/funnels/:id/steps`、`:id` 与 Go 路由声明的 `:funnelId`（`router.go:2135`）、`/api/v1/segments/:id/users` 与 `router.go:2392` 的 POST 路由可能不匹配，导致启发式失效（见 §9）。缺 body → HTTP 500 `Required request parameter`（L35）。
- **输出/副作用**：其余全部 `response.Success(c,"success",map[string]any{})`（L40）。对照 Java `service/analytics/impl/*` 与 `controller/api/Analytics*Controller.java`/`controller/TrackingController.java`/`EventTrackingController.java`/`ConversionFunnelController.java`/`UserSegmentController.java`/`RecommendationController.java`：事件埋点、漏斗统计、图表缓存、预测训练、报表导出（Excel/PDF/CSV）、用户分群规则计算、推荐策略与相似度计算全无对应实现。
- **判定**：78 条路由全部 **缺失 / 仅签名**；12 条 body 启发式为 **偏差**（无字段校验、以 500 代替 400，且若干路径参数名与路由表不一致）。

---

## 4. Java 有、Go 无的功能

1. **BI 实时推送链路**：`bi/broker/BiMessageBroker.java`（广播/定向、角色过滤、10 条/秒限流 `MAX_MESSAGES_PER_SECOND=10` L31、1 秒窗口 `RateLimiter.tryAcquire` L137-153）、`bi/config/WebSocketConfig.java`（`/ws/bi` + SockJS + 心跳 25000ms；`/topic`,`/queue`,`/app`,`/user`；入/出池 10-100；`sendTimeLimit=15000`、`sendBufferSizeLimit=512*1024`、`messageSizeLimit=128*1024` L25-62）、`bi/config/BiWebSocketManager.java`（心跳超时 60000ms、清理周期 30000ms、>100 告警、≥500 拒绝连接 L16-50）、`bi/handler/BiWebSocketHandler.java`（`PING`→`PONG` L59-61、`CONNECTED` 消息 L29-30）、`bi/interceptor/BiAuthInterceptor.java`（`Bearer ` 或 `?token=` JWT 握手校验，写 `username`/`role`/`authenticated` L24-64）、`bi/schedule/BiPushSchedule.java`（5s 指标、10s 区域、30s 排行、阈值告警 L55-268）、`bi/service/impl/BiPushServiceImpl.java`（按 `CRITICAL`/`WARNING`/`INFO` 路由 `/topic/alerts/*`，`CRITICAL` 额外发 `/queue/admin/alerts` 且 `roleFilter="ADMIN"` L39-50）。Go 无 WebSocket/STOMP/推送/心跳实现（`internal/api/handler/ws_handler.go` 不属本模块）。
2. **BI 定时调度**：`config/BiScheduledTasks.java` 9 个定时任务（5s 实时指标、10s 告警、10min 区域聚合、30min 区域异常、1h 清理、cron `0 0 1 * * ?` 日报、`0 0 2 * * 1` 周报、`0 0 3 1 * ?` 月报、5min 数据聚合）；`schedule/BiCollectionSchedule.java` 4 个任务（cron `0 0 2 * * ?` 每日采集6域、`0 0 3 * * 0` 周清洗 `bi_data_warehouse`、`0 0 4 1 * ?` 月清洗 `bi_monthly_summary`、每小时状态检查）。Go 无任何 cron 注册。
3. **BI 预测算法**：`BiPredictionService.java`/`BiPredictionServiceImpl.java` 的 `generateHistoricalSalesData`(L205-228)、`performLinearRegression`(L233-273，斜率/截距/R²/下周期预测，<2 点抛 `"数据点不足，无法进行回归分析"`)、`calculateTrend`(L278-283，`slope>50 STRONG_UPWARD`、`>0 UPWARD`、`>-50 DOWNWARD`、`else STRONG_DOWNWARD`)、`calculateConfidenceLevel`(L288-290 `rSquared*100`)、`generateSalesRecommendation`(L295-305)、`generateDemandData`(L310-336，service 0.6/product 0.4，east 0.35/south 0.25/west 0.20/north 0.20)、`evaluateDemandLevel`(L348-353 `>10000 HIGH`、`>5000 MEDIUM`)、`generateMarketTrendData`(L371-404)、`generateSeasonalFluctuationData`(L409-439，固定月度指数 0.8~1.4、旺季「7-8 月」、淡季「1-2 月」)、`trainMachineLearningModel`(L159-187，`Thread.sleep(2000)`、置 `modelTrained=true`)、`getModelStatus`(L190-198，`modelType="Linear Regression"`、`features=[time,season,promotion,price]`、`accuracy=modelTrained?0.85:0.0`)。
4. **BI 分析 SQL 与商家权重持久化**：`src/main/resources/mapper/bi/*.xml` 5 个 XML 的真实分析 SQL（如 `BiProductAnalysisMapper.xml:85-91` 成本按 `price*0.6`；`BiProductAnalysisMapper.xml:114-131` ABC 分类用 `PERCENTILE_CONT(0.8/0.5)`；`BiMultiDimensionAnalysisMapper.xml:119-130` 新/近/老用户分组）；`MerchantWeightServiceImpl.java` 的 `updateMerchantWeight`/`demoteMerchant`/`restoreMerchant` 落库（`penaltyScore`、`penaltyReason`、`isActive`）。
5. **Java 预测核心计算**：`PredictionServiceImpl.java` 的 30 天移动平均、7 天预测、安全库存/补货量、优先级 1/2/3、urgency 0/90/60/30、医疗资源 `ceil(appointmentCount*0.3)` 与容量比较、供需缺口与匹配率、`calcAccuracy`/`calcDeviationRate`、`@Transactional refreshPredictions`。
6. **Analytics 全部服务**：事件埋点、漏斗、图表/仪表盘、报表生成与 Excel/PDF/CSV 导出、统计刷新、用户分群、推荐策略。

---

## 5. 只实现接口/路由但没有真实业务逻辑的情况

| Go 文件:行号 | 路由/方法 | 返回内容 |
|---|---|---|
| `internal/api/handler/bi_handler.go:36` | 104 条 `biHandler.Handle` 路由（`router.go:2023-2133`） | `response.Success(c,"success",map[string]any{})` → HTTP 200 `{"code":200,"message":"success","data":{},"success":true}`；参数缺失分支 L30 返回 HTTP 500 `{"code":500,"message":"Required request parameter","data":null,"success":false}` |
| `internal/api/handler/analytics_handler.go:40` | 78 条 `analyticsHandler.Handle` 路由（`router.go:2134-2218`） | `response.Success(c,"success",map[string]any{})`；名单内缺 body L35 返回 HTTP 500 `Required request parameter` |
| `internal/api/handler/prediction_handler.go:203-205` | `POST /api/v1/predictions/refresh/:merchantId` | `response.Success(c,"预测数据刷新成功",nil)`（空桩，不读 `merchantId`） |
| `internal/api/handler/prediction_handler.go:89-107` | `POST /api/v1/predictions/medical-resource` | 固定 `predictedValue:5`、`recommendation:"当前资源容量可满足预测需求"` |
| `internal/api/handler/prediction_handler.go:109-127` | `POST /api/v1/predictions/supply-demand` | 固定 `predictedValue:10`、`recommendation:"供需匹配"` |
| `internal/api/handler/prediction_handler.go:48-87,129-201` | `Inventory`、`ReplenishmentSuggestions`、`InventoryPredictions` | 固定 `10`/`5`/`0.85`/`"测试商品"`/`"建议补货"`，仅写内存 `store` |
| `internal/api/handler/prediction_handler.go:229-243` | `PUT /api/v1/predictions/prediction/:id/accuracy` | 固定 `Accuracy=0.9` 或 `response.Error(c,200,404,"预测数据不存在")` |

（Java 侧对应服务多数亦为日志桩，见 §6；但 Java `BiPredictionService`、`PredictionServiceImpl`、`MerchantWeightServiceImpl` 具备真实计算/持久化。）

---

## 6. 空函数、TODO、默认返回、硬编码、模拟数据和未完成分支

**Go 侧**
- `bi_handler.go:20-24`：GET 分支 `if strings.Contains(path, "requires") {}` 是空分支（无操作）。
- `bi_handler.go:29`：路径关键字列表硬编码 12 个片段；L30 错误文案硬编码 `"Required request parameter"`。
- `bi_handler.go:36`、`analytics_handler.go:40`：全路由默认返回空 map。
- `analytics_handler.go:13-26`：12 条硬编码路径名单，无业务校验。
- `prediction_handler.go:51-58,92-99,112-119,130-133,169-172`：硬编码默认 `merchantId=1`、`productId=1`、`resourceType="doctor"`、`petBreed="dog"`、`region="北京"`。
- `prediction_handler.go:65-70,100-106,120-126,135-146,148-160,175-187,234`：硬编码模拟数据 `"测试商品"`、`PredictedValue 10/5`、`ConfidenceLevel 0.85`、`Accuracy=0.9`、`TrendData:[{"day":1,"value":10}]`、`FactorImpacts:["a","b","c"]`、`currentStock=5`、`urgencyScore=5`、`recommendation:"建议补货"`。
- `prediction_handler.go:203-205`：`Refresh` 空函数。
- `prediction_handler.go:50,91,111`：`_ = c.ShouldBindJSON(&body)` 显式吞掉绑定错误。

**Java 侧（作为基线，说明迁移目标本身含大量桩）**
- `BiReportController.java:180-181`：`// TODO: 从 ScheduledTaskService 获取定时任务列表`，`return new ArrayList<>()`。
- `BiDashboardServiceImpl.java:18-50`：5 个方法全返回 `new HashMap<>()`（`getOverviewData` 固定 4 个 0 值 L21-24）。
- `BiMarketingAnalysisServiceImpl.java`、`BiMultiDimensionAnalysisServiceImpl.java`、`BiProductAnalysisServiceImpl.java`、`BiShopAnalysisServiceImpl.java`、`BiUserAnalysisServiceImpl.java`：全部方法仅 `log.info` + `return new HashMap<>()`（如 `BiProductAnalysisServiceImpl.java:18-51`）。
- `BiAlertServiceImpl.java:23-82`、`BiCollectionServiceImpl.java:24-111`、`BiReportServiceImpl.java:25-88`：仅日志 + `new Page<>()`/`List.of()`/`new BiAlertRule()`/`new byte[0]`/`""`，仅 `deleteAlertRule`/`deleteCollectionTask`/`deleteReport` 调 `removeById`。
- `service/prediction/impl/InventoryPredictionServiceImpl.java:19-94`、`MedicalResourceServiceImpl.java:18-87`、`PetSupplyDemandServiceImpl.java:18-82`：全部 41 方法恒 `return ApiResponse.success(null)`。
- `BiPredictionService.java:444-471`：`loadHistoricalData`/`performFeatureEngineering`/`trainLinearRegressionModel`/`evaluateModel` 仅 `log.info` 空实现；`trainMachineLearningModel` L164 `Thread.sleep(2000)` 模拟训练。
- `config/BiScheduledTasks.java:131-139`：`cleanupExpiredData` 仅打日志；`schedule/BiCollectionSchedule.java:128-139`：`hourlyStatusCheckTask` 仅注释与空 try 块；`service/analytics/impl/AnalyticsPredictionServiceImpl.java`、`AnalyticsChartServiceImpl.java`、`AnalyticsReportServiceImpl.java`、`RecommendationServiceImpl.java`、`UserSegmentServiceImpl.java` 多数方法返回固定空 DTO/列表（例如 `AnalyticsEventServiceImpl.java:18-95`）。

---

## 7. Java 特殊业务判断、默认值、边界条件是否完整迁移（逐条）

| # | Java 条件/默认值/边界 | Go 现状 | 判定 |
|---|---|---|---|
| 1 | `BiDashboardController.java:31` `refresh=false`；`:55` `metricType="revenue"`；`:73` `rankingType="shops"`；`:76` `limit=10`；`:93` `limit=20` | Go `biHandler.Handle` 不解析任何 query 参数 | 未迁移 |
| 2 | `BiAnalysisController.java:50` `dimension="daily"`；`:107` `limit=10`；`:188` `category="all"`；`:197,206` `limit=10`；`:272` `dimension="day"`；`:287` `regionLevel="province"`；`:298` `categoryType="product"`；`:309` `userType="all"`；`:320,333` `dimensions/metrics/filters` 列表 | 不解析 query/body；`POST .../drill-down` 仅查空 body | 未迁移 |
| 3 | `BiCollectionController.java:77-78,110-111` `current=1,size=10`；`@DateTimeFormat(ISO.DATE_TIME)` 时间范围；`collectionType` 枚举 `user/merchant/product/order/service/marketing`(L41)；`@PreAuthorize("hasRole('ADMIN')")`(L29) | Go 仅 `router.go:2023` 通用 JWT + RoleByPath；`collection/manual` 不校验 `collectionType`，`logs`/`tasks` 不分页 | 未迁移 |
| 4 | `BiReportController.java:45-46` `current=1,size=10`；`:163` `cronExpression` 必填；`:168-177` 设置 `Content-Disposition`/`Content-Type`/`Content-Length` 下载头；`:143-145` `shareUrl="/api/admin/bi/reports/shared/"+id+"?token="+shareToken` | Go 固定空 `{}`；无下载头、无分享 token | 未迁移 |
| 5 | `BiReportController.java:180-181` `getScheduledReports` 恒空列表（Java TODO） | Go 恒空 `{}` | 结果形状不同（Java `[]` vs Go `{}`） |
| 6 | `PredictionController.java:157,160` `merchantId`/`productId` `@NotNull`，缺失抛校验异常 | `prediction_handler.go:51-58` 默认 `1` | 相反行为 |
| 7 | `PredictionServiceImpl.java:63-72` 空参数/商品不存在/商品非本商家 3 类异常文案 | `prediction_handler.go:48-87` 无校验，恒 200 | 未迁移 |
| 8 | `PredictionServiceImpl.java:38-41,361-424` `HISTORY_DAYS=30`、`FORECAST_DAYS=7`、`DEFAULT_LOW_STOCK_THRESHOLD=10`、`DEFAULT_CONFIDENCE=0.85`（无销量时 0.60）、`avgDailySales=totalSales/30`、`predictedDemand=ceil(avg*7)`、`totalSales>0 && predictedDemand==0 → 1`、`replenishmentQuantity=max(pred+safety-current,0)` | 固定 `PredictedValue:10`/`5`、`ConfidenceLevel:0.85` | 未迁移 |
| 9 | `PredictionServiceImpl.java:387-396` 优先级：补货量 0 → 3；缺货天数 ≤7 → 1；≤14 → 2；其他 → 3；`:451-461` `urgencyScore` 0/90/60/30；`:466-468` 建议文案含补货量与安全库存 | `urgencyScore:5`、`"建议补货"`，无优先级/缺货天数 | 未迁移 |
| 10 | `PredictionServiceImpl.java:217-221` `days` 默认 7 且 `<=0` 回退 7；`:227-229` 过滤 `predictedDays<=forecastDays` | `InventoryPredictions` 忽略 `days` | 未迁移 |
| 11 | `PredictionServiceImpl.java:89-128` 医疗：`ceil(appointmentCount*0.3)`、`confidence=0.70/0.85`、`accuracy=0.80`、`capacity>0 && predictedDemand>capacity` 才建议增加排班、`priority=1/3` | 固定 `predictedValue:5`、固定「当前资源容量可满足预测需求」 | 未迁移 |
| 12 | `PredictionServiceImpl.java:142-183` 供需：`matchRate=demand==0?0:min(supply,demand)*100/demand`、三分支建议与 `trend`/`priority` | 固定 `predictedValue:10`、固定「供需匹配」 | 未迁移 |
| 13 | `PredictionServiceImpl.java:317-357,561-574` 准确率：`base=max(max(predicted,actual),1)`、`100*(1-|actual-predicted|/base)` 保留 2 位且 ≥0；`deviationRate` 在 `predicted<=0` 时 `actual==0?0:1`；未知类型抛 `"不支持的预测类型："` | `UpdateAccuracy` 硬编码 `Accuracy=0.9`，不读 `predictionType`/`actualValue` | 未迁移 |
| 14 | `BiPredictionService.java:223` `period` 步进 `day→1天 / week→7天 / else→30天`；`:235-237` `<2` 点抛 `"数据点不足，无法进行回归分析"`；`:269` `rSquared=Math.max(0,rSquared)`；`:278-290` 趋势阈值 ±50、置信度 `rSquared*100`；`:348-353` 需求等级 >10000 HIGH / >5000 MEDIUM；`:414-426` 月度指数与旺季 7-8 月；`:196` `accuracy=modelTrained?0.85:0.0` | `biHandler.Handle` 对应 6 条预测路由全返回空 `{}` | 未迁移 |
| 15 | `bi/broker/BiMessageBroker.java:31,139-153` 10 条/秒/会话限流，1 秒窗口复位；`BiWebSocketManager.java:16,18,40,50` 心跳 60000ms、清理 30000ms、>100 告警、≥500 拒绝；`BiPushSchedule.java:238,254` `todayAppointments>100`/`todayOrders>200` 告警阈值；`BiPushServiceImpl.java:39-50` 告警级别路由 + CRITICAL 管理员定向 | Go 无 WebSocket/推送/定时/阈值 | 未迁移 |

---

## 8. 原有业务功能是否被合并、拆分或改变

1. **拆分与迁移错位**：Java `controller/bi/**` 的分析接口（`/api/admin/bi/analysis/**`）进入 Go `bi` 组（`router.go:2023-2133`），而 Java `controller/api/Analytics*Controller.java` 与 `TrackingController.java` 等分析/埋点接口进入 Go `analytics` 组（`router.go:2134-2218`）；两个 Go handler 都是同一类空返回桩，但 Java 侧分属不同服务包（`service/bi/impl/Bi*AnalysisServiceImpl` vs `service/analytics/impl/*`），迁移时未映射服务边界。
2. **预测接口三分**：Java 同名 `/api/admin/bi/predictions/*`（`BiPredictionController`）落入 `biHandler`；Java `/api/v1/predictions/*`（`PredictionController`）落入独立的 `predictionHandler`；Java `/api/analytics/predictions/*`（`AnalyticsPredictionController`）落入 `analyticsHandler`。三者互不相通：例如 `predictionHandler` 的 `store` 无法被 `biHandler`/`analyticsHandler` 读取，反之亦然。
3. **Java 两套重复 BI 预测实现被同时保留**：`BiPredictionService.java` 与 `BiPredictionServiceImpl.java` 同为实现 `com.petshop.service.bi.BiPredictionService` 的 `@Service`（Spring 存在 bean 名冲突风险），Go 侧完全未落地任一实现。
4. **报表导出协议改变**：Java `BiReportController` 导出返回二进制流 + `Content-Disposition` 下载头；Go `biHandler.Handle` 对应路由返回 JSON 空对象。
5. **权限粒度改变**：Java `BiCollectionController`/`BiAnalysisController`/`BiReportController` 方法级 `@PreAuthorize("hasRole('ADMIN')")`；Go 仅 `router.go:2024-2025` 的 `JWTAuth` + `RoleByPath()`，无方法级 ADMIN 断言。
6. **缓存/定时任务缺失**：Java `BiCacheServiceImpl` 的 8 个缓存方法与 `BiScheduledTasks`/`BiCollectionSchedule` 的 13 个定时任务在 Go 无对应。

---

## 9. Go 中是否存在功能重复或调用链断裂

1. **调用链断裂（无 service 层）**：`bi_handler.go`、`analytics_handler.go`、`prediction_handler.go` 均不 import `internal/service` 或 `internal/repository`，`cmd/server/main.go` 也未为 BI/Analytics/Prediction 注入任何服务，路由 → handler 即终止，无落库/计算/推送链路。
2. **路径参数名不一致导致启发式断裂**：`analytics_handler.go:14` 的 key 为 `/api/tracking/funnels/:id/steps`，而 `router.go:2135` 声明为 `/api/tracking/funnels/:funnelId/steps`（Go `c.FullPath()` 返回路由模板 `:funnelId`），该条 body 校验永不命中；L24-25 的 `/api/v1/segments/:id/refresh`、`/api/v1/segments/:id/users` 与 `router.go:2397,2392` 的 `:id` 一致，可命中；`bi_handler.go:29` 的 `collection/create`、`collection/update` 与 `router.go:2148-2151` 的实际路径 `/api/admin/bi/collection/tasks` 及 `/tasks/:id` 不匹配，永不命中。
3. **预测内部状态重复且不自洽**：`ReplenishmentSuggestions`(L135-165) 与 `InventoryPredictions`(L175-200) 写入 `store` 的 `PredictedValue` 分别为 `5`（补货量语义）与 `5`，但响应中 `predictedDemand` 为 `10`、`replenishmentQuantity` 为 `5`；`Inventory`(L66) 的 `PredictedValue` 为 `10`。`GetPrediction` 读取的 `productName` 永远是 `"测试商品"`，`accuracy` 只在 `UpdateAccuracy` 后变为 `0.9`；`MedicalResource`/`SupplyDemand` 不写 `store`，因此 `GET /prediction/:id` 对这两类预测永远 404。
4. **路由注册与重复**：`bi` 组注释为 `// ---- Workflow module ----`（`router.go:2023`）、`analytics` 组为 `// ---- Analytics module ----`（`router.go:2134`）、`openapi` 组注释 `// ---- Risk module ----`（`router.go:2454`），注释与模块不一致但无重复路由；`bi` 组 L85-90 的 6 条预测路由与 `pred` 组 L642-656 的 8 条预测路由路径前缀不同，不构成冲突，但功能上重复「预测」语义且实现割裂。
5. **`bi_handler.go` 与 `analytics_handler.go` 功能重复**：两个 handler 均为「缺 body → 500 + 空 map」逻辑，仅名单不同，可合并；未造成调用链断裂，但属于同一桩逻辑的复制。

---

## 10. 待验证映射（标记「待验证」并说明原因）

1. **待验证**：Go `router.go:2023-2133` 的 104 条 `/api/admin/bi/**` 路由与 Java 51 条 `controller/bi/**` 端点 + `BiPredictionController` 6 端点 + 其他 BI 控制器（如 `controller/api/MerchantWeight*`）的 1:1 映射。原因：Go 路由表含 alert-actions、alerts/rules、realtime、recommendations、regions、merchants/weights 等目录，对应 Java 控制器散落在 `controller/api/` 与 `controller/bi/`，需按完整类名逐一确认（本次仅核对清单指定范围与已定位的关联控制器）。
2. **待验证**：Go `analytics` 组 78 条路由与 Java `controller/api/Analytics*Controller.java`、`TrackingController.java`、`EventTrackingController.java`、`ConversionFunnelController.java`、`UserSegmentController.java`、`RecommendationController.java` 的逐端点对齐。原因：`/api/v1/segments/*` 与 `/api/analytics/*` 在 Java 侧分属不同包，且 Go `analytics_handler.go` 的路径名单含 `:id` 与 `:funnelId` 不一致（§9）。
3. **待验证**：Java `ApiResponse.error(404, "预测数据不存在")` 的实际 HTTP 状态码 vs Go `response.Error(c,200,404,"预测数据不存在")`（HTTP 200 + body code 404）。原因：需读取 `dto/ApiResponse.java` 及 Spring 全局异常处理确认，Go 侧明确写死 HTTP 200。
4. **待验证**：`BiPredictionService.java` 与 `BiPredictionServiceImpl.java` 两个 `@Service` bean 在 Java 启动时实际注入哪一个（Spring bean 名冲突）。原因：静态源码无法确认运行时注入结果，但两文件除类名外逻辑完全一致，不影响迁移结论。
5. **待验证**：`src/main/resources/mapper/bi/*.xml` 的 5 个 Mapper XML 是否有 Java Mapper 接口被其他包（如 `mapper/Bi*AnalysisMapper.java`）注入使用。原因：本模块 5 个 `Bi*AnalysisServiceImpl` 未注入 Mapper，但 XML 可能存在跨包调用，需运行时/SQL 追踪确认。

---

## 模块结论

- **Java 方法总数**：402（51 个 `controller/bi/**` 端点 + 313 个 `service/{bi,analytics,prediction}/**` 方法 + 37 个 `bi/**` 方法 + 9 个 `config/BiScheduledTasks.java` + 4 个 `schedule/BiCollectionSchedule.java`；关联对照控制器另有 87 端点、`PredictionServiceImpl` 20 方法）。其中 Java 自身具真实计算/持久化的核心方法约 60 个（`BiPredictionService(Impl)` 21×2 为重复实现、`PredictionServiceImpl` 20、`MerchantWeightServiceImpl` 5、`BiPushSchedule`/`BiMessageBroker`/`BiWebSocket*` 等推送链路），其余多为日志桩。
- **Go 真实实现方法数**：**0 / 402**。Go 3 个 handler 共 12 个函数（`New*Handler` 3 + `Handle` 2 + `prediction_handler` 8 业务方法 + `newID` 1），其中 182 条路由为固定空返回，8 个预测方法为硬编码内存模拟桩，无任何真实算法、DB、缓存或推送实现。
- **迁移状态**：**未迁移（仅路由骨架 + 固定返回 / 模拟桩）**。

### P0 缺陷清单
1. `bi_handler.go:36` 104 条 BI 路由全部空 `{}`，`BiPredictionController` 6 条算法/模型状态接口与 `BiAnalysisController` 27 条分析接口完全无实现。
2. `analytics_handler.go:40` 78 条分析/埋点/分群/报表路由全部空 `{}`，事件写入与漏斗/统计无落库。
3. `prediction_handler.go:48-243` 8 条预测接口全为硬编码模拟值，缺失 Java `PredictionServiceImpl` 的库存/医疗/供需计算、商品归属校验、事务刷新与准确率公式。
4. `bi/**` 实时推送链路（WebSocket/STOMP/JWT 握手/限流/5s-30s 推送/告警阈值 100/200）与 `BiScheduledTasks`/`BiCollectionSchedule` 13 个定时任务在 Go 完全缺失。
5. `BiReportController` 3 条导出路由在 Go 返回 JSON 空对象而非二进制下载流与 `Content-Disposition` 头。

### P1 缺陷清单
1. `bi_handler.go:20-24` 空 GET 分支与 `bi_handler.go:29` / `analytics_handler.go:13-26` 硬编码路径名单；`:id` vs `:funnelId`、`collection/create` vs `collection/tasks` 不匹配导致部分参数校验永不生效。
2. 参数校验以 HTTP 500 `Required request parameter` 代替 Java `@RequestParam`/`@Valid`/`@NotNull` 的 400 校验；缺失 `@PreAuthorize("hasRole('ADMIN')")` 方法级权限。
3. `prediction_handler.go:51-58,92-99,112-119,130-133,169-172` 硬编码默认 `merchantId=1`/`productId=1`/`resourceType="doctor"`/`petBreed="dog"`/`region="北京"`，与 Java 必填校验相反；`Refresh`(L203-205) 空实现；`UpdateAccuracy`(L229-243) 硬编码 `0.9` 且忽略 `predictionType`/`actualValue`。
4. `prediction_handler.go` 与 `biHandler`/`analyticsHandler` 预测状态割裂，`MedicalResource`/`SupplyDemand` 结果未入 `store` 导致 `GetPrediction` 恒 404；相同响应字段语义不一致（`predictedValue` 5 vs `predictedDemand` 10）。
5. `MerchantWeightServiceImpl` 的权重/降权/恢复持久化及 `resources/mapper/bi/*.xml` 的 5 个分析 SQL 未在 Go 对应实现（Java 侧 Mapper 调用关系见 §10 待验证）。
