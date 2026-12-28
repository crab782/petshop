# analytics（分析）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/analytics-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

## 1. 范围与口径

- 本模块接口数：**78**（来自接口清单；相同 URL 不同 Method 分行；多路径映射分行）。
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
| Controller 数 | 8 |
| 接口数 | 78 |
| 有数据库读取的接口 | 0 |
| 有数据库写入（INSERT/UPDATE/DELETE）的接口 | 0 |
| 调用链带 @Transactional 的接口 | 0 |
| 调用链带缓存注解/缓存访问的接口 | 0 |
| 有第三方 HTTP/SDK 调用的接口 | 0 |
| 有事件发布/消息/WebSocket 推送的接口 | 0 |
| 调用链分析失败的接口 | 0 |

## 3. 接口调用链索引

| # | 接口 | Controller.方法 | 调用链摘要 | 数据表 | 事务 | 副作用 | 待确认项数 |
|---:|---|---|---|---|---|---|---:|
| 1 | `POST /api/tracking/funnels` | `ConversionFunnelController.createFunnel` | ConversionFunnelController.createFunnel → ConversionFunnelServiceImpl.createFunnel | — | — | — | 1 |
| 2 | `POST /api/tracking/funnels/{funnelId}/steps` | `ConversionFunnelController.trackStep` | ConversionFunnelController.trackStep → ConversionFunnelServiceImpl.trackFunnelStep | — | — | — | 1 |
| 3 | `GET /api/tracking/funnels/{funnelId}/statistics` | `ConversionFunnelController.getStatistics` | ConversionFunnelController.getStatistics → ConversionFunnelServiceImpl.getFunnelStatistics | — | — | — | 1 |
| 4 | `GET /api/tracking/funnels/{funnelId}` | `ConversionFunnelController.getFunnel` | ConversionFunnelController.getFunnel → ConversionFunnelServiceImpl.getFunnelById | — | — | — | 1 |
| 5 | `GET /api/tracking/funnels` | `ConversionFunnelController.getAllFunnels` | ConversionFunnelController.getAllFunnels → ConversionFunnelServiceImpl.getAllFunnels | — | — | — | 1 |
| 6 | `DELETE /api/tracking/funnels/{funnelId}` | `ConversionFunnelController.deleteFunnel` | ConversionFunnelController.deleteFunnel → ConversionFunnelServiceImpl.deleteFunnel | — | — | — | 1 |
| 7 | `GET /api/tracking/funnels/{funnelId}/users/{userId}/progress` | `ConversionFunnelController.getUserProgress` | ConversionFunnelController.getUserProgress → ConversionFunnelServiceImpl.getUserFunnelProgress | — | — | — | 1 |
| 8 | `POST /api/tracking/events/click` | `EventTrackingController.trackClick` | EventTrackingController.trackClick → EventTrackingServiceImpl.trackClickEvent | — | — | — | 1 |
| 9 | `POST /api/tracking/events/page-view` | `EventTrackingController.trackPageView` | EventTrackingController.trackPageView → EventTrackingServiceImpl.trackPageView | — | — | — | 1 |
| 10 | `POST /api/tracking/events/search` | `EventTrackingController.trackSearch` | EventTrackingController.trackSearch → EventTrackingServiceImpl.trackSearchEvent | — | — | — | 1 |
| 11 | `GET /api/tracking/events/user/{userId}` | `EventTrackingController.getEventsByUser` | EventTrackingController.getEventsByUser → EventTrackingServiceImpl.getEventsByUserId | — | — | — | 1 |
| 12 | `GET /api/tracking/events/type/{eventType}` | `EventTrackingController.getEventsByType` | EventTrackingController.getEventsByType → EventTrackingServiceImpl.getEventsByType | — | — | — | 1 |
| 13 | `GET /api/tracking/events/count/{eventType}` | `EventTrackingController.countEventsByType` | EventTrackingController.countEventsByType → EventTrackingServiceImpl.countEventsByType | — | — | — | 1 |
| 14 | `POST /api/tracking/events` | `TrackingController.trackEvent` | TrackingController.trackEvent → TrackingServiceImpl.trackEvent | — | — | — | 1 |
| 15 | `POST /api/tracking/events/batch` | `TrackingController.trackEvents` | TrackingController.trackEvents → TrackingServiceImpl.trackEvents | — | — | — | 1 |
| 16 | `GET /api/tracking/events` | `TrackingController.queryEvents` | TrackingController.queryEvents → TrackingServiceImpl.queryEvents | — | — | — | 1 |
| 17 | `GET /api/tracking/events/stats` | `TrackingController.getEventStats` | TrackingController.getEventStats → TrackingServiceImpl.getEventStats | — | — | — | 1 |
| 18 | `GET /api/tracking/dashboard/stats` | `TrackingController.getDashboardStats` | TrackingController.getDashboardStats → TrackingServiceImpl.getDashboardStats | — | — | — | 1 |
| 19 | `GET /api/tracking/dashboard/trends` | `TrackingController.getEventTrends` | TrackingController.getEventTrends → TrackingServiceImpl.getEventTrends | — | — | — | 1 |
| 20 | `GET /api/tracking/dashboard/events` | `TrackingController.getEventDistribution` | TrackingController.getEventDistribution → TrackingServiceImpl.getEventDistribution | — | — | — | 1 |
| 21 | `GET /api/tracking/dashboard/users` | `TrackingController.getUserActivity` | TrackingController.getUserActivity → TrackingServiceImpl.getUserActivity | — | — | — | 1 |
| 22 | `GET /api/analytics/charts/{chartCode}` | `AnalyticsChartController.getChartData` | AnalyticsChartController.getChartData → AnalyticsChartServiceImpl.getChartData | — | — | — | 1 |
| 23 | `POST /api/analytics/charts/batch` | `AnalyticsChartController.getChartDatas` | AnalyticsChartController.getChartDatas → AnalyticsChartServiceImpl.getChartDatas | — | — | — | 1 |
| 24 | `GET /api/analytics/charts/dashboards` | `AnalyticsChartController.getDashboards` | AnalyticsChartController.getDashboards → AnalyticsChartServiceImpl.getDashboards | — | — | — | 1 |
| 25 | `GET /api/analytics/charts/dashboards/{dashboardCode}` | `AnalyticsChartController.getDashboard` | AnalyticsChartController.getDashboard → AnalyticsChartServiceImpl.getDashboard | — | — | — | 1 |
| 26 | `GET /api/analytics/charts/dashboards/{id}/detail` | `AnalyticsChartController.getDashboardById` | AnalyticsChartController.getDashboardById → AnalyticsChartServiceImpl.getDashboardById | — | — | — | 1 |
| 27 | `POST /api/analytics/charts/dashboards` | `AnalyticsChartController.createDashboard` | AnalyticsChartController.createDashboard → AnalyticsChartServiceImpl.createDashboard | — | — | — | 1 |
| 28 | `PUT /api/analytics/charts/dashboards/{id}` | `AnalyticsChartController.updateDashboard` | AnalyticsChartController.updateDashboard → AnalyticsChartServiceImpl.updateDashboard | — | — | — | 1 |
| 29 | `DELETE /api/analytics/charts/dashboards/{id}` | `AnalyticsChartController.deleteDashboard` | AnalyticsChartController.deleteDashboard → AnalyticsChartServiceImpl.deleteDashboard | — | — | — | 1 |
| 30 | `GET /api/analytics/charts/dashboards/{dashboardCode}/data` | `AnalyticsChartController.getDashboardChartData` | AnalyticsChartController.getDashboardChartData → AnalyticsChartServiceImpl.getDashboardChartData | — | — | — | 1 |
| 31 | `POST /api/analytics/charts/cache/{chartCode}/refresh` | `AnalyticsChartController.refreshChartCache` | AnalyticsChartController.refreshChartCache → AnalyticsChartServiceImpl.refreshChartCache | — | — | — | 1 |
| 32 | `DELETE /api/analytics/charts/cache/{chartCode}` | `AnalyticsChartController.clearChartCache` | AnalyticsChartController.clearChartCache → AnalyticsChartServiceImpl.clearChartCache | — | — | — | 1 |
| 33 | `GET /api/analytics/predictions/revenue` | `AnalyticsPredictionController.predictRevenue` | AnalyticsPredictionController.predictRevenue → AnalyticsPredictionServiceImpl.predictRevenue | — | — | — | 1 |
| 34 | `GET /api/analytics/predictions/orders` | `AnalyticsPredictionController.predictOrders` | AnalyticsPredictionController.predictOrders → AnalyticsPredictionServiceImpl.predictOrders | — | — | — | 1 |
| 35 | `GET /api/analytics/predictions/users` | `AnalyticsPredictionController.predictUserGrowth` | AnalyticsPredictionController.predictUserGrowth → AnalyticsPredictionServiceImpl.predictUserGrowth | — | — | — | 1 |
| 36 | `GET /api/analytics/predictions/inventory` | `AnalyticsPredictionController.predictInventory` | AnalyticsPredictionController.predictInventory → AnalyticsPredictionServiceImpl.predictInventory | — | — | — | 1 |
| 37 | `GET /api/analytics/predictions/algorithms` | `AnalyticsPredictionController.getAvailableAlgorithms` | AnalyticsPredictionController.getAvailableAlgorithms → AnalyticsPredictionServiceImpl.getAvailableAlgorithms | — | — | — | 1 |
| 38 | `GET /api/analytics/predictions/history` | `AnalyticsPredictionController.getPredictionHistory` | AnalyticsPredictionController.getPredictionHistory → AnalyticsPredictionServiceImpl.getPredictionHistory | — | — | — | 1 |
| 39 | `POST /api/analytics/predictions/train` | `AnalyticsPredictionController.trainModel` | AnalyticsPredictionController.trainModel → AnalyticsPredictionServiceImpl.trainModel | — | — | — | 1 |
| 40 | `GET /api/analytics/predictions/accuracy` | `AnalyticsPredictionController.calculateAccuracy` | AnalyticsPredictionController.calculateAccuracy → AnalyticsPredictionServiceImpl.calculateAccuracy | — | — | — | 1 |
| 41 | `GET /api/analytics/reports` | `AnalyticsReportController.getReportConfigs` | AnalyticsReportController.getReportConfigs → AnalyticsReportServiceImpl.getReportConfigs | — | — | — | 1 |
| 42 | `GET /api/analytics/reports/{id}` | `AnalyticsReportController.getReportConfig` | AnalyticsReportController.getReportConfig → AnalyticsReportServiceImpl.getReportConfig | — | — | — | 1 |
| 43 | `POST /api/analytics/reports` | `AnalyticsReportController.createReportConfig` | AnalyticsReportController.createReportConfig → AnalyticsReportServiceImpl.createReportConfig | — | — | — | 1 |
| 44 | `PUT /api/analytics/reports/{id}` | `AnalyticsReportController.updateReportConfig` | AnalyticsReportController.updateReportConfig → AnalyticsReportServiceImpl.updateReportConfig | — | — | — | 1 |
| 45 | `DELETE /api/analytics/reports/{id}` | `AnalyticsReportController.deleteReportConfig` | AnalyticsReportController.deleteReportConfig → AnalyticsReportServiceImpl.deleteReportConfig | — | — | — | 1 |
| 46 | `POST /api/analytics/reports/{id}/generate` | `AnalyticsReportController.generateReport` | AnalyticsReportController.generateReport → AnalyticsReportServiceImpl.generateReport | — | — | — | 1 |
| 47 | `POST /api/analytics/reports/custom/generate` | `AnalyticsReportController.generateCustomReport` | AnalyticsReportController.generateCustomReport → AnalyticsReportServiceImpl.generateCustomReport | — | — | — | 1 |
| 48 | `GET /api/analytics/reports/{id}/export/excel` | `AnalyticsReportController.exportReportToExcel` | AnalyticsReportController.exportReportToExcel → AnalyticsReportServiceImpl.exportReportToExcel | — | — | — | 1 |
| 49 | `GET /api/analytics/reports/{id}/export/pdf` | `AnalyticsReportController.exportReportToPdf` | AnalyticsReportController.exportReportToPdf → AnalyticsReportServiceImpl.exportReportToPdf | — | — | — | 1 |
| 50 | `GET /api/analytics/reports/{id}/export/csv` | `AnalyticsReportController.exportReportToCsv` | AnalyticsReportController.exportReportToCsv → AnalyticsReportServiceImpl.exportReportToCsv | — | — | — | 1 |
| 51 | `POST /api/analytics/reports/export/excel` | `AnalyticsReportController.exportDataToExcel` | AnalyticsReportController.exportDataToExcel → AnalyticsReportServiceImpl.exportDataToExcel | — | — | — | 1 |
| 52 | `POST /api/analytics/reports/export/pdf` | `AnalyticsReportController.exportDataToPdf` | AnalyticsReportController.exportDataToPdf → AnalyticsReportServiceImpl.exportDataToPdf | — | — | — | 1 |
| 53 | `POST /api/analytics/reports/export/csv` | `AnalyticsReportController.exportDataToCsv` | AnalyticsReportController.exportDataToCsv → AnalyticsReportServiceImpl.exportDataToCsv | — | — | — | 1 |
| 54 | `POST /api/analytics/reports/{id}/schedule` | `AnalyticsReportController.scheduleReport` | AnalyticsReportController.scheduleReport → AnalyticsReportServiceImpl.scheduleReport | — | — | — | 1 |
| 55 | `DELETE /api/analytics/reports/{id}/schedule` | `AnalyticsReportController.cancelSchedule` | AnalyticsReportController.cancelSchedule → AnalyticsReportServiceImpl.cancelSchedule | — | — | — | 1 |
| 56 | `GET /api/analytics/dashboard` | `AnalyticsStatisticsController.getDashboardStats` | AnalyticsStatisticsController.getDashboardStats → AnalyticsStatisticsServiceImpl.getDashboardStats | — | — | — | 1 |
| 57 | `GET /api/analytics/realtime` | `AnalyticsStatisticsController.getRealtimeMetrics` | AnalyticsStatisticsController.getRealtimeMetrics → AnalyticsStatisticsServiceImpl.getRealtimeMetrics | — | — | — | 1 |
| 58 | `GET /api/analytics/business` | `AnalyticsStatisticsController.getBusinessStats` | AnalyticsStatisticsController.getBusinessStats → AnalyticsStatisticsServiceImpl.getBusinessStats | — | — | — | 1 |
| 59 | `GET /api/analytics/user` | `AnalyticsStatisticsController.getUserAnalysis` | AnalyticsStatisticsController.getUserAnalysis → AnalyticsStatisticsServiceImpl.getUserAnalysis | — | — | — | 1 |
| 60 | `GET /api/analytics/service` | `AnalyticsStatisticsController.getServiceAnalysis` | AnalyticsStatisticsController.getServiceAnalysis → AnalyticsStatisticsServiceImpl.getServiceAnalysis | — | — | — | 1 |
| 61 | `POST /api/analytics/refresh/daily` | `AnalyticsStatisticsController.refreshDailyStats` | AnalyticsStatisticsController.refreshDailyStats → AnalyticsStatisticsServiceImpl.refreshDailyStats | — | — | — | 1 |
| 62 | `POST /api/analytics/refresh/hourly` | `AnalyticsStatisticsController.refreshHourlyStats` | AnalyticsStatisticsController.refreshHourlyStats → AnalyticsStatisticsServiceImpl.refreshHourlyStats | — | — | — | 1 |
| 63 | `POST /api/v1/segments` | `UserSegmentController.createSegment` | UserSegmentController.createSegment → UserSegmentServiceImpl.createSegment → UserSegmentServiceImpl.createSegment | — | — | — | 2 |
| 64 | `GET /api/v1/segments` | `UserSegmentController.getAllSegments` | UserSegmentController.getAllSegments → UserSegmentServiceImpl.getAllSegments | — | — | — | 2 |
| 65 | `GET /api/v1/segments/active` | `UserSegmentController.getActiveSegments` | UserSegmentController.getActiveSegments → UserSegmentServiceImpl.getActiveSegments | — | — | — | 2 |
| 66 | `GET /api/v1/segments/{segmentId}` | `UserSegmentController.getSegmentById` | UserSegmentController.getSegmentById → UserSegmentServiceImpl.getSegmentById | — | — | — | 2 |
| 67 | `GET /api/v1/segments/{segmentId}/users` | `UserSegmentController.getSegmentUsers` | UserSegmentController.getSegmentUsers → UserSegmentServiceImpl.getSegmentUsers → UserSegmentServiceImpl.getSegmentUsers | — | — | — | 2 |
| 68 | `POST /api/v1/segments/high-value` | `UserSegmentController.identifyHighValueUsers` | UserSegmentController.identifyHighValueUsers → UserSegmentServiceImpl.identifyHighValueUsers → UserSegmentServiceImpl.identifyHighValueUsers | — | — | — | 2 |
| 69 | `POST /api/v1/segments/churn-risk` | `UserSegmentController.identifyChurnRiskUsers` | UserSegmentController.identifyChurnRiskUsers → UserSegmentServiceImpl.identifyChurnRiskUsers → UserSegmentServiceImpl.identifyChurnRiskUsers | — | — | — | 2 |
| 70 | `PUT /api/v1/segments/{segmentId}` | `UserSegmentController.updateSegment` | UserSegmentController.updateSegment → UserSegmentServiceImpl.updateSegment → UserSegmentServiceImpl.updateSegment | — | — | — | 2 |
| 71 | `DELETE /api/v1/segments/{segmentId}` | `UserSegmentController.deleteSegment` | UserSegmentController.deleteSegment → UserSegmentServiceImpl.deleteSegment | — | — | — | 2 |
| 72 | `POST /api/v1/segments/{segmentId}/refresh` | `UserSegmentController.updateSegmentUserCount` | UserSegmentController.updateSegmentUserCount → UserSegmentServiceImpl.updateSegmentUserCount | — | — | — | 2 |
| 73 | `POST /api/v1/segments/{segmentId}/users` | `UserSegmentController.addUsersToSegment` | UserSegmentController.addUsersToSegment → UserSegmentServiceImpl.addUsersToSegment | — | — | — | 2 |
| 74 | `DELETE /api/v1/segments/{segmentId}/users` | `UserSegmentController.removeUsersFromSegment` | UserSegmentController.removeUsersFromSegment → UserSegmentServiceImpl.removeUsersFromSegment | — | — | — | 2 |
| 75 | `POST /api/v1/segments/identify` | `UserSegmentController.identifyUsersByRule` | UserSegmentController.identifyUsersByRule → UserSegmentServiceImpl.identifyUsersByRule | — | — | — | 2 |
| 76 | `GET /api/v1/segments/users/{userId}/value-score` | `UserSegmentController.calculateUserValueScore` | UserSegmentController.calculateUserValueScore → UserSegmentServiceImpl.calculateUserValueScore → UserSegmentController.getValueLevel | — | — | — | 2 |
| 77 | `GET /api/v1/segments/users/{userId}/churn-risk-score` | `UserSegmentController.calculateChurnRiskScore` | UserSegmentController.calculateChurnRiskScore → UserSegmentServiceImpl.calculateChurnRiskScore → UserSegmentController.getRiskLevel | — | — | — | 2 |
| 78 | `POST /api/v1/segments/refresh-all` | `UserSegmentController.refreshAllSegments` | UserSegmentController.refreshAllSegments → UserSegmentServiceImpl.refreshAllSegments | — | — | — | 2 |

