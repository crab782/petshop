# bi（商业智能）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/bi-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

## 1. 范围与口径

- 本模块接口数：**104**（来自接口清单；相同 URL 不同 Method 分行；多路径映射分行）。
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
| 接口数 | 104 |
| 有数据库读取的接口 | 15 |
| 有数据库写入（INSERT/UPDATE/DELETE）的接口 | 7 |
| 调用链带 @Transactional 的接口 | 0 |
| 调用链带缓存注解/缓存访问的接口 | 0 |
| 有第三方 HTTP/SDK 调用的接口 | 0 |
| 有事件发布/消息/WebSocket 推送的接口 | 0 |
| 调用链分析失败的接口 | 0 |

## 3. 接口调用链索引

| # | 接口 | Controller.方法 | 调用链摘要 | 数据表 | 事务 | 副作用 | 待确认项数 |
|---:|---|---|---|---|---|---|---:|
| 1 | `GET /api/admin/bi/analysis/users` | `BiAnalysisController.getUserBehaviorAnalysis` | BiAnalysisController.getUserBehaviorAnalysis → BiUserAnalysisServiceImpl.getUserBehaviorAnalysis | — | — | — | 1 |
| 2 | `GET /api/admin/bi/analysis/users/path/{userId}` | `BiAnalysisController.getUserPathAnalysis` | BiAnalysisController.getUserPathAnalysis → BiUserAnalysisServiceImpl.getUserPathAnalysis | — | — | — | 1 |
| 3 | `GET /api/admin/bi/analysis/users/retention` | `BiAnalysisController.getUserRetentionAnalysis` | BiAnalysisController.getUserRetentionAnalysis → BiUserAnalysisServiceImpl.getUserRetentionAnalysis | — | — | — | 1 |
| 4 | `GET /api/admin/bi/analysis/users/conversion-funnel` | `BiAnalysisController.getUserConversionFunnel` | BiAnalysisController.getUserConversionFunnel → BiUserAnalysisServiceImpl.getUserConversionFunnel | — | — | — | 1 |
| 5 | `GET /api/admin/bi/analysis/users/profile/{userId}` | `BiAnalysisController.getUserProfile` | BiAnalysisController.getUserProfile → BiUserAnalysisServiceImpl.getUserProfile | — | — | — | 1 |
| 6 | `GET /api/admin/bi/analysis/shops/activity` | `BiAnalysisController.getShopActivityAnalysis` | BiAnalysisController.getShopActivityAnalysis → BiShopAnalysisServiceImpl.getShopActivityAnalysis | — | — | — | 1 |
| 7 | `GET /api/admin/bi/analysis/shops/ranking` | `BiAnalysisController.getSalesRanking` | BiAnalysisController.getSalesRanking → BiShopAnalysisServiceImpl.getSalesRanking | — | — | — | 1 |
| 8 | `GET /api/admin/bi/analysis/shops/quality/{merchantId}` | `BiAnalysisController.getServiceQualityAnalysis` | BiAnalysisController.getServiceQualityAnalysis → BiShopAnalysisServiceImpl.getServiceQualityAnalysis | — | — | — | 1 |
| 9 | `GET /api/admin/bi/analysis/shops/health/{merchantId}` | `BiAnalysisController.getShopHealthScore` | BiAnalysisController.getShopHealthScore → BiShopAnalysisServiceImpl.getShopHealthScore | — | — | — | 1 |
| 10 | `GET /api/admin/bi/analysis/shops/compare` | `BiAnalysisController.compareShops` | BiAnalysisController.compareShops → BiShopAnalysisServiceImpl.compareShops | — | — | — | 1 |
| 11 | `GET /api/admin/bi/analysis/products/sales-trend/{productId}` | `BiAnalysisController.getSalesTrendAnalysis` | BiAnalysisController.getSalesTrendAnalysis → BiProductAnalysisServiceImpl.getSalesTrendAnalysis | — | — | — | 1 |
| 12 | `GET /api/admin/bi/analysis/products/inventory-turnover` | `BiAnalysisController.getInventoryTurnoverAnalysis` | BiAnalysisController.getInventoryTurnoverAnalysis → BiProductAnalysisServiceImpl.getInventoryTurnoverAnalysis | — | — | — | 1 |
| 13 | `GET /api/admin/bi/analysis/products/profit/{productId}` | `BiAnalysisController.getProfitAnalysis` | BiAnalysisController.getProfitAnalysis → BiProductAnalysisServiceImpl.getProfitAnalysis | — | — | — | 1 |
| 14 | `GET /api/admin/bi/analysis/products/abc-classification` | `BiAnalysisController.getAbcClassification` | BiAnalysisController.getAbcClassification → BiProductAnalysisServiceImpl.getAbcClassification | — | — | — | 1 |
| 15 | `GET /api/admin/bi/analysis/products/hot-selling` | `BiAnalysisController.getHotSellingProducts` | BiAnalysisController.getHotSellingProducts → BiProductAnalysisServiceImpl.getHotSellingProducts | — | — | — | 1 |
| 16 | `GET /api/admin/bi/analysis/products/slow-moving` | `BiAnalysisController.getSlowMovingProducts` | BiAnalysisController.getSlowMovingProducts → BiProductAnalysisServiceImpl.getSlowMovingProducts | — | — | — | 1 |
| 17 | `GET /api/admin/bi/analysis/marketing/campaign/{campaignId}` | `BiAnalysisController.getCampaignParticipation` | BiAnalysisController.getCampaignParticipation → BiMarketingAnalysisServiceImpl.getCampaignParticipation | — | — | — | 1 |
| 18 | `GET /api/admin/bi/analysis/marketing/conversion/{campaignId}` | `BiAnalysisController.getConversionRateAnalysis` | BiAnalysisController.getConversionRateAnalysis → BiMarketingAnalysisServiceImpl.getConversionRateAnalysis | — | — | — | 1 |
| 19 | `GET /api/admin/bi/analysis/marketing/roi/{campaignId}` | `BiAnalysisController.getRoiAnalysis` | BiAnalysisController.getRoiAnalysis → BiMarketingAnalysisServiceImpl.getRoiAnalysis | — | — | — | 1 |
| 20 | `GET /api/admin/bi/analysis/marketing/campaigns/compare` | `BiAnalysisController.compareCampaigns` | BiAnalysisController.compareCampaigns → BiMarketingAnalysisServiceImpl.compareCampaigns | — | — | — | 1 |
| 21 | `GET /api/admin/bi/analysis/marketing/channel/{channel}` | `BiAnalysisController.getChannelEffectivenessAnalysis` | BiAnalysisController.getChannelEffectivenessAnalysis → BiMarketingAnalysisServiceImpl.getChannelEffectivenessAnalysis | — | — | — | 1 |
| 22 | `GET /api/admin/bi/analysis/multi-dimension/time` | `BiAnalysisController.analyzeByTimeDimension` | BiAnalysisController.analyzeByTimeDimension → BiMultiDimensionAnalysisServiceImpl.analyzeByTimeDimension | — | — | — | 1 |
| 23 | `GET /api/admin/bi/analysis/multi-dimension/region` | `BiAnalysisController.analyzeByRegionDimension` | BiAnalysisController.analyzeByRegionDimension → BiMultiDimensionAnalysisServiceImpl.analyzeByRegionDimension | — | — | — | 1 |
| 24 | `GET /api/admin/bi/analysis/multi-dimension/category` | `BiAnalysisController.analyzeByCategoryDimension` | BiAnalysisController.analyzeByCategoryDimension → BiMultiDimensionAnalysisServiceImpl.analyzeByCategoryDimension | — | — | — | 1 |
| 25 | `GET /api/admin/bi/analysis/multi-dimension/user` | `BiAnalysisController.analyzeByUserDimension` | BiAnalysisController.analyzeByUserDimension → BiMultiDimensionAnalysisServiceImpl.analyzeByUserDimension | — | — | — | 1 |
| 26 | `GET /api/admin/bi/analysis/multi-dimension/custom` | `BiAnalysisController.customDimensionAnalysis` | BiAnalysisController.customDimensionAnalysis → BiMultiDimensionAnalysisServiceImpl.customDimensionAnalysis | — | — | — | 1 |
| 27 | `POST /api/admin/bi/analysis/multi-dimension/drill-down` | `BiAnalysisController.drillDown` | BiAnalysisController.drillDown → BiMultiDimensionAnalysisServiceImpl.drillDown | — | — | — | 1 |
| 28 | `POST /api/admin/bi/collection/manual` | `BiCollectionController.manualTriggerCollection` | BiCollectionController.manualTriggerCollection → BiCollectionServiceImpl.manualTriggerCollection | — | — | — | 1 |
| 29 | `GET /api/admin/bi/collection/logs` | `BiCollectionController.getCollectionLogs` | BiCollectionController.getCollectionLogs → BiCollectionServiceImpl.getCollectionLogs | — | — | — | 1 |
| 30 | `GET /api/admin/bi/collection/tasks` | `BiCollectionController.getCollectionTasks` | BiCollectionController.getCollectionTasks → BiCollectionServiceImpl.getCollectionTasks | — | — | — | 1 |
| 31 | `POST /api/admin/bi/collection/tasks` | `BiCollectionController.createCollectionTask` | BiCollectionController.createCollectionTask → BiCollectionServiceImpl.createCollectionTask | — | — | — | 1 |
| 32 | `PUT /api/admin/bi/collection/tasks/{id}` | `BiCollectionController.updateCollectionTask` | BiCollectionController.updateCollectionTask → BiCollectionServiceImpl.updateCollectionTask | — | — | — | 1 |
| 33 | `DELETE /api/admin/bi/collection/tasks/{id}` | `BiCollectionController.deleteCollectionTask` | BiCollectionController.deleteCollectionTask → BiCollectionServiceImpl.deleteCollectionTask → BaseMapper.deleteById[DELETE] | bi_collection_task | — | DB写 | 1 |
| 34 | `POST /api/admin/bi/collection/tasks/{id}/execute` | `BiCollectionController.executeCollectionTask` | BiCollectionController.executeCollectionTask → BiCollectionServiceImpl.executeCollectionTask | — | — | — | 1 |
| 35 | `GET /api/admin/bi/dashboard/overview` | `BiDashboardController.getOverview` | BiDashboardController.getOverview → BiDashboardServiceImpl.getOverviewData | — | — | — | 1 |
| 36 | `GET /api/admin/bi/dashboard/trends` | `BiDashboardController.getTrends` | BiDashboardController.getTrends → BiDashboardServiceImpl.getTrendData | — | — | — | 1 |
| 37 | `GET /api/admin/bi/dashboard/rankings` | `BiDashboardController.getRankings` | BiDashboardController.getRankings → BiDashboardServiceImpl.getRankingData | — | — | — | 1 |
| 38 | `GET /api/admin/bi/dashboard/alerts` | `BiDashboardController.getAlerts` | BiDashboardController.getAlerts → BiDashboardServiceImpl.getAlertData | — | — | — | 1 |
| 39 | `GET /api/admin/bi/dashboard/realtime` | `BiDashboardController.getRealtime` | BiDashboardController.getRealtime → BiDashboardServiceImpl.getRealtimeData | — | — | — | 1 |
| 40 | `GET /api/admin/bi/reports` | `BiReportController.getReports` | BiReportController.getReports → BiReportServiceImpl.getReports | — | — | — | 1 |
| 41 | `GET /api/admin/bi/reports/{id}` | `BiReportController.getReportById` | BiReportController.getReportById → BiReportServiceImpl.getReportById → BaseMapper.selectById[READ] | bi_report | — | DB读 | 1 |
| 42 | `POST /api/admin/bi/reports` | `BiReportController.createReport` | BiReportController.createReport → BiReportServiceImpl.createReport | — | — | — | 1 |
| 43 | `PUT /api/admin/bi/reports/{id}` | `BiReportController.updateReport` | BiReportController.updateReport → BiReportServiceImpl.updateReport | — | — | — | 1 |
| 44 | `DELETE /api/admin/bi/reports/{id}` | `BiReportController.deleteReport` | BiReportController.deleteReport → BiReportServiceImpl.deleteReport → BaseMapper.deleteById[DELETE] | bi_report | — | DB写 | 1 |
| 45 | `GET /api/admin/bi/reports/templates` | `BiReportController.getReportTemplates` | BiReportController.getReportTemplates → BiReportServiceImpl.getReportTemplates | — | — | — | 1 |
| 46 | `GET /api/admin/bi/reports/{id}/export/excel` | `BiReportController.exportToExcel` | BiReportController.exportToExcel → BiReportServiceImpl.exportReportToExcel → BiReportController.createDownloadResponse → BaseMapper.selectById[READ] | bi_report | — | DB读 | 1 |
| 47 | `GET /api/admin/bi/reports/{id}/export/pdf` | `BiReportController.exportToPdf` | BiReportController.exportToPdf → BiReportServiceImpl.exportReportToPdf → BiReportController.createDownloadResponse → BaseMapper.selectById[READ] | bi_report | — | DB读 | 1 |
| 48 | `GET /api/admin/bi/reports/{id}/export/csv` | `BiReportController.exportToCsv` | BiReportController.exportToCsv → BiReportServiceImpl.exportReportToCsv → BiReportController.createDownloadResponse → BaseMapper.selectById[READ] | bi_report | — | DB读 | 1 |
| 49 | `POST /api/admin/bi/reports/{id}/share` | `BiReportController.shareReport` | BiReportController.shareReport → BiReportServiceImpl.shareReport | — | — | — | 1 |
| 50 | `GET /api/admin/bi/reports/scheduled` | `BiReportController.getScheduledReports` | BiReportController.getScheduledReports → BiReportController.getScheduledTasksFromService | — | — | — | 1 |
| 51 | `POST /api/admin/bi/reports/{id}/schedule` | `BiReportController.scheduleReport` | BiReportController.scheduleReport → BiReportServiceImpl.scheduleReportGeneration | — | — | — | 1 |
| 52 | `GET /api/admin/bi/alert-actions` | `BiAlertActionController.getAlertActions` | BiAlertActionController.getAlertActions → BiAlertActionServiceImpl.getAllActions → BiAlertActionController.convertToDTO → BaseMapper.selectList[READ] | bi_alert_action | — | DB读 | 1 |
| 53 | `GET /api/admin/bi/alert-actions/{id}` | `BiAlertActionController.getAlertAction` | BiAlertActionController.getAlertAction → BiAlertActionServiceImpl.getActionById → BiAlertActionController.convertToDTO → BaseMapper.selectById[READ] | bi_alert_action | — | DB读 | 1 |
| 54 | `POST /api/admin/bi/alert-actions/{id}/confirm` | `BiAlertActionController.confirmAction` | BiAlertActionController.confirmAction → BiAlertActionServiceImpl.confirmAction | — | — | — | 1 |
| 55 | `POST /api/admin/bi/alert-actions/{id}/undo` | `BiAlertActionController.undoAction` | BiAlertActionController.undoAction → BiAlertActionServiceImpl.undoAction | — | — | — | 1 |
| 56 | `POST /api/admin/bi/alert-actions` | `BiAlertActionController.executeAction` | BiAlertActionController.executeAction → BiAlertActionServiceImpl.executeAction → BiAlertActionController.convertToDTO | — | — | — | 1 |
| 57 | `POST /api/admin/bi/alert-actions/demote` | `BiAlertActionController.demoteMerchant` | BiAlertActionController.demoteMerchant → BiAlertActionServiceImpl.demoteMerchant | — | — | — | 1 |
| 58 | `POST /api/admin/bi/alert-actions/freeze` | `BiAlertActionController.freezeMerchant` | BiAlertActionController.freezeMerchant → BiAlertActionServiceImpl.freezeMerchant | — | — | — | 1 |
| 59 | `POST /api/admin/bi/alert-actions/remove-product` | `BiAlertActionController.removeProduct` | BiAlertActionController.removeProduct → BiAlertActionServiceImpl.removeProduct | — | — | — | 1 |
| 60 | `GET /api/admin/bi/alert-actions/stats` | `BiAlertActionController.getActionStats` | BiAlertActionController.getActionStats → BiAlertActionServiceImpl.getAllActions → BaseMapper.selectList[READ] | bi_alert_action | — | DB读 | 1 |
| 61 | `GET /api/admin/bi/alerts/rules` | `BiAlertController.getAlertRules` | BiAlertController.getAlertRules → BiAlertServiceImpl.getAlertRules | — | — | — | 1 |
| 62 | `POST /api/admin/bi/alerts/rules` | `BiAlertController.createAlertRule` | BiAlertController.createAlertRule → BiAlertServiceImpl.createAlertRule | — | — | — | 1 |
| 63 | `PUT /api/admin/bi/alerts/rules/{id}` | `BiAlertController.updateAlertRule` | BiAlertController.updateAlertRule → BiAlertServiceImpl.updateAlertRule | — | — | — | 1 |
| 64 | `DELETE /api/admin/bi/alerts/rules/{id}` | `BiAlertController.deleteAlertRule` | BiAlertController.deleteAlertRule → BiAlertServiceImpl.deleteAlertRule → BaseMapper.deleteById[DELETE] | bi_alert_rule | — | DB写 | 1 |
| 65 | `POST /api/admin/bi/alerts/test/{id}` | `BiAlertController.testAlertRule` | BiAlertController.testAlertRule → BiAlertServiceImpl.testAlertRule | — | — | — | 1 |
| 66 | `GET /api/admin/bi/alerts/logs` | `BiAlertController.getAlertLogs` | BiAlertController.getAlertLogs → BiAlertServiceImpl.getAlertLogs | — | — | — | 1 |
| 67 | `GET /api/admin/bi/alerts/logs/page` | `BiAlertController.getAlertLogsPage` | BiAlertController.getAlertLogsPage → BiAlertServiceImpl.getAlertLogsPage | — | — | — | 1 |
| 68 | `POST /api/admin/bi/alerts/logs/{id}/handle` | `BiAlertController.handleAlert` | BiAlertController.handleAlert → BiAlertController.getCurrentUserId → BiAlertServiceImpl.handleAlert | — | — | — | 1 |
| 69 | `POST /api/admin/bi/alerts/trigger/{ruleId}` | `BiAlertController.triggerAlert` | BiAlertController.triggerAlert → BiAlertServiceImpl.triggerAlert | — | — | — | 1 |
| 70 | `GET /api/admin/bi/alerts/stats` | `BiAlertController.getAlertStats` | BiAlertController.getAlertStats → BiAlertServiceImpl.getAlertLogs | — | — | — | 1 |
| 71 | `GET /api/admin/bi/predictions/sales` | `BiPredictionController.predictSalesTrend` | BiPredictionController.predictSalesTrend → BiPredictionService.predictSalesTrend → BiPredictionService.generateHistoricalSalesData → 等 13 个方法 | — | — | — | 2 |
| 72 | `GET /api/admin/bi/predictions/demand` | `BiPredictionController.predictUserDemand` | BiPredictionController.predictUserDemand → BiPredictionService.predictUserDemand → BiPredictionService.generateDemandData → 等 11 个方法 | — | — | — | 2 |
| 73 | `GET /api/admin/bi/predictions/trend` | `BiPredictionController.predictMarketTrend` | BiPredictionController.predictMarketTrend → BiPredictionService.predictMarketTrend → BiPredictionService.generateMarketTrendData → 等 5 个方法 | — | — | — | 2 |
| 74 | `GET /api/admin/bi/predictions/seasonal` | `BiPredictionController.predictSeasonalFluctuation` | BiPredictionController.predictSeasonalFluctuation → BiPredictionService.predictSeasonalFluctuation → BiPredictionService.generateSeasonalFluctuationData → 等 5 个方法 | — | — | — | 2 |
| 75 | `POST /api/admin/bi/predictions/train` | `BiPredictionController.trainMachineLearningModel` | BiPredictionController.trainMachineLearningModel → BiPredictionService.trainMachineLearningModel → BiPredictionService.loadHistoricalData → 等 11 个方法 | — | — | — | 2 |
| 76 | `GET /api/admin/bi/predictions/model/status` | `BiPredictionController.getModelStatus` | BiPredictionController.getModelStatus → BiPredictionService.getModelStatus → BiPredictionServiceImpl.getModelStatus | — | — | — | 2 |
| 77 | `GET /api/admin/bi/realtime/metrics` | `BiRealtimeController.getAllMetrics` | BiRealtimeController.getAllMetrics → BiRealtimeServiceImpl.getAllMetrics | — | — | — | 1 |
| 78 | `GET /api/admin/bi/realtime/gmv` | `BiRealtimeController.getRealtimeGmv` | BiRealtimeController.getRealtimeGmv → BiRealtimeServiceImpl.getRealtimeGmv | — | — | — | 1 |
| 79 | `GET /api/admin/bi/realtime/orders` | `BiRealtimeController.getRealtimeOrders` | BiRealtimeController.getRealtimeOrders → BiRealtimeServiceImpl.getRealtimeOrders | — | — | — | 1 |
| 80 | `GET /api/admin/bi/realtime/merchants` | `BiRealtimeController.getActiveMerchants` | BiRealtimeController.getActiveMerchants → BiRealtimeServiceImpl.getActiveMerchants | — | — | — | 1 |
| 81 | `GET /api/admin/bi/realtime/users` | `BiRealtimeController.getUserRetention` | BiRealtimeController.getUserRetention → BiRealtimeServiceImpl.getUserRetention | — | — | — | 1 |
| 82 | `POST /api/admin/bi/realtime/cache/refresh` | `BiRealtimeController.refreshCache` | BiRealtimeController.refreshCache → BiRealtimeServiceImpl.refreshCache | — | — | — | 1 |
| 83 | `GET /api/admin/bi/recommendations/operational` | `BiRecommendationController.getOperationalRecommendations` | BiRecommendationController.getOperationalRecommendations → BiRecommendationServiceImpl.getOperationalRecommendations | — | — | — | 1 |
| 84 | `GET /api/admin/bi/recommendations/marketing` | `BiRecommendationController.getMarketingRecommendations` | BiRecommendationController.getMarketingRecommendations → BiRecommendationServiceImpl.getMarketingRecommendations | — | — | — | 1 |
| 85 | `GET /api/admin/bi/recommendations/product-optimization` | `BiRecommendationController.getProductOptimizationSuggestions` | BiRecommendationController.getProductOptimizationSuggestions → BiRecommendationServiceImpl.getProductOptimizationSuggestions | — | — | — | 1 |
| 86 | `GET /api/admin/bi/recommendations/shop-management` | `BiRecommendationController.getShopManagementSuggestions` | BiRecommendationController.getShopManagementSuggestions → BiRecommendationServiceImpl.getShopManagementSuggestions | — | — | — | 1 |
| 87 | `GET /api/admin/bi/recommendations` | `BiRecommendationController.getRecommendations` | BiRecommendationController.getRecommendations → BiRecommendationServiceImpl.getRecommendations | — | — | — | 1 |
| 88 | `GET /api/admin/bi/recommendations/{id}` | `BiRecommendationController.getRecommendationById` | BiRecommendationController.getRecommendationById → BiRecommendationServiceImpl.getRecommendationById → BaseMapper.selectById[READ] | bi_recommendation | — | DB读 | 1 |
| 89 | `POST /api/admin/bi/recommendations/feedback` | `BiRecommendationController.submitFeedback` | BiRecommendationController.submitFeedback → BiRecommendationServiceImpl.submitFeedback | — | — | — | 1 |
| 90 | `POST /api/admin/bi/recommendations/{id}/adopt` | `BiRecommendationController.adoptRecommendation` | BiRecommendationController.adoptRecommendation → BiRecommendationServiceImpl.adoptRecommendation | — | — | — | 1 |
| 91 | `POST /api/admin/bi/recommendations/generate` | `BiRecommendationController.generateRecommendations` | BiRecommendationController.generateRecommendations → BiRecommendationServiceImpl.generateRecommendations | — | — | — | 1 |
| 92 | `GET /api/admin/bi/regions/stats` | `BiRegionController.getRegionStats` | BiRegionController.getRegionStats → BiRegionServiceImpl.getRegionStats | — | — | — | 1 |
| 93 | `GET /api/admin/bi/regions/anomalies` | `BiRegionController.getRegionAnomalies` | BiRegionController.getRegionAnomalies → BiRegionServiceImpl.getRegionAnomalies | — | — | — | 1 |
| 94 | `POST /api/admin/bi/regions/drill-down` | `BiRegionController.getRegionDrillDown` | BiRegionController.getRegionDrillDown → BiRegionServiceImpl.getRegionDrillDown | — | — | — | 1 |
| 95 | `GET /api/admin/bi/regions/heatmap` | `BiRegionController.getHeatmapData` | BiRegionController.getHeatmapData → BiRegionServiceImpl.getHeatmapData | — | — | — | 1 |
| 96 | `POST /api/admin/bi/regions/detect-anomalies` | `BiRegionController.detectRegionAnomalies` | BiRegionController.detectRegionAnomalies → BiRegionServiceImpl.detectRegionAnomalies | — | — | — | 1 |
| 97 | `POST /api/admin/bi/regions/cache/refresh` | `BiRegionController.refreshRegionCache` | BiRegionController.refreshRegionCache → BiRegionServiceImpl.refreshRegionCache | — | — | — | 1 |
| 98 | `GET /api/admin/bi/merchants/{id}/weight` | `MerchantWeightController.getMerchantWeight` | MerchantWeightController.getMerchantWeight → MerchantWeightServiceImpl.getMerchantWeight → MerchantWeightController.convertToDTO → 等 9 个方法 → BaseMapper.selectById[READ] | bi_merchant_weight | — | DB读 | 1 |
| 99 | `PUT /api/admin/bi/merchants/{id}/weight` | `MerchantWeightController.updateMerchantWeight` | MerchantWeightController.updateMerchantWeight → MerchantWeightServiceImpl.updateMerchantWeight → MerchantWeightController.convertToDTO → 等 9 个方法 → BaseMapper.selectById[READ] | bi_merchant_weight | — | DB写、DB读 | 1 |
| 100 | `GET /api/admin/bi/merchants/weights` | `MerchantWeightController.getMerchantWeights` | MerchantWeightController.getMerchantWeights → MerchantWeightServiceImpl.getMerchantWeights → MerchantWeightController.convertToDTO → 等 9 个方法 → BaseMapper.selectList[READ] | bi_merchant_weight | — | DB读 | 1 |
| 101 | `POST /api/admin/bi/merchants/{id}/demote` | `MerchantWeightController.demoteMerchant` | MerchantWeightController.demoteMerchant → MerchantWeightServiceImpl.demoteMerchant → BaseMapper.selectById[READ] | bi_merchant_weight | — | DB写、DB读 | 1 |
| 102 | `POST /api/admin/bi/merchants/{id}/restore` | `MerchantWeightController.restoreMerchant` | MerchantWeightController.restoreMerchant → MerchantWeightServiceImpl.restoreMerchant → BaseMapper.selectById[READ] | bi_merchant_weight | — | DB写、DB读 | 1 |
| 103 | `GET /api/admin/bi/merchants/stats` | `MerchantWeightController.getWeightStats` | MerchantWeightController.getWeightStats → MerchantWeightServiceImpl.getMerchantWeights → MerchantWeightController.convertToDTO → 等 9 个方法 → BaseMapper.selectList[READ] | bi_merchant_weight | — | DB读 | 1 |
| 104 | `POST /api/admin/bi/merchants/weights/batch-update` | `MerchantWeightController.batchUpdateWeights` | MerchantWeightController.batchUpdateWeights → MerchantWeightServiceImpl.getMerchantWeight → MerchantWeightServiceImpl.updateMerchantWeight → BaseMapper.selectById[READ] | bi_merchant_weight | — | DB写、DB读 | 1 |

