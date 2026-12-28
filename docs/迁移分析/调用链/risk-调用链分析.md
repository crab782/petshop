# risk（风控）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/risk-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

## 1. 范围与口径

- 本模块接口数：**228**（来自接口清单；相同 URL 不同 Method 分行；多路径映射分行）。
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
| Controller 数 | 16 |
| 接口数 | 228 |
| 有数据库读取的接口 | 2 |
| 有数据库写入（INSERT/UPDATE/DELETE）的接口 | 0 |
| 调用链带 @Transactional 的接口 | 0 |
| 调用链带缓存注解/缓存访问的接口 | 0 |
| 有第三方 HTTP/SDK 调用的接口 | 0 |
| 有事件发布/消息/WebSocket 推送的接口 | 0 |
| 调用链分析失败的接口 | 0 |

## 3. 接口调用链索引

| # | 接口 | Controller.方法 | 调用链摘要 | 数据表 | 事务 | 副作用 | 待确认项数 |
|---:|---|---|---|---|---|---|---:|
| 1 | `POST /api/risk/brush-order` | `BrushOrderDetectionController.create` | BrushOrderDetectionController.create → BrushOrderDetectionServiceImpl.create → BrushOrderDetectionController.convertToDTO | — | — | — | 1 |
| 2 | `PUT /api/risk/brush-order/{id}` | `BrushOrderDetectionController.update` | BrushOrderDetectionController.update → BrushOrderDetectionServiceImpl.update → BrushOrderDetectionController.convertToDTO | — | — | — | 1 |
| 3 | `DELETE /api/risk/brush-order/{id}` | `BrushOrderDetectionController.delete` | BrushOrderDetectionController.delete → BrushOrderDetectionServiceImpl.delete | — | — | — | 1 |
| 4 | `POST /api/risk/brush-order/batch-audit` | `BrushOrderDetectionController.batchAudit` | BrushOrderDetectionController.batchAudit → BrushOrderDetectionServiceImpl.batchAudit | — | — | — | 1 |
| 5 | `GET /api/risk/brush-order/{id}` | `BrushOrderDetectionController.getById` | BrushOrderDetectionController.getById → BrushOrderDetectionServiceImpl.getById → BrushOrderDetectionController.convertToDTO | — | — | — | 1 |
| 6 | `GET /api/risk/brush-order/page` | `BrushOrderDetectionController.getPage` | BrushOrderDetectionController.getPage → BrushOrderDetectionServiceImpl.getPage → BrushOrderDetectionController.convertToDTO | — | — | — | 1 |
| 7 | `GET /api/risk/brush-order/pending` | `BrushOrderDetectionController.getPendingDetections` | BrushOrderDetectionController.getPendingDetections → BrushOrderDetectionServiceImpl.getPendingDetections → BrushOrderDetectionController.convertToDTO | — | — | — | 1 |
| 8 | `GET /api/risk/brush-order/high-risk` | `BrushOrderDetectionController.getHighRiskDetections` | BrushOrderDetectionController.getHighRiskDetections → BrushOrderDetectionServiceImpl.getHighRiskDetections → BrushOrderDetectionController.convertToDTO | — | — | — | 1 |
| 9 | `GET /api/risk/brush-order/ip/{ipAddress}` | `BrushOrderDetectionController.getByIpAddress` | BrushOrderDetectionController.getByIpAddress → BrushOrderDetectionServiceImpl.getByIpAddress → BrushOrderDetectionController.convertToDTO | — | — | — | 1 |
| 10 | `GET /api/risk/brush-order/device/{deviceId}` | `BrushOrderDetectionController.getByDeviceId` | BrushOrderDetectionController.getByDeviceId → BrushOrderDetectionServiceImpl.getByDeviceId → BrushOrderDetectionController.convertToDTO | — | — | — | 1 |
| 11 | `GET /api/risk/brush-order/user/{userId}` | `BrushOrderDetectionController.getByUserId` | BrushOrderDetectionController.getByUserId → BrushOrderDetectionServiceImpl.getByUserId → BrushOrderDetectionController.convertToDTO | — | — | — | 1 |
| 12 | `POST /api/risk/brush-order/{id}/confirm` | `BrushOrderDetectionController.confirmBrushOrder` | BrushOrderDetectionController.confirmBrushOrder → BrushOrderDetectionServiceImpl.confirmBrushOrder | — | — | — | 1 |
| 13 | `POST /api/risk/brush-order/{id}/false-positive` | `BrushOrderDetectionController.markAsFalsePositive` | BrushOrderDetectionController.markAsFalsePositive → BrushOrderDetectionServiceImpl.markAsFalsePositive | — | — | — | 1 |
| 14 | `POST /api/risk/brush-order/{id}/ignore` | `BrushOrderDetectionController.ignoreDetection` | BrushOrderDetectionController.ignoreDetection → BrushOrderDetectionServiceImpl.ignoreDetection | — | — | — | 1 |
| 15 | `GET /api/risk/brush-order/stats/type` | `BrushOrderDetectionController.countByDetectionType` | BrushOrderDetectionController.countByDetectionType → BrushOrderDetectionServiceImpl.countByDetectionType | — | — | — | 1 |
| 16 | `GET /api/risk/brush-order/stats/status` | `BrushOrderDetectionController.countByStatus` | BrushOrderDetectionController.countByStatus → BrushOrderDetectionServiceImpl.countByStatus | — | — | — | 1 |
| 17 | `POST /api/risk/brush-order/detect/ip` | `BrushOrderDetectionController.detectIpRisk` | BrushOrderDetectionController.detectIpRisk → BrushOrderDetectionServiceImpl.detectIpRisk | — | — | — | 1 |
| 18 | `POST /api/risk/brush-order/detect/device` | `BrushOrderDetectionController.detectDeviceRisk` | BrushOrderDetectionController.detectDeviceRisk → BrushOrderDetectionServiceImpl.detectDeviceRisk | — | — | — | 1 |
| 19 | `POST /api/risk/brush-order/detect/frequency` | `BrushOrderDetectionController.detectFrequencyRisk` | BrushOrderDetectionController.detectFrequencyRisk → BrushOrderDetectionServiceImpl.detectFrequencyRisk | — | — | — | 1 |
| 20 | `GET /api/risk/brush-order/user/{userId}/risk-score` | `BrushOrderDetectionController.calculateRiskScore` | BrushOrderDetectionController.calculateRiskScore → BrushOrderDetectionServiceImpl.calculateRiskScore → BrushOrderDetectionServiceImpl.assessRiskLevel | — | — | — | 1 |
| 21 | `POST /api/risk/brush-order/user/{userId}/blacklist` | `BrushOrderDetectionController.blacklistUser` | BrushOrderDetectionController.blacklistUser → BrushOrderDetectionServiceImpl.blacklistUser | — | — | — | 1 |
| 22 | `POST /api/risk/brush-order/user/{userId}/remove-blacklist` | `BrushOrderDetectionController.removeFromBlacklist` | BrushOrderDetectionController.removeFromBlacklist → BrushOrderDetectionServiceImpl.removeFromBlacklist | — | — | — | 1 |
| 23 | `POST /api/risk/image-audit` | `ImageAuditController.create` | ImageAuditController.create → ImageAuditServiceImpl.create → ImageAuditController.convertToDTO | — | — | — | 1 |
| 24 | `PUT /api/risk/image-audit/{id}` | `ImageAuditController.update` | ImageAuditController.update → ImageAuditServiceImpl.update → ImageAuditController.convertToDTO | — | — | — | 1 |
| 25 | `DELETE /api/risk/image-audit/{id}` | `ImageAuditController.delete` | ImageAuditController.delete → ImageAuditServiceImpl.delete | — | — | — | 1 |
| 26 | `POST /api/risk/image-audit/batch` | `ImageAuditController.batchOperation` | ImageAuditController.batchOperation → ImageAuditServiceImpl.batchOperation | — | — | — | 1 |
| 27 | `GET /api/risk/image-audit/{id}` | `ImageAuditController.getById` | ImageAuditController.getById → ImageAuditServiceImpl.getById → ImageAuditController.convertToDTO | — | — | — | 1 |
| 28 | `GET /api/risk/image-audit/page` | `ImageAuditController.getPage` | ImageAuditController.getPage → ImageAuditServiceImpl.getPage → ImageAuditController.convertToDTO | — | — | — | 1 |
| 29 | `GET /api/risk/image-audit/all` | `ImageAuditController.getAll` | ImageAuditController.getAll → ImageAuditServiceImpl.getAll → ImageAuditController.convertToDTO | — | — | — | 1 |
| 30 | `GET /api/risk/image-audit/result/{auditResult}` | `ImageAuditController.getByAuditResult` | ImageAuditController.getByAuditResult → ImageAuditServiceImpl.getByAuditResult → ImageAuditController.convertToDTO | — | — | — | 1 |
| 31 | `GET /api/risk/image-audit/status/{status}` | `ImageAuditController.getByStatus` | ImageAuditController.getByStatus → ImageAuditServiceImpl.getByStatus → ImageAuditController.convertToDTO | — | — | — | 1 |
| 32 | `GET /api/risk/image-audit/type/{imageType}` | `ImageAuditController.getByImageType` | ImageAuditController.getByImageType → ImageAuditServiceImpl.getByImageType → ImageAuditController.convertToDTO | — | — | — | 1 |
| 33 | `GET /api/risk/image-audit/pending` | `ImageAuditController.getPending` | ImageAuditController.getPending → ImageAuditServiceImpl.getPending → ImageAuditController.convertToDTO | — | — | — | 1 |
| 34 | `GET /api/risk/image-audit/manual-review` | `ImageAuditController.getNeedsManualReview` | ImageAuditController.getNeedsManualReview → ImageAuditServiceImpl.getNeedsManualReview → ImageAuditController.convertToDTO | — | — | — | 1 |
| 35 | `POST /api/risk/image-audit/manual-review` | `ImageAuditController.manualReview` | ImageAuditController.manualReview → ImageAuditServiceImpl.manualReview → ImageAuditController.convertToDTO | — | — | — | 1 |
| 36 | `POST /api/risk/image-audit/{id}/blacklist` | `ImageAuditController.addToBlacklist` | ImageAuditController.addToBlacklist → ImageAuditServiceImpl.addToBlacklist | — | — | — | 1 |
| 37 | `DELETE /api/risk/image-audit/{id}/blacklist` | `ImageAuditController.removeFromBlacklist` | ImageAuditController.removeFromBlacklist → ImageAuditServiceImpl.removeFromBlacklist | — | — | — | 1 |
| 38 | `GET /api/risk/image-audit/blacklist/check` | `ImageAuditController.isBlacklisted` | ImageAuditController.isBlacklisted → ImageAuditServiceImpl.isBlacklisted | — | — | — | 1 |
| 39 | `GET /api/risk/image-audit/stats/audit-result` | `ImageAuditController.countByAuditResult` | ImageAuditController.countByAuditResult → ImageAuditServiceImpl.countByAuditResult | — | — | — | 1 |
| 40 | `GET /api/risk/image-audit/stats/status` | `ImageAuditController.countByStatus` | ImageAuditController.countByStatus → ImageAuditServiceImpl.countByStatus | — | — | — | 1 |
| 41 | `GET /api/risk/image-audit/stats/image-type` | `ImageAuditController.countByImageType` | ImageAuditController.countByImageType → ImageAuditServiceImpl.countByImageType | — | — | — | 1 |
| 42 | `GET /api/risk/image-audit/stats/blacklisted` | `ImageAuditController.countBlacklisted` | ImageAuditController.countBlacklisted → ImageAuditServiceImpl.countBlacklisted | — | — | — | 1 |
| 43 | `GET /api/risk/image-audit/stats/total` | `ImageAuditController.countTotal` | ImageAuditController.countTotal → ImageAuditServiceImpl.countTotal | — | — | — | 1 |
| 44 | `GET /api/risk/image-audit/stats/overview` | `ImageAuditController.getOverview` | ImageAuditController.getOverview → ImageAuditServiceImpl.countTotal → ImageAuditServiceImpl.countBlacklisted → 等 6 个方法 | — | — | — | 1 |
| 45 | `POST /api/risk/image-audit/{id}/simulate-ai` | `ImageAuditController.simulateAiAudit` | ImageAuditController.simulateAiAudit → ImageAuditServiceImpl.simulateAiAudit → ImageAuditController.convertToDTO | — | — | — | 1 |
| 46 | `POST /api/risk/image-blacklist` | `ImageBlacklistController.create` | ImageBlacklistController.create → ImageBlacklistServiceImpl.create → ImageBlacklistController.convertToDTO | — | — | — | 1 |
| 47 | `PUT /api/risk/image-blacklist/{id}` | `ImageBlacklistController.update` | ImageBlacklistController.update → ImageBlacklistServiceImpl.update → ImageBlacklistController.convertToDTO | — | — | — | 1 |
| 48 | `DELETE /api/risk/image-blacklist/{id}` | `ImageBlacklistController.delete` | ImageBlacklistController.delete → ImageBlacklistServiceImpl.delete | — | — | — | 1 |
| 49 | `POST /api/risk/image-blacklist/batch` | `ImageBlacklistController.batchOperation` | ImageBlacklistController.batchOperation → ImageBlacklistServiceImpl.batchOperation | — | — | — | 1 |
| 50 | `GET /api/risk/image-blacklist/{id}` | `ImageBlacklistController.getById` | ImageBlacklistController.getById → ImageBlacklistServiceImpl.getById → ImageBlacklistController.convertToDTO | — | — | — | 1 |
| 51 | `GET /api/risk/image-blacklist/page` | `ImageBlacklistController.getPage` | ImageBlacklistController.getPage → ImageBlacklistServiceImpl.getPage → ImageBlacklistController.convertToDTO | — | — | — | 1 |
| 52 | `GET /api/risk/image-blacklist/all` | `ImageBlacklistController.getAll` | ImageBlacklistController.getAll → ImageBlacklistServiceImpl.getAll → ImageBlacklistController.convertToDTO | — | — | — | 1 |
| 53 | `GET /api/risk/image-blacklist/type/{blacklistType}` | `ImageBlacklistController.getByBlacklistType` | ImageBlacklistController.getByBlacklistType → ImageBlacklistServiceImpl.getByBlacklistType → ImageBlacklistController.convertToDTO | — | — | — | 1 |
| 54 | `GET /api/risk/image-blacklist/status/{status}` | `ImageBlacklistController.getByStatus` | ImageBlacklistController.getByStatus → ImageBlacklistServiceImpl.getByStatus → ImageBlacklistController.convertToDTO | — | — | — | 1 |
| 55 | `GET /api/risk/image-blacklist/active` | `ImageBlacklistController.getActive` | ImageBlacklistController.getActive → ImageBlacklistServiceImpl.getActive → ImageBlacklistController.convertToDTO | — | — | — | 1 |
| 56 | `GET /api/risk/image-blacklist/check` | `ImageBlacklistController.isInBlacklist` | ImageBlacklistController.isInBlacklist → ImageBlacklistServiceImpl.isInBlacklist | — | — | — | 1 |
| 57 | `GET /api/risk/image-blacklist/stats/blacklist-type` | `ImageBlacklistController.countByBlacklistType` | ImageBlacklistController.countByBlacklistType → ImageBlacklistServiceImpl.countByBlacklistType | — | — | — | 1 |
| 58 | `GET /api/risk/image-blacklist/stats/status` | `ImageBlacklistController.countByStatus` | ImageBlacklistController.countByStatus → ImageBlacklistServiceImpl.countByStatus | — | — | — | 1 |
| 59 | `GET /api/risk/image-blacklist/stats/entity-type` | `ImageBlacklistController.countByEntityType` | ImageBlacklistController.countByEntityType → ImageBlacklistServiceImpl.countByEntityType | — | — | — | 1 |
| 60 | `GET /api/risk/image-blacklist/stats/active` | `ImageBlacklistController.countActive` | ImageBlacklistController.countActive → ImageBlacklistServiceImpl.countActive | — | — | — | 1 |
| 61 | `GET /api/risk/image-blacklist/stats/total` | `ImageBlacklistController.countTotal` | ImageBlacklistController.countTotal → ImageBlacklistServiceImpl.countTotal | — | — | — | 1 |
| 62 | `GET /api/risk/image-blacklist/stats/overview` | `ImageBlacklistController.getOverview` | ImageBlacklistController.getOverview → ImageBlacklistServiceImpl.countTotal → ImageBlacklistServiceImpl.countActive → 等 6 个方法 | — | — | — | 1 |
| 63 | `POST /api/risk/price-baseline` | `PriceBaselineController.create` | PriceBaselineController.create → PriceBaselineServiceImpl.create → PriceBaselineController.convertToDTO | — | — | — | 1 |
| 64 | `PUT /api/risk/price-baseline/{id}` | `PriceBaselineController.update` | PriceBaselineController.update → PriceBaselineServiceImpl.update → PriceBaselineController.convertToDTO | — | — | — | 1 |
| 65 | `DELETE /api/risk/price-baseline/{id}` | `PriceBaselineController.delete` | PriceBaselineController.delete → PriceBaselineServiceImpl.delete | — | — | — | 1 |
| 66 | `POST /api/risk/price-baseline/batch` | `PriceBaselineController.batchImport` | PriceBaselineController.batchImport → PriceBaselineServiceImpl.batchImport | — | — | — | 1 |
| 67 | `POST /api/risk/price-baseline/batch-operation` | `PriceBaselineController.batchOperation` | PriceBaselineController.batchOperation → PriceBaselineServiceImpl.batchOperation | — | — | — | 1 |
| 68 | `GET /api/risk/price-baseline/{id}` | `PriceBaselineController.getById` | PriceBaselineController.getById → PriceBaselineServiceImpl.getById → PriceBaselineController.convertToDTO | — | — | — | 1 |
| 69 | `GET /api/risk/price-baseline/page` | `PriceBaselineController.getPage` | PriceBaselineController.getPage → PriceBaselineServiceImpl.getPage → PriceBaselineController.convertToDTO | — | — | — | 1 |
| 70 | `GET /api/risk/price-baseline/product-type` | `PriceBaselineController.getByProductType` | PriceBaselineController.getByProductType → PriceBaselineServiceImpl.getByProductType → PriceBaselineController.convertToDTO | — | — | — | 1 |
| 71 | `GET /api/risk/price-baseline/enabled` | `PriceBaselineController.getAllEnabled` | PriceBaselineController.getAllEnabled → PriceBaselineServiceImpl.getAllEnabled → PriceBaselineController.convertToDTO | — | — | — | 1 |
| 72 | `GET /api/risk/price-baseline/product-type/{productType}` | `PriceBaselineController.getByProductType` | PriceBaselineController.getByProductType → PriceBaselineServiceImpl.getByProductType → PriceBaselineController.convertToDTO | — | — | — | 1 |
| 73 | `GET /api/risk/price-baseline/search` | `PriceBaselineController.searchByKeyword` | PriceBaselineController.searchByKeyword → PriceBaselineServiceImpl.searchByKeyword → PriceBaselineController.convertToDTO | — | — | — | 1 |
| 74 | `GET /api/risk/price-baseline/stats/product-type` | `PriceBaselineController.countByProductType` | PriceBaselineController.countByProductType → PriceBaselineServiceImpl.countByProductType | — | — | — | 1 |
| 75 | `GET /api/risk/price-baseline/stats/status` | `PriceBaselineController.countByStatus` | PriceBaselineController.countByStatus → PriceBaselineServiceImpl.countByStatus | — | — | — | 1 |
| 76 | `GET /api/risk/price-baseline/stats/baseline-type` | `PriceBaselineController.countByBaselineType` | PriceBaselineController.countByBaselineType → PriceBaselineServiceImpl.countByBaselineType | — | — | — | 1 |
| 77 | `GET /api/risk/price-baseline/stats/data-source` | `PriceBaselineController.countByDataSource` | PriceBaselineController.countByDataSource → PriceBaselineServiceImpl.countByDataSource | — | — | — | 1 |
| 78 | `GET /api/risk/price-baseline/price-range` | `PriceBaselineController.getPriceRange` | PriceBaselineController.getPriceRange → PriceBaselineServiceImpl.getPriceRange | — | — | — | 1 |
| 79 | `POST /api/risk/price-baseline/check` | `PriceBaselineController.checkPriceAbnormal` | PriceBaselineController.checkPriceAbnormal → PriceBaselineServiceImpl.checkPriceAbnormal | — | — | — | 1 |
| 80 | `GET /api/risk/price-baseline/baseline-price` | `PriceBaselineController.getBaselinePrice` | PriceBaselineController.getBaselinePrice → PriceBaselineServiceImpl.getBaselinePrice | — | — | — | 1 |
| 81 | `PUT /api/risk/price-baseline/{id}/status` | `PriceBaselineController.toggleStatus` | PriceBaselineController.toggleStatus → PriceBaselineServiceImpl.toggleStatus | — | — | — | 1 |
| 82 | `GET /api/risk/price-monitor/{id}` | `PriceMonitorController.getById` | PriceMonitorController.getById → PriceMonitorServiceImpl.getById → PriceMonitorController.convertToDTO | — | — | — | 1 |
| 83 | `GET /api/risk/price-monitor/page` | `PriceMonitorController.getPage` | PriceMonitorController.getPage → PriceMonitorServiceImpl.getPage → PriceMonitorController.convertToDTO | — | — | — | 1 |
| 84 | `GET /api/risk/price-monitor/product/{productId}` | `PriceMonitorController.getByProductId` | PriceMonitorController.getByProductId → PriceMonitorServiceImpl.getByProductId → PriceMonitorController.convertToDTO | — | — | — | 1 |
| 85 | `GET /api/risk/price-monitor/merchant/{merchantId}` | `PriceMonitorController.getByMerchantId` | PriceMonitorController.getByMerchantId → PriceMonitorServiceImpl.getByMerchantId → PriceMonitorController.convertToDTO | — | — | — | 1 |
| 86 | `GET /api/risk/price-monitor/pending` | `PriceMonitorController.getPendingRecords` | PriceMonitorController.getPendingRecords → PriceMonitorServiceImpl.getPendingRecords → PriceMonitorController.convertToDTO | — | — | — | 1 |
| 87 | `GET /api/risk/price-monitor/auto-blocked` | `PriceMonitorController.getAutoBlockedRecords` | PriceMonitorController.getAutoBlockedRecords → PriceMonitorServiceImpl.getAutoBlockedRecords → PriceMonitorController.convertToDTO | — | — | — | 1 |
| 88 | `GET /api/risk/price-monitor/critical` | `PriceMonitorController.getCriticalRecords` | PriceMonitorController.getCriticalRecords → PriceMonitorServiceImpl.getCriticalRecords → PriceMonitorController.convertToDTO | — | — | — | 1 |
| 89 | `PUT /api/risk/price-monitor/{id}/handle` | `PriceMonitorController.handleRecord` | PriceMonitorController.handleRecord → PriceMonitorServiceImpl.handleRecord | — | — | — | 1 |
| 90 | `POST /api/risk/price-monitor/batch-operation` | `PriceMonitorController.batchOperation` | PriceMonitorController.batchOperation → PriceMonitorServiceImpl.batchOperation | — | — | — | 1 |
| 91 | `POST /api/risk/price-monitor/detect` | `PriceMonitorController.detectPrice` | PriceMonitorController.detectPrice → PriceMonitorServiceImpl.detectPrice | — | — | — | 1 |
| 92 | `POST /api/risk/price-monitor/check-too-low` | `PriceMonitorController.checkTooLowPrice` | PriceMonitorController.checkTooLowPrice → PriceMonitorServiceImpl.isTooLowPrice | — | — | — | 1 |
| 93 | `POST /api/risk/price-monitor/check-too-high` | `PriceMonitorController.checkTooHighPrice` | PriceMonitorController.checkTooHighPrice → PriceMonitorServiceImpl.isTooHighPrice | — | — | — | 1 |
| 94 | `POST /api/risk/price-monitor/check-flash-sale` | `PriceMonitorController.checkFlashSale` | PriceMonitorController.checkFlashSale → PriceMonitorServiceImpl.isFlashSale | — | — | — | 1 |
| 95 | `GET /api/risk/price-monitor/stats/abnormal-level` | `PriceMonitorController.countByAbnormalLevel` | PriceMonitorController.countByAbnormalLevel → PriceMonitorServiceImpl.countByAbnormalLevel | — | — | — | 1 |
| 96 | `GET /api/risk/price-monitor/stats/abnormal-type` | `PriceMonitorController.countByAbnormalType` | PriceMonitorController.countByAbnormalType → PriceMonitorServiceImpl.countByAbnormalType | — | — | — | 1 |
| 97 | `GET /api/risk/price-monitor/stats/status` | `PriceMonitorController.countByStatus` | PriceMonitorController.countByStatus → PriceMonitorServiceImpl.countByStatus | — | — | — | 1 |
| 98 | `GET /api/risk/price-monitor/stats/merchant` | `PriceMonitorController.countByMerchant` | PriceMonitorController.countByMerchant → PriceMonitorServiceImpl.countByMerchant | — | — | — | 1 |
| 99 | `GET /api/risk/price-monitor/top-deviation` | `PriceMonitorController.getTopDeviationRecords` | PriceMonitorController.getTopDeviationRecords → PriceMonitorServiceImpl.getTopDeviationRecords → PriceMonitorController.convertToDTO | — | — | — | 1 |
| 100 | `GET /api/risk/price-monitor/flash-sale` | `PriceMonitorController.getFlashSaleRecords` | PriceMonitorController.getFlashSaleRecords → PriceMonitorServiceImpl.getFlashSaleRecords → PriceMonitorController.convertToDTO | — | — | — | 1 |
| 101 | `GET /api/risk/price-monitor/price-fraud` | `PriceMonitorController.getPriceFraudRecords` | PriceMonitorController.getPriceFraudRecords → PriceMonitorServiceImpl.getPriceFraudRecords → PriceMonitorController.convertToDTO | — | — | — | 1 |
| 102 | `GET /api/risk/price-monitor/stats/today/records` | `PriceMonitorController.countTodayRecords` | PriceMonitorController.countTodayRecords → PriceMonitorServiceImpl.countTodayRecords | — | — | — | 1 |
| 103 | `GET /api/risk/price-monitor/stats/today/blocked` | `PriceMonitorController.countTodayBlocked` | PriceMonitorController.countTodayBlocked → PriceMonitorServiceImpl.countTodayBlocked | — | — | — | 1 |
| 104 | `GET /api/risk/price-monitor/calculate-deviation` | `PriceMonitorController.calculatePriceDeviation` | PriceMonitorController.calculatePriceDeviation → PriceMonitorServiceImpl.calculatePriceDeviation | — | — | — | 1 |
| 105 | `POST /api/risk/sensitive-word` | `SensitiveWordController.create` | SensitiveWordController.create → SensitiveWordServiceImpl.create → SensitiveWordController.convertToDTO | — | — | — | 1 |
| 106 | `PUT /api/risk/sensitive-word/{id}` | `SensitiveWordController.update` | SensitiveWordController.update → SensitiveWordServiceImpl.update → SensitiveWordController.convertToDTO | — | — | — | 1 |
| 107 | `DELETE /api/risk/sensitive-word/{id}` | `SensitiveWordController.delete` | SensitiveWordController.delete → SensitiveWordServiceImpl.delete | — | — | — | 1 |
| 108 | `POST /api/risk/sensitive-word/batch` | `SensitiveWordController.batchImport` | SensitiveWordController.batchImport → SensitiveWordServiceImpl.batchImport | — | — | — | 1 |
| 109 | `POST /api/risk/sensitive-word/batch-operation` | `SensitiveWordController.batchOperation` | SensitiveWordController.batchOperation → SensitiveWordServiceImpl.batchOperation | — | — | — | 1 |
| 110 | `GET /api/risk/sensitive-word/{id}` | `SensitiveWordController.getById` | SensitiveWordController.getById → SensitiveWordServiceImpl.getById → SensitiveWordController.convertToDTO | — | — | — | 1 |
| 111 | `GET /api/risk/sensitive-word/page` | `SensitiveWordController.getPage` | SensitiveWordController.getPage → SensitiveWordServiceImpl.getPage → SensitiveWordController.convertToDTO | — | — | — | 1 |
| 112 | `POST /api/risk/sensitive-word/detect` | `SensitiveWordController.detect` | SensitiveWordController.detect → SensitiveWordServiceImpl.containsSensitiveWord → SensitiveWordServiceImpl.detectSensitiveWords | — | — | — | 1 |
| 113 | `POST /api/risk/sensitive-word/filter` | `SensitiveWordController.filter` | SensitiveWordController.filter → SensitiveWordServiceImpl.filterSensitiveWord | — | — | — | 1 |
| 114 | `GET /api/risk/sensitive-word/enabled` | `SensitiveWordController.getAllEnabled` | SensitiveWordController.getAllEnabled → SensitiveWordServiceImpl.getAllEnabled → SensitiveWordController.convertToDTO | — | — | — | 1 |
| 115 | `GET /api/risk/sensitive-word/high-risk` | `SensitiveWordController.getHighRiskWords` | SensitiveWordController.getHighRiskWords → SensitiveWordServiceImpl.getHighRiskWords → SensitiveWordController.convertToDTO | — | — | — | 1 |
| 116 | `GET /api/risk/sensitive-word/category/{category}` | `SensitiveWordController.getByCategory` | SensitiveWordController.getByCategory → SensitiveWordServiceImpl.getByCategory → SensitiveWordController.convertToDTO | — | — | — | 1 |
| 117 | `GET /api/risk/sensitive-word/search` | `SensitiveWordController.searchByKeyword` | SensitiveWordController.searchByKeyword → SensitiveWordServiceImpl.searchByKeyword → SensitiveWordController.convertToDTO | — | — | — | 1 |
| 118 | `GET /api/risk/sensitive-word/stats/category` | `SensitiveWordController.countByCategory` | SensitiveWordController.countByCategory → SensitiveWordServiceImpl.countByCategory | — | — | — | 1 |
| 119 | `GET /api/risk/sensitive-word/stats/level` | `SensitiveWordController.countByLevel` | SensitiveWordController.countByLevel → SensitiveWordServiceImpl.countByLevel | — | — | — | 1 |
| 120 | `GET /api/risk/sensitive-word/stats/status` | `SensitiveWordController.countByStatus` | SensitiveWordController.countByStatus → SensitiveWordServiceImpl.countByStatus | — | — | — | 1 |
| 121 | `PUT /api/risk/sensitive-word/{id}/status` | `SensitiveWordController.toggleStatus` | SensitiveWordController.toggleStatus → SensitiveWordServiceImpl.toggleStatus | — | — | — | 1 |
| 122 | `GET /api/risk/audit-logs/{id}` | `RiskAuditLogController.getLogById` | RiskAuditLogController.getLogById → RiskAuditLogService.getLogById | — | — | — | 1 |
| 123 | `GET /api/risk/audit-logs` | `RiskAuditLogController.getLogs` | RiskAuditLogController.getLogs → RiskAuditLogService.getLogsByEntityTypeAndEntityId → RiskAuditLogService.getLogsByContentTypeAndTimeRange → 等 10 个方法 | — | — | — | 1 |
| 124 | `GET /api/risk/audit-logs/stats` | `RiskAuditLogController.getStats` | RiskAuditLogController.getStats → RiskAuditLogService.countByContentTypeAndTimeRange → RiskAuditLogService.countByTimeRange | — | — | — | 1 |
| 125 | `GET /api/risk/audit-logs/dashboard` | `RiskAuditLogController.getDashboard` | RiskAuditLogController.getDashboard → RiskAuditLogService.getDashboardStatistics | — | — | — | 1 |
| 126 | `GET /api/risk/audit-logs/stats/action` | `RiskAuditLogController.getActionStats` | RiskAuditLogController.getActionStats → RiskAuditLogService.getActionStatistics | — | — | — | 1 |
| 127 | `GET /api/risk/audit-logs/stats/content-type` | `RiskAuditLogController.getContentTypeStats` | RiskAuditLogController.getContentTypeStats → RiskAuditLogService.getContentTypeStatistics | — | — | — | 1 |
| 128 | `GET /api/risk/audit-logs/stats/operator-type` | `RiskAuditLogController.getOperatorTypeStats` | RiskAuditLogController.getOperatorTypeStats → RiskAuditLogService.getOperatorTypeStatistics | — | — | — | 1 |
| 129 | `GET /api/risk/audit-logs/export` | `RiskAuditLogController.exportToExcel` | RiskAuditLogController.exportToExcel → RiskAuditLogService.exportToExcel | — | — | — | 1 |
| 130 | `POST /api/risk/audit-logs` | `RiskAuditLogController.createLog` | RiskAuditLogController.createLog → RiskAuditLogService.createLog → RiskAuditLogController.convertToDTO | — | — | — | 1 |
| 131 | `DELETE /api/risk/audit-logs/expired` | `RiskAuditLogController.deleteExpiredLogs` | RiskAuditLogController.deleteExpiredLogs → RiskAuditLogService.deleteExpiredLogs | — | — | — | 1 |
| 132 | `GET /api/risk/rules/{id}` | `RiskRuleConfigController.getRuleById` | RiskRuleConfigController.getRuleById → RiskRuleConfigServiceImpl.getRuleById | — | — | — | 1 |
| 133 | `GET /api/risk/rules/code/{ruleCode}` | `RiskRuleConfigController.getRuleByCode` | RiskRuleConfigController.getRuleByCode → RiskRuleConfigServiceImpl.getRuleByCode | — | — | — | 1 |
| 134 | `GET /api/risk/rules` | `RiskRuleConfigController.getAllRules` | RiskRuleConfigController.getAllRules → RiskRuleConfigServiceImpl.getRulesByType → RiskRuleConfigServiceImpl.getRulesByPage | — | — | — | 1 |
| 135 | `GET /api/risk/rules/enabled` | `RiskRuleConfigController.getEnabledRules` | RiskRuleConfigController.getEnabledRules → RiskRuleConfigServiceImpl.getEnabledRules | — | — | — | 1 |
| 136 | `POST /api/risk/rules` | `RiskRuleConfigController.createRule` | RiskRuleConfigController.createRule → RiskRuleConfigServiceImpl.createRule | — | — | — | 1 |
| 137 | `PUT /api/risk/rules/{id}` | `RiskRuleConfigController.updateRule` | RiskRuleConfigController.updateRule → RiskRuleConfigServiceImpl.updateRule | — | — | — | 1 |
| 138 | `DELETE /api/risk/rules/{id}` | `RiskRuleConfigController.deleteRule` | RiskRuleConfigController.deleteRule → RiskRuleConfigServiceImpl.deleteRule | — | — | — | 1 |
| 139 | `PUT /api/risk/rules/{id}/enable` | `RiskRuleConfigController.enableRule` | RiskRuleConfigController.enableRule → RiskRuleConfigServiceImpl.enableRule | — | — | — | 1 |
| 140 | `PUT /api/risk/rules/{id}/disable` | `RiskRuleConfigController.disableRule` | RiskRuleConfigController.disableRule → RiskRuleConfigServiceImpl.disableRule | — | — | — | 1 |
| 141 | `PUT /api/risk/rules/{id}/version` | `RiskRuleConfigController.incrementVersion` | RiskRuleConfigController.incrementVersion → RiskRuleConfigServiceImpl.incrementRuleVersion | — | — | — | 1 |
| 142 | `GET /api/risk/logs/{id}` | `RiskRuleHitLogController.getLogById` | RiskRuleHitLogController.getLogById → RiskRuleHitLogServiceImpl.getLogById | — | — | — | 1 |
| 143 | `GET /api/risk/logs` | `RiskRuleHitLogController.getLogs` | RiskRuleHitLogController.getLogs → RiskRuleHitLogServiceImpl.getLogsByRuleId → RiskRuleHitLogServiceImpl.getLogsByEntityTypeAndEntityId → 等 7 个方法 | — | — | — | 1 |
| 144 | `GET /api/risk/logs/stats` | `RiskRuleHitLogController.getStats` | RiskRuleHitLogController.getStats → RiskRuleHitLogServiceImpl.countByRuleIdAndTimeRange → RiskRuleHitLogServiceImpl.countByRuleId → 等 4 个方法 | — | — | — | 1 |
| 145 | `POST /api/risk/logs` | `RiskRuleHitLogController.createLog` | RiskRuleHitLogController.createLog → RiskRuleHitLogServiceImpl.createLog → RiskRuleHitLogController.convertToDTO | — | — | — | 1 |
| 146 | `POST /api/risk/engine/execute` | `RuleEngineController.executeRule` | RuleEngineController.executeRule → RuleEngineServiceImpl.execute | — | — | — | 1 |
| 147 | `POST /api/risk/engine/execute-all` | `RuleEngineController.executeAllRules` | RuleEngineController.executeAllRules → RuleEngineServiceImpl.executeAll | — | — | — | 1 |
| 148 | `POST /api/risk/engine/evaluate` | `RuleEngineController.evaluateExpression` | RuleEngineController.evaluateExpression → RuleEngineServiceImpl.evaluateExpression | — | — | — | 1 |
| 149 | `GET /api/admin/risk/dashboard/overview` | `RiskDashboardController.getOverview` | RiskDashboardController.getOverview → RiskDashboardServiceImpl.getOverview | — | — | — | 1 |
| 150 | `GET /api/admin/risk/dashboard/trend` | `RiskDashboardController.getRiskTrend` | RiskDashboardController.getRiskTrend → RiskDashboardServiceImpl.getRiskTrend | — | — | — | 1 |
| 151 | `GET /api/admin/risk/dashboard/distribution` | `RiskDashboardController.getRiskDistribution` | RiskDashboardController.getRiskDistribution → RiskDashboardServiceImpl.getRiskDistribution | — | — | — | 1 |
| 152 | `GET /api/admin/risk/dashboard/pending-list` | `RiskDashboardController.getPendingRiskList` | RiskDashboardController.getPendingRiskList → RiskDashboardServiceImpl.getPendingRiskList | — | — | — | 1 |
| 153 | `GET /api/admin/risk/dashboard/transaction-stats` | `RiskDashboardController.getTransactionStats` | RiskDashboardController.getTransactionStats → RiskDashboardServiceImpl.getTransactionStats | — | — | — | 1 |
| 154 | `GET /api/admin/risk/dashboard/content-stats` | `RiskDashboardController.getContentStats` | RiskDashboardController.getContentStats → RiskDashboardServiceImpl.getContentStats | — | — | — | 1 |
| 155 | `GET /api/admin/risk/dashboard/qualification-stats` | `RiskDashboardController.getQualificationStats` | RiskDashboardController.getQualificationStats → RiskDashboardServiceImpl.getQualificationStats | — | — | — | 1 |
| 156 | `GET /api/admin/risk/dashboard/data-stats` | `RiskDashboardController.getDataStats` | RiskDashboardController.getDataStats → RiskDashboardServiceImpl.getDataStats | — | — | — | 1 |
| 157 | `GET /api/admin/risk/dashboard/security-stats` | `RiskDashboardController.getSecurityStats` | RiskDashboardController.getSecurityStats → RiskDashboardServiceImpl.getSecurityStats | — | — | — | 1 |
| 158 | `GET /api/admin/risk/dashboard/warning-stats` | `RiskDashboardController.getWarningStats` | RiskDashboardController.getWarningStats → RiskDashboardServiceImpl.getWarningStats | — | — | — | 1 |
| 159 | `GET /api/admin/risk/dashboard/level-distribution` | `RiskDashboardController.getLevelDistribution` | RiskDashboardController.getLevelDistribution → RiskDashboardServiceImpl.getLevelDistribution | — | — | — | 1 |
| 160 | `GET /api/admin/risk/dashboard/handle-efficiency` | `RiskDashboardController.getHandleEfficiency` | RiskDashboardController.getHandleEfficiency → RiskDashboardServiceImpl.getHandleEfficiency | — | — | — | 1 |
| 161 | `GET /api/admin/risk/dashboard/top-sources` | `RiskDashboardController.getTopSources` | RiskDashboardController.getTopSources → RiskDashboardServiceImpl.getTopSources | — | — | — | 1 |
| 162 | `GET /api/admin/risk/dashboard/realtime-activities` | `RiskDashboardController.getRealtimeActivities` | RiskDashboardController.getRealtimeActivities → RiskDashboardServiceImpl.getRealtimeActivities | — | — | — | 1 |
| 163 | `GET /api/admin/risk/qualification/audit-list` | `RiskQualificationController.getAuditList` | RiskQualificationController.getAuditList → MerchantQualificationServiceImpl.getAuditList | — | — | — | 2 |
| 164 | `GET /api/admin/risk/qualification/{id}` | `RiskQualificationController.getDetail` | RiskQualificationController.getDetail → MerchantQualificationServiceImpl.getDetail | — | — | — | 2 |
| 165 | `POST /api/admin/risk/qualification/audit` | `RiskQualificationController.auditQualification` | RiskQualificationController.auditQualification → MerchantQualificationServiceImpl.auditQualification | — | — | — | 2 |
| 166 | `GET /api/admin/risk/qualification/expiring-list` | `RiskQualificationController.getExpiringList` | RiskQualificationController.getExpiringList → MerchantQualificationServiceImpl.getExpiringList | — | — | — | 2 |
| 167 | `GET /api/admin/risk/qualification/expired-list` | `RiskQualificationController.getExpiredList` | RiskQualificationController.getExpiredList → MerchantQualificationServiceImpl.getExpiredList | — | — | — | 2 |
| 168 | `GET /api/admin/risk/qualification/fake-list` | `RiskQualificationController.getFakeList` | RiskQualificationController.getFakeList → MerchantQualificationServiceImpl.getFakeList | — | — | — | 2 |
| 169 | `POST /api/admin/risk/qualification/mark-fake` | `RiskQualificationController.markFakeQualification` | RiskQualificationController.markFakeQualification → MerchantQualificationServiceImpl.markFakeQualification | — | — | — | 2 |
| 170 | `POST /api/admin/risk/qualification/cancel-fake` | `RiskQualificationController.cancelFakeQualification` | RiskQualificationController.cancelFakeQualification → MerchantQualificationServiceImpl.cancelFakeQualification | — | — | — | 2 |
| 171 | `GET /api/admin/risk/qualification/statistics` | `RiskQualificationController.getStatistics` | RiskQualificationController.getStatistics → MerchantQualificationServiceImpl.getStatistics | — | — | — | 2 |
| 172 | `POST /api/admin/risk/qualification/batch-audit` | `RiskQualificationController.batchAuditQualification` | RiskQualificationController.batchAuditQualification → MerchantQualificationServiceImpl.batchAuditQualification | — | — | — | 2 |
| 173 | `POST /api/admin/risk/qualification/send-expire-notice` | `RiskQualificationController.sendExpireNotice` | RiskQualificationController.sendExpireNotice → MerchantQualificationServiceImpl.sendExpireNotice | — | — | — | 2 |
| 174 | `GET /api/admin/risk/rules/list` | `RiskRuleController.getRiskRuleList` | RiskRuleController.getRiskRuleList → RiskRuleServiceImpl.getRules | — | — | — | 1 |
| 175 | `GET /api/admin/risk/rules/{id}` | `RiskRuleController.getRiskRuleDetail` | RiskRuleController.getRiskRuleDetail → BaseMapper.selectById[READ] | risk_rule | — | DB读 | 1 |
| 176 | `POST /api/admin/risk/rules` | `RiskRuleController.createRiskRule` | RiskRuleController.createRiskRule → RiskRuleServiceImpl.createRule | — | — | — | 1 |
| 177 | `PUT /api/admin/risk/rules/{id}` | `RiskRuleController.updateRiskRule` | RiskRuleController.updateRiskRule → RiskRuleServiceImpl.updateRule | — | — | — | 1 |
| 178 | `DELETE /api/admin/risk/rules/{id}` | `RiskRuleController.deleteRiskRule` | RiskRuleController.deleteRiskRule → RiskRuleServiceImpl.deleteRule | — | — | — | 1 |
| 179 | `DELETE /api/admin/risk/rules/batch` | `RiskRuleController.batchDeleteRiskRule` | RiskRuleController.batchDeleteRiskRule → RiskRuleServiceImpl.deleteRule | — | — | — | 1 |
| 180 | `POST /api/admin/risk/rules/{id}/enable` | `RiskRuleController.enableRiskRule` | RiskRuleController.enableRiskRule → RiskRuleServiceImpl.toggleRule | — | — | — | 1 |
| 181 | `POST /api/admin/risk/rules/{id}/disable` | `RiskRuleController.disableRiskRule` | RiskRuleController.disableRiskRule → RiskRuleServiceImpl.toggleRule | — | — | — | 1 |
| 182 | `GET /api/admin/risk/rules/model/list` | `RiskRuleController.getRiskModelList` | RiskRuleController.getRiskModelList → RiskModelServiceImpl.getPage | — | — | — | 1 |
| 183 | `GET /api/admin/risk/rules/model/{id}` | `RiskRuleController.getRiskModelDetail` | RiskRuleController.getRiskModelDetail → RiskModelServiceImpl.getById | — | — | — | 1 |
| 184 | `POST /api/admin/risk/rules/model` | `RiskRuleController.createRiskModel` | RiskRuleController.createRiskModel → RiskModelServiceImpl.create | — | — | — | 1 |
| 185 | `PUT /api/admin/risk/rules/model/{id}` | `RiskRuleController.updateRiskModel` | RiskRuleController.updateRiskModel → RiskModelServiceImpl.update | — | — | — | 1 |
| 186 | `DELETE /api/admin/risk/rules/model/{id}` | `RiskRuleController.deleteRiskModel` | RiskRuleController.deleteRiskModel → RiskModelServiceImpl.delete | — | — | — | 1 |
| 187 | `POST /api/admin/risk/rules/model/{id}/train` | `RiskRuleController.trainRiskModel` | RiskRuleController.trainRiskModel → RiskModelServiceImpl.trainModel | — | — | — | 1 |
| 188 | `POST /api/admin/risk/rules/model/{id}/deploy` | `RiskRuleController.deployRiskModel` | RiskRuleController.deployRiskModel → RiskModelServiceImpl.deployModel | — | — | — | 1 |
| 189 | `GET /api/admin/risk/rules/statistics` | `RiskRuleController.getStatistics` | RiskRuleController.getStatistics → RiskModelServiceImpl.getAll → BaseMapper.selectList[READ] | risk_rule | — | DB读 | 1 |
| 190 | `POST /api/admin/risk/rules/{id}/test` | `RiskRuleController.testRiskRule` | RiskRuleController.testRiskRule | — | — | — | 1 |
| 191 | `GET /api/admin/risk/security/event/list` | `RiskSecurityController.getSecurityEventList` | RiskSecurityController.getSecurityEventList → SecurityEventServiceImpl.getList | — | — | — | 1 |
| 192 | `GET /api/admin/risk/security/event/{id}` | `RiskSecurityController.getSecurityEventDetail` | RiskSecurityController.getSecurityEventDetail → SecurityEventServiceImpl.getDetail | — | — | — | 1 |
| 193 | `POST /api/admin/risk/security/event/handle` | `RiskSecurityController.handleSecurityEvent` | RiskSecurityController.handleSecurityEvent → SecurityEventServiceImpl.handleSecurityEvent | — | — | — | 1 |
| 194 | `GET /api/admin/risk/security/login-log/list` | `RiskSecurityController.getLoginLogList` | RiskSecurityController.getLoginLogList → LoginLogServiceImpl.getList | — | — | — | 1 |
| 195 | `GET /api/admin/risk/security/login-log/abnormal-list` | `RiskSecurityController.getAbnormalLoginLogList` | RiskSecurityController.getAbnormalLoginLogList → LoginLogServiceImpl.getAbnormalList | — | — | — | 1 |
| 196 | `GET /api/admin/risk/security/attack/list` | `RiskSecurityController.getAttackRecordList` | RiskSecurityController.getAttackRecordList → AttackRecordServiceImpl.getList | — | — | — | 1 |
| 197 | `GET /api/admin/risk/security/attack/{id}` | `RiskSecurityController.getAttackRecordDetail` | RiskSecurityController.getAttackRecordDetail → AttackRecordServiceImpl.getDetail | — | — | — | 1 |
| 198 | `POST /api/admin/risk/security/attack/block-ip` | `RiskSecurityController.blockIp` | RiskSecurityController.blockIp → AttackRecordServiceImpl.blockIp | — | — | — | 1 |
| 199 | `GET /api/admin/risk/security/vulnerability/list` | `RiskSecurityController.getVulnerabilityRecordList` | RiskSecurityController.getVulnerabilityRecordList → VulnerabilityRecordServiceImpl.getList | — | — | — | 1 |
| 200 | `GET /api/admin/risk/security/vulnerability/{id}` | `RiskSecurityController.getVulnerabilityRecordDetail` | RiskSecurityController.getVulnerabilityRecordDetail → VulnerabilityRecordServiceImpl.getDetail | — | — | — | 1 |
| 201 | `POST /api/admin/risk/security/vulnerability/fix` | `RiskSecurityController.fixVulnerability` | RiskSecurityController.fixVulnerability → VulnerabilityRecordServiceImpl.fixVulnerability | — | — | — | 1 |
| 202 | `POST /api/admin/risk/security/vulnerability/scan` | `RiskSecurityController.executeVulnerabilityScan` | RiskSecurityController.executeVulnerabilityScan → VulnerabilityRecordServiceImpl.executeVulnerabilityScan | — | — | — | 1 |
| 203 | `GET /api/admin/risk/security/statistics` | `RiskSecurityController.getStatistics` | RiskSecurityController.getStatistics → SecurityEventServiceImpl.getStatistics | — | — | — | 1 |
| 204 | `POST /api/admin/risk/security/event/batch-handle` | `RiskSecurityController.batchHandleSecurityEvent` | RiskSecurityController.batchHandleSecurityEvent → SecurityEventServiceImpl.batchHandleSecurityEvent | — | — | — | 1 |
| 205 | `GET /api/admin/risk/transactions/list` | `RiskTransactionController.getList` | RiskTransactionController.getList → RiskTransactionServiceImpl.getList | — | — | — | 1 |
| 206 | `GET /api/admin/risk/transactions/{id}` | `RiskTransactionController.getDetail` | RiskTransactionController.getDetail → RiskTransactionServiceImpl.getDetail | — | — | — | 1 |
| 207 | `POST /api/admin/risk/transactions/handle` | `RiskTransactionController.handleRisk` | RiskTransactionController.handleRisk → RiskTransactionServiceImpl.handleRisk | — | — | — | 1 |
| 208 | `GET /api/admin/risk/transactions/brush-list` | `RiskTransactionController.getBrushList` | RiskTransactionController.getBrushList → RiskTransactionServiceImpl.getBrushList | — | — | — | 1 |
| 209 | `GET /api/admin/risk/transactions/malicious-list` | `RiskTransactionController.getMaliciousList` | RiskTransactionController.getMaliciousList → RiskTransactionServiceImpl.getMaliciousList | — | — | — | 1 |
| 210 | `GET /api/admin/risk/transactions/warning-list` | `RiskTransactionController.getWarningList` | RiskTransactionController.getWarningList → RiskTransactionServiceImpl.getWarningList | — | — | — | 1 |
| 211 | `GET /api/admin/risk/transactions/statistics` | `RiskTransactionController.getStatistics` | RiskTransactionController.getStatistics → RiskTransactionServiceImpl.getStatistics | — | — | — | 1 |
| 212 | `POST /api/admin/risk/transactions/batch-handle` | `RiskTransactionController.batchHandleRisk` | RiskTransactionController.batchHandleRisk → RiskTransactionServiceImpl.batchHandleRisk | — | — | — | 1 |
| 213 | `GET /api/admin/risk/warnings/config/list` | `RiskWarningController.getWarningConfigList` | RiskWarningController.getWarningConfigList → WarningConfigServiceImpl.getPage | — | — | — | 1 |
| 214 | `GET /api/admin/risk/warnings/config/{id}` | `RiskWarningController.getWarningConfigDetail` | RiskWarningController.getWarningConfigDetail → WarningConfigServiceImpl.getById | — | — | — | 1 |
| 215 | `POST /api/admin/risk/warnings/config` | `RiskWarningController.createWarningConfig` | RiskWarningController.createWarningConfig → WarningConfigServiceImpl.create | — | — | — | 1 |
| 216 | `PUT /api/admin/risk/warnings/config/{id}` | `RiskWarningController.updateWarningConfig` | RiskWarningController.updateWarningConfig → WarningConfigServiceImpl.update | — | — | — | 1 |
| 217 | `DELETE /api/admin/risk/warnings/config/{id}` | `RiskWarningController.deleteWarningConfig` | RiskWarningController.deleteWarningConfig → WarningConfigServiceImpl.delete | — | — | — | 1 |
| 218 | `DELETE /api/admin/risk/warnings/config/batch` | `RiskWarningController.batchDeleteWarningConfig` | RiskWarningController.batchDeleteWarningConfig → WarningConfigServiceImpl.delete | — | — | — | 1 |
| 219 | `POST /api/admin/risk/warnings/config/{id}/enable` | `RiskWarningController.enableWarningConfig` | RiskWarningController.enableWarningConfig → WarningConfigServiceImpl.toggleStatus | — | — | — | 1 |
| 220 | `POST /api/admin/risk/warnings/config/{id}/disable` | `RiskWarningController.disableWarningConfig` | RiskWarningController.disableWarningConfig → WarningConfigServiceImpl.toggleStatus | — | — | — | 1 |
| 221 | `GET /api/admin/risk/warnings/record/list` | `RiskWarningController.getWarningRecordList` | RiskWarningController.getWarningRecordList → WarningRecordServiceImpl.getPage | — | — | — | 1 |
| 222 | `GET /api/admin/risk/warnings/record/{id}` | `RiskWarningController.getWarningRecordDetail` | RiskWarningController.getWarningRecordDetail → WarningRecordServiceImpl.getById | — | — | — | 1 |
| 223 | `POST /api/admin/risk/warnings/record/handle` | `RiskWarningController.handleWarningRecord` | RiskWarningController.handleWarningRecord → WarningRecordServiceImpl.handleWarning | — | — | — | 1 |
| 224 | `POST /api/admin/risk/warnings/record/batch-handle` | `RiskWarningController.batchHandleWarningRecord` | RiskWarningController.batchHandleWarningRecord → WarningRecordServiceImpl.handleWarning | — | — | — | 1 |
| 225 | `GET /api/admin/risk/warnings/notification/list` | `RiskWarningController.getWarningNotificationList` | RiskWarningController.getWarningNotificationList → WarningRecordServiceImpl.getNotificationList | — | — | — | 1 |
| 226 | `POST /api/admin/risk/warnings/notification/resend/{id}` | `RiskWarningController.resendWarningNotification` | RiskWarningController.resendWarningNotification → WarningRecordServiceImpl.resendNotification | — | — | — | 1 |
| 227 | `GET /api/admin/risk/warnings/statistics` | `RiskWarningController.getStatistics` | RiskWarningController.getStatistics → WarningRecordServiceImpl.getStatistics | — | — | — | 1 |
| 228 | `POST /api/admin/risk/warnings/config/{id}/test` | `RiskWarningController.testWarningConfig` | RiskWarningController.testWarningConfig → WarningConfigServiceImpl.testConfig | — | — | — | 1 |

## 4. 逐接口调用链明细

### 1. `POST /api/risk/brush-order` — 创建刷单检测记录：添加新的刷单检测记录

- **接口标识**：`POST /api/risk/brush-order`（Controller：`BrushOrderDetectionController.create`，`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:43`；方法头行 `45`）
- **模块/用途**：`risk`；创建刷单检测记录：添加新的刷单检测记录
- **返回类型**：`ApiResponse<BrushOrderDetectionDTO>`

**主要调用链**

- `BrushOrderDetectionController.create`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:45`）
  - `BrushOrderDetectionServiceImpl.create`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:18`）
  - `BrushOrderDetectionController.convertToDTO`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:387`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BrushOrderDetectionServiceImpl.create`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
- **关键分支条件**：
  - [分支] `BrushOrderDetectionController.convertToDTO:388` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 48 行）：`return ApiResponse.success(convertToDTO(detection));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        RiskBrushOrderDetection detection = brushOrderDetectionService.create(request);
        return ApiResponse.success(convertToDTO(detection));
```

`BrushOrderDetectionServiceImpl.create`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:18`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BrushOrderDetectionServiceImpl.create），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 2. `PUT /api/risk/brush-order/{id}` — 更新刷单检测记录：修改现有刷单检测记录信息

- **接口标识**：`PUT /api/risk/brush-order/{id}`（Controller：`BrushOrderDetectionController.update`，`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:55`；方法头行 `57`）
- **模块/用途**：`risk`；更新刷单检测记录：修改现有刷单检测记录信息
- **返回类型**：`ApiResponse<BrushOrderDetectionDTO>`

**主要调用链**

- `BrushOrderDetectionController.update`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:57`）
  - `BrushOrderDetectionServiceImpl.update`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:23`）
  - `BrushOrderDetectionController.convertToDTO`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:387`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BrushOrderDetectionServiceImpl.update`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
- **关键分支条件**：
  - [分支] `BrushOrderDetectionController.convertToDTO:388` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 62 行）：`return ApiResponse.success(convertToDTO(detection));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        request.setId(id);
        RiskBrushOrderDetection detection = brushOrderDetectionService.update(request);
        return ApiResponse.success(convertToDTO(detection));
```

`BrushOrderDetectionServiceImpl.update`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:23`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BrushOrderDetectionServiceImpl.update），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 3. `DELETE /api/risk/brush-order/{id}` — 删除刷单检测记录：从系统中删除刷单检测记录

- **接口标识**：`DELETE /api/risk/brush-order/{id}`（Controller：`BrushOrderDetectionController.delete`，`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:69`；方法头行 `71`）
- **模块/用途**：`risk`；删除刷单检测记录：从系统中删除刷单检测记录
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BrushOrderDetectionController.delete`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:71`）
  - `BrushOrderDetectionServiceImpl.delete`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BrushOrderDetectionServiceImpl.delete`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 74 行）：`return ApiResponse.success();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        brushOrderDetectionService.delete(id);
        return ApiResponse.success();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BrushOrderDetectionServiceImpl.delete），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 4. `POST /api/risk/brush-order/batch-audit` — 批量审核：批量审核刷单检测记录

- **接口标识**：`POST /api/risk/brush-order/batch-audit`（Controller：`BrushOrderDetectionController.batchAudit`，`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:81`；方法头行 `83`）
- **模块/用途**：`risk`；批量审核：批量审核刷单检测记录
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BrushOrderDetectionController.batchAudit`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:83`）
  - `BrushOrderDetectionServiceImpl.batchAudit`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BrushOrderDetectionServiceImpl.batchAudit`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Validated。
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
  - Controller 返回（第 86 行）：`return ApiResponse.success();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        brushOrderDetectionService.batchAudit(request);
        return ApiResponse.success();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BrushOrderDetectionServiceImpl.batchAudit），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 5. `GET /api/risk/brush-order/{id}` — 查询刷单检测记录详情：根据 ID 获取刷单检测记录详细信息

- **接口标识**：`GET /api/risk/brush-order/{id}`（Controller：`BrushOrderDetectionController.getById`，`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:93`；方法头行 `95`）
- **模块/用途**：`risk`；查询刷单检测记录详情：根据 ID 获取刷单检测记录详细信息
- **返回类型**：`ApiResponse<BrushOrderDetectionDTO>`

**主要调用链**

- `BrushOrderDetectionController.getById`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:95`）
  - `BrushOrderDetectionServiceImpl.getById`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:38`）
  - `BrushOrderDetectionController.convertToDTO`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:387`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BrushOrderDetectionServiceImpl.getById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `detection == null` 时 → `return ApiResponse.error("刷单检测记录不存在")`（BrushOrderDetectionController.getById:98）。
- **关键分支条件**：
  - [拒绝/异常] `BrushOrderDetectionController.getById:98` `detection == null` → `return ApiResponse.error("刷单检测记录不存在")`
  - [分支] `BrushOrderDetectionController.convertToDTO:388` `entity == null` → `return null`
- **异常触发条件**：
  - `BrushOrderDetectionController.getById:99` 错误返回：`return ApiResponse.error("刷单检测记录不存在");`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 99 行）：`return ApiResponse.error("刷单检测记录不存在");`
  - Controller 返回（第 101 行）：`return ApiResponse.success(convertToDTO(detection));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        RiskBrushOrderDetection detection = brushOrderDetectionService.getById(id);
        if (detection == null) {
            return ApiResponse.error("刷单检测记录不存在");
        }
        return ApiResponse.success(convertToDTO(detection));
```

`BrushOrderDetectionServiceImpl.getById`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:38`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BrushOrderDetectionServiceImpl.getById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 6. `GET /api/risk/brush-order/page` — 分页查询刷单检测记录：分页获取刷单检测记录列表，支持多种筛选条件

- **接口标识**：`GET /api/risk/brush-order/page`（Controller：`BrushOrderDetectionController.getPage`，`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:108`；方法头行 `110`）
- **模块/用途**：`risk`；分页查询刷单检测记录：分页获取刷单检测记录列表，支持多种筛选条件
- **返回类型**：`ApiResponse<IPage<BrushOrderDetectionDTO>>`

**主要调用链**

- `BrushOrderDetectionController.getPage`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:110`）
  - `BrushOrderDetectionServiceImpl.getPage`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:43`）
  - `BrushOrderDetectionController.convertToDTO`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:387`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BrushOrderDetectionServiceImpl.getPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `BrushOrderDetectionController.convertToDTO:388` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 138 行）：`return ApiResponse.success(dtoPage);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        BrushOrderDetectionRequest request = BrushOrderDetectionRequest.builder()
                .pageNum(pageNum)
                .pageSize(pageSize)
                .orderId(orderId)
                .userId(userId)
                .deviceId(deviceId)
                .ipAddress(ipAddress)
                .detectionType(detectionType)
                .minConfidenceScore(minConfidenceScore)
                .maxConfidenceScore(maxConfidenceScore)
                .status(status)
                .build();

        Page<RiskBrushOrderDetection> page = brushOrderDetectionService.getPage(request);
        IPage<BrushOrderDetectionDTO> dtoPage = page.convert(this::convertToDTO);

        return ApiResponse.success(dtoPage);
```

`BrushOrderDetectionServiceImpl.getPage`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:43`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BrushOrderDetectionServiceImpl.getPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 7. `GET /api/risk/brush-order/pending` — 获取待处理记录：获取所有待审核的刷单检测记录

- **接口标识**：`GET /api/risk/brush-order/pending`（Controller：`BrushOrderDetectionController.getPendingDetections`，`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:145`；方法头行 `147`）
- **模块/用途**：`risk`；获取待处理记录：获取所有待审核的刷单检测记录
- **返回类型**：`ApiResponse<List<BrushOrderDetectionDTO>>`

**主要调用链**

- `BrushOrderDetectionController.getPendingDetections`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:147`）
  - `BrushOrderDetectionServiceImpl.getPendingDetections`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:48`）
  - `BrushOrderDetectionController.convertToDTO`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:387`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BrushOrderDetectionServiceImpl.getPendingDetections`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `BrushOrderDetectionController.convertToDTO:388` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 152 行）：`return ApiResponse.success(dtos);`
  - 组装/转换：`BrushOrderDetectionController.getPendingDetections` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskBrushOrderDetection> detections = brushOrderDetectionService.getPendingDetections();
        List<BrushOrderDetectionDTO> dtos = detections.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
```

`BrushOrderDetectionServiceImpl.getPendingDetections`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:48`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BrushOrderDetectionServiceImpl.getPendingDetections），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 8. `GET /api/risk/brush-order/high-risk` — 获取高风险记录：获取置信度>=80 的高风险刷单检测记录

- **接口标识**：`GET /api/risk/brush-order/high-risk`（Controller：`BrushOrderDetectionController.getHighRiskDetections`，`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:159`；方法头行 `161`）
- **模块/用途**：`risk`；获取高风险记录：获取置信度>=80 的高风险刷单检测记录
- **返回类型**：`ApiResponse<List<BrushOrderDetectionDTO>>`

**主要调用链**

- `BrushOrderDetectionController.getHighRiskDetections`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:161`）
  - `BrushOrderDetectionServiceImpl.getHighRiskDetections`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:53`）
  - `BrushOrderDetectionController.convertToDTO`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:387`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BrushOrderDetectionServiceImpl.getHighRiskDetections`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `BrushOrderDetectionController.convertToDTO:388` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 166 行）：`return ApiResponse.success(dtos);`
  - 组装/转换：`BrushOrderDetectionController.getHighRiskDetections` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskBrushOrderDetection> detections = brushOrderDetectionService.getHighRiskDetections();
        List<BrushOrderDetectionDTO> dtos = detections.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
```

`BrushOrderDetectionServiceImpl.getHighRiskDetections`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:53`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BrushOrderDetectionServiceImpl.getHighRiskDetections），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 9. `GET /api/risk/brush-order/ip/{ipAddress}` — 按 IP 查询：根据 IP 地址查询刷单检测记录

- **接口标识**：`GET /api/risk/brush-order/ip/{ipAddress}`（Controller：`BrushOrderDetectionController.getByIpAddress`，`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:173`；方法头行 `175`）
- **模块/用途**：`risk`；按 IP 查询：根据 IP 地址查询刷单检测记录
- **返回类型**：`ApiResponse<List<BrushOrderDetectionDTO>>`

**主要调用链**

- `BrushOrderDetectionController.getByIpAddress`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:175`）
  - `BrushOrderDetectionServiceImpl.getByIpAddress`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:58`）
  - `BrushOrderDetectionController.convertToDTO`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:387`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BrushOrderDetectionServiceImpl.getByIpAddress`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `BrushOrderDetectionController.convertToDTO:388` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 181 行）：`return ApiResponse.success(dtos);`
  - 组装/转换：`BrushOrderDetectionController.getByIpAddress` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskBrushOrderDetection> detections = brushOrderDetectionService.getByIpAddress(ipAddress);
        List<BrushOrderDetectionDTO> dtos = detections.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
```

`BrushOrderDetectionServiceImpl.getByIpAddress`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:58`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BrushOrderDetectionServiceImpl.getByIpAddress），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 10. `GET /api/risk/brush-order/device/{deviceId}` — 按设备查询：根据设备 ID 查询刷单检测记录

- **接口标识**：`GET /api/risk/brush-order/device/{deviceId}`（Controller：`BrushOrderDetectionController.getByDeviceId`，`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:188`；方法头行 `190`）
- **模块/用途**：`risk`；按设备查询：根据设备 ID 查询刷单检测记录
- **返回类型**：`ApiResponse<List<BrushOrderDetectionDTO>>`

**主要调用链**

- `BrushOrderDetectionController.getByDeviceId`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:190`）
  - `BrushOrderDetectionServiceImpl.getByDeviceId`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:63`）
  - `BrushOrderDetectionController.convertToDTO`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:387`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BrushOrderDetectionServiceImpl.getByDeviceId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `BrushOrderDetectionController.convertToDTO:388` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 196 行）：`return ApiResponse.success(dtos);`
  - 组装/转换：`BrushOrderDetectionController.getByDeviceId` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskBrushOrderDetection> detections = brushOrderDetectionService.getByDeviceId(deviceId);
        List<BrushOrderDetectionDTO> dtos = detections.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
```

`BrushOrderDetectionServiceImpl.getByDeviceId`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:63`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BrushOrderDetectionServiceImpl.getByDeviceId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 11. `GET /api/risk/brush-order/user/{userId}` — 按用户查询：根据用户 ID 查询刷单检测记录

- **接口标识**：`GET /api/risk/brush-order/user/{userId}`（Controller：`BrushOrderDetectionController.getByUserId`，`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:203`；方法头行 `205`）
- **模块/用途**：`risk`；按用户查询：根据用户 ID 查询刷单检测记录
- **返回类型**：`ApiResponse<List<BrushOrderDetectionDTO>>`

**主要调用链**

- `BrushOrderDetectionController.getByUserId`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:205`）
  - `BrushOrderDetectionServiceImpl.getByUserId`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:68`）
  - `BrushOrderDetectionController.convertToDTO`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:387`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BrushOrderDetectionServiceImpl.getByUserId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `BrushOrderDetectionController.convertToDTO:388` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 211 行）：`return ApiResponse.success(dtos);`
  - 组装/转换：`BrushOrderDetectionController.getByUserId` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskBrushOrderDetection> detections = brushOrderDetectionService.getByUserId(userId);
        List<BrushOrderDetectionDTO> dtos = detections.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
```

`BrushOrderDetectionServiceImpl.getByUserId`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:68`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BrushOrderDetectionServiceImpl.getByUserId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 12. `POST /api/risk/brush-order/{id}/confirm` — 确认刷单：确认刷单行为并处理

- **接口标识**：`POST /api/risk/brush-order/{id}/confirm`（Controller：`BrushOrderDetectionController.confirmBrushOrder`，`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:218`；方法头行 `220`）
- **模块/用途**：`risk`；确认刷单：确认刷单行为并处理
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BrushOrderDetectionController.confirmBrushOrder`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:220`）
  - `BrushOrderDetectionServiceImpl.confirmBrushOrder`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:88`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BrushOrderDetectionServiceImpl.confirmBrushOrder`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 225 行）：`return ApiResponse.success();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        brushOrderDetectionService.confirmBrushOrder(id, handlerId, handleOpinion);
        return ApiResponse.success();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BrushOrderDetectionServiceImpl.confirmBrushOrder），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 13. `POST /api/risk/brush-order/{id}/false-positive` — 标记误报：将检测记录标记为误报

- **接口标识**：`POST /api/risk/brush-order/{id}/false-positive`（Controller：`BrushOrderDetectionController.markAsFalsePositive`，`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:232`；方法头行 `234`）
- **模块/用途**：`risk`；标记误报：将检测记录标记为误报
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BrushOrderDetectionController.markAsFalsePositive`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:234`）
  - `BrushOrderDetectionServiceImpl.markAsFalsePositive`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:93`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BrushOrderDetectionServiceImpl.markAsFalsePositive`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 239 行）：`return ApiResponse.success();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        brushOrderDetectionService.markAsFalsePositive(id, handlerId, handleOpinion);
        return ApiResponse.success();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BrushOrderDetectionServiceImpl.markAsFalsePositive），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 14. `POST /api/risk/brush-order/{id}/ignore` — 忽略记录：忽略刷单检测记录

- **接口标识**：`POST /api/risk/brush-order/{id}/ignore`（Controller：`BrushOrderDetectionController.ignoreDetection`，`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:246`；方法头行 `248`）
- **模块/用途**：`risk`；忽略记录：忽略刷单检测记录
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BrushOrderDetectionController.ignoreDetection`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:248`）
  - `BrushOrderDetectionServiceImpl.ignoreDetection`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:98`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BrushOrderDetectionServiceImpl.ignoreDetection`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 253 行）：`return ApiResponse.success();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        brushOrderDetectionService.ignoreDetection(id, handlerId, handleOpinion);
        return ApiResponse.success();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BrushOrderDetectionServiceImpl.ignoreDetection），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 15. `GET /api/risk/brush-order/stats/type` — 按类型统计：统计各检测类型的刷单检测记录数量

- **接口标识**：`GET /api/risk/brush-order/stats/type`（Controller：`BrushOrderDetectionController.countByDetectionType`，`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:260`；方法头行 `262`）
- **模块/用途**：`risk`；按类型统计：统计各检测类型的刷单检测记录数量
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `BrushOrderDetectionController.countByDetectionType`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:262`）
  - `BrushOrderDetectionServiceImpl.countByDetectionType`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:78`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BrushOrderDetectionServiceImpl.countByDetectionType`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 263 行）：`return ApiResponse.success(brushOrderDetectionService.countByDetectionType());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(brushOrderDetectionService.countByDetectionType());
```

`BrushOrderDetectionServiceImpl.countByDetectionType`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:78`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BrushOrderDetectionServiceImpl.countByDetectionType），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 16. `GET /api/risk/brush-order/stats/status` — 按状态统计：统计各状态的刷单检测记录数量

- **接口标识**：`GET /api/risk/brush-order/stats/status`（Controller：`BrushOrderDetectionController.countByStatus`，`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:270`；方法头行 `272`）
- **模块/用途**：`risk`；按状态统计：统计各状态的刷单检测记录数量
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `BrushOrderDetectionController.countByStatus`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:272`）
  - `BrushOrderDetectionServiceImpl.countByStatus`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:83`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BrushOrderDetectionServiceImpl.countByStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 273 行）：`return ApiResponse.success(brushOrderDetectionService.countByStatus());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(brushOrderDetectionService.countByStatus());
```

`BrushOrderDetectionServiceImpl.countByStatus`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:83`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BrushOrderDetectionServiceImpl.countByStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 17. `POST /api/risk/brush-order/detect/ip` — 检测 IP 风险：检测同一 IP 地址的多账号下单行为

- **接口标识**：`POST /api/risk/brush-order/detect/ip`（Controller：`BrushOrderDetectionController.detectIpRisk`，`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:280`；方法头行 `282`）
- **模块/用途**：`risk`；检测 IP 风险：检测同一 IP 地址的多账号下单行为
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BrushOrderDetectionController.detectIpRisk`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:282`）
  - `BrushOrderDetectionServiceImpl.detectIpRisk`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:103`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BrushOrderDetectionServiceImpl.detectIpRisk`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 295 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BrushOrderDetectionController.detectIpRisk` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        BigDecimal confidence = brushOrderDetectionService.detectIpRisk(ipAddress, userId, deviceId, orderId);

        Map<String, Object> result = new HashMap<>();
        result.put("ipAddress", ipAddress);
        result.put("confidence", confidence);
        result.put("isRisk", confidence.compareTo(BigDecimal.ZERO) > 0);

        return ApiResponse.success(result);
```

`BrushOrderDetectionServiceImpl.detectIpRisk`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:103`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BrushOrderDetectionServiceImpl.detectIpRisk），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 18. `POST /api/risk/brush-order/detect/device` — 检测设备风险：检测同一设备 ID 的多账号下单行为

- **接口标识**：`POST /api/risk/brush-order/detect/device`（Controller：`BrushOrderDetectionController.detectDeviceRisk`，`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:302`；方法头行 `304`）
- **模块/用途**：`risk`；检测设备风险：检测同一设备 ID 的多账号下单行为
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BrushOrderDetectionController.detectDeviceRisk`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:304`）
  - `BrushOrderDetectionServiceImpl.detectDeviceRisk`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:108`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BrushOrderDetectionServiceImpl.detectDeviceRisk`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 316 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BrushOrderDetectionController.detectDeviceRisk` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        BigDecimal confidence = brushOrderDetectionService.detectDeviceRisk(deviceId, userId, orderId);

        Map<String, Object> result = new HashMap<>();
        result.put("deviceId", deviceId);
        result.put("confidence", confidence);
        result.put("isRisk", confidence.compareTo(BigDecimal.ZERO) > 0);

        return ApiResponse.success(result);
```

`BrushOrderDetectionServiceImpl.detectDeviceRisk`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:108`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BrushOrderDetectionServiceImpl.detectDeviceRisk），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 19. `POST /api/risk/brush-order/detect/frequency` — 检测频率风险：检测短时间大量下单行为

- **接口标识**：`POST /api/risk/brush-order/detect/frequency`（Controller：`BrushOrderDetectionController.detectFrequencyRisk`，`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:323`；方法头行 `325`）
- **模块/用途**：`risk`；检测频率风险：检测短时间大量下单行为
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BrushOrderDetectionController.detectFrequencyRisk`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:325`）
  - `BrushOrderDetectionServiceImpl.detectFrequencyRisk`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:113`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BrushOrderDetectionServiceImpl.detectFrequencyRisk`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 336 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BrushOrderDetectionController.detectFrequencyRisk` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        BigDecimal confidence = brushOrderDetectionService.detectFrequencyRisk(userId, orderId);

        Map<String, Object> result = new HashMap<>();
        result.put("userId", userId);
        result.put("confidence", confidence);
        result.put("isRisk", confidence.compareTo(BigDecimal.ZERO) > 0);

        return ApiResponse.success(result);
```

`BrushOrderDetectionServiceImpl.detectFrequencyRisk`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:113`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BrushOrderDetectionServiceImpl.detectFrequencyRisk），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 20. `GET /api/risk/brush-order/user/{userId}/risk-score` — 计算风险评分：计算用户的刷单风险评分

- **接口标识**：`GET /api/risk/brush-order/user/{userId}/risk-score`（Controller：`BrushOrderDetectionController.calculateRiskScore`，`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:343`；方法头行 `345`）
- **模块/用途**：`risk`；计算风险评分：计算用户的刷单风险评分
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `BrushOrderDetectionController.calculateRiskScore`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:345`）
  - `BrushOrderDetectionServiceImpl.calculateRiskScore`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:118`）
  - `BrushOrderDetectionServiceImpl.assessRiskLevel`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:123`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BrushOrderDetectionServiceImpl.calculateRiskScore`、`BrushOrderDetectionServiceImpl.assessRiskLevel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 356 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BrushOrderDetectionController.calculateRiskScore` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        BigDecimal riskScore = brushOrderDetectionService.calculateRiskScore(userId);
        String riskLevel = brushOrderDetectionService.assessRiskLevel(riskScore);

        Map<String, Object> result = new HashMap<>();
        result.put("userId", userId);
        result.put("riskScore", riskScore);
        result.put("riskLevel", riskLevel);

        return ApiResponse.success(result);
```

`BrushOrderDetectionServiceImpl.calculateRiskScore`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:118`；方法体共 1 行）：

```java
        return null;
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BrushOrderDetectionServiceImpl.calculateRiskScore、BrushOrderDetectionServiceImpl.assessRiskLevel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 21. `POST /api/risk/brush-order/user/{userId}/blacklist` — 加入黑名单：将高风险用户加入黑名单

- **接口标识**：`POST /api/risk/brush-order/user/{userId}/blacklist`（Controller：`BrushOrderDetectionController.blacklistUser`，`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:363`；方法头行 `365`）
- **模块/用途**：`risk`；加入黑名单：将高风险用户加入黑名单
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BrushOrderDetectionController.blacklistUser`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:365`）
  - `BrushOrderDetectionServiceImpl.blacklistUser`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:128`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BrushOrderDetectionServiceImpl.blacklistUser`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 369 行）：`return ApiResponse.success();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        brushOrderDetectionService.blacklistUser(userId, reason);
        return ApiResponse.success();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BrushOrderDetectionServiceImpl.blacklistUser），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 22. `POST /api/risk/brush-order/user/{userId}/remove-blacklist` — 移除黑名单：从黑名单中移除用户

- **接口标识**：`POST /api/risk/brush-order/user/{userId}/remove-blacklist`（Controller：`BrushOrderDetectionController.removeFromBlacklist`，`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:376`；方法头行 `378`）
- **模块/用途**：`risk`；移除黑名单：从黑名单中移除用户
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `BrushOrderDetectionController.removeFromBlacklist`（`src/main/java/com/petshop/controller/risk/BrushOrderDetectionController.java:378`）
  - `BrushOrderDetectionServiceImpl.removeFromBlacklist`（`src/main/java/com/petshop/service/risk/impl/BrushOrderDetectionServiceImpl.java:133`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`BrushOrderDetectionServiceImpl.removeFromBlacklist`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 381 行）：`return ApiResponse.success();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        brushOrderDetectionService.removeFromBlacklist(userId);
        return ApiResponse.success();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（BrushOrderDetectionServiceImpl.removeFromBlacklist），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 23. `POST /api/risk/image-audit` — 创建图片审核记录：添加新的图片 AI 审核记录

- **接口标识**：`POST /api/risk/image-audit`（Controller：`ImageAuditController.create`，`src/main/java/com/petshop/controller/risk/ImageAuditController.java:41`；方法头行 `43`）
- **模块/用途**：`risk`；创建图片审核记录：添加新的图片 AI 审核记录
- **返回类型**：`ApiResponse<ImageAuditDTO>`

**主要调用链**

- `ImageAuditController.create`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:43`）
  - `ImageAuditServiceImpl.create`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:16`）
  - `ImageAuditController.convertToDTO`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:314`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageAuditServiceImpl.create`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 处理分支规则：当 `imageAudit.getViolationTypes() != null` 时 → `dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()`（ImageAuditController.convertToDTO:340）；当 `imageAudit.getAiLabels() != null` 时 → `dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()`（ImageAuditController.convertToDTO:344）。
- **关键分支条件**：
  - [分支] `ImageAuditController.convertToDTO:315` `imageAudit == null` → `return null`
  - [分支] `ImageAuditController.convertToDTO:340` `imageAudit.getViolationTypes() != null` → `dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()`
  - [分支] `ImageAuditController.convertToDTO:344` `imageAudit.getAiLabels() != null` → `dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 46 行）：`return ApiResponse.success(convertToDTO(imageAudit));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        RiskImageAudit imageAudit = imageAuditService.create(request);
        return ApiResponse.success(convertToDTO(imageAudit));
```

`ImageAuditServiceImpl.create`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:16`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageAuditServiceImpl.create），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 24. `PUT /api/risk/image-audit/{id}` — 更新图片审核记录：修改现有图片审核记录信息

- **接口标识**：`PUT /api/risk/image-audit/{id}`（Controller：`ImageAuditController.update`，`src/main/java/com/petshop/controller/risk/ImageAuditController.java:53`；方法头行 `55`）
- **模块/用途**：`risk`；更新图片审核记录：修改现有图片审核记录信息
- **返回类型**：`ApiResponse<ImageAuditDTO>`

**主要调用链**

- `ImageAuditController.update`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:55`）
  - `ImageAuditServiceImpl.update`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:21`）
  - `ImageAuditController.convertToDTO`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:314`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageAuditServiceImpl.update`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 处理分支规则：当 `imageAudit.getViolationTypes() != null` 时 → `dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()`（ImageAuditController.convertToDTO:340）；当 `imageAudit.getAiLabels() != null` 时 → `dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()`（ImageAuditController.convertToDTO:344）。
- **关键分支条件**：
  - [分支] `ImageAuditController.convertToDTO:315` `imageAudit == null` → `return null`
  - [分支] `ImageAuditController.convertToDTO:340` `imageAudit.getViolationTypes() != null` → `dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()`
  - [分支] `ImageAuditController.convertToDTO:344` `imageAudit.getAiLabels() != null` → `dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 60 行）：`return ApiResponse.success(convertToDTO(imageAudit));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        request.setId(id);
        RiskImageAudit imageAudit = imageAuditService.update(request);
        return ApiResponse.success(convertToDTO(imageAudit));
```

`ImageAuditServiceImpl.update`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:21`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageAuditServiceImpl.update），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 25. `DELETE /api/risk/image-audit/{id}` — 删除图片审核记录：从记录中删除图片审核记录

- **接口标识**：`DELETE /api/risk/image-audit/{id}`（Controller：`ImageAuditController.delete`，`src/main/java/com/petshop/controller/risk/ImageAuditController.java:67`；方法头行 `69`）
- **模块/用途**：`risk`；删除图片审核记录：从记录中删除图片审核记录
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `ImageAuditController.delete`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:69`）
  - `ImageAuditServiceImpl.delete`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageAuditServiceImpl.delete`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 72 行）：`return ApiResponse.success();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        imageAuditService.delete(id);
        return ApiResponse.success();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageAuditServiceImpl.delete），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 26. `POST /api/risk/image-audit/batch` — 批量操作：批量通过、拒绝、删除或拉黑图片审核记录

- **接口标识**：`POST /api/risk/image-audit/batch`（Controller：`ImageAuditController.batchOperation`，`src/main/java/com/petshop/controller/risk/ImageAuditController.java:79`；方法头行 `81`）
- **模块/用途**：`risk`；批量操作：批量通过、拒绝、删除或拉黑图片审核记录
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `ImageAuditController.batchOperation`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:81`）
  - `ImageAuditServiceImpl.batchOperation`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageAuditServiceImpl.batchOperation`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Validated。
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
  - Controller 返回（第 84 行）：`return ApiResponse.success();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        imageAuditService.batchOperation(request);
        return ApiResponse.success();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageAuditServiceImpl.batchOperation），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 27. `GET /api/risk/image-audit/{id}` — 查询图片审核记录：根据 ID 查询图片审核记录详情

- **接口标识**：`GET /api/risk/image-audit/{id}`（Controller：`ImageAuditController.getById`，`src/main/java/com/petshop/controller/risk/ImageAuditController.java:91`；方法头行 `93`）
- **模块/用途**：`risk`；查询图片审核记录：根据 ID 查询图片审核记录详情
- **返回类型**：`ApiResponse<ImageAuditDTO>`

**主要调用链**

- `ImageAuditController.getById`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:93`）
  - `ImageAuditServiceImpl.getById`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:36`）
  - `ImageAuditController.convertToDTO`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:314`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageAuditServiceImpl.getById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 处理分支规则：当 `imageAudit.getViolationTypes() != null` 时 → `dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()`（ImageAuditController.convertToDTO:340）；当 `imageAudit.getAiLabels() != null` 时 → `dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()`（ImageAuditController.convertToDTO:344）。
- **关键分支条件**：
  - [分支] `ImageAuditController.convertToDTO:315` `imageAudit == null` → `return null`
  - [分支] `ImageAuditController.convertToDTO:340` `imageAudit.getViolationTypes() != null` → `dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()`
  - [分支] `ImageAuditController.convertToDTO:344` `imageAudit.getAiLabels() != null` → `dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 96 行）：`return ApiResponse.success(convertToDTO(imageAudit));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        RiskImageAudit imageAudit = imageAuditService.getById(id);
        return ApiResponse.success(convertToDTO(imageAudit));
```

`ImageAuditServiceImpl.getById`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:36`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageAuditServiceImpl.getById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 28. `GET /api/risk/image-audit/page` — 分页查询：分页查询图片审核记录列表

- **接口标识**：`GET /api/risk/image-audit/page`（Controller：`ImageAuditController.getPage`，`src/main/java/com/petshop/controller/risk/ImageAuditController.java:103`；方法头行 `105`）
- **模块/用途**：`risk`；分页查询：分页查询图片审核记录列表
- **返回类型**：`ApiResponse<Page<ImageAuditDTO>>`

**主要调用链**

- `ImageAuditController.getPage`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:105`）
  - `ImageAuditServiceImpl.getPage`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:41`）
  - `ImageAuditController.convertToDTO`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:314`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageAuditServiceImpl.getPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 处理分支规则：当 `imageAudit.getViolationTypes() != null` 时 → `dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()`（ImageAuditController.convertToDTO:340）；当 `imageAudit.getAiLabels() != null` 时 → `dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()`（ImageAuditController.convertToDTO:344）。
- **关键分支条件**：
  - [分支] `ImageAuditController.convertToDTO:315` `imageAudit == null` → `return null`
  - [分支] `ImageAuditController.convertToDTO:340` `imageAudit.getViolationTypes() != null` → `dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()`
  - [分支] `ImageAuditController.convertToDTO:344` `imageAudit.getAiLabels() != null` → `dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 108 行）：`return ApiResponse.success(dtoPage);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Page<RiskImageAudit> page = imageAuditService.getPage(request);
        Page<ImageAuditDTO> dtoPage = (Page<ImageAuditDTO>) page.convert(this::convertToDTO);
        return ApiResponse.success(dtoPage);
```

`ImageAuditServiceImpl.getPage`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:41`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageAuditServiceImpl.getPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 29. `GET /api/risk/image-audit/all` — 查询全部：查询所有图片审核记录

- **接口标识**：`GET /api/risk/image-audit/all`（Controller：`ImageAuditController.getAll`，`src/main/java/com/petshop/controller/risk/ImageAuditController.java:115`；方法头行 `117`）
- **模块/用途**：`risk`；查询全部：查询所有图片审核记录
- **返回类型**：`ApiResponse<List<ImageAuditDTO>>`

**主要调用链**

- `ImageAuditController.getAll`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:117`）
  - `ImageAuditServiceImpl.getAll`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:46`）
  - `ImageAuditController.convertToDTO`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:314`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageAuditServiceImpl.getAll`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 处理分支规则：当 `imageAudit.getViolationTypes() != null` 时 → `dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()`（ImageAuditController.convertToDTO:340）；当 `imageAudit.getAiLabels() != null` 时 → `dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()`（ImageAuditController.convertToDTO:344）。
- **关键分支条件**：
  - [分支] `ImageAuditController.convertToDTO:315` `imageAudit == null` → `return null`
  - [分支] `ImageAuditController.convertToDTO:340` `imageAudit.getViolationTypes() != null` → `dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()`
  - [分支] `ImageAuditController.convertToDTO:344` `imageAudit.getAiLabels() != null` → `dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 119 行）：`return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));`
  - 组装/转换：`ImageAuditController.getAll` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskImageAudit> list = imageAuditService.getAll();
        return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));
```

`ImageAuditServiceImpl.getAll`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:46`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageAuditServiceImpl.getAll），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 30. `GET /api/risk/image-audit/result/{auditResult}` — 按审核结果查询：查询指定审核结果的图片审核记录

- **接口标识**：`GET /api/risk/image-audit/result/{auditResult}`（Controller：`ImageAuditController.getByAuditResult`，`src/main/java/com/petshop/controller/risk/ImageAuditController.java:126`；方法头行 `128`）
- **模块/用途**：`risk`；按审核结果查询：查询指定审核结果的图片审核记录
- **返回类型**：`ApiResponse<List<ImageAuditDTO>>`

**主要调用链**

- `ImageAuditController.getByAuditResult`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:128`）
  - `ImageAuditServiceImpl.getByAuditResult`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:51`）
  - `ImageAuditController.convertToDTO`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:314`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageAuditServiceImpl.getByAuditResult`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 处理分支规则：当 `imageAudit.getViolationTypes() != null` 时 → `dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()`（ImageAuditController.convertToDTO:340）；当 `imageAudit.getAiLabels() != null` 时 → `dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()`（ImageAuditController.convertToDTO:344）。
- **关键分支条件**：
  - [分支] `ImageAuditController.convertToDTO:315` `imageAudit == null` → `return null`
  - [分支] `ImageAuditController.convertToDTO:340` `imageAudit.getViolationTypes() != null` → `dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()`
  - [分支] `ImageAuditController.convertToDTO:344` `imageAudit.getAiLabels() != null` → `dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 131 行）：`return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));`
  - 组装/转换：`ImageAuditController.getByAuditResult` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskImageAudit> list = imageAuditService.getByAuditResult(auditResult);
        return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));
```

`ImageAuditServiceImpl.getByAuditResult`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:51`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageAuditServiceImpl.getByAuditResult），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 31. `GET /api/risk/image-audit/status/{status}` — 按状态查询：查询指定状态的图片审核记录

- **接口标识**：`GET /api/risk/image-audit/status/{status}`（Controller：`ImageAuditController.getByStatus`，`src/main/java/com/petshop/controller/risk/ImageAuditController.java:138`；方法头行 `140`）
- **模块/用途**：`risk`；按状态查询：查询指定状态的图片审核记录
- **返回类型**：`ApiResponse<List<ImageAuditDTO>>`

**主要调用链**

- `ImageAuditController.getByStatus`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:140`）
  - `ImageAuditServiceImpl.getByStatus`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:56`）
  - `ImageAuditController.convertToDTO`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:314`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageAuditServiceImpl.getByStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 处理分支规则：当 `imageAudit.getViolationTypes() != null` 时 → `dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()`（ImageAuditController.convertToDTO:340）；当 `imageAudit.getAiLabels() != null` 时 → `dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()`（ImageAuditController.convertToDTO:344）。
- **关键分支条件**：
  - [分支] `ImageAuditController.convertToDTO:315` `imageAudit == null` → `return null`
  - [分支] `ImageAuditController.convertToDTO:340` `imageAudit.getViolationTypes() != null` → `dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()`
  - [分支] `ImageAuditController.convertToDTO:344` `imageAudit.getAiLabels() != null` → `dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 143 行）：`return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));`
  - 组装/转换：`ImageAuditController.getByStatus` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskImageAudit> list = imageAuditService.getByStatus(status);
        return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));
```

`ImageAuditServiceImpl.getByStatus`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:56`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageAuditServiceImpl.getByStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 32. `GET /api/risk/image-audit/type/{imageType}` — 按图片类型查询：查询指定图片类型的审核记录

- **接口标识**：`GET /api/risk/image-audit/type/{imageType}`（Controller：`ImageAuditController.getByImageType`，`src/main/java/com/petshop/controller/risk/ImageAuditController.java:150`；方法头行 `152`）
- **模块/用途**：`risk`；按图片类型查询：查询指定图片类型的审核记录
- **返回类型**：`ApiResponse<List<ImageAuditDTO>>`

**主要调用链**

- `ImageAuditController.getByImageType`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:152`）
  - `ImageAuditServiceImpl.getByImageType`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:61`）
  - `ImageAuditController.convertToDTO`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:314`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageAuditServiceImpl.getByImageType`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 处理分支规则：当 `imageAudit.getViolationTypes() != null` 时 → `dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()`（ImageAuditController.convertToDTO:340）；当 `imageAudit.getAiLabels() != null` 时 → `dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()`（ImageAuditController.convertToDTO:344）。
- **关键分支条件**：
  - [分支] `ImageAuditController.convertToDTO:315` `imageAudit == null` → `return null`
  - [分支] `ImageAuditController.convertToDTO:340` `imageAudit.getViolationTypes() != null` → `dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()`
  - [分支] `ImageAuditController.convertToDTO:344` `imageAudit.getAiLabels() != null` → `dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 155 行）：`return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));`
  - 组装/转换：`ImageAuditController.getByImageType` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskImageAudit> list = imageAuditService.getByImageType(imageType);
        return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));
```

`ImageAuditServiceImpl.getByImageType`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:61`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageAuditServiceImpl.getByImageType），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 33. `GET /api/risk/image-audit/pending` — 查询待审核：查询所有待审核的图片

- **接口标识**：`GET /api/risk/image-audit/pending`（Controller：`ImageAuditController.getPending`，`src/main/java/com/petshop/controller/risk/ImageAuditController.java:162`；方法头行 `164`）
- **模块/用途**：`risk`；查询待审核：查询所有待审核的图片
- **返回类型**：`ApiResponse<List<ImageAuditDTO>>`

**主要调用链**

- `ImageAuditController.getPending`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:164`）
  - `ImageAuditServiceImpl.getPending`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:76`）
  - `ImageAuditController.convertToDTO`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:314`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageAuditServiceImpl.getPending`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 处理分支规则：当 `imageAudit.getViolationTypes() != null` 时 → `dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()`（ImageAuditController.convertToDTO:340）；当 `imageAudit.getAiLabels() != null` 时 → `dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()`（ImageAuditController.convertToDTO:344）。
- **关键分支条件**：
  - [分支] `ImageAuditController.convertToDTO:315` `imageAudit == null` → `return null`
  - [分支] `ImageAuditController.convertToDTO:340` `imageAudit.getViolationTypes() != null` → `dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()`
  - [分支] `ImageAuditController.convertToDTO:344` `imageAudit.getAiLabels() != null` → `dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 166 行）：`return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));`
  - 组装/转换：`ImageAuditController.getPending` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskImageAudit> list = imageAuditService.getPending();
        return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));
```

`ImageAuditServiceImpl.getPending`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:76`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageAuditServiceImpl.getPending），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 34. `GET /api/risk/image-audit/manual-review` — 查询需人工复审：查询所有需要人工复审的图片

- **接口标识**：`GET /api/risk/image-audit/manual-review`（Controller：`ImageAuditController.getNeedsManualReview`，`src/main/java/com/petshop/controller/risk/ImageAuditController.java:173`；方法头行 `175`）
- **模块/用途**：`risk`；查询需人工复审：查询所有需要人工复审的图片
- **返回类型**：`ApiResponse<List<ImageAuditDTO>>`

**主要调用链**

- `ImageAuditController.getNeedsManualReview`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:175`）
  - `ImageAuditServiceImpl.getNeedsManualReview`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:81`）
  - `ImageAuditController.convertToDTO`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:314`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageAuditServiceImpl.getNeedsManualReview`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 处理分支规则：当 `imageAudit.getViolationTypes() != null` 时 → `dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()`（ImageAuditController.convertToDTO:340）；当 `imageAudit.getAiLabels() != null` 时 → `dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()`（ImageAuditController.convertToDTO:344）。
- **关键分支条件**：
  - [分支] `ImageAuditController.convertToDTO:315` `imageAudit == null` → `return null`
  - [分支] `ImageAuditController.convertToDTO:340` `imageAudit.getViolationTypes() != null` → `dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()`
  - [分支] `ImageAuditController.convertToDTO:344` `imageAudit.getAiLabels() != null` → `dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 177 行）：`return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));`
  - 组装/转换：`ImageAuditController.getNeedsManualReview` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskImageAudit> list = imageAuditService.getNeedsManualReview();
        return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));
```

`ImageAuditServiceImpl.getNeedsManualReview`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:81`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageAuditServiceImpl.getNeedsManualReview），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 35. `POST /api/risk/image-audit/manual-review` — 人工复审：对图片进行人工复审

- **接口标识**：`POST /api/risk/image-audit/manual-review`（Controller：`ImageAuditController.manualReview`，`src/main/java/com/petshop/controller/risk/ImageAuditController.java:184`；方法头行 `186`）
- **模块/用途**：`risk`；人工复审：对图片进行人工复审
- **返回类型**：`ApiResponse<ImageAuditDTO>`

**主要调用链**

- `ImageAuditController.manualReview`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:186`）
  - `ImageAuditServiceImpl.manualReview`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:86`）
  - `ImageAuditController.convertToDTO`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:314`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageAuditServiceImpl.manualReview`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 处理分支规则：当 `imageAudit.getViolationTypes() != null` 时 → `dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()`（ImageAuditController.convertToDTO:340）；当 `imageAudit.getAiLabels() != null` 时 → `dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()`（ImageAuditController.convertToDTO:344）。
- **关键分支条件**：
  - [分支] `ImageAuditController.convertToDTO:315` `imageAudit == null` → `return null`
  - [分支] `ImageAuditController.convertToDTO:340` `imageAudit.getViolationTypes() != null` → `dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()`
  - [分支] `ImageAuditController.convertToDTO:344` `imageAudit.getAiLabels() != null` → `dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 189 行）：`return ApiResponse.success(convertToDTO(imageAudit));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        RiskImageAudit imageAudit = imageAuditService.manualReview(request);
        return ApiResponse.success(convertToDTO(imageAudit));
```

`ImageAuditServiceImpl.manualReview`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:86`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageAuditServiceImpl.manualReview），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 36. `POST /api/risk/image-audit/{id}/blacklist` — 加入黑名单：将图片加入黑名单

- **接口标识**：`POST /api/risk/image-audit/{id}/blacklist`（Controller：`ImageAuditController.addToBlacklist`，`src/main/java/com/petshop/controller/risk/ImageAuditController.java:196`；方法头行 `198`）
- **模块/用途**：`risk`；加入黑名单：将图片加入黑名单
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `ImageAuditController.addToBlacklist`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:198`）
  - `ImageAuditServiceImpl.addToBlacklist`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:91`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageAuditServiceImpl.addToBlacklist`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Validated。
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
  - Controller 返回（第 203 行）：`return ApiResponse.success();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        request.setId(id);
        imageAuditService.addToBlacklist(request);
        return ApiResponse.success();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageAuditServiceImpl.addToBlacklist），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 37. `DELETE /api/risk/image-audit/{id}/blacklist` — 移出黑名单：将图片从黑名单移除

- **接口标识**：`DELETE /api/risk/image-audit/{id}/blacklist`（Controller：`ImageAuditController.removeFromBlacklist`，`src/main/java/com/petshop/controller/risk/ImageAuditController.java:210`；方法头行 `212`）
- **模块/用途**：`risk`；移出黑名单：将图片从黑名单移除
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `ImageAuditController.removeFromBlacklist`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:212`）
  - `ImageAuditServiceImpl.removeFromBlacklist`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:96`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageAuditServiceImpl.removeFromBlacklist`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 215 行）：`return ApiResponse.success();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        imageAuditService.removeFromBlacklist(id);
        return ApiResponse.success();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageAuditServiceImpl.removeFromBlacklist），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 38. `GET /api/risk/image-audit/blacklist/check` — 检查黑名单：检查图片是否在黑名单中

- **接口标识**：`GET /api/risk/image-audit/blacklist/check`（Controller：`ImageAuditController.isBlacklisted`，`src/main/java/com/petshop/controller/risk/ImageAuditController.java:222`；方法头行 `223`）
- **模块/用途**：`risk`；检查黑名单：检查图片是否在黑名单中
- **返回类型**：`ApiResponse<Map<String, Boolean>>`

**主要调用链**

- `ImageAuditController.isBlacklisted`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:223`）
  - `ImageAuditServiceImpl.isBlacklisted`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:101`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageAuditServiceImpl.isBlacklisted`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 227 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean blacklisted = imageAuditService.isBlacklisted(imageUrl);
        Map<String, Boolean> result = Map.of("blacklisted", blacklisted);
        return ApiResponse.success(result);
```

`ImageAuditServiceImpl.isBlacklisted`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:101`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageAuditServiceImpl.isBlacklisted），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 39. `GET /api/risk/image-audit/stats/audit-result` — 按审核结果统计：统计各审核结果的图片数量

- **接口标识**：`GET /api/risk/image-audit/stats/audit-result`（Controller：`ImageAuditController.countByAuditResult`，`src/main/java/com/petshop/controller/risk/ImageAuditController.java:234`；方法头行 `236`）
- **模块/用途**：`risk`；按审核结果统计：统计各审核结果的图片数量
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `ImageAuditController.countByAuditResult`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:236`）
  - `ImageAuditServiceImpl.countByAuditResult`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:106`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageAuditServiceImpl.countByAuditResult`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 237 行）：`return ApiResponse.success(imageAuditService.countByAuditResult());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(imageAuditService.countByAuditResult());
```

`ImageAuditServiceImpl.countByAuditResult`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:106`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageAuditServiceImpl.countByAuditResult），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 40. `GET /api/risk/image-audit/stats/status` — 按状态统计：统计各状态的图片数量

- **接口标识**：`GET /api/risk/image-audit/stats/status`（Controller：`ImageAuditController.countByStatus`，`src/main/java/com/petshop/controller/risk/ImageAuditController.java:244`；方法头行 `246`）
- **模块/用途**：`risk`；按状态统计：统计各状态的图片数量
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `ImageAuditController.countByStatus`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:246`）
  - `ImageAuditServiceImpl.countByStatus`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:111`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageAuditServiceImpl.countByStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 247 行）：`return ApiResponse.success(imageAuditService.countByStatus());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(imageAuditService.countByStatus());
```

`ImageAuditServiceImpl.countByStatus`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:111`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageAuditServiceImpl.countByStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 41. `GET /api/risk/image-audit/stats/image-type` — 按图片类型统计：统计各图片类型的数量

- **接口标识**：`GET /api/risk/image-audit/stats/image-type`（Controller：`ImageAuditController.countByImageType`，`src/main/java/com/petshop/controller/risk/ImageAuditController.java:254`；方法头行 `256`）
- **模块/用途**：`risk`；按图片类型统计：统计各图片类型的数量
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `ImageAuditController.countByImageType`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:256`）
  - `ImageAuditServiceImpl.countByImageType`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:116`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageAuditServiceImpl.countByImageType`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 257 行）：`return ApiResponse.success(imageAuditService.countByImageType());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(imageAuditService.countByImageType());
```

`ImageAuditServiceImpl.countByImageType`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:116`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageAuditServiceImpl.countByImageType），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 42. `GET /api/risk/image-audit/stats/blacklisted` — 统计黑名单：统计黑名单图片数量

- **接口标识**：`GET /api/risk/image-audit/stats/blacklisted`（Controller：`ImageAuditController.countBlacklisted`，`src/main/java/com/petshop/controller/risk/ImageAuditController.java:264`；方法头行 `266`）
- **模块/用途**：`risk`；统计黑名单：统计黑名单图片数量
- **返回类型**：`ApiResponse<Long>`

**主要调用链**

- `ImageAuditController.countBlacklisted`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:266`）
  - `ImageAuditServiceImpl.countBlacklisted`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:121`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageAuditServiceImpl.countBlacklisted`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 267 行）：`return ApiResponse.success(imageAuditService.countBlacklisted());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(imageAuditService.countBlacklisted());
```

`ImageAuditServiceImpl.countBlacklisted`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:121`；方法体共 1 行）：

```java
        return 0L;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageAuditServiceImpl.countBlacklisted），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 43. `GET /api/risk/image-audit/stats/total` — 统计总数：统计图片审核记录总数

- **接口标识**：`GET /api/risk/image-audit/stats/total`（Controller：`ImageAuditController.countTotal`，`src/main/java/com/petshop/controller/risk/ImageAuditController.java:274`；方法头行 `276`）
- **模块/用途**：`risk`；统计总数：统计图片审核记录总数
- **返回类型**：`ApiResponse<Long>`

**主要调用链**

- `ImageAuditController.countTotal`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:276`）
  - `ImageAuditServiceImpl.countTotal`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:126`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageAuditServiceImpl.countTotal`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 277 行）：`return ApiResponse.success(imageAuditService.countTotal());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(imageAuditService.countTotal());
```

`ImageAuditServiceImpl.countTotal`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:126`；方法体共 1 行）：

```java
        return 0L;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageAuditServiceImpl.countTotal），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 44. `GET /api/risk/image-audit/stats/overview` — 统计概览：获取图片审核统计概览

- **接口标识**：`GET /api/risk/image-audit/stats/overview`（Controller：`ImageAuditController.getOverview`，`src/main/java/com/petshop/controller/risk/ImageAuditController.java:284`；方法头行 `286`）
- **模块/用途**：`risk`；统计概览：获取图片审核统计概览
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ImageAuditController.getOverview`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:286`）
  - `ImageAuditServiceImpl.countTotal`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:126`）
  - `ImageAuditServiceImpl.countBlacklisted`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:121`）
  - `ImageAuditServiceImpl.countByStatus`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:111`）
  - `ImageAuditServiceImpl.countByAuditResult`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:106`）
  - `ImageAuditServiceImpl.countByImageType`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:116`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageAuditServiceImpl.countTotal`、`ImageAuditServiceImpl.countBlacklisted`、`ImageAuditServiceImpl.countByStatus`、`ImageAuditServiceImpl.countByAuditResult`、`ImageAuditServiceImpl.countByImageType`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 296 行）：`return ApiResponse.success(overview);`
  - 组装/转换：`ImageAuditController.getOverview` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> overview = new HashMap<>();
        overview.put("total", imageAuditService.countTotal());
        overview.put("blacklisted", imageAuditService.countBlacklisted());
        overview.put("pending", imageAuditService.countByStatus().stream()
                .filter(m -> "pending".equals(m.get("status")))
                .mapToInt(m -> ((Number) m.get("count")).intValue())
                .sum());
        overview.put("byAuditResult", imageAuditService.countByAuditResult());
        overview.put("byImageType", imageAuditService.countByImageType());
        return ApiResponse.success(overview);
```

`ImageAuditServiceImpl.countTotal`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:126`；方法体共 1 行）：

```java
        return 0L;
```

> 另有 4 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageAuditServiceImpl.countTotal、ImageAuditServiceImpl.countBlacklisted、ImageAuditServiceImpl.countByStatus、ImageAuditServiceImpl.countByAuditResult），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 45. `POST /api/risk/image-audit/{id}/simulate-ai` — 模拟 AI 审核：模拟 AI 审核结果（测试用）

- **接口标识**：`POST /api/risk/image-audit/{id}/simulate-ai`（Controller：`ImageAuditController.simulateAiAudit`，`src/main/java/com/petshop/controller/risk/ImageAuditController.java:303`；方法头行 `305`）
- **模块/用途**：`risk`；模拟 AI 审核：模拟 AI 审核结果（测试用）
- **返回类型**：`ApiResponse<ImageAuditDTO>`

**主要调用链**

- `ImageAuditController.simulateAiAudit`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:305`）
  - `ImageAuditServiceImpl.simulateAiAudit`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:131`）
  - `ImageAuditController.convertToDTO`（`src/main/java/com/petshop/controller/risk/ImageAuditController.java:314`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageAuditServiceImpl.simulateAiAudit`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 处理分支规则：当 `imageAudit.getViolationTypes() != null` 时 → `dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()`（ImageAuditController.convertToDTO:340）；当 `imageAudit.getAiLabels() != null` 时 → `dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()`（ImageAuditController.convertToDTO:344）。
- **关键分支条件**：
  - [分支] `ImageAuditController.convertToDTO:315` `imageAudit == null` → `return null`
  - [分支] `ImageAuditController.convertToDTO:340` `imageAudit.getViolationTypes() != null` → `dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()`
  - [分支] `ImageAuditController.convertToDTO:344` `imageAudit.getAiLabels() != null` → `dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 308 行）：`return ApiResponse.success(convertToDTO(imageAudit));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        RiskImageAudit imageAudit = imageAuditService.simulateAiAudit(id);
        return ApiResponse.success(convertToDTO(imageAudit));
```

`ImageAuditServiceImpl.simulateAiAudit`（`src/main/java/com/petshop/service/risk/impl/ImageAuditServiceImpl.java:131`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageAuditServiceImpl.simulateAiAudit），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 46. `POST /api/risk/image-blacklist` — 创建黑名单记录：添加新的图片审核黑名单记录

- **接口标识**：`POST /api/risk/image-blacklist`（Controller：`ImageBlacklistController.create`，`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:41`；方法头行 `43`）
- **模块/用途**：`risk`；创建黑名单记录：添加新的图片审核黑名单记录
- **返回类型**：`ApiResponse<ImageBlacklistDTO>`

**主要调用链**

- `ImageBlacklistController.create`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:43`）
  - `ImageBlacklistServiceImpl.create`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:16`）
  - `ImageBlacklistController.convertToDTO`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:239`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageBlacklistServiceImpl.create`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
- **关键分支条件**：
  - [分支] `ImageBlacklistController.convertToDTO:240` `blacklist == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 46 行）：`return ApiResponse.success(convertToDTO(blacklist));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        RiskImageBlacklist blacklist = blacklistService.create(request);
        return ApiResponse.success(convertToDTO(blacklist));
```

`ImageBlacklistServiceImpl.create`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:16`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageBlacklistServiceImpl.create），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 47. `PUT /api/risk/image-blacklist/{id}` — 更新黑名单记录：修改现有黑名单记录信息

- **接口标识**：`PUT /api/risk/image-blacklist/{id}`（Controller：`ImageBlacklistController.update`，`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:53`；方法头行 `55`）
- **模块/用途**：`risk`；更新黑名单记录：修改现有黑名单记录信息
- **返回类型**：`ApiResponse<ImageBlacklistDTO>`

**主要调用链**

- `ImageBlacklistController.update`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:55`）
  - `ImageBlacklistServiceImpl.update`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:21`）
  - `ImageBlacklistController.convertToDTO`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:239`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageBlacklistServiceImpl.update`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
- **关键分支条件**：
  - [分支] `ImageBlacklistController.convertToDTO:240` `blacklist == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 60 行）：`return ApiResponse.success(convertToDTO(blacklist));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        request.setId(id);
        RiskImageBlacklist blacklist = blacklistService.update(request);
        return ApiResponse.success(convertToDTO(blacklist));
```

`ImageBlacklistServiceImpl.update`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:21`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageBlacklistServiceImpl.update），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 48. `DELETE /api/risk/image-blacklist/{id}` — 删除黑名单记录：从记录中删除黑名单记录

- **接口标识**：`DELETE /api/risk/image-blacklist/{id}`（Controller：`ImageBlacklistController.delete`，`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:67`；方法头行 `69`）
- **模块/用途**：`risk`；删除黑名单记录：从记录中删除黑名单记录
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `ImageBlacklistController.delete`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:69`）
  - `ImageBlacklistServiceImpl.delete`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageBlacklistServiceImpl.delete`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 72 行）：`return ApiResponse.success();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        blacklistService.delete(id);
        return ApiResponse.success();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageBlacklistServiceImpl.delete），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 49. `POST /api/risk/image-blacklist/batch` — 批量操作：批量激活、过期、移除或删除黑名单记录

- **接口标识**：`POST /api/risk/image-blacklist/batch`（Controller：`ImageBlacklistController.batchOperation`，`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:79`；方法头行 `81`）
- **模块/用途**：`risk`；批量操作：批量激活、过期、移除或删除黑名单记录
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `ImageBlacklistController.batchOperation`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:81`）
  - `ImageBlacklistServiceImpl.batchOperation`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageBlacklistServiceImpl.batchOperation`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Validated。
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
  - Controller 返回（第 84 行）：`return ApiResponse.success();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        blacklistService.batchOperation(request);
        return ApiResponse.success();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageBlacklistServiceImpl.batchOperation），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 50. `GET /api/risk/image-blacklist/{id}` — 查询黑名单记录：根据 ID 查询黑名单记录详情

- **接口标识**：`GET /api/risk/image-blacklist/{id}`（Controller：`ImageBlacklistController.getById`，`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:91`；方法头行 `93`）
- **模块/用途**：`risk`；查询黑名单记录：根据 ID 查询黑名单记录详情
- **返回类型**：`ApiResponse<ImageBlacklistDTO>`

**主要调用链**

- `ImageBlacklistController.getById`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:93`）
  - `ImageBlacklistServiceImpl.getById`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:36`）
  - `ImageBlacklistController.convertToDTO`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:239`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageBlacklistServiceImpl.getById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `ImageBlacklistController.convertToDTO:240` `blacklist == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 96 行）：`return ApiResponse.success(convertToDTO(blacklist));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        RiskImageBlacklist blacklist = blacklistService.getById(id);
        return ApiResponse.success(convertToDTO(blacklist));
```

`ImageBlacklistServiceImpl.getById`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:36`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageBlacklistServiceImpl.getById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 51. `GET /api/risk/image-blacklist/page` — 分页查询：分页查询黑名单记录列表

- **接口标识**：`GET /api/risk/image-blacklist/page`（Controller：`ImageBlacklistController.getPage`，`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:103`；方法头行 `105`）
- **模块/用途**：`risk`；分页查询：分页查询黑名单记录列表
- **返回类型**：`ApiResponse<Page<ImageBlacklistDTO>>`

**主要调用链**

- `ImageBlacklistController.getPage`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:105`）
  - `ImageBlacklistServiceImpl.getPage`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:41`）
  - `ImageBlacklistController.convertToDTO`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:239`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageBlacklistServiceImpl.getPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `ImageBlacklistController.convertToDTO:240` `blacklist == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 109 行）：`return ApiResponse.success(dtoPage);`
  - 组装/转换：`ImageBlacklistController.getPage` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Page<RiskImageBlacklist> page = blacklistService.getPage(request);
        Page<ImageBlacklistDTO> dtoPage = new Page<>(page.getCurrent(), page.getSize(), page.getTotal());
        dtoPage.setRecords(page.getRecords().stream().map(this::convertToDTO).collect(Collectors.toList()));
        return ApiResponse.success(dtoPage);
```

`ImageBlacklistServiceImpl.getPage`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:41`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageBlacklistServiceImpl.getPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 52. `GET /api/risk/image-blacklist/all` — 查询全部：查询所有黑名单记录

- **接口标识**：`GET /api/risk/image-blacklist/all`（Controller：`ImageBlacklistController.getAll`，`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:116`；方法头行 `118`）
- **模块/用途**：`risk`；查询全部：查询所有黑名单记录
- **返回类型**：`ApiResponse<List<ImageBlacklistDTO>>`

**主要调用链**

- `ImageBlacklistController.getAll`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:118`）
  - `ImageBlacklistServiceImpl.getAll`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:46`）
  - `ImageBlacklistController.convertToDTO`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:239`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageBlacklistServiceImpl.getAll`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `ImageBlacklistController.convertToDTO:240` `blacklist == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 120 行）：`return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));`
  - 组装/转换：`ImageBlacklistController.getAll` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskImageBlacklist> list = blacklistService.getAll();
        return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));
```

`ImageBlacklistServiceImpl.getAll`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:46`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageBlacklistServiceImpl.getAll），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 53. `GET /api/risk/image-blacklist/type/{blacklistType}` — 按黑名单类型查询：查询指定黑名单类型的记录

- **接口标识**：`GET /api/risk/image-blacklist/type/{blacklistType}`（Controller：`ImageBlacklistController.getByBlacklistType`，`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:127`；方法头行 `129`）
- **模块/用途**：`risk`；按黑名单类型查询：查询指定黑名单类型的记录
- **返回类型**：`ApiResponse<List<ImageBlacklistDTO>>`

**主要调用链**

- `ImageBlacklistController.getByBlacklistType`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:129`）
  - `ImageBlacklistServiceImpl.getByBlacklistType`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:51`）
  - `ImageBlacklistController.convertToDTO`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:239`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageBlacklistServiceImpl.getByBlacklistType`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `ImageBlacklistController.convertToDTO:240` `blacklist == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 132 行）：`return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));`
  - 组装/转换：`ImageBlacklistController.getByBlacklistType` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskImageBlacklist> list = blacklistService.getByBlacklistType(blacklistType);
        return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));
```

`ImageBlacklistServiceImpl.getByBlacklistType`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:51`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageBlacklistServiceImpl.getByBlacklistType），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 54. `GET /api/risk/image-blacklist/status/{status}` — 按状态查询：查询指定状态的黑名单记录

- **接口标识**：`GET /api/risk/image-blacklist/status/{status}`（Controller：`ImageBlacklistController.getByStatus`，`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:139`；方法头行 `141`）
- **模块/用途**：`risk`；按状态查询：查询指定状态的黑名单记录
- **返回类型**：`ApiResponse<List<ImageBlacklistDTO>>`

**主要调用链**

- `ImageBlacklistController.getByStatus`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:141`）
  - `ImageBlacklistServiceImpl.getByStatus`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:56`）
  - `ImageBlacklistController.convertToDTO`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:239`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageBlacklistServiceImpl.getByStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `ImageBlacklistController.convertToDTO:240` `blacklist == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 144 行）：`return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));`
  - 组装/转换：`ImageBlacklistController.getByStatus` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskImageBlacklist> list = blacklistService.getByStatus(status);
        return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));
```

`ImageBlacklistServiceImpl.getByStatus`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:56`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageBlacklistServiceImpl.getByStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 55. `GET /api/risk/image-blacklist/active` — 查询活跃黑名单：查询所有活跃的黑名单记录

- **接口标识**：`GET /api/risk/image-blacklist/active`（Controller：`ImageBlacklistController.getActive`，`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:151`；方法头行 `153`）
- **模块/用途**：`risk`；查询活跃黑名单：查询所有活跃的黑名单记录
- **返回类型**：`ApiResponse<List<ImageBlacklistDTO>>`

**主要调用链**

- `ImageBlacklistController.getActive`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:153`）
  - `ImageBlacklistServiceImpl.getActive`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:71`）
  - `ImageBlacklistController.convertToDTO`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:239`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageBlacklistServiceImpl.getActive`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `ImageBlacklistController.convertToDTO:240` `blacklist == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 155 行）：`return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));`
  - 组装/转换：`ImageBlacklistController.getActive` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskImageBlacklist> list = blacklistService.getActive();
        return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));
```

`ImageBlacklistServiceImpl.getActive`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:71`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageBlacklistServiceImpl.getActive），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 56. `GET /api/risk/image-blacklist/check` — 检查黑名单：检查图片是否在黑名单中

- **接口标识**：`GET /api/risk/image-blacklist/check`（Controller：`ImageBlacklistController.isInBlacklist`，`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:162`；方法头行 `163`）
- **模块/用途**：`risk`；检查黑名单：检查图片是否在黑名单中
- **返回类型**：`ApiResponse<Map<String, Boolean>>`

**主要调用链**

- `ImageBlacklistController.isInBlacklist`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:163`）
  - `ImageBlacklistServiceImpl.isInBlacklist`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:76`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageBlacklistServiceImpl.isInBlacklist`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 167 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean inBlacklist = blacklistService.isInBlacklist(imageHash);
        Map<String, Boolean> result = Map.of("inBlacklist", inBlacklist);
        return ApiResponse.success(result);
```

`ImageBlacklistServiceImpl.isInBlacklist`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:76`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageBlacklistServiceImpl.isInBlacklist），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 57. `GET /api/risk/image-blacklist/stats/blacklist-type` — 按黑名单类型统计：统计各黑名单类型的数量

- **接口标识**：`GET /api/risk/image-blacklist/stats/blacklist-type`（Controller：`ImageBlacklistController.countByBlacklistType`，`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:174`；方法头行 `176`）
- **模块/用途**：`risk`；按黑名单类型统计：统计各黑名单类型的数量
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `ImageBlacklistController.countByBlacklistType`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:176`）
  - `ImageBlacklistServiceImpl.countByBlacklistType`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:81`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageBlacklistServiceImpl.countByBlacklistType`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 177 行）：`return ApiResponse.success(blacklistService.countByBlacklistType());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(blacklistService.countByBlacklistType());
```

`ImageBlacklistServiceImpl.countByBlacklistType`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:81`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageBlacklistServiceImpl.countByBlacklistType），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 58. `GET /api/risk/image-blacklist/stats/status` — 按状态统计：统计各状态的黑名单数量

- **接口标识**：`GET /api/risk/image-blacklist/stats/status`（Controller：`ImageBlacklistController.countByStatus`，`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:184`；方法头行 `186`）
- **模块/用途**：`risk`；按状态统计：统计各状态的黑名单数量
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `ImageBlacklistController.countByStatus`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:186`）
  - `ImageBlacklistServiceImpl.countByStatus`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:86`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageBlacklistServiceImpl.countByStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 187 行）：`return ApiResponse.success(blacklistService.countByStatus());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(blacklistService.countByStatus());
```

`ImageBlacklistServiceImpl.countByStatus`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:86`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageBlacklistServiceImpl.countByStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 59. `GET /api/risk/image-blacklist/stats/entity-type` — 按实体类型统计：统计各实体类型的数量

- **接口标识**：`GET /api/risk/image-blacklist/stats/entity-type`（Controller：`ImageBlacklistController.countByEntityType`，`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:194`；方法头行 `196`）
- **模块/用途**：`risk`；按实体类型统计：统计各实体类型的数量
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `ImageBlacklistController.countByEntityType`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:196`）
  - `ImageBlacklistServiceImpl.countByEntityType`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:91`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageBlacklistServiceImpl.countByEntityType`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 197 行）：`return ApiResponse.success(blacklistService.countByEntityType());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(blacklistService.countByEntityType());
```

`ImageBlacklistServiceImpl.countByEntityType`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:91`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageBlacklistServiceImpl.countByEntityType），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 60. `GET /api/risk/image-blacklist/stats/active` — 统计活跃黑名单：统计活跃的黑名单数量

- **接口标识**：`GET /api/risk/image-blacklist/stats/active`（Controller：`ImageBlacklistController.countActive`，`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:204`；方法头行 `206`）
- **模块/用途**：`risk`；统计活跃黑名单：统计活跃的黑名单数量
- **返回类型**：`ApiResponse<Long>`

**主要调用链**

- `ImageBlacklistController.countActive`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:206`）
  - `ImageBlacklistServiceImpl.countActive`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:96`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageBlacklistServiceImpl.countActive`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 207 行）：`return ApiResponse.success(blacklistService.countActive());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(blacklistService.countActive());
```

`ImageBlacklistServiceImpl.countActive`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:96`；方法体共 1 行）：

```java
        return 0L;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageBlacklistServiceImpl.countActive），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 61. `GET /api/risk/image-blacklist/stats/total` — 统计总数：统计黑名单记录总数

- **接口标识**：`GET /api/risk/image-blacklist/stats/total`（Controller：`ImageBlacklistController.countTotal`，`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:214`；方法头行 `216`）
- **模块/用途**：`risk`；统计总数：统计黑名单记录总数
- **返回类型**：`ApiResponse<Long>`

**主要调用链**

- `ImageBlacklistController.countTotal`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:216`）
  - `ImageBlacklistServiceImpl.countTotal`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:101`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageBlacklistServiceImpl.countTotal`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 217 行）：`return ApiResponse.success(blacklistService.countTotal());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(blacklistService.countTotal());
```

`ImageBlacklistServiceImpl.countTotal`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:101`；方法体共 1 行）：

```java
        return 0L;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageBlacklistServiceImpl.countTotal），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 62. `GET /api/risk/image-blacklist/stats/overview` — 统计概览：获取黑名单统计概览

- **接口标识**：`GET /api/risk/image-blacklist/stats/overview`（Controller：`ImageBlacklistController.getOverview`，`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:224`；方法头行 `226`）
- **模块/用途**：`risk`；统计概览：获取黑名单统计概览
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ImageBlacklistController.getOverview`（`src/main/java/com/petshop/controller/risk/ImageBlacklistController.java:226`）
  - `ImageBlacklistServiceImpl.countTotal`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:101`）
  - `ImageBlacklistServiceImpl.countActive`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:96`）
  - `ImageBlacklistServiceImpl.countByBlacklistType`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:81`）
  - `ImageBlacklistServiceImpl.countByStatus`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:86`）
  - `ImageBlacklistServiceImpl.countByEntityType`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:91`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ImageBlacklistServiceImpl.countTotal`、`ImageBlacklistServiceImpl.countActive`、`ImageBlacklistServiceImpl.countByBlacklistType`、`ImageBlacklistServiceImpl.countByStatus`、`ImageBlacklistServiceImpl.countByEntityType`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 233 行）：`return ApiResponse.success(overview);`
  - 组装/转换：`ImageBlacklistController.getOverview` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> overview = new HashMap<>();
        overview.put("total", blacklistService.countTotal());
        overview.put("active", blacklistService.countActive());
        overview.put("byBlacklistType", blacklistService.countByBlacklistType());
        overview.put("byStatus", blacklistService.countByStatus());
        overview.put("byEntityType", blacklistService.countByEntityType());
        return ApiResponse.success(overview);
```

`ImageBlacklistServiceImpl.countTotal`（`src/main/java/com/petshop/service/risk/impl/ImageBlacklistServiceImpl.java:101`；方法体共 1 行）：

```java
        return 0L;
```

> 另有 4 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ImageBlacklistServiceImpl.countTotal、ImageBlacklistServiceImpl.countActive、ImageBlacklistServiceImpl.countByBlacklistType、ImageBlacklistServiceImpl.countByStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 63. `POST /api/risk/price-baseline` — 创建价格基准：添加新的价格基准到基准库

- **接口标识**：`POST /api/risk/price-baseline`（Controller：`PriceBaselineController.create`，`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:42`；方法头行 `44`）
- **模块/用途**：`risk`；创建价格基准：添加新的价格基准到基准库
- **返回类型**：`ApiResponse<PriceBaselineDTO>`

**主要调用链**

- `PriceBaselineController.create`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:44`）
  - `PriceBaselineServiceImpl.create`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:18`）
  - `PriceBaselineController.convertToDTO`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:299`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceBaselineServiceImpl.create`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
- **关键分支条件**：
  - [分支] `PriceBaselineController.convertToDTO:300` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 47 行）：`return ApiResponse.success(convertToDTO(baseline));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        RiskPriceBaseline baseline = priceBaselineService.create(request);
        return ApiResponse.success(convertToDTO(baseline));
```

`PriceBaselineServiceImpl.create`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:18`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceBaselineServiceImpl.create），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 64. `PUT /api/risk/price-baseline/{id}` — 更新价格基准：修改现有价格基准信息

- **接口标识**：`PUT /api/risk/price-baseline/{id}`（Controller：`PriceBaselineController.update`，`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:54`；方法头行 `56`）
- **模块/用途**：`risk`；更新价格基准：修改现有价格基准信息
- **返回类型**：`ApiResponse<PriceBaselineDTO>`

**主要调用链**

- `PriceBaselineController.update`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:56`）
  - `PriceBaselineServiceImpl.update`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:23`）
  - `PriceBaselineController.convertToDTO`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:299`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceBaselineServiceImpl.update`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
- **关键分支条件**：
  - [分支] `PriceBaselineController.convertToDTO:300` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 61 行）：`return ApiResponse.success(convertToDTO(baseline));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        request.setId(id);
        RiskPriceBaseline baseline = priceBaselineService.update(request);
        return ApiResponse.success(convertToDTO(baseline));
```

`PriceBaselineServiceImpl.update`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:23`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceBaselineServiceImpl.update），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 65. `DELETE /api/risk/price-baseline/{id}` — 删除价格基准：从基准库中删除价格基准

- **接口标识**：`DELETE /api/risk/price-baseline/{id}`（Controller：`PriceBaselineController.delete`，`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:68`；方法头行 `70`）
- **模块/用途**：`risk`；删除价格基准：从基准库中删除价格基准
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PriceBaselineController.delete`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:70`）
  - `PriceBaselineServiceImpl.delete`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceBaselineServiceImpl.delete`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 73 行）：`return ApiResponse.success();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        priceBaselineService.delete(id);
        return ApiResponse.success();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceBaselineServiceImpl.delete），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 66. `POST /api/risk/price-baseline/batch` — 批量导入价格基准：批量添加价格基准到基准库

- **接口标识**：`POST /api/risk/price-baseline/batch`（Controller：`PriceBaselineController.batchImport`，`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:80`；方法头行 `82`）
- **模块/用途**：`risk`；批量导入价格基准：批量添加价格基准到基准库
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PriceBaselineController.batchImport`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:82`）
  - `PriceBaselineServiceImpl.batchImport`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceBaselineServiceImpl.batchImport`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Validated。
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
  - Controller 返回（第 85 行）：`return ApiResponse.success();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        priceBaselineService.batchImport(request);
        return ApiResponse.success();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceBaselineServiceImpl.batchImport），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 67. `POST /api/risk/price-baseline/batch-operation` — 批量操作：批量启用/禁用/删除价格基准

- **接口标识**：`POST /api/risk/price-baseline/batch-operation`（Controller：`PriceBaselineController.batchOperation`，`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:92`；方法头行 `94`）
- **模块/用途**：`risk`；批量操作：批量启用/禁用/删除价格基准
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PriceBaselineController.batchOperation`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:94`）
  - `PriceBaselineServiceImpl.batchOperation`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:38`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceBaselineServiceImpl.batchOperation`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Validated。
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
  - Controller 返回（第 97 行）：`return ApiResponse.success();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        priceBaselineService.batchOperation(request);
        return ApiResponse.success();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceBaselineServiceImpl.batchOperation），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 68. `GET /api/risk/price-baseline/{id}` — 查询价格基准详情：根据 ID 获取价格基准详细信息

- **接口标识**：`GET /api/risk/price-baseline/{id}`（Controller：`PriceBaselineController.getById`，`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:104`；方法头行 `106`）
- **模块/用途**：`risk`；查询价格基准详情：根据 ID 获取价格基准详细信息
- **返回类型**：`ApiResponse<PriceBaselineDTO>`

**主要调用链**

- `PriceBaselineController.getById`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:106`）
  - `PriceBaselineServiceImpl.getById`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:43`）
  - `PriceBaselineController.convertToDTO`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:299`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceBaselineServiceImpl.getById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `baseline == null` 时 → `return ApiResponse.error("价格基准不存在")`（PriceBaselineController.getById:109）。
- **关键分支条件**：
  - [拒绝/异常] `PriceBaselineController.getById:109` `baseline == null` → `return ApiResponse.error("价格基准不存在")`
  - [分支] `PriceBaselineController.convertToDTO:300` `entity == null` → `return null`
- **异常触发条件**：
  - `PriceBaselineController.getById:110` 错误返回：`return ApiResponse.error("价格基准不存在");`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 110 行）：`return ApiResponse.error("价格基准不存在");`
  - Controller 返回（第 112 行）：`return ApiResponse.success(convertToDTO(baseline));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        RiskPriceBaseline baseline = priceBaselineService.getById(id);
        if (baseline == null) {
            return ApiResponse.error("价格基准不存在");
        }
        return ApiResponse.success(convertToDTO(baseline));
```

`PriceBaselineServiceImpl.getById`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:43`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceBaselineServiceImpl.getById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 69. `GET /api/risk/price-baseline/page` — 分页查询价格基准：分页获取价格基准列表，支持关键字、分类、类型筛选

- **接口标识**：`GET /api/risk/price-baseline/page`（Controller：`PriceBaselineController.getPage`，`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:119`；方法头行 `121`）
- **模块/用途**：`risk`；分页查询价格基准：分页获取价格基准列表，支持关键字、分类、类型筛选
- **返回类型**：`ApiResponse<Page<PriceBaselineDTO>>`

**主要调用链**

- `PriceBaselineController.getPage`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:121`）
  - `PriceBaselineServiceImpl.getPage`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:48`）
  - `PriceBaselineController.convertToDTO`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:299`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceBaselineServiceImpl.getPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `PriceBaselineController.convertToDTO:300` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 142 行）：`return ApiResponse.success((Page<PriceBaselineDTO>) dtoPage);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        PriceBaselineRequest request = PriceBaselineRequest.builder()
                .pageNum(pageNum)
                .pageSize(pageSize)
                .productType(productType)
                .categoryId(categoryId)
                .baselineType(baselineType)
                .keyword(keyword)
                .status(status)
                .build();

        IPage<PriceBaselineDTO> dtoPage = priceBaselineService.getPage(request).convert(this::convertToDTO);

        return ApiResponse.success((Page<PriceBaselineDTO>) dtoPage);
```

`PriceBaselineServiceImpl.getPage`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:48`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceBaselineServiceImpl.getPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 70. `GET /api/risk/price-baseline/product-type` — 按商品类型查询：根据商品类型和基准类型获取价格基准

- **接口标识**：`GET /api/risk/price-baseline/product-type`（Controller：`PriceBaselineController.getByProductType`，`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:149`；方法头行 `151`）
- **模块/用途**：`risk`；按商品类型查询：根据商品类型和基准类型获取价格基准
- **返回类型**：`ApiResponse<PriceBaselineDTO>`

**主要调用链**

- `PriceBaselineController.getByProductType`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:151`）
  - `PriceBaselineServiceImpl.getByProductType`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:53`）
  - `PriceBaselineController.convertToDTO`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:299`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceBaselineServiceImpl.getByProductType`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `baseline == null` 时 → `return ApiResponse.error("价格基准不存在")`（PriceBaselineController.getByProductType:155）。
- **关键分支条件**：
  - [拒绝/异常] `PriceBaselineController.getByProductType:155` `baseline == null` → `return ApiResponse.error("价格基准不存在")`
  - [分支] `PriceBaselineController.convertToDTO:300` `entity == null` → `return null`
- **异常触发条件**：
  - `PriceBaselineController.getByProductType:156` 错误返回：`return ApiResponse.error("价格基准不存在");`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 156 行）：`return ApiResponse.error("价格基准不存在");`
  - Controller 返回（第 158 行）：`return ApiResponse.success(convertToDTO(baseline));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        RiskPriceBaseline baseline = priceBaselineService.getByProductType(productType, baselineType);
        if (baseline == null) {
            return ApiResponse.error("价格基准不存在");
        }
        return ApiResponse.success(convertToDTO(baseline));
```

`PriceBaselineServiceImpl.getByProductType`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:53`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceBaselineServiceImpl.getByProductType），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 71. `GET /api/risk/price-baseline/enabled` — 获取启用的价格基准：获取所有已启用的价格基准列表

- **接口标识**：`GET /api/risk/price-baseline/enabled`（Controller：`PriceBaselineController.getAllEnabled`，`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:165`；方法头行 `167`）
- **模块/用途**：`risk`；获取启用的价格基准：获取所有已启用的价格基准列表
- **返回类型**：`ApiResponse<List<PriceBaselineDTO>>`

**主要调用链**

- `PriceBaselineController.getAllEnabled`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:167`）
  - `PriceBaselineServiceImpl.getAllEnabled`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:63`）
  - `PriceBaselineController.convertToDTO`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:299`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceBaselineServiceImpl.getAllEnabled`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `PriceBaselineController.convertToDTO:300` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 172 行）：`return ApiResponse.success(dtos);`
  - 组装/转换：`PriceBaselineController.getAllEnabled` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskPriceBaseline> baselines = priceBaselineService.getAllEnabled();
        List<PriceBaselineDTO> dtos = baselines.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
```

`PriceBaselineServiceImpl.getAllEnabled`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:63`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceBaselineServiceImpl.getAllEnabled），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 72. `GET /api/risk/price-baseline/product-type/{productType}` — 按商品类型查询列表：根据商品类型获取价格基准列表

- **接口标识**：`GET /api/risk/price-baseline/product-type/{productType}`（Controller：`PriceBaselineController.getByProductType`，`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:179`；方法头行 `181`）
- **模块/用途**：`risk`；按商品类型查询列表：根据商品类型获取价格基准列表
- **返回类型**：`ApiResponse<List<PriceBaselineDTO>>`

**主要调用链**

- `PriceBaselineController.getByProductType`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:181`）
  - `PriceBaselineServiceImpl.getByProductType`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:68`）
  - `PriceBaselineController.convertToDTO`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:299`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceBaselineServiceImpl.getByProductType`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `PriceBaselineController.convertToDTO:300` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 187 行）：`return ApiResponse.success(dtos);`
  - 组装/转换：`PriceBaselineController.getByProductType` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskPriceBaseline> baselines = priceBaselineService.getByProductType(productType);
        List<PriceBaselineDTO> dtos = baselines.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
```

`PriceBaselineServiceImpl.getByProductType`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:68`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceBaselineServiceImpl.getByProductType），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 73. `GET /api/risk/price-baseline/search` — 搜索价格基准：根据关键词搜索价格基准

- **接口标识**：`GET /api/risk/price-baseline/search`（Controller：`PriceBaselineController.searchByKeyword`，`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:194`；方法头行 `196`）
- **模块/用途**：`risk`；搜索价格基准：根据关键词搜索价格基准
- **返回类型**：`ApiResponse<List<PriceBaselineDTO>>`

**主要调用链**

- `PriceBaselineController.searchByKeyword`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:196`）
  - `PriceBaselineServiceImpl.searchByKeyword`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:73`）
  - `PriceBaselineController.convertToDTO`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:299`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceBaselineServiceImpl.searchByKeyword`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `PriceBaselineController.convertToDTO:300` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 202 行）：`return ApiResponse.success(dtos);`
  - 组装/转换：`PriceBaselineController.searchByKeyword` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskPriceBaseline> baselines = priceBaselineService.searchByKeyword(keyword);
        List<PriceBaselineDTO> dtos = baselines.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
```

`PriceBaselineServiceImpl.searchByKeyword`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:73`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceBaselineServiceImpl.searchByKeyword），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 74. `GET /api/risk/price-baseline/stats/product-type` — 按商品类型统计：统计各商品类型的价格基准数量

- **接口标识**：`GET /api/risk/price-baseline/stats/product-type`（Controller：`PriceBaselineController.countByProductType`，`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:209`；方法头行 `211`）
- **模块/用途**：`risk`；按商品类型统计：统计各商品类型的价格基准数量
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `PriceBaselineController.countByProductType`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:211`）
  - `PriceBaselineServiceImpl.countByProductType`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:78`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceBaselineServiceImpl.countByProductType`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 212 行）：`return ApiResponse.success(priceBaselineService.countByProductType());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(priceBaselineService.countByProductType());
```

`PriceBaselineServiceImpl.countByProductType`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:78`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceBaselineServiceImpl.countByProductType），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 75. `GET /api/risk/price-baseline/stats/status` — 按状态统计：统计各状态的价格基准数量

- **接口标识**：`GET /api/risk/price-baseline/stats/status`（Controller：`PriceBaselineController.countByStatus`，`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:219`；方法头行 `221`）
- **模块/用途**：`risk`；按状态统计：统计各状态的价格基准数量
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `PriceBaselineController.countByStatus`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:221`）
  - `PriceBaselineServiceImpl.countByStatus`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:83`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceBaselineServiceImpl.countByStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 222 行）：`return ApiResponse.success(priceBaselineService.countByStatus());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(priceBaselineService.countByStatus());
```

`PriceBaselineServiceImpl.countByStatus`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:83`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceBaselineServiceImpl.countByStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 76. `GET /api/risk/price-baseline/stats/baseline-type` — 按基准类型统计：统计各基准类型的数量

- **接口标识**：`GET /api/risk/price-baseline/stats/baseline-type`（Controller：`PriceBaselineController.countByBaselineType`，`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:229`；方法头行 `231`）
- **模块/用途**：`risk`；按基准类型统计：统计各基准类型的数量
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `PriceBaselineController.countByBaselineType`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:231`）
  - `PriceBaselineServiceImpl.countByBaselineType`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:88`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceBaselineServiceImpl.countByBaselineType`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 232 行）：`return ApiResponse.success(priceBaselineService.countByBaselineType());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(priceBaselineService.countByBaselineType());
```

`PriceBaselineServiceImpl.countByBaselineType`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:88`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceBaselineServiceImpl.countByBaselineType），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 77. `GET /api/risk/price-baseline/stats/data-source` — 按数据来源统计：统计各数据来源的数量

- **接口标识**：`GET /api/risk/price-baseline/stats/data-source`（Controller：`PriceBaselineController.countByDataSource`，`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:239`；方法头行 `241`）
- **模块/用途**：`risk`；按数据来源统计：统计各数据来源的数量
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `PriceBaselineController.countByDataSource`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:241`）
  - `PriceBaselineServiceImpl.countByDataSource`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:93`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceBaselineServiceImpl.countByDataSource`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 242 行）：`return ApiResponse.success(priceBaselineService.countByDataSource());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(priceBaselineService.countByDataSource());
```

`PriceBaselineServiceImpl.countByDataSource`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:93`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceBaselineServiceImpl.countByDataSource），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 78. `GET /api/risk/price-baseline/price-range` — 获取价格范围：获取指定商品类型的价格范围信息

- **接口标识**：`GET /api/risk/price-baseline/price-range`（Controller：`PriceBaselineController.getPriceRange`，`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:249`；方法头行 `251`）
- **模块/用途**：`risk`；获取价格范围：获取指定商品类型的价格范围信息
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `PriceBaselineController.getPriceRange`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:251`）
  - `PriceBaselineServiceImpl.getPriceRange`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:98`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceBaselineServiceImpl.getPriceRange`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 253 行）：`return ApiResponse.success(priceBaselineService.getPriceRange(productType));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(priceBaselineService.getPriceRange(productType));
```

`PriceBaselineServiceImpl.getPriceRange`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:98`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceBaselineServiceImpl.getPriceRange），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 79. `POST /api/risk/price-baseline/check` — 检测价格异常：检测指定价格是否异常

- **接口标识**：`POST /api/risk/price-baseline/check`（Controller：`PriceBaselineController.checkPriceAbnormal`，`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:260`；方法头行 `262`）
- **模块/用途**：`risk`；检测价格异常：检测指定价格是否异常
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `PriceBaselineController.checkPriceAbnormal`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:262`）
  - `PriceBaselineServiceImpl.checkPriceAbnormal`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:108`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceBaselineServiceImpl.checkPriceAbnormal`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 265 行）：`return ApiResponse.success(priceBaselineService.checkPriceAbnormal(productType, price));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(priceBaselineService.checkPriceAbnormal(productType, price));
```

`PriceBaselineServiceImpl.checkPriceAbnormal`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:108`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceBaselineServiceImpl.checkPriceAbnormal），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 80. `GET /api/risk/price-baseline/baseline-price` — 获取基准价格：获取指定商品类型的基准价格

- **接口标识**：`GET /api/risk/price-baseline/baseline-price`（Controller：`PriceBaselineController.getBaselinePrice`，`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:272`；方法头行 `274`）
- **模块/用途**：`risk`；获取基准价格：获取指定商品类型的基准价格
- **返回类型**：`ApiResponse<BigDecimal>`

**主要调用链**

- `PriceBaselineController.getBaselinePrice`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:274`）
  - `PriceBaselineServiceImpl.getBaselinePrice`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:113`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceBaselineServiceImpl.getBaselinePrice`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `baselinePrice == null` 时 → `return ApiResponse.error("价格基准不存在")`（PriceBaselineController.getBaselinePrice:277）。
- **关键分支条件**：
  - [拒绝/异常] `PriceBaselineController.getBaselinePrice:277` `baselinePrice == null` → `return ApiResponse.error("价格基准不存在")`
- **异常触发条件**：
  - `PriceBaselineController.getBaselinePrice:278` 错误返回：`return ApiResponse.error("价格基准不存在");`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 278 行）：`return ApiResponse.error("价格基准不存在");`
  - Controller 返回（第 280 行）：`return ApiResponse.success(baselinePrice);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        BigDecimal baselinePrice = priceBaselineService.getBaselinePrice(productType);
        if (baselinePrice == null) {
            return ApiResponse.error("价格基准不存在");
        }
        return ApiResponse.success(baselinePrice);
```

`PriceBaselineServiceImpl.getBaselinePrice`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:113`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceBaselineServiceImpl.getBaselinePrice），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 81. `PUT /api/risk/price-baseline/{id}/status` — 切换状态：启用或禁用价格基准

- **接口标识**：`PUT /api/risk/price-baseline/{id}/status`（Controller：`PriceBaselineController.toggleStatus`，`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:287`；方法头行 `289`）
- **模块/用途**：`risk`；切换状态：启用或禁用价格基准
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PriceBaselineController.toggleStatus`（`src/main/java/com/petshop/controller/risk/PriceBaselineController.java:289`）
  - `PriceBaselineServiceImpl.toggleStatus`（`src/main/java/com/petshop/service/risk/impl/PriceBaselineServiceImpl.java:103`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceBaselineServiceImpl.toggleStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 293 行）：`return ApiResponse.success();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        priceBaselineService.toggleStatus(id, enabled);
        return ApiResponse.success();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceBaselineServiceImpl.toggleStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 82. `GET /api/risk/price-monitor/{id}` — 查询监控记录详情：根据 ID 获取价格监控记录详细信息

- **接口标识**：`GET /api/risk/price-monitor/{id}`（Controller：`PriceMonitorController.getById`，`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:41`；方法头行 `43`）
- **模块/用途**：`risk`；查询监控记录详情：根据 ID 获取价格监控记录详细信息
- **返回类型**：`ApiResponse<PriceMonitorDTO>`

**主要调用链**

- `PriceMonitorController.getById`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:43`）
  - `PriceMonitorServiceImpl.getById`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:18`）
  - `PriceMonitorController.convertToDTO`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:380`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceMonitorServiceImpl.getById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `monitor == null` 时 → `return ApiResponse.error("监控记录不存在")`（PriceMonitorController.getById:46）。
- **关键分支条件**：
  - [拒绝/异常] `PriceMonitorController.getById:46` `monitor == null` → `return ApiResponse.error("监控记录不存在")`
  - [分支] `PriceMonitorController.convertToDTO:381` `entity == null` → `return null`
- **异常触发条件**：
  - `PriceMonitorController.getById:47` 错误返回：`return ApiResponse.error("监控记录不存在");`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 47 行）：`return ApiResponse.error("监控记录不存在");`
  - Controller 返回（第 49 行）：`return ApiResponse.success(convertToDTO(monitor));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        RiskPriceMonitor monitor = priceMonitorService.getById(id);
        if (monitor == null) {
            return ApiResponse.error("监控记录不存在");
        }
        return ApiResponse.success(convertToDTO(monitor));
```

`PriceMonitorServiceImpl.getById`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:18`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceMonitorServiceImpl.getById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 83. `GET /api/risk/price-monitor/page` — 分页查询监控记录：分页获取价格监控记录列表，支持多维度筛选

- **接口标识**：`GET /api/risk/price-monitor/page`（Controller：`PriceMonitorController.getPage`，`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:56`；方法头行 `58`）
- **模块/用途**：`risk`；分页查询监控记录：分页获取价格监控记录列表，支持多维度筛选
- **返回类型**：`ApiResponse<Page<PriceMonitorDTO>>`

**主要调用链**

- `PriceMonitorController.getPage`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:58`）
  - `PriceMonitorServiceImpl.getPage`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:23`）
  - `PriceMonitorController.convertToDTO`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:380`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceMonitorServiceImpl.getPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `PriceMonitorController.convertToDTO:381` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 93 行）：`return ApiResponse.success(dtoPage);`
  - 组装/转换：`PriceMonitorController.getPage` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        PriceMonitorRequest request = PriceMonitorRequest.builder()
                .pageNum(pageNum)
                .pageSize(pageSize)
                .productId(productId)
                .merchantId(merchantId)
                .abnormalType(abnormalType)
                .abnormalLevel(abnormalLevel)
                .status(status)
                .autoBlocked(autoBlocked)
                .startTime(startTime)
                .endTime(endTime)
                .keyword(keyword)
                .build();

        com.baomidou.mybatisplus.extension.plugins.pagination.Page<RiskPriceMonitor> page = priceMonitorService.getPage(request);
        java.util.List<PriceMonitorDTO> dtoList = page.getRecords().stream()
                .map(this::convertToDTO)
                .collect(java.util.stream.Collectors.toList());
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<PriceMonitorDTO> dtoPage =
                new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(page.getCurrent(), page.getSize(), page.getTotal());
        dtoPage.setRecords(dtoList);

        return ApiResponse.success(dtoPage);
```

`PriceMonitorServiceImpl.getPage`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:23`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceMonitorServiceImpl.getPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 84. `GET /api/risk/price-monitor/product/{productId}` — 按商品查询：根据商品 ID 获取监控记录列表

- **接口标识**：`GET /api/risk/price-monitor/product/{productId}`（Controller：`PriceMonitorController.getByProductId`，`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:100`；方法头行 `102`）
- **模块/用途**：`risk`；按商品查询：根据商品 ID 获取监控记录列表
- **返回类型**：`ApiResponse<List<PriceMonitorDTO>>`

**主要调用链**

- `PriceMonitorController.getByProductId`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:102`）
  - `PriceMonitorServiceImpl.getByProductId`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:28`）
  - `PriceMonitorController.convertToDTO`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:380`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceMonitorServiceImpl.getByProductId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `PriceMonitorController.convertToDTO:381` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 108 行）：`return ApiResponse.success(dtos);`
  - 组装/转换：`PriceMonitorController.getByProductId` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskPriceMonitor> monitors = priceMonitorService.getByProductId(productId);
        List<PriceMonitorDTO> dtos = monitors.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
```

`PriceMonitorServiceImpl.getByProductId`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:28`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceMonitorServiceImpl.getByProductId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 85. `GET /api/risk/price-monitor/merchant/{merchantId}` — 按商家查询：根据商家 ID 获取监控记录列表

- **接口标识**：`GET /api/risk/price-monitor/merchant/{merchantId}`（Controller：`PriceMonitorController.getByMerchantId`，`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:115`；方法头行 `117`）
- **模块/用途**：`risk`；按商家查询：根据商家 ID 获取监控记录列表
- **返回类型**：`ApiResponse<List<PriceMonitorDTO>>`

**主要调用链**

- `PriceMonitorController.getByMerchantId`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:117`）
  - `PriceMonitorServiceImpl.getByMerchantId`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:33`）
  - `PriceMonitorController.convertToDTO`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:380`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceMonitorServiceImpl.getByMerchantId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `PriceMonitorController.convertToDTO:381` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 123 行）：`return ApiResponse.success(dtos);`
  - 组装/转换：`PriceMonitorController.getByMerchantId` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskPriceMonitor> monitors = priceMonitorService.getByMerchantId(merchantId);
        List<PriceMonitorDTO> dtos = monitors.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
```

`PriceMonitorServiceImpl.getByMerchantId`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:33`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceMonitorServiceImpl.getByMerchantId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 86. `GET /api/risk/price-monitor/pending` — 待处理记录：获取所有待处理的价格监控记录

- **接口标识**：`GET /api/risk/price-monitor/pending`（Controller：`PriceMonitorController.getPendingRecords`，`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:130`；方法头行 `132`）
- **模块/用途**：`risk`；待处理记录：获取所有待处理的价格监控记录
- **返回类型**：`ApiResponse<List<PriceMonitorDTO>>`

**主要调用链**

- `PriceMonitorController.getPendingRecords`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:132`）
  - `PriceMonitorServiceImpl.getPendingRecords`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:38`）
  - `PriceMonitorController.convertToDTO`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:380`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceMonitorServiceImpl.getPendingRecords`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `PriceMonitorController.convertToDTO:381` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 137 行）：`return ApiResponse.success(dtos);`
  - 组装/转换：`PriceMonitorController.getPendingRecords` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskPriceMonitor> monitors = priceMonitorService.getPendingRecords();
        List<PriceMonitorDTO> dtos = monitors.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
```

`PriceMonitorServiceImpl.getPendingRecords`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:38`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceMonitorServiceImpl.getPendingRecords），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 87. `GET /api/risk/price-monitor/auto-blocked` — 自动拦截记录：获取所有自动拦截的价格监控记录

- **接口标识**：`GET /api/risk/price-monitor/auto-blocked`（Controller：`PriceMonitorController.getAutoBlockedRecords`，`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:144`；方法头行 `146`）
- **模块/用途**：`risk`；自动拦截记录：获取所有自动拦截的价格监控记录
- **返回类型**：`ApiResponse<List<PriceMonitorDTO>>`

**主要调用链**

- `PriceMonitorController.getAutoBlockedRecords`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:146`）
  - `PriceMonitorServiceImpl.getAutoBlockedRecords`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:43`）
  - `PriceMonitorController.convertToDTO`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:380`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceMonitorServiceImpl.getAutoBlockedRecords`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `PriceMonitorController.convertToDTO:381` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 151 行）：`return ApiResponse.success(dtos);`
  - 组装/转换：`PriceMonitorController.getAutoBlockedRecords` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskPriceMonitor> monitors = priceMonitorService.getAutoBlockedRecords();
        List<PriceMonitorDTO> dtos = monitors.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
```

`PriceMonitorServiceImpl.getAutoBlockedRecords`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:43`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceMonitorServiceImpl.getAutoBlockedRecords），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 88. `GET /api/risk/price-monitor/critical` — 危急级别记录：获取所有危急级别的价格监控记录

- **接口标识**：`GET /api/risk/price-monitor/critical`（Controller：`PriceMonitorController.getCriticalRecords`，`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:158`；方法头行 `160`）
- **模块/用途**：`risk`；危急级别记录：获取所有危急级别的价格监控记录
- **返回类型**：`ApiResponse<List<PriceMonitorDTO>>`

**主要调用链**

- `PriceMonitorController.getCriticalRecords`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:160`）
  - `PriceMonitorServiceImpl.getCriticalRecords`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:48`）
  - `PriceMonitorController.convertToDTO`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:380`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceMonitorServiceImpl.getCriticalRecords`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `PriceMonitorController.convertToDTO:381` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 165 行）：`return ApiResponse.success(dtos);`
  - 组装/转换：`PriceMonitorController.getCriticalRecords` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskPriceMonitor> monitors = priceMonitorService.getCriticalRecords();
        List<PriceMonitorDTO> dtos = monitors.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
```

`PriceMonitorServiceImpl.getCriticalRecords`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:48`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceMonitorServiceImpl.getCriticalRecords），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 89. `PUT /api/risk/price-monitor/{id}/handle` — 处理监控记录：处理价格监控记录（批准/调整/移除/忽略）

- **接口标识**：`PUT /api/risk/price-monitor/{id}/handle`（Controller：`PriceMonitorController.handleRecord`，`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:172`；方法头行 `174`）
- **模块/用途**：`risk`；处理监控记录：处理价格监控记录（批准/调整/移除/忽略）
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PriceMonitorController.handleRecord`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:174`）
  - `PriceMonitorServiceImpl.handleRecord`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:53`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceMonitorServiceImpl.handleRecord`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Validated。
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
  - Controller 返回（第 179 行）：`return ApiResponse.success();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        request.setId(id);
        priceMonitorService.handleRecord(request);
        return ApiResponse.success();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceMonitorServiceImpl.handleRecord），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 90. `POST /api/risk/price-monitor/batch-operation` — 批量操作：批量处理价格监控记录

- **接口标识**：`POST /api/risk/price-monitor/batch-operation`（Controller：`PriceMonitorController.batchOperation`，`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:186`；方法头行 `188`）
- **模块/用途**：`risk`；批量操作：批量处理价格监控记录
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PriceMonitorController.batchOperation`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:188`）
  - `PriceMonitorServiceImpl.batchOperation`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:58`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceMonitorServiceImpl.batchOperation`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Validated。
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
  - Controller 返回（第 191 行）：`return ApiResponse.success();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        priceMonitorService.batchOperation(request);
        return ApiResponse.success();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceMonitorServiceImpl.batchOperation），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 91. `POST /api/risk/price-monitor/detect` — 检测商品价格：检测商品价格是否异常，自动创建监控记录

- **接口标识**：`POST /api/risk/price-monitor/detect`（Controller：`PriceMonitorController.detectPrice`，`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:198`；方法头行 `200`）
- **模块/用途**：`risk`；检测商品价格：检测商品价格是否异常，自动创建监控记录
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `PriceMonitorController.detectPrice`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:200`）
  - `PriceMonitorServiceImpl.detectPrice`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:63`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceMonitorServiceImpl.detectPrice`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 209 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = priceMonitorService.detectPrice(
                productId, merchantId, productName, price, productType);
        return ApiResponse.success(result);
```

`PriceMonitorServiceImpl.detectPrice`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:63`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceMonitorServiceImpl.detectPrice），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 92. `POST /api/risk/price-monitor/check-too-low` — 检测异常低价：检测价格是否低于基准价一定比例

- **接口标识**：`POST /api/risk/price-monitor/check-too-low`（Controller：`PriceMonitorController.checkTooLowPrice`，`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:216`；方法头行 `218`）
- **模块/用途**：`risk`；检测异常低价：检测价格是否低于基准价一定比例
- **返回类型**：`ApiResponse<Map<String, Boolean>>`

**主要调用链**

- `PriceMonitorController.checkTooLowPrice`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:218`）
  - `PriceMonitorServiceImpl.isTooLowPrice`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:72`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceMonitorServiceImpl.isTooLowPrice`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 225 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean isTooLow = priceMonitorService.isTooLowPrice(price, baselinePrice, threshold);
        Map<String, Boolean> result = Map.of("isTooLow", isTooLow);
        return ApiResponse.success(result);
```

`PriceMonitorServiceImpl.isTooLowPrice`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:72`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceMonitorServiceImpl.isTooLowPrice），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 93. `POST /api/risk/price-monitor/check-too-high` — 检测异常高价：检测价格是否高于基准价一定比例

- **接口标识**：`POST /api/risk/price-monitor/check-too-high`（Controller：`PriceMonitorController.checkTooHighPrice`，`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:232`；方法头行 `234`）
- **模块/用途**：`risk`；检测异常高价：检测价格是否高于基准价一定比例
- **返回类型**：`ApiResponse<Map<String, Boolean>>`

**主要调用链**

- `PriceMonitorController.checkTooHighPrice`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:234`）
  - `PriceMonitorServiceImpl.isTooHighPrice`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:77`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceMonitorServiceImpl.isTooHighPrice`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 241 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean isTooHigh = priceMonitorService.isTooHighPrice(price, baselinePrice, threshold);
        Map<String, Boolean> result = Map.of("isTooHigh", isTooHigh);
        return ApiResponse.success(result);
```

`PriceMonitorServiceImpl.isTooHighPrice`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:77`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceMonitorServiceImpl.isTooHighPrice），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 94. `POST /api/risk/price-monitor/check-flash-sale` — 检测 1 元秒杀：检测是否为 1 元活体秒杀

- **接口标识**：`POST /api/risk/price-monitor/check-flash-sale`（Controller：`PriceMonitorController.checkFlashSale`，`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:248`；方法头行 `250`）
- **模块/用途**：`risk`；检测 1 元秒杀：检测是否为 1 元活体秒杀
- **返回类型**：`ApiResponse<Map<String, Boolean>>`

**主要调用链**

- `PriceMonitorController.checkFlashSale`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:250`）
  - `PriceMonitorServiceImpl.isFlashSale`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:82`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceMonitorServiceImpl.isFlashSale`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 256 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean isFlashSale = priceMonitorService.isFlashSale(price, productType);
        Map<String, Boolean> result = Map.of("isFlashSale", isFlashSale);
        return ApiResponse.success(result);
```

`PriceMonitorServiceImpl.isFlashSale`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:82`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceMonitorServiceImpl.isFlashSale），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 95. `GET /api/risk/price-monitor/stats/abnormal-level` — 按异常级别统计：统计各异常级别的监控记录数量

- **接口标识**：`GET /api/risk/price-monitor/stats/abnormal-level`（Controller：`PriceMonitorController.countByAbnormalLevel`，`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:263`；方法头行 `265`）
- **模块/用途**：`risk`；按异常级别统计：统计各异常级别的监控记录数量
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `PriceMonitorController.countByAbnormalLevel`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:265`）
  - `PriceMonitorServiceImpl.countByAbnormalLevel`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:104`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceMonitorServiceImpl.countByAbnormalLevel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 266 行）：`return ApiResponse.success(priceMonitorService.countByAbnormalLevel());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(priceMonitorService.countByAbnormalLevel());
```

`PriceMonitorServiceImpl.countByAbnormalLevel`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:104`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceMonitorServiceImpl.countByAbnormalLevel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 96. `GET /api/risk/price-monitor/stats/abnormal-type` — 按异常类型统计：统计各异常类型的监控记录数量

- **接口标识**：`GET /api/risk/price-monitor/stats/abnormal-type`（Controller：`PriceMonitorController.countByAbnormalType`，`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:273`；方法头行 `275`）
- **模块/用途**：`risk`；按异常类型统计：统计各异常类型的监控记录数量
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `PriceMonitorController.countByAbnormalType`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:275`）
  - `PriceMonitorServiceImpl.countByAbnormalType`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:109`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceMonitorServiceImpl.countByAbnormalType`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 276 行）：`return ApiResponse.success(priceMonitorService.countByAbnormalType());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(priceMonitorService.countByAbnormalType());
```

`PriceMonitorServiceImpl.countByAbnormalType`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:109`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceMonitorServiceImpl.countByAbnormalType），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 97. `GET /api/risk/price-monitor/stats/status` — 按状态统计：统计各状态的监控记录数量

- **接口标识**：`GET /api/risk/price-monitor/stats/status`（Controller：`PriceMonitorController.countByStatus`，`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:283`；方法头行 `285`）
- **模块/用途**：`risk`；按状态统计：统计各状态的监控记录数量
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `PriceMonitorController.countByStatus`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:285`）
  - `PriceMonitorServiceImpl.countByStatus`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:114`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceMonitorServiceImpl.countByStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 286 行）：`return ApiResponse.success(priceMonitorService.countByStatus());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(priceMonitorService.countByStatus());
```

`PriceMonitorServiceImpl.countByStatus`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:114`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceMonitorServiceImpl.countByStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 98. `GET /api/risk/price-monitor/stats/merchant` — 按商家统计：统计各商家的异常价格数量

- **接口标识**：`GET /api/risk/price-monitor/stats/merchant`（Controller：`PriceMonitorController.countByMerchant`，`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:293`；方法头行 `295`）
- **模块/用途**：`risk`；按商家统计：统计各商家的异常价格数量
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `PriceMonitorController.countByMerchant`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:295`）
  - `PriceMonitorServiceImpl.countByMerchant`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:119`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceMonitorServiceImpl.countByMerchant`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 297 行）：`return ApiResponse.success(priceMonitorService.countByMerchant(days));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(priceMonitorService.countByMerchant(days));
```

`PriceMonitorServiceImpl.countByMerchant`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:119`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceMonitorServiceImpl.countByMerchant），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 99. `GET /api/risk/price-monitor/top-deviation` — 价格偏差 TOP 榜：查询价格偏差率最高的监控记录

- **接口标识**：`GET /api/risk/price-monitor/top-deviation`（Controller：`PriceMonitorController.getTopDeviationRecords`，`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:304`；方法头行 `306`）
- **模块/用途**：`risk`；价格偏差 TOP 榜：查询价格偏差率最高的监控记录
- **返回类型**：`ApiResponse<List<PriceMonitorDTO>>`

**主要调用链**

- `PriceMonitorController.getTopDeviationRecords`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:306`）
  - `PriceMonitorServiceImpl.getTopDeviationRecords`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:124`）
  - `PriceMonitorController.convertToDTO`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:380`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceMonitorServiceImpl.getTopDeviationRecords`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `PriceMonitorController.convertToDTO:381` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 312 行）：`return ApiResponse.success(dtos);`
  - 组装/转换：`PriceMonitorController.getTopDeviationRecords` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskPriceMonitor> monitors = priceMonitorService.getTopDeviationRecords(limit);
        List<PriceMonitorDTO> dtos = monitors.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
```

`PriceMonitorServiceImpl.getTopDeviationRecords`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:124`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceMonitorServiceImpl.getTopDeviationRecords），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 100. `GET /api/risk/price-monitor/flash-sale` — 1 元秒杀记录：查询所有 1 元秒杀的监控记录

- **接口标识**：`GET /api/risk/price-monitor/flash-sale`（Controller：`PriceMonitorController.getFlashSaleRecords`，`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:319`；方法头行 `321`）
- **模块/用途**：`risk`；1 元秒杀记录：查询所有 1 元秒杀的监控记录
- **返回类型**：`ApiResponse<List<PriceMonitorDTO>>`

**主要调用链**

- `PriceMonitorController.getFlashSaleRecords`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:321`）
  - `PriceMonitorServiceImpl.getFlashSaleRecords`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:129`）
  - `PriceMonitorController.convertToDTO`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:380`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceMonitorServiceImpl.getFlashSaleRecords`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `PriceMonitorController.convertToDTO:381` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 326 行）：`return ApiResponse.success(dtos);`
  - 组装/转换：`PriceMonitorController.getFlashSaleRecords` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskPriceMonitor> monitors = priceMonitorService.getFlashSaleRecords();
        List<PriceMonitorDTO> dtos = monitors.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
```

`PriceMonitorServiceImpl.getFlashSaleRecords`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:129`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceMonitorServiceImpl.getFlashSaleRecords），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 101. `GET /api/risk/price-monitor/price-fraud` — 价格欺诈记录：查询所有价格欺诈的监控记录

- **接口标识**：`GET /api/risk/price-monitor/price-fraud`（Controller：`PriceMonitorController.getPriceFraudRecords`，`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:333`；方法头行 `335`）
- **模块/用途**：`risk`；价格欺诈记录：查询所有价格欺诈的监控记录
- **返回类型**：`ApiResponse<List<PriceMonitorDTO>>`

**主要调用链**

- `PriceMonitorController.getPriceFraudRecords`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:335`）
  - `PriceMonitorServiceImpl.getPriceFraudRecords`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:134`）
  - `PriceMonitorController.convertToDTO`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:380`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceMonitorServiceImpl.getPriceFraudRecords`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `PriceMonitorController.convertToDTO:381` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 340 行）：`return ApiResponse.success(dtos);`
  - 组装/转换：`PriceMonitorController.getPriceFraudRecords` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskPriceMonitor> monitors = priceMonitorService.getPriceFraudRecords();
        List<PriceMonitorDTO> dtos = monitors.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
```

`PriceMonitorServiceImpl.getPriceFraudRecords`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:134`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceMonitorServiceImpl.getPriceFraudRecords），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 102. `GET /api/risk/price-monitor/stats/today/records` — 今日新增统计：统计今日新增的价格监控记录数量

- **接口标识**：`GET /api/risk/price-monitor/stats/today/records`（Controller：`PriceMonitorController.countTodayRecords`，`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:347`；方法头行 `349`）
- **模块/用途**：`risk`；今日新增统计：统计今日新增的价格监控记录数量
- **返回类型**：`ApiResponse<Long>`

**主要调用链**

- `PriceMonitorController.countTodayRecords`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:349`）
  - `PriceMonitorServiceImpl.countTodayRecords`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:139`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceMonitorServiceImpl.countTodayRecords`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 350 行）：`return ApiResponse.success(priceMonitorService.countTodayRecords());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(priceMonitorService.countTodayRecords());
```

`PriceMonitorServiceImpl.countTodayRecords`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:139`；方法体共 1 行）：

```java
        return 0L;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceMonitorServiceImpl.countTodayRecords），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 103. `GET /api/risk/price-monitor/stats/today/blocked` — 今日拦截统计：统计今日自动拦截的价格监控记录数量

- **接口标识**：`GET /api/risk/price-monitor/stats/today/blocked`（Controller：`PriceMonitorController.countTodayBlocked`，`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:357`；方法头行 `359`）
- **模块/用途**：`risk`；今日拦截统计：统计今日自动拦截的价格监控记录数量
- **返回类型**：`ApiResponse<Long>`

**主要调用链**

- `PriceMonitorController.countTodayBlocked`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:359`）
  - `PriceMonitorServiceImpl.countTodayBlocked`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:144`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceMonitorServiceImpl.countTodayBlocked`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 360 行）：`return ApiResponse.success(priceMonitorService.countTodayBlocked());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(priceMonitorService.countTodayBlocked());
```

`PriceMonitorServiceImpl.countTodayBlocked`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:144`；方法体共 1 行）：

```java
        return 0L;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceMonitorServiceImpl.countTodayBlocked），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 104. `GET /api/risk/price-monitor/calculate-deviation` — 计算价格偏差率：计算当前价格相对基准价格的偏差率

- **接口标识**：`GET /api/risk/price-monitor/calculate-deviation`（Controller：`PriceMonitorController.calculatePriceDeviation`，`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:367`；方法头行 `369`）
- **模块/用途**：`risk`；计算价格偏差率：计算当前价格相对基准价格的偏差率
- **返回类型**：`ApiResponse<BigDecimal>`

**主要调用链**

- `PriceMonitorController.calculatePriceDeviation`（`src/main/java/com/petshop/controller/risk/PriceMonitorController.java:369`）
  - `PriceMonitorServiceImpl.calculatePriceDeviation`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:149`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PriceMonitorServiceImpl.calculatePriceDeviation`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 374 行）：`return ApiResponse.success(deviation);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        BigDecimal deviation = priceMonitorService.calculatePriceDeviation(currentPrice, baselinePrice);
        return ApiResponse.success(deviation);
```

`PriceMonitorServiceImpl.calculatePriceDeviation`（`src/main/java/com/petshop/service/risk/impl/PriceMonitorServiceImpl.java:149`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PriceMonitorServiceImpl.calculatePriceDeviation），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 105. `POST /api/risk/sensitive-word` — 创建敏感词：添加新的敏感词到词库

- **接口标识**：`POST /api/risk/sensitive-word`（Controller：`SensitiveWordController.create`，`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:40`；方法头行 `42`）
- **模块/用途**：`risk`；创建敏感词：添加新的敏感词到词库
- **返回类型**：`ApiResponse<SensitiveWordDTO>`

**主要调用链**

- `SensitiveWordController.create`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:42`）
  - `SensitiveWordServiceImpl.create`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:16`）
  - `SensitiveWordController.convertToDTO`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:291`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SensitiveWordServiceImpl.create`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
- **关键分支条件**：
  - [分支] `SensitiveWordController.convertToDTO:292` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 45 行）：`return ApiResponse.success(convertToDTO(sensitiveWord));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        RiskSensitiveWord sensitiveWord = sensitiveWordService.create(request);
        return ApiResponse.success(convertToDTO(sensitiveWord));
```

`SensitiveWordServiceImpl.create`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:16`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SensitiveWordServiceImpl.create），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 106. `PUT /api/risk/sensitive-word/{id}` — 更新敏感词：修改现有敏感词信息

- **接口标识**：`PUT /api/risk/sensitive-word/{id}`（Controller：`SensitiveWordController.update`，`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:52`；方法头行 `54`）
- **模块/用途**：`risk`；更新敏感词：修改现有敏感词信息
- **返回类型**：`ApiResponse<SensitiveWordDTO>`

**主要调用链**

- `SensitiveWordController.update`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:54`）
  - `SensitiveWordServiceImpl.update`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:21`）
  - `SensitiveWordController.convertToDTO`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:291`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SensitiveWordServiceImpl.update`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
- **关键分支条件**：
  - [分支] `SensitiveWordController.convertToDTO:292` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 59 行）：`return ApiResponse.success(convertToDTO(sensitiveWord));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        request.setId(id);
        RiskSensitiveWord sensitiveWord = sensitiveWordService.update(request);
        return ApiResponse.success(convertToDTO(sensitiveWord));
```

`SensitiveWordServiceImpl.update`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:21`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SensitiveWordServiceImpl.update），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 107. `DELETE /api/risk/sensitive-word/{id}` — 删除敏感词：从词库中删除敏感词

- **接口标识**：`DELETE /api/risk/sensitive-word/{id}`（Controller：`SensitiveWordController.delete`，`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:66`；方法头行 `68`）
- **模块/用途**：`risk`；删除敏感词：从词库中删除敏感词
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `SensitiveWordController.delete`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:68`）
  - `SensitiveWordServiceImpl.delete`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SensitiveWordServiceImpl.delete`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 71 行）：`return ApiResponse.success();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        sensitiveWordService.delete(id);
        return ApiResponse.success();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SensitiveWordServiceImpl.delete），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 108. `POST /api/risk/sensitive-word/batch` — 批量导入敏感词：批量添加敏感词到词库

- **接口标识**：`POST /api/risk/sensitive-word/batch`（Controller：`SensitiveWordController.batchImport`，`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:78`；方法头行 `80`）
- **模块/用途**：`risk`；批量导入敏感词：批量添加敏感词到词库
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `SensitiveWordController.batchImport`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:80`）
  - `SensitiveWordServiceImpl.batchImport`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SensitiveWordServiceImpl.batchImport`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Validated。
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
  - Controller 返回（第 83 行）：`return ApiResponse.success();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        sensitiveWordService.batchImport(request);
        return ApiResponse.success();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SensitiveWordServiceImpl.batchImport），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 109. `POST /api/risk/sensitive-word/batch-operation` — 批量操作：批量启用/禁用/删除敏感词

- **接口标识**：`POST /api/risk/sensitive-word/batch-operation`（Controller：`SensitiveWordController.batchOperation`，`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:90`；方法头行 `92`）
- **模块/用途**：`risk`；批量操作：批量启用/禁用/删除敏感词
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `SensitiveWordController.batchOperation`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:92`）
  - `SensitiveWordServiceImpl.batchOperation`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SensitiveWordServiceImpl.batchOperation`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Validated。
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
  - Controller 返回（第 95 行）：`return ApiResponse.success();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        sensitiveWordService.batchOperation(request);
        return ApiResponse.success();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SensitiveWordServiceImpl.batchOperation），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 110. `GET /api/risk/sensitive-word/{id}` — 查询敏感词详情：根据 ID 获取敏感词详细信息

- **接口标识**：`GET /api/risk/sensitive-word/{id}`（Controller：`SensitiveWordController.getById`，`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:102`；方法头行 `104`）
- **模块/用途**：`risk`；查询敏感词详情：根据 ID 获取敏感词详细信息
- **返回类型**：`ApiResponse<SensitiveWordDTO>`

**主要调用链**

- `SensitiveWordController.getById`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:104`）
  - `SensitiveWordServiceImpl.getById`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:41`）
  - `SensitiveWordController.convertToDTO`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:291`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SensitiveWordServiceImpl.getById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `sensitiveWord == null` 时 → `return ApiResponse.error("敏感词不存在")`（SensitiveWordController.getById:107）。
- **关键分支条件**：
  - [拒绝/异常] `SensitiveWordController.getById:107` `sensitiveWord == null` → `return ApiResponse.error("敏感词不存在")`
  - [分支] `SensitiveWordController.convertToDTO:292` `entity == null` → `return null`
- **异常触发条件**：
  - `SensitiveWordController.getById:108` 错误返回：`return ApiResponse.error("敏感词不存在");`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 108 行）：`return ApiResponse.error("敏感词不存在");`
  - Controller 返回（第 110 行）：`return ApiResponse.success(convertToDTO(sensitiveWord));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        RiskSensitiveWord sensitiveWord = sensitiveWordService.getById(id);
        if (sensitiveWord == null) {
            return ApiResponse.error("敏感词不存在");
        }
        return ApiResponse.success(convertToDTO(sensitiveWord));
```

`SensitiveWordServiceImpl.getById`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:41`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SensitiveWordServiceImpl.getById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 111. `GET /api/risk/sensitive-word/page` — 分页查询敏感词：分页获取敏感词列表，支持关键字、分类、级别筛选

- **接口标识**：`GET /api/risk/sensitive-word/page`（Controller：`SensitiveWordController.getPage`，`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:117`；方法头行 `119`）
- **模块/用途**：`risk`；分页查询敏感词：分页获取敏感词列表，支持关键字、分类、级别筛选
- **返回类型**：`ApiResponse<Page<SensitiveWordDTO>>`

**主要调用链**

- `SensitiveWordController.getPage`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:119`）
  - `SensitiveWordServiceImpl.getPage`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:46`）
  - `SensitiveWordController.convertToDTO`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:291`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SensitiveWordServiceImpl.getPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `SensitiveWordController.convertToDTO:292` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 142 行）：`return ApiResponse.success(dtoPage);`
  - 组装/转换：`SensitiveWordController.getPage` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        SensitiveWordRequest request = SensitiveWordRequest.builder()
                .pageNum(pageNum)
                .pageSize(pageSize)
                .keyword(keyword)
                .wordType(wordType)
                .sensitivityLevel(sensitivityLevel)
                .status(enabled != null ? (enabled ? "enabled" : "disabled") : null)
                .build();

        com.baomidou.mybatisplus.extension.plugins.pagination.Page<RiskSensitiveWord> page = sensitiveWordService.getPage(request);
        Page<SensitiveWordDTO> dtoPage = new Page<>(page.getCurrent(), page.getSize(), page.getTotal());
        dtoPage.setRecords(page.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList()));

        return ApiResponse.success(dtoPage);
```

`SensitiveWordServiceImpl.getPage`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:46`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SensitiveWordServiceImpl.getPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 112. `POST /api/risk/sensitive-word/detect` — 检测敏感词：检测文本是否包含敏感词

- **接口标识**：`POST /api/risk/sensitive-word/detect`（Controller：`SensitiveWordController.detect`，`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:149`；方法头行 `151`）
- **模块/用途**：`risk`；检测敏感词：检测文本是否包含敏感词
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `SensitiveWordController.detect`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:151`）
  - `SensitiveWordServiceImpl.containsSensitiveWord`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:51`）
  - `SensitiveWordServiceImpl.detectSensitiveWords`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:101`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SensitiveWordServiceImpl.containsSensitiveWord`、`SensitiveWordServiceImpl.detectSensitiveWords`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 166 行）：`return ApiResponse.success(result);`
  - 组装/转换：`SensitiveWordController.detect` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        boolean contains = sensitiveWordService.containsSensitiveWord(text);
        List<RiskSensitiveWord> detectedWords = sensitiveWordService.detectSensitiveWords(text);

        List<String> wordList = detectedWords.stream()
                .map(RiskSensitiveWord::getWord)
                .collect(java.util.stream.Collectors.toList());

        Map<String, Object> result = Map.of(
                "contains", contains,
                "detectedWords", wordList,
                "count", wordList.size()
        );

        return ApiResponse.success(result);
```

`SensitiveWordServiceImpl.containsSensitiveWord`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:51`；方法体共 1 行）：

```java
        return false;
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SensitiveWordServiceImpl.containsSensitiveWord、SensitiveWordServiceImpl.detectSensitiveWords），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 113. `POST /api/risk/sensitive-word/filter` — 过滤敏感词：将文本中的敏感词替换为*

- **接口标识**：`POST /api/risk/sensitive-word/filter`（Controller：`SensitiveWordController.filter`，`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:173`；方法头行 `175`）
- **模块/用途**：`risk`；过滤敏感词：将文本中的敏感词替换为*
- **返回类型**：`ApiResponse<Map<String, String>>`

**主要调用链**

- `SensitiveWordController.filter`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:175`）
  - `SensitiveWordServiceImpl.filterSensitiveWord`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:56`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SensitiveWordServiceImpl.filterSensitiveWord`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 184 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        String filteredText = sensitiveWordService.filterSensitiveWord(text);

        Map<String, String> result = Map.of(
                "original", text,
                "filtered", filteredText
        );

        return ApiResponse.success(result);
```

`SensitiveWordServiceImpl.filterSensitiveWord`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:56`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SensitiveWordServiceImpl.filterSensitiveWord），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 114. `GET /api/risk/sensitive-word/enabled` — 获取启用的敏感词：获取所有已启用的敏感词列表

- **接口标识**：`GET /api/risk/sensitive-word/enabled`（Controller：`SensitiveWordController.getAllEnabled`，`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:191`；方法头行 `193`）
- **模块/用途**：`risk`；获取启用的敏感词：获取所有已启用的敏感词列表
- **返回类型**：`ApiResponse<List<SensitiveWordDTO>>`

**主要调用链**

- `SensitiveWordController.getAllEnabled`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:193`）
  - `SensitiveWordServiceImpl.getAllEnabled`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:61`）
  - `SensitiveWordController.convertToDTO`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:291`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SensitiveWordServiceImpl.getAllEnabled`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `SensitiveWordController.convertToDTO:292` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 198 行）：`return ApiResponse.success(dtos);`
  - 组装/转换：`SensitiveWordController.getAllEnabled` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskSensitiveWord> enabledWords = sensitiveWordService.getAllEnabled();
        List<SensitiveWordDTO> dtos = enabledWords.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
```

`SensitiveWordServiceImpl.getAllEnabled`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:61`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SensitiveWordServiceImpl.getAllEnabled），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 115. `GET /api/risk/sensitive-word/high-risk` — 获取高风险敏感词：获取高风险和严重级别的敏感词

- **接口标识**：`GET /api/risk/sensitive-word/high-risk`（Controller：`SensitiveWordController.getHighRiskWords`，`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:205`；方法头行 `207`）
- **模块/用途**：`risk`；获取高风险敏感词：获取高风险和严重级别的敏感词
- **返回类型**：`ApiResponse<List<SensitiveWordDTO>>`

**主要调用链**

- `SensitiveWordController.getHighRiskWords`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:207`）
  - `SensitiveWordServiceImpl.getHighRiskWords`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:66`）
  - `SensitiveWordController.convertToDTO`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:291`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SensitiveWordServiceImpl.getHighRiskWords`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `SensitiveWordController.convertToDTO:292` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 212 行）：`return ApiResponse.success(dtos);`
  - 组装/转换：`SensitiveWordController.getHighRiskWords` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskSensitiveWord> highRiskWords = sensitiveWordService.getHighRiskWords();
        List<SensitiveWordDTO> dtos = highRiskWords.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
```

`SensitiveWordServiceImpl.getHighRiskWords`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:66`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SensitiveWordServiceImpl.getHighRiskWords），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 116. `GET /api/risk/sensitive-word/category/{category}` — 按分类查询：根据分类获取敏感词列表

- **接口标识**：`GET /api/risk/sensitive-word/category/{category}`（Controller：`SensitiveWordController.getByCategory`，`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:219`；方法头行 `221`）
- **模块/用途**：`risk`；按分类查询：根据分类获取敏感词列表
- **返回类型**：`ApiResponse<List<SensitiveWordDTO>>`

**主要调用链**

- `SensitiveWordController.getByCategory`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:221`）
  - `SensitiveWordServiceImpl.getByCategory`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:71`）
  - `SensitiveWordController.convertToDTO`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:291`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SensitiveWordServiceImpl.getByCategory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `SensitiveWordController.convertToDTO:292` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 227 行）：`return ApiResponse.success(dtos);`
  - 组装/转换：`SensitiveWordController.getByCategory` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskSensitiveWord> words = sensitiveWordService.getByCategory(category);
        List<SensitiveWordDTO> dtos = words.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
```

`SensitiveWordServiceImpl.getByCategory`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:71`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SensitiveWordServiceImpl.getByCategory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 117. `GET /api/risk/sensitive-word/search` — 搜索敏感词：根据关键词搜索敏感词

- **接口标识**：`GET /api/risk/sensitive-word/search`（Controller：`SensitiveWordController.searchByKeyword`，`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:234`；方法头行 `236`）
- **模块/用途**：`risk`；搜索敏感词：根据关键词搜索敏感词
- **返回类型**：`ApiResponse<List<SensitiveWordDTO>>`

**主要调用链**

- `SensitiveWordController.searchByKeyword`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:236`）
  - `SensitiveWordServiceImpl.searchByKeyword`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:76`）
  - `SensitiveWordController.convertToDTO`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:291`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SensitiveWordServiceImpl.searchByKeyword`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `SensitiveWordController.convertToDTO:292` `entity == null` → `return null`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 242 行）：`return ApiResponse.success(dtos);`
  - 组装/转换：`SensitiveWordController.searchByKeyword` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskSensitiveWord> words = sensitiveWordService.searchByKeyword(keyword);
        List<SensitiveWordDTO> dtos = words.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
```

`SensitiveWordServiceImpl.searchByKeyword`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:76`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SensitiveWordServiceImpl.searchByKeyword），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 118. `GET /api/risk/sensitive-word/stats/category` — 按分类统计：统计各分类的敏感词数量

- **接口标识**：`GET /api/risk/sensitive-word/stats/category`（Controller：`SensitiveWordController.countByCategory`，`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:249`；方法头行 `251`）
- **模块/用途**：`risk`；按分类统计：统计各分类的敏感词数量
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `SensitiveWordController.countByCategory`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:251`）
  - `SensitiveWordServiceImpl.countByCategory`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:81`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SensitiveWordServiceImpl.countByCategory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 252 行）：`return ApiResponse.success(sensitiveWordService.countByCategory());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(sensitiveWordService.countByCategory());
```

`SensitiveWordServiceImpl.countByCategory`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:81`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SensitiveWordServiceImpl.countByCategory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 119. `GET /api/risk/sensitive-word/stats/level` — 按级别统计：统计各敏感级别的敏感词数量

- **接口标识**：`GET /api/risk/sensitive-word/stats/level`（Controller：`SensitiveWordController.countByLevel`，`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:259`；方法头行 `261`）
- **模块/用途**：`risk`；按级别统计：统计各敏感级别的敏感词数量
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `SensitiveWordController.countByLevel`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:261`）
  - `SensitiveWordServiceImpl.countByLevel`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:86`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SensitiveWordServiceImpl.countByLevel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 262 行）：`return ApiResponse.success(sensitiveWordService.countByLevel());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(sensitiveWordService.countByLevel());
```

`SensitiveWordServiceImpl.countByLevel`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:86`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SensitiveWordServiceImpl.countByLevel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 120. `GET /api/risk/sensitive-word/stats/status` — 按状态统计：统计各状态的敏感词数量

- **接口标识**：`GET /api/risk/sensitive-word/stats/status`（Controller：`SensitiveWordController.countByStatus`，`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:269`；方法头行 `271`）
- **模块/用途**：`risk`；按状态统计：统计各状态的敏感词数量
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `SensitiveWordController.countByStatus`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:271`）
  - `SensitiveWordServiceImpl.countByStatus`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:91`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SensitiveWordServiceImpl.countByStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 272 行）：`return ApiResponse.success(sensitiveWordService.countByStatus());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(sensitiveWordService.countByStatus());
```

`SensitiveWordServiceImpl.countByStatus`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:91`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SensitiveWordServiceImpl.countByStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 121. `PUT /api/risk/sensitive-word/{id}/status` — 切换状态：启用或禁用敏感词

- **接口标识**：`PUT /api/risk/sensitive-word/{id}/status`（Controller：`SensitiveWordController.toggleStatus`，`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:279`；方法头行 `281`）
- **模块/用途**：`risk`；切换状态：启用或禁用敏感词
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `SensitiveWordController.toggleStatus`（`src/main/java/com/petshop/controller/risk/SensitiveWordController.java:281`）
  - `SensitiveWordServiceImpl.toggleStatus`（`src/main/java/com/petshop/service/risk/impl/SensitiveWordServiceImpl.java:96`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SensitiveWordServiceImpl.toggleStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 285 行）：`return ApiResponse.success();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        sensitiveWordService.toggleStatus(id, enabled);
        return ApiResponse.success();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SensitiveWordServiceImpl.toggleStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 122. `GET /api/risk/audit-logs/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/risk/audit-logs/{id}`（Controller：`RiskAuditLogController.getLogById`，`src/main/java/com/petshop/controller/api/RiskAuditLogController.java:30`；方法头行 `31`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<RiskAuditLogDTO>>`

**主要调用链**

- `RiskAuditLogController.getLogById`（`src/main/java/com/petshop/controller/api/RiskAuditLogController.java:31`）
  - `RiskAuditLogService.getLogById`（`src/main/java/com/petshop/service/RiskAuditLogService.java:17`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RiskAuditLogController.getLogById` → `RiskAuditLogService.getLogById` [遗留核心业务]（RiskAuditLogController:32）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskAuditLogService.getLogById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `dto == null` 时 → `return ResponseEntity.status(404); .body(ApiResponse.error(404, "日志不存在"))`（RiskAuditLogController.getLogById:33）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `RiskAuditLogController.getLogById:33` `dto == null` → `return ResponseEntity.status(404); .body(ApiResponse.error(404, "日志不存在"))`
- **异常触发条件**：
  - `RiskAuditLogController.getLogById:34` 错误返回：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "日志不存在"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 34 行）：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "日志不存在"));`
  - Controller 返回（第 37 行）：`return ResponseEntity.ok(ApiResponse.success(dto));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        RiskAuditLogDTO dto = riskAuditLogService.getLogById(id);
        if (dto == null) {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404, "日志不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(dto));
```

`RiskAuditLogService.getLogById`（`src/main/java/com/petshop/service/RiskAuditLogService.java:17`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskAuditLogService.getLogById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 123. `GET /api/risk/audit-logs` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/risk/audit-logs`（Controller：`RiskAuditLogController.getLogs`，`src/main/java/com/petshop/controller/api/RiskAuditLogController.java:40`；方法头行 `41`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `RiskAuditLogController.getLogs`（`src/main/java/com/petshop/controller/api/RiskAuditLogController.java:41`）
  - `RiskAuditLogService.getLogsByEntityTypeAndEntityId`（`src/main/java/com/petshop/service/RiskAuditLogService.java:29`）
  - `RiskAuditLogService.getLogsByContentTypeAndTimeRange`（`src/main/java/com/petshop/service/RiskAuditLogService.java:49`）
  - `RiskAuditLogService.getLogsByContentType`（`src/main/java/com/petshop/service/RiskAuditLogService.java:21`）
  - `RiskAuditLogService.getLogsByContentId`（`src/main/java/com/petshop/service/RiskAuditLogService.java:25`）
  - `RiskAuditLogService.getLogsByOperatorId`（`src/main/java/com/petshop/service/RiskAuditLogService.java:33`）
  - `RiskAuditLogService.getLogsByOperatorType`（`src/main/java/com/petshop/service/RiskAuditLogService.java:37`）
  - `RiskAuditLogService.getLogsByAction`（`src/main/java/com/petshop/service/RiskAuditLogService.java:41`）
  - `RiskAuditLogService.getLogsByTimeRange`（`src/main/java/com/petshop/service/RiskAuditLogService.java:45`）
  - `RiskAuditLogService.getLogsByPage`（`src/main/java/com/petshop/service/RiskAuditLogService.java:53`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RiskAuditLogController.getLogs` → `RiskAuditLogService.getLogsByEntityTypeAndEntityId` [遗留核心业务]（RiskAuditLogController:56）；`RiskAuditLogController.getLogs` → `RiskAuditLogService.getLogsByContentTypeAndTimeRange` [遗留核心业务]（RiskAuditLogController:58）；`RiskAuditLogController.getLogs` → `RiskAuditLogService.getLogsByContentType` [遗留核心业务]（RiskAuditLogController:60）；`RiskAuditLogController.getLogs` → `RiskAuditLogService.getLogsByContentId` [遗留核心业务]（RiskAuditLogController:62）；`RiskAuditLogController.getLogs` → `RiskAuditLogService.getLogsByOperatorId` [遗留核心业务]（RiskAuditLogController:64）；`RiskAuditLogController.getLogs` → `RiskAuditLogService.getLogsByOperatorType` [遗留核心业务]（RiskAuditLogController:66）；`RiskAuditLogController.getLogs` → `RiskAuditLogService.getLogsByAction` [遗留核心业务]（RiskAuditLogController:68）；`RiskAuditLogController.getLogs` → `RiskAuditLogService.getLogsByTimeRange` [遗留核心业务]（RiskAuditLogController:70）；`RiskAuditLogController.getLogs` → `RiskAuditLogService.getLogsByPage` [遗留核心业务]（RiskAuditLogController:72）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskAuditLogService.getLogsByEntityTypeAndEntityId`、`RiskAuditLogService.getLogsByContentTypeAndTimeRange`、`RiskAuditLogService.getLogsByContentType`、`RiskAuditLogService.getLogsByContentId`、`RiskAuditLogService.getLogsByOperatorId`、`RiskAuditLogService.getLogsByOperatorType`、`RiskAuditLogService.getLogsByAction`、`RiskAuditLogService.getLogsByTimeRange`；…。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `RiskAuditLogController.getLogs:55` `contentType != null && contentId != null` → `logs = riskAuditLogService.getLogsByEntityTypeAndEntityId(contentType, contentId)`
  - [分支] `RiskAuditLogController.getLogs:57` `contentType != null && startTime != null && endTime != null` → `logs = riskAuditLogService.getLogsByContentTypeAndTimeRange(contentType, startTime, endTime)`
  - [分支] `RiskAuditLogController.getLogs:59` `contentType != null` → `logs = riskAuditLogService.getLogsByContentType(contentType)`
  - [分支] `RiskAuditLogController.getLogs:61` `contentId != null` → `logs = riskAuditLogService.getLogsByContentId(contentId)`
  - [分支] `RiskAuditLogController.getLogs:63` `operatorId != null` → `logs = riskAuditLogService.getLogsByOperatorId(operatorId)`
  - [分支] `RiskAuditLogController.getLogs:65` `operatorType != null` → `logs = riskAuditLogService.getLogsByOperatorType(operatorType)`
  - [分支] `RiskAuditLogController.getLogs:67` `action != null` → `logs = riskAuditLogService.getLogsByAction(action)`
  - [分支] `RiskAuditLogController.getLogs:69` `startTime != null && endTime != null` → `logs = riskAuditLogService.getLogsByTimeRange(startTime, endTime)`
  - [分支] `RiskAuditLogController.getLogs:71` `else（前面条件均不满足）` → `return ResponseEntity.ok(ApiResponse.success(response))`
- **异常触发条件**：
  - `RiskAuditLogController.getLogs:87` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "查询失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 78 行）：`return ResponseEntity.ok(ApiResponse.success(response));`
  - Controller 返回（第 84 行）：`return ResponseEntity.ok(ApiResponse.success(response));`
  - Controller 返回（第 87 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "查询失败：" + e.getMessage()));`
  - 组装/转换：`RiskAuditLogController.getLogs` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            List<RiskAuditLogDTO> logs;

            if (contentType != null && contentId != null) {
                logs = riskAuditLogService.getLogsByEntityTypeAndEntityId(contentType, contentId);
            } else if (contentType != null && startTime != null && endTime != null) {
                logs = riskAuditLogService.getLogsByContentTypeAndTimeRange(contentType, startTime, endTime);
            } else if (contentType != null) {
                logs = riskAuditLogService.getLogsByContentType(contentType);
            } else if (contentId != null) {
                logs = riskAuditLogService.getLogsByContentId(contentId);
            } else if (operatorId != null) {
                logs = riskAuditLogService.getLogsByOperatorId(operatorId);
            } else if (operatorType != null) {
                logs = riskAuditLogService.getLogsByOperatorType(operatorType);
            } else if (action != null) {
                logs = riskAuditLogService.getLogsByAction(action);
            } else if (startTime != null && endTime != null) {
                logs = riskAuditLogService.getLogsByTimeRange(startTime, endTime);
            } else {
                Page<RiskAuditLogDTO> pageResult = riskAuditLogService.getLogsByPage(page, size);
                Map<String, Object> response = new HashMap<>();
                response.put("records", pageResult.getRecords());
                response.put("total", pageResult.getTotal());
    // …（已截断，共 37 行，其余见源码）
```

`RiskAuditLogService.getLogsByEntityTypeAndEntityId`（`src/main/java/com/petshop/service/RiskAuditLogService.java:29`；方法体共 1 行）：

```java
        return Collections.emptyList();
```

> 另有 8 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskAuditLogService.getLogsByEntityTypeAndEntityId、RiskAuditLogService.getLogsByContentTypeAndTimeRange、RiskAuditLogService.getLogsByContentType、RiskAuditLogService.getLogsByContentId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 124. `GET /api/risk/audit-logs/stats` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/risk/audit-logs/stats`（Controller：`RiskAuditLogController.getStats`，`src/main/java/com/petshop/controller/api/RiskAuditLogController.java:92`；方法头行 `93`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `RiskAuditLogController.getStats`（`src/main/java/com/petshop/controller/api/RiskAuditLogController.java:93`）
  - `RiskAuditLogService.countByContentTypeAndTimeRange`（`src/main/java/com/petshop/service/RiskAuditLogService.java:73`）
  - `RiskAuditLogService.countByTimeRange`（`src/main/java/com/petshop/service/RiskAuditLogService.java:69`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RiskAuditLogController.getStats` → `RiskAuditLogService.countByContentTypeAndTimeRange` [遗留核心业务]（RiskAuditLogController:111）；`RiskAuditLogController.getStats` → `RiskAuditLogService.countByTimeRange` [遗留核心业务]（RiskAuditLogController:113）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskAuditLogService.countByContentTypeAndTimeRange`、`RiskAuditLogService.countByTimeRange`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `RiskAuditLogController.getStats:103` `startTime == null` → `startTime = LocalDateTime.now().minusDays(30)`
  - [分支] `RiskAuditLogController.getStats:106` `endTime == null` → `endTime = LocalDateTime.now()`
  - [分支] `RiskAuditLogController.getStats:110` `contentType != null` → `stats.put("count", riskAuditLogService.countByContentTypeAndTimeRange(contentType, startTime, endTime))`
  - [分支] `RiskAuditLogController.getStats:112` `else（前面条件均不满足）` → `stats.put("count", riskAuditLogService.countByTimeRange(startTime, endTime))`
- **异常触发条件**：
  - `RiskAuditLogController.getStats:122` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "获取统计信息失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 119 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - Controller 返回（第 122 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "获取统计信息失败：" + e.getMessage()));`
  - 组装/转换：`RiskAuditLogController.getStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> stats = new HashMap<>();

            if (startTime == null) {
                startTime = LocalDateTime.now().minusDays(30);
            }
            if (endTime == null) {
                endTime = LocalDateTime.now();
            }

            if (contentType != null) {
                stats.put("count", riskAuditLogService.countByContentTypeAndTimeRange(contentType, startTime, endTime));
            } else {
                stats.put("count", riskAuditLogService.countByTimeRange(startTime, endTime));
            }

            stats.put("startTime", startTime);
            stats.put("endTime", endTime);

            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取统计信息失败：" + e.getMessage()));
        }
```

`RiskAuditLogService.countByContentTypeAndTimeRange`（`src/main/java/com/petshop/service/RiskAuditLogService.java:73`；方法体共 1 行）：

```java
        return 0;
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskAuditLogService.countByContentTypeAndTimeRange、RiskAuditLogService.countByTimeRange），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 125. `GET /api/risk/audit-logs/dashboard` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/risk/audit-logs/dashboard`（Controller：`RiskAuditLogController.getDashboard`，`src/main/java/com/petshop/controller/api/RiskAuditLogController.java:127`；方法头行 `128`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `RiskAuditLogController.getDashboard`（`src/main/java/com/petshop/controller/api/RiskAuditLogController.java:128`）
  - `RiskAuditLogService.getDashboardStatistics`（`src/main/java/com/petshop/service/RiskAuditLogService.java:96`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RiskAuditLogController.getDashboard` → `RiskAuditLogService.getDashboardStatistics` [遗留核心业务]（RiskAuditLogController:140）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskAuditLogService.getDashboardStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `RiskAuditLogController.getDashboard:133` `startTime == null` → `startTime = LocalDateTime.now().minusDays(30)`
  - [分支] `RiskAuditLogController.getDashboard:136` `endTime == null` → `endTime = LocalDateTime.now()`
- **异常触发条件**：
  - `RiskAuditLogController.getDashboard:144` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "获取仪表板数据失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 141 行）：`return ResponseEntity.ok(ApiResponse.success(dashboard));`
  - Controller 返回（第 144 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "获取仪表板数据失败：" + e.getMessage()));`
  - 组装/转换：`RiskAuditLogService.getDashboardStatistics` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            if (startTime == null) {
                startTime = LocalDateTime.now().minusDays(30);
            }
            if (endTime == null) {
                endTime = LocalDateTime.now();
            }

            Map<String, Object> dashboard = riskAuditLogService.getDashboardStatistics(startTime, endTime);
            return ResponseEntity.ok(ApiResponse.success(dashboard));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取仪表板数据失败：" + e.getMessage()));
        }
```

`RiskAuditLogService.getDashboardStatistics`（`src/main/java/com/petshop/service/RiskAuditLogService.java:96`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskAuditLogService.getDashboardStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 126. `GET /api/risk/audit-logs/stats/action` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/risk/audit-logs/stats/action`（Controller：`RiskAuditLogController.getActionStats`，`src/main/java/com/petshop/controller/api/RiskAuditLogController.java:149`；方法头行 `150`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `RiskAuditLogController.getActionStats`（`src/main/java/com/petshop/controller/api/RiskAuditLogController.java:150`）
  - `RiskAuditLogService.getActionStatistics`（`src/main/java/com/petshop/service/RiskAuditLogService.java:84`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RiskAuditLogController.getActionStats` → `RiskAuditLogService.getActionStatistics` [遗留核心业务]（RiskAuditLogController:162）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskAuditLogService.getActionStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `RiskAuditLogController.getActionStats:155` `startTime == null` → `startTime = LocalDateTime.now().minusDays(30)`
  - [分支] `RiskAuditLogController.getActionStats:158` `endTime == null` → `endTime = LocalDateTime.now()`
- **异常触发条件**：
  - `RiskAuditLogController.getActionStats:166` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "获取统计失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 163 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - Controller 返回（第 166 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "获取统计失败：" + e.getMessage()));`
  - 组装/转换：`RiskAuditLogService.getActionStatistics` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            if (startTime == null) {
                startTime = LocalDateTime.now().minusDays(30);
            }
            if (endTime == null) {
                endTime = LocalDateTime.now();
            }

            Map<String, Object> stats = riskAuditLogService.getActionStatistics(startTime, endTime);
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取统计失败：" + e.getMessage()));
        }
```

`RiskAuditLogService.getActionStatistics`（`src/main/java/com/petshop/service/RiskAuditLogService.java:84`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskAuditLogService.getActionStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 127. `GET /api/risk/audit-logs/stats/content-type` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/risk/audit-logs/stats/content-type`（Controller：`RiskAuditLogController.getContentTypeStats`，`src/main/java/com/petshop/controller/api/RiskAuditLogController.java:171`；方法头行 `172`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `RiskAuditLogController.getContentTypeStats`（`src/main/java/com/petshop/controller/api/RiskAuditLogController.java:172`）
  - `RiskAuditLogService.getContentTypeStatistics`（`src/main/java/com/petshop/service/RiskAuditLogService.java:88`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RiskAuditLogController.getContentTypeStats` → `RiskAuditLogService.getContentTypeStatistics` [遗留核心业务]（RiskAuditLogController:184）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskAuditLogService.getContentTypeStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `RiskAuditLogController.getContentTypeStats:177` `startTime == null` → `startTime = LocalDateTime.now().minusDays(30)`
  - [分支] `RiskAuditLogController.getContentTypeStats:180` `endTime == null` → `endTime = LocalDateTime.now()`
- **异常触发条件**：
  - `RiskAuditLogController.getContentTypeStats:188` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "获取统计失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 185 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - Controller 返回（第 188 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "获取统计失败：" + e.getMessage()));`
  - 组装/转换：`RiskAuditLogService.getContentTypeStatistics` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            if (startTime == null) {
                startTime = LocalDateTime.now().minusDays(30);
            }
            if (endTime == null) {
                endTime = LocalDateTime.now();
            }

            Map<String, Object> stats = riskAuditLogService.getContentTypeStatistics(startTime, endTime);
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取统计失败：" + e.getMessage()));
        }
```

`RiskAuditLogService.getContentTypeStatistics`（`src/main/java/com/petshop/service/RiskAuditLogService.java:88`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskAuditLogService.getContentTypeStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 128. `GET /api/risk/audit-logs/stats/operator-type` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/risk/audit-logs/stats/operator-type`（Controller：`RiskAuditLogController.getOperatorTypeStats`，`src/main/java/com/petshop/controller/api/RiskAuditLogController.java:193`；方法头行 `194`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `RiskAuditLogController.getOperatorTypeStats`（`src/main/java/com/petshop/controller/api/RiskAuditLogController.java:194`）
  - `RiskAuditLogService.getOperatorTypeStatistics`（`src/main/java/com/petshop/service/RiskAuditLogService.java:92`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RiskAuditLogController.getOperatorTypeStats` → `RiskAuditLogService.getOperatorTypeStatistics` [遗留核心业务]（RiskAuditLogController:206）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskAuditLogService.getOperatorTypeStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `RiskAuditLogController.getOperatorTypeStats:199` `startTime == null` → `startTime = LocalDateTime.now().minusDays(30)`
  - [分支] `RiskAuditLogController.getOperatorTypeStats:202` `endTime == null` → `endTime = LocalDateTime.now()`
- **异常触发条件**：
  - `RiskAuditLogController.getOperatorTypeStats:210` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "获取统计失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 207 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - Controller 返回（第 210 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "获取统计失败：" + e.getMessage()));`
  - 组装/转换：`RiskAuditLogService.getOperatorTypeStatistics` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            if (startTime == null) {
                startTime = LocalDateTime.now().minusDays(30);
            }
            if (endTime == null) {
                endTime = LocalDateTime.now();
            }

            Map<String, Object> stats = riskAuditLogService.getOperatorTypeStatistics(startTime, endTime);
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取统计失败：" + e.getMessage()));
        }
```

`RiskAuditLogService.getOperatorTypeStatistics`（`src/main/java/com/petshop/service/RiskAuditLogService.java:92`；方法体共 1 行）：

```java
        return new HashMap<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskAuditLogService.getOperatorTypeStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 129. `GET /api/risk/audit-logs/export` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/risk/audit-logs/export`（Controller：`RiskAuditLogController.exportToExcel`，`src/main/java/com/petshop/controller/api/RiskAuditLogController.java:215`；方法头行 `216`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<byte[]>`

**主要调用链**

- `RiskAuditLogController.exportToExcel`（`src/main/java/com/petshop/controller/api/RiskAuditLogController.java:216`）
  - `RiskAuditLogService.exportToExcel`（`src/main/java/com/petshop/service/RiskAuditLogService.java:100`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RiskAuditLogController.exportToExcel` → `RiskAuditLogService.exportToExcel` [遗留核心业务]（RiskAuditLogController:228）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskAuditLogService.exportToExcel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `RiskAuditLogController.exportToExcel:221` `startTime == null` → `startTime = LocalDateTime.now().minusDays(30)`
  - [分支] `RiskAuditLogController.exportToExcel:224` `endTime == null` → `endTime = LocalDateTime.now()`
- **异常触发条件**：
  - `RiskAuditLogController.exportToExcel:238` 错误返回：`return ResponseEntity.status(HttpStatus.OK) .headers(headers) .body(excelData);`
  - `RiskAuditLogController.exportToExcel:243` 错误返回：`return ResponseEntity.status(500).body(null);`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 238 行）：`return ResponseEntity.status(HttpStatus.OK) .headers(headers) .body(excelData);`
  - Controller 返回（第 243 行）：`return ResponseEntity.status(500).body(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            if (startTime == null) {
                startTime = LocalDateTime.now().minusDays(30);
            }
            if (endTime == null) {
                endTime = LocalDateTime.now();
            }

            byte[] excelData = riskAuditLogService.exportToExcel(startTime, endTime);

            String fileName = "风控审计日志_" +
                startTime.format(java.time.format.DateTimeFormatter.ofPattern("yyyyMMdd")) + "_" +
                endTime.format(java.time.format.DateTimeFormatter.ofPattern("yyyyMMdd")) + ".xlsx";

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", new String(fileName.getBytes("UTF-8"), "ISO-8859-1"));

            return ResponseEntity.status(HttpStatus.OK)
                    .headers(headers)
                    .body(excelData);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(null);
        }
```

`RiskAuditLogService.exportToExcel`（`src/main/java/com/petshop/service/RiskAuditLogService.java:100`；方法体共 1 行）：

```java
        return new byte[0];
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskAuditLogService.exportToExcel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 130. `POST /api/risk/audit-logs` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/risk/audit-logs`（Controller：`RiskAuditLogController.createLog`，`src/main/java/com/petshop/controller/api/RiskAuditLogController.java:247`；方法头行 `248`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<RiskAuditLogDTO>>`

**主要调用链**

- `RiskAuditLogController.createLog`（`src/main/java/com/petshop/controller/api/RiskAuditLogController.java:248`）
  - `RiskAuditLogService.createLog`（`src/main/java/com/petshop/service/RiskAuditLogService.java:77`）
  - `RiskAuditLogController.convertToDTO`（`src/main/java/com/petshop/controller/api/RiskAuditLogController.java:275`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RiskAuditLogController.createLog` → `RiskAuditLogService.createLog` [遗留核心业务]（RiskAuditLogController:251）；`RiskAuditLogController.createLog` → `RiskAuditLogController.convertToDTO` [遗留核心业务]（RiskAuditLogController:252）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskAuditLogController.createLog:256` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "创建失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 253 行）：`return ResponseEntity.ok(ApiResponse.success("创建成功", dto));`
  - Controller 返回（第 256 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "创建失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            RiskAuditLog savedLog = riskAuditLogService.createLog(auditLog);
            RiskAuditLogDTO dto = convertToDTO(savedLog);
            return ResponseEntity.ok(ApiResponse.success("创建成功", dto));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "创建失败：" + e.getMessage()));
        }
```

`RiskAuditLogService.createLog`（`src/main/java/com/petshop/service/RiskAuditLogService.java:77`；方法体共 1 行）：

```java
        return log;
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 131. `DELETE /api/risk/audit-logs/expired` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`DELETE /api/risk/audit-logs/expired`（Controller：`RiskAuditLogController.deleteExpiredLogs`，`src/main/java/com/petshop/controller/api/RiskAuditLogController.java:261`；方法头行 `262`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `RiskAuditLogController.deleteExpiredLogs`（`src/main/java/com/petshop/controller/api/RiskAuditLogController.java:262`）
  - `RiskAuditLogService.deleteExpiredLogs`（`src/main/java/com/petshop/service/RiskAuditLogService.java:104`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RiskAuditLogController.deleteExpiredLogs` → `RiskAuditLogService.deleteExpiredLogs` [遗留核心业务]（RiskAuditLogController:266）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskAuditLogService.deleteExpiredLogs`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskAuditLogController.deleteExpiredLogs:270` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "清理失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 267 行）：`return ResponseEntity.ok(ApiResponse.success("清理完成", deletedCount));`
  - Controller 返回（第 270 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "清理失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            LocalDateTime expiryDate = LocalDateTime.now().minusDays(days);
            int deletedCount = riskAuditLogService.deleteExpiredLogs(expiryDate);
            return ResponseEntity.ok(ApiResponse.success("清理完成", deletedCount));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "清理失败：" + e.getMessage()));
        }
```

`RiskAuditLogService.deleteExpiredLogs`（`src/main/java/com/petshop/service/RiskAuditLogService.java:104`；方法体共 1 行）：

```java
        return 0;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskAuditLogService.deleteExpiredLogs），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 132. `GET /api/risk/rules/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/risk/rules/{id}`（Controller：`RiskRuleConfigController.getRuleById`，`src/main/java/com/petshop/controller/api/RiskRuleConfigController.java:26`；方法头行 `27`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<RiskRuleConfigDTO>>`

**主要调用链**

- `RiskRuleConfigController.getRuleById`（`src/main/java/com/petshop/controller/api/RiskRuleConfigController.java:27`）
  - `RiskRuleConfigServiceImpl.getRuleById`（`src/main/java/com/petshop/service/impl/RiskRuleConfigServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RiskRuleConfigController.getRuleById` → `RiskRuleConfigServiceImpl.getRuleById` [遗留核心业务]（RiskRuleConfigController:28）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskRuleConfigServiceImpl.getRuleById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `dto == null` 时 → `return ResponseEntity.status(404); .body(ApiResponse.error(404, "规则不存在"))`（RiskRuleConfigController.getRuleById:29）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `RiskRuleConfigController.getRuleById:29` `dto == null` → `return ResponseEntity.status(404); .body(ApiResponse.error(404, "规则不存在"))`
- **异常触发条件**：
  - `RiskRuleConfigController.getRuleById:30` 错误返回：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "规则不存在"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 30 行）：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "规则不存在"));`
  - Controller 返回（第 33 行）：`return ResponseEntity.ok(ApiResponse.success("规则不存在", dto));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        RiskRuleConfigDTO dto = riskRuleConfigService.getRuleById(id);
        if (dto == null) {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404, "规则不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success("规则不存在", dto));
```

`RiskRuleConfigServiceImpl.getRuleById`（`src/main/java/com/petshop/service/impl/RiskRuleConfigServiceImpl.java:19`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskRuleConfigServiceImpl.getRuleById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 133. `GET /api/risk/rules/code/{ruleCode}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/risk/rules/code/{ruleCode}`（Controller：`RiskRuleConfigController.getRuleByCode`，`src/main/java/com/petshop/controller/api/RiskRuleConfigController.java:36`；方法头行 `37`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<RiskRuleConfigDTO>>`

**主要调用链**

- `RiskRuleConfigController.getRuleByCode`（`src/main/java/com/petshop/controller/api/RiskRuleConfigController.java:37`）
  - `RiskRuleConfigServiceImpl.getRuleByCode`（`src/main/java/com/petshop/service/impl/RiskRuleConfigServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RiskRuleConfigController.getRuleByCode` → `RiskRuleConfigServiceImpl.getRuleByCode` [遗留核心业务]（RiskRuleConfigController:38）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskRuleConfigServiceImpl.getRuleByCode`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `dto == null` 时 → `return ResponseEntity.status(404); .body(ApiResponse.error(404))`（RiskRuleConfigController.getRuleByCode:39）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `RiskRuleConfigController.getRuleByCode:39` `dto == null` → `return ResponseEntity.status(404); .body(ApiResponse.error(404))`
- **异常触发条件**：
  - `RiskRuleConfigController.getRuleByCode:40` 错误返回：`return ResponseEntity.status(404) .body(ApiResponse.error(404));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 40 行）：`return ResponseEntity.status(404) .body(ApiResponse.error(404));`
  - Controller 返回（第 43 行）：`return ResponseEntity.ok(ApiResponse.success(dto));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        RiskRuleConfigDTO dto = riskRuleConfigService.getRuleByCode(ruleCode);
        if (dto == null) {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404));
        }
        return ResponseEntity.ok(ApiResponse.success(dto));
```

`RiskRuleConfigServiceImpl.getRuleByCode`（`src/main/java/com/petshop/service/impl/RiskRuleConfigServiceImpl.java:24`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskRuleConfigServiceImpl.getRuleByCode），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 134. `GET /api/risk/rules` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/risk/rules`（Controller：`RiskRuleConfigController.getAllRules`，`src/main/java/com/petshop/controller/api/RiskRuleConfigController.java:46`；方法头行 `47`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<?>`

**主要调用链**

- `RiskRuleConfigController.getAllRules`（`src/main/java/com/petshop/controller/api/RiskRuleConfigController.java:47`）
  - `RiskRuleConfigServiceImpl.getRulesByType`（`src/main/java/com/petshop/service/impl/RiskRuleConfigServiceImpl.java:34`）
  - `RiskRuleConfigServiceImpl.getRulesByPage`（`src/main/java/com/petshop/service/impl/RiskRuleConfigServiceImpl.java:44`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RiskRuleConfigController.getAllRules` → `RiskRuleConfigServiceImpl.getRulesByType` [遗留核心业务]（RiskRuleConfigController:54）；`RiskRuleConfigController.getAllRules` → `RiskRuleConfigServiceImpl.getRulesByPage` [遗留核心业务]（RiskRuleConfigController:57）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskRuleConfigServiceImpl.getRulesByType`、`RiskRuleConfigServiceImpl.getRulesByPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `RiskRuleConfigController.getAllRules:53` `ruleType != null && !ruleType.isEmpty()` → `return ResponseEntity.ok(ApiResponse.success(rules))`
  - [分支] `RiskRuleConfigController.getAllRules:56` `else（前面条件均不满足）` → `return ResponseEntity.ok(ApiResponse.success(response))`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 55 行）：`return ResponseEntity.ok(ApiResponse.success(rules));`
  - Controller 返回（第 63 行）：`return ResponseEntity.ok(ApiResponse.success(response));`
  - 组装/转换：`RiskRuleConfigController.getAllRules` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskRuleConfigDTO> rules;
        if (ruleType != null && !ruleType.isEmpty()) {
            rules = riskRuleConfigService.getRulesByType(ruleType);
            return ResponseEntity.ok(ApiResponse.success(rules));
        } else {
            com.baomidou.mybatisplus.extension.plugins.pagination.Page<RiskRuleConfigDTO> pageResult = riskRuleConfigService.getRulesByPage(page, size);
            Map<String, Object> response = new HashMap<>();
            response.put("records", pageResult.getRecords());
            response.put("total", pageResult.getTotal());
            response.put("page", pageResult.getCurrent());
            response.put("size", pageResult.getSize());
            return ResponseEntity.ok(ApiResponse.success(response));
        }
```

`RiskRuleConfigServiceImpl.getRulesByType`（`src/main/java/com/petshop/service/impl/RiskRuleConfigServiceImpl.java:34`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskRuleConfigServiceImpl.getRulesByType、RiskRuleConfigServiceImpl.getRulesByPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 135. `GET /api/risk/rules/enabled` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/risk/rules/enabled`（Controller：`RiskRuleConfigController.getEnabledRules`，`src/main/java/com/petshop/controller/api/RiskRuleConfigController.java:67`；方法头行 `68`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<RiskRuleConfigDTO>>>`

**主要调用链**

- `RiskRuleConfigController.getEnabledRules`（`src/main/java/com/petshop/controller/api/RiskRuleConfigController.java:68`）
  - `RiskRuleConfigServiceImpl.getEnabledRules`（`src/main/java/com/petshop/service/impl/RiskRuleConfigServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RiskRuleConfigController.getEnabledRules` → `RiskRuleConfigServiceImpl.getEnabledRules` [遗留核心业务]（RiskRuleConfigController:69）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskRuleConfigServiceImpl.getEnabledRules`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 70 行）：`return ResponseEntity.ok(ApiResponse.success(rules));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<RiskRuleConfigDTO> rules = riskRuleConfigService.getEnabledRules();
        return ResponseEntity.ok(ApiResponse.success(rules));
```

`RiskRuleConfigServiceImpl.getEnabledRules`（`src/main/java/com/petshop/service/impl/RiskRuleConfigServiceImpl.java:39`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskRuleConfigServiceImpl.getEnabledRules），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 136. `POST /api/risk/rules` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/risk/rules`（Controller：`RiskRuleConfigController.createRule`，`src/main/java/com/petshop/controller/api/RiskRuleConfigController.java:73`；方法头行 `74`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<RiskRuleConfigDTO>>`

**主要调用链**

- `RiskRuleConfigController.createRule`（`src/main/java/com/petshop/controller/api/RiskRuleConfigController.java:74`）
  - `RiskRuleConfigServiceImpl.createRule`（`src/main/java/com/petshop/service/impl/RiskRuleConfigServiceImpl.java:49`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RiskRuleConfigController.createRule` → `RiskRuleConfigServiceImpl.createRule` [遗留核心业务]（RiskRuleConfigController:81）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskRuleConfigServiceImpl.createRule`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `RiskRuleConfigController.createRule:78` `operatorId == null` → `operatorId = 1`
- **异常触发条件**：
  - `RiskRuleConfigController.createRule:85` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "创建失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 82 行）：`return ResponseEntity.ok(ApiResponse.success("创建成功", dto));`
  - Controller 返回（第 85 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "创建失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            if (operatorId == null) {
                operatorId = 1;
            }
            RiskRuleConfigDTO dto = riskRuleConfigService.createRule(request, operatorId);
            return ResponseEntity.ok(ApiResponse.success("创建成功", dto));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "创建失败：" + e.getMessage()));
        }
```

`RiskRuleConfigServiceImpl.createRule`（`src/main/java/com/petshop/service/impl/RiskRuleConfigServiceImpl.java:49`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskRuleConfigServiceImpl.createRule），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 137. `PUT /api/risk/rules/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/risk/rules/{id}`（Controller：`RiskRuleConfigController.updateRule`，`src/main/java/com/petshop/controller/api/RiskRuleConfigController.java:90`；方法头行 `91`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<RiskRuleConfigDTO>>`

**主要调用链**

- `RiskRuleConfigController.updateRule`（`src/main/java/com/petshop/controller/api/RiskRuleConfigController.java:91`）
  - `RiskRuleConfigServiceImpl.updateRule`（`src/main/java/com/petshop/service/impl/RiskRuleConfigServiceImpl.java:54`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RiskRuleConfigController.updateRule` → `RiskRuleConfigServiceImpl.updateRule` [遗留核心业务]（RiskRuleConfigController:99）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskRuleConfigServiceImpl.updateRule`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `RiskRuleConfigController.updateRule:96` `operatorId == null` → `operatorId = 1`
- **异常触发条件**：
  - `RiskRuleConfigController.updateRule:103` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "更新失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 100 行）：`return ResponseEntity.ok(ApiResponse.success("更新成功", dto));`
  - Controller 返回（第 103 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "更新失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            if (operatorId == null) {
                operatorId = 1;
            }
            RiskRuleConfigDTO dto = riskRuleConfigService.updateRule(id, request, operatorId);
            return ResponseEntity.ok(ApiResponse.success("更新成功", dto));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "更新失败：" + e.getMessage()));
        }
```

`RiskRuleConfigServiceImpl.updateRule`（`src/main/java/com/petshop/service/impl/RiskRuleConfigServiceImpl.java:54`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskRuleConfigServiceImpl.updateRule），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 138. `DELETE /api/risk/rules/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`DELETE /api/risk/rules/{id}`（Controller：`RiskRuleConfigController.deleteRule`，`src/main/java/com/petshop/controller/api/RiskRuleConfigController.java:108`；方法头行 `109`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `RiskRuleConfigController.deleteRule`（`src/main/java/com/petshop/controller/api/RiskRuleConfigController.java:109`）
  - `RiskRuleConfigServiceImpl.deleteRule`（`src/main/java/com/petshop/service/impl/RiskRuleConfigServiceImpl.java:59`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RiskRuleConfigController.deleteRule` → `RiskRuleConfigServiceImpl.deleteRule` [遗留核心业务]（RiskRuleConfigController:111）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskRuleConfigServiceImpl.deleteRule`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskRuleConfigController.deleteRule:115` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "删除失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 112 行）：`return ResponseEntity.ok(ApiResponse.success("删除成功", result));`
  - Controller 返回（第 115 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "删除失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            boolean result = riskRuleConfigService.deleteRule(id);
            return ResponseEntity.ok(ApiResponse.success("删除成功", result));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "删除失败：" + e.getMessage()));
        }
```

`RiskRuleConfigServiceImpl.deleteRule`（`src/main/java/com/petshop/service/impl/RiskRuleConfigServiceImpl.java:59`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskRuleConfigServiceImpl.deleteRule），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 139. `PUT /api/risk/rules/{id}/enable` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/risk/rules/{id}/enable`（Controller：`RiskRuleConfigController.enableRule`，`src/main/java/com/petshop/controller/api/RiskRuleConfigController.java:120`；方法头行 `121`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `RiskRuleConfigController.enableRule`（`src/main/java/com/petshop/controller/api/RiskRuleConfigController.java:121`）
  - `RiskRuleConfigServiceImpl.enableRule`（`src/main/java/com/petshop/service/impl/RiskRuleConfigServiceImpl.java:64`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RiskRuleConfigController.enableRule` → `RiskRuleConfigServiceImpl.enableRule` [遗留核心业务]（RiskRuleConfigController:122）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskRuleConfigServiceImpl.enableRule`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 123 行）：`return ResponseEntity.ok(ApiResponse.success(result ? "启用成功" : "启用失败", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = riskRuleConfigService.enableRule(id);
        return ResponseEntity.ok(ApiResponse.success(result ? "启用成功" : "启用失败", result));
```

`RiskRuleConfigServiceImpl.enableRule`（`src/main/java/com/petshop/service/impl/RiskRuleConfigServiceImpl.java:64`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskRuleConfigServiceImpl.enableRule），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 140. `PUT /api/risk/rules/{id}/disable` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/risk/rules/{id}/disable`（Controller：`RiskRuleConfigController.disableRule`，`src/main/java/com/petshop/controller/api/RiskRuleConfigController.java:126`；方法头行 `127`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `RiskRuleConfigController.disableRule`（`src/main/java/com/petshop/controller/api/RiskRuleConfigController.java:127`）
  - `RiskRuleConfigServiceImpl.disableRule`（`src/main/java/com/petshop/service/impl/RiskRuleConfigServiceImpl.java:69`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RiskRuleConfigController.disableRule` → `RiskRuleConfigServiceImpl.disableRule` [遗留核心业务]（RiskRuleConfigController:128）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskRuleConfigServiceImpl.disableRule`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 129 行）：`return ResponseEntity.ok(ApiResponse.success(result ? "禁用成功" : "禁用失败", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = riskRuleConfigService.disableRule(id);
        return ResponseEntity.ok(ApiResponse.success(result ? "禁用成功" : "禁用失败", result));
```

`RiskRuleConfigServiceImpl.disableRule`（`src/main/java/com/petshop/service/impl/RiskRuleConfigServiceImpl.java:69`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskRuleConfigServiceImpl.disableRule），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 141. `PUT /api/risk/rules/{id}/version` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/risk/rules/{id}/version`（Controller：`RiskRuleConfigController.incrementVersion`，`src/main/java/com/petshop/controller/api/RiskRuleConfigController.java:132`；方法头行 `133`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `RiskRuleConfigController.incrementVersion`（`src/main/java/com/petshop/controller/api/RiskRuleConfigController.java:133`）
  - `RiskRuleConfigServiceImpl.incrementRuleVersion`（`src/main/java/com/petshop/service/impl/RiskRuleConfigServiceImpl.java:74`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RiskRuleConfigController.incrementVersion` → `RiskRuleConfigServiceImpl.incrementRuleVersion` [遗留核心业务]（RiskRuleConfigController:134）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskRuleConfigServiceImpl.incrementRuleVersion`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 135 行）：`return ResponseEntity.ok(ApiResponse.success(result ? "版本升级成功" : "版本升级失败", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = riskRuleConfigService.incrementRuleVersion(id);
        return ResponseEntity.ok(ApiResponse.success(result ? "版本升级成功" : "版本升级失败", result));
```

`RiskRuleConfigServiceImpl.incrementRuleVersion`（`src/main/java/com/petshop/service/impl/RiskRuleConfigServiceImpl.java:74`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskRuleConfigServiceImpl.incrementRuleVersion），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 142. `GET /api/risk/logs/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/risk/logs/{id}`（Controller：`RiskRuleHitLogController.getLogById`，`src/main/java/com/petshop/controller/api/RiskRuleHitLogController.java:27`；方法头行 `28`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<RiskRuleHitLogDTO>>`

**主要调用链**

- `RiskRuleHitLogController.getLogById`（`src/main/java/com/petshop/controller/api/RiskRuleHitLogController.java:28`）
  - `RiskRuleHitLogServiceImpl.getLogById`（`src/main/java/com/petshop/service/impl/RiskRuleHitLogServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RiskRuleHitLogController.getLogById` → `RiskRuleHitLogServiceImpl.getLogById` [遗留核心业务]（RiskRuleHitLogController:29）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskRuleHitLogServiceImpl.getLogById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `dto == null` 时 → `return ResponseEntity.status(404); .body(ApiResponse.error(404, "日志不存在"))`（RiskRuleHitLogController.getLogById:30）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `RiskRuleHitLogController.getLogById:30` `dto == null` → `return ResponseEntity.status(404); .body(ApiResponse.error(404, "日志不存在"))`
- **异常触发条件**：
  - `RiskRuleHitLogController.getLogById:31` 错误返回：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "日志不存在"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 31 行）：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "日志不存在"));`
  - Controller 返回（第 34 行）：`return ResponseEntity.ok(ApiResponse.success(dto));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        RiskRuleHitLogDTO dto = riskRuleHitLogService.getLogById(id);
        if (dto == null) {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404, "日志不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(dto));
```

`RiskRuleHitLogServiceImpl.getLogById`（`src/main/java/com/petshop/service/impl/RiskRuleHitLogServiceImpl.java:19`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskRuleHitLogServiceImpl.getLogById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 143. `GET /api/risk/logs` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/risk/logs`（Controller：`RiskRuleHitLogController.getLogs`，`src/main/java/com/petshop/controller/api/RiskRuleHitLogController.java:37`；方法头行 `38`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `RiskRuleHitLogController.getLogs`（`src/main/java/com/petshop/controller/api/RiskRuleHitLogController.java:38`）
  - `RiskRuleHitLogServiceImpl.getLogsByRuleId`（`src/main/java/com/petshop/service/impl/RiskRuleHitLogServiceImpl.java:24`）
  - `RiskRuleHitLogServiceImpl.getLogsByEntityTypeAndEntityId`（`src/main/java/com/petshop/service/impl/RiskRuleHitLogServiceImpl.java:29`）
  - `RiskRuleHitLogServiceImpl.getLogsByUserId`（`src/main/java/com/petshop/service/impl/RiskRuleHitLogServiceImpl.java:34`）
  - `RiskRuleHitLogServiceImpl.getLogsByMerchantId`（`src/main/java/com/petshop/service/impl/RiskRuleHitLogServiceImpl.java:39`）
  - `RiskRuleHitLogServiceImpl.getLogsByTimeRange`（`src/main/java/com/petshop/service/impl/RiskRuleHitLogServiceImpl.java:44`）
  - `RiskRuleHitLogServiceImpl.getLogsByPage`（`src/main/java/com/petshop/service/impl/RiskRuleHitLogServiceImpl.java:49`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RiskRuleHitLogController.getLogs` → `RiskRuleHitLogServiceImpl.getLogsByRuleId` [遗留核心业务]（RiskRuleHitLogController:52）；`RiskRuleHitLogController.getLogs` → `RiskRuleHitLogServiceImpl.getLogsByEntityTypeAndEntityId` [遗留核心业务]（RiskRuleHitLogController:54）；`RiskRuleHitLogController.getLogs` → `RiskRuleHitLogServiceImpl.getLogsByUserId` [遗留核心业务]（RiskRuleHitLogController:56）；`RiskRuleHitLogController.getLogs` → `RiskRuleHitLogServiceImpl.getLogsByMerchantId` [遗留核心业务]（RiskRuleHitLogController:58）；`RiskRuleHitLogController.getLogs` → `RiskRuleHitLogServiceImpl.getLogsByTimeRange` [遗留核心业务]（RiskRuleHitLogController:60）；`RiskRuleHitLogController.getLogs` → `RiskRuleHitLogServiceImpl.getLogsByPage` [遗留核心业务]（RiskRuleHitLogController:62）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskRuleHitLogServiceImpl.getLogsByRuleId`、`RiskRuleHitLogServiceImpl.getLogsByEntityTypeAndEntityId`、`RiskRuleHitLogServiceImpl.getLogsByUserId`、`RiskRuleHitLogServiceImpl.getLogsByMerchantId`、`RiskRuleHitLogServiceImpl.getLogsByTimeRange`、`RiskRuleHitLogServiceImpl.getLogsByPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `RiskRuleHitLogController.getLogs:51` `ruleId != null` → `logs = riskRuleHitLogService.getLogsByRuleId(ruleId)`
  - [分支] `RiskRuleHitLogController.getLogs:53` `entityType != null && entityId != null` → `logs = riskRuleHitLogService.getLogsByEntityTypeAndEntityId(entityType, entityId)`
  - [分支] `RiskRuleHitLogController.getLogs:55` `userId != null` → `logs = riskRuleHitLogService.getLogsByUserId(userId)`
  - [分支] `RiskRuleHitLogController.getLogs:57` `merchantId != null` → `logs = riskRuleHitLogService.getLogsByMerchantId(merchantId)`
  - [分支] `RiskRuleHitLogController.getLogs:59` `startTime != null && endTime != null` → `logs = riskRuleHitLogService.getLogsByTimeRange(startTime, endTime)`
  - [分支] `RiskRuleHitLogController.getLogs:61` `else（前面条件均不满足）` → `return ResponseEntity.ok(ApiResponse.success(response))`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 68 行）：`return ResponseEntity.ok(ApiResponse.success(response));`
  - Controller 返回（第 74 行）：`return ResponseEntity.ok(ApiResponse.success(response));`
  - 组装/转换：`RiskRuleHitLogController.getLogs` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<RiskRuleHitLogDTO> logs;

        if (ruleId != null) {
            logs = riskRuleHitLogService.getLogsByRuleId(ruleId);
        } else if (entityType != null && entityId != null) {
            logs = riskRuleHitLogService.getLogsByEntityTypeAndEntityId(entityType, entityId);
        } else if (userId != null) {
            logs = riskRuleHitLogService.getLogsByUserId(userId);
        } else if (merchantId != null) {
            logs = riskRuleHitLogService.getLogsByMerchantId(merchantId);
        } else if (startTime != null && endTime != null) {
            logs = riskRuleHitLogService.getLogsByTimeRange(startTime, endTime);
        } else {
            Page<RiskRuleHitLogDTO> pageResult = riskRuleHitLogService.getLogsByPage(page, size);
            Map<String, Object> response = new HashMap<>();
            response.put("records", pageResult.getRecords());
            response.put("total", pageResult.getTotal());
            response.put("page", pageResult.getCurrent());
            response.put("size", pageResult.getSize());
            return ResponseEntity.ok(ApiResponse.success(response));
        }

        Map<String, Object> response = new HashMap<>();
        response.put("records", logs);
    // …（已截断，共 26 行，其余见源码）
```

`RiskRuleHitLogServiceImpl.getLogsByRuleId`（`src/main/java/com/petshop/service/impl/RiskRuleHitLogServiceImpl.java:24`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 5 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskRuleHitLogServiceImpl.getLogsByRuleId、RiskRuleHitLogServiceImpl.getLogsByEntityTypeAndEntityId、RiskRuleHitLogServiceImpl.getLogsByUserId、RiskRuleHitLogServiceImpl.getLogsByMerchantId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 144. `GET /api/risk/logs/stats` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/risk/logs/stats`（Controller：`RiskRuleHitLogController.getStats`，`src/main/java/com/petshop/controller/api/RiskRuleHitLogController.java:77`；方法头行 `78`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `RiskRuleHitLogController.getStats`（`src/main/java/com/petshop/controller/api/RiskRuleHitLogController.java:78`）
  - `RiskRuleHitLogServiceImpl.countByRuleIdAndTimeRange`（`src/main/java/com/petshop/service/impl/RiskRuleHitLogServiceImpl.java:64`）
  - `RiskRuleHitLogServiceImpl.countByRuleId`（`src/main/java/com/petshop/service/impl/RiskRuleHitLogServiceImpl.java:54`）
  - `RiskRuleHitLogServiceImpl.countByTimeRange`（`src/main/java/com/petshop/service/impl/RiskRuleHitLogServiceImpl.java:59`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RiskRuleHitLogController.getStats` → `RiskRuleHitLogServiceImpl.countByRuleIdAndTimeRange` [遗留核心业务]（RiskRuleHitLogController:86）；`RiskRuleHitLogController.getStats` → `RiskRuleHitLogServiceImpl.countByRuleId` [遗留核心业务]（RiskRuleHitLogController:88）；`RiskRuleHitLogController.getStats` → `RiskRuleHitLogServiceImpl.countByTimeRange` [遗留核心业务]（RiskRuleHitLogController:90）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskRuleHitLogServiceImpl.countByRuleIdAndTimeRange`、`RiskRuleHitLogServiceImpl.countByRuleId`、`RiskRuleHitLogServiceImpl.countByTimeRange`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `RiskRuleHitLogController.getStats:85` `ruleId != null && startTime != null && endTime != null` → `stats.put("count", riskRuleHitLogService.countByRuleIdAndTimeRange(ruleId, startTime, endTime))`
  - [分支] `RiskRuleHitLogController.getStats:87` `ruleId != null` → `stats.put("count", riskRuleHitLogService.countByRuleId(ruleId))`
  - [分支] `RiskRuleHitLogController.getStats:89` `startTime != null && endTime != null` → `stats.put("count", riskRuleHitLogService.countByTimeRange(startTime, endTime))`
  - [分支] `RiskRuleHitLogController.getStats:91` `else（前面条件均不满足）` → `stats.put("count", 0)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 95 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：`RiskRuleHitLogController.getStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> stats = new HashMap<>();

        if (ruleId != null && startTime != null && endTime != null) {
            stats.put("count", riskRuleHitLogService.countByRuleIdAndTimeRange(ruleId, startTime, endTime));
        } else if (ruleId != null) {
            stats.put("count", riskRuleHitLogService.countByRuleId(ruleId));
        } else if (startTime != null && endTime != null) {
            stats.put("count", riskRuleHitLogService.countByTimeRange(startTime, endTime));
        } else {
            stats.put("count", 0);
        }

        return ResponseEntity.ok(ApiResponse.success(stats));
```

`RiskRuleHitLogServiceImpl.countByRuleIdAndTimeRange`（`src/main/java/com/petshop/service/impl/RiskRuleHitLogServiceImpl.java:64`；方法体共 1 行）：

```java
        return 0;
```

> 另有 2 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskRuleHitLogServiceImpl.countByRuleIdAndTimeRange、RiskRuleHitLogServiceImpl.countByRuleId、RiskRuleHitLogServiceImpl.countByTimeRange），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 145. `POST /api/risk/logs` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/risk/logs`（Controller：`RiskRuleHitLogController.createLog`，`src/main/java/com/petshop/controller/api/RiskRuleHitLogController.java:98`；方法头行 `99`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<RiskRuleHitLogDTO>>`

**主要调用链**

- `RiskRuleHitLogController.createLog`（`src/main/java/com/petshop/controller/api/RiskRuleHitLogController.java:99`）
  - `RiskRuleHitLogServiceImpl.createLog`（`src/main/java/com/petshop/service/impl/RiskRuleHitLogServiceImpl.java:69`）
  - `RiskRuleHitLogController.convertToDTO`（`src/main/java/com/petshop/controller/api/RiskRuleHitLogController.java:112`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RiskRuleHitLogController.createLog` → `RiskRuleHitLogServiceImpl.createLog` [遗留核心业务]（RiskRuleHitLogController:102）；`RiskRuleHitLogController.createLog` → `RiskRuleHitLogController.convertToDTO` [遗留核心业务]（RiskRuleHitLogController:103）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskRuleHitLogServiceImpl.createLog`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskRuleHitLogController.createLog:107` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "创建失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 104 行）：`return ResponseEntity.ok(ApiResponse.success("创建成功", dto));`
  - Controller 返回（第 107 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "创建失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            RiskRuleHitLog savedLog = riskRuleHitLogService.createLog(hitLog);
            RiskRuleHitLogDTO dto = convertToDTO(savedLog);
            return ResponseEntity.ok(ApiResponse.success("创建成功", dto));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "创建失败：" + e.getMessage()));
        }
```

`RiskRuleHitLogServiceImpl.createLog`（`src/main/java/com/petshop/service/impl/RiskRuleHitLogServiceImpl.java:69`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskRuleHitLogServiceImpl.createLog），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 146. `POST /api/risk/engine/execute` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/risk/engine/execute`（Controller：`RuleEngineController.executeRule`，`src/main/java/com/petshop/controller/api/RuleEngineController.java:24`；方法头行 `25`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `RuleEngineController.executeRule`（`src/main/java/com/petshop/controller/api/RuleEngineController.java:25`）
  - `RuleEngineServiceImpl.execute`（`src/main/java/com/petshop/service/impl/RuleEngineServiceImpl.java:14`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RuleEngineController.executeRule` → `RuleEngineServiceImpl.execute` [遗留核心业务]（RuleEngineController:28）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RuleEngineServiceImpl.execute`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `RuleEngineController.executeRule:31` `result != null` → `response.put("triggered", true); response.put("result", result)`
  - [分支] `RuleEngineController.executeRule:36` `else（前面条件均不满足）` → `response.put("triggered", false); response.put("message", "未触发任何规则")`
- **异常触发条件**：
  - `RuleEngineController.executeRule:44` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "执行失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 41 行）：`return ResponseEntity.ok(ApiResponse.success(response));`
  - Controller 返回（第 44 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "执行失败：" + e.getMessage()));`
  - 组装/转换：`RuleEngineController.executeRule` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            RuleEngineResult result = ruleEngineService.execute(request);

            Map<String, Object> response = new HashMap<>();
            if (result != null) {
                response.put("triggered", true);
                response.put("result", result);
                response.put("message", String.format("规则 [%s] 被触发，执行动作：%s",
                        result.getRuleName(), result.getActionType()));
            } else {
                response.put("triggered", false);
                response.put("message", "未触发任何规则");
            }

            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "执行失败：" + e.getMessage()));
        }
```

`RuleEngineServiceImpl.execute`（`src/main/java/com/petshop/service/impl/RuleEngineServiceImpl.java:14`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RuleEngineServiceImpl.execute），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 147. `POST /api/risk/engine/execute-all` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/risk/engine/execute-all`（Controller：`RuleEngineController.executeAllRules`，`src/main/java/com/petshop/controller/api/RuleEngineController.java:49`；方法头行 `50`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `RuleEngineController.executeAllRules`（`src/main/java/com/petshop/controller/api/RuleEngineController.java:50`）
  - `RuleEngineServiceImpl.executeAll`（`src/main/java/com/petshop/service/impl/RuleEngineServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RuleEngineController.executeAllRules` → `RuleEngineServiceImpl.executeAll` [遗留核心业务]（RuleEngineController:53）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RuleEngineServiceImpl.executeAll`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `RuleEngineController.executeAllRules:60` `!results.isEmpty()` → `response.put("message", String.format("共触发 %d 条规则", results.size()))`
  - [分支] `RuleEngineController.executeAllRules:62` `else（前面条件均不满足）` → `response.put("message", "未触发任何规则")`
- **异常触发条件**：
  - `RuleEngineController.executeAllRules:69` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "执行失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 66 行）：`return ResponseEntity.ok(ApiResponse.success(response));`
  - Controller 返回（第 69 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "执行失败：" + e.getMessage()));`
  - 组装/转换：`RuleEngineController.executeAllRules` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            List<RuleEngineResult> results = ruleEngineService.executeAll(request);

            Map<String, Object> response = new HashMap<>();
            response.put("triggered", !results.isEmpty());
            response.put("triggeredCount", results.size());
            response.put("results", results);

            if (!results.isEmpty()) {
                response.put("message", String.format("共触发 %d 条规则", results.size()));
            } else {
                response.put("message", "未触发任何规则");
            }

            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "执行失败：" + e.getMessage()));
        }
```

`RuleEngineServiceImpl.executeAll`（`src/main/java/com/petshop/service/impl/RuleEngineServiceImpl.java:19`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RuleEngineServiceImpl.executeAll），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 148. `POST /api/risk/engine/evaluate` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/risk/engine/evaluate`（Controller：`RuleEngineController.evaluateExpression`，`src/main/java/com/petshop/controller/api/RuleEngineController.java:74`；方法头行 `75`）
- **模块/用途**：`risk`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `RuleEngineController.evaluateExpression`（`src/main/java/com/petshop/controller/api/RuleEngineController.java:75`）
  - `RuleEngineServiceImpl.evaluateExpression`（`src/main/java/com/petshop/service/impl/RuleEngineServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RuleEngineController.evaluateExpression` → `RuleEngineServiceImpl.evaluateExpression` [遗留核心业务]（RuleEngineController:79）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RuleEngineServiceImpl.evaluateExpression`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RuleEngineController.evaluateExpression:83` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "评估失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 80 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - Controller 返回（第 83 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "评估失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            boolean result = ruleEngineService.evaluateExpression(expression, context);
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "评估失败：" + e.getMessage()));
        }
```

`RuleEngineServiceImpl.evaluateExpression`（`src/main/java/com/petshop/service/impl/RuleEngineServiceImpl.java:24`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RuleEngineServiceImpl.evaluateExpression），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 149. `GET /api/admin/risk/dashboard/overview` — 获取风控首页统计概览：获取风控首页的核心统计数据概览

- **接口标识**：`GET /api/admin/risk/dashboard/overview`（Controller：`RiskDashboardController.getOverview`，`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:34`；方法头行 `42`）
- **模块/用途**：`risk`；获取风控首页统计概览：获取风控首页的核心统计数据概览
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `RiskDashboardController.getOverview`（`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:42`）
  - `RiskDashboardServiceImpl.getOverview`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:53`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskDashboardServiceImpl.getOverview`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskDashboardController.getOverview:50` 错误返回：`return ApiResponse.error("获取统计概览失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 47 行）：`return ApiResponse.success(overview);`
  - Controller 返回（第 50 行）：`return ApiResponse.error("获取统计概览失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> overview = riskDashboardService.getOverview(dimension);
            return ApiResponse.success(overview);
        } catch (Exception e) {
            return ApiResponse.error("获取统计概览失败：" + e.getMessage());
        }
```

`RiskDashboardServiceImpl.getOverview`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:53`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskDashboardServiceImpl.getOverview），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 150. `GET /api/admin/risk/dashboard/trend` — 获取风险趋势分析：获取风险事件的趋势分析数据

- **接口标识**：`GET /api/admin/risk/dashboard/trend`（Controller：`RiskDashboardController.getRiskTrend`，`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:57`；方法头行 `64`）
- **模块/用途**：`risk`；获取风险趋势分析：获取风险事件的趋势分析数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `RiskDashboardController.getRiskTrend`（`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:64`）
  - `RiskDashboardServiceImpl.getRiskTrend`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:58`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskDashboardServiceImpl.getRiskTrend`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskDashboardController.getRiskTrend:75` 错误返回：`return ApiResponse.error("获取风险趋势分析失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 72 行）：`return ApiResponse.success(trend);`
  - Controller 返回（第 75 行）：`return ApiResponse.error("获取风险趋势分析失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> trend = riskDashboardService.getRiskTrend(startTime, endTime, timeGranularity, riskType);
            return ApiResponse.success(trend);
        } catch (Exception e) {
            return ApiResponse.error("获取风险趋势分析失败：" + e.getMessage());
        }
```

`RiskDashboardServiceImpl.getRiskTrend`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:58`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskDashboardServiceImpl.getRiskTrend），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 151. `GET /api/admin/risk/dashboard/distribution` — 获取风险分布统计：获取风险事件的分布统计数据

- **接口标识**：`GET /api/admin/risk/dashboard/distribution`（Controller：`RiskDashboardController.getRiskDistribution`，`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:82`；方法头行 `89`）
- **模块/用途**：`risk`；获取风险分布统计：获取风险事件的分布统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `RiskDashboardController.getRiskDistribution`（`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:89`）
  - `RiskDashboardServiceImpl.getRiskDistribution`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:63`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskDashboardServiceImpl.getRiskDistribution`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskDashboardController.getRiskDistribution:99` 错误返回：`return ApiResponse.error("获取风险分布统计失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 96 行）：`return ApiResponse.success(distribution);`
  - Controller 返回（第 99 行）：`return ApiResponse.error("获取风险分布统计失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> distribution = riskDashboardService.getRiskDistribution(dimension, startTime, endTime);
            return ApiResponse.success(distribution);
        } catch (Exception e) {
            return ApiResponse.error("获取风险分布统计失败：" + e.getMessage());
        }
```

`RiskDashboardServiceImpl.getRiskDistribution`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:63`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskDashboardServiceImpl.getRiskDistribution），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 152. `GET /api/admin/risk/dashboard/pending-list` — 获取待处理风险列表：获取待处理的风险事件列表

- **接口标识**：`GET /api/admin/risk/dashboard/pending-list`（Controller：`RiskDashboardController.getPendingRiskList`，`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:106`；方法头行 `113`）
- **模块/用途**：`risk`；获取待处理风险列表：获取待处理的风险事件列表
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `RiskDashboardController.getPendingRiskList`（`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:113`）
  - `RiskDashboardServiceImpl.getPendingRiskList`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:68`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskDashboardServiceImpl.getPendingRiskList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskDashboardController.getPendingRiskList:122` 错误返回：`return ApiResponse.error("获取待处理风险列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 119 行）：`return ApiResponse.success(pendingList);`
  - Controller 返回（第 122 行）：`return ApiResponse.error("获取待处理风险列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<Map<String, Object>> pendingList = riskDashboardService.getPendingRiskList(limit, riskType);
            return ApiResponse.success(pendingList);
        } catch (Exception e) {
            return ApiResponse.error("获取待处理风险列表失败：" + e.getMessage());
        }
```

`RiskDashboardServiceImpl.getPendingRiskList`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:68`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskDashboardServiceImpl.getPendingRiskList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 153. `GET /api/admin/risk/dashboard/transaction-stats` — 获取交易风控统计：获取交易风控相关的详细统计数据

- **接口标识**：`GET /api/admin/risk/dashboard/transaction-stats`（Controller：`RiskDashboardController.getTransactionStats`，`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:129`；方法头行 `136`）
- **模块/用途**：`risk`；获取交易风控统计：获取交易风控相关的详细统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `RiskDashboardController.getTransactionStats`（`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:136`）
  - `RiskDashboardServiceImpl.getTransactionStats`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:73`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskDashboardServiceImpl.getTransactionStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskDashboardController.getTransactionStats:145` 错误返回：`return ApiResponse.error("获取交易风控统计失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 142 行）：`return ApiResponse.success(stats);`
  - Controller 返回（第 145 行）：`return ApiResponse.error("获取交易风控统计失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> stats = riskDashboardService.getTransactionStats(startTime, endTime);
            return ApiResponse.success(stats);
        } catch (Exception e) {
            return ApiResponse.error("获取交易风控统计失败：" + e.getMessage());
        }
```

`RiskDashboardServiceImpl.getTransactionStats`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:73`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskDashboardServiceImpl.getTransactionStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 154. `GET /api/admin/risk/dashboard/content-stats` — 获取内容风控统计：获取内容风控相关的详细统计数据

- **接口标识**：`GET /api/admin/risk/dashboard/content-stats`（Controller：`RiskDashboardController.getContentStats`，`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:152`；方法头行 `159`）
- **模块/用途**：`risk`；获取内容风控统计：获取内容风控相关的详细统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `RiskDashboardController.getContentStats`（`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:159`）
  - `RiskDashboardServiceImpl.getContentStats`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:78`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskDashboardServiceImpl.getContentStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskDashboardController.getContentStats:168` 错误返回：`return ApiResponse.error("获取内容风控统计失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 165 行）：`return ApiResponse.success(stats);`
  - Controller 返回（第 168 行）：`return ApiResponse.error("获取内容风控统计失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> stats = riskDashboardService.getContentStats(startTime, endTime);
            return ApiResponse.success(stats);
        } catch (Exception e) {
            return ApiResponse.error("获取内容风控统计失败：" + e.getMessage());
        }
```

`RiskDashboardServiceImpl.getContentStats`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:78`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskDashboardServiceImpl.getContentStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 155. `GET /api/admin/risk/dashboard/qualification-stats` — 获取资质风控统计：获取资质风控相关的详细统计数据

- **接口标识**：`GET /api/admin/risk/dashboard/qualification-stats`（Controller：`RiskDashboardController.getQualificationStats`，`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:175`；方法头行 `182`）
- **模块/用途**：`risk`；获取资质风控统计：获取资质风控相关的详细统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `RiskDashboardController.getQualificationStats`（`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:182`）
  - `RiskDashboardServiceImpl.getQualificationStats`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:83`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskDashboardServiceImpl.getQualificationStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskDashboardController.getQualificationStats:191` 错误返回：`return ApiResponse.error("获取资质风控统计失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 188 行）：`return ApiResponse.success(stats);`
  - Controller 返回（第 191 行）：`return ApiResponse.error("获取资质风控统计失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> stats = riskDashboardService.getQualificationStats(startTime, endTime);
            return ApiResponse.success(stats);
        } catch (Exception e) {
            return ApiResponse.error("获取资质风控统计失败：" + e.getMessage());
        }
```

`RiskDashboardServiceImpl.getQualificationStats`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:83`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskDashboardServiceImpl.getQualificationStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 156. `GET /api/admin/risk/dashboard/data-stats` — 获取数据风控统计：获取数据风控相关的详细统计数据

- **接口标识**：`GET /api/admin/risk/dashboard/data-stats`（Controller：`RiskDashboardController.getDataStats`，`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:198`；方法头行 `205`）
- **模块/用途**：`risk`；获取数据风控统计：获取数据风控相关的详细统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `RiskDashboardController.getDataStats`（`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:205`）
  - `RiskDashboardServiceImpl.getDataStats`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:88`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskDashboardServiceImpl.getDataStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskDashboardController.getDataStats:214` 错误返回：`return ApiResponse.error("获取数据风控统计失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 211 行）：`return ApiResponse.success(stats);`
  - Controller 返回（第 214 行）：`return ApiResponse.error("获取数据风控统计失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> stats = riskDashboardService.getDataStats(startTime, endTime);
            return ApiResponse.success(stats);
        } catch (Exception e) {
            return ApiResponse.error("获取数据风控统计失败：" + e.getMessage());
        }
```

`RiskDashboardServiceImpl.getDataStats`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:88`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskDashboardServiceImpl.getDataStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 157. `GET /api/admin/risk/dashboard/security-stats` — 获取安全风控统计：获取安全风控相关的详细统计数据

- **接口标识**：`GET /api/admin/risk/dashboard/security-stats`（Controller：`RiskDashboardController.getSecurityStats`，`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:221`；方法头行 `228`）
- **模块/用途**：`risk`；获取安全风控统计：获取安全风控相关的详细统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `RiskDashboardController.getSecurityStats`（`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:228`）
  - `RiskDashboardServiceImpl.getSecurityStats`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:93`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskDashboardServiceImpl.getSecurityStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskDashboardController.getSecurityStats:237` 错误返回：`return ApiResponse.error("获取安全风控统计失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 234 行）：`return ApiResponse.success(stats);`
  - Controller 返回（第 237 行）：`return ApiResponse.error("获取安全风控统计失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> stats = riskDashboardService.getSecurityStats(startTime, endTime);
            return ApiResponse.success(stats);
        } catch (Exception e) {
            return ApiResponse.error("获取安全风控统计失败：" + e.getMessage());
        }
```

`RiskDashboardServiceImpl.getSecurityStats`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:93`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskDashboardServiceImpl.getSecurityStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 158. `GET /api/admin/risk/dashboard/warning-stats` — 获取预警统计：获取预警相关的详细统计数据

- **接口标识**：`GET /api/admin/risk/dashboard/warning-stats`（Controller：`RiskDashboardController.getWarningStats`，`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:244`；方法头行 `251`）
- **模块/用途**：`risk`；获取预警统计：获取预警相关的详细统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `RiskDashboardController.getWarningStats`（`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:251`）
  - `RiskDashboardServiceImpl.getWarningStats`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:98`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskDashboardServiceImpl.getWarningStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskDashboardController.getWarningStats:260` 错误返回：`return ApiResponse.error("获取预警统计失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 257 行）：`return ApiResponse.success(stats);`
  - Controller 返回（第 260 行）：`return ApiResponse.error("获取预警统计失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> stats = riskDashboardService.getWarningStats(startTime, endTime);
            return ApiResponse.success(stats);
        } catch (Exception e) {
            return ApiResponse.error("获取预警统计失败：" + e.getMessage());
        }
```

`RiskDashboardServiceImpl.getWarningStats`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:98`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskDashboardServiceImpl.getWarningStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 159. `GET /api/admin/risk/dashboard/level-distribution` — 获取风险等级分布：获取不同风险等级的事件分布

- **接口标识**：`GET /api/admin/risk/dashboard/level-distribution`（Controller：`RiskDashboardController.getLevelDistribution`，`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:267`；方法头行 `274`）
- **模块/用途**：`risk`；获取风险等级分布：获取不同风险等级的事件分布
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `RiskDashboardController.getLevelDistribution`（`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:274`）
  - `RiskDashboardServiceImpl.getLevelDistribution`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:103`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskDashboardServiceImpl.getLevelDistribution`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskDashboardController.getLevelDistribution:283` 错误返回：`return ApiResponse.error("获取风险等级分布失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 280 行）：`return ApiResponse.success(distribution);`
  - Controller 返回（第 283 行）：`return ApiResponse.error("获取风险等级分布失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> distribution = riskDashboardService.getLevelDistribution(startTime, endTime);
            return ApiResponse.success(distribution);
        } catch (Exception e) {
            return ApiResponse.error("获取风险等级分布失败：" + e.getMessage());
        }
```

`RiskDashboardServiceImpl.getLevelDistribution`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:103`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskDashboardServiceImpl.getLevelDistribution），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 160. `GET /api/admin/risk/dashboard/handle-efficiency` — 获取处理时效统计：获取风险事件处理时效统计

- **接口标识**：`GET /api/admin/risk/dashboard/handle-efficiency`（Controller：`RiskDashboardController.getHandleEfficiency`，`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:290`；方法头行 `297`）
- **模块/用途**：`risk`；获取处理时效统计：获取风险事件处理时效统计
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `RiskDashboardController.getHandleEfficiency`（`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:297`）
  - `RiskDashboardServiceImpl.getHandleEfficiency`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:108`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskDashboardServiceImpl.getHandleEfficiency`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskDashboardController.getHandleEfficiency:306` 错误返回：`return ApiResponse.error("获取处理时效统计失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 303 行）：`return ApiResponse.success(efficiency);`
  - Controller 返回（第 306 行）：`return ApiResponse.error("获取处理时效统计失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> efficiency = riskDashboardService.getHandleEfficiency(startTime, endTime);
            return ApiResponse.success(efficiency);
        } catch (Exception e) {
            return ApiResponse.error("获取处理时效统计失败：" + e.getMessage());
        }
```

`RiskDashboardServiceImpl.getHandleEfficiency`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:108`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskDashboardServiceImpl.getHandleEfficiency），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 161. `GET /api/admin/risk/dashboard/top-sources` — 获取 Top 风险来源统计：获取风险来源排名统计

- **接口标识**：`GET /api/admin/risk/dashboard/top-sources`（Controller：`RiskDashboardController.getTopSources`，`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:313`；方法头行 `320`）
- **模块/用途**：`risk`；获取 Top 风险来源统计：获取风险来源排名统计
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `RiskDashboardController.getTopSources`（`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:320`）
  - `RiskDashboardServiceImpl.getTopSources`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:113`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskDashboardServiceImpl.getTopSources`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskDashboardController.getTopSources:330` 错误返回：`return ApiResponse.error("获取 Top 风险来源统计失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 327 行）：`return ApiResponse.success(topSources);`
  - Controller 返回（第 330 行）：`return ApiResponse.error("获取 Top 风险来源统计失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<Map<String, Object>> topSources = riskDashboardService.getTopSources(limit, startTime, endTime);
            return ApiResponse.success(topSources);
        } catch (Exception e) {
            return ApiResponse.error("获取 Top 风险来源统计失败：" + e.getMessage());
        }
```

`RiskDashboardServiceImpl.getTopSources`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:113`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskDashboardServiceImpl.getTopSources），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 162. `GET /api/admin/risk/dashboard/realtime-activities` — 获取实时风险动态：获取最近的风险事件动态

- **接口标识**：`GET /api/admin/risk/dashboard/realtime-activities`（Controller：`RiskDashboardController.getRealtimeActivities`，`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:337`；方法头行 `344`）
- **模块/用途**：`risk`；获取实时风险动态：获取最近的风险事件动态
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `RiskDashboardController.getRealtimeActivities`（`src/main/java/com/petshop/controller/api/risk/RiskDashboardController.java:344`）
  - `RiskDashboardServiceImpl.getRealtimeActivities`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:118`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskDashboardServiceImpl.getRealtimeActivities`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskDashboardController.getRealtimeActivities:352` 错误返回：`return ApiResponse.error("获取实时风险动态失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 349 行）：`return ApiResponse.success(activities);`
  - Controller 返回（第 352 行）：`return ApiResponse.error("获取实时风险动态失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<Map<String, Object>> activities = riskDashboardService.getRealtimeActivities(limit);
            return ApiResponse.success(activities);
        } catch (Exception e) {
            return ApiResponse.error("获取实时风险动态失败：" + e.getMessage());
        }
```

`RiskDashboardServiceImpl.getRealtimeActivities`（`src/main/java/com/petshop/service/risk/impl/RiskDashboardServiceImpl.java:118`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskDashboardServiceImpl.getRealtimeActivities），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 163. `GET /api/admin/risk/qualification/audit-list` — 获取资质审核列表：获取待审核、已审核的资质列表

- **接口标识**：`GET /api/admin/risk/qualification/audit-list`（Controller：`RiskQualificationController.getAuditList`，`src/main/java/com/petshop/controller/api/risk/RiskQualificationController.java:37`；方法头行 `45`）
- **模块/用途**：`risk`；获取资质审核列表：获取待审核、已审核的资质列表
- **返回类型**：`ApiResponse<PageResult<MerchantQualification>>`

**主要调用链**

- `RiskQualificationController.getAuditList`（`src/main/java/com/petshop/controller/api/risk/RiskQualificationController.java:45`）
  - `MerchantQualificationServiceImpl.getAuditList`（`src/main/java/com/petshop/service/risk/impl/MerchantQualificationServiceImpl.java:68`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantQualificationServiceImpl.getAuditList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskQualificationController.getAuditList:59` 错误返回：`return ApiResponse.error("获取资质审核列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 56 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 59 行）：`return ApiResponse.error("获取资质审核列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            PageResult<MerchantQualification> result = merchantQualificationService.getAuditList(page, size, qualificationType, auditStatus, merchantId, startTime, endTime);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error("获取资质审核列表失败：" + e.getMessage());
        }
```

`MerchantQualificationServiceImpl.getAuditList`（`src/main/java/com/petshop/service/risk/impl/MerchantQualificationServiceImpl.java:68`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：RiskQualificationController.getAuditList:55 接收者 merchantQualificationService 静态匹配到多个实现类：MerchantQualificationServiceImpl, MerchantQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（MerchantQualificationServiceImpl.getAuditList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 164. `GET /api/admin/risk/qualification/{id}` — 获取资质详情：根据 ID 获取资质详细信息

- **接口标识**：`GET /api/admin/risk/qualification/{id}`（Controller：`RiskQualificationController.getDetail`，`src/main/java/com/petshop/controller/api/risk/RiskQualificationController.java:66`；方法头行 `74`）
- **模块/用途**：`risk`；获取资质详情：根据 ID 获取资质详细信息
- **返回类型**：`ApiResponse<MerchantQualification>`

**主要调用链**

- `RiskQualificationController.getDetail`（`src/main/java/com/petshop/controller/api/risk/RiskQualificationController.java:74`）
  - `MerchantQualificationServiceImpl.getDetail`（`src/main/java/com/petshop/service/risk/impl/MerchantQualificationServiceImpl.java:73`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantQualificationServiceImpl.getDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `qualification == null` 时 → `return ApiResponse.error("记录不存在")`（RiskQualificationController.getDetail:79）。
- **关键分支条件**：
  - [拒绝/异常] `RiskQualificationController.getDetail:79` `qualification == null` → `return ApiResponse.error("记录不存在")`
- **异常触发条件**：
  - `RiskQualificationController.getDetail:80` 错误返回：`return ApiResponse.error("记录不存在");`
  - `RiskQualificationController.getDetail:85` 错误返回：`return ApiResponse.error("获取资质详情失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 80 行）：`return ApiResponse.error("记录不存在");`
  - Controller 返回（第 82 行）：`return ApiResponse.success(qualification);`
  - Controller 返回（第 85 行）：`return ApiResponse.error("获取资质详情失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantQualification qualification = merchantQualificationService.getDetail(id);
            if (qualification == null) {
                return ApiResponse.error("记录不存在");
            }
            return ApiResponse.success(qualification);
        } catch (Exception e) {
            return ApiResponse.error("获取资质详情失败：" + e.getMessage());
        }
```

`MerchantQualificationServiceImpl.getDetail`（`src/main/java/com/petshop/service/risk/impl/MerchantQualificationServiceImpl.java:73`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：RiskQualificationController.getDetail:78 接收者 merchantQualificationService 静态匹配到多个实现类：MerchantQualificationServiceImpl, MerchantQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（MerchantQualificationServiceImpl.getDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 165. `POST /api/admin/risk/qualification/audit` — 审核资质：对商家资质进行审核，包括通过、拒绝等操作

- **接口标识**：`POST /api/admin/risk/qualification/audit`（Controller：`RiskQualificationController.auditQualification`，`src/main/java/com/petshop/controller/api/risk/RiskQualificationController.java:92`；方法头行 `100`）
- **模块/用途**：`risk`；审核资质：对商家资质进行审核，包括通过、拒绝等操作
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `RiskQualificationController.auditQualification`（`src/main/java/com/petshop/controller/api/risk/RiskQualificationController.java:100`）
  - `MerchantQualificationServiceImpl.auditQualification`（`src/main/java/com/petshop/service/risk/impl/MerchantQualificationServiceImpl.java:43`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantQualificationServiceImpl.auditQualification`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskQualificationController.auditQualification:108` 错误返回：`return ApiResponse.error("审核失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 105 行）：`return ApiResponse.success("审核成功");`
  - Controller 返回（第 108 行）：`return ApiResponse.error("审核失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            merchantQualificationService.auditQualification(request);
            return ApiResponse.success("审核成功");
        } catch (Exception e) {
            return ApiResponse.error("审核失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：RiskQualificationController.auditQualification:104 接收者 merchantQualificationService 静态匹配到多个实现类：MerchantQualificationServiceImpl, MerchantQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（MerchantQualificationServiceImpl.auditQualification），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 166. `GET /api/admin/risk/qualification/expiring-list` — 获取资质到期提醒列表：获取即将到期的资质列表

- **接口标识**：`GET /api/admin/risk/qualification/expiring-list`（Controller：`RiskQualificationController.getExpiringList`，`src/main/java/com/petshop/controller/api/risk/RiskQualificationController.java:115`；方法头行 `122`）
- **模块/用途**：`risk`；获取资质到期提醒列表：获取即将到期的资质列表
- **返回类型**：`ApiResponse<PageResult<MerchantQualification>>`

**主要调用链**

- `RiskQualificationController.getExpiringList`（`src/main/java/com/petshop/controller/api/risk/RiskQualificationController.java:122`）
  - `MerchantQualificationServiceImpl.getExpiringList`（`src/main/java/com/petshop/service/risk/impl/MerchantQualificationServiceImpl.java:78`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantQualificationServiceImpl.getExpiringList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskQualificationController.getExpiringList:132` 错误返回：`return ApiResponse.error("获取资质到期提醒列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 129 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 132 行）：`return ApiResponse.error("获取资质到期提醒列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            PageResult<MerchantQualification> result = merchantQualificationService.getExpiringList(page, size, days);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error("获取资质到期提醒列表失败：" + e.getMessage());
        }
```

`MerchantQualificationServiceImpl.getExpiringList`（`src/main/java/com/petshop/service/risk/impl/MerchantQualificationServiceImpl.java:78`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：RiskQualificationController.getExpiringList:128 接收者 merchantQualificationService 静态匹配到多个实现类：MerchantQualificationServiceImpl, MerchantQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（MerchantQualificationServiceImpl.getExpiringList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 167. `GET /api/admin/risk/qualification/expired-list` — 获取已过期资质列表：获取已过期的资质列表

- **接口标识**：`GET /api/admin/risk/qualification/expired-list`（Controller：`RiskQualificationController.getExpiredList`，`src/main/java/com/petshop/controller/api/risk/RiskQualificationController.java:139`；方法头行 `146`）
- **模块/用途**：`risk`；获取已过期资质列表：获取已过期的资质列表
- **返回类型**：`ApiResponse<PageResult<MerchantQualification>>`

**主要调用链**

- `RiskQualificationController.getExpiredList`（`src/main/java/com/petshop/controller/api/risk/RiskQualificationController.java:146`）
  - `MerchantQualificationServiceImpl.getExpiredList`（`src/main/java/com/petshop/service/risk/impl/MerchantQualificationServiceImpl.java:83`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantQualificationServiceImpl.getExpiredList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskQualificationController.getExpiredList:156` 错误返回：`return ApiResponse.error("获取已过期资质列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 153 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 156 行）：`return ApiResponse.error("获取已过期资质列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            PageResult<MerchantQualification> result = merchantQualificationService.getExpiredList(page, size, merchantId);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error("获取已过期资质列表失败：" + e.getMessage());
        }
```

`MerchantQualificationServiceImpl.getExpiredList`（`src/main/java/com/petshop/service/risk/impl/MerchantQualificationServiceImpl.java:83`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：RiskQualificationController.getExpiredList:152 接收者 merchantQualificationService 静态匹配到多个实现类：MerchantQualificationServiceImpl, MerchantQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（MerchantQualificationServiceImpl.getExpiredList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 168. `GET /api/admin/risk/qualification/fake-list` — 获取虚假资质列表：获取被标记为虚假的资质列表

- **接口标识**：`GET /api/admin/risk/qualification/fake-list`（Controller：`RiskQualificationController.getFakeList`，`src/main/java/com/petshop/controller/api/risk/RiskQualificationController.java:163`；方法头行 `170`）
- **模块/用途**：`risk`；获取虚假资质列表：获取被标记为虚假的资质列表
- **返回类型**：`ApiResponse<PageResult<MerchantQualification>>`

**主要调用链**

- `RiskQualificationController.getFakeList`（`src/main/java/com/petshop/controller/api/risk/RiskQualificationController.java:170`）
  - `MerchantQualificationServiceImpl.getFakeList`（`src/main/java/com/petshop/service/risk/impl/MerchantQualificationServiceImpl.java:88`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantQualificationServiceImpl.getFakeList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskQualificationController.getFakeList:182` 错误返回：`return ApiResponse.error("获取虚假资质列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 179 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 182 行）：`return ApiResponse.error("获取虚假资质列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            PageResult<MerchantQualification> result = merchantQualificationService.getFakeList(page, size, merchantId, startTime, endTime);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error("获取虚假资质列表失败：" + e.getMessage());
        }
```

`MerchantQualificationServiceImpl.getFakeList`（`src/main/java/com/petshop/service/risk/impl/MerchantQualificationServiceImpl.java:88`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：RiskQualificationController.getFakeList:178 接收者 merchantQualificationService 静态匹配到多个实现类：MerchantQualificationServiceImpl, MerchantQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（MerchantQualificationServiceImpl.getFakeList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 169. `POST /api/admin/risk/qualification/mark-fake` — 标记虚假资质：将资质标记为虚假资质

- **接口标识**：`POST /api/admin/risk/qualification/mark-fake`（Controller：`RiskQualificationController.markFakeQualification`，`src/main/java/com/petshop/controller/api/risk/RiskQualificationController.java:189`；方法头行 `197`）
- **模块/用途**：`risk`；标记虚假资质：将资质标记为虚假资质
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `RiskQualificationController.markFakeQualification`（`src/main/java/com/petshop/controller/api/risk/RiskQualificationController.java:197`）
  - `MerchantQualificationServiceImpl.markFakeQualification`（`src/main/java/com/petshop/service/risk/impl/MerchantQualificationServiceImpl.java:93`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantQualificationServiceImpl.markFakeQualification`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskQualificationController.markFakeQualification:207` 错误返回：`return ApiResponse.error("标记失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 204 行）：`return ApiResponse.success("标记成功");`
  - Controller 返回（第 207 行）：`return ApiResponse.error("标记失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            merchantQualificationService.markFakeQualification(id, reason, remark);
            return ApiResponse.success("标记成功");
        } catch (Exception e) {
            return ApiResponse.error("标记失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：RiskQualificationController.markFakeQualification:203 接收者 merchantQualificationService 静态匹配到多个实现类：MerchantQualificationServiceImpl, MerchantQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（MerchantQualificationServiceImpl.markFakeQualification），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 170. `POST /api/admin/risk/qualification/cancel-fake` — 取消虚假资质标记：取消资质的虚假标记

- **接口标识**：`POST /api/admin/risk/qualification/cancel-fake`（Controller：`RiskQualificationController.cancelFakeQualification`，`src/main/java/com/petshop/controller/api/risk/RiskQualificationController.java:214`；方法头行 `222`）
- **模块/用途**：`risk`；取消虚假资质标记：取消资质的虚假标记
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `RiskQualificationController.cancelFakeQualification`（`src/main/java/com/petshop/controller/api/risk/RiskQualificationController.java:222`）
  - `MerchantQualificationServiceImpl.cancelFakeQualification`（`src/main/java/com/petshop/service/risk/impl/MerchantQualificationServiceImpl.java:98`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantQualificationServiceImpl.cancelFakeQualification`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskQualificationController.cancelFakeQualification:231` 错误返回：`return ApiResponse.error("取消失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 228 行）：`return ApiResponse.success("取消成功");`
  - Controller 返回（第 231 行）：`return ApiResponse.error("取消失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            merchantQualificationService.cancelFakeQualification(id, reason);
            return ApiResponse.success("取消成功");
        } catch (Exception e) {
            return ApiResponse.error("取消失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：RiskQualificationController.cancelFakeQualification:227 接收者 merchantQualificationService 静态匹配到多个实现类：MerchantQualificationServiceImpl, MerchantQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（MerchantQualificationServiceImpl.cancelFakeQualification），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 171. `GET /api/admin/risk/qualification/statistics` — 获取资质统计：获取资质相关统计数据

- **接口标识**：`GET /api/admin/risk/qualification/statistics`（Controller：`RiskQualificationController.getStatistics`，`src/main/java/com/petshop/controller/api/risk/RiskQualificationController.java:238`；方法头行 `245`）
- **模块/用途**：`risk`；获取资质统计：获取资质相关统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `RiskQualificationController.getStatistics`（`src/main/java/com/petshop/controller/api/risk/RiskQualificationController.java:245`）
  - `MerchantQualificationServiceImpl.getStatistics`（`src/main/java/com/petshop/service/risk/impl/MerchantQualificationServiceImpl.java:103`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantQualificationServiceImpl.getStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskQualificationController.getStatistics:254` 错误返回：`return ApiResponse.error("获取资质统计失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 251 行）：`return ApiResponse.success(statistics);`
  - Controller 返回（第 254 行）：`return ApiResponse.error("获取资质统计失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> statistics = merchantQualificationService.getStatistics(startTime, endTime);
            return ApiResponse.success(statistics);
        } catch (Exception e) {
            return ApiResponse.error("获取资质统计失败：" + e.getMessage());
        }
```

`MerchantQualificationServiceImpl.getStatistics`（`src/main/java/com/petshop/service/risk/impl/MerchantQualificationServiceImpl.java:103`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：RiskQualificationController.getStatistics:250 接收者 merchantQualificationService 静态匹配到多个实现类：MerchantQualificationServiceImpl, MerchantQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（MerchantQualificationServiceImpl.getStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 172. `POST /api/admin/risk/qualification/batch-audit` — 批量审核资质：批量审核多个资质

- **接口标识**：`POST /api/admin/risk/qualification/batch-audit`（Controller：`RiskQualificationController.batchAuditQualification`，`src/main/java/com/petshop/controller/api/risk/RiskQualificationController.java:261`；方法头行 `269`）
- **模块/用途**：`risk`；批量审核资质：批量审核多个资质
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `RiskQualificationController.batchAuditQualification`（`src/main/java/com/petshop/controller/api/risk/RiskQualificationController.java:269`）
  - `MerchantQualificationServiceImpl.batchAuditQualification`（`src/main/java/com/petshop/service/risk/impl/MerchantQualificationServiceImpl.java:108`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantQualificationServiceImpl.batchAuditQualification`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskQualificationController.batchAuditQualification:279` 错误返回：`return ApiResponse.error("批量审核失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 276 行）：`return ApiResponse.success("批量审核成功");`
  - Controller 返回（第 279 行）：`return ApiResponse.error("批量审核失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            merchantQualificationService.batchAuditQualification(ids, auditResult, auditRemark);
            return ApiResponse.success("批量审核成功");
        } catch (Exception e) {
            return ApiResponse.error("批量审核失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：RiskQualificationController.batchAuditQualification:275 接收者 merchantQualificationService 静态匹配到多个实现类：MerchantQualificationServiceImpl, MerchantQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（MerchantQualificationServiceImpl.batchAuditQualification），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 173. `POST /api/admin/risk/qualification/send-expire-notice` — 发送到期提醒通知：向商家发送资质到期提醒通知

- **接口标识**：`POST /api/admin/risk/qualification/send-expire-notice`（Controller：`RiskQualificationController.sendExpireNotice`，`src/main/java/com/petshop/controller/api/risk/RiskQualificationController.java:286`；方法头行 `294`）
- **模块/用途**：`risk`；发送到期提醒通知：向商家发送资质到期提醒通知
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `RiskQualificationController.sendExpireNotice`（`src/main/java/com/petshop/controller/api/risk/RiskQualificationController.java:294`）
  - `MerchantQualificationServiceImpl.sendExpireNotice`（`src/main/java/com/petshop/service/risk/impl/MerchantQualificationServiceImpl.java:113`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantQualificationServiceImpl.sendExpireNotice`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskQualificationController.sendExpireNotice:302` 错误返回：`return ApiResponse.error("发送失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 299 行）：`return ApiResponse.success("发送成功");`
  - Controller 返回（第 302 行）：`return ApiResponse.error("发送失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            merchantQualificationService.sendExpireNotice(id);
            return ApiResponse.success("发送成功");
        } catch (Exception e) {
            return ApiResponse.error("发送失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：RiskQualificationController.sendExpireNotice:298 接收者 merchantQualificationService 静态匹配到多个实现类：MerchantQualificationServiceImpl, MerchantQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（MerchantQualificationServiceImpl.sendExpireNotice），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 174. `GET /api/admin/risk/rules/list` — 获取风控规则列表：获取风控规则列表，支持分页、筛选

- **接口标识**：`GET /api/admin/risk/rules/list`（Controller：`RiskRuleController.getRiskRuleList`，`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:41`；方法头行 `49`）
- **模块/用途**：`risk`；获取风控规则列表：获取风控规则列表，支持分页、筛选
- **返回类型**：`ApiResponse<PageResult<RiskRule>>`

**主要调用链**

- `RiskRuleController.getRiskRuleList`（`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:49`）
  - `RiskRuleServiceImpl.getRules`（`src/main/java/com/petshop/service/risk/impl/RiskRuleServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskRuleServiceImpl.getRules`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskRuleController.getRiskRuleList:70` 错误返回：`return ApiResponse.error("获取风控规则列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 67 行）：`return ApiResponse.success(pageResult);`
  - Controller 返回（第 70 行）：`return ApiResponse.error("获取风控规则列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Page<RiskRule> mpPage = new Page<>(page, size);
            Boolean enabled = "enabled".equals(status) ? true : ("disabled".equals(status) ? false : null);
            Page<RiskRule> result = riskRuleService.getRules(mpPage, ruleType, enabled);

            PageResult<RiskRule> pageResult = new PageResult<>();
            pageResult.setList(result.getRecords());
            pageResult.setTotal(result.getTotal());
            pageResult.setCurrent(result.getCurrent());
            pageResult.setSize(result.getSize());
            return ApiResponse.success(pageResult);
        } catch (Exception e) {
            return ApiResponse.error("获取风控规则列表失败：" + e.getMessage());
        }
```

`RiskRuleServiceImpl.getRules`（`src/main/java/com/petshop/service/risk/impl/RiskRuleServiceImpl.java:20`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskRuleServiceImpl.getRules），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 175. `GET /api/admin/risk/rules/{id}` — 获取风控规则详情：根据 ID 获取风控规则详细信息

- **接口标识**：`GET /api/admin/risk/rules/{id}`（Controller：`RiskRuleController.getRiskRuleDetail`，`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:74`；方法头行 `82`）
- **模块/用途**：`risk`；获取风控规则详情：根据 ID 获取风控规则详细信息
- **返回类型**：`ApiResponse<RiskRule>`

**主要调用链**

- `RiskRuleController.getRiskRuleDetail`（`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:82`）
  - `BaseMapper.selectById` **[READ]** 表 `risk_rule`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/risk/impl/RiskRuleServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:82）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`risk_rule`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectById` 查 `risk_rule`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `rule == null` 时 → `return ApiResponse.error("记录不存在")`（RiskRuleController.getRiskRuleDetail:87）。
- **关键分支条件**：
  - [拒绝/异常] `RiskRuleController.getRiskRuleDetail:87` `rule == null` → `return ApiResponse.error("记录不存在")`
- **异常触发条件**：
  - `RiskRuleController.getRiskRuleDetail:88` 错误返回：`return ApiResponse.error("记录不存在");`
  - `RiskRuleController.getRiskRuleDetail:93` 错误返回：`return ApiResponse.error("获取风控规则详情失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 88 行）：`return ApiResponse.error("记录不存在");`
  - Controller 返回（第 90 行）：`return ApiResponse.success(rule);`
  - Controller 返回（第 93 行）：`return ApiResponse.error("获取风控规则详情失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            RiskRule rule = riskRuleService.getById(id.intValue());
            if (rule == null) {
                return ApiResponse.error("记录不存在");
            }
            return ApiResponse.success(rule);
        } catch (Exception e) {
            return ApiResponse.error("获取风控规则详情失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 176. `POST /api/admin/risk/rules` — 创建风控规则：添加新的风控规则

- **接口标识**：`POST /api/admin/risk/rules`（Controller：`RiskRuleController.createRiskRule`，`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:97`；方法头行 `105`）
- **模块/用途**：`risk`；创建风控规则：添加新的风控规则
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `RiskRuleController.createRiskRule`（`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:105`）
  - `RiskRuleServiceImpl.createRule`（`src/main/java/com/petshop/service/risk/impl/RiskRuleServiceImpl.java:17`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskRuleServiceImpl.createRule`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
- **关键分支条件**：
  - [分支] `RiskRuleController.createRiskRule:118` `success` → `return ApiResponse.success("创建成功")`
- **异常触发条件**：
  - `RiskRuleController.createRiskRule:121` 错误返回：`return ApiResponse.error("创建失败");`
  - `RiskRuleController.createRiskRule:124` 错误返回：`return ApiResponse.error("创建失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 119 行）：`return ApiResponse.success("创建成功");`
  - Controller 返回（第 121 行）：`return ApiResponse.error("创建失败");`
  - Controller 返回（第 124 行）：`return ApiResponse.error("创建失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            boolean success = riskRuleService.createRule(
                    request.getRuleCode(),
                    request.getRuleName(),
                    request.getRuleType(),
                    request.getExpression(),
                    request.getAction(),
                    request.getPriority() != null ? request.getPriority() : 0,
                    request.getEnabled() != null && request.getEnabled()
            );
            if (success) {
                return ApiResponse.success("创建成功");
            }
            return ApiResponse.error("创建失败");
        } catch (Exception e) {
            return ApiResponse.error("创建失败：" + e.getMessage());
        }
```

`RiskRuleServiceImpl.createRule`（`src/main/java/com/petshop/service/risk/impl/RiskRuleServiceImpl.java:17`；方法体共 1 行）：

```java
 return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskRuleServiceImpl.createRule），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 177. `PUT /api/admin/risk/rules/{id}` — 更新风控规则：更新风控规则信息

- **接口标识**：`PUT /api/admin/risk/rules/{id}`（Controller：`RiskRuleController.updateRiskRule`，`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:128`；方法头行 `137`）
- **模块/用途**：`risk`；更新风控规则：更新风控规则信息
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `RiskRuleController.updateRiskRule`（`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:137`）
  - `RiskRuleServiceImpl.updateRule`（`src/main/java/com/petshop/service/risk/impl/RiskRuleServiceImpl.java:18`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskRuleServiceImpl.updateRule`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
- **关键分支条件**：
  - [分支] `RiskRuleController.updateRiskRule:150` `success` → `return ApiResponse.success("更新成功")`
- **异常触发条件**：
  - `RiskRuleController.updateRiskRule:153` 错误返回：`return ApiResponse.error("更新失败");`
  - `RiskRuleController.updateRiskRule:156` 错误返回：`return ApiResponse.error("更新失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 151 行）：`return ApiResponse.success("更新成功");`
  - Controller 返回（第 153 行）：`return ApiResponse.error("更新失败");`
  - Controller 返回（第 156 行）：`return ApiResponse.error("更新失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            boolean success = riskRuleService.updateRule(
                    id.intValue(),
                    request.getRuleName(),
                    request.getRuleExpression(),
                    request.getAction(),
                    request.getPriority() != null ? request.getPriority() : 0,
                    request.getEnabled() != null && request.getEnabled()
            );
            if (success) {
                return ApiResponse.success("更新成功");
            }
            return ApiResponse.error("更新失败");
        } catch (Exception e) {
            return ApiResponse.error("更新失败：" + e.getMessage());
        }
```

`RiskRuleServiceImpl.updateRule`（`src/main/java/com/petshop/service/risk/impl/RiskRuleServiceImpl.java:18`；方法体共 1 行）：

```java
 return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskRuleServiceImpl.updateRule），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 178. `DELETE /api/admin/risk/rules/{id}` — 删除风控规则：删除风控规则

- **接口标识**：`DELETE /api/admin/risk/rules/{id}`（Controller：`RiskRuleController.deleteRiskRule`，`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:160`；方法头行 `168`）
- **模块/用途**：`risk`；删除风控规则：删除风控规则
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `RiskRuleController.deleteRiskRule`（`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:168`）
  - `RiskRuleServiceImpl.deleteRule`（`src/main/java/com/petshop/service/risk/impl/RiskRuleServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskRuleServiceImpl.deleteRule`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskRuleController.deleteRiskRule:176` 错误返回：`return ApiResponse.error("删除失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 173 行）：`return ApiResponse.success("删除成功");`
  - Controller 返回（第 176 行）：`return ApiResponse.error("删除失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            riskRuleService.deleteRule(id.intValue());
            return ApiResponse.success("删除成功");
        } catch (Exception e) {
            return ApiResponse.error("删除失败：" + e.getMessage());
        }
```

`RiskRuleServiceImpl.deleteRule`（`src/main/java/com/petshop/service/risk/impl/RiskRuleServiceImpl.java:19`；方法体共 1 行）：

```java
 return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskRuleServiceImpl.deleteRule），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 179. `DELETE /api/admin/risk/rules/batch` — 批量删除风控规则：批量删除多个风控规则

- **接口标识**：`DELETE /api/admin/risk/rules/batch`（Controller：`RiskRuleController.batchDeleteRiskRule`，`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:180`；方法头行 `188`）
- **模块/用途**：`risk`；批量删除风控规则：批量删除多个风控规则
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `RiskRuleController.batchDeleteRiskRule`（`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:188`）
  - `RiskRuleServiceImpl.deleteRule`（`src/main/java/com/petshop/service/risk/impl/RiskRuleServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskRuleServiceImpl.deleteRule`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskRuleController.batchDeleteRiskRule:198` 错误返回：`return ApiResponse.error("批量删除失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 195 行）：`return ApiResponse.success("批量删除成功");`
  - Controller 返回（第 198 行）：`return ApiResponse.error("批量删除失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            for (Long id : ids) {
                riskRuleService.deleteRule(id.intValue());
            }
            return ApiResponse.success("批量删除成功");
        } catch (Exception e) {
            return ApiResponse.error("批量删除失败：" + e.getMessage());
        }
```

`RiskRuleServiceImpl.deleteRule`（`src/main/java/com/petshop/service/risk/impl/RiskRuleServiceImpl.java:19`；方法体共 1 行）：

```java
 return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskRuleServiceImpl.deleteRule），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 180. `POST /api/admin/risk/rules/{id}/enable` — 启用风控规则：启用风控规则

- **接口标识**：`POST /api/admin/risk/rules/{id}/enable`（Controller：`RiskRuleController.enableRiskRule`，`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:202`；方法头行 `210`）
- **模块/用途**：`risk`；启用风控规则：启用风控规则
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `RiskRuleController.enableRiskRule`（`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:210`）
  - `RiskRuleServiceImpl.toggleRule`（`src/main/java/com/petshop/service/risk/impl/RiskRuleServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskRuleServiceImpl.toggleRule`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskRuleController.enableRiskRule:218` 错误返回：`return ApiResponse.error("启用失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 215 行）：`return ApiResponse.success("启用成功");`
  - Controller 返回（第 218 行）：`return ApiResponse.error("启用失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            riskRuleService.toggleRule(id.intValue(), true);
            return ApiResponse.success("启用成功");
        } catch (Exception e) {
            return ApiResponse.error("启用失败：" + e.getMessage());
        }
```

`RiskRuleServiceImpl.toggleRule`（`src/main/java/com/petshop/service/risk/impl/RiskRuleServiceImpl.java:21`；方法体共 1 行）：

```java
 return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskRuleServiceImpl.toggleRule），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 181. `POST /api/admin/risk/rules/{id}/disable` — 禁用风控规则：禁用风控规则

- **接口标识**：`POST /api/admin/risk/rules/{id}/disable`（Controller：`RiskRuleController.disableRiskRule`，`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:222`；方法头行 `230`）
- **模块/用途**：`risk`；禁用风控规则：禁用风控规则
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `RiskRuleController.disableRiskRule`（`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:230`）
  - `RiskRuleServiceImpl.toggleRule`（`src/main/java/com/petshop/service/risk/impl/RiskRuleServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskRuleServiceImpl.toggleRule`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskRuleController.disableRiskRule:238` 错误返回：`return ApiResponse.error("禁用失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 235 行）：`return ApiResponse.success("禁用成功");`
  - Controller 返回（第 238 行）：`return ApiResponse.error("禁用失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            riskRuleService.toggleRule(id.intValue(), false);
            return ApiResponse.success("禁用成功");
        } catch (Exception e) {
            return ApiResponse.error("禁用失败：" + e.getMessage());
        }
```

`RiskRuleServiceImpl.toggleRule`（`src/main/java/com/petshop/service/risk/impl/RiskRuleServiceImpl.java:21`；方法体共 1 行）：

```java
 return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskRuleServiceImpl.toggleRule），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 182. `GET /api/admin/risk/rules/model/list` — 获取风控模型列表：获取风控模型列表

- **接口标识**：`GET /api/admin/risk/rules/model/list`（Controller：`RiskRuleController.getRiskModelList`，`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:242`；方法头行 `249`）
- **模块/用途**：`risk`；获取风控模型列表：获取风控模型列表
- **返回类型**：`ApiResponse<PageResult<RiskModel>>`

**主要调用链**

- `RiskRuleController.getRiskModelList`（`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:249`）
  - `RiskModelServiceImpl.getPage`（`src/main/java/com/petshop/service/risk/impl/RiskModelServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskModelServiceImpl.getPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskRuleController.getRiskModelList:266` 错误返回：`return ApiResponse.error("获取风控模型列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 263 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 266 行）：`return ApiResponse.error("获取风控模型列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            com.petshop.dto.risk.RiskRuleRequest modelRequest = new com.petshop.dto.risk.RiskRuleRequest();
            modelRequest.setPageNum(page);
            modelRequest.setPageSize(size);
            modelRequest.setRuleType(modelType);
            modelRequest.setStatus(status);

            PageResult<RiskModel> result = riskModelService.getPage(modelRequest);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error("获取风控模型列表失败：" + e.getMessage());
        }
```

`RiskModelServiceImpl.getPage`（`src/main/java/com/petshop/service/risk/impl/RiskModelServiceImpl.java:36`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskModelServiceImpl.getPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 183. `GET /api/admin/risk/rules/model/{id}` — 获取风控模型详情：根据 ID 获取风控模型详细信息

- **接口标识**：`GET /api/admin/risk/rules/model/{id}`（Controller：`RiskRuleController.getRiskModelDetail`，`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:270`；方法头行 `278`）
- **模块/用途**：`risk`；获取风控模型详情：根据 ID 获取风控模型详细信息
- **返回类型**：`ApiResponse<RiskModel>`

**主要调用链**

- `RiskRuleController.getRiskModelDetail`（`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:278`）
  - `RiskModelServiceImpl.getById`（`src/main/java/com/petshop/service/risk/impl/RiskModelServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskModelServiceImpl.getById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `model == null` 时 → `return ApiResponse.error("记录不存在")`（RiskRuleController.getRiskModelDetail:283）。
- **关键分支条件**：
  - [拒绝/异常] `RiskRuleController.getRiskModelDetail:283` `model == null` → `return ApiResponse.error("记录不存在")`
- **异常触发条件**：
  - `RiskRuleController.getRiskModelDetail:284` 错误返回：`return ApiResponse.error("记录不存在");`
  - `RiskRuleController.getRiskModelDetail:289` 错误返回：`return ApiResponse.error("获取风控模型详情失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 284 行）：`return ApiResponse.error("记录不存在");`
  - Controller 返回（第 286 行）：`return ApiResponse.success(model);`
  - Controller 返回（第 289 行）：`return ApiResponse.error("获取风控模型详情失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            RiskModel model = riskModelService.getById(id);
            if (model == null) {
                return ApiResponse.error("记录不存在");
            }
            return ApiResponse.success(model);
        } catch (Exception e) {
            return ApiResponse.error("获取风控模型详情失败：" + e.getMessage());
        }
```

`RiskModelServiceImpl.getById`（`src/main/java/com/petshop/service/risk/impl/RiskModelServiceImpl.java:31`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskModelServiceImpl.getById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 184. `POST /api/admin/risk/rules/model` — 创建风控模型：添加新的风控模型

- **接口标识**：`POST /api/admin/risk/rules/model`（Controller：`RiskRuleController.createRiskModel`，`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:293`；方法头行 `301`）
- **模块/用途**：`risk`；创建风控模型：添加新的风控模型
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `RiskRuleController.createRiskModel`（`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:301`）
  - `RiskModelServiceImpl.create`（`src/main/java/com/petshop/service/risk/impl/RiskModelServiceImpl.java:16`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskModelServiceImpl.create`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；model: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskRuleController.createRiskModel:309` 错误返回：`return ApiResponse.error("创建失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 306 行）：`return ApiResponse.success("创建成功");`
  - Controller 返回（第 309 行）：`return ApiResponse.error("创建失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            riskModelService.create(model);
            return ApiResponse.success("创建成功");
        } catch (Exception e) {
            return ApiResponse.error("创建失败：" + e.getMessage());
        }
```

`RiskModelServiceImpl.create`（`src/main/java/com/petshop/service/risk/impl/RiskModelServiceImpl.java:16`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskModelServiceImpl.create），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 185. `PUT /api/admin/risk/rules/model/{id}` — 更新风控模型：更新风控模型信息

- **接口标识**：`PUT /api/admin/risk/rules/model/{id}`（Controller：`RiskRuleController.updateRiskModel`，`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:313`；方法头行 `322`）
- **模块/用途**：`risk`；更新风控模型：更新风控模型信息
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `RiskRuleController.updateRiskModel`（`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:322`）
  - `RiskModelServiceImpl.update`（`src/main/java/com/petshop/service/risk/impl/RiskModelServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskModelServiceImpl.update`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；model: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskRuleController.updateRiskModel:332` 错误返回：`return ApiResponse.error("更新失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 329 行）：`return ApiResponse.success("更新成功");`
  - Controller 返回（第 332 行）：`return ApiResponse.error("更新失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            model.setId(id);
            riskModelService.update(model);
            return ApiResponse.success("更新成功");
        } catch (Exception e) {
            return ApiResponse.error("更新失败：" + e.getMessage());
        }
```

`RiskModelServiceImpl.update`（`src/main/java/com/petshop/service/risk/impl/RiskModelServiceImpl.java:21`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskModelServiceImpl.update），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 186. `DELETE /api/admin/risk/rules/model/{id}` — 删除风控模型：删除风控模型

- **接口标识**：`DELETE /api/admin/risk/rules/model/{id}`（Controller：`RiskRuleController.deleteRiskModel`，`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:336`；方法头行 `344`）
- **模块/用途**：`risk`；删除风控模型：删除风控模型
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `RiskRuleController.deleteRiskModel`（`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:344`）
  - `RiskModelServiceImpl.delete`（`src/main/java/com/petshop/service/risk/impl/RiskModelServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskModelServiceImpl.delete`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskRuleController.deleteRiskModel:352` 错误返回：`return ApiResponse.error("删除失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 349 行）：`return ApiResponse.success("删除成功");`
  - Controller 返回（第 352 行）：`return ApiResponse.error("删除失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            riskModelService.delete(id);
            return ApiResponse.success("删除成功");
        } catch (Exception e) {
            return ApiResponse.error("删除失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskModelServiceImpl.delete），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 187. `POST /api/admin/risk/rules/model/{id}/train` — 训练风控模型：训练风控模型

- **接口标识**：`POST /api/admin/risk/rules/model/{id}/train`（Controller：`RiskRuleController.trainRiskModel`，`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:356`；方法头行 `364`）
- **模块/用途**：`risk`；训练风控模型：训练风控模型
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `RiskRuleController.trainRiskModel`（`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:364`）
  - `RiskModelServiceImpl.trainModel`（`src/main/java/com/petshop/service/risk/impl/RiskModelServiceImpl.java:46`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskModelServiceImpl.trainModel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskRuleController.trainRiskModel:372` 错误返回：`return ApiResponse.error("训练失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 369 行）：`return ApiResponse.success("训练成功");`
  - Controller 返回（第 372 行）：`return ApiResponse.error("训练失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            riskModelService.trainModel(id);
            return ApiResponse.success("训练成功");
        } catch (Exception e) {
            return ApiResponse.error("训练失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskModelServiceImpl.trainModel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 188. `POST /api/admin/risk/rules/model/{id}/deploy` — 部署风控模型：部署风控模型

- **接口标识**：`POST /api/admin/risk/rules/model/{id}/deploy`（Controller：`RiskRuleController.deployRiskModel`，`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:376`；方法头行 `384`）
- **模块/用途**：`risk`；部署风控模型：部署风控模型
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `RiskRuleController.deployRiskModel`（`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:384`）
  - `RiskModelServiceImpl.deployModel`（`src/main/java/com/petshop/service/risk/impl/RiskModelServiceImpl.java:51`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskModelServiceImpl.deployModel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskRuleController.deployRiskModel:392` 错误返回：`return ApiResponse.error("部署失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 389 行）：`return ApiResponse.success("部署成功");`
  - Controller 返回（第 392 行）：`return ApiResponse.error("部署失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            riskModelService.deployModel(id);
            return ApiResponse.success("部署成功");
        } catch (Exception e) {
            return ApiResponse.error("部署失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskModelServiceImpl.deployModel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 189. `GET /api/admin/risk/rules/statistics` — 获取风控规则统计：获取风控规则相关统计数据

- **接口标识**：`GET /api/admin/risk/rules/statistics`（Controller：`RiskRuleController.getStatistics`，`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:396`；方法头行 `403`）
- **模块/用途**：`risk`；获取风控规则统计：获取风控规则相关统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `RiskRuleController.getStatistics`（`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:403`）
  - `BaseMapper.selectList` **[READ]** 表 `risk_rule`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/service/risk/impl/RiskRuleServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:403）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `RiskModelServiceImpl.getAll`（`src/main/java/com/petshop/service/risk/impl/RiskModelServiceImpl.java:41`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`risk_rule`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskModelServiceImpl.getAll`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectList` 查 `risk_rule`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskRuleController.getStatistics:418` 错误返回：`return ApiResponse.error("获取风控规则统计失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 415 行）：`return ApiResponse.success(statistics);`
  - Controller 返回（第 418 行）：`return ApiResponse.error("获取风控规则统计失败：" + e.getMessage());`
  - 组装/转换：`RiskRuleController.getStatistics` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            List<RiskRule> allRules = riskRuleService.list();
            Map<String, Object> statistics = new HashMap<>();
            statistics.put("totalRules", allRules.size());
            statistics.put("enabledRules", allRules.stream().filter(r -> Boolean.TRUE.equals(r.getEnabled())).count());
            statistics.put("disabledRules", allRules.stream().filter(r -> !Boolean.TRUE.equals(r.getEnabled())).count());

            List<RiskModel> allModels = riskModelService.getAll();
            statistics.put("totalModels", allModels.size());

            return ApiResponse.success(statistics);
        } catch (Exception e) {
            return ApiResponse.error("获取风控规则统计失败：" + e.getMessage());
        }
```

`RiskModelServiceImpl.getAll`（`src/main/java/com/petshop/service/risk/impl/RiskModelServiceImpl.java:41`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 190. `POST /api/admin/risk/rules/{id}/test` — 测试风控规则：测试风控规则是否生效

- **接口标识**：`POST /api/admin/risk/rules/{id}/test`（Controller：`RiskRuleController.testRiskRule`，`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:422`；方法头行 `430`）
- **模块/用途**：`risk`；测试风控规则：测试风控规则是否生效
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `RiskRuleController.testRiskRule`（`src/main/java/com/petshop/controller/api/risk/RiskRuleController.java:430`）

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
  - `RiskRuleController.testRiskRule:443` 错误返回：`return ApiResponse.error("测试失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 440 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 443 行）：`return ApiResponse.error("测试失败：" + e.getMessage());`
  - 组装/转换：`RiskRuleController.testRiskRule` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> result = new HashMap<>();
            result.put("ruleId", id);
            result.put("testData", testData);
            result.put("matched", true);
            result.put("message", "规则测试成功");
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error("测试失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 191. `GET /api/admin/risk/security/event/list` — 获取安全事件列表：获取安全事件记录列表

- **接口标识**：`GET /api/admin/risk/security/event/list`（Controller：`RiskSecurityController.getSecurityEventList`，`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:46`；方法头行 `54`）
- **模块/用途**：`risk`；获取安全事件列表：获取安全事件记录列表
- **返回类型**：`ApiResponse<PageResult<SecurityEvent>>`

**主要调用链**

- `RiskSecurityController.getSecurityEventList`（`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:54`）
  - `SecurityEventServiceImpl.getList`（`src/main/java/com/petshop/service/risk/impl/SecurityEventServiceImpl.java:82`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SecurityEventServiceImpl.getList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskSecurityController.getSecurityEventList:68` 错误返回：`return ApiResponse.error("获取安全事件列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 65 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 68 行）：`return ApiResponse.error("获取安全事件列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            PageResult<SecurityEvent> result = securityEventService.getList(page, size, eventType, eventLevel, handleStatus, startTime, endTime);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error("获取安全事件列表失败：" + e.getMessage());
        }
```

`SecurityEventServiceImpl.getList`（`src/main/java/com/petshop/service/risk/impl/SecurityEventServiceImpl.java:82`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SecurityEventServiceImpl.getList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 192. `GET /api/admin/risk/security/event/{id}` — 获取安全事件详情：根据 ID 获取安全事件详细信息

- **接口标识**：`GET /api/admin/risk/security/event/{id}`（Controller：`RiskSecurityController.getSecurityEventDetail`，`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:75`；方法头行 `83`）
- **模块/用途**：`risk`；获取安全事件详情：根据 ID 获取安全事件详细信息
- **返回类型**：`ApiResponse<SecurityEvent>`

**主要调用链**

- `RiskSecurityController.getSecurityEventDetail`（`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:83`）
  - `SecurityEventServiceImpl.getDetail`（`src/main/java/com/petshop/service/risk/impl/SecurityEventServiceImpl.java:87`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SecurityEventServiceImpl.getDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `event == null` 时 → `return ApiResponse.error("记录不存在")`（RiskSecurityController.getSecurityEventDetail:88）。
- **关键分支条件**：
  - [拒绝/异常] `RiskSecurityController.getSecurityEventDetail:88` `event == null` → `return ApiResponse.error("记录不存在")`
- **异常触发条件**：
  - `RiskSecurityController.getSecurityEventDetail:89` 错误返回：`return ApiResponse.error("记录不存在");`
  - `RiskSecurityController.getSecurityEventDetail:94` 错误返回：`return ApiResponse.error("获取安全事件详情失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 89 行）：`return ApiResponse.error("记录不存在");`
  - Controller 返回（第 91 行）：`return ApiResponse.success(event);`
  - Controller 返回（第 94 行）：`return ApiResponse.error("获取安全事件详情失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            SecurityEvent event = securityEventService.getDetail(id);
            if (event == null) {
                return ApiResponse.error("记录不存在");
            }
            return ApiResponse.success(event);
        } catch (Exception e) {
            return ApiResponse.error("获取安全事件详情失败：" + e.getMessage());
        }
```

`SecurityEventServiceImpl.getDetail`（`src/main/java/com/petshop/service/risk/impl/SecurityEventServiceImpl.java:87`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SecurityEventServiceImpl.getDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 193. `POST /api/admin/risk/security/event/handle` — 处理安全事件：对安全事件进行处理

- **接口标识**：`POST /api/admin/risk/security/event/handle`（Controller：`RiskSecurityController.handleSecurityEvent`，`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:101`；方法头行 `109`）
- **模块/用途**：`risk`；处理安全事件：对安全事件进行处理
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `RiskSecurityController.handleSecurityEvent`（`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:109`）
  - `SecurityEventServiceImpl.handleSecurityEvent`（`src/main/java/com/petshop/service/risk/impl/SecurityEventServiceImpl.java:92`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SecurityEventServiceImpl.handleSecurityEvent`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskSecurityController.handleSecurityEvent:119` 错误返回：`return ApiResponse.error("处理失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 116 行）：`return ApiResponse.success("处理成功");`
  - Controller 返回（第 119 行）：`return ApiResponse.error("处理失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            securityEventService.handleSecurityEvent(id, handleType, handleRemark);
            return ApiResponse.success("处理成功");
        } catch (Exception e) {
            return ApiResponse.error("处理失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SecurityEventServiceImpl.handleSecurityEvent），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 194. `GET /api/admin/risk/security/login-log/list` — 获取登录记录列表：获取用户登录日志记录

- **接口标识**：`GET /api/admin/risk/security/login-log/list`（Controller：`RiskSecurityController.getLoginLogList`，`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:126`；方法头行 `133`）
- **模块/用途**：`risk`；获取登录记录列表：获取用户登录日志记录
- **返回类型**：`ApiResponse<PageResult<LoginLog>>`

**主要调用链**

- `RiskSecurityController.getLoginLogList`（`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:133`）
  - `LoginLogServiceImpl.getList`（`src/main/java/com/petshop/service/risk/impl/LoginLogServiceImpl.java:67`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`LoginLogServiceImpl.getList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskSecurityController.getLoginLogList:148` 错误返回：`return ApiResponse.error("获取登录记录列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 145 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 148 行）：`return ApiResponse.error("获取登录记录列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            PageResult<LoginLog> result = loginLogService.getList(page, size, userId, username, loginStatus, startTime, endTime, ipAddress);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error("获取登录记录列表失败：" + e.getMessage());
        }
```

`LoginLogServiceImpl.getList`（`src/main/java/com/petshop/service/risk/impl/LoginLogServiceImpl.java:67`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（LoginLogServiceImpl.getList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 195. `GET /api/admin/risk/security/login-log/abnormal-list` — 获取异常登录记录列表：获取异常登录记录，如频繁失败、异地登录等

- **接口标识**：`GET /api/admin/risk/security/login-log/abnormal-list`（Controller：`RiskSecurityController.getAbnormalLoginLogList`，`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:155`；方法头行 `162`）
- **模块/用途**：`risk`；获取异常登录记录列表：获取异常登录记录，如频繁失败、异地登录等
- **返回类型**：`ApiResponse<PageResult<LoginLog>>`

**主要调用链**

- `RiskSecurityController.getAbnormalLoginLogList`（`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:162`）
  - `LoginLogServiceImpl.getAbnormalList`（`src/main/java/com/petshop/service/risk/impl/LoginLogServiceImpl.java:72`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`LoginLogServiceImpl.getAbnormalList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskSecurityController.getAbnormalLoginLogList:174` 错误返回：`return ApiResponse.error("获取异常登录记录列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 171 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 174 行）：`return ApiResponse.error("获取异常登录记录列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            PageResult<LoginLog> result = loginLogService.getAbnormalList(page, size, abnormalType, startTime, endTime);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error("获取异常登录记录列表失败：" + e.getMessage());
        }
```

`LoginLogServiceImpl.getAbnormalList`（`src/main/java/com/petshop/service/risk/impl/LoginLogServiceImpl.java:72`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（LoginLogServiceImpl.getAbnormalList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 196. `GET /api/admin/risk/security/attack/list` — 获取攻击记录列表：获取系统攻击检测记录

- **接口标识**：`GET /api/admin/risk/security/attack/list`（Controller：`RiskSecurityController.getAttackRecordList`，`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:181`；方法头行 `188`）
- **模块/用途**：`risk`；获取攻击记录列表：获取系统攻击检测记录
- **返回类型**：`ApiResponse<PageResult<AttackRecord>>`

**主要调用链**

- `RiskSecurityController.getAttackRecordList`（`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:188`）
  - `AttackRecordServiceImpl.getList`（`src/main/java/com/petshop/service/risk/impl/AttackRecordServiceImpl.java:82`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AttackRecordServiceImpl.getList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskSecurityController.getAttackRecordList:202` 错误返回：`return ApiResponse.error("获取攻击记录列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 199 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 202 行）：`return ApiResponse.error("获取攻击记录列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            PageResult<AttackRecord> result = attackRecordService.getList(page, size, attackType, interceptStatus, riskLevel, startTime, endTime);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error("获取攻击记录列表失败：" + e.getMessage());
        }
```

`AttackRecordServiceImpl.getList`（`src/main/java/com/petshop/service/risk/impl/AttackRecordServiceImpl.java:82`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AttackRecordServiceImpl.getList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 197. `GET /api/admin/risk/security/attack/{id}` — 获取攻击记录详情：根据 ID 获取攻击记录详细信息

- **接口标识**：`GET /api/admin/risk/security/attack/{id}`（Controller：`RiskSecurityController.getAttackRecordDetail`，`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:209`；方法头行 `217`）
- **模块/用途**：`risk`；获取攻击记录详情：根据 ID 获取攻击记录详细信息
- **返回类型**：`ApiResponse<AttackRecord>`

**主要调用链**

- `RiskSecurityController.getAttackRecordDetail`（`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:217`）
  - `AttackRecordServiceImpl.getDetail`（`src/main/java/com/petshop/service/risk/impl/AttackRecordServiceImpl.java:87`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AttackRecordServiceImpl.getDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `attackRecord == null` 时 → `return ApiResponse.error("记录不存在")`（RiskSecurityController.getAttackRecordDetail:222）。
- **关键分支条件**：
  - [拒绝/异常] `RiskSecurityController.getAttackRecordDetail:222` `attackRecord == null` → `return ApiResponse.error("记录不存在")`
- **异常触发条件**：
  - `RiskSecurityController.getAttackRecordDetail:223` 错误返回：`return ApiResponse.error("记录不存在");`
  - `RiskSecurityController.getAttackRecordDetail:228` 错误返回：`return ApiResponse.error("获取攻击记录详情失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 223 行）：`return ApiResponse.error("记录不存在");`
  - Controller 返回（第 225 行）：`return ApiResponse.success(attackRecord);`
  - Controller 返回（第 228 行）：`return ApiResponse.error("获取攻击记录详情失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            AttackRecord attackRecord = attackRecordService.getDetail(id);
            if (attackRecord == null) {
                return ApiResponse.error("记录不存在");
            }
            return ApiResponse.success(attackRecord);
        } catch (Exception e) {
            return ApiResponse.error("获取攻击记录详情失败：" + e.getMessage());
        }
```

`AttackRecordServiceImpl.getDetail`（`src/main/java/com/petshop/service/risk/impl/AttackRecordServiceImpl.java:87`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AttackRecordServiceImpl.getDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 198. `POST /api/admin/risk/security/attack/block-ip` — 添加 IP 黑名单：将攻击 IP 添加到黑名单

- **接口标识**：`POST /api/admin/risk/security/attack/block-ip`（Controller：`RiskSecurityController.blockIp`，`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:235`；方法头行 `243`）
- **模块/用途**：`risk`；添加 IP 黑名单：将攻击 IP 添加到黑名单
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `RiskSecurityController.blockIp`（`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:243`）
  - `AttackRecordServiceImpl.blockIp`（`src/main/java/com/petshop/service/risk/impl/AttackRecordServiceImpl.java:92`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AttackRecordServiceImpl.blockIp`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskSecurityController.blockIp:253` 错误返回：`return ApiResponse.error("添加失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 250 行）：`return ApiResponse.success("添加成功");`
  - Controller 返回（第 253 行）：`return ApiResponse.error("添加失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            attackRecordService.blockIp(ipAddress, blockDuration, reason);
            return ApiResponse.success("添加成功");
        } catch (Exception e) {
            return ApiResponse.error("添加失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AttackRecordServiceImpl.blockIp），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 199. `GET /api/admin/risk/security/vulnerability/list` — 获取漏洞记录列表：获取系统漏洞扫描记录

- **接口标识**：`GET /api/admin/risk/security/vulnerability/list`（Controller：`RiskSecurityController.getVulnerabilityRecordList`，`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:260`；方法头行 `267`）
- **模块/用途**：`risk`；获取漏洞记录列表：获取系统漏洞扫描记录
- **返回类型**：`ApiResponse<PageResult<VulnerabilityRecord>>`

**主要调用链**

- `RiskSecurityController.getVulnerabilityRecordList`（`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:267`）
  - `VulnerabilityRecordServiceImpl.getList`（`src/main/java/com/petshop/service/risk/impl/VulnerabilityRecordServiceImpl.java:77`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`VulnerabilityRecordServiceImpl.getList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskSecurityController.getVulnerabilityRecordList:279` 错误返回：`return ApiResponse.error("获取漏洞记录列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 276 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 279 行）：`return ApiResponse.error("获取漏洞记录列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            PageResult<VulnerabilityRecord> result = vulnerabilityRecordService.getList(page, size, severityLevel, fixStatus, vulnerabilityType);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error("获取漏洞记录列表失败：" + e.getMessage());
        }
```

`VulnerabilityRecordServiceImpl.getList`（`src/main/java/com/petshop/service/risk/impl/VulnerabilityRecordServiceImpl.java:77`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（VulnerabilityRecordServiceImpl.getList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 200. `GET /api/admin/risk/security/vulnerability/{id}` — 获取漏洞记录详情：根据 ID 获取漏洞记录详细信息

- **接口标识**：`GET /api/admin/risk/security/vulnerability/{id}`（Controller：`RiskSecurityController.getVulnerabilityRecordDetail`，`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:286`；方法头行 `294`）
- **模块/用途**：`risk`；获取漏洞记录详情：根据 ID 获取漏洞记录详细信息
- **返回类型**：`ApiResponse<VulnerabilityRecord>`

**主要调用链**

- `RiskSecurityController.getVulnerabilityRecordDetail`（`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:294`）
  - `VulnerabilityRecordServiceImpl.getDetail`（`src/main/java/com/petshop/service/risk/impl/VulnerabilityRecordServiceImpl.java:82`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`VulnerabilityRecordServiceImpl.getDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `vulnerability == null` 时 → `return ApiResponse.error("记录不存在")`（RiskSecurityController.getVulnerabilityRecordDetail:299）。
- **关键分支条件**：
  - [拒绝/异常] `RiskSecurityController.getVulnerabilityRecordDetail:299` `vulnerability == null` → `return ApiResponse.error("记录不存在")`
- **异常触发条件**：
  - `RiskSecurityController.getVulnerabilityRecordDetail:300` 错误返回：`return ApiResponse.error("记录不存在");`
  - `RiskSecurityController.getVulnerabilityRecordDetail:305` 错误返回：`return ApiResponse.error("获取漏洞记录详情失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 300 行）：`return ApiResponse.error("记录不存在");`
  - Controller 返回（第 302 行）：`return ApiResponse.success(vulnerability);`
  - Controller 返回（第 305 行）：`return ApiResponse.error("获取漏洞记录详情失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            VulnerabilityRecord vulnerability = vulnerabilityRecordService.getDetail(id);
            if (vulnerability == null) {
                return ApiResponse.error("记录不存在");
            }
            return ApiResponse.success(vulnerability);
        } catch (Exception e) {
            return ApiResponse.error("获取漏洞记录详情失败：" + e.getMessage());
        }
```

`VulnerabilityRecordServiceImpl.getDetail`（`src/main/java/com/petshop/service/risk/impl/VulnerabilityRecordServiceImpl.java:82`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（VulnerabilityRecordServiceImpl.getDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 201. `POST /api/admin/risk/security/vulnerability/fix` — 更新漏洞修复状态：更新漏洞的修复状态

- **接口标识**：`POST /api/admin/risk/security/vulnerability/fix`（Controller：`RiskSecurityController.fixVulnerability`，`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:312`；方法头行 `320`）
- **模块/用途**：`risk`；更新漏洞修复状态：更新漏洞的修复状态
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `RiskSecurityController.fixVulnerability`（`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:320`）
  - `VulnerabilityRecordServiceImpl.fixVulnerability`（`src/main/java/com/petshop/service/risk/impl/VulnerabilityRecordServiceImpl.java:87`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`VulnerabilityRecordServiceImpl.fixVulnerability`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskSecurityController.fixVulnerability:330` 错误返回：`return ApiResponse.error("更新失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 327 行）：`return ApiResponse.success("更新成功");`
  - Controller 返回（第 330 行）：`return ApiResponse.error("更新失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            vulnerabilityRecordService.fixVulnerability(id, fixStatus, fixRemark);
            return ApiResponse.success("更新成功");
        } catch (Exception e) {
            return ApiResponse.error("更新失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（VulnerabilityRecordServiceImpl.fixVulnerability），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 202. `POST /api/admin/risk/security/vulnerability/scan` — 执行漏洞扫描：手动执行系统漏洞扫描

- **接口标识**：`POST /api/admin/risk/security/vulnerability/scan`（Controller：`RiskSecurityController.executeVulnerabilityScan`，`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:337`；方法头行 `345`）
- **模块/用途**：`risk`；执行漏洞扫描：手动执行系统漏洞扫描
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `RiskSecurityController.executeVulnerabilityScan`（`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:345`）
  - `VulnerabilityRecordServiceImpl.executeVulnerabilityScan`（`src/main/java/com/petshop/service/risk/impl/VulnerabilityRecordServiceImpl.java:92`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`VulnerabilityRecordServiceImpl.executeVulnerabilityScan`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskSecurityController.executeVulnerabilityScan:354` 错误返回：`return ApiResponse.error("扫描失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 351 行）：`return ApiResponse.success("扫描已启动");`
  - Controller 返回（第 354 行）：`return ApiResponse.error("扫描失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            vulnerabilityRecordService.executeVulnerabilityScan(scanType, scanScope);
            return ApiResponse.success("扫描已启动");
        } catch (Exception e) {
            return ApiResponse.error("扫描失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（VulnerabilityRecordServiceImpl.executeVulnerabilityScan），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 203. `GET /api/admin/risk/security/statistics` — 获取安全统计：获取安全相关统计数据

- **接口标识**：`GET /api/admin/risk/security/statistics`（Controller：`RiskSecurityController.getStatistics`，`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:361`；方法头行 `368`）
- **模块/用途**：`risk`；获取安全统计：获取安全相关统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `RiskSecurityController.getStatistics`（`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:368`）
  - `SecurityEventServiceImpl.getStatistics`（`src/main/java/com/petshop/service/risk/impl/SecurityEventServiceImpl.java:97`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SecurityEventServiceImpl.getStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskSecurityController.getStatistics:377` 错误返回：`return ApiResponse.error("获取安全统计失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 374 行）：`return ApiResponse.success(statistics);`
  - Controller 返回（第 377 行）：`return ApiResponse.error("获取安全统计失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> statistics = securityEventService.getStatistics(startTime, endTime);
            return ApiResponse.success(statistics);
        } catch (Exception e) {
            return ApiResponse.error("获取安全统计失败：" + e.getMessage());
        }
```

`SecurityEventServiceImpl.getStatistics`（`src/main/java/com/petshop/service/risk/impl/SecurityEventServiceImpl.java:97`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SecurityEventServiceImpl.getStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 204. `POST /api/admin/risk/security/event/batch-handle` — 批量处理安全事件：批量处理多个安全事件

- **接口标识**：`POST /api/admin/risk/security/event/batch-handle`（Controller：`RiskSecurityController.batchHandleSecurityEvent`，`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:384`；方法头行 `392`）
- **模块/用途**：`risk`；批量处理安全事件：批量处理多个安全事件
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `RiskSecurityController.batchHandleSecurityEvent`（`src/main/java/com/petshop/controller/api/risk/RiskSecurityController.java:392`）
  - `SecurityEventServiceImpl.batchHandleSecurityEvent`（`src/main/java/com/petshop/service/risk/impl/SecurityEventServiceImpl.java:102`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SecurityEventServiceImpl.batchHandleSecurityEvent`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskSecurityController.batchHandleSecurityEvent:402` 错误返回：`return ApiResponse.error("批量处理失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 399 行）：`return ApiResponse.success("批量处理成功");`
  - Controller 返回（第 402 行）：`return ApiResponse.error("批量处理失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            securityEventService.batchHandleSecurityEvent(ids, handleType, handleRemark);
            return ApiResponse.success("批量处理成功");
        } catch (Exception e) {
            return ApiResponse.error("批量处理失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SecurityEventServiceImpl.batchHandleSecurityEvent），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 205. `GET /api/admin/risk/transactions/list` — 获取交易风险列表：支持分页、筛选、排序

- **接口标识**：`GET /api/admin/risk/transactions/list`（Controller：`RiskTransactionController.getList`，`src/main/java/com/petshop/controller/api/risk/RiskTransactionController.java:39`；方法头行 `47`）
- **模块/用途**：`risk`；获取交易风险列表：支持分页、筛选、排序
- **返回类型**：`ApiResponse<PageResult<RiskTransactionRecord>>`

**主要调用链**

- `RiskTransactionController.getList`（`src/main/java/com/petshop/controller/api/risk/RiskTransactionController.java:47`）
  - `RiskTransactionServiceImpl.getList`（`src/main/java/com/petshop/service/risk/impl/RiskTransactionServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskTransactionServiceImpl.getList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskTransactionController.getList:72` 错误返回：`return ApiResponse.error("获取交易风险列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 69 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 72 行）：`return ApiResponse.error("获取交易风险列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            RiskTransactionQueryRequest queryRequest = new RiskTransactionQueryRequest();
            queryRequest.setPage(page);
            queryRequest.setSize(size);
            queryRequest.setRiskType(riskType);
            queryRequest.setRiskLevel(riskLevel);
            queryRequest.setHandleStatus(handleStatus);
            queryRequest.setStartTime(startTime);
            queryRequest.setEndTime(endTime);
            queryRequest.setKeyword(keyword);

            PageResult<RiskTransactionRecord> result = riskTransactionService.getList(queryRequest);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error("获取交易风险列表失败：" + e.getMessage());
        }
```

`RiskTransactionServiceImpl.getList`（`src/main/java/com/petshop/service/risk/impl/RiskTransactionServiceImpl.java:24`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskTransactionServiceImpl.getList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 206. `GET /api/admin/risk/transactions/{id}` — 获取交易风险详情：根据 ID 获取交易风险详细信息

- **接口标识**：`GET /api/admin/risk/transactions/{id}`（Controller：`RiskTransactionController.getDetail`，`src/main/java/com/petshop/controller/api/risk/RiskTransactionController.java:79`；方法头行 `87`）
- **模块/用途**：`risk`；获取交易风险详情：根据 ID 获取交易风险详细信息
- **返回类型**：`ApiResponse<RiskTransactionRecord>`

**主要调用链**

- `RiskTransactionController.getDetail`（`src/main/java/com/petshop/controller/api/risk/RiskTransactionController.java:87`）
  - `RiskTransactionServiceImpl.getDetail`（`src/main/java/com/petshop/service/risk/impl/RiskTransactionServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskTransactionServiceImpl.getDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `riskTransaction == null` 时 → `return ApiResponse.error("记录不存在")`（RiskTransactionController.getDetail:92）。
- **关键分支条件**：
  - [拒绝/异常] `RiskTransactionController.getDetail:92` `riskTransaction == null` → `return ApiResponse.error("记录不存在")`
- **异常触发条件**：
  - `RiskTransactionController.getDetail:93` 错误返回：`return ApiResponse.error("记录不存在");`
  - `RiskTransactionController.getDetail:98` 错误返回：`return ApiResponse.error("获取交易风险详情失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 93 行）：`return ApiResponse.error("记录不存在");`
  - Controller 返回（第 95 行）：`return ApiResponse.success(riskTransaction);`
  - Controller 返回（第 98 行）：`return ApiResponse.error("获取交易风险详情失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            RiskTransactionRecord riskTransaction = riskTransactionService.getDetail(id);
            if (riskTransaction == null) {
                return ApiResponse.error("记录不存在");
            }
            return ApiResponse.success(riskTransaction);
        } catch (Exception e) {
            return ApiResponse.error("获取交易风险详情失败：" + e.getMessage());
        }
```

`RiskTransactionServiceImpl.getDetail`（`src/main/java/com/petshop/service/risk/impl/RiskTransactionServiceImpl.java:29`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskTransactionServiceImpl.getDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 207. `POST /api/admin/risk/transactions/handle` — 处理交易风险：对交易风险进行处理，包括标记为正常、冻结账户、取消订单等

- **接口标识**：`POST /api/admin/risk/transactions/handle`（Controller：`RiskTransactionController.handleRisk`，`src/main/java/com/petshop/controller/api/risk/RiskTransactionController.java:105`；方法头行 `113`）
- **模块/用途**：`risk`；处理交易风险：对交易风险进行处理，包括标记为正常、冻结账户、取消订单等
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `RiskTransactionController.handleRisk`（`src/main/java/com/petshop/controller/api/risk/RiskTransactionController.java:113`）
  - `RiskTransactionServiceImpl.handleRisk`（`src/main/java/com/petshop/service/risk/impl/RiskTransactionServiceImpl.java:34`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskTransactionServiceImpl.handleRisk`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskTransactionController.handleRisk:121` 错误返回：`return ApiResponse.error("处理失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 118 行）：`return ApiResponse.success("处理成功");`
  - Controller 返回（第 121 行）：`return ApiResponse.error("处理失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            riskTransactionService.handleRisk(request.getId(), request.getHandleType(), request.getHandleResult(), request.getHandleRemark(), request.getHandlerId());
            return ApiResponse.success("处理成功");
        } catch (Exception e) {
            return ApiResponse.error("处理失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskTransactionServiceImpl.handleRisk），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 208. `GET /api/admin/risk/transactions/brush-list` — 获取刷单检测列表：获取疑似刷单的交易记录

- **接口标识**：`GET /api/admin/risk/transactions/brush-list`（Controller：`RiskTransactionController.getBrushList`，`src/main/java/com/petshop/controller/api/risk/RiskTransactionController.java:128`；方法头行 `135`）
- **模块/用途**：`risk`；获取刷单检测列表：获取疑似刷单的交易记录
- **返回类型**：`ApiResponse<PageResult<RiskTransactionRecord>>`

**主要调用链**

- `RiskTransactionController.getBrushList`（`src/main/java/com/petshop/controller/api/risk/RiskTransactionController.java:135`）
  - `RiskTransactionServiceImpl.getBrushList`（`src/main/java/com/petshop/service/risk/impl/RiskTransactionServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskTransactionServiceImpl.getBrushList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskTransactionController.getBrushList:147` 错误返回：`return ApiResponse.error("获取刷单检测列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 144 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 147 行）：`return ApiResponse.error("获取刷单检测列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            PageResult<RiskTransactionRecord> result = riskTransactionService.getBrushList(page, size, detectStatus, startTime, endTime);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error("获取刷单检测列表失败：" + e.getMessage());
        }
```

`RiskTransactionServiceImpl.getBrushList`（`src/main/java/com/petshop/service/risk/impl/RiskTransactionServiceImpl.java:39`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskTransactionServiceImpl.getBrushList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 209. `GET /api/admin/risk/transactions/malicious-list` — 获取恶意订单列表：获取恶意订单记录

- **接口标识**：`GET /api/admin/risk/transactions/malicious-list`（Controller：`RiskTransactionController.getMaliciousList`，`src/main/java/com/petshop/controller/api/risk/RiskTransactionController.java:154`；方法头行 `161`）
- **模块/用途**：`risk`；获取恶意订单列表：获取恶意订单记录
- **返回类型**：`ApiResponse<PageResult<RiskTransactionRecord>>`

**主要调用链**

- `RiskTransactionController.getMaliciousList`（`src/main/java/com/petshop/controller/api/risk/RiskTransactionController.java:161`）
  - `RiskTransactionServiceImpl.getMaliciousList`（`src/main/java/com/petshop/service/risk/impl/RiskTransactionServiceImpl.java:44`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskTransactionServiceImpl.getMaliciousList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskTransactionController.getMaliciousList:172` 错误返回：`return ApiResponse.error("获取恶意订单列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 169 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 172 行）：`return ApiResponse.error("获取恶意订单列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            PageResult<RiskTransactionRecord> result = riskTransactionService.getMaliciousList(page, size, maliciousType, handleStatus);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error("获取恶意订单列表失败：" + e.getMessage());
        }
```

`RiskTransactionServiceImpl.getMaliciousList`（`src/main/java/com/petshop/service/risk/impl/RiskTransactionServiceImpl.java:44`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskTransactionServiceImpl.getMaliciousList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 210. `GET /api/admin/risk/transactions/warning-list` — 获取交易预警列表：获取交易预警记录

- **接口标识**：`GET /api/admin/risk/transactions/warning-list`（Controller：`RiskTransactionController.getWarningList`，`src/main/java/com/petshop/controller/api/risk/RiskTransactionController.java:179`；方法头行 `186`）
- **模块/用途**：`risk`；获取交易预警列表：获取交易预警记录
- **返回类型**：`ApiResponse<PageResult<RiskTransactionRecord>>`

**主要调用链**

- `RiskTransactionController.getWarningList`（`src/main/java/com/petshop/controller/api/risk/RiskTransactionController.java:186`）
  - `RiskTransactionServiceImpl.getWarningList`（`src/main/java/com/petshop/service/risk/impl/RiskTransactionServiceImpl.java:49`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskTransactionServiceImpl.getWarningList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskTransactionController.getWarningList:197` 错误返回：`return ApiResponse.error("获取交易预警列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 194 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 197 行）：`return ApiResponse.error("获取交易预警列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            PageResult<RiskTransactionRecord> result = riskTransactionService.getWarningList(page, size, warningLevel, warningType);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error("获取交易预警列表失败：" + e.getMessage());
        }
```

`RiskTransactionServiceImpl.getWarningList`（`src/main/java/com/petshop/service/risk/impl/RiskTransactionServiceImpl.java:49`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskTransactionServiceImpl.getWarningList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 211. `GET /api/admin/risk/transactions/statistics` — 获取交易风险统计：获取交易风险相关统计数据

- **接口标识**：`GET /api/admin/risk/transactions/statistics`（Controller：`RiskTransactionController.getStatistics`，`src/main/java/com/petshop/controller/api/risk/RiskTransactionController.java:204`；方法头行 `211`）
- **模块/用途**：`risk`；获取交易风险统计：获取交易风险相关统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `RiskTransactionController.getStatistics`（`src/main/java/com/petshop/controller/api/risk/RiskTransactionController.java:211`）
  - `RiskTransactionServiceImpl.getStatistics`（`src/main/java/com/petshop/service/risk/impl/RiskTransactionServiceImpl.java:54`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskTransactionServiceImpl.getStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskTransactionController.getStatistics:220` 错误返回：`return ApiResponse.error("获取交易风险统计失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 217 行）：`return ApiResponse.success(statistics);`
  - Controller 返回（第 220 行）：`return ApiResponse.error("获取交易风险统计失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> statistics = riskTransactionService.getStatistics(startTime, endTime);
            return ApiResponse.success(statistics);
        } catch (Exception e) {
            return ApiResponse.error("获取交易风险统计失败：" + e.getMessage());
        }
```

`RiskTransactionServiceImpl.getStatistics`（`src/main/java/com/petshop/service/risk/impl/RiskTransactionServiceImpl.java:54`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskTransactionServiceImpl.getStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 212. `POST /api/admin/risk/transactions/batch-handle` — 批量处理交易风险：批量处理多个交易风险记录

- **接口标识**：`POST /api/admin/risk/transactions/batch-handle`（Controller：`RiskTransactionController.batchHandleRisk`，`src/main/java/com/petshop/controller/api/risk/RiskTransactionController.java:227`；方法头行 `235`）
- **模块/用途**：`risk`；批量处理交易风险：批量处理多个交易风险记录
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `RiskTransactionController.batchHandleRisk`（`src/main/java/com/petshop/controller/api/risk/RiskTransactionController.java:235`）
  - `RiskTransactionServiceImpl.batchHandleRisk`（`src/main/java/com/petshop/service/risk/impl/RiskTransactionServiceImpl.java:59`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RiskTransactionServiceImpl.batchHandleRisk`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskTransactionController.batchHandleRisk:245` 错误返回：`return ApiResponse.error("批量处理失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 242 行）：`return ApiResponse.success("批量处理成功");`
  - Controller 返回（第 245 行）：`return ApiResponse.error("批量处理失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            riskTransactionService.batchHandleRisk(ids, handleType, handleRemark);
            return ApiResponse.success("批量处理成功");
        } catch (Exception e) {
            return ApiResponse.error("批量处理失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RiskTransactionServiceImpl.batchHandleRisk），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 213. `GET /api/admin/risk/warnings/config/list` — 获取预警配置列表：获取预警配置列表

- **接口标识**：`GET /api/admin/risk/warnings/config/list`（Controller：`RiskWarningController.getWarningConfigList`，`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:41`；方法头行 `49`）
- **模块/用途**：`risk`；获取预警配置列表：获取预警配置列表
- **返回类型**：`ApiResponse<PageResult<WarningConfig>>`

**主要调用链**

- `RiskWarningController.getWarningConfigList`（`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:49`）
  - `WarningConfigServiceImpl.getPage`（`src/main/java/com/petshop/service/risk/impl/WarningConfigServiceImpl.java:35`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarningConfigServiceImpl.getPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskWarningController.getWarningConfigList:61` 错误返回：`return ApiResponse.error("获取预警配置列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 58 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 61 行）：`return ApiResponse.error("获取预警配置列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            PageResult<WarningConfig> result = warningConfigService.getPage(new WarningConfigRequest());
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error("获取预警配置列表失败：" + e.getMessage());
        }
```

`WarningConfigServiceImpl.getPage`（`src/main/java/com/petshop/service/risk/impl/WarningConfigServiceImpl.java:35`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarningConfigServiceImpl.getPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 214. `GET /api/admin/risk/warnings/config/{id}` — 获取预警配置详情：根据 ID 获取预警配置详细信息

- **接口标识**：`GET /api/admin/risk/warnings/config/{id}`（Controller：`RiskWarningController.getWarningConfigDetail`，`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:68`；方法头行 `76`）
- **模块/用途**：`risk`；获取预警配置详情：根据 ID 获取预警配置详细信息
- **返回类型**：`ApiResponse<WarningConfig>`

**主要调用链**

- `RiskWarningController.getWarningConfigDetail`（`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:76`）
  - `WarningConfigServiceImpl.getById`（`src/main/java/com/petshop/service/risk/impl/WarningConfigServiceImpl.java:30`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarningConfigServiceImpl.getById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `config == null` 时 → `return ApiResponse.error("记录不存在")`（RiskWarningController.getWarningConfigDetail:81）。
- **关键分支条件**：
  - [拒绝/异常] `RiskWarningController.getWarningConfigDetail:81` `config == null` → `return ApiResponse.error("记录不存在")`
- **异常触发条件**：
  - `RiskWarningController.getWarningConfigDetail:82` 错误返回：`return ApiResponse.error("记录不存在");`
  - `RiskWarningController.getWarningConfigDetail:87` 错误返回：`return ApiResponse.error("获取预警配置详情失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 82 行）：`return ApiResponse.error("记录不存在");`
  - Controller 返回（第 84 行）：`return ApiResponse.success(config);`
  - Controller 返回（第 87 行）：`return ApiResponse.error("获取预警配置详情失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            WarningConfig config = warningConfigService.getById(id);
            if (config == null) {
                return ApiResponse.error("记录不存在");
            }
            return ApiResponse.success(config);
        } catch (Exception e) {
            return ApiResponse.error("获取预警配置详情失败：" + e.getMessage());
        }
```

`WarningConfigServiceImpl.getById`（`src/main/java/com/petshop/service/risk/impl/WarningConfigServiceImpl.java:30`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarningConfigServiceImpl.getById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 215. `POST /api/admin/risk/warnings/config` — 创建预警配置：添加新的预警配置

- **接口标识**：`POST /api/admin/risk/warnings/config`（Controller：`RiskWarningController.createWarningConfig`，`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:94`；方法头行 `102`）
- **模块/用途**：`risk`；创建预警配置：添加新的预警配置
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `RiskWarningController.createWarningConfig`（`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:102`）
  - `WarningConfigServiceImpl.create`（`src/main/java/com/petshop/service/risk/impl/WarningConfigServiceImpl.java:15`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarningConfigServiceImpl.create`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskWarningController.createWarningConfig:110` 错误返回：`return ApiResponse.error("创建失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 107 行）：`return ApiResponse.success("创建成功");`
  - Controller 返回（第 110 行）：`return ApiResponse.error("创建失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            warningConfigService.create(request);
            return ApiResponse.success("创建成功");
        } catch (Exception e) {
            return ApiResponse.error("创建失败：" + e.getMessage());
        }
```

`WarningConfigServiceImpl.create`（`src/main/java/com/petshop/service/risk/impl/WarningConfigServiceImpl.java:15`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarningConfigServiceImpl.create），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 216. `PUT /api/admin/risk/warnings/config/{id}` — 更新预警配置：更新预警配置信息

- **接口标识**：`PUT /api/admin/risk/warnings/config/{id}`（Controller：`RiskWarningController.updateWarningConfig`，`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:117`；方法头行 `126`）
- **模块/用途**：`risk`；更新预警配置：更新预警配置信息
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `RiskWarningController.updateWarningConfig`（`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:126`）
  - `WarningConfigServiceImpl.update`（`src/main/java/com/petshop/service/risk/impl/WarningConfigServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarningConfigServiceImpl.update`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskWarningController.updateWarningConfig:135` 错误返回：`return ApiResponse.error("更新失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 132 行）：`return ApiResponse.success("更新成功");`
  - Controller 返回（第 135 行）：`return ApiResponse.error("更新失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            warningConfigService.update(request);
            return ApiResponse.success("更新成功");
        } catch (Exception e) {
            return ApiResponse.error("更新失败：" + e.getMessage());
        }
```

`WarningConfigServiceImpl.update`（`src/main/java/com/petshop/service/risk/impl/WarningConfigServiceImpl.java:20`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarningConfigServiceImpl.update），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 217. `DELETE /api/admin/risk/warnings/config/{id}` — 删除预警配置：删除预警配置

- **接口标识**：`DELETE /api/admin/risk/warnings/config/{id}`（Controller：`RiskWarningController.deleteWarningConfig`，`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:142`；方法头行 `150`）
- **模块/用途**：`risk`；删除预警配置：删除预警配置
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `RiskWarningController.deleteWarningConfig`（`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:150`）
  - `WarningConfigServiceImpl.delete`（`src/main/java/com/petshop/service/risk/impl/WarningConfigServiceImpl.java:25`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarningConfigServiceImpl.delete`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskWarningController.deleteWarningConfig:158` 错误返回：`return ApiResponse.error("删除失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 155 行）：`return ApiResponse.success("删除成功");`
  - Controller 返回（第 158 行）：`return ApiResponse.error("删除失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            warningConfigService.delete(id);
            return ApiResponse.success("删除成功");
        } catch (Exception e) {
            return ApiResponse.error("删除失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarningConfigServiceImpl.delete），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 218. `DELETE /api/admin/risk/warnings/config/batch` — 批量删除预警配置：批量删除多个预警配置

- **接口标识**：`DELETE /api/admin/risk/warnings/config/batch`（Controller：`RiskWarningController.batchDeleteWarningConfig`，`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:165`；方法头行 `173`）
- **模块/用途**：`risk`；批量删除预警配置：批量删除多个预警配置
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `RiskWarningController.batchDeleteWarningConfig`（`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:173`）
  - `WarningConfigServiceImpl.delete`（`src/main/java/com/petshop/service/risk/impl/WarningConfigServiceImpl.java:25`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarningConfigServiceImpl.delete`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskWarningController.batchDeleteWarningConfig:183` 错误返回：`return ApiResponse.error("批量删除失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 180 行）：`return ApiResponse.success("批量删除成功");`
  - Controller 返回（第 183 行）：`return ApiResponse.error("批量删除失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            for (Long id : ids) {
                warningConfigService.delete(id);
            }
            return ApiResponse.success("批量删除成功");
        } catch (Exception e) {
            return ApiResponse.error("批量删除失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarningConfigServiceImpl.delete），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 219. `POST /api/admin/risk/warnings/config/{id}/enable` — 启用预警配置：启用预警配置

- **接口标识**：`POST /api/admin/risk/warnings/config/{id}/enable`（Controller：`RiskWarningController.enableWarningConfig`，`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:190`；方法头行 `198`）
- **模块/用途**：`risk`；启用预警配置：启用预警配置
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `RiskWarningController.enableWarningConfig`（`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:198`）
  - `WarningConfigServiceImpl.toggleStatus`（`src/main/java/com/petshop/service/risk/impl/WarningConfigServiceImpl.java:50`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarningConfigServiceImpl.toggleStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskWarningController.enableWarningConfig:206` 错误返回：`return ApiResponse.error("启用失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 203 行）：`return ApiResponse.success("启用成功");`
  - Controller 返回（第 206 行）：`return ApiResponse.error("启用失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            warningConfigService.toggleStatus(id, true);
            return ApiResponse.success("启用成功");
        } catch (Exception e) {
            return ApiResponse.error("启用失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarningConfigServiceImpl.toggleStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 220. `POST /api/admin/risk/warnings/config/{id}/disable` — 禁用预警配置：禁用预警配置

- **接口标识**：`POST /api/admin/risk/warnings/config/{id}/disable`（Controller：`RiskWarningController.disableWarningConfig`，`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:213`；方法头行 `221`）
- **模块/用途**：`risk`；禁用预警配置：禁用预警配置
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `RiskWarningController.disableWarningConfig`（`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:221`）
  - `WarningConfigServiceImpl.toggleStatus`（`src/main/java/com/petshop/service/risk/impl/WarningConfigServiceImpl.java:50`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarningConfigServiceImpl.toggleStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskWarningController.disableWarningConfig:229` 错误返回：`return ApiResponse.error("禁用失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 226 行）：`return ApiResponse.success("禁用成功");`
  - Controller 返回（第 229 行）：`return ApiResponse.error("禁用失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            warningConfigService.toggleStatus(id, false);
            return ApiResponse.success("禁用成功");
        } catch (Exception e) {
            return ApiResponse.error("禁用失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarningConfigServiceImpl.toggleStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 221. `GET /api/admin/risk/warnings/record/list` — 获取预警记录列表：获取预警触发记录

- **接口标识**：`GET /api/admin/risk/warnings/record/list`（Controller：`RiskWarningController.getWarningRecordList`，`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:236`；方法头行 `243`）
- **模块/用途**：`risk`；获取预警记录列表：获取预警触发记录
- **返回类型**：`ApiResponse<PageResult<WarningRecord>>`

**主要调用链**

- `RiskWarningController.getWarningRecordList`（`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:243`）
  - `WarningRecordServiceImpl.getPage`（`src/main/java/com/petshop/service/risk/impl/WarningRecordServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarningRecordServiceImpl.getPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskWarningController.getWarningRecordList:257` 错误返回：`return ApiResponse.error("获取预警记录列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 254 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 257 行）：`return ApiResponse.error("获取预警记录列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            PageResult<WarningRecord> result = warningRecordService.getPage(page, size, warningType, handleStatus);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error("获取预警记录列表失败：" + e.getMessage());
        }
```

`WarningRecordServiceImpl.getPage`（`src/main/java/com/petshop/service/risk/impl/WarningRecordServiceImpl.java:20`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarningRecordServiceImpl.getPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 222. `GET /api/admin/risk/warnings/record/{id}` — 获取预警记录详情：根据 ID 获取预警记录详细信息

- **接口标识**：`GET /api/admin/risk/warnings/record/{id}`（Controller：`RiskWarningController.getWarningRecordDetail`，`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:264`；方法头行 `272`）
- **模块/用途**：`risk`；获取预警记录详情：根据 ID 获取预警记录详细信息
- **返回类型**：`ApiResponse<WarningRecord>`

**主要调用链**

- `RiskWarningController.getWarningRecordDetail`（`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:272`）
  - `WarningRecordServiceImpl.getById`（`src/main/java/com/petshop/service/risk/impl/WarningRecordServiceImpl.java:15`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarningRecordServiceImpl.getById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `record == null` 时 → `return ApiResponse.error("记录不存在")`（RiskWarningController.getWarningRecordDetail:277）。
- **关键分支条件**：
  - [拒绝/异常] `RiskWarningController.getWarningRecordDetail:277` `record == null` → `return ApiResponse.error("记录不存在")`
- **异常触发条件**：
  - `RiskWarningController.getWarningRecordDetail:278` 错误返回：`return ApiResponse.error("记录不存在");`
  - `RiskWarningController.getWarningRecordDetail:283` 错误返回：`return ApiResponse.error("获取预警记录详情失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 278 行）：`return ApiResponse.error("记录不存在");`
  - Controller 返回（第 280 行）：`return ApiResponse.success(record);`
  - Controller 返回（第 283 行）：`return ApiResponse.error("获取预警记录详情失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            WarningRecord record = warningRecordService.getById(id);
            if (record == null) {
                return ApiResponse.error("记录不存在");
            }
            return ApiResponse.success(record);
        } catch (Exception e) {
            return ApiResponse.error("获取预警记录详情失败：" + e.getMessage());
        }
```

`WarningRecordServiceImpl.getById`（`src/main/java/com/petshop/service/risk/impl/WarningRecordServiceImpl.java:15`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarningRecordServiceImpl.getById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 223. `POST /api/admin/risk/warnings/record/handle` — 处理预警记录：对预警记录进行处理

- **接口标识**：`POST /api/admin/risk/warnings/record/handle`（Controller：`RiskWarningController.handleWarningRecord`，`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:290`；方法头行 `298`）
- **模块/用途**：`risk`；处理预警记录：对预警记录进行处理
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `RiskWarningController.handleWarningRecord`（`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:298`）
  - `WarningRecordServiceImpl.handleWarning`（`src/main/java/com/petshop/service/risk/impl/WarningRecordServiceImpl.java:40`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarningRecordServiceImpl.handleWarning`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskWarningController.handleWarningRecord:308` 错误返回：`return ApiResponse.error("处理失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 305 行）：`return ApiResponse.success("处理成功");`
  - Controller 返回（第 308 行）：`return ApiResponse.error("处理失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            warningRecordService.handleWarning(id, handleType);
            return ApiResponse.success("处理成功");
        } catch (Exception e) {
            return ApiResponse.error("处理失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarningRecordServiceImpl.handleWarning），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 224. `POST /api/admin/risk/warnings/record/batch-handle` — 批量处理预警记录：批量处理多个预警记录

- **接口标识**：`POST /api/admin/risk/warnings/record/batch-handle`（Controller：`RiskWarningController.batchHandleWarningRecord`，`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:315`；方法头行 `323`）
- **模块/用途**：`risk`；批量处理预警记录：批量处理多个预警记录
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `RiskWarningController.batchHandleWarningRecord`（`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:323`）
  - `WarningRecordServiceImpl.handleWarning`（`src/main/java/com/petshop/service/risk/impl/WarningRecordServiceImpl.java:40`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarningRecordServiceImpl.handleWarning`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskWarningController.batchHandleWarningRecord:335` 错误返回：`return ApiResponse.error("批量处理失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 332 行）：`return ApiResponse.success("批量处理成功");`
  - Controller 返回（第 335 行）：`return ApiResponse.error("批量处理失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            for (Long id : ids) {
                warningRecordService.handleWarning(id, handleType);
            }
            return ApiResponse.success("批量处理成功");
        } catch (Exception e) {
            return ApiResponse.error("批量处理失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarningRecordServiceImpl.handleWarning），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 225. `GET /api/admin/risk/warnings/notification/list` — 获取预警通知列表：获取预警通知发送记录

- **接口标识**：`GET /api/admin/risk/warnings/notification/list`（Controller：`RiskWarningController.getWarningNotificationList`，`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:342`；方法头行 `349`）
- **模块/用途**：`risk`；获取预警通知列表：获取预警通知发送记录
- **返回类型**：`ApiResponse<PageResult<Map<String, Object>>>`

**主要调用链**

- `RiskWarningController.getWarningNotificationList`（`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:349`）
  - `WarningRecordServiceImpl.getNotificationList`（`src/main/java/com/petshop/service/risk/impl/WarningRecordServiceImpl.java:60`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarningRecordServiceImpl.getNotificationList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskWarningController.getWarningNotificationList:362` 错误返回：`return ApiResponse.error("获取预警通知列表失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 359 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 362 行）：`return ApiResponse.error("获取预警通知列表失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            PageResult<Map<String, Object>> result = warningRecordService.getNotificationList(page, size, notificationType, sendStatus, startTime, endTime);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error("获取预警通知列表失败：" + e.getMessage());
        }
```

`WarningRecordServiceImpl.getNotificationList`（`src/main/java/com/petshop/service/risk/impl/WarningRecordServiceImpl.java:60`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarningRecordServiceImpl.getNotificationList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 226. `POST /api/admin/risk/warnings/notification/resend/{id}` — 重新发送预警通知：重新发送失败的预警通知

- **接口标识**：`POST /api/admin/risk/warnings/notification/resend/{id}`（Controller：`RiskWarningController.resendWarningNotification`，`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:369`；方法头行 `377`）
- **模块/用途**：`risk`；重新发送预警通知：重新发送失败的预警通知
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `RiskWarningController.resendWarningNotification`（`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:377`）
  - `WarningRecordServiceImpl.resendNotification`（`src/main/java/com/petshop/service/risk/impl/WarningRecordServiceImpl.java:66`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarningRecordServiceImpl.resendNotification`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskWarningController.resendWarningNotification:385` 错误返回：`return ApiResponse.error("发送失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 382 行）：`return ApiResponse.success("发送成功");`
  - Controller 返回（第 385 行）：`return ApiResponse.error("发送失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            warningRecordService.resendNotification(id);
            return ApiResponse.success("发送成功");
        } catch (Exception e) {
            return ApiResponse.error("发送失败：" + e.getMessage());
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarningRecordServiceImpl.resendNotification），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 227. `GET /api/admin/risk/warnings/statistics` — 获取预警统计：获取预警相关统计数据

- **接口标识**：`GET /api/admin/risk/warnings/statistics`（Controller：`RiskWarningController.getStatistics`，`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:392`；方法头行 `399`）
- **模块/用途**：`risk`；获取预警统计：获取预警相关统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `RiskWarningController.getStatistics`（`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:399`）
  - `WarningRecordServiceImpl.getStatistics`（`src/main/java/com/petshop/service/risk/impl/WarningRecordServiceImpl.java:71`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarningRecordServiceImpl.getStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskWarningController.getStatistics:408` 错误返回：`return ApiResponse.error("获取预警统计失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 405 行）：`return ApiResponse.success(statistics);`
  - Controller 返回（第 408 行）：`return ApiResponse.error("获取预警统计失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> statistics = warningRecordService.getStatistics(startTime, endTime);
            return ApiResponse.success(statistics);
        } catch (Exception e) {
            return ApiResponse.error("获取预警统计失败：" + e.getMessage());
        }
```

`WarningRecordServiceImpl.getStatistics`（`src/main/java/com/petshop/service/risk/impl/WarningRecordServiceImpl.java:71`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarningRecordServiceImpl.getStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 228. `POST /api/admin/risk/warnings/config/{id}/test` — 测试预警配置：测试预警配置是否生效

- **接口标识**：`POST /api/admin/risk/warnings/config/{id}/test`（Controller：`RiskWarningController.testWarningConfig`，`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:415`；方法头行 `423`）
- **模块/用途**：`risk`；测试预警配置：测试预警配置是否生效
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `RiskWarningController.testWarningConfig`（`src/main/java/com/petshop/controller/api/risk/RiskWarningController.java:423`）
  - `WarningConfigServiceImpl.testConfig`（`src/main/java/com/petshop/service/risk/impl/WarningConfigServiceImpl.java:55`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarningConfigServiceImpl.testConfig`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `RiskWarningController.testWarningConfig:432` 错误返回：`return ApiResponse.error("测试失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 429 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 432 行）：`return ApiResponse.error("测试失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> result = warningConfigService.testConfig(id, testData);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error("测试失败：" + e.getMessage());
        }
```

`WarningConfigServiceImpl.testConfig`（`src/main/java/com/petshop/service/risk/impl/WarningConfigServiceImpl.java:55`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarningConfigServiceImpl.testConfig），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。