## 4. 逐接口调用链明细

### 1. `POST /api/tracking/funnels` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/tracking/funnels`（Controller：`ConversionFunnelController.createFunnel`，`src/main/java/com/petshop/controller/ConversionFunnelController.java:23`；方法头行 `24`）
- **模块/用途**：`analytics`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<ConversionFunnel>>`

**主要调用链**

- `ConversionFunnelController.createFunnel`（`src/main/java/com/petshop/controller/ConversionFunnelController.java:24`）
  - `ConversionFunnelServiceImpl.createFunnel`（`src/main/java/com/petshop/service/impl/ConversionFunnelServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ConversionFunnelController.createFunnel` → `ConversionFunnelServiceImpl.createFunnel` [遗留核心业务]（ConversionFunnelController:26）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ConversionFunnelServiceImpl.createFunnel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ConversionFunnelController.createFunnel:27` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("转化漏斗创建成功", created));`
  - `ConversionFunnelController.createFunnel:30` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("创建转化漏斗失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 27 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("转化漏斗创建成功", created));`
  - Controller 返回（第 30 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("创建转化漏斗失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ConversionFunnel created = conversionFunnelService.createFunnel(funnel);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("转化漏斗创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("创建转化漏斗失败：" + e.getMessage()));
        }
```

`ConversionFunnelServiceImpl.createFunnel`（`src/main/java/com/petshop/service/impl/ConversionFunnelServiceImpl.java:19`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ConversionFunnelServiceImpl.createFunnel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 2. `POST /api/tracking/funnels/{funnelId}/steps` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/tracking/funnels/{funnelId}/steps`（Controller：`ConversionFunnelController.trackStep`，`src/main/java/com/petshop/controller/ConversionFunnelController.java:35`；方法头行 `36`）
- **模块/用途**：`analytics`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<FunnelStep>>`

**主要调用链**

- `ConversionFunnelController.trackStep`（`src/main/java/com/petshop/controller/ConversionFunnelController.java:36`）
  - `ConversionFunnelServiceImpl.trackFunnelStep`（`src/main/java/com/petshop/service/impl/ConversionFunnelServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ConversionFunnelController.trackStep` → `ConversionFunnelServiceImpl.trackFunnelStep` [遗留核心业务]（ConversionFunnelController:41）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ConversionFunnelServiceImpl.trackFunnelStep`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ConversionFunnelController.trackStep:44` 错误返回：`return ResponseEntity.status(HttpStatus.BAD_REQUEST) .body(ApiResponse.error(400, e.getMessage()));`
  - `ConversionFunnelController.trackStep:47` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("追踪漏斗步骤失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 42 行）：`return ResponseEntity.ok(ApiResponse.success("漏斗步骤追踪成功", step));`
  - Controller 返回（第 44 行）：`return ResponseEntity.status(HttpStatus.BAD_REQUEST) .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 47 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("追踪漏斗步骤失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            FunnelStep step = conversionFunnelService.trackFunnelStep(funnelId, userId, stepNumber);
            return ResponseEntity.ok(ApiResponse.success("漏斗步骤追踪成功", step));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("追踪漏斗步骤失败：" + e.getMessage()));
        }
```

`ConversionFunnelServiceImpl.trackFunnelStep`（`src/main/java/com/petshop/service/impl/ConversionFunnelServiceImpl.java:24`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ConversionFunnelServiceImpl.trackFunnelStep），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 3. `GET /api/tracking/funnels/{funnelId}/statistics` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/tracking/funnels/{funnelId}/statistics`（Controller：`ConversionFunnelController.getStatistics`，`src/main/java/com/petshop/controller/ConversionFunnelController.java:52`；方法头行 `53`）
- **模块/用途**：`analytics`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<FunnelStatisticsDTO>>`

**主要调用链**

- `ConversionFunnelController.getStatistics`（`src/main/java/com/petshop/controller/ConversionFunnelController.java:53`）
  - `ConversionFunnelServiceImpl.getFunnelStatistics`（`src/main/java/com/petshop/service/impl/ConversionFunnelServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ConversionFunnelController.getStatistics` → `ConversionFunnelServiceImpl.getFunnelStatistics` [遗留核心业务]（ConversionFunnelController:58）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ConversionFunnelServiceImpl.getFunnelStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ConversionFunnelController.getStatistics:61` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - `ConversionFunnelController.getStatistics:64` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取漏斗统计失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 59 行）：`return ResponseEntity.ok(ApiResponse.success(statistics));`
  - Controller 返回（第 61 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - Controller 返回（第 64 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取漏斗统计失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            FunnelStatisticsDTO statistics = conversionFunnelService.getFunnelStatistics(funnelId, startTime, endTime);
            return ResponseEntity.ok(ApiResponse.success(statistics));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取漏斗统计失败：" + e.getMessage()));
        }
```

`ConversionFunnelServiceImpl.getFunnelStatistics`（`src/main/java/com/petshop/service/impl/ConversionFunnelServiceImpl.java:29`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ConversionFunnelServiceImpl.getFunnelStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 4. `GET /api/tracking/funnels/{funnelId}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/tracking/funnels/{funnelId}`（Controller：`ConversionFunnelController.getFunnel`，`src/main/java/com/petshop/controller/ConversionFunnelController.java:69`；方法头行 `70`）
- **模块/用途**：`analytics`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<ConversionFunnel>>`

**主要调用链**

- `ConversionFunnelController.getFunnel`（`src/main/java/com/petshop/controller/ConversionFunnelController.java:70`）
  - `ConversionFunnelServiceImpl.getFunnelById`（`src/main/java/com/petshop/service/impl/ConversionFunnelServiceImpl.java:34`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ConversionFunnelController.getFunnel` → `ConversionFunnelServiceImpl.getFunnelById` [遗留核心业务]（ConversionFunnelController:72）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ConversionFunnelServiceImpl.getFunnelById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `funnel == null` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "转化漏斗不存在"))`（ConversionFunnelController.getFunnel:73）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ConversionFunnelController.getFunnel:73` `funnel == null` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "转化漏斗不存在"))`
- **异常触发条件**：
  - `ConversionFunnelController.getFunnel:74` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "转化漏斗不存在"));`
  - `ConversionFunnelController.getFunnel:79` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取转化漏斗失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 74 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "转化漏斗不存在"));`
  - Controller 返回（第 77 行）：`return ResponseEntity.ok(ApiResponse.success(funnel));`
  - Controller 返回（第 79 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取转化漏斗失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ConversionFunnel funnel = conversionFunnelService.getFunnelById(funnelId);
            if (funnel == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "转化漏斗不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success(funnel));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取转化漏斗失败：" + e.getMessage()));
        }
```

`ConversionFunnelServiceImpl.getFunnelById`（`src/main/java/com/petshop/service/impl/ConversionFunnelServiceImpl.java:34`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ConversionFunnelServiceImpl.getFunnelById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 5. `GET /api/tracking/funnels` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/tracking/funnels`（Controller：`ConversionFunnelController.getAllFunnels`，`src/main/java/com/petshop/controller/ConversionFunnelController.java:84`；方法头行 `85`）
- **模块/用途**：`analytics`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<ConversionFunnel>>>`

**主要调用链**

- `ConversionFunnelController.getAllFunnels`（`src/main/java/com/petshop/controller/ConversionFunnelController.java:85`）
  - `ConversionFunnelServiceImpl.getAllFunnels`（`src/main/java/com/petshop/service/impl/ConversionFunnelServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ConversionFunnelController.getAllFunnels` → `ConversionFunnelServiceImpl.getAllFunnels` [遗留核心业务]（ConversionFunnelController:87）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ConversionFunnelServiceImpl.getAllFunnels`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ConversionFunnelController.getAllFunnels:90` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取转化漏斗列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 88 行）：`return ResponseEntity.ok(ApiResponse.success(funnels));`
  - Controller 返回（第 90 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取转化漏斗列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<ConversionFunnel> funnels = conversionFunnelService.getAllFunnels();
            return ResponseEntity.ok(ApiResponse.success(funnels));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取转化漏斗列表失败：" + e.getMessage()));
        }
```

`ConversionFunnelServiceImpl.getAllFunnels`（`src/main/java/com/petshop/service/impl/ConversionFunnelServiceImpl.java:39`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ConversionFunnelServiceImpl.getAllFunnels），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 6. `DELETE /api/tracking/funnels/{funnelId}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`DELETE /api/tracking/funnels/{funnelId}`（Controller：`ConversionFunnelController.deleteFunnel`，`src/main/java/com/petshop/controller/ConversionFunnelController.java:95`；方法头行 `96`）
- **模块/用途**：`analytics`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `ConversionFunnelController.deleteFunnel`（`src/main/java/com/petshop/controller/ConversionFunnelController.java:96`）
  - `ConversionFunnelServiceImpl.deleteFunnel`（`src/main/java/com/petshop/service/impl/ConversionFunnelServiceImpl.java:44`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ConversionFunnelController.deleteFunnel` → `ConversionFunnelServiceImpl.deleteFunnel` [遗留核心业务]（ConversionFunnelController:98）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ConversionFunnelServiceImpl.deleteFunnel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ConversionFunnelController.deleteFunnel:101` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - `ConversionFunnelController.deleteFunnel:104` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("删除转化漏斗失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 99 行）：`return ResponseEntity.ok(ApiResponse.success("转化漏斗删除成功", true));`
  - Controller 返回（第 101 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - Controller 返回（第 104 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("删除转化漏斗失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            conversionFunnelService.deleteFunnel(funnelId);
            return ResponseEntity.ok(ApiResponse.success("转化漏斗删除成功", true));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("删除转化漏斗失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ConversionFunnelServiceImpl.deleteFunnel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 7. `GET /api/tracking/funnels/{funnelId}/users/{userId}/progress` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/tracking/funnels/{funnelId}/users/{userId}/progress`（Controller：`ConversionFunnelController.getUserProgress`，`src/main/java/com/petshop/controller/ConversionFunnelController.java:109`；方法头行 `110`）
- **模块/用途**：`analytics`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<FunnelStep>>>`

**主要调用链**

- `ConversionFunnelController.getUserProgress`（`src/main/java/com/petshop/controller/ConversionFunnelController.java:110`）
  - `ConversionFunnelServiceImpl.getUserFunnelProgress`（`src/main/java/com/petshop/service/impl/ConversionFunnelServiceImpl.java:49`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ConversionFunnelController.getUserProgress` → `ConversionFunnelServiceImpl.getUserFunnelProgress` [遗留核心业务]（ConversionFunnelController:114）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ConversionFunnelServiceImpl.getUserFunnelProgress`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ConversionFunnelController.getUserProgress:117` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取用户漏斗进度失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 115 行）：`return ResponseEntity.ok(ApiResponse.success(progress));`
  - Controller 返回（第 117 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取用户漏斗进度失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<FunnelStep> progress = conversionFunnelService.getUserFunnelProgress(funnelId, userId);
            return ResponseEntity.ok(ApiResponse.success(progress));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取用户漏斗进度失败：" + e.getMessage()));
        }
```

`ConversionFunnelServiceImpl.getUserFunnelProgress`（`src/main/java/com/petshop/service/impl/ConversionFunnelServiceImpl.java:49`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ConversionFunnelServiceImpl.getUserFunnelProgress），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 8. `POST /api/tracking/events/click` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/tracking/events/click`（Controller：`EventTrackingController.trackClick`，`src/main/java/com/petshop/controller/EventTrackingController.java:20`；方法头行 `21`）
- **模块/用途**：`analytics`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<TrackingEvent>>`

**主要调用链**

- `EventTrackingController.trackClick`（`src/main/java/com/petshop/controller/EventTrackingController.java:21`）
  - `EventTrackingServiceImpl.trackClickEvent`（`src/main/java/com/petshop/service/impl/EventTrackingServiceImpl.java:13`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`EventTrackingController.trackClick` → `EventTrackingServiceImpl.trackClickEvent` [遗留核心业务]（EventTrackingController:27）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`EventTrackingServiceImpl.trackClickEvent`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `EventTrackingController.trackClick:30` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("追踪点击事件失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 28 行）：`return ResponseEntity.ok(ApiResponse.success("点击事件追踪成功", event));`
  - Controller 返回（第 30 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("追踪点击事件失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            TrackingEvent event = eventTrackingService.trackClickEvent(userId, elementId, pageUrl, properties);
            return ResponseEntity.ok(ApiResponse.success("点击事件追踪成功", event));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("追踪点击事件失败：" + e.getMessage()));
        }
```

`EventTrackingServiceImpl.trackClickEvent`（`src/main/java/com/petshop/service/impl/EventTrackingServiceImpl.java:13`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（EventTrackingServiceImpl.trackClickEvent），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 9. `POST /api/tracking/events/page-view` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/tracking/events/page-view`（Controller：`EventTrackingController.trackPageView`，`src/main/java/com/petshop/controller/EventTrackingController.java:35`；方法头行 `36`）
- **模块/用途**：`analytics`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<TrackingEvent>>`

**主要调用链**