## 4. 逐接口调用链明细

### 1. `GET /api/admin/bi/analysis/users` — 用户行为分析：分析用户行为数据，包括登录统计、活跃度等

- **接口标识**：`GET /api/admin/bi/analysis/users`（Controller：`BiAnalysisController.getUserBehaviorAnalysis`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:43`；方法头行 `44`）
- **模块/用途**：`bi`；用户行为分析：分析用户行为数据，包括登录统计、活跃度等
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.getUserBehaviorAnalysis`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:44`）
  - `BiUserAnalysisServiceImpl.getUserBehaviorAnalysis`（`src/main/java/com/petshop/service/bi/impl/BiUserAnalysisServiceImpl.java:18`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiUserAnalysisServiceImpl.getUserBehaviorAnalysis`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 52 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiUserAnalysisServiceImpl.getUserBehaviorAnalysis` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biUserAnalysisService.getUserBehaviorAnalysis(startDate, endDate, dimension);
        return ApiResponse.success(result);
```

`BiUserAnalysisServiceImpl.getUserBehaviorAnalysis`（`src/main/java/com/petshop/service/bi/impl/BiUserAnalysisServiceImpl.java:18`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiUserAnalysisServiceImpl.getUserBehaviorAnalysis），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 2. `GET /api/admin/bi/analysis/users/path/{userId}` — 用户路径分析：分析用户在平台上的行为路径

- **接口标识**：`GET /api/admin/bi/analysis/users/path/{userId}`（Controller：`BiAnalysisController.getUserPathAnalysis`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:56`；方法头行 `57`）
- **模块/用途**：`bi`；用户路径分析：分析用户在平台上的行为路径
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.getUserPathAnalysis`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:57`）
  - `BiUserAnalysisServiceImpl.getUserPathAnalysis`（`src/main/java/com/petshop/service/bi/impl/BiUserAnalysisServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiUserAnalysisServiceImpl.getUserPathAnalysis`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 61 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiUserAnalysisServiceImpl.getUserPathAnalysis` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biUserAnalysisService.getUserPathAnalysis(userId);
        return ApiResponse.success(result);
```

`BiUserAnalysisServiceImpl.getUserPathAnalysis`（`src/main/java/com/petshop/service/bi/impl/BiUserAnalysisServiceImpl.java:24`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiUserAnalysisServiceImpl.getUserPathAnalysis），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 3. `GET /api/admin/bi/analysis/users/retention` — 用户留存分析：分析用户留存率，包括日留存、周留存、月留存

- **接口标识**：`GET /api/admin/bi/analysis/users/retention`（Controller：`BiAnalysisController.getUserRetentionAnalysis`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:65`；方法头行 `66`）
- **模块/用途**：`bi`；用户留存分析：分析用户留存率，包括日留存、周留存、月留存
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.getUserRetentionAnalysis`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:66`）
  - `BiUserAnalysisServiceImpl.getUserRetentionAnalysis`（`src/main/java/com/petshop/service/bi/impl/BiUserAnalysisServiceImpl.java:30`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiUserAnalysisServiceImpl.getUserRetentionAnalysis`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 72 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiUserAnalysisServiceImpl.getUserRetentionAnalysis` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biUserAnalysisService.getUserRetentionAnalysis(startDate, endDate);
        return ApiResponse.success(result);
```

`BiUserAnalysisServiceImpl.getUserRetentionAnalysis`（`src/main/java/com/petshop/service/bi/impl/BiUserAnalysisServiceImpl.java:30`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiUserAnalysisServiceImpl.getUserRetentionAnalysis），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 4. `GET /api/admin/bi/analysis/users/conversion-funnel` — 用户转化漏斗分析：分析用户转化漏斗，从访问到下单的转化率

- **接口标识**：`GET /api/admin/bi/analysis/users/conversion-funnel`（Controller：`BiAnalysisController.getUserConversionFunnel`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:76`；方法头行 `77`）
- **模块/用途**：`bi`；用户转化漏斗分析：分析用户转化漏斗，从访问到下单的转化率
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.getUserConversionFunnel`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:77`）
  - `BiUserAnalysisServiceImpl.getUserConversionFunnel`（`src/main/java/com/petshop/service/bi/impl/BiUserAnalysisServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiUserAnalysisServiceImpl.getUserConversionFunnel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 83 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiUserAnalysisServiceImpl.getUserConversionFunnel` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biUserAnalysisService.getUserConversionFunnel(startDate, endDate);
        return ApiResponse.success(result);
```

`BiUserAnalysisServiceImpl.getUserConversionFunnel`（`src/main/java/com/petshop/service/bi/impl/BiUserAnalysisServiceImpl.java:36`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiUserAnalysisServiceImpl.getUserConversionFunnel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 5. `GET /api/admin/bi/analysis/users/profile/{userId}` — 用户画像分析：分析单个用户的画像信息

- **接口标识**：`GET /api/admin/bi/analysis/users/profile/{userId}`（Controller：`BiAnalysisController.getUserProfile`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:87`；方法头行 `88`）
- **模块/用途**：`bi`；用户画像分析：分析单个用户的画像信息
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.getUserProfile`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:88`）
  - `BiUserAnalysisServiceImpl.getUserProfile`（`src/main/java/com/petshop/service/bi/impl/BiUserAnalysisServiceImpl.java:42`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiUserAnalysisServiceImpl.getUserProfile`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 92 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiUserAnalysisServiceImpl.getUserProfile` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biUserAnalysisService.getUserProfile(userId);
        return ApiResponse.success(result);
```

`BiUserAnalysisServiceImpl.getUserProfile`（`src/main/java/com/petshop/service/bi/impl/BiUserAnalysisServiceImpl.java:42`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiUserAnalysisServiceImpl.getUserProfile），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 6. `GET /api/admin/bi/analysis/shops/activity` — 商家活跃度分析：分析商家活跃度和运营情况

- **接口标识**：`GET /api/admin/bi/analysis/shops/activity`（Controller：`BiAnalysisController.getShopActivityAnalysis`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:96`；方法头行 `97`）
- **模块/用途**：`bi`；商家活跃度分析：分析商家活跃度和运营情况
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.getShopActivityAnalysis`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:97`）
  - `BiShopAnalysisServiceImpl.getShopActivityAnalysis`（`src/main/java/com/petshop/service/bi/impl/BiShopAnalysisServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiShopAnalysisServiceImpl.getShopActivityAnalysis`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 103 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiShopAnalysisServiceImpl.getShopActivityAnalysis` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biShopAnalysisService.getShopActivityAnalysis(startDate, endDate);
        return ApiResponse.success(result);
```

`BiShopAnalysisServiceImpl.getShopActivityAnalysis`（`src/main/java/com/petshop/service/bi/impl/BiShopAnalysisServiceImpl.java:19`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiShopAnalysisServiceImpl.getShopActivityAnalysis），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 7. `GET /api/admin/bi/analysis/shops/ranking` — 商家销售排行：获取商家销售排行榜

- **接口标识**：`GET /api/admin/bi/analysis/shops/ranking`（Controller：`BiAnalysisController.getSalesRanking`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:107`；方法头行 `108`）
- **模块/用途**：`bi`；商家销售排行：获取商家销售排行榜
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.getSalesRanking`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:108`）
  - `BiShopAnalysisServiceImpl.getSalesRanking`（`src/main/java/com/petshop/service/bi/impl/BiShopAnalysisServiceImpl.java:25`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiShopAnalysisServiceImpl.getSalesRanking`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 116 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiShopAnalysisServiceImpl.getSalesRanking` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biShopAnalysisService.getSalesRanking(startDate, endDate, limit);
        return ApiResponse.success(result);
```

`BiShopAnalysisServiceImpl.getSalesRanking`（`src/main/java/com/petshop/service/bi/impl/BiShopAnalysisServiceImpl.java:25`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiShopAnalysisServiceImpl.getSalesRanking），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 8. `GET /api/admin/bi/analysis/shops/quality/{merchantId}` — 商家服务质量分析：分析商家的服务质量，包括评分、评价分布等

- **接口标识**：`GET /api/admin/bi/analysis/shops/quality/{merchantId}`（Controller：`BiAnalysisController.getServiceQualityAnalysis`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:120`；方法头行 `121`）
- **模块/用途**：`bi`；商家服务质量分析：分析商家的服务质量，包括评分、评价分布等
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.getServiceQualityAnalysis`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:121`）
  - `BiShopAnalysisServiceImpl.getServiceQualityAnalysis`（`src/main/java/com/petshop/service/bi/impl/BiShopAnalysisServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiShopAnalysisServiceImpl.getServiceQualityAnalysis`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 125 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiShopAnalysisServiceImpl.getServiceQualityAnalysis` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biShopAnalysisService.getServiceQualityAnalysis(merchantId);
        return ApiResponse.success(result);
```

`BiShopAnalysisServiceImpl.getServiceQualityAnalysis`（`src/main/java/com/petshop/service/bi/impl/BiShopAnalysisServiceImpl.java:31`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiShopAnalysisServiceImpl.getServiceQualityAnalysis），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 9. `GET /api/admin/bi/analysis/shops/health/{merchantId}` — 商家健康度评分：评估商家的整体健康度

- **接口标识**：`GET /api/admin/bi/analysis/shops/health/{merchantId}`（Controller：`BiAnalysisController.getShopHealthScore`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:129`；方法头行 `130`）
- **模块/用途**：`bi`；商家健康度评分：评估商家的整体健康度
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.getShopHealthScore`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:130`）
  - `BiShopAnalysisServiceImpl.getShopHealthScore`（`src/main/java/com/petshop/service/bi/impl/BiShopAnalysisServiceImpl.java:37`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiShopAnalysisServiceImpl.getShopHealthScore`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 134 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiShopAnalysisServiceImpl.getShopHealthScore` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biShopAnalysisService.getShopHealthScore(merchantId);
        return ApiResponse.success(result);
```

`BiShopAnalysisServiceImpl.getShopHealthScore`（`src/main/java/com/petshop/service/bi/impl/BiShopAnalysisServiceImpl.java:37`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiShopAnalysisServiceImpl.getShopHealthScore），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 10. `GET /api/admin/bi/analysis/shops/compare` — 商家对比分析：对比多个商家的经营数据

- **接口标识**：`GET /api/admin/bi/analysis/shops/compare`（Controller：`BiAnalysisController.compareShops`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:138`；方法头行 `139`）
- **模块/用途**：`bi`；商家对比分析：对比多个商家的经营数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.compareShops`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:139`）
  - `BiShopAnalysisServiceImpl.compareShops`（`src/main/java/com/petshop/service/bi/impl/BiShopAnalysisServiceImpl.java:43`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiShopAnalysisServiceImpl.compareShops`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 145 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiShopAnalysisServiceImpl.compareShops` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biShopAnalysisService.compareShops(merchantIds, metric);
        return ApiResponse.success(result);
```

`BiShopAnalysisServiceImpl.compareShops`（`src/main/java/com/petshop/service/bi/impl/BiShopAnalysisServiceImpl.java:43`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiShopAnalysisServiceImpl.compareShops），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 11. `GET /api/admin/bi/analysis/products/sales-trend/{productId}` — 产品销售趋势分析：分析产品的销售趋势

- **接口标识**：`GET /api/admin/bi/analysis/products/sales-trend/{productId}`（Controller：`BiAnalysisController.getSalesTrendAnalysis`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:149`；方法头行 `150`）
- **模块/用途**：`bi`；产品销售趋势分析：分析产品的销售趋势
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.getSalesTrendAnalysis`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:150`）
  - `BiProductAnalysisServiceImpl.getSalesTrendAnalysis`（`src/main/java/com/petshop/service/bi/impl/BiProductAnalysisServiceImpl.java:18`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiProductAnalysisServiceImpl.getSalesTrendAnalysis`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 160 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiProductAnalysisServiceImpl.getSalesTrendAnalysis` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biProductAnalysisService.getSalesTrendAnalysis(productId, startDate, endDate, period);
        return ApiResponse.success(result);
```

`BiProductAnalysisServiceImpl.getSalesTrendAnalysis`（`src/main/java/com/petshop/service/bi/impl/BiProductAnalysisServiceImpl.java:18`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiProductAnalysisServiceImpl.getSalesTrendAnalysis），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 12. `GET /api/admin/bi/analysis/products/inventory-turnover` — 库存周转分析：分析库存周转率和周转天数

- **接口标识**：`GET /api/admin/bi/analysis/products/inventory-turnover`（Controller：`BiAnalysisController.getInventoryTurnoverAnalysis`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:164`；方法头行 `165`）
- **模块/用途**：`bi`；库存周转分析：分析库存周转率和周转天数
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.getInventoryTurnoverAnalysis`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:165`）
  - `BiProductAnalysisServiceImpl.getInventoryTurnoverAnalysis`（`src/main/java/com/petshop/service/bi/impl/BiProductAnalysisServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiProductAnalysisServiceImpl.getInventoryTurnoverAnalysis`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 171 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiProductAnalysisServiceImpl.getInventoryTurnoverAnalysis` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biProductAnalysisService.getInventoryTurnoverAnalysis(startDate, endDate);
        return ApiResponse.success(result);
```

`BiProductAnalysisServiceImpl.getInventoryTurnoverAnalysis`（`src/main/java/com/petshop/service/bi/impl/BiProductAnalysisServiceImpl.java:24`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiProductAnalysisServiceImpl.getInventoryTurnoverAnalysis），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 13. `GET /api/admin/bi/analysis/products/profit/{productId}` — 产品利润分析：分析产品的利润情况

- **接口标识**：`GET /api/admin/bi/analysis/products/profit/{productId}`（Controller：`BiAnalysisController.getProfitAnalysis`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:175`；方法头行 `176`）
- **模块/用途**：`bi`；产品利润分析：分析产品的利润情况
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.getProfitAnalysis`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:176`）
  - `BiProductAnalysisServiceImpl.getProfitAnalysis`（`src/main/java/com/petshop/service/bi/impl/BiProductAnalysisServiceImpl.java:30`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiProductAnalysisServiceImpl.getProfitAnalysis`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 184 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiProductAnalysisServiceImpl.getProfitAnalysis` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biProductAnalysisService.getProfitAnalysis(productId, startDate, endDate);
        return ApiResponse.success(result);
```

`BiProductAnalysisServiceImpl.getProfitAnalysis`（`src/main/java/com/petshop/service/bi/impl/BiProductAnalysisServiceImpl.java:30`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiProductAnalysisServiceImpl.getProfitAnalysis），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 14. `GET /api/admin/bi/analysis/products/abc-classification` — ABC 分类分析：对产品进行 ABC 分类分析

- **接口标识**：`GET /api/admin/bi/analysis/products/abc-classification`（Controller：`BiAnalysisController.getAbcClassification`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:188`；方法头行 `189`）
- **模块/用途**：`bi`；ABC 分类分析：对产品进行 ABC 分类分析
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.getAbcClassification`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:189`）
  - `BiProductAnalysisServiceImpl.getAbcClassification`（`src/main/java/com/petshop/service/bi/impl/BiProductAnalysisServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiProductAnalysisServiceImpl.getAbcClassification`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 193 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiProductAnalysisServiceImpl.getAbcClassification` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biProductAnalysisService.getAbcClassification(category);
        return ApiResponse.success(result);
```

`BiProductAnalysisServiceImpl.getAbcClassification`（`src/main/java/com/petshop/service/bi/impl/BiProductAnalysisServiceImpl.java:36`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiProductAnalysisServiceImpl.getAbcClassification），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 15. `GET /api/admin/bi/analysis/products/hot-selling` — 热销商品分析：获取热销商品排行榜

- **接口标识**：`GET /api/admin/bi/analysis/products/hot-selling`（Controller：`BiAnalysisController.getHotSellingProducts`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:197`；方法头行 `198`）
- **模块/用途**：`bi`；热销商品分析：获取热销商品排行榜
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.getHotSellingProducts`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:198`）
  - `BiProductAnalysisServiceImpl.getHotSellingProducts`（`src/main/java/com/petshop/service/bi/impl/BiProductAnalysisServiceImpl.java:42`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiProductAnalysisServiceImpl.getHotSellingProducts`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 202 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiProductAnalysisServiceImpl.getHotSellingProducts` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biProductAnalysisService.getHotSellingProducts(limit);
        return ApiResponse.success(result);
```

`BiProductAnalysisServiceImpl.getHotSellingProducts`（`src/main/java/com/petshop/service/bi/impl/BiProductAnalysisServiceImpl.java:42`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiProductAnalysisServiceImpl.getHotSellingProducts），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 16. `GET /api/admin/bi/analysis/products/slow-moving` — 滞销商品分析：获取滞销商品列表

- **接口标识**：`GET /api/admin/bi/analysis/products/slow-moving`（Controller：`BiAnalysisController.getSlowMovingProducts`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:206`；方法头行 `207`）
- **模块/用途**：`bi`；滞销商品分析：获取滞销商品列表
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.getSlowMovingProducts`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:207`）
  - `BiProductAnalysisServiceImpl.getSlowMovingProducts`（`src/main/java/com/petshop/service/bi/impl/BiProductAnalysisServiceImpl.java:48`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiProductAnalysisServiceImpl.getSlowMovingProducts`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 211 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiProductAnalysisServiceImpl.getSlowMovingProducts` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biProductAnalysisService.getSlowMovingProducts(limit);
        return ApiResponse.success(result);
```

`BiProductAnalysisServiceImpl.getSlowMovingProducts`（`src/main/java/com/petshop/service/bi/impl/BiProductAnalysisServiceImpl.java:48`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiProductAnalysisServiceImpl.getSlowMovingProducts），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 17. `GET /api/admin/bi/analysis/marketing/campaign/{campaignId}` — 营销活动参与度分析：分析营销活动的用户参与情况

- **接口标识**：`GET /api/admin/bi/analysis/marketing/campaign/{campaignId}`（Controller：`BiAnalysisController.getCampaignParticipation`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:215`；方法头行 `216`）
- **模块/用途**：`bi`；营销活动参与度分析：分析营销活动的用户参与情况
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.getCampaignParticipation`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:216`）
  - `BiMarketingAnalysisServiceImpl.getCampaignParticipation`（`src/main/java/com/petshop/service/bi/impl/BiMarketingAnalysisServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiMarketingAnalysisServiceImpl.getCampaignParticipation`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 224 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiMarketingAnalysisServiceImpl.getCampaignParticipation` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biMarketingAnalysisService.getCampaignParticipation(campaignId, startDate, endDate);
        return ApiResponse.success(result);
```

`BiMarketingAnalysisServiceImpl.getCampaignParticipation`（`src/main/java/com/petshop/service/bi/impl/BiMarketingAnalysisServiceImpl.java:19`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiMarketingAnalysisServiceImpl.getCampaignParticipation），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 18. `GET /api/admin/bi/analysis/marketing/conversion/{campaignId}` — 营销活动转化率分析：分析营销活动的转化率

- **接口标识**：`GET /api/admin/bi/analysis/marketing/conversion/{campaignId}`（Controller：`BiAnalysisController.getConversionRateAnalysis`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:228`；方法头行 `229`）
- **模块/用途**：`bi`；营销活动转化率分析：分析营销活动的转化率
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.getConversionRateAnalysis`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:229`）
  - `BiMarketingAnalysisServiceImpl.getConversionRateAnalysis`（`src/main/java/com/petshop/service/bi/impl/BiMarketingAnalysisServiceImpl.java:25`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiMarketingAnalysisServiceImpl.getConversionRateAnalysis`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 237 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiMarketingAnalysisServiceImpl.getConversionRateAnalysis` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biMarketingAnalysisService.getConversionRateAnalysis(campaignId, startDate, endDate);
        return ApiResponse.success(result);
```

`BiMarketingAnalysisServiceImpl.getConversionRateAnalysis`（`src/main/java/com/petshop/service/bi/impl/BiMarketingAnalysisServiceImpl.java:25`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiMarketingAnalysisServiceImpl.getConversionRateAnalysis），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 19. `GET /api/admin/bi/analysis/marketing/roi/{campaignId}` — 营销活动 ROI 分析：分析营销活动的投资回报率

- **接口标识**：`GET /api/admin/bi/analysis/marketing/roi/{campaignId}`（Controller：`BiAnalysisController.getRoiAnalysis`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:241`；方法头行 `242`）
- **模块/用途**：`bi`；营销活动 ROI 分析：分析营销活动的投资回报率
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.getRoiAnalysis`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:242`）
  - `BiMarketingAnalysisServiceImpl.getRoiAnalysis`（`src/main/java/com/petshop/service/bi/impl/BiMarketingAnalysisServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiMarketingAnalysisServiceImpl.getRoiAnalysis`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 250 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiMarketingAnalysisServiceImpl.getRoiAnalysis` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biMarketingAnalysisService.getRoiAnalysis(campaignId, startDate, endDate);
        return ApiResponse.success(result);
```

`BiMarketingAnalysisServiceImpl.getRoiAnalysis`（`src/main/java/com/petshop/service/bi/impl/BiMarketingAnalysisServiceImpl.java:31`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiMarketingAnalysisServiceImpl.getRoiAnalysis），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 20. `GET /api/admin/bi/analysis/marketing/campaigns/compare` — 营销活动对比分析：对比多个营销活动的效果

- **接口标识**：`GET /api/admin/bi/analysis/marketing/campaigns/compare`（Controller：`BiAnalysisController.compareCampaigns`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:254`；方法头行 `255`）
- **模块/用途**：`bi`；营销活动对比分析：对比多个营销活动的效果
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.compareCampaigns`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:255`）
  - `BiMarketingAnalysisServiceImpl.compareCampaigns`（`src/main/java/com/petshop/service/bi/impl/BiMarketingAnalysisServiceImpl.java:37`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiMarketingAnalysisServiceImpl.compareCampaigns`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 259 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiMarketingAnalysisServiceImpl.compareCampaigns` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biMarketingAnalysisService.compareCampaigns(campaignIds);
        return ApiResponse.success(result);
```

`BiMarketingAnalysisServiceImpl.compareCampaigns`（`src/main/java/com/petshop/service/bi/impl/BiMarketingAnalysisServiceImpl.java:37`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiMarketingAnalysisServiceImpl.compareCampaigns），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 21. `GET /api/admin/bi/analysis/marketing/channel/{channel}` — 渠道效果分析：分析不同营销渠道的效果

- **接口标识**：`GET /api/admin/bi/analysis/marketing/channel/{channel}`（Controller：`BiAnalysisController.getChannelEffectivenessAnalysis`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:263`；方法头行 `264`）
- **模块/用途**：`bi`；渠道效果分析：分析不同营销渠道的效果
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.getChannelEffectivenessAnalysis`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:264`）
  - `BiMarketingAnalysisServiceImpl.getChannelEffectivenessAnalysis`（`src/main/java/com/petshop/service/bi/impl/BiMarketingAnalysisServiceImpl.java:43`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiMarketingAnalysisServiceImpl.getChannelEffectivenessAnalysis`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 268 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiMarketingAnalysisServiceImpl.getChannelEffectivenessAnalysis` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biMarketingAnalysisService.getChannelEffectivenessAnalysis(channel);
        return ApiResponse.success(result);
```

`BiMarketingAnalysisServiceImpl.getChannelEffectivenessAnalysis`（`src/main/java/com/petshop/service/bi/impl/BiMarketingAnalysisServiceImpl.java:43`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiMarketingAnalysisServiceImpl.getChannelEffectivenessAnalysis），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 22. `GET /api/admin/bi/analysis/multi-dimension/time` — 多维度分析 - 时间维度：按时间维度进行多维度分析

- **接口标识**：`GET /api/admin/bi/analysis/multi-dimension/time`（Controller：`BiAnalysisController.analyzeByTimeDimension`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:272`；方法头行 `273`）
- **模块/用途**：`bi`；多维度分析 - 时间维度：按时间维度进行多维度分析
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.analyzeByTimeDimension`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:273`）
  - `BiMultiDimensionAnalysisServiceImpl.analyzeByTimeDimension`（`src/main/java/com/petshop/service/bi/impl/BiMultiDimensionAnalysisServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiMultiDimensionAnalysisServiceImpl.analyzeByTimeDimension`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 283 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiMultiDimensionAnalysisServiceImpl.analyzeByTimeDimension` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biMultiDimensionAnalysisService.analyzeByTimeDimension(dimension, startDate, endDate, metrics);
        return ApiResponse.success(result);
```

`BiMultiDimensionAnalysisServiceImpl.analyzeByTimeDimension`（`src/main/java/com/petshop/service/bi/impl/BiMultiDimensionAnalysisServiceImpl.java:19`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiMultiDimensionAnalysisServiceImpl.analyzeByTimeDimension），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 23. `GET /api/admin/bi/analysis/multi-dimension/region` — 多维度分析 - 地区维度：按地区维度进行多维度分析

- **接口标识**：`GET /api/admin/bi/analysis/multi-dimension/region`（Controller：`BiAnalysisController.analyzeByRegionDimension`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:287`；方法头行 `288`）
- **模块/用途**：`bi`；多维度分析 - 地区维度：按地区维度进行多维度分析
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.analyzeByRegionDimension`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:288`）
  - `BiMultiDimensionAnalysisServiceImpl.analyzeByRegionDimension`（`src/main/java/com/petshop/service/bi/impl/BiMultiDimensionAnalysisServiceImpl.java:25`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiMultiDimensionAnalysisServiceImpl.analyzeByRegionDimension`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 294 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiMultiDimensionAnalysisServiceImpl.analyzeByRegionDimension` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biMultiDimensionAnalysisService.analyzeByRegionDimension(regionLevel, metrics);
        return ApiResponse.success(result);
```

`BiMultiDimensionAnalysisServiceImpl.analyzeByRegionDimension`（`src/main/java/com/petshop/service/bi/impl/BiMultiDimensionAnalysisServiceImpl.java:25`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiMultiDimensionAnalysisServiceImpl.analyzeByRegionDimension），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 24. `GET /api/admin/bi/analysis/multi-dimension/category` — 多维度分析 - 分类维度：按分类维度进行多维度分析