- `EventTrackingController.trackPageView`（`src/main/java/com/petshop/controller/EventTrackingController.java:36`）
  - `EventTrackingServiceImpl.trackPageView`（`src/main/java/com/petshop/service/impl/EventTrackingServiceImpl.java:18`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`EventTrackingController.trackPageView` → `EventTrackingServiceImpl.trackPageView` [遗留核心业务]（EventTrackingController:41）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`EventTrackingServiceImpl.trackPageView`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `EventTrackingController.trackPageView:44` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("追踪页面浏览失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 42 行）：`return ResponseEntity.ok(ApiResponse.success("页面浏览追踪成功", event));`
  - Controller 返回（第 44 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("追踪页面浏览失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            TrackingEvent event = eventTrackingService.trackPageView(userId, pageUrl, duration);
            return ResponseEntity.ok(ApiResponse.success("页面浏览追踪成功", event));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("追踪页面浏览失败：" + e.getMessage()));
        }
```

`EventTrackingServiceImpl.trackPageView`（`src/main/java/com/petshop/service/impl/EventTrackingServiceImpl.java:18`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（EventTrackingServiceImpl.trackPageView），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 10. `POST /api/tracking/events/search` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/tracking/events/search`（Controller：`EventTrackingController.trackSearch`，`src/main/java/com/petshop/controller/EventTrackingController.java:49`；方法头行 `50`）
- **模块/用途**：`analytics`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<TrackingEvent>>`

**主要调用链**

- `EventTrackingController.trackSearch`（`src/main/java/com/petshop/controller/EventTrackingController.java:50`）
  - `EventTrackingServiceImpl.trackSearchEvent`（`src/main/java/com/petshop/service/impl/EventTrackingServiceImpl.java:23`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`EventTrackingController.trackSearch` → `EventTrackingServiceImpl.trackSearchEvent` [遗留核心业务]（EventTrackingController:55）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`EventTrackingServiceImpl.trackSearchEvent`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `EventTrackingController.trackSearch:58` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("追踪搜索事件失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 56 行）：`return ResponseEntity.ok(ApiResponse.success("搜索事件追踪成功", event));`
  - Controller 返回（第 58 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("追踪搜索事件失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            TrackingEvent event = eventTrackingService.trackSearchEvent(userId, keyword, results);
            return ResponseEntity.ok(ApiResponse.success("搜索事件追踪成功", event));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("追踪搜索事件失败：" + e.getMessage()));
        }
```

`EventTrackingServiceImpl.trackSearchEvent`（`src/main/java/com/petshop/service/impl/EventTrackingServiceImpl.java:23`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（EventTrackingServiceImpl.trackSearchEvent），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 11. `GET /api/tracking/events/user/{userId}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/tracking/events/user/{userId}`（Controller：`EventTrackingController.getEventsByUser`，`src/main/java/com/petshop/controller/EventTrackingController.java:63`；方法头行 `64`）
- **模块/用途**：`analytics`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<TrackingEvent>>>`

**主要调用链**

- `EventTrackingController.getEventsByUser`（`src/main/java/com/petshop/controller/EventTrackingController.java:64`）
  - `EventTrackingServiceImpl.getEventsByUserId`（`src/main/java/com/petshop/service/impl/EventTrackingServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`EventTrackingController.getEventsByUser` → `EventTrackingServiceImpl.getEventsByUserId` [遗留核心业务]（EventTrackingController:66）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`EventTrackingServiceImpl.getEventsByUserId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `EventTrackingController.getEventsByUser:69` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询用户事件失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 67 行）：`return ResponseEntity.ok(ApiResponse.success(events));`
  - Controller 返回（第 69 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询用户事件失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<TrackingEvent> events = eventTrackingService.getEventsByUserId(userId);
            return ResponseEntity.ok(ApiResponse.success(events));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询用户事件失败：" + e.getMessage()));
        }
```

`EventTrackingServiceImpl.getEventsByUserId`（`src/main/java/com/petshop/service/impl/EventTrackingServiceImpl.java:28`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（EventTrackingServiceImpl.getEventsByUserId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 12. `GET /api/tracking/events/type/{eventType}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/tracking/events/type/{eventType}`（Controller：`EventTrackingController.getEventsByType`，`src/main/java/com/petshop/controller/EventTrackingController.java:74`；方法头行 `75`）
- **模块/用途**：`analytics`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<TrackingEvent>>>`

**主要调用链**

- `EventTrackingController.getEventsByType`（`src/main/java/com/petshop/controller/EventTrackingController.java:75`）
  - `EventTrackingServiceImpl.getEventsByType`（`src/main/java/com/petshop/service/impl/EventTrackingServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`EventTrackingController.getEventsByType` → `EventTrackingServiceImpl.getEventsByType` [遗留核心业务]（EventTrackingController:77）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`EventTrackingServiceImpl.getEventsByType`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `EventTrackingController.getEventsByType:80` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询事件失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 78 行）：`return ResponseEntity.ok(ApiResponse.success(events));`
  - Controller 返回（第 80 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询事件失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<TrackingEvent> events = eventTrackingService.getEventsByType(eventType);
            return ResponseEntity.ok(ApiResponse.success(events));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询事件失败：" + e.getMessage()));
        }
```

`EventTrackingServiceImpl.getEventsByType`（`src/main/java/com/petshop/service/impl/EventTrackingServiceImpl.java:33`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（EventTrackingServiceImpl.getEventsByType），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 13. `GET /api/tracking/events/count/{eventType}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/tracking/events/count/{eventType}`（Controller：`EventTrackingController.countEventsByType`，`src/main/java/com/petshop/controller/EventTrackingController.java:85`；方法头行 `86`）
- **模块/用途**：`analytics`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Long>>`

**主要调用链**

- `EventTrackingController.countEventsByType`（`src/main/java/com/petshop/controller/EventTrackingController.java:86`）
  - `EventTrackingServiceImpl.countEventsByType`（`src/main/java/com/petshop/service/impl/EventTrackingServiceImpl.java:38`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`EventTrackingController.countEventsByType` → `EventTrackingServiceImpl.countEventsByType` [遗留核心业务]（EventTrackingController:88）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`EventTrackingServiceImpl.countEventsByType`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `EventTrackingController.countEventsByType:91` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("统计事件失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 89 行）：`return ResponseEntity.ok(ApiResponse.success(count));`
  - Controller 返回（第 91 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("统计事件失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Long count = eventTrackingService.countEventsByType(eventType);
            return ResponseEntity.ok(ApiResponse.success(count));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("统计事件失败：" + e.getMessage()));
        }
```

`EventTrackingServiceImpl.countEventsByType`（`src/main/java/com/petshop/service/impl/EventTrackingServiceImpl.java:38`；方法体共 1 行）：

```java
        return 0L;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（EventTrackingServiceImpl.countEventsByType），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 14. `POST /api/tracking/events` — Track a single event：Receive and store a single tracking event

- **接口标识**：`POST /api/tracking/events`（Controller：`TrackingController.trackEvent`，`src/main/java/com/petshop/controller/TrackingController.java:30`；方法头行 `32`）
- **模块/用途**：`analytics`；Track a single event：Receive and store a single tracking event
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `TrackingController.trackEvent`（`src/main/java/com/petshop/controller/TrackingController.java:32`）
  - `TrackingServiceImpl.trackEvent`（`src/main/java/com/petshop/service/impl/TrackingServiceImpl.java:23`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`TrackingController.trackEvent` → `TrackingServiceImpl.trackEvent` [遗留核心业务]（TrackingController:33）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`TrackingServiceImpl.trackEvent`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；dto: @Valid。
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
  - Controller 返回（第 34 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        trackingService.trackEvent(dto);
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（TrackingServiceImpl.trackEvent），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 15. `POST /api/tracking/events/batch` — Track multiple events：Receive and store multiple tracking events in batch

- **接口标识**：`POST /api/tracking/events/batch`（Controller：`TrackingController.trackEvents`，`src/main/java/com/petshop/controller/TrackingController.java:37`；方法头行 `39`）
- **模块/用途**：`analytics`；Track multiple events：Receive and store multiple tracking events in batch
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `TrackingController.trackEvents`（`src/main/java/com/petshop/controller/TrackingController.java:39`）
  - `TrackingServiceImpl.trackEvents`（`src/main/java/com/petshop/service/impl/TrackingServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`TrackingController.trackEvents` → `TrackingServiceImpl.trackEvents` [遗留核心业务]（TrackingController:40）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`TrackingServiceImpl.trackEvents`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；dto: @Valid。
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
  - Controller 返回（第 41 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        trackingService.trackEvents(dto);
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（TrackingServiceImpl.trackEvents），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 16. `GET /api/tracking/events` — Query events：Query tracking events with filters and pagination

- **接口标识**：`GET /api/tracking/events`（Controller：`TrackingController.queryEvents`，`src/main/java/com/petshop/controller/TrackingController.java:44`；方法头行 `46`）
- **模块/用途**：`analytics`；Query events：Query tracking events with filters and pagination
- **返回类型**：`ApiResponse<List<TrackingEvent>>`

**主要调用链**

- `TrackingController.queryEvents`（`src/main/java/com/petshop/controller/TrackingController.java:46`）
  - `TrackingServiceImpl.queryEvents`（`src/main/java/com/petshop/service/impl/TrackingServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`TrackingController.queryEvents` → `TrackingServiceImpl.queryEvents` [遗留核心业务]（TrackingController:47）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`TrackingServiceImpl.queryEvents`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 48 行）：`return ApiResponse.success(events);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<TrackingEvent> events = trackingService.queryEvents(queryDTO);
        return ApiResponse.success(events);
```

`TrackingServiceImpl.queryEvents`（`src/main/java/com/petshop/service/impl/TrackingServiceImpl.java:33`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（TrackingServiceImpl.queryEvents），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 17. `GET /api/tracking/events/stats` — Get event statistics：Get aggregated event statistics

- **接口标识**：`GET /api/tracking/events/stats`（Controller：`TrackingController.getEventStats`，`src/main/java/com/petshop/controller/TrackingController.java:51`；方法头行 `53`）
- **模块/用途**：`analytics`；Get event statistics：Get aggregated event statistics
- **返回类型**：`ApiResponse<EventStatsDTO>`

**主要调用链**

- `TrackingController.getEventStats`（`src/main/java/com/petshop/controller/TrackingController.java:53`）
  - `TrackingServiceImpl.getEventStats`（`src/main/java/com/petshop/service/impl/TrackingServiceImpl.java:38`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`TrackingController.getEventStats` → `TrackingServiceImpl.getEventStats` [遗留核心业务]（TrackingController:54）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`TrackingServiceImpl.getEventStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 55 行）：`return ApiResponse.success(stats);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        EventStatsDTO stats = trackingService.getEventStats(queryDTO);
        return ApiResponse.success(stats);
```

`TrackingServiceImpl.getEventStats`（`src/main/java/com/petshop/service/impl/TrackingServiceImpl.java:38`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（TrackingServiceImpl.getEventStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 18. `GET /api/tracking/dashboard/stats` — Get dashboard statistics：Get aggregated statistics for the dashboard

- **接口标识**：`GET /api/tracking/dashboard/stats`（Controller：`TrackingController.getDashboardStats`，`src/main/java/com/petshop/controller/TrackingController.java:58`；方法头行 `60`）
- **模块/用途**：`analytics`；Get dashboard statistics：Get aggregated statistics for the dashboard
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `TrackingController.getDashboardStats`（`src/main/java/com/petshop/controller/TrackingController.java:60`）
  - `TrackingServiceImpl.getDashboardStats`（`src/main/java/com/petshop/service/impl/TrackingServiceImpl.java:43`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`TrackingController.getDashboardStats` → `TrackingServiceImpl.getDashboardStats` [遗留核心业务]（TrackingController:70）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`TrackingServiceImpl.getDashboardStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `TrackingController.getDashboardStats:64` `startTime == null` → `startTime = LocalDateTime.now().minusDays(7)`
  - [分支] `TrackingController.getDashboardStats:67` `endTime == null` → `endTime = LocalDateTime.now()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 71 行）：`return ApiResponse.success(stats);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        if (startTime == null) {
            startTime = LocalDateTime.now().minusDays(7);
        }
        if (endTime == null) {
            endTime = LocalDateTime.now();
        }
        Map<String, Object> stats = trackingService.getDashboardStats(startTime, endTime);
        return ApiResponse.success(stats);
```

`TrackingServiceImpl.getDashboardStats`（`src/main/java/com/petshop/service/impl/TrackingServiceImpl.java:43`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（TrackingServiceImpl.getDashboardStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 19. `GET /api/tracking/dashboard/trends` — Get event trends：Get event trends over time

- **接口标识**：`GET /api/tracking/dashboard/trends`（Controller：`TrackingController.getEventTrends`，`src/main/java/com/petshop/controller/TrackingController.java:74`；方法头行 `76`）
- **模块/用途**：`analytics`；Get event trends：Get event trends over time
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `TrackingController.getEventTrends`（`src/main/java/com/petshop/controller/TrackingController.java:76`）
  - `TrackingServiceImpl.getEventTrends`（`src/main/java/com/petshop/service/impl/TrackingServiceImpl.java:48`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`TrackingController.getEventTrends` → `TrackingServiceImpl.getEventTrends` [遗留核心业务]（TrackingController:87）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`TrackingServiceImpl.getEventTrends`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `TrackingController.getEventTrends:81` `startTime == null` → `startTime = LocalDateTime.now().minusDays(7)`
  - [分支] `TrackingController.getEventTrends:84` `endTime == null` → `endTime = LocalDateTime.now()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 88 行）：`return ApiResponse.success(trends);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        if (startTime == null) {
            startTime = LocalDateTime.now().minusDays(7);
        }
        if (endTime == null) {
            endTime = LocalDateTime.now();
        }
        Map<String, Object> trends = trackingService.getEventTrends(startTime, endTime, groupBy);
        return ApiResponse.success(trends);
```

`TrackingServiceImpl.getEventTrends`（`src/main/java/com/petshop/service/impl/TrackingServiceImpl.java:48`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（TrackingServiceImpl.getEventTrends），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 20. `GET /api/tracking/dashboard/events` — Get event distribution：Get event distribution by name and device type

- **接口标识**：`GET /api/tracking/dashboard/events`（Controller：`TrackingController.getEventDistribution`，`src/main/java/com/petshop/controller/TrackingController.java:91`；方法头行 `93`）
- **模块/用途**：`analytics`；Get event distribution：Get event distribution by name and device type
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `TrackingController.getEventDistribution`（`src/main/java/com/petshop/controller/TrackingController.java:93`）
  - `TrackingServiceImpl.getEventDistribution`（`src/main/java/com/petshop/service/impl/TrackingServiceImpl.java:53`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`TrackingController.getEventDistribution` → `TrackingServiceImpl.getEventDistribution` [遗留核心业务]（TrackingController:103）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`TrackingServiceImpl.getEventDistribution`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `TrackingController.getEventDistribution:97` `startTime == null` → `startTime = LocalDateTime.now().minusDays(7)`
  - [分支] `TrackingController.getEventDistribution:100` `endTime == null` → `endTime = LocalDateTime.now()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 104 行）：`return ApiResponse.success(distribution);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        if (startTime == null) {
            startTime = LocalDateTime.now().minusDays(7);
        }
        if (endTime == null) {
            endTime = LocalDateTime.now();
        }
        Map<String, Object> distribution = trackingService.getEventDistribution(startTime, endTime);
        return ApiResponse.success(distribution);
```

`TrackingServiceImpl.getEventDistribution`（`src/main/java/com/petshop/service/impl/TrackingServiceImpl.java:53`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（TrackingServiceImpl.getEventDistribution），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 21. `GET /api/tracking/dashboard/users` — Get user activity：Get user activity statistics

- **接口标识**：`GET /api/tracking/dashboard/users`（Controller：`TrackingController.getUserActivity`，`src/main/java/com/petshop/controller/TrackingController.java:107`；方法头行 `109`）
- **模块/用途**：`analytics`；Get user activity：Get user activity statistics
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `TrackingController.getUserActivity`（`src/main/java/com/petshop/controller/TrackingController.java:109`）
  - `TrackingServiceImpl.getUserActivity`（`src/main/java/com/petshop/service/impl/TrackingServiceImpl.java:58`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`TrackingController.getUserActivity` → `TrackingServiceImpl.getUserActivity` [遗留核心业务]（TrackingController:119）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`TrackingServiceImpl.getUserActivity`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `TrackingController.getUserActivity:113` `startTime == null` → `startTime = LocalDateTime.now().minusDays(7)`
  - [分支] `TrackingController.getUserActivity:116` `endTime == null` → `endTime = LocalDateTime.now()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 120 行）：`return ApiResponse.success(activity);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        if (startTime == null) {
            startTime = LocalDateTime.now().minusDays(7);
        }
        if (endTime == null) {
            endTime = LocalDateTime.now();
        }
        Map<String, Object> activity = trackingService.getUserActivity(startTime, endTime);
        return ApiResponse.success(activity);
```

`TrackingServiceImpl.getUserActivity`（`src/main/java/com/petshop/service/impl/TrackingServiceImpl.java:58`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（TrackingServiceImpl.getUserActivity），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 22. `GET /api/analytics/charts/{chartCode}` — 获取图表数据：根据图表编码获取图表数据

- **接口标识**：`GET /api/analytics/charts/{chartCode}`（Controller：`AnalyticsChartController.getChartData`，`src/main/java/com/petshop/controller/api/AnalyticsChartController.java:26`；方法头行 `28`）
- **模块/用途**：`analytics`；获取图表数据：根据图表编码获取图表数据
- **返回类型**：`ApiResponse<ChartDataDTO>`

**主要调用链**

- `AnalyticsChartController.getChartData`（`src/main/java/com/petshop/controller/api/AnalyticsChartController.java:28`）
  - `AnalyticsChartServiceImpl.getChartData`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsChartServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsChartServiceImpl.getChartData`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 33 行）：`return ApiResponse.success(chartData);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ChartDataDTO chartData = chartService.getChartData(chartCode, params);
        return ApiResponse.success(chartData);
```

`AnalyticsChartServiceImpl.getChartData`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsChartServiceImpl.java:29`；方法体共 1 行）：

```java
        return new ChartDataDTO();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsChartServiceImpl.getChartData），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 23. `POST /api/analytics/charts/batch` — 批量获取图表数据：批量获取多个图表的数据

- **接口标识**：`POST /api/analytics/charts/batch`（Controller：`AnalyticsChartController.getChartDatas`，`src/main/java/com/petshop/controller/api/AnalyticsChartController.java:36`；方法头行 `38`）
- **模块/用途**：`analytics`；批量获取图表数据：批量获取多个图表的数据
- **返回类型**：`ApiResponse<List<ChartDataDTO>>`

**主要调用链**

- `AnalyticsChartController.getChartDatas`（`src/main/java/com/petshop/controller/api/AnalyticsChartController.java:38`）
  - `AnalyticsChartServiceImpl.getChartDatas`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsChartServiceImpl.java:35`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsChartServiceImpl.getChartDatas`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 43 行）：`return ApiResponse.success(chartDatas);`
  - 组装/转换：`AnalyticsChartServiceImpl.getChartDatas` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<ChartDataDTO> chartDatas = chartService.getChartDatas(chartCodes, params);
        return ApiResponse.success(chartDatas);
```

`AnalyticsChartServiceImpl.getChartDatas`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsChartServiceImpl.java:35`；方法体共 1 行）：

```java
        return new ArrayList<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsChartServiceImpl.getChartDatas），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 24. `GET /api/analytics/charts/dashboards` — 获取仪表盘列表：获取所有仪表盘配置列表

- **接口标识**：`GET /api/analytics/charts/dashboards`（Controller：`AnalyticsChartController.getDashboards`，`src/main/java/com/petshop/controller/api/AnalyticsChartController.java:46`；方法头行 `48`）
- **模块/用途**：`analytics`；获取仪表盘列表：获取所有仪表盘配置列表
- **返回类型**：`ApiResponse<List<DashboardDTO>>`

**主要调用链**

- `AnalyticsChartController.getDashboards`（`src/main/java/com/petshop/controller/api/AnalyticsChartController.java:48`）
  - `AnalyticsChartServiceImpl.getDashboards`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsChartServiceImpl.java:53`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsChartServiceImpl.getDashboards`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 52 行）：`return ApiResponse.success(dashboards);`
  - 组装/转换：`AnalyticsChartServiceImpl.getDashboards` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<DashboardDTO> dashboards = chartService.getDashboards(dashboardType);
        return ApiResponse.success(dashboards);
```

`AnalyticsChartServiceImpl.getDashboards`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsChartServiceImpl.java:53`；方法体共 1 行）：

```java
        return new ArrayList<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsChartServiceImpl.getDashboards），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 25. `GET /api/analytics/charts/dashboards/{dashboardCode}` — 获取仪表盘配置：根据编码获取仪表盘详细配置

- **接口标识**：`GET /api/analytics/charts/dashboards/{dashboardCode}`（Controller：`AnalyticsChartController.getDashboard`，`src/main/java/com/petshop/controller/api/AnalyticsChartController.java:55`；方法头行 `57`）
- **模块/用途**：`analytics`；获取仪表盘配置：根据编码获取仪表盘详细配置
- **返回类型**：`ApiResponse<DashboardDTO>`

**主要调用链**

- `AnalyticsChartController.getDashboard`（`src/main/java/com/petshop/controller/api/AnalyticsChartController.java:57`）
  - `AnalyticsChartServiceImpl.getDashboard`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsChartServiceImpl.java:41`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsChartServiceImpl.getDashboard`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 61 行）：`return ApiResponse.success(dashboard);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        DashboardDTO dashboard = chartService.getDashboard(dashboardCode);
        return ApiResponse.success(dashboard);
```

`AnalyticsChartServiceImpl.getDashboard`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsChartServiceImpl.java:41`；方法体共 1 行）：

```java
        return new DashboardDTO();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsChartServiceImpl.getDashboard），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 26. `GET /api/analytics/charts/dashboards/{id}/detail` — 获取仪表盘详情：根据ID获取仪表盘详细配置

- **接口标识**：`GET /api/analytics/charts/dashboards/{id}/detail`（Controller：`AnalyticsChartController.getDashboardById`，`src/main/java/com/petshop/controller/api/AnalyticsChartController.java:64`；方法头行 `66`）
- **模块/用途**：`analytics`；获取仪表盘详情：根据ID获取仪表盘详细配置
- **返回类型**：`ApiResponse<DashboardDTO>`

**主要调用链**

- `AnalyticsChartController.getDashboardById`（`src/main/java/com/petshop/controller/api/AnalyticsChartController.java:66`）
  - `AnalyticsChartServiceImpl.getDashboardById`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsChartServiceImpl.java:47`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsChartServiceImpl.getDashboardById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 70 行）：`return ApiResponse.success(dashboard);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        DashboardDTO dashboard = chartService.getDashboardById(id);
        return ApiResponse.success(dashboard);
```

`AnalyticsChartServiceImpl.getDashboardById`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsChartServiceImpl.java:47`；方法体共 1 行）：

```java
        return new DashboardDTO();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsChartServiceImpl.getDashboardById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 27. `POST /api/analytics/charts/dashboards` — 创建仪表盘：创建新的仪表盘配置

- **接口标识**：`POST /api/analytics/charts/dashboards`（Controller：`AnalyticsChartController.createDashboard`，`src/main/java/com/petshop/controller/api/AnalyticsChartController.java:73`；方法头行 `75`）
- **模块/用途**：`analytics`；创建仪表盘：创建新的仪表盘配置
- **返回类型**：`ApiResponse<DashboardDTO>`

**主要调用链**

- `AnalyticsChartController.createDashboard`（`src/main/java/com/petshop/controller/api/AnalyticsChartController.java:75`）
  - `AnalyticsChartServiceImpl.createDashboard`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsChartServiceImpl.java:59`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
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
  - Controller 返回（第 77 行）：`return ApiResponse.success(dashboard);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        DashboardDTO dashboard = chartService.createDashboard(dashboardDTO);
        return ApiResponse.success(dashboard);
```

`AnalyticsChartServiceImpl.createDashboard`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsChartServiceImpl.java:59`；方法体共 1 行）：

```java
        return dashboardDTO;
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 28. `PUT /api/analytics/charts/dashboards/{id}` — 更新仪表盘：更新仪表盘配置

- **接口标识**：`PUT /api/analytics/charts/dashboards/{id}`（Controller：`AnalyticsChartController.updateDashboard`，`src/main/java/com/petshop/controller/api/AnalyticsChartController.java:80`；方法头行 `82`）
- **模块/用途**：`analytics`；更新仪表盘：更新仪表盘配置
- **返回类型**：`ApiResponse<DashboardDTO>`

**主要调用链**

- `AnalyticsChartController.updateDashboard`（`src/main/java/com/petshop/controller/api/AnalyticsChartController.java:82`）
  - `AnalyticsChartServiceImpl.updateDashboard`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsChartServiceImpl.java:65`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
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
  - Controller 返回（第 87 行）：`return ApiResponse.success(dashboard);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        DashboardDTO dashboard = chartService.updateDashboard(id, dashboardDTO);
        return ApiResponse.success(dashboard);
```

`AnalyticsChartServiceImpl.updateDashboard`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsChartServiceImpl.java:65`；方法体共 1 行）：

```java
        return dashboardDTO;
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 29. `DELETE /api/analytics/charts/dashboards/{id}` — 删除仪表盘：删除仪表盘配置

- **接口标识**：`DELETE /api/analytics/charts/dashboards/{id}`（Controller：`AnalyticsChartController.deleteDashboard`，`src/main/java/com/petshop/controller/api/AnalyticsChartController.java:90`；方法头行 `92`）
- **模块/用途**：`analytics`；删除仪表盘：删除仪表盘配置
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `AnalyticsChartController.deleteDashboard`（`src/main/java/com/petshop/controller/api/AnalyticsChartController.java:92`）
  - `AnalyticsChartServiceImpl.deleteDashboard`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsChartServiceImpl.java:71`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsChartServiceImpl.deleteDashboard`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 96 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        chartService.deleteDashboard(id);
        return ApiResponse.success(null);
```

`AnalyticsChartServiceImpl.deleteDashboard`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsChartServiceImpl.java:71`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsChartServiceImpl.deleteDashboard），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 30. `GET /api/analytics/charts/dashboards/{dashboardCode}/data` — 获取仪表盘图表数据：获取仪表盘中所有图表的数据

- **接口标识**：`GET /api/analytics/charts/dashboards/{dashboardCode}/data`（Controller：`AnalyticsChartController.getDashboardChartData`，`src/main/java/com/petshop/controller/api/AnalyticsChartController.java:99`；方法头行 `101`）
- **模块/用途**：`analytics`；获取仪表盘图表数据：获取仪表盘中所有图表的数据
- **返回类型**：`ApiResponse<List<ChartDataDTO>>`

**主要调用链**

- `AnalyticsChartController.getDashboardChartData`（`src/main/java/com/petshop/controller/api/AnalyticsChartController.java:101`）
  - `AnalyticsChartServiceImpl.getDashboardChartData`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsChartServiceImpl.java:76`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsChartServiceImpl.getDashboardChartData`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 106 行）：`return ApiResponse.success(chartDatas);`
  - 组装/转换：`AnalyticsChartServiceImpl.getDashboardChartData` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<ChartDataDTO> chartDatas = chartService.getDashboardChartData(dashboardCode, params);
        return ApiResponse.success(chartDatas);
```

`AnalyticsChartServiceImpl.getDashboardChartData`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsChartServiceImpl.java:76`；方法体共 1 行）：

```java
        return new ArrayList<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsChartServiceImpl.getDashboardChartData），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 31. `POST /api/analytics/charts/cache/{chartCode}/refresh` — 刷新图表缓存：手动刷新图表缓存

- **接口标识**：`POST /api/analytics/charts/cache/{chartCode}/refresh`（Controller：`AnalyticsChartController.refreshChartCache`，`src/main/java/com/petshop/controller/api/AnalyticsChartController.java:109`；方法头行 `111`）
- **模块/用途**：`analytics`；刷新图表缓存：手动刷新图表缓存
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `AnalyticsChartController.refreshChartCache`（`src/main/java/com/petshop/controller/api/AnalyticsChartController.java:111`）
  - `AnalyticsChartServiceImpl.refreshChartCache`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsChartServiceImpl.java:82`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsChartServiceImpl.refreshChartCache`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 115 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        chartService.refreshChartCache(chartCode);
        return ApiResponse.success(null);
```

`AnalyticsChartServiceImpl.refreshChartCache`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsChartServiceImpl.java:82`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsChartServiceImpl.refreshChartCache），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 32. `DELETE /api/analytics/charts/cache/{chartCode}` — 清除图表缓存：清除图表缓存数据

- **接口标识**：`DELETE /api/analytics/charts/cache/{chartCode}`（Controller：`AnalyticsChartController.clearChartCache`，`src/main/java/com/petshop/controller/api/AnalyticsChartController.java:118`；方法头行 `120`）
- **模块/用途**：`analytics`；清除图表缓存：清除图表缓存数据
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `AnalyticsChartController.clearChartCache`（`src/main/java/com/petshop/controller/api/AnalyticsChartController.java:120`）
  - `AnalyticsChartServiceImpl.clearChartCache`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsChartServiceImpl.java:87`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsChartServiceImpl.clearChartCache`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 124 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        chartService.clearChartCache(chartCode);
        return ApiResponse.success(null);
```

`AnalyticsChartServiceImpl.clearChartCache`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsChartServiceImpl.java:87`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsChartServiceImpl.clearChartCache），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 33. `GET /api/analytics/predictions/revenue` — 收入预测：预测未来收入趋势

- **接口标识**：`GET /api/analytics/predictions/revenue`（Controller：`AnalyticsPredictionController.predictRevenue`，`src/main/java/com/petshop/controller/api/AnalyticsPredictionController.java:27`；方法头行 `29`）
- **模块/用途**：`analytics`；收入预测：预测未来收入趋势
- **返回类型**：`ApiResponse<PredictionDTO>`

**主要调用链**

- `AnalyticsPredictionController.predictRevenue`（`src/main/java/com/petshop/controller/api/AnalyticsPredictionController.java:29`）
  - `AnalyticsPredictionServiceImpl.predictRevenue`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsPredictionServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsPredictionServiceImpl.predictRevenue`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 35 行）：`return ApiResponse.success(prediction);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        PredictionDTO prediction = predictionService.predictRevenue(startDate, endDate, algorithm);
        return ApiResponse.success(prediction);
```

`AnalyticsPredictionServiceImpl.predictRevenue`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsPredictionServiceImpl.java:21`；方法体共 1 行）：

```java
        return new PredictionDTO();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsPredictionServiceImpl.predictRevenue），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 34. `GET /api/analytics/predictions/orders` — 订单预测：预测未来订单数量趋势

- **接口标识**：`GET /api/analytics/predictions/orders`（Controller：`AnalyticsPredictionController.predictOrders`，`src/main/java/com/petshop/controller/api/AnalyticsPredictionController.java:38`；方法头行 `40`）
- **模块/用途**：`analytics`；订单预测：预测未来订单数量趋势
- **返回类型**：`ApiResponse<PredictionDTO>`

**主要调用链**

- `AnalyticsPredictionController.predictOrders`（`src/main/java/com/petshop/controller/api/AnalyticsPredictionController.java:40`）
  - `AnalyticsPredictionServiceImpl.predictOrders`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsPredictionServiceImpl.java:27`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsPredictionServiceImpl.predictOrders`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 46 行）：`return ApiResponse.success(prediction);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        PredictionDTO prediction = predictionService.predictOrders(startDate, endDate, algorithm);
        return ApiResponse.success(prediction);
```

`AnalyticsPredictionServiceImpl.predictOrders`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsPredictionServiceImpl.java:27`；方法体共 1 行）：

```java
        return new PredictionDTO();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsPredictionServiceImpl.predictOrders），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 35. `GET /api/analytics/predictions/users` — 用户增长预测：预测用户增长趋势

- **接口标识**：`GET /api/analytics/predictions/users`（Controller：`AnalyticsPredictionController.predictUserGrowth`，`src/main/java/com/petshop/controller/api/AnalyticsPredictionController.java:49`；方法头行 `51`）
- **模块/用途**：`analytics`；用户增长预测：预测用户增长趋势
- **返回类型**：`ApiResponse<PredictionDTO>`