- **接口标识**：`GET /api/admin/bi/analysis/multi-dimension/category`（Controller：`BiAnalysisController.analyzeByCategoryDimension`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:298`；方法头行 `299`）
- **模块/用途**：`bi`；多维度分析 - 分类维度：按分类维度进行多维度分析
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.analyzeByCategoryDimension`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:299`）
  - `BiMultiDimensionAnalysisServiceImpl.analyzeByCategoryDimension`（`src/main/java/com/petshop/service/bi/impl/BiMultiDimensionAnalysisServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiMultiDimensionAnalysisServiceImpl.analyzeByCategoryDimension`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 305 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiMultiDimensionAnalysisServiceImpl.analyzeByCategoryDimension` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biMultiDimensionAnalysisService.analyzeByCategoryDimension(categoryType, metrics);
        return ApiResponse.success(result);
```

`BiMultiDimensionAnalysisServiceImpl.analyzeByCategoryDimension`（`src/main/java/com/petshop/service/bi/impl/BiMultiDimensionAnalysisServiceImpl.java:31`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiMultiDimensionAnalysisServiceImpl.analyzeByCategoryDimension），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 25. `GET /api/admin/bi/analysis/multi-dimension/user` — 多维度分析 - 用户维度：按用户维度进行多维度分析

- **接口标识**：`GET /api/admin/bi/analysis/multi-dimension/user`（Controller：`BiAnalysisController.analyzeByUserDimension`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:309`；方法头行 `310`）
- **模块/用途**：`bi`；多维度分析 - 用户维度：按用户维度进行多维度分析
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.analyzeByUserDimension`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:310`）
  - `BiMultiDimensionAnalysisServiceImpl.analyzeByUserDimension`（`src/main/java/com/petshop/service/bi/impl/BiMultiDimensionAnalysisServiceImpl.java:37`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiMultiDimensionAnalysisServiceImpl.analyzeByUserDimension`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 316 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiMultiDimensionAnalysisServiceImpl.analyzeByUserDimension` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biMultiDimensionAnalysisService.analyzeByUserDimension(userType, metrics);
        return ApiResponse.success(result);
```

`BiMultiDimensionAnalysisServiceImpl.analyzeByUserDimension`（`src/main/java/com/petshop/service/bi/impl/BiMultiDimensionAnalysisServiceImpl.java:37`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiMultiDimensionAnalysisServiceImpl.analyzeByUserDimension），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 26. `GET /api/admin/bi/analysis/multi-dimension/custom` — 自定义多维度分析：自定义维度和指标进行分析

- **接口标识**：`GET /api/admin/bi/analysis/multi-dimension/custom`（Controller：`BiAnalysisController.customDimensionAnalysis`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:320`；方法头行 `321`）
- **模块/用途**：`bi`；自定义多维度分析：自定义维度和指标进行分析
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.customDimensionAnalysis`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:321`）
  - `BiMultiDimensionAnalysisServiceImpl.customDimensionAnalysis`（`src/main/java/com/petshop/service/bi/impl/BiMultiDimensionAnalysisServiceImpl.java:43`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiMultiDimensionAnalysisServiceImpl.customDimensionAnalysis`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 329 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiMultiDimensionAnalysisServiceImpl.customDimensionAnalysis` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biMultiDimensionAnalysisService.customDimensionAnalysis(dimensions, metrics, filters);
        return ApiResponse.success(result);
```

`BiMultiDimensionAnalysisServiceImpl.customDimensionAnalysis`（`src/main/java/com/petshop/service/bi/impl/BiMultiDimensionAnalysisServiceImpl.java:43`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiMultiDimensionAnalysisServiceImpl.customDimensionAnalysis），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 27. `POST /api/admin/bi/analysis/multi-dimension/drill-down` — 数据下钻分析：对指定维度进行数据下钻分析

- **接口标识**：`POST /api/admin/bi/analysis/multi-dimension/drill-down`（Controller：`BiAnalysisController.drillDown`，`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:333`；方法头行 `334`）
- **模块/用途**：`bi`；数据下钻分析：对指定维度进行数据下钻分析
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAnalysisController.drillDown`（`src/main/java/com/petshop/controller/bi/BiAnalysisController.java:334`）
  - `BiMultiDimensionAnalysisServiceImpl.drillDown`（`src/main/java/com/petshop/service/bi/impl/BiMultiDimensionAnalysisServiceImpl.java:49`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiMultiDimensionAnalysisServiceImpl.drillDown`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 342 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiMultiDimensionAnalysisServiceImpl.drillDown` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biMultiDimensionAnalysisService.drillDown(dimension, value, metrics);
        return ApiResponse.success(result);
```

`BiMultiDimensionAnalysisServiceImpl.drillDown`（`src/main/java/com/petshop/service/bi/impl/BiMultiDimensionAnalysisServiceImpl.java:49`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiMultiDimensionAnalysisServiceImpl.drillDown），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 28. `POST /api/admin/bi/collection/manual` — 手动触发数据采集：根据指定的采集类型手动触发数据采集任务

- **接口标识**：`POST /api/admin/bi/collection/manual`（Controller：`BiCollectionController.manualTriggerCollection`，`src/main/java/com/petshop/controller/bi/BiCollectionController.java:44`；方法头行 `46`）
- **模块/用途**：`bi`；手动触发数据采集：根据指定的采集类型手动触发数据采集任务
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BiCollectionController.manualTriggerCollection`（`src/main/java/com/petshop/controller/bi/BiCollectionController.java:46`）
  - `BiCollectionServiceImpl.manualTriggerCollection`（`src/main/java/com/petshop/service/bi/impl/BiCollectionServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiCollectionServiceImpl.manualTriggerCollection`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `BiCollectionController.manualTriggerCollection:56` 错误返回：`return ApiResponse.error(e.getMessage());`
  - `BiCollectionController.manualTriggerCollection:59` 错误返回：`return ApiResponse.error("系统错误：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 53 行）：`return ApiResponse.success("数据采集任务已触发");`
  - Controller 返回（第 56 行）：`return ApiResponse.error(e.getMessage());`
  - Controller 返回（第 59 行）：`return ApiResponse.error("系统错误：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            biCollectionService.manualTriggerCollection(collectionType);
            return ApiResponse.success("数据采集任务已触发");
        } catch (BusinessException e) {
            return ApiResponse.error(e.getMessage());
        } catch (Exception e) {
            return ApiResponse.error("系统错误：" + e.getMessage());
        }
```

`BiCollectionServiceImpl.manualTriggerCollection`（`src/main/java/com/petshop/service/bi/impl/BiCollectionServiceImpl.java:24`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiCollectionServiceImpl.manualTriggerCollection），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 29. `GET /api/admin/bi/collection/logs` — 查询采集日志：分页查询数据采集日志，支持多种筛选条件

- **接口标识**：`GET /api/admin/bi/collection/logs`（Controller：`BiCollectionController.getCollectionLogs`，`src/main/java/com/petshop/controller/bi/BiCollectionController.java:74`；方法头行 `76`）
- **模块/用途**：`bi`；查询采集日志：分页查询数据采集日志，支持多种筛选条件
- **返回类型**：`ApiResponse<IPage<BiCollectionLog>>`

**主要调用链**

- `BiCollectionController.getCollectionLogs`（`src/main/java/com/petshop/controller/bi/BiCollectionController.java:76`）
  - `BiCollectionServiceImpl.getCollectionLogs`（`src/main/java/com/petshop/service/bi/impl/BiCollectionServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiCollectionServiceImpl.getCollectionLogs`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `BiCollectionController.getCollectionLogs:96` 错误返回：`return ApiResponse.error("查询失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 93 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 96 行）：`return ApiResponse.error("查询失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
                  current, size, taskType, status, startTime, endTime);

        try {
            Page<BiCollectionLog> page = new Page<>(current, size);
            IPage<BiCollectionLog> result = biCollectionService.getCollectionLogs(
                    page, taskType, status, startTime, endTime);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error("查询失败：" + e.getMessage());
        }
```

`BiCollectionServiceImpl.getCollectionLogs`（`src/main/java/com/petshop/service/bi/impl/BiCollectionServiceImpl.java:29`；方法体共 1 行）：

```java
        return new Page<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiCollectionServiceImpl.getCollectionLogs），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 30. `GET /api/admin/bi/collection/tasks` — 查询采集任务：分页查询数据采集任务列表

- **接口标识**：`GET /api/admin/bi/collection/tasks`（Controller：`BiCollectionController.getCollectionTasks`，`src/main/java/com/petshop/controller/bi/BiCollectionController.java:107`；方法头行 `109`）
- **模块/用途**：`bi`；查询采集任务：分页查询数据采集任务列表
- **返回类型**：`ApiResponse<IPage<BiCollectionTask>>`

**主要调用链**

- `BiCollectionController.getCollectionTasks`（`src/main/java/com/petshop/controller/bi/BiCollectionController.java:109`）
  - `BiCollectionServiceImpl.getCollectionTasks`（`src/main/java/com/petshop/service/bi/impl/BiCollectionServiceImpl.java:35`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiCollectionServiceImpl.getCollectionTasks`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `BiCollectionController.getCollectionTasks:121` 错误返回：`return ApiResponse.error("查询失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 118 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 121 行）：`return ApiResponse.error("查询失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Page<BiCollectionTask> page = new Page<>(current, size);
            IPage<BiCollectionTask> result = biCollectionService.getCollectionTasks(page);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error("查询失败：" + e.getMessage());
        }
```

`BiCollectionServiceImpl.getCollectionTasks`（`src/main/java/com/petshop/service/bi/impl/BiCollectionServiceImpl.java:35`；方法体共 1 行）：

```java
        return new Page<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiCollectionServiceImpl.getCollectionTasks），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 31. `POST /api/admin/bi/collection/tasks` — 创建采集任务：创建新的数据采集任务

- **接口标识**：`POST /api/admin/bi/collection/tasks`（Controller：`BiCollectionController.createCollectionTask`，`src/main/java/com/petshop/controller/bi/BiCollectionController.java:131`；方法头行 `133`）
- **模块/用途**：`bi`；创建采集任务：创建新的数据采集任务
- **返回类型**：`ApiResponse<BiCollectionTask>`

**主要调用链**