**主要调用链**

- `AnalyticsPredictionController.predictUserGrowth`（`src/main/java/com/petshop/controller/api/AnalyticsPredictionController.java:51`）
  - `AnalyticsPredictionServiceImpl.predictUserGrowth`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsPredictionServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsPredictionServiceImpl.predictUserGrowth`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 57 行）：`return ApiResponse.success(prediction);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        PredictionDTO prediction = predictionService.predictUserGrowth(startDate, endDate, algorithm);
        return ApiResponse.success(prediction);
```

`AnalyticsPredictionServiceImpl.predictUserGrowth`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsPredictionServiceImpl.java:33`；方法体共 1 行）：

```java
        return new PredictionDTO();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsPredictionServiceImpl.predictUserGrowth），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 36. `GET /api/analytics/predictions/inventory` — 库存预测：预测库存需求

- **接口标识**：`GET /api/analytics/predictions/inventory`（Controller：`AnalyticsPredictionController.predictInventory`，`src/main/java/com/petshop/controller/api/AnalyticsPredictionController.java:60`；方法头行 `62`）
- **模块/用途**：`analytics`；库存预测：预测库存需求
- **返回类型**：`ApiResponse<PredictionDTO>`

**主要调用链**

- `AnalyticsPredictionController.predictInventory`（`src/main/java/com/petshop/controller/api/AnalyticsPredictionController.java:62`）
  - `AnalyticsPredictionServiceImpl.predictInventory`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsPredictionServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsPredictionServiceImpl.predictInventory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 69 行）：`return ApiResponse.success(prediction);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        PredictionDTO prediction = predictionService.predictInventory(startDate, endDate, productId, algorithm);
        return ApiResponse.success(prediction);
```

`AnalyticsPredictionServiceImpl.predictInventory`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsPredictionServiceImpl.java:39`；方法体共 1 行）：

```java
        return new PredictionDTO();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsPredictionServiceImpl.predictInventory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 37. `GET /api/analytics/predictions/algorithms` — 获取可用算法列表：获取所有可用的预测算法

- **接口标识**：`GET /api/analytics/predictions/algorithms`（Controller：`AnalyticsPredictionController.getAvailableAlgorithms`，`src/main/java/com/petshop/controller/api/AnalyticsPredictionController.java:72`；方法头行 `74`）
- **模块/用途**：`analytics`；获取可用算法列表：获取所有可用的预测算法
- **返回类型**：`ApiResponse<List<String>>`

**主要调用链**

- `AnalyticsPredictionController.getAvailableAlgorithms`（`src/main/java/com/petshop/controller/api/AnalyticsPredictionController.java:74`）
  - `AnalyticsPredictionServiceImpl.getAvailableAlgorithms`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsPredictionServiceImpl.java:45`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsPredictionServiceImpl.getAvailableAlgorithms`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 76 行）：`return ApiResponse.success(algorithms);`
  - 组装/转换：`AnalyticsPredictionServiceImpl.getAvailableAlgorithms` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<String> algorithms = predictionService.getAvailableAlgorithms();
        return ApiResponse.success(algorithms);
```

`AnalyticsPredictionServiceImpl.getAvailableAlgorithms`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsPredictionServiceImpl.java:45`；方法体共 1 行）：

```java
        return new ArrayList<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsPredictionServiceImpl.getAvailableAlgorithms），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 38. `GET /api/analytics/predictions/history` — 获取预测历史：获取历史预测结果

- **接口标识**：`GET /api/analytics/predictions/history`（Controller：`AnalyticsPredictionController.getPredictionHistory`，`src/main/java/com/petshop/controller/api/AnalyticsPredictionController.java:79`；方法头行 `81`）
- **模块/用途**：`analytics`；获取预测历史：获取历史预测结果
- **返回类型**：`ApiResponse<PredictionDTO>`

**主要调用链**

- `AnalyticsPredictionController.getPredictionHistory`（`src/main/java/com/petshop/controller/api/AnalyticsPredictionController.java:81`）
  - `AnalyticsPredictionServiceImpl.getPredictionHistory`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsPredictionServiceImpl.java:51`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsPredictionServiceImpl.getPredictionHistory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 87 行）：`return ApiResponse.success(prediction);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        PredictionDTO prediction = predictionService.getPredictionHistory(predictionType, startDate, endDate);
        return ApiResponse.success(prediction);
```

`AnalyticsPredictionServiceImpl.getPredictionHistory`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsPredictionServiceImpl.java:51`；方法体共 1 行）：

```java
        return new PredictionDTO();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsPredictionServiceImpl.getPredictionHistory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 39. `POST /api/analytics/predictions/train` — 训练预测模型：使用历史数据训练预测模型

- **接口标识**：`POST /api/analytics/predictions/train`（Controller：`AnalyticsPredictionController.trainModel`，`src/main/java/com/petshop/controller/api/AnalyticsPredictionController.java:90`；方法头行 `92`）
- **模块/用途**：`analytics`；训练预测模型：使用历史数据训练预测模型
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `AnalyticsPredictionController.trainModel`（`src/main/java/com/petshop/controller/api/AnalyticsPredictionController.java:92`）
  - `AnalyticsPredictionServiceImpl.trainModel`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsPredictionServiceImpl.java:57`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsPredictionServiceImpl.trainModel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 99 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        predictionService.trainModel(predictionType, algorithm, trainingStartDate, trainingEndDate);
        return ApiResponse.success(null);
```

`AnalyticsPredictionServiceImpl.trainModel`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsPredictionServiceImpl.java:57`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsPredictionServiceImpl.trainModel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 40. `GET /api/analytics/predictions/accuracy` — 计算预测准确度：计算预测模型的准确度

- **接口标识**：`GET /api/analytics/predictions/accuracy`（Controller：`AnalyticsPredictionController.calculateAccuracy`，`src/main/java/com/petshop/controller/api/AnalyticsPredictionController.java:102`；方法头行 `104`）
- **模块/用途**：`analytics`；计算预测准确度：计算预测模型的准确度
- **返回类型**：`ApiResponse<BigDecimal>`

**主要调用链**

- `AnalyticsPredictionController.calculateAccuracy`（`src/main/java/com/petshop/controller/api/AnalyticsPredictionController.java:104`）
  - `AnalyticsPredictionServiceImpl.calculateAccuracy`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsPredictionServiceImpl.java:62`）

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
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 111 行）：`return ApiResponse.success(accuracy);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        BigDecimal accuracy = predictionService.calculateAccuracy(predictionType, algorithm, testStartDate, testEndDate);
        return ApiResponse.success(accuracy);
```

`AnalyticsPredictionServiceImpl.calculateAccuracy`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsPredictionServiceImpl.java:62`；方法体共 1 行）：

```java
        return BigDecimal.ZERO;
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 41. `GET /api/analytics/reports` — 获取报表配置列表：获取所有报表配置列表

- **接口标识**：`GET /api/analytics/reports`（Controller：`AnalyticsReportController.getReportConfigs`，`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:34`；方法头行 `36`）
- **模块/用途**：`analytics`；获取报表配置列表：获取所有报表配置列表
- **返回类型**：`ApiResponse<List<ReportConfigDTO>>`

**主要调用链**

- `AnalyticsReportController.getReportConfigs`（`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:36`）
  - `AnalyticsReportServiceImpl.getReportConfigs`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:25`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsReportServiceImpl.getReportConfigs`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 41 行）：`return ApiResponse.success(configs);`
  - 组装/转换：`AnalyticsReportServiceImpl.getReportConfigs` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<ReportConfigDTO> configs = reportService.getReportConfigs(reportType, businessDomain);
        return ApiResponse.success(configs);
```

`AnalyticsReportServiceImpl.getReportConfigs`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:25`；方法体共 1 行）：

```java
        return new ArrayList<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsReportServiceImpl.getReportConfigs），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 42. `GET /api/analytics/reports/{id}` — 获取报表配置详情：根据ID获取报表配置详情

- **接口标识**：`GET /api/analytics/reports/{id}`（Controller：`AnalyticsReportController.getReportConfig`，`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:44`；方法头行 `46`）
- **模块/用途**：`analytics`；获取报表配置详情：根据ID获取报表配置详情
- **返回类型**：`ApiResponse<ReportConfigDTO>`

**主要调用链**

- `AnalyticsReportController.getReportConfig`（`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:46`）
  - `AnalyticsReportServiceImpl.getReportConfig`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsReportServiceImpl.getReportConfig`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 50 行）：`return ApiResponse.success(config);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ReportConfigDTO config = reportService.getReportConfig(id);
        return ApiResponse.success(config);
```

`AnalyticsReportServiceImpl.getReportConfig`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:31`；方法体共 1 行）：

```java
        return new ReportConfigDTO();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsReportServiceImpl.getReportConfig），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 43. `POST /api/analytics/reports` — 创建报表配置：创建新的报表配置

- **接口标识**：`POST /api/analytics/reports`（Controller：`AnalyticsReportController.createReportConfig`，`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:53`；方法头行 `55`）
- **模块/用途**：`analytics`；创建报表配置：创建新的报表配置
- **返回类型**：`ApiResponse<ReportConfigDTO>`

**主要调用链**

- `AnalyticsReportController.createReportConfig`（`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:55`）
  - `AnalyticsReportServiceImpl.createReportConfig`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:37`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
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
  - Controller 返回（第 57 行）：`return ApiResponse.success(config);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ReportConfigDTO config = reportService.createReportConfig(configDTO);
        return ApiResponse.success(config);
```

`AnalyticsReportServiceImpl.createReportConfig`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:37`；方法体共 1 行）：

```java
        return configDTO;
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 44. `PUT /api/analytics/reports/{id}` — 更新报表配置：更新报表配置

- **接口标识**：`PUT /api/analytics/reports/{id}`（Controller：`AnalyticsReportController.updateReportConfig`，`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:60`；方法头行 `62`）
- **模块/用途**：`analytics`；更新报表配置：更新报表配置
- **返回类型**：`ApiResponse<ReportConfigDTO>`

**主要调用链**

- `AnalyticsReportController.updateReportConfig`（`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:62`）
  - `AnalyticsReportServiceImpl.updateReportConfig`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:43`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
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
  - Controller 返回（第 67 行）：`return ApiResponse.success(config);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ReportConfigDTO config = reportService.updateReportConfig(id, configDTO);
        return ApiResponse.success(config);
```

`AnalyticsReportServiceImpl.updateReportConfig`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:43`；方法体共 1 行）：

```java
        return configDTO;
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 45. `DELETE /api/analytics/reports/{id}` — 删除报表配置：删除报表配置

- **接口标识**：`DELETE /api/analytics/reports/{id}`（Controller：`AnalyticsReportController.deleteReportConfig`，`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:70`；方法头行 `72`）
- **模块/用途**：`analytics`；删除报表配置：删除报表配置
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `AnalyticsReportController.deleteReportConfig`（`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:72`）
  - `AnalyticsReportServiceImpl.deleteReportConfig`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:49`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsReportServiceImpl.deleteReportConfig`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 76 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        reportService.deleteReportConfig(id);
        return ApiResponse.success(null);
```

`AnalyticsReportServiceImpl.deleteReportConfig`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:49`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsReportServiceImpl.deleteReportConfig），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 46. `POST /api/analytics/reports/{id}/generate` — 生成报表数据：根据报表配置生成报表数据

- **接口标识**：`POST /api/analytics/reports/{id}/generate`（Controller：`AnalyticsReportController.generateReport`，`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:79`；方法头行 `81`）
- **模块/用途**：`analytics`；生成报表数据：根据报表配置生成报表数据
- **返回类型**：`ApiResponse<ReportDataDTO>`

**主要调用链**

- `AnalyticsReportController.generateReport`（`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:81`）
  - `AnalyticsReportServiceImpl.generateReport`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:54`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsReportServiceImpl.generateReport`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
- **关键分支条件**：
  - [分支] `AnalyticsReportController.generateReport:85` `params == null` → `params = Map.of()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 90 行）：`return ApiResponse.success(reportData);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        if (params == null) {
            params = Map.of();
        }

        ReportDataDTO reportData = reportService.generateReport(id, params);
        return ApiResponse.success(reportData);
```

`AnalyticsReportServiceImpl.generateReport`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:54`；方法体共 1 行）：

```java
        return new ReportDataDTO();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsReportServiceImpl.generateReport），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 47. `POST /api/analytics/reports/custom/generate` — 生成自定义报表：根据自定义配置生成报表数据

- **接口标识**：`POST /api/analytics/reports/custom/generate`（Controller：`AnalyticsReportController.generateCustomReport`，`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:93`；方法头行 `95`）
- **模块/用途**：`analytics`；生成自定义报表：根据自定义配置生成报表数据
- **返回类型**：`ApiResponse<ReportDataDTO>`

**主要调用链**

- `AnalyticsReportController.generateCustomReport`（`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:95`）
  - `AnalyticsReportServiceImpl.generateCustomReport`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:60`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsReportServiceImpl.generateCustomReport`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
- **关键分支条件**：
  - [分支] `AnalyticsReportController.generateCustomReport:99` `params == null` → `params = Map.of()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 104 行）：`return ApiResponse.success(reportData);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        if (params == null) {
            params = Map.of();
        }

        ReportDataDTO reportData = reportService.generateCustomReport(configDTO, params);
        return ApiResponse.success(reportData);
```

`AnalyticsReportServiceImpl.generateCustomReport`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:60`；方法体共 1 行）：

```java
        return new ReportDataDTO();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsReportServiceImpl.generateCustomReport），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 48. `GET /api/analytics/reports/{id}/export/excel` — 导出报表为Excel：将报表数据导出为Excel文件

- **接口标识**：`GET /api/analytics/reports/{id}/export/excel`（Controller：`AnalyticsReportController.exportReportToExcel`，`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:107`；方法头行 `109`）
- **模块/用途**：`analytics`；导出报表为Excel：将报表数据导出为Excel文件
- **返回类型**：`ResponseEntity<byte[]>`

**主要调用链**

- `AnalyticsReportController.exportReportToExcel`（`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:109`）
  - `AnalyticsReportServiceImpl.exportReportToExcel`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:66`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsReportServiceImpl.exportReportToExcel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `AnalyticsReportController.exportReportToExcel:113` `params == null` → `params = Map.of()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 121 行）：`return ResponseEntity.ok() .header(HttpHeaders.CONTENT_DISPOSITION, "attachment;`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        if (params == null) {
            params = Map.of();
        }

        byte[] data = reportService.exportReportToExcel(id, params);

        String fileName = "report_" + id + "_" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + ".xlsx";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + URLEncoder.encode(fileName, StandardCharsets.UTF_8) + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(data);
```

`AnalyticsReportServiceImpl.exportReportToExcel`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:66`；方法体共 1 行）：

```java
        return new byte[0];
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsReportServiceImpl.exportReportToExcel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 49. `GET /api/analytics/reports/{id}/export/pdf` — 导出报表为PDF：将报表数据导出为PDF文件

- **接口标识**：`GET /api/analytics/reports/{id}/export/pdf`（Controller：`AnalyticsReportController.exportReportToPdf`，`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:127`；方法头行 `129`）
- **模块/用途**：`analytics`；导出报表为PDF：将报表数据导出为PDF文件
- **返回类型**：`ResponseEntity<byte[]>`

**主要调用链**

- `AnalyticsReportController.exportReportToPdf`（`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:129`）
  - `AnalyticsReportServiceImpl.exportReportToPdf`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:72`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsReportServiceImpl.exportReportToPdf`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `AnalyticsReportController.exportReportToPdf:133` `params == null` → `params = Map.of()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 141 行）：`return ResponseEntity.ok() .header(HttpHeaders.CONTENT_DISPOSITION, "attachment;`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        if (params == null) {
            params = Map.of();
        }

        byte[] data = reportService.exportReportToPdf(id, params);

        String fileName = "report_" + id + "_" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + ".pdf";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + URLEncoder.encode(fileName, StandardCharsets.UTF_8) + "\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(data);
```

`AnalyticsReportServiceImpl.exportReportToPdf`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:72`；方法体共 1 行）：