- `BiCollectionController.createCollectionTask`（`src/main/java/com/petshop/controller/bi/BiCollectionController.java:133`）
  - `BiCollectionServiceImpl.createCollectionTask`（`src/main/java/com/petshop/service/bi/impl/BiCollectionServiceImpl.java:41`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiCollectionServiceImpl.createCollectionTask`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `BiCollectionController.createCollectionTask:144` 错误返回：`return ApiResponse.error(e.getMessage());`
  - `BiCollectionController.createCollectionTask:147` 错误返回：`return ApiResponse.error("系统错误：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 141 行）：`return ApiResponse.success("创建成功", task);`
  - Controller 返回（第 144 行）：`return ApiResponse.error(e.getMessage());`
  - Controller 返回（第 147 行）：`return ApiResponse.error("系统错误：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            BiCollectionTask task = biCollectionService.createCollectionTask(taskDTO);
            return ApiResponse.success("创建成功", task);
        } catch (BusinessException e) {
            return ApiResponse.error(e.getMessage());
        } catch (Exception e) {
            return ApiResponse.error("系统错误：" + e.getMessage());
        }
```

`BiCollectionServiceImpl.createCollectionTask`（`src/main/java/com/petshop/service/bi/impl/BiCollectionServiceImpl.java:41`；方法体共 1 行）：

```java
        return new BiCollectionTask();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiCollectionServiceImpl.createCollectionTask），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 32. `PUT /api/admin/bi/collection/tasks/{id}` — 更新采集任务：更新指定的数据采集任务

- **接口标识**：`PUT /api/admin/bi/collection/tasks/{id}`（Controller：`BiCollectionController.updateCollectionTask`，`src/main/java/com/petshop/controller/bi/BiCollectionController.java:158`；方法头行 `160`）
- **模块/用途**：`bi`；更新采集任务：更新指定的数据采集任务
- **返回类型**：`ApiResponse<BiCollectionTask>`

**主要调用链**

- `BiCollectionController.updateCollectionTask`（`src/main/java/com/petshop/controller/bi/BiCollectionController.java:160`）
  - `BiCollectionServiceImpl.updateCollectionTask`（`src/main/java/com/petshop/service/bi/impl/BiCollectionServiceImpl.java:47`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiCollectionServiceImpl.updateCollectionTask`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `BiCollectionController.updateCollectionTask:172` 错误返回：`return ApiResponse.error(e.getMessage());`
  - `BiCollectionController.updateCollectionTask:175` 错误返回：`return ApiResponse.error("系统错误：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 169 行）：`return ApiResponse.success("更新成功", task);`
  - Controller 返回（第 172 行）：`return ApiResponse.error(e.getMessage());`
  - Controller 返回（第 175 行）：`return ApiResponse.error("系统错误：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            BiCollectionTask task = biCollectionService.updateCollectionTask(id, taskDTO);
            return ApiResponse.success("更新成功", task);
        } catch (BusinessException e) {
            return ApiResponse.error(e.getMessage());
        } catch (Exception e) {
            return ApiResponse.error("系统错误：" + e.getMessage());
        }
```

`BiCollectionServiceImpl.updateCollectionTask`（`src/main/java/com/petshop/service/bi/impl/BiCollectionServiceImpl.java:47`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiCollectionServiceImpl.updateCollectionTask），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 33. `DELETE /api/admin/bi/collection/tasks/{id}` — 删除采集任务：删除指定的数据采集任务

- **接口标识**：`DELETE /api/admin/bi/collection/tasks/{id}`（Controller：`BiCollectionController.deleteCollectionTask`，`src/main/java/com/petshop/controller/bi/BiCollectionController.java:185`；方法头行 `187`）
- **模块/用途**：`bi`；删除采集任务：删除指定的数据采集任务
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BiCollectionController.deleteCollectionTask`（`src/main/java/com/petshop/controller/bi/BiCollectionController.java:187`）
  - `BiCollectionServiceImpl.deleteCollectionTask`（`src/main/java/com/petshop/service/bi/impl/BiCollectionServiceImpl.java:53`）
    - `BaseMapper.deleteById` **[DELETE]** 表 `bi_collection_task`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/service/bi/impl/BiCollectionServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/service/bi/impl/BiCollectionServiceImpl.java:53）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：`DELETE` `bi_collection_task`（`BaseMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`bi_collection_task`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：删除 `bi_collection_task`：物理删除（未发现 @TableLogic）；`BaseMapper.deleteById`。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `BiCollectionController.deleteCollectionTask:197` 错误返回：`return ApiResponse.error(e.getMessage());`
  - `BiCollectionController.deleteCollectionTask:200` 错误返回：`return ApiResponse.error("系统错误：" + e.getMessage());`
- **数据修改及副作用明细**：
  - `BiCollectionServiceImpl.deleteCollectionTask:55` → `BaseMapper.deleteById` **DELETE** `bi_collection_task`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`bi_collection_task` UNIQUE(task_code)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在并发更新风险：未见乐观锁/行锁/条件更新影响行数校验或同步锁；先读后写或状态检查与更新分离时可能后写覆盖先写（待确认数据库隔离级别与业务容忍度）
- **返回数据组装逻辑**：
  - Controller 返回（第 194 行）：`return ApiResponse.success("删除成功");`
  - Controller 返回（第 197 行）：`return ApiResponse.error(e.getMessage());`
  - Controller 返回（第 200 行）：`return ApiResponse.error("系统错误：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            biCollectionService.deleteCollectionTask(id);
            return ApiResponse.success("删除成功");
        } catch (BusinessException e) {
            return ApiResponse.error(e.getMessage());
        } catch (Exception e) {
            return ApiResponse.error("系统错误：" + e.getMessage());
        }
```

`BiCollectionServiceImpl.deleteCollectionTask`（`src/main/java/com/petshop/service/bi/impl/BiCollectionServiceImpl.java:53`；方法体共 1 行）：

```java
        removeById(taskId);
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 34. `POST /api/admin/bi/collection/tasks/{id}/execute` — 执行采集任务：立即执行指定的数据采集任务

- **接口标识**：`POST /api/admin/bi/collection/tasks/{id}/execute`（Controller：`BiCollectionController.executeCollectionTask`，`src/main/java/com/petshop/controller/bi/BiCollectionController.java:210`；方法头行 `212`）
- **模块/用途**：`bi`；执行采集任务：立即执行指定的数据采集任务
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BiCollectionController.executeCollectionTask`（`src/main/java/com/petshop/controller/bi/BiCollectionController.java:212`）
  - `BiCollectionServiceImpl.executeCollectionTask`（`src/main/java/com/petshop/service/bi/impl/BiCollectionServiceImpl.java:59`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiCollectionServiceImpl.executeCollectionTask`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `BiCollectionController.executeCollectionTask:222` 错误返回：`return ApiResponse.error(e.getMessage());`
  - `BiCollectionController.executeCollectionTask:225` 错误返回：`return ApiResponse.error("系统错误：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 219 行）：`return ApiResponse.success("任务执行成功");`
  - Controller 返回（第 222 行）：`return ApiResponse.error(e.getMessage());`
  - Controller 返回（第 225 行）：`return ApiResponse.error("系统错误：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            biCollectionService.executeCollectionTask(id);
            return ApiResponse.success("任务执行成功");
        } catch (BusinessException e) {
            return ApiResponse.error(e.getMessage());
        } catch (Exception e) {
            return ApiResponse.error("系统错误：" + e.getMessage());
        }
```

`BiCollectionServiceImpl.executeCollectionTask`（`src/main/java/com/petshop/service/bi/impl/BiCollectionServiceImpl.java:59`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiCollectionServiceImpl.executeCollectionTask），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 35. `GET /api/admin/bi/dashboard/overview` — 获取概览数据：获取 BI 仪表板的概览数据，包括总用户数、总收入、总订单数等关键指标

- **接口标识**：`GET /api/admin/bi/dashboard/overview`（Controller：`BiDashboardController.getOverview`，`src/main/java/com/petshop/controller/bi/BiDashboardController.java:28`；方法头行 `30`）
- **模块/用途**：`bi`；获取概览数据：获取 BI 仪表板的概览数据，包括总用户数、总收入、总订单数等关键指标
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `BiDashboardController.getOverview`（`src/main/java/com/petshop/controller/bi/BiDashboardController.java:30`）
  - `BiDashboardServiceImpl.getOverviewData`（`src/main/java/com/petshop/service/bi/impl/BiDashboardServiceImpl.java:18`）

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
  - `BiDashboardController.getOverview:41` 错误返回：`return ResponseEntity.ok(ApiResponse.error("获取概览数据失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 38 行）：`return ResponseEntity.ok(ApiResponse.success(overviewData));`
  - Controller 返回（第 41 行）：`return ResponseEntity.ok(ApiResponse.error("获取概览数据失败：" + e.getMessage()));`
  - 组装/转换：`BiDashboardServiceImpl.getOverviewData` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> overviewData = biDashboardService.getOverviewData();
            return ResponseEntity.ok(ApiResponse.success(overviewData));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error("获取概览数据失败：" + e.getMessage()));
        }
```

`BiDashboardServiceImpl.getOverviewData`（`src/main/java/com/petshop/service/bi/impl/BiDashboardServiceImpl.java:18`；方法体共 6 行）：

```java
        Map<String, Object> result = new HashMap<>();
        result.put("totalUsers", 0);
        result.put("totalMerchants", 0);
        result.put("totalOrders", 0);
        result.put("totalRevenue", 0);
        return result;
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 36. `GET /api/admin/bi/dashboard/trends` — 获取趋势数据：获取 BI 仪表板的趋势数据，支持按日期范围和指标类型查询

- **接口标识**：`GET /api/admin/bi/dashboard/trends`（Controller：`BiDashboardController.getTrends`，`src/main/java/com/petshop/controller/bi/BiDashboardController.java:45`；方法头行 `47`）
- **模块/用途**：`bi`；获取趋势数据：获取 BI 仪表板的趋势数据，支持按日期范围和指标类型查询
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `BiDashboardController.getTrends`（`src/main/java/com/petshop/controller/bi/BiDashboardController.java:47`）
  - `BiDashboardServiceImpl.getTrendData`（`src/main/java/com/petshop/service/bi/impl/BiDashboardServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiDashboardServiceImpl.getTrendData`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `BiDashboardController.getTrends:65` 错误返回：`return ResponseEntity.ok(ApiResponse.error("获取趋势数据失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 62 行）：`return ResponseEntity.ok(ApiResponse.success(trendData));`
  - Controller 返回（第 65 行）：`return ResponseEntity.ok(ApiResponse.error("获取趋势数据失败：" + e.getMessage()));`
  - 组装/转换：`BiDashboardServiceImpl.getTrendData` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> trendData = biDashboardService.getTrendData(startDate, endDate, metricType);
            return ResponseEntity.ok(ApiResponse.success(trendData));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error("获取趋势数据失败：" + e.getMessage()));
        }
```

`BiDashboardServiceImpl.getTrendData`（`src/main/java/com/petshop/service/bi/impl/BiDashboardServiceImpl.java:29`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiDashboardServiceImpl.getTrendData），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 37. `GET /api/admin/bi/dashboard/rankings` — 获取排行榜数据：获取 BI 仪表板的排行榜数据，支持多种排行类型

- **接口标识**：`GET /api/admin/bi/dashboard/rankings`（Controller：`BiDashboardController.getRankings`，`src/main/java/com/petshop/controller/bi/BiDashboardController.java:69`；方法头行 `71`）
- **模块/用途**：`bi`；获取排行榜数据：获取 BI 仪表板的排行榜数据，支持多种排行类型
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `BiDashboardController.getRankings`（`src/main/java/com/petshop/controller/bi/BiDashboardController.java:71`）
  - `BiDashboardServiceImpl.getRankingData`（`src/main/java/com/petshop/service/bi/impl/BiDashboardServiceImpl.java:35`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiDashboardServiceImpl.getRankingData`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `BiDashboardController.getRankings:86` 错误返回：`return ResponseEntity.ok(ApiResponse.error("获取排行榜数据失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 83 行）：`return ResponseEntity.ok(ApiResponse.success(rankingData));`
  - Controller 返回（第 86 行）：`return ResponseEntity.ok(ApiResponse.error("获取排行榜数据失败：" + e.getMessage()));`
  - 组装/转换：`BiDashboardServiceImpl.getRankingData` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> rankingData = biDashboardService.getRankingData(rankingType, limit);
            return ResponseEntity.ok(ApiResponse.success(rankingData));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error("获取排行榜数据失败：" + e.getMessage()));
        }
```

`BiDashboardServiceImpl.getRankingData`（`src/main/java/com/petshop/service/bi/impl/BiDashboardServiceImpl.java:35`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiDashboardServiceImpl.getRankingData），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 38. `GET /api/admin/bi/dashboard/alerts` — 获取告警数据：获取 BI 仪表板的告警信息，包括库存不足、待处理订单、差评等

- **接口标识**：`GET /api/admin/bi/dashboard/alerts`（Controller：`BiDashboardController.getAlerts`，`src/main/java/com/petshop/controller/bi/BiDashboardController.java:90`；方法头行 `92`）
- **模块/用途**：`bi`；获取告警数据：获取 BI 仪表板的告警信息，包括库存不足、待处理订单、差评等
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `BiDashboardController.getAlerts`（`src/main/java/com/petshop/controller/bi/BiDashboardController.java:92`）
  - `BiDashboardServiceImpl.getAlertData`（`src/main/java/com/petshop/service/bi/impl/BiDashboardServiceImpl.java:41`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiDashboardServiceImpl.getAlertData`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `BiDashboardController.getAlerts:103` 错误返回：`return ResponseEntity.ok(ApiResponse.error("获取告警数据失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 100 行）：`return ResponseEntity.ok(ApiResponse.success(alertData));`
  - Controller 返回（第 103 行）：`return ResponseEntity.ok(ApiResponse.error("获取告警数据失败：" + e.getMessage()));`
  - 组装/转换：`BiDashboardServiceImpl.getAlertData` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> alertData = biDashboardService.getAlertData(limit);
            return ResponseEntity.ok(ApiResponse.success(alertData));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error("获取告警数据失败：" + e.getMessage()));
        }
```

`BiDashboardServiceImpl.getAlertData`（`src/main/java/com/petshop/service/bi/impl/BiDashboardServiceImpl.java:41`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiDashboardServiceImpl.getAlertData），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 39. `GET /api/admin/bi/dashboard/realtime` — 获取实时数据：获取 BI 仪表板的实时数据，包括在线用户、活跃订单等

- **接口标识**：`GET /api/admin/bi/dashboard/realtime`（Controller：`BiDashboardController.getRealtime`，`src/main/java/com/petshop/controller/bi/BiDashboardController.java:107`；方法头行 `109`）
- **模块/用途**：`bi`；获取实时数据：获取 BI 仪表板的实时数据，包括在线用户、活跃订单等
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `BiDashboardController.getRealtime`（`src/main/java/com/petshop/controller/bi/BiDashboardController.java:109`）
  - `BiDashboardServiceImpl.getRealtimeData`（`src/main/java/com/petshop/service/bi/impl/BiDashboardServiceImpl.java:47`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiDashboardServiceImpl.getRealtimeData`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `BiDashboardController.getRealtime:118` 错误返回：`return ResponseEntity.ok(ApiResponse.error("获取实时数据失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 115 行）：`return ResponseEntity.ok(ApiResponse.success(realtimeData));`
  - Controller 返回（第 118 行）：`return ResponseEntity.ok(ApiResponse.error("获取实时数据失败：" + e.getMessage()));`
  - 组装/转换：`BiDashboardServiceImpl.getRealtimeData` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> realtimeData = biDashboardService.getRealtimeData();
            return ResponseEntity.ok(ApiResponse.success(realtimeData));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error("获取实时数据失败：" + e.getMessage()));
        }
```

`BiDashboardServiceImpl.getRealtimeData`（`src/main/java/com/petshop/service/bi/impl/BiDashboardServiceImpl.java:47`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiDashboardServiceImpl.getRealtimeData），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 40. `GET /api/admin/bi/reports` — 获取报表列表：分页获取报表列表，支持筛选

- **接口标识**：`GET /api/admin/bi/reports`（Controller：`BiReportController.getReports`，`src/main/java/com/petshop/controller/bi/BiReportController.java:42`；方法头行 `44`）
- **模块/用途**：`bi`；获取报表列表：分页获取报表列表，支持筛选
- **返回类型**：`ApiResponse<com.baomidou.mybatisplus.core.metadata.IPage<BiReport>>`

**主要调用链**

- `BiReportController.getReports`（`src/main/java/com/petshop/controller/bi/BiReportController.java:44`）
  - `BiReportServiceImpl.getReports`（`src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java:25`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiReportServiceImpl.getReports`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 53 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Page<BiReport> page = new Page<>(current, size);
        com.baomidou.mybatisplus.core.metadata.IPage<BiReport> result = biReportService.getReports(page, reportType, businessDomain, keyword);
        return ApiResponse.success(result);
```

`BiReportServiceImpl.getReports`（`src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java:25`；方法体共 1 行）：

```java
        return new Page<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiReportServiceImpl.getReports），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 41. `GET /api/admin/bi/reports/{id}` — 获取报表详情：根据 ID 获取报表详细信息

- **接口标识**：`GET /api/admin/bi/reports/{id}`（Controller：`BiReportController.getReportById`，`src/main/java/com/petshop/controller/bi/BiReportController.java:57`；方法头行 `59`）
- **模块/用途**：`bi`；获取报表详情：根据 ID 获取报表详细信息
- **返回类型**：`ApiResponse<BiReport>`

**主要调用链**

- `BiReportController.getReportById`（`src/main/java/com/petshop/controller/bi/BiReportController.java:59`）
  - `BiReportServiceImpl.getReportById`（`src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java:31`）
    - `BaseMapper.selectById` **[READ]** 表 `bi_report`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java:31）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`bi_report`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectById` 查 `bi_report`：主键 id = 入参。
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
  - Controller 返回（第 62 行）：`return ApiResponse.success(report);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        BiReport report = biReportService.getReportById(id);
        return ApiResponse.success(report);
```

`BiReportServiceImpl.getReportById`（`src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java:31`；方法体共 1 行）：

```java
        return getById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 42. `POST /api/admin/bi/reports` — 创建报表：创建新的 BI 报表

- **接口标识**：`POST /api/admin/bi/reports`（Controller：`BiReportController.createReport`，`src/main/java/com/petshop/controller/bi/BiReportController.java:66`；方法头行 `68`）
- **模块/用途**：`bi`；创建报表：创建新的 BI 报表
- **返回类型**：`ApiResponse<BiReport>`

**主要调用链**

- `BiReportController.createReport`（`src/main/java/com/petshop/controller/bi/BiReportController.java:68`）
  - `BiReportServiceImpl.createReport`（`src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java:37`）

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
  - Controller 返回（第 71 行）：`return ApiResponse.success(report);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        BiReport report = biReportService.createReport(reportDTO);
        return ApiResponse.success(report);
```

`BiReportServiceImpl.createReport`（`src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java:37`；方法体共 2 行）：

```java
        BiReport report = new BiReport();
        return report;
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 43. `PUT /api/admin/bi/reports/{id}` — 更新报表：更新现有报表信息

- **接口标识**：`PUT /api/admin/bi/reports/{id}`（Controller：`BiReportController.updateReport`，`src/main/java/com/petshop/controller/bi/BiReportController.java:75`；方法头行 `77`）
- **模块/用途**：`bi`；更新报表：更新现有报表信息
- **返回类型**：`ApiResponse<BiReport>`

**主要调用链**

- `BiReportController.updateReport`（`src/main/java/com/petshop/controller/bi/BiReportController.java:77`）
  - `BiReportServiceImpl.updateReport`（`src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java:44`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiReportServiceImpl.updateReport`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 81 行）：`return ApiResponse.success(report);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        BiReport report = biReportService.updateReport(id, reportDTO);
        return ApiResponse.success(report);
```

`BiReportServiceImpl.updateReport`（`src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java:44`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiReportServiceImpl.updateReport），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 44. `DELETE /api/admin/bi/reports/{id}` — 删除报表：根据 ID 删除报表

- **接口标识**：`DELETE /api/admin/bi/reports/{id}`（Controller：`BiReportController.deleteReport`，`src/main/java/com/petshop/controller/bi/BiReportController.java:85`；方法头行 `87`）
- **模块/用途**：`bi`；删除报表：根据 ID 删除报表
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BiReportController.deleteReport`（`src/main/java/com/petshop/controller/bi/BiReportController.java:87`）
  - `BiReportServiceImpl.deleteReport`（`src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java:50`）
    - `BaseMapper.deleteById` **[DELETE]** 表 `bi_report`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java:50）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：`DELETE` `bi_report`（`BaseMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`bi_report`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：删除 `bi_report`：物理删除（未发现 @TableLogic）；`BaseMapper.deleteById`。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `BiReportServiceImpl.deleteReport:52` → `BaseMapper.deleteById` **DELETE** `bi_report`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`bi_report` UNIQUE(report_code)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在并发更新风险：未见乐观锁/行锁/条件更新影响行数校验或同步锁；先读后写或状态检查与更新分离时可能后写覆盖先写（待确认数据库隔离级别与业务容忍度）
- **返回数据组装逻辑**：
  - Controller 返回（第 90 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        biReportService.deleteReport(id);
        return ApiResponse.success(null);
```

`BiReportServiceImpl.deleteReport`（`src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java:50`；方法体共 1 行）：

```java
        removeById(id);
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 45. `GET /api/admin/bi/reports/templates` — 获取报表模板：获取可用的报表模板列表

- **接口标识**：`GET /api/admin/bi/reports/templates`（Controller：`BiReportController.getReportTemplates`，`src/main/java/com/petshop/controller/bi/BiReportController.java:94`；方法头行 `96`）
- **模块/用途**：`bi`；获取报表模板：获取可用的报表模板列表
- **返回类型**：`ApiResponse<List<BiReportTemplate>>`

**主要调用链**

- `BiReportController.getReportTemplates`（`src/main/java/com/petshop/controller/bi/BiReportController.java:96`）
  - `BiReportServiceImpl.getReportTemplates`（`src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java:56`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiReportServiceImpl.getReportTemplates`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 99 行）：`return ApiResponse.success(templates);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<BiReportTemplate> templates = biReportService.getReportTemplates(templateType);
        return ApiResponse.success(templates);
```

`BiReportServiceImpl.getReportTemplates`（`src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java:56`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiReportServiceImpl.getReportTemplates），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 46. `GET /api/admin/bi/reports/{id}/export/excel` — 导出报表为 Excel：将报表数据导出为 Excel 文件

- **接口标识**：`GET /api/admin/bi/reports/{id}/export/excel`（Controller：`BiReportController.exportToExcel`，`src/main/java/com/petshop/controller/bi/BiReportController.java:103`；方法头行 `105`）
- **模块/用途**：`bi`；导出报表为 Excel：将报表数据导出为 Excel 文件
- **返回类型**：`ResponseEntity<ByteArrayResource>`

**主要调用链**

- `BiReportController.exportToExcel`（`src/main/java/com/petshop/controller/bi/BiReportController.java:105`）
  - `BiReportServiceImpl.exportReportToExcel`（`src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java:62`）
  - `BaseMapper.selectById` **[READ]** 表 `bi_report`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/bi/BiReportController.java:105）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `BiReportController.createDownloadResponse`（`src/main/java/com/petshop/controller/bi/BiReportController.java:168`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`bi_report`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiReportServiceImpl.exportReportToExcel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectById` 查 `bi_report`：主键 id = 入参。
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
  - Controller 返回（第 110 行）：`return createDownloadResponse(data, report.getReportName() + ".xlsx", MediaType.APPLICATION_OCTET_STREAM);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        byte[] data = biReportService.exportReportToExcel(id);
        BiReport report = biReportService.getById(id);

        return createDownloadResponse(data, report.getReportName() + ".xlsx", MediaType.APPLICATION_OCTET_STREAM);
```

`BiReportServiceImpl.exportReportToExcel`（`src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java:62`；方法体共 1 行）：

```java
        return new byte[0];
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 47. `GET /api/admin/bi/reports/{id}/export/pdf` — 导出报表为 PDF：将报表数据导出为 PDF 文件

- **接口标识**：`GET /api/admin/bi/reports/{id}/export/pdf`（Controller：`BiReportController.exportToPdf`，`src/main/java/com/petshop/controller/bi/BiReportController.java:114`；方法头行 `116`）
- **模块/用途**：`bi`；导出报表为 PDF：将报表数据导出为 PDF 文件
- **返回类型**：`ResponseEntity<ByteArrayResource>`

**主要调用链**

- `BiReportController.exportToPdf`（`src/main/java/com/petshop/controller/bi/BiReportController.java:116`）
  - `BiReportServiceImpl.exportReportToPdf`（`src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java:68`）
  - `BaseMapper.selectById` **[READ]** 表 `bi_report`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/bi/BiReportController.java:116）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `BiReportController.createDownloadResponse`（`src/main/java/com/petshop/controller/bi/BiReportController.java:168`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`bi_report`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiReportServiceImpl.exportReportToPdf`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectById` 查 `bi_report`：主键 id = 入参。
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
  - Controller 返回（第 121 行）：`return createDownloadResponse(data, report.getReportName() + ".pdf", MediaType.APPLICATION_PDF);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        byte[] data = biReportService.exportReportToPdf(id);
        BiReport report = biReportService.getById(id);

        return createDownloadResponse(data, report.getReportName() + ".pdf", MediaType.APPLICATION_PDF);
```

`BiReportServiceImpl.exportReportToPdf`（`src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java:68`；方法体共 1 行）：

```java
        return new byte[0];
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 48. `GET /api/admin/bi/reports/{id}/export/csv` — 导出报表为 CSV：将报表数据导出为 CSV 文件

- **接口标识**：`GET /api/admin/bi/reports/{id}/export/csv`（Controller：`BiReportController.exportToCsv`，`src/main/java/com/petshop/controller/bi/BiReportController.java:125`；方法头行 `127`）
- **模块/用途**：`bi`；导出报表为 CSV：将报表数据导出为 CSV 文件
- **返回类型**：`ResponseEntity<ByteArrayResource>`

**主要调用链**

- `BiReportController.exportToCsv`（`src/main/java/com/petshop/controller/bi/BiReportController.java:127`）
  - `BiReportServiceImpl.exportReportToCsv`（`src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java:74`）
  - `BaseMapper.selectById` **[READ]** 表 `bi_report`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/bi/BiReportController.java:127）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `BiReportController.createDownloadResponse`（`src/main/java/com/petshop/controller/bi/BiReportController.java:168`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`bi_report`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiReportServiceImpl.exportReportToCsv`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectById` 查 `bi_report`：主键 id = 入参。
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
  - Controller 返回（第 132 行）：`return createDownloadResponse(data, report.getReportName() + ".csv", MediaType.TEXT_PLAIN);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        byte[] data = biReportService.exportReportToCsv(id);
        BiReport report = biReportService.getById(id);

        return createDownloadResponse(data, report.getReportName() + ".csv", MediaType.TEXT_PLAIN);
```

`BiReportServiceImpl.exportReportToCsv`（`src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java:74`；方法体共 1 行）：

```java
        return new byte[0];
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 49. `POST /api/admin/bi/reports/{id}/share` — 分享报表：生成报表分享链接

- **接口标识**：`POST /api/admin/bi/reports/{id}/share`（Controller：`BiReportController.shareReport`，`src/main/java/com/petshop/controller/bi/BiReportController.java:136`；方法头行 `138`）
- **模块/用途**：`bi`；分享报表：生成报表分享链接
- **返回类型**：`ApiResponse<Map<String, String>>`

**主要调用链**

- `BiReportController.shareReport`（`src/main/java/com/petshop/controller/bi/BiReportController.java:138`）
  - `BiReportServiceImpl.shareReport`（`src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java:80`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiReportServiceImpl.shareReport`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 147 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiReportController.shareReport` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        String shareToken = biReportService.shareReport(id, shareConfig);

        Map<String, String> result = new HashMap<>();
        result.put("shareToken", shareToken);
        result.put("shareUrl", "/api/admin/bi/reports/shared/" + id + "?token=" + shareToken);

        return ApiResponse.success(result);
```

`BiReportServiceImpl.shareReport`（`src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java:80`；方法体共 1 行）：

```java
        return "";
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiReportServiceImpl.shareReport），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 50. `GET /api/admin/bi/reports/scheduled` — 获取定时报表任务：获取所有定时生成的报表任务

- **接口标识**：`GET /api/admin/bi/reports/scheduled`（Controller：`BiReportController.getScheduledReports`，`src/main/java/com/petshop/controller/bi/BiReportController.java:151`；方法头行 `153`）
- **模块/用途**：`bi`；获取定时报表任务：获取所有定时生成的报表任务
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `BiReportController.getScheduledReports`（`src/main/java/com/petshop/controller/bi/BiReportController.java:153`）
  - `BiReportController.getScheduledTasksFromService`（`src/main/java/com/petshop/controller/bi/BiReportController.java:179`）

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
  - Controller 返回（第 155 行）：`return ApiResponse.success(scheduledTasks);`
  - 组装/转换：`BiReportController.getScheduledTasksFromService` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<Map<String, Object>> scheduledTasks = getScheduledTasksFromService();
        return ApiResponse.success(scheduledTasks);
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 51. `POST /api/admin/bi/reports/{id}/schedule` — 设置定时生成报表：为报表设置定时生成任务

- **接口标识**：`POST /api/admin/bi/reports/{id}/schedule`（Controller：`BiReportController.scheduleReport`，`src/main/java/com/petshop/controller/bi/BiReportController.java:159`；方法头行 `161`）
- **模块/用途**：`bi`；设置定时生成报表：为报表设置定时生成任务
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BiReportController.scheduleReport`（`src/main/java/com/petshop/controller/bi/BiReportController.java:161`）
  - `BiReportServiceImpl.scheduleReportGeneration`（`src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java:86`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiReportServiceImpl.scheduleReportGeneration`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 165 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        biReportService.scheduleReportGeneration(id, cronExpression);
        return ApiResponse.success(null);
```

`BiReportServiceImpl.scheduleReportGeneration`（`src/main/java/com/petshop/service/bi/impl/BiReportServiceImpl.java:86`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiReportServiceImpl.scheduleReportGeneration），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 52. `GET /api/admin/bi/alert-actions` — 获取处置记录列表：分页获取预警处置记录列表

- **接口标识**：`GET /api/admin/bi/alert-actions`（Controller：`BiAlertActionController.getAlertActions`，`src/main/java/com/petshop/controller/api/BiAlertActionController.java:34`；方法头行 `36`）
- **模块/用途**：`bi`；获取处置记录列表：分页获取预警处置记录列表
- **返回类型**：`ApiResponse<Page<BiAlertActionDTO>>`

**主要调用链**

- `BiAlertActionController.getAlertActions`（`src/main/java/com/petshop/controller/api/BiAlertActionController.java:36`）
  - `BiAlertActionServiceImpl.getAllActions`（`src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java:52`）
    - `BaseMapper.selectList` **[READ]** 表 `bi_alert_action`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java:52）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `BiAlertActionController.convertToDTO`（`src/main/java/com/petshop/controller/api/BiAlertActionController.java:161`）
  - `BiAlertActionServiceImpl.getAllActions`（`src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java:52`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`bi_alert_action`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`BiAlertActionController.getAlertActions` → `BiAlertActionController.convertToDTO` [遗留核心业务]（BiAlertActionController:49）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectList` 查 `bi_alert_action`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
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
  - Controller 返回（第 55 行）：`return ApiResponse.success(page);`
  - 组装/转换：`BiAlertActionController.getAlertActions` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Page<BiAlertActionDTO> page = new Page<>(current, size);

        List<BiAlertActionDTO> actions = biAlertActionService.getAllActions()
            .stream()
            .skip((long) (current - 1) * size)
            .limit(size)
            .map(this::convertToDTO)
            .collect(Collectors.toList());

        page.setRecords(actions);
        page.setTotal(biAlertActionService.getAllActions().size());

        return ApiResponse.success(page);
```

`BiAlertActionServiceImpl.getAllActions`（`src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java:52`；方法体共 1 行）：

```java
        return list();
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 53. `GET /api/admin/bi/alert-actions/{id}` — 获取处置记录详情：根据 ID 获取处置记录详情

- **接口标识**：`GET /api/admin/bi/alert-actions/{id}`（Controller：`BiAlertActionController.getAlertAction`，`src/main/java/com/petshop/controller/api/BiAlertActionController.java:59`；方法头行 `61`）
- **模块/用途**：`bi`；获取处置记录详情：根据 ID 获取处置记录详情
- **返回类型**：`ApiResponse<BiAlertActionDTO>`

**主要调用链**

- `BiAlertActionController.getAlertAction`（`src/main/java/com/petshop/controller/api/BiAlertActionController.java:61`）
  - `BiAlertActionServiceImpl.getActionById`（`src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java:58`）
    - `BaseMapper.selectById` **[READ]** 表 `bi_alert_action`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java:58）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `BiAlertActionController.convertToDTO`（`src/main/java/com/petshop/controller/api/BiAlertActionController.java:161`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`bi_alert_action`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`BiAlertActionController.getAlertAction` → `BiAlertActionController.convertToDTO` [遗留核心业务]（BiAlertActionController:67）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectById` 查 `bi_alert_action`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `action == null` 时 → `return ApiResponse.error(404, "处置记录不存在")`（BiAlertActionController.getAlertAction:64）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `BiAlertActionController.getAlertAction:64` `action == null` → `return ApiResponse.error(404, "处置记录不存在")`
- **异常触发条件**：
  - `BiAlertActionController.getAlertAction:65` 错误返回：`return ApiResponse.error(404, "处置记录不存在");`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 65 行）：`return ApiResponse.error(404, "处置记录不存在");`
  - Controller 返回（第 67 行）：`return ApiResponse.success(convertToDTO(action));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        BiAlertAction action = biAlertActionService.getActionById(id);
        if (action == null) {
            return ApiResponse.error(404, "处置记录不存在");
        }
        return ApiResponse.success(convertToDTO(action));
```

`BiAlertActionServiceImpl.getActionById`（`src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java:58`；方法体共 1 行）：

```java
        return getById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 54. `POST /api/admin/bi/alert-actions/{id}/confirm` — 确认处置：确认预警处置操作

- **接口标识**：`POST /api/admin/bi/alert-actions/{id}/confirm`（Controller：`BiAlertActionController.confirmAction`，`src/main/java/com/petshop/controller/api/BiAlertActionController.java:71`；方法头行 `73`）
- **模块/用途**：`bi`；确认处置：确认预警处置操作
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BiAlertActionController.confirmAction`（`src/main/java/com/petshop/controller/api/BiAlertActionController.java:73`）
  - `BiAlertActionServiceImpl.confirmAction`（`src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java:42`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：BiAlertActionController.confirmAction:76 SecurityContextHolder.getContext().getAuthentication().getName(); biAlertActionService.confirmAc…；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiAlertActionServiceImpl.confirmAction`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：BiAlertActionController.confirmAction:76 SecurityContextHolder.getContext().getAuthentication().getName(); biAlertActionService.confirmAction(id,
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 78 行）：`return ApiResponse.success("处置已确认", null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        String currentUsername = SecurityContextHolder.getContext().getAuthentication().getName();
        biAlertActionService.confirmAction(id, currentUsername);
        return ApiResponse.success("处置已确认", null);
```

`BiAlertActionServiceImpl.confirmAction`（`src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java:42`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiAlertActionServiceImpl.confirmAction），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 55. `POST /api/admin/bi/alert-actions/{id}/undo` — 撤销处置：撤销已执行的预警处置操作

- **接口标识**：`POST /api/admin/bi/alert-actions/{id}/undo`（Controller：`BiAlertActionController.undoAction`，`src/main/java/com/petshop/controller/api/BiAlertActionController.java:82`；方法头行 `84`）
- **模块/用途**：`bi`；撤销处置：撤销已执行的预警处置操作
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BiAlertActionController.undoAction`（`src/main/java/com/petshop/controller/api/BiAlertActionController.java:84`）
  - `BiAlertActionServiceImpl.undoAction`（`src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java:47`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiAlertActionServiceImpl.undoAction`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 88 行）：`return ApiResponse.success("处置已撤销", null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        biAlertActionService.undoAction(id, reason);
        return ApiResponse.success("处置已撤销", null);
```

`BiAlertActionServiceImpl.undoAction`（`src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java:47`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiAlertActionServiceImpl.undoAction），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 56. `POST /api/admin/bi/alert-actions` — 执行处置行动：执行预警处置行动

- **接口标识**：`POST /api/admin/bi/alert-actions`（Controller：`BiAlertActionController.executeAction`，`src/main/java/com/petshop/controller/api/BiAlertActionController.java:92`；方法头行 `94`）
- **模块/用途**：`bi`；执行处置行动：执行预警处置行动
- **返回类型**：`ApiResponse<BiAlertActionDTO>`

**主要调用链**

- `BiAlertActionController.executeAction`（`src/main/java/com/petshop/controller/api/BiAlertActionController.java:94`）
  - `BiAlertActionServiceImpl.executeAction`（`src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java:21`）
  - `BiAlertActionController.convertToDTO`（`src/main/java/com/petshop/controller/api/BiAlertActionController.java:161`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`BiAlertActionController.executeAction` → `BiAlertActionController.convertToDTO` [遗留核心业务]（BiAlertActionController:103）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiAlertActionServiceImpl.executeAction`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 103 行）：`return ApiResponse.success("处置行动执行成功", convertToDTO(action));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        BiAlertAction action = biAlertActionService.executeAction(alertId, actionType, targetType, targetId);
        return ApiResponse.success("处置行动执行成功", convertToDTO(action));
```

`BiAlertActionServiceImpl.executeAction`（`src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java:21`；方法体共 1 行）：

```java
        return new BiAlertAction();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiAlertActionServiceImpl.executeAction），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 57. `POST /api/admin/bi/alert-actions/demote` — 降权处置：对商家进行降权处置

- **接口标识**：`POST /api/admin/bi/alert-actions/demote`（Controller：`BiAlertActionController.demoteMerchant`，`src/main/java/com/petshop/controller/api/BiAlertActionController.java:107`；方法头行 `109`）
- **模块/用途**：`bi`；降权处置：对商家进行降权处置
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BiAlertActionController.demoteMerchant`（`src/main/java/com/petshop/controller/api/BiAlertActionController.java:109`）
  - `BiAlertActionServiceImpl.demoteMerchant`（`src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java:27`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiAlertActionServiceImpl.demoteMerchant`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 113 行）：`return ApiResponse.success("商家降权成功", null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        biAlertActionService.demoteMerchant(merchantId, demoteRate);
        return ApiResponse.success("商家降权成功", null);
```

`BiAlertActionServiceImpl.demoteMerchant`（`src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java:27`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiAlertActionServiceImpl.demoteMerchant），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 58. `POST /api/admin/bi/alert-actions/freeze` — 冻结商家：冻结商家账号

- **接口标识**：`POST /api/admin/bi/alert-actions/freeze`（Controller：`BiAlertActionController.freezeMerchant`，`src/main/java/com/petshop/controller/api/BiAlertActionController.java:117`；方法头行 `119`）
- **模块/用途**：`bi`；冻结商家：冻结商家账号
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BiAlertActionController.freezeMerchant`（`src/main/java/com/petshop/controller/api/BiAlertActionController.java:119`）
  - `BiAlertActionServiceImpl.freezeMerchant`（`src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java:32`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiAlertActionServiceImpl.freezeMerchant`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 123 行）：`return ApiResponse.success("商家已冻结", null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        biAlertActionService.freezeMerchant(merchantId, reason);
        return ApiResponse.success("商家已冻结", null);
```

`BiAlertActionServiceImpl.freezeMerchant`（`src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java:32`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiAlertActionServiceImpl.freezeMerchant），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 59. `POST /api/admin/bi/alert-actions/remove-product` — 下架商品：下架违规商品

- **接口标识**：`POST /api/admin/bi/alert-actions/remove-product`（Controller：`BiAlertActionController.removeProduct`，`src/main/java/com/petshop/controller/api/BiAlertActionController.java:127`；方法头行 `129`）
- **模块/用途**：`bi`；下架商品：下架违规商品
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BiAlertActionController.removeProduct`（`src/main/java/com/petshop/controller/api/BiAlertActionController.java:129`）
  - `BiAlertActionServiceImpl.removeProduct`（`src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java:37`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiAlertActionServiceImpl.removeProduct`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 132 行）：`return ApiResponse.success("商品已下架", null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        biAlertActionService.removeProduct(productId);
        return ApiResponse.success("商品已下架", null);
```

`BiAlertActionServiceImpl.removeProduct`（`src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java:37`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiAlertActionServiceImpl.removeProduct），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 60. `GET /api/admin/bi/alert-actions/stats` — 获取处置统计：获取处置记录统计数据

- **接口标识**：`GET /api/admin/bi/alert-actions/stats`（Controller：`BiAlertActionController.getActionStats`，`src/main/java/com/petshop/controller/api/BiAlertActionController.java:136`；方法头行 `138`）
- **模块/用途**：`bi`；获取处置统计：获取处置记录统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAlertActionController.getActionStats`（`src/main/java/com/petshop/controller/api/BiAlertActionController.java:138`）
  - `BiAlertActionServiceImpl.getAllActions`（`src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java:52`）
    - `BaseMapper.selectList` **[READ]** 表 `bi_alert_action`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java:52）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`bi_alert_action`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectList` 查 `bi_alert_action`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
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
  - Controller 返回（第 155 行）：`return ApiResponse.success(stats);`
  - 组装/转换：`BiAlertActionController.getActionStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> stats = new HashMap<>();

        List<BiAlertAction> allActions = biAlertActionService.getAllActions();

        stats.put("total", allActions.size());
        stats.put("confirmed", allActions.stream().filter(BiAlertAction::getIsConfirmed).count());
        stats.put("unconfirmed", allActions.stream().filter(a -> !a.getIsConfirmed()).count());
        stats.put("undone", allActions.stream().filter(BiAlertAction::getIsUndone).count());

        stats.put("demote", allActions.stream().filter(a -> "demote".equals(a.getActionType())).count());
        stats.put("restore", allActions.stream().filter(a -> "restore".equals(a.getActionType())).count());
        stats.put("limit", allActions.stream().filter(a -> "limit".equals(a.getActionType())).count());
        stats.put("suspend", allActions.stream().filter(a -> "suspend".equals(a.getActionType())).count());

        return ApiResponse.success(stats);
```

`BiAlertActionServiceImpl.getAllActions`（`src/main/java/com/petshop/service/bi/impl/BiAlertActionServiceImpl.java:52`；方法体共 1 行）：

```java
        return list();
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 61. `GET /api/admin/bi/alerts/rules` — 获取告警规则列表：分页获取告警规则列表，支持筛选

- **接口标识**：`GET /api/admin/bi/alerts/rules`（Controller：`BiAlertController.getAlertRules`，`src/main/java/com/petshop/controller/api/BiAlertController.java:30`；方法头行 `32`）
- **模块/用途**：`bi`；获取告警规则列表：分页获取告警规则列表，支持筛选
- **返回类型**：`ApiResponse<Page<BiAlertRule>>`

**主要调用链**

- `BiAlertController.getAlertRules`（`src/main/java/com/petshop/controller/api/BiAlertController.java:32`）
  - `BiAlertServiceImpl.getAlertRules`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:23`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiAlertServiceImpl.getAlertRules`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 39 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Page<BiAlertRule> page = new Page<>(current, size);
        Page<BiAlertRule> result = biAlertService.getAlertRules(page, alertLevel, isEnabled);
        return ApiResponse.success(result);
```

`BiAlertServiceImpl.getAlertRules`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:23`；方法体共 1 行）：

```java
        return new Page<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiAlertServiceImpl.getAlertRules），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 62. `POST /api/admin/bi/alerts/rules` — 创建告警规则：创建新的告警规则

- **接口标识**：`POST /api/admin/bi/alerts/rules`（Controller：`BiAlertController.createAlertRule`，`src/main/java/com/petshop/controller/api/BiAlertController.java:43`；方法头行 `45`）
- **模块/用途**：`bi`；创建告警规则：创建新的告警规则
- **返回类型**：`ApiResponse<BiAlertRule>`

**主要调用链**

- `BiAlertController.createAlertRule`（`src/main/java/com/petshop/controller/api/BiAlertController.java:45`）
  - `BiAlertServiceImpl.createAlertRule`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiAlertServiceImpl.createAlertRule`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 48 行）：`return ApiResponse.success("告警规则创建成功", rule);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        BiAlertRule rule = biAlertService.createAlertRule(ruleDTO);
        return ApiResponse.success("告警规则创建成功", rule);
```

`BiAlertServiceImpl.createAlertRule`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:29`；方法体共 1 行）：

```java
        return new BiAlertRule();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiAlertServiceImpl.createAlertRule），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 63. `PUT /api/admin/bi/alerts/rules/{id}` — 更新告警规则：更新现有告警规则

- **接口标识**：`PUT /api/admin/bi/alerts/rules/{id}`（Controller：`BiAlertController.updateAlertRule`，`src/main/java/com/petshop/controller/api/BiAlertController.java:52`；方法头行 `54`）
- **模块/用途**：`bi`；更新告警规则：更新现有告警规则
- **返回类型**：`ApiResponse<BiAlertRule>`

**主要调用链**

- `BiAlertController.updateAlertRule`（`src/main/java/com/petshop/controller/api/BiAlertController.java:54`）
  - `BiAlertServiceImpl.updateAlertRule`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:35`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiAlertServiceImpl.updateAlertRule`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 58 行）：`return ApiResponse.success("告警规则更新成功", rule);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        BiAlertRule rule = biAlertService.updateAlertRule(id, ruleDTO);
        return ApiResponse.success("告警规则更新成功", rule);
```

`BiAlertServiceImpl.updateAlertRule`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:35`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiAlertServiceImpl.updateAlertRule），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 64. `DELETE /api/admin/bi/alerts/rules/{id}` — 删除告警规则：删除指定的告警规则

- **接口标识**：`DELETE /api/admin/bi/alerts/rules/{id}`（Controller：`BiAlertController.deleteAlertRule`，`src/main/java/com/petshop/controller/api/BiAlertController.java:62`；方法头行 `64`）
- **模块/用途**：`bi`；删除告警规则：删除指定的告警规则
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BiAlertController.deleteAlertRule`（`src/main/java/com/petshop/controller/api/BiAlertController.java:64`）
  - `BiAlertServiceImpl.deleteAlertRule`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:41`）
    - `BaseMapper.deleteById` **[DELETE]** 表 `bi_alert_rule`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:41）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：`DELETE` `bi_alert_rule`（`BaseMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`bi_alert_rule`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：删除 `bi_alert_rule`：物理删除（未发现 @TableLogic）；`BaseMapper.deleteById`。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `BiAlertServiceImpl.deleteAlertRule:43` → `BaseMapper.deleteById` **DELETE** `bi_alert_rule`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`bi_alert_rule` UNIQUE(rule_code)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在并发更新风险：未见乐观锁/行锁/条件更新影响行数校验或同步锁；先读后写或状态检查与更新分离时可能后写覆盖先写（待确认数据库隔离级别与业务容忍度）
- **返回数据组装逻辑**：
  - Controller 返回（第 67 行）：`return ApiResponse.success("告警规则删除成功", null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        biAlertService.deleteAlertRule(id);
        return ApiResponse.success("告警规则删除成功", null);
```

`BiAlertServiceImpl.deleteAlertRule`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:41`；方法体共 1 行）：

```java
        removeById(id);
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 65. `POST /api/admin/bi/alerts/test/{id}` — 测试告警规则：测试告警规则是否能正常触发

- **接口标识**：`POST /api/admin/bi/alerts/test/{id}`（Controller：`BiAlertController.testAlertRule`，`src/main/java/com/petshop/controller/api/BiAlertController.java:71`；方法头行 `73`）
- **模块/用途**：`bi`；测试告警规则：测试告警规则是否能正常触发
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BiAlertController.testAlertRule`（`src/main/java/com/petshop/controller/api/BiAlertController.java:73`）
  - `BiAlertServiceImpl.testAlertRule`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:47`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiAlertServiceImpl.testAlertRule`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 76 行）：`return ApiResponse.success("告警规则测试完成", null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        biAlertService.testAlertRule(id);
        return ApiResponse.success("告警规则测试完成", null);
```

`BiAlertServiceImpl.testAlertRule`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:47`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiAlertServiceImpl.testAlertRule），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 66. `GET /api/admin/bi/alerts/logs` — 获取告警日志列表：获取告警日志列表，支持筛选

- **接口标识**：`GET /api/admin/bi/alerts/logs`（Controller：`BiAlertController.getAlertLogs`，`src/main/java/com/petshop/controller/api/BiAlertController.java:80`；方法头行 `82`）
- **模块/用途**：`bi`；获取告警日志列表：获取告警日志列表，支持筛选
- **返回类型**：`ApiResponse<List<BiAlertLog>>`

**主要调用链**

- `BiAlertController.getAlertLogs`（`src/main/java/com/petshop/controller/api/BiAlertController.java:82`）
  - `BiAlertServiceImpl.getAlertLogs`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:52`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiAlertServiceImpl.getAlertLogs`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 88 行）：`return ApiResponse.success(logs);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<BiAlertLog> logs = biAlertService.getAlertLogs(startDate, endDate, alertLevel, isHandled);
        return ApiResponse.success(logs);
```

`BiAlertServiceImpl.getAlertLogs`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:52`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiAlertServiceImpl.getAlertLogs），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 67. `GET /api/admin/bi/alerts/logs/page` — 分页获取告警日志：分页获取告警日志列表

- **接口标识**：`GET /api/admin/bi/alerts/logs/page`（Controller：`BiAlertController.getAlertLogsPage`，`src/main/java/com/petshop/controller/api/BiAlertController.java:92`；方法头行 `94`）
- **模块/用途**：`bi`；分页获取告警日志：分页获取告警日志列表
- **返回类型**：`ApiResponse<Page<BiAlertLog>>`

**主要调用链**

- `BiAlertController.getAlertLogsPage`（`src/main/java/com/petshop/controller/api/BiAlertController.java:94`）
  - `BiAlertServiceImpl.getAlertLogsPage`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:58`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiAlertServiceImpl.getAlertLogsPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 103 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Page<BiAlertLog> page = new Page<>(current, size);
        Page<BiAlertLog> result = biAlertService.getAlertLogsPage(page, startDate, endDate, alertLevel, isHandled);
        return ApiResponse.success(result);
```

`BiAlertServiceImpl.getAlertLogsPage`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:58`；方法体共 1 行）：

```java
        return new Page<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiAlertServiceImpl.getAlertLogsPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 68. `POST /api/admin/bi/alerts/logs/{id}/handle` — 处理告警：标记告警为已处理

- **接口标识**：`POST /api/admin/bi/alerts/logs/{id}/handle`（Controller：`BiAlertController.handleAlert`，`src/main/java/com/petshop/controller/api/BiAlertController.java:107`；方法头行 `109`）
- **模块/用途**：`bi`；处理告警：标记告警为已处理
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BiAlertController.handleAlert`（`src/main/java/com/petshop/controller/api/BiAlertController.java:109`）
  - `BiAlertController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/BiAlertController.java:157`）
  - `BiAlertServiceImpl.handleAlert`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:64`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：BiAlertController.getCurrentUserId:159 SecurityContextHolder.getContext().getAuthentication().getName();；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`BiAlertController.handleAlert` → `BiAlertController.getCurrentUserId` [遗留核心业务]（BiAlertController:113）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiAlertServiceImpl.handleAlert`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - 安全上下文/登录态操作：BiAlertController.getCurrentUserId:159 SecurityContextHolder.getContext().getAuthentication().getName();
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 115 行）：`return ApiResponse.success("告警已处理", null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long currentUserId = getCurrentUserId();
        biAlertService.handleAlert(id, currentUserId, remark);
        return ApiResponse.success("告警已处理", null);
```

`BiAlertServiceImpl.handleAlert`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:64`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiAlertServiceImpl.handleAlert），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 69. `POST /api/admin/bi/alerts/trigger/{ruleId}` — 手动触发告警：手动触发指定规则的告警

- **接口标识**：`POST /api/admin/bi/alerts/trigger/{ruleId}`（Controller：`BiAlertController.triggerAlert`，`src/main/java/com/petshop/controller/api/BiAlertController.java:119`；方法头行 `121`）
- **模块/用途**：`bi`；手动触发告警：手动触发指定规则的告警
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BiAlertController.triggerAlert`（`src/main/java/com/petshop/controller/api/BiAlertController.java:121`）
  - `BiAlertServiceImpl.triggerAlert`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:74`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiAlertServiceImpl.triggerAlert`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 126 行）：`return ApiResponse.success("告警已触发", null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        biAlertService.triggerAlert(ruleId, alertContent, alertData);
        return ApiResponse.success("告警已触发", null);
```

`BiAlertServiceImpl.triggerAlert`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:74`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiAlertServiceImpl.triggerAlert），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 70. `GET /api/admin/bi/alerts/stats` — 获取告警统计：获取告警统计数据

- **接口标识**：`GET /api/admin/bi/alerts/stats`（Controller：`BiAlertController.getAlertStats`，`src/main/java/com/petshop/controller/api/BiAlertController.java:130`；方法头行 `132`）
- **模块/用途**：`bi`；获取告警统计：获取告警统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiAlertController.getAlertStats`（`src/main/java/com/petshop/controller/api/BiAlertController.java:132`）
  - `BiAlertServiceImpl.getAlertLogs`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:52`）
  - `BiAlertServiceImpl.getAlertLogs`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:52`） — 已展开（见前）
  - `BiAlertServiceImpl.getAlertLogs`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:52`） — 已展开（见前）
  - `BiAlertServiceImpl.getAlertLogs`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:52`） — 已展开（见前）
  - `BiAlertServiceImpl.getAlertLogs`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:52`） — 已展开（见前）
  - `BiAlertServiceImpl.getAlertLogs`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:52`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiAlertServiceImpl.getAlertLogs`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 150 行）：`return ApiResponse.success(stats);`
  - 组装/转换：`BiAlertController.getAlertStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> stats = new HashMap<>();

        List<BiAlertLog> allLogs = biAlertService.getAlertLogs(startDate, endDate, null, null);
        stats.put("total", allLogs.size());

        stats.put("info", biAlertService.getAlertLogs(startDate, endDate, "info", null).size());
        stats.put("warning", biAlertService.getAlertLogs(startDate, endDate, "warning", null).size());
        stats.put("critical", biAlertService.getAlertLogs(startDate, endDate, "critical", null).size());

        stats.put("handled", biAlertService.getAlertLogs(startDate, endDate, null, true).size());
        stats.put("unhandled", biAlertService.getAlertLogs(startDate, endDate, null, false).size());

        return ApiResponse.success(stats);
```

`BiAlertServiceImpl.getAlertLogs`（`src/main/java/com/petshop/service/bi/impl/BiAlertServiceImpl.java:52`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiAlertServiceImpl.getAlertLogs），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 71. `GET /api/admin/bi/predictions/sales` — 销售趋势预测：基于历史数据预测销售趋势

- **接口标识**：`GET /api/admin/bi/predictions/sales`（Controller：`BiPredictionController.predictSalesTrend`，`src/main/java/com/petshop/controller/api/BiPredictionController.java:23`；方法头行 `25`）
- **模块/用途**：`bi`；销售趋势预测：基于历史数据预测销售趋势
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiPredictionController.predictSalesTrend`（`src/main/java/com/petshop/controller/api/BiPredictionController.java:25`）
  - `BiPredictionService.predictSalesTrend`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:29`）
    - `BiPredictionService.generateHistoricalSalesData`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:205`）
    - `BiPredictionService.performLinearRegression`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:233`）
    - `BiPredictionService.calculateTrend`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:278`）
    - `BiPredictionService.calculateConfidenceLevel`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:288`）
    - `BiPredictionService.generateSalesRecommendation`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:295`）
  - `BiPredictionServiceImpl.predictSalesTrend`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:31`）
    - `BiPredictionServiceImpl.generateHistoricalSalesData`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:207`）
    - `BiPredictionServiceImpl.performLinearRegression`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:235`）
    - `BiPredictionServiceImpl.calculateTrend`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:280`）
    - `BiPredictionServiceImpl.calculateConfidenceLevel`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:290`）
    - `BiPredictionServiceImpl.generateSalesRecommendation`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:297`）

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
  - 拒绝/异常业务规则：当 `n < 2` 时 → `throw new IllegalArgumentException("数据点不足，无法进行回归分析")`（BiPredictionService.performLinearRegression:235）；当 `n < 2` 时 → `throw new IllegalArgumentException("数据点不足，无法进行回归分析")`（BiPredictionServiceImpl.performLinearRegression:237）。
- **关键分支条件**：
  - [拒绝/异常] `BiPredictionService.performLinearRegression:235` `n < 2` → `throw new IllegalArgumentException("数据点不足，无法进行回归分析")`
  - [分支] `BiPredictionService.calculateTrend:279` `slope > 50` → `return "STRONG_UPWARD"`
  - [分支] `BiPredictionService.calculateTrend:280` `slope > 0` → `return "UPWARD"`
  - [分支] `BiPredictionService.calculateTrend:281` `slope > -50` → `return "DOWNWARD"`
  - [分支] `BiPredictionService.generateSalesRecommendation:296` `"STRONG_UPWARD".equals(trend) && confidenceLevel > 80` → `return "销售呈强劲上升趋势，建议增加库存储备，扩大营销投入"`
  - [分支] `BiPredictionService.generateSalesRecommendation:298` `"UPWARD".equals(trend)` → `return "销售呈上升趋势，建议保持当前策略，适度增加库存"`
  - [分支] `BiPredictionService.generateSalesRecommendation:300` `"DOWNWARD".equals(trend)` → `return "销售呈下降趋势，建议分析原因，调整营销策略"`
  - [分支] `BiPredictionService.generateSalesRecommendation:302` `else（前面条件均不满足）` → `return "销售呈强劲下降趋势，建议立即采取措施，优化产品和服务"`
  - [拒绝/异常] `BiPredictionServiceImpl.performLinearRegression:237` `n < 2` → `throw new IllegalArgumentException("数据点不足，无法进行回归分析")`
  - [分支] `BiPredictionServiceImpl.calculateTrend:281` `slope > 50` → `return "STRONG_UPWARD"`
  - [分支] `BiPredictionServiceImpl.calculateTrend:282` `slope > 0` → `return "UPWARD"`
  - [分支] `BiPredictionServiceImpl.calculateTrend:283` `slope > -50` → `return "DOWNWARD"`
  - [分支] `BiPredictionServiceImpl.generateSalesRecommendation:298` `"STRONG_UPWARD".equals(trend) && confidenceLevel > 80` → `return "销售呈强劲上升趋势，建议增加库存储备，扩大营销投入"`
  - [分支] `BiPredictionServiceImpl.generateSalesRecommendation:300` `"UPWARD".equals(trend)` → `return "销售呈上升趋势，建议保持当前策略，适度增加库存"`
  - [分支] `BiPredictionServiceImpl.generateSalesRecommendation:302` `"DOWNWARD".equals(trend)` → `return "销售呈下降趋势，建议分析原因，调整营销策略"`
  - [分支] `BiPredictionServiceImpl.generateSalesRecommendation:304` `else（前面条件均不满足）` → `return "销售呈强劲下降趋势，建议立即采取措施，优化产品和服务"`
- **异常触发条件**：
  - `BiPredictionService.performLinearRegression:236` 抛出 `IllegalArgumentException`：`throw new IllegalArgumentException("数据点不足，无法进行回归分析")`
  - `BiPredictionServiceImpl.performLinearRegression:238` 抛出 `IllegalArgumentException`：`throw new IllegalArgumentException("数据点不足，无法进行回归分析")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 33 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiPredictionService.predictSalesTrend` 存在集合/流式/属性拷贝聚合；`BiPredictionService.generateHistoricalSalesData` 存在集合/流式/属性拷贝聚合；`BiPredictionService.performLinearRegression` 存在集合/流式/属性拷贝聚合；`BiPredictionServiceImpl.predictSalesTrend` 存在集合/流式/属性拷贝聚合；`BiPredictionServiceImpl.generateHistoricalSalesData` 存在集合/流式/属性拷贝聚合；`BiPredictionServiceImpl.performLinearRegression` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biPredictionService.predictSalesTrend(startDate, endDate, period);
        return ApiResponse.success(result);
```

`BiPredictionService.predictSalesTrend`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:29`；方法体共 31 行）：

```java
        Map<String, Object> result = new HashMap<>();

        try {

            List<Map<String, Object>> historicalData = generateHistoricalSalesData(startDate, endDate, period);

            Map<String, Object> prediction = performLinearRegression(historicalData, period);

            String trend = calculateTrend((Double) prediction.get("slope"));

            double confidenceLevel = calculateConfidenceLevel((Double) prediction.get("rSquared"));

            result.put("startDate", startDate);
            result.put("endDate", endDate);
            result.put("period", period);
            result.put("predictedSales", prediction.get("predictedValue"));
    // …（已截断，共 31 行，其余见源码）
```

`BiPredictionServiceImpl.predictSalesTrend`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:31`；方法体共 31 行）：

```java
        Map<String, Object> result = new HashMap<>();

        try {

            List<Map<String, Object>> historicalData = generateHistoricalSalesData(startDate, endDate, period);

            Map<String, Object> prediction = performLinearRegression(historicalData, period);

            String trend = calculateTrend((Double) prediction.get("slope"));

            double confidenceLevel = calculateConfidenceLevel((Double) prediction.get("rSquared"));

            result.put("startDate", startDate);
            result.put("endDate", endDate);
            result.put("period", period);
            result.put("predictedSales", prediction.get("predictedValue"));
    // …（已截断，共 31 行，其余见源码）
```

`BiPredictionService.generateHistoricalSalesData`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:205`；方法体共 22 行）：

```java
        List<Map<String, Object>> data = new ArrayList<>();
        LocalDate start = LocalDate.parse(startDate, DATE_FORMATTER);
        LocalDate end = LocalDate.parse(endDate, DATE_FORMATTER);

        Random random = new Random();
        LocalDate current = start;
        int index = 0;

        while (!current.isAfter(end)) {
            Map<String, Object> point = new HashMap<>();
            point.put("date", current.format(DATE_FORMATTER));

            double baseValue = 10000 + (index * 100) + (random.nextDouble() * 2000 - 1000);
            point.put("sales", BigDecimal.valueOf(baseValue).setScale(2, RoundingMode.HALF_UP));
            point.put("x", index);
            data.add(point);
    // …（已截断，共 22 行，其余见源码）
```

`BiPredictionService.performLinearRegression`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:233`；方法体共 36 行）：

```java
        int n = data.size();
        if (n < 2) {
            throw new IllegalArgumentException("数据点不足，无法进行回归分析");
        }

        double sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0, sumY2 = 0;

        for (int i = 0; i < n; i++) {
            double x = (Integer) data.get(i).get("x");
            double y = ((BigDecimal) data.get(i).get("sales")).doubleValue();

            sumX += x;
            sumY += y;
            sumXY += x * y;
            sumX2 += x * x;
            sumY2 += y * y;
    // …（已截断，共 36 行，其余见源码）
```

`BiPredictionService.calculateTrend`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:278`；方法体共 4 行）：

```java
        if (slope > 50) return "STRONG_UPWARD";
        if (slope > 0) return "UPWARD";
        if (slope > -50) return "DOWNWARD";
        return "STRONG_DOWNWARD";
```

`BiPredictionService.generateSalesRecommendation`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:295`；方法体共 9 行）：

```java
        if ("STRONG_UPWARD".equals(trend) && confidenceLevel > 80) {
            return "销售呈强劲上升趋势，建议增加库存储备，扩大营销投入";
        } else if ("UPWARD".equals(trend)) {
            return "销售呈上升趋势，建议保持当前策略，适度增加库存";
        } else if ("DOWNWARD".equals(trend)) {
            return "销售呈下降趋势，建议分析原因，调整营销策略";
        } else {
            return "销售呈强劲下降趋势，建议立即采取措施，优化产品和服务";
        }
```

`BiPredictionServiceImpl.generateHistoricalSalesData`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:207`；方法体共 22 行）：

```java
        List<Map<String, Object>> data = new ArrayList<>();
        LocalDate start = LocalDate.parse(startDate, DATE_FORMATTER);
        LocalDate end = LocalDate.parse(endDate, DATE_FORMATTER);

        Random random = new Random();
        LocalDate current = start;
        int index = 0;

        while (!current.isAfter(end)) {
            Map<String, Object> point = new HashMap<>();
            point.put("date", current.format(DATE_FORMATTER));

            double baseValue = 10000 + (index * 100) + (random.nextDouble() * 2000 - 1000);
            point.put("sales", BigDecimal.valueOf(baseValue).setScale(2, RoundingMode.HALF_UP));
            point.put("x", index);
            data.add(point);
    // …（已截断，共 22 行，其余见源码）
```

> 另有 5 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：BiPredictionController.predictSalesTrend:32 接收者 biPredictionService 静态匹配到多个实现类：BiPredictionService, BiPredictionServiceImpl；已全部展开，运行时选择待确认；BiPredictionController.predictSalesTrend:32 接收者 biPredictionService 静态匹配到多个实现类：BiPredictionService, BiPredictionServiceImpl；已…
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 72. `GET /api/admin/bi/predictions/demand` — 用户需求预测：预测特定类别的用户需求

- **接口标识**：`GET /api/admin/bi/predictions/demand`（Controller：`BiPredictionController.predictUserDemand`，`src/main/java/com/petshop/controller/api/BiPredictionController.java:37`；方法头行 `39`）
- **模块/用途**：`bi`；用户需求预测：预测特定类别的用户需求
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiPredictionController.predictUserDemand`（`src/main/java/com/petshop/controller/api/BiPredictionController.java:39`）
  - `BiPredictionService.predictUserDemand`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:70`）
    - `BiPredictionService.generateDemandData`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:310`）
    - `BiPredictionService.calculateGrowthRate`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:341`）
    - `BiPredictionService.evaluateDemandLevel`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:348`）
    - `BiPredictionService.generateDemandSuggestion`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:358`）
  - `BiPredictionServiceImpl.predictUserDemand`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:72`）
    - `BiPredictionServiceImpl.generateDemandData`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:312`）
    - `BiPredictionServiceImpl.calculateGrowthRate`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:343`）
    - `BiPredictionServiceImpl.evaluateDemandLevel`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:350`）
    - `BiPredictionServiceImpl.generateDemandSuggestion`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:360`）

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
  - [分支] `BiPredictionService.evaluateDemandLevel:350` `value > 10000` → `return "HIGH"`
  - [分支] `BiPredictionService.evaluateDemandLevel:351` `value > 5000` → `return "MEDIUM"`
  - [分支] `BiPredictionService.generateDemandSuggestion:359` `"HIGH".equals(demandLevel) && growthRate > 20` → `return "需求高涨且增长迅速，建议提前备货，增加服务人手"`
  - [分支] `BiPredictionService.generateDemandSuggestion:361` `"MEDIUM".equals(demandLevel)` → `return "需求稳定，建议保持当前库存水平，优化服务流程"`
  - [分支] `BiPredictionService.generateDemandSuggestion:363` `else（前面条件均不满足）` → `return "需求较低，建议开展促销活动，刺激消费"`
  - [分支] `BiPredictionServiceImpl.evaluateDemandLevel:352` `value > 10000` → `return "HIGH"`
  - [分支] `BiPredictionServiceImpl.evaluateDemandLevel:353` `value > 5000` → `return "MEDIUM"`
  - [分支] `BiPredictionServiceImpl.generateDemandSuggestion:361` `"HIGH".equals(demandLevel) && growthRate > 20` → `return "需求高涨且增长迅速，建议提前备货，增加服务人手"`
  - [分支] `BiPredictionServiceImpl.generateDemandSuggestion:363` `"MEDIUM".equals(demandLevel)` → `return "需求稳定，建议保持当前库存水平，优化服务流程"`
  - [分支] `BiPredictionServiceImpl.generateDemandSuggestion:365` `else（前面条件均不满足）` → `return "需求较低，建议开展促销活动，刺激消费"`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 45 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiPredictionService.predictUserDemand` 存在集合/流式/属性拷贝聚合；`BiPredictionService.generateDemandData` 存在集合/流式/属性拷贝聚合；`BiPredictionServiceImpl.predictUserDemand` 存在集合/流式/属性拷贝聚合；`BiPredictionServiceImpl.generateDemandData` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biPredictionService.predictUserDemand(category, months);
        return ApiResponse.success(result);
```

`BiPredictionService.predictUserDemand`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:70`；方法体共 26 行）：

```java
        Map<String, Object> result = new HashMap<>();

        try {

            Map<String, Object> demandData = generateDemandData(category, months);

            double growthRate = calculateGrowthRate((BigDecimal) demandData.get("currentDemand"),
                                                    (BigDecimal) demandData.get("predictedDemand"));

            String demandLevel = evaluateDemandLevel((BigDecimal) demandData.get("predictedDemand"));

            result.put("category", category);
            result.put("months", months);
            result.put("currentDemand", demandData.get("currentDemand"));
            result.put("predictedDemand", demandData.get("predictedDemand"));
            result.put("growthRate", BigDecimal.valueOf(growthRate).setScale(2, RoundingMode.HALF_UP));
    // …（已截断，共 26 行，其余见源码）
```

`BiPredictionServiceImpl.predictUserDemand`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:72`；方法体共 26 行）：

```java
        Map<String, Object> result = new HashMap<>();

        try {

            Map<String, Object> demandData = generateDemandData(category, months);

            double growthRate = calculateGrowthRate((BigDecimal) demandData.get("currentDemand"),
                                                    (BigDecimal) demandData.get("predictedDemand"));

            String demandLevel = evaluateDemandLevel((BigDecimal) demandData.get("predictedDemand"));

            result.put("category", category);
            result.put("months", months);
            result.put("currentDemand", demandData.get("currentDemand"));
            result.put("predictedDemand", demandData.get("predictedDemand"));
            result.put("growthRate", BigDecimal.valueOf(growthRate).setScale(2, RoundingMode.HALF_UP));
    // …（已截断，共 26 行，其余见源码）
```

`BiPredictionService.generateDemandData`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:310`；方法体共 23 行）：

```java
        Map<String, Object> result = new HashMap<>();
        Random random = new Random();

        BigDecimal currentDemand = BigDecimal.valueOf(5000 + random.nextDouble() * 3000);
        double growthFactor = 1 + (months * 0.05) + (random.nextDouble() * 0.2);
        BigDecimal predictedDemand = currentDemand.multiply(BigDecimal.valueOf(growthFactor));

        Map<String, Object> breakdown = new HashMap<>();
        breakdown.put("service", predictedDemand.multiply(BigDecimal.valueOf(0.6)));
        breakdown.put("product", predictedDemand.multiply(BigDecimal.valueOf(0.4)));

        Map<String, Object> regional = new HashMap<>();
        regional.put("east", predictedDemand.multiply(BigDecimal.valueOf(0.35)));
        regional.put("south", predictedDemand.multiply(BigDecimal.valueOf(0.25)));
        regional.put("west", predictedDemand.multiply(BigDecimal.valueOf(0.20)));
        regional.put("north", predictedDemand.multiply(BigDecimal.valueOf(0.20)));
    // …（已截断，共 23 行，其余见源码）
```

`BiPredictionService.calculateGrowthRate`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:341`；方法体共 1 行）：

```java
        return predicted.subtract(current).divide(current, 4, RoundingMode.HALF_UP).doubleValue() * 100;
```

`BiPredictionService.evaluateDemandLevel`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:348`；方法体共 4 行）：

```java
        double value = predictedDemand.doubleValue();
        if (value > 10000) return "HIGH";
        if (value > 5000) return "MEDIUM";
        return "LOW";
```

`BiPredictionService.generateDemandSuggestion`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:358`；方法体共 7 行）：

```java
        if ("HIGH".equals(demandLevel) && growthRate > 20) {
            return "需求高涨且增长迅速，建议提前备货，增加服务人手";
        } else if ("MEDIUM".equals(demandLevel)) {
            return "需求稳定，建议保持当前库存水平，优化服务流程";
        } else {
            return "需求较低，建议开展促销活动，刺激消费";
        }
```

`BiPredictionServiceImpl.generateDemandData`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:312`；方法体共 23 行）：

```java
        Map<String, Object> result = new HashMap<>();
        Random random = new Random();

        BigDecimal currentDemand = BigDecimal.valueOf(5000 + random.nextDouble() * 3000);
        double growthFactor = 1 + (months * 0.05) + (random.nextDouble() * 0.2);
        BigDecimal predictedDemand = currentDemand.multiply(BigDecimal.valueOf(growthFactor));

        Map<String, Object> breakdown = new HashMap<>();
        breakdown.put("service", predictedDemand.multiply(BigDecimal.valueOf(0.6)));
        breakdown.put("product", predictedDemand.multiply(BigDecimal.valueOf(0.4)));

        Map<String, Object> regional = new HashMap<>();
        regional.put("east", predictedDemand.multiply(BigDecimal.valueOf(0.35)));
        regional.put("south", predictedDemand.multiply(BigDecimal.valueOf(0.25)));
        regional.put("west", predictedDemand.multiply(BigDecimal.valueOf(0.20)));
        regional.put("north", predictedDemand.multiply(BigDecimal.valueOf(0.20)));
    // …（已截断，共 23 行，其余见源码）
```

> 另有 3 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：BiPredictionController.predictUserDemand:44 接收者 biPredictionService 静态匹配到多个实现类：BiPredictionService, BiPredictionServiceImpl；已全部展开，运行时选择待确认；BiPredictionController.predictUserDemand:44 接收者 biPredictionService 静态匹配到多个实现类：BiPredictionService, BiPredictionServiceImpl；已…
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 73. `GET /api/admin/bi/predictions/trend` — 市场趋势预测：预测行业市场趋势

- **接口标识**：`GET /api/admin/bi/predictions/trend`（Controller：`BiPredictionController.predictMarketTrend`，`src/main/java/com/petshop/controller/api/BiPredictionController.java:49`；方法头行 `51`）
- **模块/用途**：`bi`；市场趋势预测：预测行业市场趋势
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiPredictionController.predictMarketTrend`（`src/main/java/com/petshop/controller/api/BiPredictionController.java:51`）
  - `BiPredictionService.predictMarketTrend`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:105`）
    - `BiPredictionService.generateMarketTrendData`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:371`）
  - `BiPredictionServiceImpl.predictMarketTrend`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:107`）
    - `BiPredictionServiceImpl.generateMarketTrendData`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:373`）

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
  - Controller 返回（第 55 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiPredictionService.predictMarketTrend` 存在集合/流式/属性拷贝聚合；`BiPredictionService.generateMarketTrendData` 存在集合/流式/属性拷贝聚合；`BiPredictionServiceImpl.predictMarketTrend` 存在集合/流式/属性拷贝聚合；`BiPredictionServiceImpl.generateMarketTrendData` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biPredictionService.predictMarketTrend(industry);
        return ApiResponse.success(result);
```

`BiPredictionService.predictMarketTrend`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:105`；方法体共 20 行）：

```java
        Map<String, Object> result = new HashMap<>();

        try {

            Map<String, Object> marketData = generateMarketTrendData(industry);

            result.put("industry", industry);
            result.put("trendDirection", marketData.get("trendDirection"));
            result.put("trendStrength", marketData.get("trendStrength"));
            result.put("marketGrowthRate", marketData.get("marketGrowthRate"));
            result.put("influencingFactors", marketData.get("influencingFactors"));
            result.put("competitiveAnalysis", marketData.get("competitiveAnalysis"));
            result.put("riskAssessment", marketData.get("riskAssessment"));
            result.put("recommendation", marketData.get("recommendation"));

        } catch (Exception e) {
    // …（已截断，共 20 行，其余见源码）
```

`BiPredictionServiceImpl.predictMarketTrend`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:107`；方法体共 20 行）：

```java
        Map<String, Object> result = new HashMap<>();

        try {

            Map<String, Object> marketData = generateMarketTrendData(industry);

            result.put("industry", industry);
            result.put("trendDirection", marketData.get("trendDirection"));
            result.put("trendStrength", marketData.get("trendStrength"));
            result.put("marketGrowthRate", marketData.get("marketGrowthRate"));
            result.put("influencingFactors", marketData.get("influencingFactors"));
            result.put("competitiveAnalysis", marketData.get("competitiveAnalysis"));
            result.put("riskAssessment", marketData.get("riskAssessment"));
            result.put("recommendation", marketData.get("recommendation"));

        } catch (Exception e) {
    // …（已截断，共 20 行，其余见源码）
```

`BiPredictionService.generateMarketTrendData`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:371`；方法体共 28 行）：

```java
        Map<String, Object> result = new HashMap<>();
        Random random = new Random();

        String[] directions = {"UPWARD", "STABLE", "DOWNWARD"};
        String trendDirection = directions[random.nextInt(3)];

        result.put("trendDirection", trendDirection);
        result.put("trendStrength", BigDecimal.valueOf(random.nextDouble() * 10).setScale(2, RoundingMode.HALF_UP));
        result.put("marketGrowthRate", BigDecimal.valueOf(5 + random.nextDouble() * 10).setScale(2, RoundingMode.HALF_UP));

        Map<String, Object> factors = new HashMap<>();
        factors.put("economic", "正面");
        factors.put("policy", "中性");
        factors.put("technology", "正面");
        factors.put("consumer", "正面");
        result.put("influencingFactors", factors);
    // …（已截断，共 28 行，其余见源码）
```

`BiPredictionServiceImpl.generateMarketTrendData`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:373`；方法体共 28 行）：

```java
        Map<String, Object> result = new HashMap<>();
        Random random = new Random();

        String[] directions = {"UPWARD", "STABLE", "DOWNWARD"};
        String trendDirection = directions[random.nextInt(3)];

        result.put("trendDirection", trendDirection);
        result.put("trendStrength", BigDecimal.valueOf(random.nextDouble() * 10).setScale(2, RoundingMode.HALF_UP));
        result.put("marketGrowthRate", BigDecimal.valueOf(5 + random.nextDouble() * 10).setScale(2, RoundingMode.HALF_UP));

        Map<String, Object> factors = new HashMap<>();
        factors.put("economic", "正面");
        factors.put("policy", "中性");
        factors.put("technology", "正面");
        factors.put("consumer", "正面");
        result.put("influencingFactors", factors);
    // …（已截断，共 28 行，其余见源码）
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：BiPredictionController.predictMarketTrend:54 接收者 biPredictionService 静态匹配到多个实现类：BiPredictionService, BiPredictionServiceImpl；已全部展开，运行时选择待确认；BiPredictionController.predictMarketTrend:54 接收者 biPredictionService 静态匹配到多个实现类：BiPredictionService, BiPredictionServiceImpl…
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 74. `GET /api/admin/bi/predictions/seasonal` — 季节性波动预测：预测产品的季节性波动

- **接口标识**：`GET /api/admin/bi/predictions/seasonal`（Controller：`BiPredictionController.predictSeasonalFluctuation`，`src/main/java/com/petshop/controller/api/BiPredictionController.java:59`；方法头行 `61`）
- **模块/用途**：`bi`；季节性波动预测：预测产品的季节性波动
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiPredictionController.predictSeasonalFluctuation`（`src/main/java/com/petshop/controller/api/BiPredictionController.java:61`）
  - `BiPredictionService.predictSeasonalFluctuation`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:132`）
    - `BiPredictionService.generateSeasonalFluctuationData`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:409`）
  - `BiPredictionServiceImpl.predictSeasonalFluctuation`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:134`）
    - `BiPredictionServiceImpl.generateSeasonalFluctuationData`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:411`）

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
  - Controller 返回（第 65 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiPredictionService.predictSeasonalFluctuation` 存在集合/流式/属性拷贝聚合；`BiPredictionService.generateSeasonalFluctuationData` 存在集合/流式/属性拷贝聚合；`BiPredictionServiceImpl.predictSeasonalFluctuation` 存在集合/流式/属性拷贝聚合；`BiPredictionServiceImpl.generateSeasonalFluctuationData` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biPredictionService.predictSeasonalFluctuation(productType);
        return ApiResponse.success(result);
```

`BiPredictionService.predictSeasonalFluctuation`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:132`；方法体共 20 行）：

```java
        Map<String, Object> result = new HashMap<>();

        try {

            Map<String, Object> seasonalData = generateSeasonalFluctuationData(productType);

            result.put("productType", productType);
            result.put("monthlyIndices", seasonalData.get("monthlyIndices"));
            result.put("peakSeason", seasonalData.get("peakSeason"));
            result.put("offSeason", seasonalData.get("offSeason"));
            result.put("averageFluctuation", seasonalData.get("averageFluctuation"));
            result.put("seasonalPatterns", seasonalData.get("seasonalPatterns"));
            result.put("inventorySuggestion", seasonalData.get("inventorySuggestion"));
            result.put("marketingSuggestion", seasonalData.get("marketingSuggestion"));

        } catch (Exception e) {
    // …（已截断，共 20 行，其余见源码）
```

`BiPredictionServiceImpl.predictSeasonalFluctuation`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:134`；方法体共 20 行）：

```java
        Map<String, Object> result = new HashMap<>();

        try {

            Map<String, Object> seasonalData = generateSeasonalFluctuationData(productType);

            result.put("productType", productType);
            result.put("monthlyIndices", seasonalData.get("monthlyIndices"));
            result.put("peakSeason", seasonalData.get("peakSeason"));
            result.put("offSeason", seasonalData.get("offSeason"));
            result.put("averageFluctuation", seasonalData.get("averageFluctuation"));
            result.put("seasonalPatterns", seasonalData.get("seasonalPatterns"));
            result.put("inventorySuggestion", seasonalData.get("inventorySuggestion"));
            result.put("marketingSuggestion", seasonalData.get("marketingSuggestion"));

        } catch (Exception e) {
    // …（已截断，共 20 行，其余见源码）
```

`BiPredictionService.generateSeasonalFluctuationData`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:409`；方法体共 27 行）：

```java
        Map<String, Object> result = new HashMap<>();

        Map<String, BigDecimal> monthlyIndices = new LinkedHashMap<>();
        String[] months = {"1 月", "2 月", "3 月", "4 月", "5 月", "6 月",
                          "7 月", "8 月", "9 月", "10 月", "11 月", "12 月"};
        double[] indices = {0.8, 0.9, 1.0, 1.1, 1.2, 1.3,
                           1.4, 1.3, 1.2, 1.1, 1.0, 0.9};

        for (int i = 0; i < months.length; i++) {
            monthlyIndices.put(months[i], BigDecimal.valueOf(indices[i]));
        }

        result.put("monthlyIndices", monthlyIndices);
        result.put("peakSeason", "7-8 月");
        result.put("offSeason", "1-2 月");
        result.put("averageFluctuation", BigDecimal.valueOf(0.25));
    // …（已截断，共 27 行，其余见源码）
```

`BiPredictionServiceImpl.generateSeasonalFluctuationData`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:411`；方法体共 27 行）：

```java
        Map<String, Object> result = new HashMap<>();

        Map<String, BigDecimal> monthlyIndices = new LinkedHashMap<>();
        String[] months = {"1 月", "2 月", "3 月", "4 月", "5 月", "6 月",
                          "7 月", "8 月", "9 月", "10 月", "11 月", "12 月"};
        double[] indices = {0.8, 0.9, 1.0, 1.1, 1.2, 1.3,
                           1.4, 1.3, 1.2, 1.1, 1.0, 0.9};

        for (int i = 0; i < months.length; i++) {
            monthlyIndices.put(months[i], BigDecimal.valueOf(indices[i]));
        }

        result.put("monthlyIndices", monthlyIndices);
        result.put("peakSeason", "7-8 月");
        result.put("offSeason", "1-2 月");
        result.put("averageFluctuation", BigDecimal.valueOf(0.25));
    // …（已截断，共 27 行，其余见源码）
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：BiPredictionController.predictSeasonalFluctuation:64 接收者 biPredictionService 静态匹配到多个实现类：BiPredictionService, BiPredictionServiceImpl；已全部展开，运行时选择待确认；BiPredictionController.predictSeasonalFluctuation:64 接收者 biPredictionService 静态匹配到多个实现类：BiPredictionService, BiPredi…
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 75. `POST /api/admin/bi/predictions/train` — 训练机器学习模型：手动触发机器学习模型训练

- **接口标识**：`POST /api/admin/bi/predictions/train`（Controller：`BiPredictionController.trainMachineLearningModel`，`src/main/java/com/petshop/controller/api/BiPredictionController.java:69`；方法头行 `71`）
- **模块/用途**：`bi`；训练机器学习模型：手动触发机器学习模型训练
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BiPredictionController.trainMachineLearningModel`（`src/main/java/com/petshop/controller/api/BiPredictionController.java:71`）
  - `BiPredictionService.trainMachineLearningModel`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:159`）
    - `BiPredictionService.loadHistoricalData`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:444`）
    - `BiPredictionService.performFeatureEngineering`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:452`）
    - `BiPredictionService.trainLinearRegressionModel`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:460`）
    - `BiPredictionService.evaluateModel`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:468`）
  - `BiPredictionServiceImpl.trainMachineLearningModel`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:161`）
    - `BiPredictionServiceImpl.loadHistoricalData`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:446`）
    - `BiPredictionServiceImpl.performFeatureEngineering`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:454`）
    - `BiPredictionServiceImpl.trainLinearRegressionModel`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:462`）
    - `BiPredictionServiceImpl.evaluateModel`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:470`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiPredictionService.loadHistoricalData`、`BiPredictionService.performFeatureEngineering`、`BiPredictionService.trainLinearRegressionModel`、`BiPredictionService.evaluateModel`、`BiPredictionServiceImpl.loadHistoricalData`、`BiPredictionServiceImpl.performFeatureEngineering`、`BiPredictionServiceImpl.trainLinearRegressionModel`、`BiPredictionServiceImpl.evaluateModel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 73 行）：`return ApiResponse.success("模型训练已启动", null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        biPredictionService.trainMachineLearningModel();
        return ApiResponse.success("模型训练已启动", null);
```

`BiPredictionService.trainMachineLearningModel`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:159`；方法体共 18 行）：

```java
        try {

            Thread.sleep(2000);

            loadHistoricalData();

            performFeatureEngineering();

            trainLinearRegressionModel();

            evaluateModel();

            modelTrained = true;
            lastTrainingTime = LocalDateTime.now();

        } catch (Exception e) {
    // …（已截断，共 18 行，其余见源码）
```

`BiPredictionServiceImpl.trainMachineLearningModel`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:161`；方法体共 18 行）：

```java
        try {

            Thread.sleep(2000);

            loadHistoricalData();

            performFeatureEngineering();

            trainLinearRegressionModel();

            evaluateModel();

            modelTrained = true;
            lastTrainingTime = LocalDateTime.now();

        } catch (Exception e) {
    // …（已截断，共 18 行，其余见源码）
```

> 另有 8 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：BiPredictionController.trainMachineLearningModel:72 接收者 biPredictionService 静态匹配到多个实现类：BiPredictionService, BiPredictionServiceImpl；已全部展开，运行时选择待确认；BiPredictionController.trainMachineLearningModel:72 接收者 biPredictionService 静态匹配到多个实现类：BiPredictionService, BiPredict…
  - 调用链服务方法为占位/桩实现（BiPredictionService.loadHistoricalData、BiPredictionService.performFeatureEngineering、BiPredictionService.trainLinearRegressionModel、BiPredictionService.evaluateModel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 76. `GET /api/admin/bi/predictions/model/status` — 获取模型状态：获取当前机器学习模型的状态

- **接口标识**：`GET /api/admin/bi/predictions/model/status`（Controller：`BiPredictionController.getModelStatus`，`src/main/java/com/petshop/controller/api/BiPredictionController.java:77`；方法头行 `79`）
- **模块/用途**：`bi`；获取模型状态：获取当前机器学习模型的状态
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiPredictionController.getModelStatus`（`src/main/java/com/petshop/controller/api/BiPredictionController.java:79`）
  - `BiPredictionService.getModelStatus`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:190`）
  - `BiPredictionServiceImpl.getModelStatus`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:192`）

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
  - Controller 返回（第 81 行）：`return ApiResponse.success(status);`
  - 组装/转换：`BiPredictionService.getModelStatus` 存在集合/流式/属性拷贝聚合；`BiPredictionServiceImpl.getModelStatus` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> status = biPredictionService.getModelStatus();
        return ApiResponse.success(status);
```

`BiPredictionService.getModelStatus`（`src/main/java/com/petshop/service/bi/impl/BiPredictionService.java:190`；方法体共 7 行）：

```java
        Map<String, Object> status = new HashMap<>();
        status.put("modelTrained", modelTrained);
        status.put("lastTrainingTime", lastTrainingTime);
        status.put("modelType", "Linear Regression");
        status.put("features", Arrays.asList("time", "season", "promotion", "price"));
        status.put("accuracy", modelTrained ? 0.85 : 0.0);
        return status;
```

`BiPredictionServiceImpl.getModelStatus`（`src/main/java/com/petshop/service/bi/impl/BiPredictionServiceImpl.java:192`；方法体共 7 行）：

```java
        Map<String, Object> status = new HashMap<>();
        status.put("modelTrained", modelTrained);
        status.put("lastTrainingTime", lastTrainingTime);
        status.put("modelType", "Linear Regression");
        status.put("features", Arrays.asList("time", "season", "promotion", "price"));
        status.put("accuracy", modelTrained ? 0.85 : 0.0);
        return status;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：BiPredictionController.getModelStatus:80 接收者 biPredictionService 静态匹配到多个实现类：BiPredictionService, BiPredictionServiceImpl；已全部展开，运行时选择待确认；BiPredictionController.getModelStatus:80 接收者 biPredictionService 静态匹配到多个实现类：BiPredictionService, BiPredictionServiceImpl；已全部展开，运…
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 77. `GET /api/admin/bi/realtime/metrics` — 获取实时指标：获取所有实时指标数据，包括 GMV、订单数、活跃商家数等

- **接口标识**：`GET /api/admin/bi/realtime/metrics`（Controller：`BiRealtimeController.getAllMetrics`，`src/main/java/com/petshop/controller/api/BiRealtimeController.java:28`；方法头行 `30`）
- **模块/用途**：`bi`；获取实时指标：获取所有实时指标数据，包括 GMV、订单数、活跃商家数等
- **返回类型**：`ApiResponse<RealtimeMetricsDTO>`

**主要调用链**

- `BiRealtimeController.getAllMetrics`（`src/main/java/com/petshop/controller/api/BiRealtimeController.java:30`）
  - `BiRealtimeServiceImpl.getAllMetrics`（`src/main/java/com/petshop/service/bi/impl/BiRealtimeServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiRealtimeServiceImpl.getAllMetrics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 32 行）：`return ApiResponse.success(metrics);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        RealtimeMetricsDTO metrics = biRealtimeService.getAllMetrics();
        return ApiResponse.success(metrics);
```

`BiRealtimeServiceImpl.getAllMetrics`（`src/main/java/com/petshop/service/bi/impl/BiRealtimeServiceImpl.java:20`；方法体共 1 行）：

```java
        return new RealtimeMetricsDTO();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiRealtimeServiceImpl.getAllMetrics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 78. `GET /api/admin/bi/realtime/gmv` — 获取实时 GMV：获取指定时间段内的实时 GMV 数据

- **接口标识**：`GET /api/admin/bi/realtime/gmv`（Controller：`BiRealtimeController.getRealtimeGmv`，`src/main/java/com/petshop/controller/api/BiRealtimeController.java:36`；方法头行 `38`）
- **模块/用途**：`bi`；获取实时 GMV：获取指定时间段内的实时 GMV 数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiRealtimeController.getRealtimeGmv`（`src/main/java/com/petshop/controller/api/BiRealtimeController.java:38`）
  - `BiRealtimeServiceImpl.getRealtimeGmv`（`src/main/java/com/petshop/service/bi/impl/BiRealtimeServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiRealtimeServiceImpl.getRealtimeGmv`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 44 行）：`return ApiResponse.success(gmvData);`
  - 组装/转换：`BiRealtimeServiceImpl.getRealtimeGmv` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> gmvData = biRealtimeService.getRealtimeGmv(startDate, endDate);
        return ApiResponse.success(gmvData);
```

`BiRealtimeServiceImpl.getRealtimeGmv`（`src/main/java/com/petshop/service/bi/impl/BiRealtimeServiceImpl.java:26`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiRealtimeServiceImpl.getRealtimeGmv），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 79. `GET /api/admin/bi/realtime/orders` — 获取实时订单：获取指定时间段内的实时订单数据

- **接口标识**：`GET /api/admin/bi/realtime/orders`（Controller：`BiRealtimeController.getRealtimeOrders`，`src/main/java/com/petshop/controller/api/BiRealtimeController.java:48`；方法头行 `50`）
- **模块/用途**：`bi`；获取实时订单：获取指定时间段内的实时订单数据
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `BiRealtimeController.getRealtimeOrders`（`src/main/java/com/petshop/controller/api/BiRealtimeController.java:50`）
  - `BiRealtimeServiceImpl.getRealtimeOrders`（`src/main/java/com/petshop/service/bi/impl/BiRealtimeServiceImpl.java:32`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiRealtimeServiceImpl.getRealtimeOrders`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 56 行）：`return ApiResponse.success(orders);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<Map<String, Object>> orders = biRealtimeService.getRealtimeOrders(startDate, endDate);
        return ApiResponse.success(orders);
```

`BiRealtimeServiceImpl.getRealtimeOrders`（`src/main/java/com/petshop/service/bi/impl/BiRealtimeServiceImpl.java:32`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiRealtimeServiceImpl.getRealtimeOrders），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 80. `GET /api/admin/bi/realtime/merchants` — 获取活跃商户：获取指定日期的活跃商户数

- **接口标识**：`GET /api/admin/bi/realtime/merchants`（Controller：`BiRealtimeController.getActiveMerchants`，`src/main/java/com/petshop/controller/api/BiRealtimeController.java:60`；方法头行 `62`）
- **模块/用途**：`bi`；获取活跃商户：获取指定日期的活跃商户数
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiRealtimeController.getActiveMerchants`（`src/main/java/com/petshop/controller/api/BiRealtimeController.java:62`）
  - `BiRealtimeServiceImpl.getActiveMerchants`（`src/main/java/com/petshop/service/bi/impl/BiRealtimeServiceImpl.java:38`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiRealtimeServiceImpl.getActiveMerchants`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 66 行）：`return ApiResponse.success(merchantData);`
  - 组装/转换：`BiRealtimeServiceImpl.getActiveMerchants` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> merchantData = biRealtimeService.getActiveMerchants(date);
        return ApiResponse.success(merchantData);
```

`BiRealtimeServiceImpl.getActiveMerchants`（`src/main/java/com/petshop/service/bi/impl/BiRealtimeServiceImpl.java:38`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiRealtimeServiceImpl.getActiveMerchants），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 81. `GET /api/admin/bi/realtime/users` — 获取用户留存：获取指定时间段内的用户留存率数据

- **接口标识**：`GET /api/admin/bi/realtime/users`（Controller：`BiRealtimeController.getUserRetention`，`src/main/java/com/petshop/controller/api/BiRealtimeController.java:70`；方法头行 `72`）
- **模块/用途**：`bi`；获取用户留存：获取指定时间段内的用户留存率数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiRealtimeController.getUserRetention`（`src/main/java/com/petshop/controller/api/BiRealtimeController.java:72`）
  - `BiRealtimeServiceImpl.getUserRetention`（`src/main/java/com/petshop/service/bi/impl/BiRealtimeServiceImpl.java:44`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiRealtimeServiceImpl.getUserRetention`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 78 行）：`return ApiResponse.success(retentionData);`
  - 组装/转换：`BiRealtimeServiceImpl.getUserRetention` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> retentionData = biRealtimeService.getUserRetention(startDate, endDate);
        return ApiResponse.success(retentionData);
```

`BiRealtimeServiceImpl.getUserRetention`（`src/main/java/com/petshop/service/bi/impl/BiRealtimeServiceImpl.java:44`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiRealtimeServiceImpl.getUserRetention），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 82. `POST /api/admin/bi/realtime/cache/refresh` — 刷新缓存：刷新实时数据缓存

- **接口标识**：`POST /api/admin/bi/realtime/cache/refresh`（Controller：`BiRealtimeController.refreshCache`，`src/main/java/com/petshop/controller/api/BiRealtimeController.java:82`；方法头行 `84`）
- **模块/用途**：`bi`；刷新缓存：刷新实时数据缓存
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BiRealtimeController.refreshCache`（`src/main/java/com/petshop/controller/api/BiRealtimeController.java:84`）
  - `BiRealtimeServiceImpl.refreshCache`（`src/main/java/com/petshop/service/bi/impl/BiRealtimeServiceImpl.java:50`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiRealtimeServiceImpl.refreshCache`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 86 行）：`return ApiResponse.success("缓存刷新成功", null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        biRealtimeService.refreshCache();
        return ApiResponse.success("缓存刷新成功", null);
```

`BiRealtimeServiceImpl.refreshCache`（`src/main/java/com/petshop/service/bi/impl/BiRealtimeServiceImpl.java:50`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiRealtimeServiceImpl.refreshCache），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 83. `GET /api/admin/bi/recommendations/operational` — 获取运营建议：获取所有运营相关的建议

- **接口标识**：`GET /api/admin/bi/recommendations/operational`（Controller：`BiRecommendationController.getOperationalRecommendations`，`src/main/java/com/petshop/controller/api/BiRecommendationController.java:27`；方法头行 `29`）
- **模块/用途**：`bi`；获取运营建议：获取所有运营相关的建议
- **返回类型**：`ApiResponse<List<BiRecommendation>>`

**主要调用链**

- `BiRecommendationController.getOperationalRecommendations`（`src/main/java/com/petshop/controller/api/BiRecommendationController.java:29`）
  - `BiRecommendationServiceImpl.getOperationalRecommendations`（`src/main/java/com/petshop/service/bi/impl/BiRecommendationServiceImpl.java:22`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiRecommendationServiceImpl.getOperationalRecommendations`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 31 行）：`return ApiResponse.success(recommendations);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<BiRecommendation> recommendations = biRecommendationService.getOperationalRecommendations();
        return ApiResponse.success(recommendations);
```

`BiRecommendationServiceImpl.getOperationalRecommendations`（`src/main/java/com/petshop/service/bi/impl/BiRecommendationServiceImpl.java:22`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiRecommendationServiceImpl.getOperationalRecommendations），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 84. `GET /api/admin/bi/recommendations/marketing` — 获取营销建议：获取所有营销相关的建议

- **接口标识**：`GET /api/admin/bi/recommendations/marketing`（Controller：`BiRecommendationController.getMarketingRecommendations`，`src/main/java/com/petshop/controller/api/BiRecommendationController.java:35`；方法头行 `37`）
- **模块/用途**：`bi`；获取营销建议：获取所有营销相关的建议
- **返回类型**：`ApiResponse<List<BiRecommendation>>`

**主要调用链**

- `BiRecommendationController.getMarketingRecommendations`（`src/main/java/com/petshop/controller/api/BiRecommendationController.java:37`）
  - `BiRecommendationServiceImpl.getMarketingRecommendations`（`src/main/java/com/petshop/service/bi/impl/BiRecommendationServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiRecommendationServiceImpl.getMarketingRecommendations`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 39 行）：`return ApiResponse.success(recommendations);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<BiRecommendation> recommendations = biRecommendationService.getMarketingRecommendations();
        return ApiResponse.success(recommendations);
```

`BiRecommendationServiceImpl.getMarketingRecommendations`（`src/main/java/com/petshop/service/bi/impl/BiRecommendationServiceImpl.java:28`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiRecommendationServiceImpl.getMarketingRecommendations），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 85. `GET /api/admin/bi/recommendations/product-optimization` — 获取产品优化建议：获取所有产品优化相关的建议

- **接口标识**：`GET /api/admin/bi/recommendations/product-optimization`（Controller：`BiRecommendationController.getProductOptimizationSuggestions`，`src/main/java/com/petshop/controller/api/BiRecommendationController.java:43`；方法头行 `45`）
- **模块/用途**：`bi`；获取产品优化建议：获取所有产品优化相关的建议
- **返回类型**：`ApiResponse<List<BiRecommendation>>`

**主要调用链**

- `BiRecommendationController.getProductOptimizationSuggestions`（`src/main/java/com/petshop/controller/api/BiRecommendationController.java:45`）
  - `BiRecommendationServiceImpl.getProductOptimizationSuggestions`（`src/main/java/com/petshop/service/bi/impl/BiRecommendationServiceImpl.java:34`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiRecommendationServiceImpl.getProductOptimizationSuggestions`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 47 行）：`return ApiResponse.success(suggestions);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<BiRecommendation> suggestions = biRecommendationService.getProductOptimizationSuggestions();
        return ApiResponse.success(suggestions);
```

`BiRecommendationServiceImpl.getProductOptimizationSuggestions`（`src/main/java/com/petshop/service/bi/impl/BiRecommendationServiceImpl.java:34`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiRecommendationServiceImpl.getProductOptimizationSuggestions），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 86. `GET /api/admin/bi/recommendations/shop-management` — 获取店铺管理建议：获取所有店铺管理相关的建议

- **接口标识**：`GET /api/admin/bi/recommendations/shop-management`（Controller：`BiRecommendationController.getShopManagementSuggestions`，`src/main/java/com/petshop/controller/api/BiRecommendationController.java:51`；方法头行 `53`）
- **模块/用途**：`bi`；获取店铺管理建议：获取所有店铺管理相关的建议
- **返回类型**：`ApiResponse<List<BiRecommendation>>`

**主要调用链**

- `BiRecommendationController.getShopManagementSuggestions`（`src/main/java/com/petshop/controller/api/BiRecommendationController.java:53`）
  - `BiRecommendationServiceImpl.getShopManagementSuggestions`（`src/main/java/com/petshop/service/bi/impl/BiRecommendationServiceImpl.java:40`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiRecommendationServiceImpl.getShopManagementSuggestions`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 55 行）：`return ApiResponse.success(suggestions);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<BiRecommendation> suggestions = biRecommendationService.getShopManagementSuggestions();
        return ApiResponse.success(suggestions);
```

`BiRecommendationServiceImpl.getShopManagementSuggestions`（`src/main/java/com/petshop/service/bi/impl/BiRecommendationServiceImpl.java:40`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiRecommendationServiceImpl.getShopManagementSuggestions），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 87. `GET /api/admin/bi/recommendations` — 获取建议列表：分页获取所有建议，支持筛选

- **接口标识**：`GET /api/admin/bi/recommendations`（Controller：`BiRecommendationController.getRecommendations`，`src/main/java/com/petshop/controller/api/BiRecommendationController.java:59`；方法头行 `61`）
- **模块/用途**：`bi`；获取建议列表：分页获取所有建议，支持筛选
- **返回类型**：`ApiResponse<Page<BiRecommendation>>`

**主要调用链**

- `BiRecommendationController.getRecommendations`（`src/main/java/com/petshop/controller/api/BiRecommendationController.java:61`）
  - `BiRecommendationServiceImpl.getRecommendations`（`src/main/java/com/petshop/service/bi/impl/BiRecommendationServiceImpl.java:46`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiRecommendationServiceImpl.getRecommendations`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 69 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Page<BiRecommendation> page = new Page<>(current, size);
        Page<BiRecommendation> result = biRecommendationService.getRecommendations(page, type, businessDomain, status);
        return ApiResponse.success(result);
```

`BiRecommendationServiceImpl.getRecommendations`（`src/main/java/com/petshop/service/bi/impl/BiRecommendationServiceImpl.java:46`；方法体共 1 行）：

```java
        return new Page<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiRecommendationServiceImpl.getRecommendations），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 88. `GET /api/admin/bi/recommendations/{id}` — 获取建议详情：根据 ID 获取建议详情

- **接口标识**：`GET /api/admin/bi/recommendations/{id}`（Controller：`BiRecommendationController.getRecommendationById`，`src/main/java/com/petshop/controller/api/BiRecommendationController.java:73`；方法头行 `75`）
- **模块/用途**：`bi`；获取建议详情：根据 ID 获取建议详情
- **返回类型**：`ApiResponse<BiRecommendation>`

**主要调用链**

- `BiRecommendationController.getRecommendationById`（`src/main/java/com/petshop/controller/api/BiRecommendationController.java:75`）
  - `BiRecommendationServiceImpl.getRecommendationById`（`src/main/java/com/petshop/service/bi/impl/BiRecommendationServiceImpl.java:52`）
    - `BaseMapper.selectById` **[READ]** 表 `bi_recommendation`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/bi/impl/BiRecommendationServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/service/bi/impl/BiRecommendationServiceImpl.java:52）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`bi_recommendation`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectById` 查 `bi_recommendation`：主键 id = 入参。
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
  - Controller 返回（第 78 行）：`return ApiResponse.success(recommendation);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        BiRecommendation recommendation = biRecommendationService.getRecommendationById(id);
        return ApiResponse.success(recommendation);
```

`BiRecommendationServiceImpl.getRecommendationById`（`src/main/java/com/petshop/service/bi/impl/BiRecommendationServiceImpl.java:52`；方法体共 1 行）：

```java
        return getById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 89. `POST /api/admin/bi/recommendations/feedback` — 提交反馈：对建议提交反馈意见

- **接口标识**：`POST /api/admin/bi/recommendations/feedback`（Controller：`BiRecommendationController.submitFeedback`，`src/main/java/com/petshop/controller/api/BiRecommendationController.java:82`；方法头行 `84`）
- **模块/用途**：`bi`；提交反馈：对建议提交反馈意见
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BiRecommendationController.submitFeedback`（`src/main/java/com/petshop/controller/api/BiRecommendationController.java:84`）
  - `BiRecommendationServiceImpl.submitFeedback`（`src/main/java/com/petshop/service/bi/impl/BiRecommendationServiceImpl.java:58`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiRecommendationServiceImpl.submitFeedback`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 88 行）：`return ApiResponse.success("反馈提交成功", null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        biRecommendationService.submitFeedback(recommendationId, feedback);
        return ApiResponse.success("反馈提交成功", null);
```

`BiRecommendationServiceImpl.submitFeedback`（`src/main/java/com/petshop/service/bi/impl/BiRecommendationServiceImpl.java:58`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiRecommendationServiceImpl.submitFeedback），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 90. `POST /api/admin/bi/recommendations/{id}/adopt` — 采纳建议：标记建议为已采纳

- **接口标识**：`POST /api/admin/bi/recommendations/{id}/adopt`（Controller：`BiRecommendationController.adoptRecommendation`，`src/main/java/com/petshop/controller/api/BiRecommendationController.java:92`；方法头行 `94`）
- **模块/用途**：`bi`；采纳建议：标记建议为已采纳
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BiRecommendationController.adoptRecommendation`（`src/main/java/com/petshop/controller/api/BiRecommendationController.java:94`）
  - `BiRecommendationServiceImpl.adoptRecommendation`（`src/main/java/com/petshop/service/bi/impl/BiRecommendationServiceImpl.java:63`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiRecommendationServiceImpl.adoptRecommendation`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 98 行）：`return ApiResponse.success("建议已采纳", null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        biRecommendationService.adoptRecommendation(id, adoptedBy);
        return ApiResponse.success("建议已采纳", null);
```

`BiRecommendationServiceImpl.adoptRecommendation`（`src/main/java/com/petshop/service/bi/impl/BiRecommendationServiceImpl.java:63`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiRecommendationServiceImpl.adoptRecommendation），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 91. `POST /api/admin/bi/recommendations/generate` — 生成建议：手动触发 BI 建议生成

- **接口标识**：`POST /api/admin/bi/recommendations/generate`（Controller：`BiRecommendationController.generateRecommendations`，`src/main/java/com/petshop/controller/api/BiRecommendationController.java:102`；方法头行 `104`）
- **模块/用途**：`bi`；生成建议：手动触发 BI 建议生成
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BiRecommendationController.generateRecommendations`（`src/main/java/com/petshop/controller/api/BiRecommendationController.java:104`）
  - `BiRecommendationServiceImpl.generateRecommendations`（`src/main/java/com/petshop/service/bi/impl/BiRecommendationServiceImpl.java:68`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiRecommendationServiceImpl.generateRecommendations`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 106 行）：`return ApiResponse.success("建议生成成功", null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        biRecommendationService.generateRecommendations();
        return ApiResponse.success("建议生成成功", null);
```

`BiRecommendationServiceImpl.generateRecommendations`（`src/main/java/com/petshop/service/bi/impl/BiRecommendationServiceImpl.java:68`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiRecommendationServiceImpl.generateRecommendations），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 92. `GET /api/admin/bi/regions/stats` — 获取地域统计数据：获取指定时间段和区域层级的统计数据

- **接口标识**：`GET /api/admin/bi/regions/stats`（Controller：`BiRegionController.getRegionStats`，`src/main/java/com/petshop/controller/api/BiRegionController.java:31`；方法头行 `33`）
- **模块/用途**：`bi`；获取地域统计数据：获取指定时间段和区域层级的统计数据
- **返回类型**：`ApiResponse<List<RegionStatsDTO>>`

**主要调用链**

- `BiRegionController.getRegionStats`（`src/main/java/com/petshop/controller/api/BiRegionController.java:33`）
  - `BiRegionServiceImpl.getRegionStats`（`src/main/java/com/petshop/service/bi/impl/BiRegionServiceImpl.java:23`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiRegionServiceImpl.getRegionStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 39 行）：`return ApiResponse.success(stats);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<RegionStatsDTO> stats = biRegionService.getRegionStats(startDate, endDate, regionLevel);
        return ApiResponse.success(stats);
```

`BiRegionServiceImpl.getRegionStats`（`src/main/java/com/petshop/service/bi/impl/BiRegionServiceImpl.java:23`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiRegionServiceImpl.getRegionStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 93. `GET /api/admin/bi/regions/anomalies` — 获取地域异常：获取地域异常数据，支持筛选

- **接口标识**：`GET /api/admin/bi/regions/anomalies`（Controller：`BiRegionController.getRegionAnomalies`，`src/main/java/com/petshop/controller/api/BiRegionController.java:43`；方法头行 `45`）
- **模块/用途**：`bi`；获取地域异常：获取地域异常数据，支持筛选
- **返回类型**：`ApiResponse<List<RegionAnomalyDTO>>`

**主要调用链**

- `BiRegionController.getRegionAnomalies`（`src/main/java/com/petshop/controller/api/BiRegionController.java:45`）
  - `BiRegionServiceImpl.getRegionAnomalies`（`src/main/java/com/petshop/service/bi/impl/BiRegionServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiRegionServiceImpl.getRegionAnomalies`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 51 行）：`return ApiResponse.success(anomalies);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<RegionAnomalyDTO> anomalies = biRegionService.getRegionAnomalies(startDate, endDate, regionCode, isHandled);
        return ApiResponse.success(anomalies);
```

`BiRegionServiceImpl.getRegionAnomalies`（`src/main/java/com/petshop/service/bi/impl/BiRegionServiceImpl.java:29`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiRegionServiceImpl.getRegionAnomalies），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 94. `POST /api/admin/bi/regions/drill-down` — 地域下钻查询：根据指定区域进行下钻查询，获取下级区域数据

- **接口标识**：`POST /api/admin/bi/regions/drill-down`（Controller：`BiRegionController.getRegionDrillDown`，`src/main/java/com/petshop/controller/api/BiRegionController.java:55`；方法头行 `57`）
- **模块/用途**：`bi`；地域下钻查询：根据指定区域进行下钻查询，获取下级区域数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BiRegionController.getRegionDrillDown`（`src/main/java/com/petshop/controller/api/BiRegionController.java:57`）
  - `BiRegionServiceImpl.getRegionDrillDown`（`src/main/java/com/petshop/service/bi/impl/BiRegionServiceImpl.java:35`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiRegionServiceImpl.getRegionDrillDown`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 61 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BiRegionServiceImpl.getRegionDrillDown` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = biRegionService.getRegionDrillDown(drillDownDTO);
        return ApiResponse.success(result);
```

`BiRegionServiceImpl.getRegionDrillDown`（`src/main/java/com/petshop/service/bi/impl/BiRegionServiceImpl.java:35`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiRegionServiceImpl.getRegionDrillDown），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 95. `GET /api/admin/bi/regions/heatmap` — 获取热力图数据：获取指定指标的热力图数据

- **接口标识**：`GET /api/admin/bi/regions/heatmap`（Controller：`BiRegionController.getHeatmapData`，`src/main/java/com/petshop/controller/api/BiRegionController.java:65`；方法头行 `67`）
- **模块/用途**：`bi`；获取热力图数据：获取指定指标的热力图数据
- **返回类型**：`ApiResponse<List<RegionHeatmapDTO>>`

**主要调用链**

- `BiRegionController.getHeatmapData`（`src/main/java/com/petshop/controller/api/BiRegionController.java:67`）
  - `BiRegionServiceImpl.getHeatmapData`（`src/main/java/com/petshop/service/bi/impl/BiRegionServiceImpl.java:41`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiRegionServiceImpl.getHeatmapData`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 74 行）：`return ApiResponse.success(heatmapData);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<RegionHeatmapDTO> heatmapData = biRegionService.getHeatmapData(date, metricType, regionLevel);
        return ApiResponse.success(heatmapData);
```

`BiRegionServiceImpl.getHeatmapData`（`src/main/java/com/petshop/service/bi/impl/BiRegionServiceImpl.java:41`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiRegionServiceImpl.getHeatmapData），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 96. `POST /api/admin/bi/regions/detect-anomalies` — 检测区域异常：检测指定日期的区域异常情况

- **接口标识**：`POST /api/admin/bi/regions/detect-anomalies`（Controller：`BiRegionController.detectRegionAnomalies`，`src/main/java/com/petshop/controller/api/BiRegionController.java:78`；方法头行 `80`）
- **模块/用途**：`bi`；检测区域异常：检测指定日期的区域异常情况
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BiRegionController.detectRegionAnomalies`（`src/main/java/com/petshop/controller/api/BiRegionController.java:80`）
  - `BiRegionServiceImpl.detectRegionAnomalies`（`src/main/java/com/petshop/service/bi/impl/BiRegionServiceImpl.java:47`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiRegionServiceImpl.detectRegionAnomalies`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 84 行）：`return ApiResponse.success("区域异常检测完成", null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        biRegionService.detectRegionAnomalies(date);
        return ApiResponse.success("区域异常检测完成", null);
```

`BiRegionServiceImpl.detectRegionAnomalies`（`src/main/java/com/petshop/service/bi/impl/BiRegionServiceImpl.java:47`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiRegionServiceImpl.detectRegionAnomalies），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 97. `POST /api/admin/bi/regions/cache/refresh` — 刷新区域缓存：刷新区域数据缓存

- **接口标识**：`POST /api/admin/bi/regions/cache/refresh`（Controller：`BiRegionController.refreshRegionCache`，`src/main/java/com/petshop/controller/api/BiRegionController.java:88`；方法头行 `90`）
- **模块/用途**：`bi`；刷新区域缓存：刷新区域数据缓存
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BiRegionController.refreshRegionCache`（`src/main/java/com/petshop/controller/api/BiRegionController.java:90`）
  - `BiRegionServiceImpl.refreshRegionCache`（`src/main/java/com/petshop/service/bi/impl/BiRegionServiceImpl.java:52`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BiRegionServiceImpl.refreshRegionCache`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 92 行）：`return ApiResponse.success("区域缓存刷新成功", null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        biRegionService.refreshRegionCache();
        return ApiResponse.success("区域缓存刷新成功", null);
```

`BiRegionServiceImpl.refreshRegionCache`（`src/main/java/com/petshop/service/bi/impl/BiRegionServiceImpl.java:52`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BiRegionServiceImpl.refreshRegionCache），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 98. `GET /api/admin/bi/merchants/{id}/weight` — 获取店铺权重：获取指定商家的权重信息

- **接口标识**：`GET /api/admin/bi/merchants/{id}/weight`（Controller：`MerchantWeightController.getMerchantWeight`，`src/main/java/com/petshop/controller/api/MerchantWeightController.java:33`；方法头行 `35`）
- **模块/用途**：`bi`；获取店铺权重：获取指定商家的权重信息
- **返回类型**：`ApiResponse<MerchantWeightDTO>`

**主要调用链**

- `MerchantWeightController.getMerchantWeight`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:35`）
  - `MerchantWeightServiceImpl.getMerchantWeight`（`src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:21`）
    - `BaseMapper.selectById` **[READ]** 表 `bi_merchant_weight`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:21）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `MerchantWeightController.convertToDTO`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:154`）
    - `MerchantWeightController.calculateWeightLevel`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:184`）
    - `MerchantWeightController.calculateServiceScore`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:201`）
    - `MerchantWeightController.calculateSatisfactionScore`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:208`）
    - `MerchantWeightController.calculateFulfillmentRate`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:215`）
    - `MerchantWeightController.calculateComplaintRate`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:222`）
    - `MerchantWeightController.calculateViolationCount`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:229`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`bi_merchant_weight`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantWeightController.getMerchantWeight` → `MerchantWeightController.convertToDTO` [遗留核心业务]（MerchantWeightController:41）；`MerchantWeightController.convertToDTO` → `MerchantWeightController.calculateWeightLevel` [遗留核心业务]（MerchantWeightController:164）；`MerchantWeightController.convertToDTO` → `MerchantWeightController.calculateServiceScore` [遗留核心业务]（MerchantWeightController:165）；`MerchantWeightController.convertToDTO` → `MerchantWeightController.calculateSatisfactionScore` [遗留核心业务]（MerchantWeightController:166）；`MerchantWeightController.convertToDTO` → `MerchantWeightController.calculateFulfillmentRate` [遗留核心业务]（MerchantWeightController:167）；`MerchantWeightController.convertToDTO` → `MerchantWeightController.calculateComplaintRate` [遗留核心业务]（MerchantWeightController:168）；`MerchantWeightController.convertToDTO` → `MerchantWeightController.calculateViolationCount` [遗留核心业务]（MerchantWeightController:169）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectById` 查 `bi_merchant_weight`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `weight == null` 时 → `return ApiResponse.error(404, "店铺权重信息不存在")`（MerchantWeightController.getMerchantWeight:38）。
  - 处理分支规则：当 `weight.getWeightScore() != null && weight.getPenaltyScore() != null` 时 → `dto.setTotalWeight(weight.getWeightScore().add(weight.getPenaltyScore()))`（MerchantWeightController.convertToDTO:160）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `MerchantWeightController.getMerchantWeight:38` `weight == null` → `return ApiResponse.error(404, "店铺权重信息不存在")`
  - [分支] `MerchantWeightController.convertToDTO:160` `weight.getWeightScore() != null && weight.getPenaltyScore() != null` → `dto.setTotalWeight(weight.getWeightScore().add(weight.getPenaltyScore()))`
  - [分支] `MerchantWeightController.calculateWeightLevel:185` `weightScore == null` → `return "C"`
  - [分支] `MerchantWeightController.calculateWeightLevel:188` `weightScore.compareTo(new BigDecimal("90")) >= 0` → `return "S"`
  - [分支] `MerchantWeightController.calculateWeightLevel:190` `weightScore.compareTo(new BigDecimal("80")) >= 0` → `return "A"`
  - [分支] `MerchantWeightController.calculateWeightLevel:192` `weightScore.compareTo(new BigDecimal("60")) >= 0` → `return "B"`
  - [分支] `MerchantWeightController.calculateWeightLevel:194` `weightScore.compareTo(new BigDecimal("40")) >= 0` → `return "C"`
  - [分支] `MerchantWeightController.calculateWeightLevel:196` `else（前面条件均不满足）` → `return "D"`
  - [分支] `MerchantWeightController.calculateServiceScore:202` `weight.getWeightScore() == null` → `return BigDecimal.ZERO`
  - [分支] `MerchantWeightController.calculateSatisfactionScore:209` `weight.getWeightScore() == null` → `return BigDecimal.ZERO`
  - [分支] `MerchantWeightController.calculateFulfillmentRate:216` `weight.getWeightScore() == null` → `return BigDecimal.ZERO`
  - [分支] `MerchantWeightController.calculateComplaintRate:223` `weight.getPenaltyScore() != null && weight.getPenaltyScore().compareTo(BigDecimal.ZERO) < 0` → `return weight.getPenaltyScore().abs().multiply(new BigDecimal("0.1"))`
  - [分支] `MerchantWeightController.calculateViolationCount:230` `weight.getPenaltyScore() != null && weight.getPenaltyScore().compareTo(BigDecimal.ZERO) < 0` → `return weight.getPenaltyScore().abs().intValue() / 10`
- **异常触发条件**：
  - `MerchantWeightController.getMerchantWeight:39` 错误返回：`return ApiResponse.error(404, "店铺权重信息不存在");`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 39 行）：`return ApiResponse.error(404, "店铺权重信息不存在");`
  - Controller 返回（第 42 行）：`return ApiResponse.success(dto);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        MerchantWeight weight = merchantWeightService.getMerchantWeight(id);
        if (weight == null) {
            return ApiResponse.error(404, "店铺权重信息不存在");
        }
        MerchantWeightDTO dto = convertToDTO(weight);
        return ApiResponse.success(dto);
```

`MerchantWeightServiceImpl.getMerchantWeight`（`src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:21`；方法体共 1 行）：

```java
        return getById(merchantId);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 99. `PUT /api/admin/bi/merchants/{id}/weight` — 调整店铺权重：调整商家的权重分数

- **接口标识**：`PUT /api/admin/bi/merchants/{id}/weight`（Controller：`MerchantWeightController.updateMerchantWeight`，`src/main/java/com/petshop/controller/api/MerchantWeightController.java:46`；方法头行 `48`）
- **模块/用途**：`bi`；调整店铺权重：调整商家的权重分数
- **返回类型**：`ApiResponse<MerchantWeightDTO>`

**主要调用链**

- `MerchantWeightController.updateMerchantWeight`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:48`）
  - `MerchantWeightServiceImpl.updateMerchantWeight`（`src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:27`）
    - `BaseMapper.selectById` **[READ]** 表 `bi_merchant_weight`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:27）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
    - `BaseMapper.update` **[UPDATE]** 表 `bi_merchant_weight`；条件：`按主键判断：主键为空则 INSERT，否则 UPDATE（saveOrUpdate 语义）`（来源 `src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:27）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `MerchantWeightController.convertToDTO`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:154`）
    - `MerchantWeightController.calculateWeightLevel`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:184`）
    - `MerchantWeightController.calculateServiceScore`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:201`）
    - `MerchantWeightController.calculateSatisfactionScore`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:208`）
    - `MerchantWeightController.calculateFulfillmentRate`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:215`）
    - `MerchantWeightController.calculateComplaintRate`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:222`）
    - `MerchantWeightController.calculateViolationCount`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:229`）

- **可能产生的副作用**：`UPDATE` `bi_merchant_weight`（`BaseMapper.update`，字段：merchantId、weightScore、remark）
- **关联数据表**：`bi_merchant_weight`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantWeightController.updateMerchantWeight` → `MerchantWeightController.convertToDTO` [遗留核心业务]（MerchantWeightController:57）；`MerchantWeightController.convertToDTO` → `MerchantWeightController.calculateWeightLevel` [遗留核心业务]（MerchantWeightController:164）；`MerchantWeightController.convertToDTO` → `MerchantWeightController.calculateServiceScore` [遗留核心业务]（MerchantWeightController:165）；`MerchantWeightController.convertToDTO` → `MerchantWeightController.calculateSatisfactionScore` [遗留核心业务]（MerchantWeightController:166）；`MerchantWeightController.convertToDTO` → `MerchantWeightController.calculateFulfillmentRate` [遗留核心业务]（MerchantWeightController:167）；`MerchantWeightController.convertToDTO` → `MerchantWeightController.calculateComplaintRate` [遗留核心业务]（MerchantWeightController:168）；`MerchantWeightController.convertToDTO` → `MerchantWeightController.calculateViolationCount` [遗留核心业务]（MerchantWeightController:169）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `bi_merchant_weight`：可写字段/赋值 [merchantId、weightScore、remark]（MerchantWeightServiceImpl.updateMerchantWeight 内变量 `weight` 的 setter）；`BaseMapper.update`，条件 `按主键判断：主键为空则 INSERT，否则 UPDATE（saveOrUpdate 语义）`。
  - 拒绝/异常业务规则：当 `updated == null` 时 → `return ApiResponse.error(404, "店铺权重信息不存在")`（MerchantWeightController.updateMerchantWeight:54）。
  - 处理分支规则：当 `weight == null` 时 → `weight.setMerchantId(merchantId)`（MerchantWeightServiceImpl.updateMerchantWeight:30）；当 `weight.getWeightScore() != null && weight.getPenaltyScore() != null` 时 → `dto.setTotalWeight(weight.getWeightScore().add(weight.getPenaltyScore()))`（MerchantWeightController.convertToDTO:160）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `MerchantWeightController.updateMerchantWeight:54` `updated == null` → `return ApiResponse.error(404, "店铺权重信息不存在")`
  - [分支] `MerchantWeightServiceImpl.updateMerchantWeight:30` `weight == null` → `weight.setMerchantId(merchantId)`
  - [分支] `MerchantWeightController.convertToDTO:160` `weight.getWeightScore() != null && weight.getPenaltyScore() != null` → `dto.setTotalWeight(weight.getWeightScore().add(weight.getPenaltyScore()))`
  - [分支] `MerchantWeightController.calculateWeightLevel:185` `weightScore == null` → `return "C"`
  - [分支] `MerchantWeightController.calculateWeightLevel:188` `weightScore.compareTo(new BigDecimal("90")) >= 0` → `return "S"`
  - [分支] `MerchantWeightController.calculateWeightLevel:190` `weightScore.compareTo(new BigDecimal("80")) >= 0` → `return "A"`
  - [分支] `MerchantWeightController.calculateWeightLevel:192` `weightScore.compareTo(new BigDecimal("60")) >= 0` → `return "B"`
  - [分支] `MerchantWeightController.calculateWeightLevel:194` `weightScore.compareTo(new BigDecimal("40")) >= 0` → `return "C"`
  - [分支] `MerchantWeightController.calculateWeightLevel:196` `else（前面条件均不满足）` → `return "D"`
  - [分支] `MerchantWeightController.calculateServiceScore:202` `weight.getWeightScore() == null` → `return BigDecimal.ZERO`
  - [分支] `MerchantWeightController.calculateSatisfactionScore:209` `weight.getWeightScore() == null` → `return BigDecimal.ZERO`
  - [分支] `MerchantWeightController.calculateFulfillmentRate:216` `weight.getWeightScore() == null` → `return BigDecimal.ZERO`
  - [分支] `MerchantWeightController.calculateComplaintRate:223` `weight.getPenaltyScore() != null && weight.getPenaltyScore().compareTo(BigDecimal.ZERO) < 0` → `return weight.getPenaltyScore().abs().multiply(new BigDecimal("0.1"))`
  - [分支] `MerchantWeightController.calculateViolationCount:230` `weight.getPenaltyScore() != null && weight.getPenaltyScore().compareTo(BigDecimal.ZERO) < 0` → `return weight.getPenaltyScore().abs().intValue() / 10`
- **异常触发条件**：
  - `MerchantWeightController.updateMerchantWeight:55` 错误返回：`return ApiResponse.error(404, "店铺权重信息不存在");`
- **数据修改及副作用明细**：
  - `MerchantWeightServiceImpl.updateMerchantWeight:36` → `BaseMapper.update` **UPDATE** `bi_merchant_weight`；字段：merchantId、weightScore、remark（MerchantWeightServiceImpl.updateMerchantWeight 内变量 `weight` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`BaseMapper.selectById`→`bi_merchant_weight`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`bi_merchant_weight` 先读后写（`BaseMapper.update`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 55 行）：`return ApiResponse.error(404, "店铺权重信息不存在");`
  - Controller 返回（第 58 行）：`return ApiResponse.success("店铺权重调整成功", dto);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        MerchantWeight updated = merchantWeightService.updateMerchantWeight(id, weightScore, reason);
        if (updated == null) {
            return ApiResponse.error(404, "店铺权重信息不存在");
        }
        MerchantWeightDTO dto = convertToDTO(updated);
        return ApiResponse.success("店铺权重调整成功", dto);
```

`MerchantWeightServiceImpl.updateMerchantWeight`（`src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:27`；方法体共 9 行）：

```java
        MerchantWeight weight = getById(merchantId);
        if (weight == null) {
            weight = new MerchantWeight();
            weight.setMerchantId(merchantId);
        }
        weight.setWeightScore(weightScore);
        weight.setRemark(reason);
        saveOrUpdate(weight);
        return weight;
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 100. `GET /api/admin/bi/merchants/weights` — 获取店铺权重列表：获取所有店铺的权重信息列表

- **接口标识**：`GET /api/admin/bi/merchants/weights`（Controller：`MerchantWeightController.getMerchantWeights`，`src/main/java/com/petshop/controller/api/MerchantWeightController.java:62`；方法头行 `64`）
- **模块/用途**：`bi`；获取店铺权重列表：获取所有店铺的权重信息列表
- **返回类型**：`ApiResponse<List<MerchantWeightDTO>>`

**主要调用链**

- `MerchantWeightController.getMerchantWeights`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:64`）
  - `MerchantWeightServiceImpl.getMerchantWeights`（`src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:65`）
    - `BaseMapper.selectList` **[READ]** 表 `bi_merchant_weight`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:65）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `MerchantWeightController.convertToDTO`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:154`）
    - `MerchantWeightController.calculateWeightLevel`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:184`）
    - `MerchantWeightController.calculateServiceScore`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:201`）
    - `MerchantWeightController.calculateSatisfactionScore`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:208`）
    - `MerchantWeightController.calculateFulfillmentRate`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:215`）
    - `MerchantWeightController.calculateComplaintRate`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:222`）
    - `MerchantWeightController.calculateViolationCount`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:229`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`bi_merchant_weight`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantWeightController.getMerchantWeights` → `MerchantWeightController.convertToDTO` [遗留核心业务]（MerchantWeightController:71）；`MerchantWeightController.convertToDTO` → `MerchantWeightController.calculateWeightLevel` [遗留核心业务]（MerchantWeightController:164）；`MerchantWeightController.convertToDTO` → `MerchantWeightController.calculateServiceScore` [遗留核心业务]（MerchantWeightController:165）；`MerchantWeightController.convertToDTO` → `MerchantWeightController.calculateSatisfactionScore` [遗留核心业务]（MerchantWeightController:166）；`MerchantWeightController.convertToDTO` → `MerchantWeightController.calculateFulfillmentRate` [遗留核心业务]（MerchantWeightController:167）；`MerchantWeightController.convertToDTO` → `MerchantWeightController.calculateComplaintRate` [遗留核心业务]（MerchantWeightController:168）；`MerchantWeightController.convertToDTO` → `MerchantWeightController.calculateViolationCount` [遗留核心业务]（MerchantWeightController:169）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectList` 查 `bi_merchant_weight`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
  - 处理分支规则：当 `weight.getWeightScore() != null && weight.getPenaltyScore() != null` 时 → `dto.setTotalWeight(weight.getWeightScore().add(weight.getPenaltyScore()))`（MerchantWeightController.convertToDTO:160）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `MerchantWeightController.convertToDTO:160` `weight.getWeightScore() != null && weight.getPenaltyScore() != null` → `dto.setTotalWeight(weight.getWeightScore().add(weight.getPenaltyScore()))`
  - [分支] `MerchantWeightController.calculateWeightLevel:185` `weightScore == null` → `return "C"`
  - [分支] `MerchantWeightController.calculateWeightLevel:188` `weightScore.compareTo(new BigDecimal("90")) >= 0` → `return "S"`
  - [分支] `MerchantWeightController.calculateWeightLevel:190` `weightScore.compareTo(new BigDecimal("80")) >= 0` → `return "A"`
  - [分支] `MerchantWeightController.calculateWeightLevel:192` `weightScore.compareTo(new BigDecimal("60")) >= 0` → `return "B"`
  - [分支] `MerchantWeightController.calculateWeightLevel:194` `weightScore.compareTo(new BigDecimal("40")) >= 0` → `return "C"`
  - [分支] `MerchantWeightController.calculateWeightLevel:196` `else（前面条件均不满足）` → `return "D"`
  - [分支] `MerchantWeightController.calculateServiceScore:202` `weight.getWeightScore() == null` → `return BigDecimal.ZERO`
  - [分支] `MerchantWeightController.calculateSatisfactionScore:209` `weight.getWeightScore() == null` → `return BigDecimal.ZERO`
  - [分支] `MerchantWeightController.calculateFulfillmentRate:216` `weight.getWeightScore() == null` → `return BigDecimal.ZERO`
  - [分支] `MerchantWeightController.calculateComplaintRate:223` `weight.getPenaltyScore() != null && weight.getPenaltyScore().compareTo(BigDecimal.ZERO) < 0` → `return weight.getPenaltyScore().abs().multiply(new BigDecimal("0.1"))`
  - [分支] `MerchantWeightController.calculateViolationCount:230` `weight.getPenaltyScore() != null && weight.getPenaltyScore().compareTo(BigDecimal.ZERO) < 0` → `return weight.getPenaltyScore().abs().intValue() / 10`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 74 行）：`return ApiResponse.success(dtos);`
  - 组装/转换：`MerchantWeightController.getMerchantWeights` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<MerchantWeight> weights = merchantWeightService.getMerchantWeights(isActive);

        List<MerchantWeightDTO> dtos = weights.stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());

        return ApiResponse.success(dtos);
```

`MerchantWeightServiceImpl.getMerchantWeights`（`src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:65`；方法体共 1 行）：

```java
        return list();
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 101. `POST /api/admin/bi/merchants/{id}/demote` — 店铺降权：对店铺进行降权处罚

- **接口标识**：`POST /api/admin/bi/merchants/{id}/demote`（Controller：`MerchantWeightController.demoteMerchant`，`src/main/java/com/petshop/controller/api/MerchantWeightController.java:78`；方法头行 `80`）
- **模块/用途**：`bi`；店铺降权：对店铺进行降权处罚
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `MerchantWeightController.demoteMerchant`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:80`）
  - `MerchantWeightServiceImpl.demoteMerchant`（`src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:41`）
    - `BaseMapper.selectById` **[READ]** 表 `bi_merchant_weight`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:41）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
    - `BaseMapper.updateById` **[UPDATE]** 表 `bi_merchant_weight`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:41（BaseMapper 内置方法）`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `bi_merchant_weight`（`BaseMapper.updateById`，字段：penaltyScore、penaltyReason、isActive）
- **关联数据表**：`bi_merchant_weight`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `bi_merchant_weight`：可写字段/赋值 [penaltyScore、penaltyReason、isActive]（MerchantWeightServiceImpl.demoteMerchant 内变量 `weight` 的 setter）；`BaseMapper.updateById`，条件 `主键 id = 入参`。
  - 处理分支规则：当 `weight != null` 时 → `weight.setPenaltyScore(rate); weight.setPenaltyReason(reason)`（MerchantWeightServiceImpl.demoteMerchant:44）。
- **关键分支条件**：
  - [分支] `MerchantWeightServiceImpl.demoteMerchant:44` `weight != null` → `weight.setPenaltyScore(rate); weight.setPenaltyReason(reason)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `MerchantWeightServiceImpl.demoteMerchant:48` → `BaseMapper.updateById` **UPDATE** `bi_merchant_weight`；字段：penaltyScore、penaltyReason、isActive（MerchantWeightServiceImpl.demoteMerchant 内变量 `weight` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`BaseMapper.selectById`→`bi_merchant_weight`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`bi_merchant_weight` 先读后写（`BaseMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 89 行）：`return ApiResponse.success("店铺降权成功", null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        merchantWeightService.demoteMerchant(id, rate, reason, days);
        return ApiResponse.success("店铺降权成功", null);
```

`MerchantWeightServiceImpl.demoteMerchant`（`src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:41`；方法体共 7 行）：

```java
        MerchantWeight weight = getById(merchantId);
        if (weight != null) {
            weight.setPenaltyScore(rate);
            weight.setPenaltyReason(reason);
            weight.setIsActive(false);
            updateById(weight);
        }
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 102. `POST /api/admin/bi/merchants/{id}/restore` — 恢复店铺权重：恢复被降权的店铺权重

- **接口标识**：`POST /api/admin/bi/merchants/{id}/restore`（Controller：`MerchantWeightController.restoreMerchant`，`src/main/java/com/petshop/controller/api/MerchantWeightController.java:93`；方法头行 `95`）
- **模块/用途**：`bi`；恢复店铺权重：恢复被降权的店铺权重
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `MerchantWeightController.restoreMerchant`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:95`）
  - `MerchantWeightServiceImpl.restoreMerchant`（`src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:53`）
    - `BaseMapper.selectById` **[READ]** 表 `bi_merchant_weight`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:53）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
    - `BaseMapper.updateById` **[UPDATE]** 表 `bi_merchant_weight`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:53（BaseMapper 内置方法）`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `bi_merchant_weight`（`BaseMapper.updateById`，字段：penaltyScore、penaltyReason、isActive）
- **关联数据表**：`bi_merchant_weight`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `bi_merchant_weight`：可写字段/赋值 [penaltyScore、penaltyReason、isActive]（MerchantWeightServiceImpl.restoreMerchant 内变量 `weight` 的 setter）；`BaseMapper.updateById`，条件 `主键 id = 入参`。
  - 处理分支规则：当 `weight != null` 时 → `weight.setPenaltyScore(null); weight.setPenaltyReason(null)`（MerchantWeightServiceImpl.restoreMerchant:56）。
- **关键分支条件**：
  - [分支] `MerchantWeightServiceImpl.restoreMerchant:56` `weight != null` → `weight.setPenaltyScore(null); weight.setPenaltyReason(null)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `MerchantWeightServiceImpl.restoreMerchant:60` → `BaseMapper.updateById` **UPDATE** `bi_merchant_weight`；字段：penaltyScore、penaltyReason、isActive（MerchantWeightServiceImpl.restoreMerchant 内变量 `weight` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`BaseMapper.selectById`→`bi_merchant_weight`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`bi_merchant_weight` 先读后写（`BaseMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 98 行）：`return ApiResponse.success("店铺权重已恢复", null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        merchantWeightService.restoreMerchant(id);
        return ApiResponse.success("店铺权重已恢复", null);
```

`MerchantWeightServiceImpl.restoreMerchant`（`src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:53`；方法体共 7 行）：

```java
        MerchantWeight weight = getById(merchantId);
        if (weight != null) {
            weight.setPenaltyScore(null);
            weight.setPenaltyReason(null);
            weight.setIsActive(true);
            updateById(weight);
        }
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 103. `GET /api/admin/bi/merchants/stats` — 获取权重统计：获取店铺权重统计数据

- **接口标识**：`GET /api/admin/bi/merchants/stats`（Controller：`MerchantWeightController.getWeightStats`，`src/main/java/com/petshop/controller/api/MerchantWeightController.java:102`；方法头行 `104`）
- **模块/用途**：`bi`；获取权重统计：获取店铺权重统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `MerchantWeightController.getWeightStats`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:104`）
  - `MerchantWeightServiceImpl.getMerchantWeights`（`src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:65`）
    - `BaseMapper.selectList` **[READ]** 表 `bi_merchant_weight`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:65）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `MerchantWeightController.convertToDTO`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:154`）
    - `MerchantWeightController.calculateWeightLevel`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:184`）
    - `MerchantWeightController.calculateServiceScore`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:201`）
    - `MerchantWeightController.calculateSatisfactionScore`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:208`）
    - `MerchantWeightController.calculateFulfillmentRate`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:215`）
    - `MerchantWeightController.calculateComplaintRate`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:222`）
    - `MerchantWeightController.calculateViolationCount`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:229`）
  - `MerchantWeightController.convertToDTO`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:154`） — 已展开（见前）
  - `MerchantWeightController.convertToDTO`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:154`） — 已展开（见前）
  - `MerchantWeightController.convertToDTO`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:154`） — 已展开（见前）
  - `MerchantWeightController.convertToDTO`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:154`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`bi_merchant_weight`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantWeightController.getWeightStats` → `MerchantWeightController.convertToDTO` [遗留核心业务]（MerchantWeightController:117）；`MerchantWeightController.convertToDTO` → `MerchantWeightController.calculateWeightLevel` [遗留核心业务]（MerchantWeightController:164）；`MerchantWeightController.convertToDTO` → `MerchantWeightController.calculateServiceScore` [遗留核心业务]（MerchantWeightController:165）；`MerchantWeightController.convertToDTO` → `MerchantWeightController.calculateSatisfactionScore` [遗留核心业务]（MerchantWeightController:166）；`MerchantWeightController.convertToDTO` → `MerchantWeightController.calculateFulfillmentRate` [遗留核心业务]（MerchantWeightController:167）；`MerchantWeightController.convertToDTO` → `MerchantWeightController.calculateComplaintRate` [遗留核心业务]（MerchantWeightController:168）；`MerchantWeightController.convertToDTO` → `MerchantWeightController.calculateViolationCount` [遗留核心业务]（MerchantWeightController:169）；`MerchantWeightController.getWeightStats` → `MerchantWeightController.convertToDTO` [遗留核心业务]（MerchantWeightController:119）；`MerchantWeightController.getWeightStats` → `MerchantWeightController.convertToDTO` [遗留核心业务]（MerchantWeightController:121）；`MerchantWeightController.getWeightStats` → `MerchantWeightController.convertToDTO` [遗留核心业务]（MerchantWeightController:123）；`MerchantWeightController.getWeightStats` → `MerchantWeightController.convertToDTO` [遗留核心业务]（MerchantWeightController:125）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectList` 查 `bi_merchant_weight`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
  - 处理分支规则：当 `weight.getWeightScore() != null && weight.getPenaltyScore() != null` 时 → `dto.setTotalWeight(weight.getWeightScore().add(weight.getPenaltyScore()))`（MerchantWeightController.convertToDTO:160）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `MerchantWeightController.convertToDTO:160` `weight.getWeightScore() != null && weight.getPenaltyScore() != null` → `dto.setTotalWeight(weight.getWeightScore().add(weight.getPenaltyScore()))`
  - [分支] `MerchantWeightController.calculateWeightLevel:185` `weightScore == null` → `return "C"`
  - [分支] `MerchantWeightController.calculateWeightLevel:188` `weightScore.compareTo(new BigDecimal("90")) >= 0` → `return "S"`
  - [分支] `MerchantWeightController.calculateWeightLevel:190` `weightScore.compareTo(new BigDecimal("80")) >= 0` → `return "A"`
  - [分支] `MerchantWeightController.calculateWeightLevel:192` `weightScore.compareTo(new BigDecimal("60")) >= 0` → `return "B"`
  - [分支] `MerchantWeightController.calculateWeightLevel:194` `weightScore.compareTo(new BigDecimal("40")) >= 0` → `return "C"`
  - [分支] `MerchantWeightController.calculateWeightLevel:196` `else（前面条件均不满足）` → `return "D"`
  - [分支] `MerchantWeightController.calculateServiceScore:202` `weight.getWeightScore() == null` → `return BigDecimal.ZERO`
  - [分支] `MerchantWeightController.calculateSatisfactionScore:209` `weight.getWeightScore() == null` → `return BigDecimal.ZERO`
  - [分支] `MerchantWeightController.calculateFulfillmentRate:216` `weight.getWeightScore() == null` → `return BigDecimal.ZERO`
  - [分支] `MerchantWeightController.calculateComplaintRate:223` `weight.getPenaltyScore() != null && weight.getPenaltyScore().compareTo(BigDecimal.ZERO) < 0` → `return weight.getPenaltyScore().abs().multiply(new BigDecimal("0.1"))`
  - [分支] `MerchantWeightController.calculateViolationCount:230` `weight.getPenaltyScore() != null && weight.getPenaltyScore().compareTo(BigDecimal.ZERO) < 0` → `return weight.getPenaltyScore().abs().intValue() / 10`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 127 行）：`return ApiResponse.success(stats);`
  - 组装/转换：`MerchantWeightController.getWeightStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> stats = new HashMap<>();

        List<MerchantWeight> allWeights = merchantWeightService.getMerchantWeights(null);

        stats.put("total", allWeights.size());
        stats.put("active", allWeights.stream().filter(MerchantWeight::getIsActive).count());
        stats.put("inactive", allWeights.stream().filter(w -> !w.getIsActive()).count());
        stats.put("demoted", allWeights.stream()
            .filter(w -> w.getPenaltyScore() != null && w.getPenaltyScore().compareTo(BigDecimal.ZERO) > 0)
            .count());

        stats.put("level_S", allWeights.stream()
            .filter(w -> "S".equals(convertToDTO(w).getWeightLevel())).count());
        stats.put("level_A", allWeights.stream()
            .filter(w -> "A".equals(convertToDTO(w).getWeightLevel())).count());
        stats.put("level_B", allWeights.stream()
            .filter(w -> "B".equals(convertToDTO(w).getWeightLevel())).count());
        stats.put("level_C", allWeights.stream()
            .filter(w -> "C".equals(convertToDTO(w).getWeightLevel())).count());
        stats.put("level_D", allWeights.stream()
            .filter(w -> "D".equals(convertToDTO(w).getWeightLevel())).count());

        return ApiResponse.success(stats);
```

`MerchantWeightServiceImpl.getMerchantWeights`（`src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:65`；方法体共 1 行）：

```java
        return list();
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 104. `POST /api/admin/bi/merchants/weights/batch-update` — 批量调整权重：批量调整多个店铺的权重

- **接口标识**：`POST /api/admin/bi/merchants/weights/batch-update`（Controller：`MerchantWeightController.batchUpdateWeights`，`src/main/java/com/petshop/controller/api/MerchantWeightController.java:131`；方法头行 `133`）
- **模块/用途**：`bi`；批量调整权重：批量调整多个店铺的权重
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `MerchantWeightController.batchUpdateWeights`（`src/main/java/com/petshop/controller/api/MerchantWeightController.java:133`）
  - `MerchantWeightServiceImpl.getMerchantWeight`（`src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:21`）
    - `BaseMapper.selectById` **[READ]** 表 `bi_merchant_weight`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:21）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `MerchantWeightServiceImpl.updateMerchantWeight`（`src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:27`）
    - `BaseMapper.selectById` **[READ]** 表 `bi_merchant_weight`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:27）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
    - `BaseMapper.update` **[UPDATE]** 表 `bi_merchant_weight`；条件：`按主键判断：主键为空则 INSERT，否则 UPDATE（saveOrUpdate 语义）`（来源 `src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:27）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：`UPDATE` `bi_merchant_weight`（`BaseMapper.update`，字段：merchantId、weightScore、remark）
- **关联数据表**：`bi_merchant_weight`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `bi_merchant_weight`：可写字段/赋值 [merchantId、weightScore、remark]（MerchantWeightServiceImpl.updateMerchantWeight 内变量 `weight` 的 setter）；`BaseMapper.update`，条件 `按主键判断：主键为空则 INSERT，否则 UPDATE（saveOrUpdate 语义）`。
  - 处理分支规则：当 `weight == null` 时 → `weight.setMerchantId(merchantId)`（MerchantWeightServiceImpl.updateMerchantWeight:30）。
- **关键分支条件**：
  - [分支] `MerchantWeightController.batchUpdateWeights:142` `weight != null` → `BigDecimal newScore = weight.getWeightScore().add(adjustment); newScore = newScore.max(BigDecimal.ZERO).min(new BigDecimal("100"))`
  - [分支] `MerchantWeightServiceImpl.updateMerchantWeight:30` `weight == null` → `weight.setMerchantId(merchantId)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `MerchantWeightServiceImpl.updateMerchantWeight:36` → `BaseMapper.update` **UPDATE** `bi_merchant_weight`；字段：merchantId、weightScore、remark（MerchantWeightServiceImpl.updateMerchantWeight 内变量 `weight` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`BaseMapper.selectById`→`bi_merchant_weight`、`BaseMapper.selectById`→`bi_merchant_weight`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`bi_merchant_weight` 先读后写（`BaseMapper.update`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 148 行）：`return ApiResponse.success("批量调整成功", null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        for (Long merchantId : merchantIds) {
            MerchantWeight weight = merchantWeightService.getMerchantWeight(merchantId);
            if (weight != null) {
                BigDecimal newScore = weight.getWeightScore().add(adjustment);
                newScore = newScore.max(BigDecimal.ZERO).min(new BigDecimal("100"));
                merchantWeightService.updateMerchantWeight(merchantId, newScore, reason);
            }
        }
        return ApiResponse.success("批量调整成功", null);
```

`MerchantWeightServiceImpl.getMerchantWeight`（`src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:21`；方法体共 1 行）：

```java
        return getById(merchantId);
```

`MerchantWeightServiceImpl.updateMerchantWeight`（`src/main/java/com/petshop/service/bi/impl/MerchantWeightServiceImpl.java:27`；方法体共 9 行）：

```java
        MerchantWeight weight = getById(merchantId);
        if (weight == null) {
            weight = new MerchantWeight();
            weight.setMerchantId(merchantId);
        }
        weight.setWeightScore(weightScore);
        weight.setRemark(reason);
        saveOrUpdate(weight);
        return weight;
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。