```java
        return new byte[0];
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsReportServiceImpl.exportReportToPdf），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 50. `GET /api/analytics/reports/{id}/export/csv` — 导出报表为CSV：将报表数据导出为CSV文件

- **接口标识**：`GET /api/analytics/reports/{id}/export/csv`（Controller：`AnalyticsReportController.exportReportToCsv`，`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:147`；方法头行 `149`）
- **模块/用途**：`analytics`；导出报表为CSV：将报表数据导出为CSV文件
- **返回类型**：`ResponseEntity<byte[]>`

**主要调用链**

- `AnalyticsReportController.exportReportToCsv`（`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:149`）
  - `AnalyticsReportServiceImpl.exportReportToCsv`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:78`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsReportServiceImpl.exportReportToCsv`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `AnalyticsReportController.exportReportToCsv:153` `params == null` → `params = Map.of()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 161 行）：`return ResponseEntity.ok() .header(HttpHeaders.CONTENT_DISPOSITION, "attachment;`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        if (params == null) {
            params = Map.of();
        }

        byte[] data = reportService.exportReportToCsv(id, params);

        String fileName = "report_" + id + "_" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + ".csv";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + URLEncoder.encode(fileName, StandardCharsets.UTF_8) + "\"")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(data);
```

`AnalyticsReportServiceImpl.exportReportToCsv`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:78`；方法体共 1 行）：

```java
        return new byte[0];
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsReportServiceImpl.exportReportToCsv），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 51. `POST /api/analytics/reports/export/excel` — 导出自定义数据为Excel：将自定义数据导出为Excel文件

- **接口标识**：`POST /api/analytics/reports/export/excel`（Controller：`AnalyticsReportController.exportDataToExcel`，`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:167`；方法头行 `169`）
- **模块/用途**：`analytics`；导出自定义数据为Excel：将自定义数据导出为Excel文件
- **返回类型**：`ResponseEntity<byte[]>`

**主要调用链**

- `AnalyticsReportController.exportDataToExcel`（`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:169`）
  - `AnalyticsReportServiceImpl.exportDataToExcel`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:84`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsReportServiceImpl.exportDataToExcel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 176 行）：`return ResponseEntity.ok() .header(HttpHeaders.CONTENT_DISPOSITION, "attachment;`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        byte[] data = reportService.exportDataToExcel(request.getData(), request.getHeaders(), request.getFileName());

        String fileName = request.getFileName() != null ? request.getFileName() : "export_" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + ".xlsx";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + URLEncoder.encode(fileName, StandardCharsets.UTF_8) + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(data);
```

`AnalyticsReportServiceImpl.exportDataToExcel`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:84`；方法体共 1 行）：

```java
        return new byte[0];
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsReportServiceImpl.exportDataToExcel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 52. `POST /api/analytics/reports/export/pdf` — 导出自定义数据为PDF：将自定义数据导出为PDF文件

- **接口标识**：`POST /api/analytics/reports/export/pdf`（Controller：`AnalyticsReportController.exportDataToPdf`，`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:182`；方法头行 `184`）
- **模块/用途**：`analytics`；导出自定义数据为PDF：将自定义数据导出为PDF文件
- **返回类型**：`ResponseEntity<byte[]>`

**主要调用链**

- `AnalyticsReportController.exportDataToPdf`（`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:184`）
  - `AnalyticsReportServiceImpl.exportDataToPdf`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:90`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsReportServiceImpl.exportDataToPdf`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 191 行）：`return ResponseEntity.ok() .header(HttpHeaders.CONTENT_DISPOSITION, "attachment;`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        byte[] data = reportService.exportDataToPdf(request.getData(), request.getHeaders(), request.getTitle());

        String fileName = request.getTitle() != null ? request.getTitle() : "export_" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + ".pdf";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + URLEncoder.encode(fileName, StandardCharsets.UTF_8) + "\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(data);
```

`AnalyticsReportServiceImpl.exportDataToPdf`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:90`；方法体共 1 行）：

```java
        return new byte[0];
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsReportServiceImpl.exportDataToPdf），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 53. `POST /api/analytics/reports/export/csv` — 导出自定义数据为CSV：将自定义数据导出为CSV文件

- **接口标识**：`POST /api/analytics/reports/export/csv`（Controller：`AnalyticsReportController.exportDataToCsv`，`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:197`；方法头行 `199`）
- **模块/用途**：`analytics`；导出自定义数据为CSV：将自定义数据导出为CSV文件
- **返回类型**：`ResponseEntity<byte[]>`

**主要调用链**

- `AnalyticsReportController.exportDataToCsv`（`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:199`）
  - `AnalyticsReportServiceImpl.exportDataToCsv`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:96`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsReportServiceImpl.exportDataToCsv`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 206 行）：`return ResponseEntity.ok() .header(HttpHeaders.CONTENT_DISPOSITION, "attachment;`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        byte[] data = reportService.exportDataToCsv(request.getData(), request.getHeaders());

        String fileName = request.getFileName() != null ? request.getFileName() : "export_" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + ".csv";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + URLEncoder.encode(fileName, StandardCharsets.UTF_8) + "\"")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(data);
```

`AnalyticsReportServiceImpl.exportDataToCsv`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:96`；方法体共 1 行）：

```java
        return new byte[0];
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsReportServiceImpl.exportDataToCsv），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 54. `POST /api/analytics/reports/{id}/schedule` — 设置报表定时任务：为报表设置定时生成任务

- **接口标识**：`POST /api/analytics/reports/{id}/schedule`（Controller：`AnalyticsReportController.scheduleReport`，`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:212`；方法头行 `214`）
- **模块/用途**：`analytics`；设置报表定时任务：为报表设置定时生成任务
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `AnalyticsReportController.scheduleReport`（`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:214`）
  - `AnalyticsReportServiceImpl.scheduleReport`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:102`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsReportServiceImpl.scheduleReport`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 219 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        reportService.scheduleReport(id, cronExpression);
        return ApiResponse.success(null);
```

`AnalyticsReportServiceImpl.scheduleReport`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:102`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsReportServiceImpl.scheduleReport），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 55. `DELETE /api/analytics/reports/{id}/schedule` — 取消报表定时任务：取消报表的定时生成任务

- **接口标识**：`DELETE /api/analytics/reports/{id}/schedule`（Controller：`AnalyticsReportController.cancelSchedule`，`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:222`；方法头行 `224`）
- **模块/用途**：`analytics`；取消报表定时任务：取消报表的定时生成任务
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `AnalyticsReportController.cancelSchedule`（`src/main/java/com/petshop/controller/api/AnalyticsReportController.java:224`）
  - `AnalyticsReportServiceImpl.cancelSchedule`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:107`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsReportServiceImpl.cancelSchedule`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 228 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        reportService.cancelSchedule(id);
        return ApiResponse.success(null);
```

`AnalyticsReportServiceImpl.cancelSchedule`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsReportServiceImpl.java:107`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsReportServiceImpl.cancelSchedule），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 56. `GET /api/analytics/dashboard` — 获取仪表盘统计数据：获取数据大屏核心统计指标

- **接口标识**：`GET /api/analytics/dashboard`（Controller：`AnalyticsStatisticsController.getDashboardStats`，`src/main/java/com/petshop/controller/api/AnalyticsStatisticsController.java:25`；方法头行 `27`）
- **模块/用途**：`analytics`；获取仪表盘统计数据：获取数据大屏核心统计指标
- **返回类型**：`ApiResponse<DashboardStatsDTO>`

**主要调用链**

- `AnalyticsStatisticsController.getDashboardStats`（`src/main/java/com/petshop/controller/api/AnalyticsStatisticsController.java:27`）
  - `AnalyticsStatisticsServiceImpl.getDashboardStats`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsStatisticsServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsStatisticsServiceImpl.getDashboardStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `AnalyticsStatisticsController.getDashboardStats:31` `startDate == null` → `startDate = LocalDate.now().minusDays(30)`
  - [分支] `AnalyticsStatisticsController.getDashboardStats:34` `endDate == null` → `endDate = LocalDate.now()`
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
        if (startDate == null) {
            startDate = LocalDate.now().minusDays(30);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }

        DashboardStatsDTO stats = statisticsService.getDashboardStats(startDate, endDate);
        return ApiResponse.success(stats);
```

`AnalyticsStatisticsServiceImpl.getDashboardStats`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsStatisticsServiceImpl.java:21`；方法体共 1 行）：

```java
        return new DashboardStatsDTO();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsStatisticsServiceImpl.getDashboardStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 57. `GET /api/analytics/realtime` — 获取实时指标：获取实时更新的业务指标

- **接口标识**：`GET /api/analytics/realtime`（Controller：`AnalyticsStatisticsController.getRealtimeMetrics`，`src/main/java/com/petshop/controller/api/AnalyticsStatisticsController.java:42`；方法头行 `44`）
- **模块/用途**：`analytics`；获取实时指标：获取实时更新的业务指标
- **返回类型**：`ApiResponse<DashboardStatsDTO.RealtimeMetrics>`

**主要调用链**

- `AnalyticsStatisticsController.getRealtimeMetrics`（`src/main/java/com/petshop/controller/api/AnalyticsStatisticsController.java:44`）
  - `AnalyticsStatisticsServiceImpl.getRealtimeMetrics`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsStatisticsServiceImpl.java:27`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsStatisticsServiceImpl.getRealtimeMetrics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 46 行）：`return ApiResponse.success(metrics);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        DashboardStatsDTO.RealtimeMetrics metrics = statisticsService.getRealtimeMetrics();
        return ApiResponse.success(metrics);
```

`AnalyticsStatisticsServiceImpl.getRealtimeMetrics`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsStatisticsServiceImpl.java:27`；方法体共 1 行）：

```java
        return new DashboardStatsDTO.RealtimeMetrics();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsStatisticsServiceImpl.getRealtimeMetrics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 58. `GET /api/analytics/business` — 获取业务统计数据：获取业务运营数据统计

- **接口标识**：`GET /api/analytics/business`（Controller：`AnalyticsStatisticsController.getBusinessStats`，`src/main/java/com/petshop/controller/api/AnalyticsStatisticsController.java:49`；方法头行 `51`）
- **模块/用途**：`analytics`；获取业务统计数据：获取业务运营数据统计
- **返回类型**：`ApiResponse<BusinessStatsDTO>`

**主要调用链**

- `AnalyticsStatisticsController.getBusinessStats`（`src/main/java/com/petshop/controller/api/AnalyticsStatisticsController.java:51`）
  - `AnalyticsStatisticsServiceImpl.getBusinessStats`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsStatisticsServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsStatisticsServiceImpl.getBusinessStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 58 行）：`return ApiResponse.success(stats);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        BusinessStatsDTO stats = statisticsService.getBusinessStats(startDate, endDate, metricType, shopId);
        return ApiResponse.success(stats);
```

`AnalyticsStatisticsServiceImpl.getBusinessStats`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsStatisticsServiceImpl.java:33`；方法体共 1 行）：

```java
        return new BusinessStatsDTO();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsStatisticsServiceImpl.getBusinessStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 59. `GET /api/analytics/user` — 获取用户分析数据：获取用户行为分析数据

- **接口标识**：`GET /api/analytics/user`（Controller：`AnalyticsStatisticsController.getUserAnalysis`，`src/main/java/com/petshop/controller/api/AnalyticsStatisticsController.java:61`；方法头行 `63`）
- **模块/用途**：`analytics`；获取用户分析数据：获取用户行为分析数据
- **返回类型**：`ApiResponse<UserAnalysisDTO>`

**主要调用链**

- `AnalyticsStatisticsController.getUserAnalysis`（`src/main/java/com/petshop/controller/api/AnalyticsStatisticsController.java:63`）
  - `AnalyticsStatisticsServiceImpl.getUserAnalysis`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsStatisticsServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsStatisticsServiceImpl.getUserAnalysis`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 68 行）：`return ApiResponse.success(analysis);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        UserAnalysisDTO analysis = statisticsService.getUserAnalysis(startDate, endDate);
        return ApiResponse.success(analysis);
```

`AnalyticsStatisticsServiceImpl.getUserAnalysis`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsStatisticsServiceImpl.java:39`；方法体共 1 行）：

```java
        return new UserAnalysisDTO();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsStatisticsServiceImpl.getUserAnalysis），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 60. `GET /api/analytics/service` — 获取服务分析数据：获取服务数据分析

- **接口标识**：`GET /api/analytics/service`（Controller：`AnalyticsStatisticsController.getServiceAnalysis`，`src/main/java/com/petshop/controller/api/AnalyticsStatisticsController.java:71`；方法头行 `73`）
- **模块/用途**：`analytics`；获取服务分析数据：获取服务数据分析
- **返回类型**：`ApiResponse<ServiceAnalysisDTO>`

**主要调用链**

- `AnalyticsStatisticsController.getServiceAnalysis`（`src/main/java/com/petshop/controller/api/AnalyticsStatisticsController.java:73`）
  - `AnalyticsStatisticsServiceImpl.getServiceAnalysis`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsStatisticsServiceImpl.java:45`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsStatisticsServiceImpl.getServiceAnalysis`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 80 行）：`return ApiResponse.success(analysis);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ServiceAnalysisDTO analysis = statisticsService.getServiceAnalysis(startDate, endDate, shopId, categoryId);
        return ApiResponse.success(analysis);
```

`AnalyticsStatisticsServiceImpl.getServiceAnalysis`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsStatisticsServiceImpl.java:45`；方法体共 1 行）：

```java
        return new ServiceAnalysisDTO();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsStatisticsServiceImpl.getServiceAnalysis），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 61. `POST /api/analytics/refresh/daily` — 刷新每日统计：手动触发每日统计数据聚合

- **接口标识**：`POST /api/analytics/refresh/daily`（Controller：`AnalyticsStatisticsController.refreshDailyStats`，`src/main/java/com/petshop/controller/api/AnalyticsStatisticsController.java:83`；方法头行 `85`）
- **模块/用途**：`analytics`；刷新每日统计：手动触发每日统计数据聚合
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `AnalyticsStatisticsController.refreshDailyStats`（`src/main/java/com/petshop/controller/api/AnalyticsStatisticsController.java:85`）
  - `AnalyticsStatisticsServiceImpl.refreshDailyStats`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsStatisticsServiceImpl.java:51`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsStatisticsServiceImpl.refreshDailyStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 88 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        statisticsService.refreshDailyStats(date);
        return ApiResponse.success(null);
```

`AnalyticsStatisticsServiceImpl.refreshDailyStats`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsStatisticsServiceImpl.java:51`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsStatisticsServiceImpl.refreshDailyStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 62. `POST /api/analytics/refresh/hourly` — 刷新每小时统计：手动触发每小时统计数据聚合

- **接口标识**：`POST /api/analytics/refresh/hourly`（Controller：`AnalyticsStatisticsController.refreshHourlyStats`，`src/main/java/com/petshop/controller/api/AnalyticsStatisticsController.java:91`；方法头行 `93`）
- **模块/用途**：`analytics`；刷新每小时统计：手动触发每小时统计数据聚合
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `AnalyticsStatisticsController.refreshHourlyStats`（`src/main/java/com/petshop/controller/api/AnalyticsStatisticsController.java:93`）
  - `AnalyticsStatisticsServiceImpl.refreshHourlyStats`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsStatisticsServiceImpl.java:56`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AnalyticsStatisticsServiceImpl.refreshHourlyStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 95 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        statisticsService.refreshHourlyStats();
        return ApiResponse.success(null);
```

`AnalyticsStatisticsServiceImpl.refreshHourlyStats`（`src/main/java/com/petshop/service/analytics/impl/AnalyticsStatisticsServiceImpl.java:56`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AnalyticsStatisticsServiceImpl.refreshHourlyStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 63. `POST /api/v1/segments` — 创建用户分群：创建新的用户分群

- **接口标识**：`POST /api/v1/segments`（Controller：`UserSegmentController.createSegment`，`src/main/java/com/petshop/controller/api/UserSegmentController.java:32`；方法头行 `33`）
- **模块/用途**：`analytics`；创建用户分群：创建新的用户分群
- **返回类型**：`ResponseEntity<ApiResponse<UserSegment>>`

**主要调用链**

- `UserSegmentController.createSegment`（`src/main/java/com/petshop/controller/api/UserSegmentController.java:33`）
  - `UserSegmentServiceImpl.createSegment`（`src/main/java/com/petshop/service/analytics/impl/UserSegmentServiceImpl.java:19`）
  - `UserSegmentServiceImpl.createSegment`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:34`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`UserSegmentController.createSegment` → `UserSegmentServiceImpl.createSegment` [遗留核心业务]（UserSegmentController:36）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UserSegmentServiceImpl.createSegment`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；segment: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `UserSegmentController.createSegment:37` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("分群创建成功", createdSegment));`
  - `UserSegmentController.createSegment:40` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "创建分群失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 37 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("分群创建成功", createdSegment));`
  - Controller 返回（第 40 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "创建分群失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            UserSegment createdSegment = userSegmentService.createSegment(segment);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("分群创建成功", createdSegment));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建分群失败：" + e.getMessage()));
        }
```

`UserSegmentServiceImpl.createSegment`（`src/main/java/com/petshop/service/analytics/impl/UserSegmentServiceImpl.java:19`；方法体共 1 行）：

```java
        return null;
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：UserSegmentController.createSegment:36 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentServiceImpl；已全部展开，运行时选择待确认；UserSegmentController.createSegment:36 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentServiceImpl；已全部展开，运行时…
  - 调用链服务方法为占位/桩实现（UserSegmentServiceImpl.createSegment），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 64. `GET /api/v1/segments` — 获取分群列表：获取所有用户分群列表

- **接口标识**：`GET /api/v1/segments`（Controller：`UserSegmentController.getAllSegments`，`src/main/java/com/petshop/controller/api/UserSegmentController.java:46`；方法头行 `47`）
- **模块/用途**：`analytics`；获取分群列表：获取所有用户分群列表
- **返回类型**：`ResponseEntity<ApiResponse<List<UserSegment>>>`

**主要调用链**

- `UserSegmentController.getAllSegments`（`src/main/java/com/petshop/controller/api/UserSegmentController.java:47`）
  - `UserSegmentServiceImpl.getAllSegments`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:44`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`UserSegmentController.getAllSegments` → `UserSegmentServiceImpl.getAllSegments` [遗留核心业务]（UserSegmentController:49）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UserSegmentServiceImpl.getAllSegments`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `UserSegmentController.getAllSegments:52` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取分群列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 50 行）：`return ResponseEntity.ok(ApiResponse.success(segments));`
  - Controller 返回（第 52 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取分群列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<UserSegment> segments = userSegmentService.getAllSegments();
            return ResponseEntity.ok(ApiResponse.success(segments));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取分群列表失败：" + e.getMessage()));
        }
```

`UserSegmentServiceImpl.getAllSegments`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:44`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：UserSegmentController.getAllSegments:49 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（UserSegmentServiceImpl.getAllSegments），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 65. `GET /api/v1/segments/active` — 获取活跃分群列表：获取所有活跃状态的用户分群

- **接口标识**：`GET /api/v1/segments/active`（Controller：`UserSegmentController.getActiveSegments`，`src/main/java/com/petshop/controller/api/UserSegmentController.java:58`；方法头行 `59`）
- **模块/用途**：`analytics`；获取活跃分群列表：获取所有活跃状态的用户分群
- **返回类型**：`ResponseEntity<ApiResponse<List<UserSegment>>>`

**主要调用链**

- `UserSegmentController.getActiveSegments`（`src/main/java/com/petshop/controller/api/UserSegmentController.java:59`）
  - `UserSegmentServiceImpl.getActiveSegments`（`src/main/java/com/petshop/service/analytics/impl/UserSegmentServiceImpl.java:40`）
  - `UserSegmentServiceImpl.getActiveSegments`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:49`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`UserSegmentController.getActiveSegments` → `UserSegmentServiceImpl.getActiveSegments` [遗留核心业务]（UserSegmentController:61）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UserSegmentServiceImpl.getActiveSegments`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `UserSegmentController.getActiveSegments:64` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取活跃分群列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 62 行）：`return ResponseEntity.ok(ApiResponse.success(segments));`
  - Controller 返回（第 64 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取活跃分群列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<UserSegment> segments = userSegmentService.getActiveSegments();
            return ResponseEntity.ok(ApiResponse.success(segments));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取活跃分群列表失败：" + e.getMessage()));
        }
```

`UserSegmentServiceImpl.getActiveSegments`（`src/main/java/com/petshop/service/analytics/impl/UserSegmentServiceImpl.java:40`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：UserSegmentController.getActiveSegments:61 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentServiceImpl；已全部展开，运行时选择待确认；UserSegmentController.getActiveSegments:61 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentServiceImpl；已…
  - 调用链服务方法为占位/桩实现（UserSegmentServiceImpl.getActiveSegments），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 66. `GET /api/v1/segments/{segmentId}` — 获取分群详情：根据ID获取用户分群详细信息

- **接口标识**：`GET /api/v1/segments/{segmentId}`（Controller：`UserSegmentController.getSegmentById`，`src/main/java/com/petshop/controller/api/UserSegmentController.java:70`；方法头行 `71`）
- **模块/用途**：`analytics`；获取分群详情：根据ID获取用户分群详细信息
- **返回类型**：`ResponseEntity<ApiResponse<UserSegment>>`

**主要调用链**

- `UserSegmentController.getSegmentById`（`src/main/java/com/petshop/controller/api/UserSegmentController.java:71`）
  - `UserSegmentServiceImpl.getSegmentById`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`UserSegmentController.getSegmentById` → `UserSegmentServiceImpl.getSegmentById` [遗留核心业务]（UserSegmentController:74）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UserSegmentServiceImpl.getSegmentById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `segment == null` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "分群不存在"))`（UserSegmentController.getSegmentById:75）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `UserSegmentController.getSegmentById:75` `segment == null` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "分群不存在"))`
- **异常触发条件**：
  - `UserSegmentController.getSegmentById:76` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "分群不存在"));`
  - `UserSegmentController.getSegmentById:81` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取分群详情失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 76 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "分群不存在"));`
  - Controller 返回（第 79 行）：`return ResponseEntity.ok(ApiResponse.success(segment));`
  - Controller 返回（第 81 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取分群详情失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            UserSegment segment = userSegmentService.getSegmentById(segmentId);
            if (segment == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "分群不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success(segment));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取分群详情失败：" + e.getMessage()));
        }
```

`UserSegmentServiceImpl.getSegmentById`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:39`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：UserSegmentController.getSegmentById:74 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（UserSegmentServiceImpl.getSegmentById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 67. `GET /api/v1/segments/{segmentId}/users` — 获取分群用户列表：获取指定分群的用户列表

- **接口标识**：`GET /api/v1/segments/{segmentId}/users`（Controller：`UserSegmentController.getSegmentUsers`，`src/main/java/com/petshop/controller/api/UserSegmentController.java:87`；方法头行 `88`）
- **模块/用途**：`analytics`；获取分群用户列表：获取指定分群的用户列表
- **返回类型**：`ResponseEntity<ApiResponse<List<UserSegmentResult>>>`

**主要调用链**

- `UserSegmentController.getSegmentUsers`（`src/main/java/com/petshop/controller/api/UserSegmentController.java:88`）
  - `UserSegmentServiceImpl.getSegmentUsers`（`src/main/java/com/petshop/service/analytics/impl/UserSegmentServiceImpl.java:81`）
  - `UserSegmentServiceImpl.getSegmentUsers`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:59`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`UserSegmentController.getSegmentUsers` → `UserSegmentServiceImpl.getSegmentUsers` [遗留核心业务]（UserSegmentController:93）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UserSegmentServiceImpl.getSegmentUsers`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `UserSegmentController.getSegmentUsers:96` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取分群用户列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 94 行）：`return ResponseEntity.ok(ApiResponse.success(users));`
  - Controller 返回（第 96 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取分群用户列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<UserSegmentResult> users = userSegmentService.getSegmentUsers(segmentId, page, size);
            return ResponseEntity.ok(ApiResponse.success(users));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取分群用户列表失败：" + e.getMessage()));
        }
```

`UserSegmentServiceImpl.getSegmentUsers`（`src/main/java/com/petshop/service/analytics/impl/UserSegmentServiceImpl.java:81`；方法体共 1 行）：

```java
        return null;
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：UserSegmentController.getSegmentUsers:93 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentServiceImpl；已全部展开，运行时选择待确认；UserSegmentController.getSegmentUsers:93 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentServiceImpl；已全部展开…
  - 调用链服务方法为占位/桩实现（UserSegmentServiceImpl.getSegmentUsers），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 68. `POST /api/v1/segments/high-value` — 识别高价值用户：基于消费金额、消费频次、宠物数量、互动活跃度识别高价值用户

- **接口标识**：`POST /api/v1/segments/high-value`（Controller：`UserSegmentController.identifyHighValueUsers`，`src/main/java/com/petshop/controller/api/UserSegmentController.java:102`；方法头行 `103`）
- **模块/用途**：`analytics`；识别高价值用户：基于消费金额、消费频次、宠物数量、互动活跃度识别高价值用户
- **返回类型**：`ResponseEntity<ApiResponse<List<UserSegmentResult>>>`

**主要调用链**

- `UserSegmentController.identifyHighValueUsers`（`src/main/java/com/petshop/controller/api/UserSegmentController.java:103`）
  - `UserSegmentServiceImpl.identifyHighValueUsers`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:19`）
  - `UserSegmentServiceImpl.identifyHighValueUsers`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:14`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`UserSegmentController.identifyHighValueUsers` → `UserSegmentServiceImpl.identifyHighValueUsers` [遗留核心业务]（UserSegmentController:108）；`UserSegmentController.identifyHighValueUsers` → `UserSegmentServiceImpl.identifyHighValueUsers` [遗留核心业务]（UserSegmentController:110）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UserSegmentServiceImpl.identifyHighValueUsers`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `UserSegmentController.identifyHighValueUsers:107` `rule != null` → `highValueUsers = userSegmentService.identifyHighValueUsers(rule)`
  - [分支] `UserSegmentController.identifyHighValueUsers:109` `else（前面条件均不满足）` → `highValueUsers = userSegmentService.identifyHighValueUsers()`
- **异常触发条件**：
  - `UserSegmentController.identifyHighValueUsers:114` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "识别高价值用户失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 112 行）：`return ResponseEntity.ok(ApiResponse.success(highValueUsers));`
  - Controller 返回（第 114 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "识别高价值用户失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<UserSegmentResult> highValueUsers;
            if (rule != null) {
                highValueUsers = userSegmentService.identifyHighValueUsers(rule);
            } else {
                highValueUsers = userSegmentService.identifyHighValueUsers();
            }
            return ResponseEntity.ok(ApiResponse.success(highValueUsers));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "识别高价值用户失败：" + e.getMessage()));
        }
```

`UserSegmentServiceImpl.identifyHighValueUsers`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:19`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：UserSegmentController.identifyHighValueUsers:108 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentServiceImpl；已全部展开，运行时选择待确认；UserSegmentController.identifyHighValueUsers:110 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentS…
  - 调用链服务方法为占位/桩实现（UserSegmentServiceImpl.identifyHighValueUsers），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 69. `POST /api/v1/segments/churn-risk` — 识别流失风险用户：基于连续未登录天数、消费间隔增长识别流失风险用户

- **接口标识**：`POST /api/v1/segments/churn-risk`（Controller：`UserSegmentController.identifyChurnRiskUsers`，`src/main/java/com/petshop/controller/api/UserSegmentController.java:120`；方法头行 `121`）
- **模块/用途**：`analytics`；识别流失风险用户：基于连续未登录天数、消费间隔增长识别流失风险用户
- **返回类型**：`ResponseEntity<ApiResponse<List<UserSegmentResult>>>`

**主要调用链**

- `UserSegmentController.identifyChurnRiskUsers`（`src/main/java/com/petshop/controller/api/UserSegmentController.java:121`）
  - `UserSegmentServiceImpl.identifyChurnRiskUsers`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:29`）
  - `UserSegmentServiceImpl.identifyChurnRiskUsers`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`UserSegmentController.identifyChurnRiskUsers` → `UserSegmentServiceImpl.identifyChurnRiskUsers` [遗留核心业务]（UserSegmentController:126）；`UserSegmentController.identifyChurnRiskUsers` → `UserSegmentServiceImpl.identifyChurnRiskUsers` [遗留核心业务]（UserSegmentController:128）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UserSegmentServiceImpl.identifyChurnRiskUsers`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `UserSegmentController.identifyChurnRiskUsers:125` `rule != null` → `churnRiskUsers = userSegmentService.identifyChurnRiskUsers(rule)`
  - [分支] `UserSegmentController.identifyChurnRiskUsers:127` `else（前面条件均不满足）` → `churnRiskUsers = userSegmentService.identifyChurnRiskUsers()`
- **异常触发条件**：
  - `UserSegmentController.identifyChurnRiskUsers:132` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "识别流失风险用户失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 130 行）：`return ResponseEntity.ok(ApiResponse.success(churnRiskUsers));`
  - Controller 返回（第 132 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "识别流失风险用户失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<UserSegmentResult> churnRiskUsers;
            if (rule != null) {
                churnRiskUsers = userSegmentService.identifyChurnRiskUsers(rule);
            } else {
                churnRiskUsers = userSegmentService.identifyChurnRiskUsers();
            }
            return ResponseEntity.ok(ApiResponse.success(churnRiskUsers));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "识别流失风险用户失败：" + e.getMessage()));
        }
```

`UserSegmentServiceImpl.identifyChurnRiskUsers`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:29`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：UserSegmentController.identifyChurnRiskUsers:126 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentServiceImpl；已全部展开，运行时选择待确认；UserSegmentController.identifyChurnRiskUsers:128 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentS…
  - 调用链服务方法为占位/桩实现（UserSegmentServiceImpl.identifyChurnRiskUsers），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 70. `PUT /api/v1/segments/{segmentId}` — 更新分群：更新用户分群信息

- **接口标识**：`PUT /api/v1/segments/{segmentId}`（Controller：`UserSegmentController.updateSegment`，`src/main/java/com/petshop/controller/api/UserSegmentController.java:138`；方法头行 `139`）
- **模块/用途**：`analytics`；更新分群：更新用户分群信息
- **返回类型**：`ResponseEntity<ApiResponse<UserSegment>>`

**主要调用链**

- `UserSegmentController.updateSegment`（`src/main/java/com/petshop/controller/api/UserSegmentController.java:139`）
  - `UserSegmentServiceImpl.updateSegment`（`src/main/java/com/petshop/service/analytics/impl/UserSegmentServiceImpl.java:25`）
  - `UserSegmentServiceImpl.updateSegment`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:69`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`UserSegmentController.updateSegment` → `UserSegmentServiceImpl.updateSegment` [遗留核心业务]（UserSegmentController:144）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UserSegmentServiceImpl.updateSegment`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；segment: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `UserSegmentController.updateSegment:147` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "更新分群失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 145 行）：`return ResponseEntity.ok(ApiResponse.success("分群更新成功", updatedSegment));`
  - Controller 返回（第 147 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "更新分群失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            segment.setId(segmentId);
            UserSegment updatedSegment = userSegmentService.updateSegment(segment);
            return ResponseEntity.ok(ApiResponse.success("分群更新成功", updatedSegment));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新分群失败：" + e.getMessage()));
        }
```

`UserSegmentServiceImpl.updateSegment`（`src/main/java/com/petshop/service/analytics/impl/UserSegmentServiceImpl.java:25`；方法体共 1 行）：

```java
        return false;
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：UserSegmentController.updateSegment:144 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentServiceImpl；已全部展开，运行时选择待确认；UserSegmentController.updateSegment:144 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentServiceImpl；已全部展开，运…
  - 调用链服务方法为占位/桩实现（UserSegmentServiceImpl.updateSegment），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 71. `DELETE /api/v1/segments/{segmentId}` — 删除分群：删除指定的用户分群

- **接口标识**：`DELETE /api/v1/segments/{segmentId}`（Controller：`UserSegmentController.deleteSegment`，`src/main/java/com/petshop/controller/api/UserSegmentController.java:153`；方法头行 `154`）
- **模块/用途**：`analytics`；删除分群：删除指定的用户分群
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `UserSegmentController.deleteSegment`（`src/main/java/com/petshop/controller/api/UserSegmentController.java:154`）
  - `UserSegmentServiceImpl.deleteSegment`（`src/main/java/com/petshop/service/analytics/impl/UserSegmentServiceImpl.java:30`）
  - `UserSegmentServiceImpl.deleteSegment`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:74`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`UserSegmentController.deleteSegment` → `UserSegmentServiceImpl.deleteSegment` [遗留核心业务]（UserSegmentController:157）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UserSegmentServiceImpl.deleteSegment`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `!deleted` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "分群不存在"))`（UserSegmentController.deleteSegment:158）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `UserSegmentController.deleteSegment:158` `!deleted` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "分群不存在"))`
- **异常触发条件**：
  - `UserSegmentController.deleteSegment:159` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "分群不存在"));`
  - `UserSegmentController.deleteSegment:164` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "删除分群失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 159 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "分群不存在"));`
  - Controller 返回（第 162 行）：`return ResponseEntity.ok(ApiResponse.success("分群删除成功", null));`
  - Controller 返回（第 164 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "删除分群失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            boolean deleted = userSegmentService.deleteSegment(segmentId);
            if (!deleted) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "分群不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("分群删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除分群失败：" + e.getMessage()));
        }
```

`UserSegmentServiceImpl.deleteSegment`（`src/main/java/com/petshop/service/analytics/impl/UserSegmentServiceImpl.java:30`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：UserSegmentController.deleteSegment:157 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentServiceImpl；已全部展开，运行时选择待确认；UserSegmentController.deleteSegment:157 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentServiceImpl；已全部展开，运…
  - 调用链服务方法为占位/桩实现（UserSegmentServiceImpl.deleteSegment），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 72. `POST /api/v1/segments/{segmentId}/refresh` — 更新分群用户数量：重新计算并更新分群中的用户数量

- **接口标识**：`POST /api/v1/segments/{segmentId}/refresh`（Controller：`UserSegmentController.updateSegmentUserCount`，`src/main/java/com/petshop/controller/api/UserSegmentController.java:170`；方法头行 `171`）
- **模块/用途**：`analytics`；更新分群用户数量：重新计算并更新分群中的用户数量
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `UserSegmentController.updateSegmentUserCount`（`src/main/java/com/petshop/controller/api/UserSegmentController.java:171`）
  - `UserSegmentServiceImpl.updateSegmentUserCount`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:64`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`UserSegmentController.updateSegmentUserCount` → `UserSegmentServiceImpl.updateSegmentUserCount` [遗留核心业务]（UserSegmentController:174）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UserSegmentServiceImpl.updateSegmentUserCount`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `!updated` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "分群不存在"))`（UserSegmentController.updateSegmentUserCount:175）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `UserSegmentController.updateSegmentUserCount:175` `!updated` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "分群不存在"))`
- **异常触发条件**：
  - `UserSegmentController.updateSegmentUserCount:176` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "分群不存在"));`
  - `UserSegmentController.updateSegmentUserCount:181` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "更新分群用户数量失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 176 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "分群不存在"));`
  - Controller 返回（第 179 行）：`return ResponseEntity.ok(ApiResponse.success("分群用户数量已更新", null));`
  - Controller 返回（第 181 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "更新分群用户数量失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            boolean updated = userSegmentService.updateSegmentUserCount(segmentId);
            if (!updated) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "分群不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("分群用户数量已更新", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新分群用户数量失败：" + e.getMessage()));
        }
```

`UserSegmentServiceImpl.updateSegmentUserCount`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:64`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：UserSegmentController.updateSegmentUserCount:174 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（UserSegmentServiceImpl.updateSegmentUserCount），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 73. `POST /api/v1/segments/{segmentId}/users` — 添加用户到分群：将指定用户添加到分群中

- **接口标识**：`POST /api/v1/segments/{segmentId}/users`（Controller：`UserSegmentController.addUsersToSegment`，`src/main/java/com/petshop/controller/api/UserSegmentController.java:187`；方法头行 `188`）
- **模块/用途**：`analytics`；添加用户到分群：将指定用户添加到分群中
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `UserSegmentController.addUsersToSegment`（`src/main/java/com/petshop/controller/api/UserSegmentController.java:188`）
  - `UserSegmentServiceImpl.addUsersToSegment`（`src/main/java/com/petshop/service/analytics/impl/UserSegmentServiceImpl.java:86`）
  - `UserSegmentServiceImpl.addUsersToSegment`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:79`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`UserSegmentController.addUsersToSegment` → `UserSegmentServiceImpl.addUsersToSegment` [遗留核心业务]（UserSegmentController:192）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UserSegmentServiceImpl.addUsersToSegment`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `!added` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "分群不存在"))`（UserSegmentController.addUsersToSegment:193）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `UserSegmentController.addUsersToSegment:193` `!added` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "分群不存在"))`
- **异常触发条件**：
  - `UserSegmentController.addUsersToSegment:194` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "分群不存在"));`
  - `UserSegmentController.addUsersToSegment:199` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "添加用户到分群失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 194 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "分群不存在"));`
  - Controller 返回（第 197 行）：`return ResponseEntity.ok(ApiResponse.success("用户已添加到分群", null));`
  - Controller 返回（第 199 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "添加用户到分群失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            boolean added = userSegmentService.addUsersToSegment(segmentId, userIds);
            if (!added) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "分群不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("用户已添加到分群", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "添加用户到分群失败：" + e.getMessage()));
        }
```

`UserSegmentServiceImpl.addUsersToSegment`（`src/main/java/com/petshop/service/analytics/impl/UserSegmentServiceImpl.java:86`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：UserSegmentController.addUsersToSegment:192 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentServiceImpl；已全部展开，运行时选择待确认；UserSegmentController.addUsersToSegment:192 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentServiceImpl…
  - 调用链服务方法为占位/桩实现（UserSegmentServiceImpl.addUsersToSegment），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 74. `DELETE /api/v1/segments/{segmentId}/users` — 从分群移除用户：从分群中移除指定用户

- **接口标识**：`DELETE /api/v1/segments/{segmentId}/users`（Controller：`UserSegmentController.removeUsersFromSegment`，`src/main/java/com/petshop/controller/api/UserSegmentController.java:205`；方法头行 `206`）
- **模块/用途**：`analytics`；从分群移除用户：从分群中移除指定用户
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `UserSegmentController.removeUsersFromSegment`（`src/main/java/com/petshop/controller/api/UserSegmentController.java:206`）
  - `UserSegmentServiceImpl.removeUsersFromSegment`（`src/main/java/com/petshop/service/analytics/impl/UserSegmentServiceImpl.java:91`）
  - `UserSegmentServiceImpl.removeUsersFromSegment`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:84`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`UserSegmentController.removeUsersFromSegment` → `UserSegmentServiceImpl.removeUsersFromSegment` [遗留核心业务]（UserSegmentController:210）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UserSegmentServiceImpl.removeUsersFromSegment`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `!removed` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "分群不存在"))`（UserSegmentController.removeUsersFromSegment:211）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `UserSegmentController.removeUsersFromSegment:211` `!removed` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "分群不存在"))`
- **异常触发条件**：
  - `UserSegmentController.removeUsersFromSegment:212` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "分群不存在"));`
  - `UserSegmentController.removeUsersFromSegment:217` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "从分群移除用户失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 212 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "分群不存在"));`
  - Controller 返回（第 215 行）：`return ResponseEntity.ok(ApiResponse.success("用户已从分群移除", null));`
  - Controller 返回（第 217 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "从分群移除用户失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            boolean removed = userSegmentService.removeUsersFromSegment(segmentId, userIds);
            if (!removed) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "分群不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("用户已从分群移除", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "从分群移除用户失败：" + e.getMessage()));
        }
```

`UserSegmentServiceImpl.removeUsersFromSegment`（`src/main/java/com/petshop/service/analytics/impl/UserSegmentServiceImpl.java:91`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：UserSegmentController.removeUsersFromSegment:210 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentServiceImpl；已全部展开，运行时选择待确认；UserSegmentController.removeUsersFromSegment:210 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentS…
  - 调用链服务方法为占位/桩实现（UserSegmentServiceImpl.removeUsersFromSegment），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 75. `POST /api/v1/segments/identify` — 根据规则识别用户：根据自定义规则识别符合条件的用户

- **接口标识**：`POST /api/v1/segments/identify`（Controller：`UserSegmentController.identifyUsersByRule`，`src/main/java/com/petshop/controller/api/UserSegmentController.java:223`；方法头行 `224`）
- **模块/用途**：`analytics`；根据规则识别用户：根据自定义规则识别符合条件的用户
- **返回类型**：`ResponseEntity<ApiResponse<List<UserSegmentResult>>>`

**主要调用链**

- `UserSegmentController.identifyUsersByRule`（`src/main/java/com/petshop/controller/api/UserSegmentController.java:224`）
  - `UserSegmentServiceImpl.identifyUsersByRule`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:89`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`UserSegmentController.identifyUsersByRule` → `UserSegmentServiceImpl.identifyUsersByRule` [遗留核心业务]（UserSegmentController:227）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UserSegmentServiceImpl.identifyUsersByRule`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；rule: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `UserSegmentController.identifyUsersByRule:230` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "根据规则识别用户失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 228 行）：`return ResponseEntity.ok(ApiResponse.success(users));`
  - Controller 返回（第 230 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "根据规则识别用户失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<UserSegmentResult> users = userSegmentService.identifyUsersByRule(rule);
            return ResponseEntity.ok(ApiResponse.success(users));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "根据规则识别用户失败：" + e.getMessage()));
        }
```

`UserSegmentServiceImpl.identifyUsersByRule`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:89`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：UserSegmentController.identifyUsersByRule:227 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（UserSegmentServiceImpl.identifyUsersByRule），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 76. `GET /api/v1/segments/users/{userId}/value-score` — 计算用户价值评分：计算指定用户的价值评分（0-100分）

- **接口标识**：`GET /api/v1/segments/users/{userId}/value-score`（Controller：`UserSegmentController.calculateUserValueScore`，`src/main/java/com/petshop/controller/api/UserSegmentController.java:236`；方法头行 `237`）
- **模块/用途**：`analytics`；计算用户价值评分：计算指定用户的价值评分（0-100分）
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `UserSegmentController.calculateUserValueScore`（`src/main/java/com/petshop/controller/api/UserSegmentController.java:237`）
  - `UserSegmentServiceImpl.calculateUserValueScore`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:94`）
  - `UserSegmentController.getValueLevel`（`src/main/java/com/petshop/controller/api/UserSegmentController.java:281`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`UserSegmentController.calculateUserValueScore` → `UserSegmentServiceImpl.calculateUserValueScore` [遗留核心业务]（UserSegmentController:240）；`UserSegmentController.calculateUserValueScore` → `UserSegmentController.getValueLevel` [遗留核心业务]（UserSegmentController:244）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UserSegmentServiceImpl.calculateUserValueScore`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `UserSegmentController.getValueLevel:282` `score >= 80` → `return "极高价值"`
  - [分支] `UserSegmentController.getValueLevel:284` `score >= 60` → `return "高价值"`
  - [分支] `UserSegmentController.getValueLevel:286` `score >= 40` → `return "中等价值"`
  - [分支] `UserSegmentController.getValueLevel:288` `score >= 20` → `return "低价值"`
  - [分支] `UserSegmentController.getValueLevel:290` `else（前面条件均不满足）` → `return "潜在价值"`
- **异常触发条件**：
  - `UserSegmentController.calculateUserValueScore:247` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "计算用户价值评分失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 245 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - Controller 返回（第 247 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "计算用户价值评分失败：" + e.getMessage()));`
  - 组装/转换：`UserSegmentController.calculateUserValueScore` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            int score = userSegmentService.calculateUserValueScore(userId);
            Map<String, Object> result = new HashMap<>();
            result.put("userId", userId);
            result.put("valueScore", score);
            result.put("level", getValueLevel(score));
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "计算用户价值评分失败：" + e.getMessage()));
        }
```

`UserSegmentServiceImpl.calculateUserValueScore`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:94`；方法体共 1 行）：

```java
        return 0;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：UserSegmentController.calculateUserValueScore:240 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（UserSegmentServiceImpl.calculateUserValueScore），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 77. `GET /api/v1/segments/users/{userId}/churn-risk-score` — 计算用户流失风险评分：计算指定用户的流失风险评分（0-100分，分数越高风险越大）

- **接口标识**：`GET /api/v1/segments/users/{userId}/churn-risk-score`（Controller：`UserSegmentController.calculateChurnRiskScore`，`src/main/java/com/petshop/controller/api/UserSegmentController.java:253`；方法头行 `254`）
- **模块/用途**：`analytics`；计算用户流失风险评分：计算指定用户的流失风险评分（0-100分，分数越高风险越大）
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `UserSegmentController.calculateChurnRiskScore`（`src/main/java/com/petshop/controller/api/UserSegmentController.java:254`）
  - `UserSegmentServiceImpl.calculateChurnRiskScore`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:99`）
  - `UserSegmentController.getRiskLevel`（`src/main/java/com/petshop/controller/api/UserSegmentController.java:295`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`UserSegmentController.calculateChurnRiskScore` → `UserSegmentServiceImpl.calculateChurnRiskScore` [遗留核心业务]（UserSegmentController:257）；`UserSegmentController.calculateChurnRiskScore` → `UserSegmentController.getRiskLevel` [遗留核心业务]（UserSegmentController:261）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UserSegmentServiceImpl.calculateChurnRiskScore`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `UserSegmentController.getRiskLevel:296` `score >= 70` → `return "高风险"`
  - [分支] `UserSegmentController.getRiskLevel:298` `score >= 40` → `return "中风险"`
  - [分支] `UserSegmentController.getRiskLevel:300` `else（前面条件均不满足）` → `return "低风险"`
- **异常触发条件**：
  - `UserSegmentController.calculateChurnRiskScore:264` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "计算用户流失风险评分失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 262 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - Controller 返回（第 264 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "计算用户流失风险评分失败：" + e.getMessage()));`
  - 组装/转换：`UserSegmentController.calculateChurnRiskScore` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            int score = userSegmentService.calculateChurnRiskScore(userId);
            Map<String, Object> result = new HashMap<>();
            result.put("userId", userId);
            result.put("churnRiskScore", score);
            result.put("riskLevel", getRiskLevel(score));
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "计算用户流失风险评分失败：" + e.getMessage()));
        }
```

`UserSegmentServiceImpl.calculateChurnRiskScore`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:99`；方法体共 1 行）：

```java
        return 0;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：UserSegmentController.calculateChurnRiskScore:257 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（UserSegmentServiceImpl.calculateChurnRiskScore），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 78. `POST /api/v1/segments/refresh-all` — 刷新所有分群：重新计算所有活跃分群的用户数量

- **接口标识**：`POST /api/v1/segments/refresh-all`（Controller：`UserSegmentController.refreshAllSegments`，`src/main/java/com/petshop/controller/api/UserSegmentController.java:270`；方法头行 `271`）
- **模块/用途**：`analytics`；刷新所有分群：重新计算所有活跃分群的用户数量
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `UserSegmentController.refreshAllSegments`（`src/main/java/com/petshop/controller/api/UserSegmentController.java:271`）
  - `UserSegmentServiceImpl.refreshAllSegments`（`src/main/java/com/petshop/service/impl/UserSegmentServiceImpl.java:104`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`UserSegmentController.refreshAllSegments` → `UserSegmentServiceImpl.refreshAllSegments` [遗留核心业务]（UserSegmentController:273）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UserSegmentServiceImpl.refreshAllSegments`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `UserSegmentController.refreshAllSegments:276` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "刷新所有分群失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 274 行）：`return ResponseEntity.ok(ApiResponse.success("所有分群已刷新", null));`
  - Controller 返回（第 276 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "刷新所有分群失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            userSegmentService.refreshAllSegments();
            return ResponseEntity.ok(ApiResponse.success("所有分群已刷新", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "刷新所有分群失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：UserSegmentController.refreshAllSegments:273 接收者 userSegmentService 静态匹配到多个实现类：UserSegmentServiceImpl, UserSegmentServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（UserSegmentServiceImpl.refreshAllSegments），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。