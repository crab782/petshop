# open-api（开放API/Webhook）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/open-api-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

## 1. 范围与口径

- 本模块接口数：**84**（来自接口清单；相同 URL 不同 Method 分行；多路径映射分行）。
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
| Controller 数 | 14 |
| 接口数 | 84 |
| 有数据库读取的接口 | 31 |
| 有数据库写入（INSERT/UPDATE/DELETE）的接口 | 9 |
| 调用链带 @Transactional 的接口 | 6 |
| 调用链带缓存注解/缓存访问的接口 | 0 |
| 有第三方 HTTP/SDK 调用的接口 | 0 |
| 有事件发布/消息/WebSocket 推送的接口 | 0 |
| 调用链分析失败的接口 | 0 |

## 3. 接口调用链索引

| # | 接口 | Controller.方法 | 调用链摘要 | 数据表 | 事务 | 副作用 | 待确认项数 |
|---:|---|---|---|---|---|---|---:|
| 1 | `GET /api/v1/admin/api-applications` | `AdminApiApplicationController.listApplications` | AdminApiApplicationController.listApplications → ApiApplicationServiceImpl.getApplicationsByStatus → AdminApiApplicationController.convertToDTO → ApiApplicationMapper.selectList[READ] | api_application | — | DB读 | 1 |
| 2 | `GET /api/v1/admin/api-applications/{id}` | `AdminApiApplicationController.getApplication` | AdminApiApplicationController.getApplication → ApiApplicationServiceImpl.getApplicationById → AdminApiApplicationController.convertToDTO → ApiApplicationMapper.selectById[READ] | api_application | — | DB读 | 1 |
| 3 | `PUT /api/v1/admin/api-applications/{id}/audit` | `AdminApiApplicationController.auditApplication` | AdminApiApplicationController.auditApplication → ApiApplicationServiceImpl.auditApplication → ApiGatewayServiceImpl.createApiKey → 等 4 个方法 → ApiApplicationMapper.selectById[READ] | api_application | 有 | DB写、DB读 | 1 |
| 4 | `PUT /api/v1/admin/api-applications/{id}/status` | `AdminApiApplicationController.updateStatus` | AdminApiApplicationController.updateStatus → ApiApplicationServiceImpl.updateApplicationStatus → ApiApplicationMapper.selectById[READ] | api_application | 有 | DB写、DB读 | 1 |
| 5 | `GET /api/v1/admin/api-applications/pending` | `AdminApiApplicationController.getPendingApplications` | AdminApiApplicationController.getPendingApplications → ApiApplicationServiceImpl.getPendingApplications → AdminApiApplicationController.convertToDTO → ApiApplicationMapper.selectList[READ] | api_application | — | DB读 | 1 |
| 6 | `GET /api/v1/admin/api-permissions/app/{appId}` | `AdminApiPermissionController.getPermissionsByAppId` | AdminApiPermissionController.getPermissionsByAppId → ApiPermissionServiceImpl.getPermissionsByAppId | — | — | — | 2 |
| 7 | `POST /api/v1/admin/api-permissions` | `AdminApiPermissionController.grantPermission` | AdminApiPermissionController.grantPermission → ApiPermissionServiceImpl.grantPermission | — | — | — | 2 |
| 8 | `DELETE /api/v1/admin/api-permissions/{id}` | `AdminApiPermissionController.revokePermission` | AdminApiPermissionController.revokePermission → ApiPermissionServiceImpl.revokePermission | — | — | — | 2 |
| 9 | `GET /api/v1/admin/api-permissions/check` | `AdminApiPermissionController.checkPermission` | AdminApiPermissionController.checkPermission → ApiPermissionServiceImpl.hasPermission | — | — | — | 2 |
| 10 | `POST /api/v1/admin/sdk-versions` | `AdminSdkVersionController.publishVersion` | AdminSdkVersionController.publishVersion → SdkVersionServiceImpl.publishVersion → SdkVersionServiceImpl.publishVersion | — | — | — | 2 |
| 11 | `GET /api/v1/admin/sdk-versions/{id}` | `AdminSdkVersionController.getVersion` | AdminSdkVersionController.getVersion → SdkVersionServiceImpl.getVersionById | — | — | — | 2 |
| 12 | `GET /api/v1/admin/sdk-versions/latest` | `AdminSdkVersionController.getLatestVersion` | AdminSdkVersionController.getLatestVersion → SdkVersionServiceImpl.getLatestVersion | — | — | — | 2 |
| 13 | `GET /api/v1/admin/sdk-versions/language/{language}` | `AdminSdkVersionController.getVersionsByLanguage` | AdminSdkVersionController.getVersionsByLanguage → SdkVersionServiceImpl.getVersionsByLanguage | — | — | — | 2 |
| 14 | `PUT /api/v1/admin/sdk-versions/{id}/latest` | `AdminSdkVersionController.markAsLatest` | AdminSdkVersionController.markAsLatest → SdkVersionServiceImpl.markAsLatest | — | — | — | 2 |
| 15 | `DELETE /api/v1/admin/sdk-versions/{id}` | `AdminSdkVersionController.deprecateVersion` | AdminSdkVersionController.deprecateVersion → SdkVersionServiceImpl.deprecateVersion | — | — | — | 2 |
| 16 | `GET /api/v1/admin/webhook-events` | `AdminWebhookEventController.listEvents` | AdminWebhookEventController.listEvents → WebhookEventServiceImpl.getEventsBySubscriptionId | — | — | — | 2 |
| 17 | `GET /api/v1/admin/webhook-events/{id}` | `AdminWebhookEventController.getEvent` | AdminWebhookEventController.getEvent → WebhookEventServiceImpl.getEventById | — | — | — | 2 |
| 18 | `GET /api/v1/admin/webhook-events/failed` | `AdminWebhookEventController.getFailedEvents` | AdminWebhookEventController.getFailedEvents → WebhookEventServiceImpl.getFailedEvents | — | — | — | 2 |
| 19 | `POST /api/v1/admin/webhook-events/{id}/retry` | `AdminWebhookEventController.retryEvent` | AdminWebhookEventController.retryEvent → WebhookEventServiceImpl.getEventById → WebhookEventServiceImpl.updateEventStatus | — | — | — | 2 |
| 20 | `POST /api/v1/api-applications` | `ApiApplicationController.createApplication` | ApiApplicationController.createApplication → ApiApplicationServiceImpl.createApplication → ApiApplicationMapper.selectOne[READ] | api_application | 有 | DB写、DB读 | 1 |
| 21 | `PUT /api/v1/api-applications/{id}/audit` | `ApiApplicationController.auditApplication` | ApiApplicationController.auditApplication → ApiApplicationServiceImpl.auditApplication → ApiGatewayServiceImpl.createApiKey → ApiApplicationMapper.selectById[READ] | api_application | 有 | DB写、DB读 | 1 |
| 22 | `GET /api/v1/api-applications/{id}` | `ApiApplicationController.getApplicationById` | ApiApplicationController.getApplicationById → ApiApplicationServiceImpl.getApplicationById → ApiApplicationMapper.selectById[READ] | api_application | — | DB读 | 1 |
| 23 | `GET /api/v1/api-applications/user/{userId}` | `ApiApplicationController.getApplicationsByUserId` | ApiApplicationController.getApplicationsByUserId → ApiApplicationServiceImpl.getApplicationsByOwnerId → ApiApplicationMapper.selectList[READ] | api_application | — | DB读 | 1 |
| 24 | `GET /api/v1/api-applications/pending` | `ApiApplicationController.getPendingApplications` | ApiApplicationController.getPendingApplications → ApiApplicationServiceImpl.getPendingApplications → ApiApplicationMapper.selectList[READ] | api_application | — | DB读 | 1 |
| 25 | `GET /api/v1/api-applications/status/{status}` | `ApiApplicationController.getApplicationsByStatus` | ApiApplicationController.getApplicationsByStatus → ApiApplicationServiceImpl.getApplicationsByStatus → ApiApplicationMapper.selectList[READ] | api_application | — | DB读 | 1 |
| 26 | `PUT /api/v1/api-applications/{id}/status` | `ApiApplicationController.updateApplicationStatus` | ApiApplicationController.updateApplicationStatus → ApiApplicationServiceImpl.updateApplicationStatus → ApiApplicationMapper.selectById[READ] | api_application | 有 | DB写、DB读 | 1 |
| 27 | `GET /api/v1/api-applications` | `ApiApplicationController.getAllApplications` | ApiApplicationController.getAllApplications → BaseMapper.selectList[READ] | api_application | — | DB读 | 1 |
| 28 | `POST /api/v1/api-keys` | `ApiKeyController.createApiKey` | ApiKeyController.createApiKey → ApiKeyServiceImpl.createApiKey | — | — | — | 1 |
| 29 | `GET /api/v1/api-keys/{id}` | `ApiKeyController.getApiKeyById` | ApiKeyController.getApiKeyById → ApiKeyServiceImpl.getApiKeyById | — | — | — | 1 |
| 30 | `GET /api/v1/api-keys/application/{applicationId}` | `ApiKeyController.getApiKeysByAppId` | ApiKeyController.getApiKeysByAppId → ApiKeyServiceImpl.getApiKeysByAppId | — | — | — | 1 |
| 31 | `PUT /api/v1/api-keys/{id}/permissions` | `ApiKeyController.updateApiKeyPermissions` | ApiKeyController.updateApiKeyPermissions → ApiKeyServiceImpl.updateApiKeyPermissions | — | — | — | 1 |
| 32 | `POST /api/v1/api-keys/{id}/rotate` | `ApiKeyController.rotateApiKey` | ApiKeyController.rotateApiKey → ApiKeyServiceImpl.rotateApiKey | — | — | — | 1 |
| 33 | `DELETE /api/v1/api-keys/{id}` | `ApiKeyController.revokeApiKey` | ApiKeyController.revokeApiKey → ApiKeyServiceImpl.revokeApiKey | — | — | — | 1 |
| 34 | `POST /api/v1/api-keys/validate` | `ApiKeyController.validateApiKey` | ApiKeyController.validateApiKey → ApiKeyServiceImpl.validateApiKey | — | — | — | 1 |
| 35 | `POST /api/v1/developer/api-keys` | `DeveloperApiKeyController.createApiKey` | DeveloperApiKeyController.createApiKey → ApiKeyServiceImpl.createApiKey | — | — | — | 1 |
| 36 | `GET /api/v1/developer/api-keys/{id}` | `DeveloperApiKeyController.getApiKey` | DeveloperApiKeyController.getApiKey → ApiKeyServiceImpl.getApiKeyById | — | — | — | 1 |
| 37 | `GET /api/v1/developer/api-keys/app/{appId}` | `DeveloperApiKeyController.getApiKeysByAppId` | DeveloperApiKeyController.getApiKeysByAppId → ApiKeyServiceImpl.getApiKeysByAppId | — | — | — | 1 |
| 38 | `PUT /api/v1/developer/api-keys/{id}/permissions` | `DeveloperApiKeyController.updatePermissions` | DeveloperApiKeyController.updatePermissions → ApiKeyServiceImpl.updateApiKeyPermissions | — | — | — | 1 |
| 39 | `POST /api/v1/developer/api-keys/{id}/rotate` | `DeveloperApiKeyController.rotateApiKey` | DeveloperApiKeyController.rotateApiKey → ApiKeyServiceImpl.rotateApiKey | — | — | — | 1 |
| 40 | `DELETE /api/v1/developer/api-keys/{id}` | `DeveloperApiKeyController.revokeApiKey` | DeveloperApiKeyController.revokeApiKey → ApiKeyServiceImpl.revokeApiKey | — | — | — | 1 |
| 41 | `GET /api/v1/developer/api-stats/app/{appId}` | `DeveloperApiStatsController.getStats` | DeveloperApiStatsController.getStats → ApiGatewayServiceImpl.getApiAccessStats | — | — | — | 1 |
| 42 | `GET /api/v1/developer/api-stats/app/{appId}/daily` | `DeveloperApiStatsController.getDailyStats` | DeveloperApiStatsController.getDailyStats | — | — | — | 1 |
| 43 | `POST /api/v1/developer/applications` | `DeveloperApplicationController.createApplication` | DeveloperApplicationController.createApplication → ApiApplicationServiceImpl.createApplication → DeveloperApplicationController.convertToDTO → ApiApplicationMapper.selectOne[READ] | api_application | 有 | DB写、DB读 | 1 |
| 44 | `GET /api/v1/developer/applications/{id}` | `DeveloperApplicationController.getApplication` | DeveloperApplicationController.getApplication → ApiApplicationServiceImpl.getApplicationById → DeveloperApplicationController.convertToDTO → ApiApplicationMapper.selectById[READ] | api_application | — | DB读 | 1 |
| 45 | `GET /api/v1/developer/applications` | `DeveloperApplicationController.getApplications` | DeveloperApplicationController.getApplications → ApiApplicationServiceImpl.getApplicationsByOwnerId → DeveloperApplicationController.convertToDTO → ApiApplicationMapper.selectList[READ] | api_application | — | DB读 | 1 |
| 46 | `PUT /api/v1/developer/applications/{id}` | `DeveloperApplicationController.updateApplication` | DeveloperApplicationController.updateApplication → ApiApplicationServiceImpl.getApplicationById → DeveloperApplicationController.convertToDTO → ApiApplicationMapper.selectById[READ] | api_application | — | DB写、DB读 | 1 |
| 47 | `DELETE /api/v1/developer/applications/{id}` | `DeveloperApplicationController.deleteApplication` | DeveloperApplicationController.deleteApplication → BaseMapper.deleteById[DELETE] | api_application | — | DB写 | 1 |
| 48 | `GET /api/v1/developer/sdk/latest` | `DeveloperSdkController.getLatestVersion` | DeveloperSdkController.getLatestVersion → SdkVersionServiceImpl.getLatestVersion | — | — | — | 2 |
| 49 | `GET /api/v1/developer/sdk/versions` | `DeveloperSdkController.getVersions` | DeveloperSdkController.getVersions → SdkVersionServiceImpl.getVersionsByLanguage | — | — | — | 2 |
| 50 | `GET /api/v1/developer/sdk/{id}` | `DeveloperSdkController.getVersion` | DeveloperSdkController.getVersion → SdkVersionServiceImpl.getVersionById | — | — | — | 2 |
| 51 | `POST /api/v1/developer/sdk/{id}/download` | `DeveloperSdkController.recordDownload` | DeveloperSdkController.recordDownload → SdkVersionServiceImpl.incrementDownloadCount | — | — | — | 2 |
| 52 | `POST /api/v1/developer/webhook-subscriptions` | `DeveloperWebhookSubscriptionController.createSubscription` | DeveloperWebhookSubscriptionController.createSubscription → WebhookSubscriptionServiceImpl.createSubscription | — | — | — | 2 |
| 53 | `GET /api/v1/developer/webhook-subscriptions/{id}` | `DeveloperWebhookSubscriptionController.getSubscription` | DeveloperWebhookSubscriptionController.getSubscription → WebhookSubscriptionServiceImpl.getSubscriptionById | — | — | — | 2 |
| 54 | `GET /api/v1/developer/webhook-subscriptions/app/{appId}` | `DeveloperWebhookSubscriptionController.getSubscriptionsByAppId` | DeveloperWebhookSubscriptionController.getSubscriptionsByAppId → WebhookSubscriptionServiceImpl.getSubscriptionsByAppId | — | — | — | 2 |
| 55 | `PUT /api/v1/developer/webhook-subscriptions/{id}/enable` | `DeveloperWebhookSubscriptionController.enableSubscription` | DeveloperWebhookSubscriptionController.enableSubscription → WebhookSubscriptionServiceImpl.enableSubscription | — | — | — | 2 |
| 56 | `PUT /api/v1/developer/webhook-subscriptions/{id}/disable` | `DeveloperWebhookSubscriptionController.disableSubscription` | DeveloperWebhookSubscriptionController.disableSubscription → WebhookSubscriptionServiceImpl.disableSubscription | — | — | — | 2 |
| 57 | `DELETE /api/v1/developer/webhook-subscriptions/{id}` | `DeveloperWebhookSubscriptionController.deleteSubscription` | DeveloperWebhookSubscriptionController.deleteSubscription → WebhookSubscriptionServiceImpl.deleteSubscription | — | — | — | 2 |
| 58 | `GET /api/public/services` | `PublicApiController.getServices` | PublicApiController.getServices → PetServiceService.findAll → PetServiceMapper.selectList[READ] | service | — | DB读 | 1 |
| 59 | `GET /api/public/services/{id}` | `PublicApiController.getService` | PublicApiController.getService → PetServiceService.findById → PetServiceMapper.selectById[READ] | service | — | DB读 | 1 |
| 60 | `GET /api/public/merchants` | `PublicApiController.getMerchants` | PublicApiController.getMerchants → MerchantService.findAll → MerchantMapper.selectList[READ] | merchant | — | DB读 | 1 |
| 61 | `GET /api/public/merchants/{id}` | `PublicApiController.getMerchant` | PublicApiController.getMerchant → MerchantService.findById → MerchantMapper.selectById[READ] | merchant | — | DB读 | 1 |
| 62 | `GET /api/public/merchants/{id}/services` | `PublicApiController.getMerchantServices` | PublicApiController.getMerchantServices → MerchantService.findById → PetServiceService.findByMerchantId → MerchantMapper.selectById[READ] | merchant、service | — | DB读 | 1 |
| 63 | `GET /api/public/merchants/{id}/products` | `PublicApiController.getMerchantProducts` | PublicApiController.getMerchantProducts → MerchantService.findById → ProductServiceImpl.findByMerchantIdAndStatus → MerchantMapper.selectById[READ] | merchant | — | DB读 | 1 |
| 64 | `GET /api/public/products/{id}` | `PublicApiController.getProduct` | PublicApiController.getProduct → ProductServiceImpl.findById | — | — | — | 1 |
| 65 | `GET /api/public/products` | `PublicApiController.getProducts` | PublicApiController.getProducts → ProductServiceImpl.findByStatus | — | — | — | 1 |
| 66 | `GET /api/public/categories` | `PublicApiController.getCategories` | PublicApiController.getCategories → AdminCategoryService.getCategoryTree → AdminCategoryService.buildCategoryTree → 等 4 个方法 → AdminCategoryMapper.selectList[READ] | category | — | DB读 | 1 |
| 67 | `GET /api/public/pet-types` | `PublicApiController.getPetTypes` | PublicApiController.getPetTypes → PetTypeServiceImpl.findActive → PublicApiController.convertPetTypeToDTO | — | — | — | 1 |
| 68 | `GET /api/public/trade-modes` | `PublicApiController.getTradeModes` | PublicApiController.getTradeModes → TradeModeService.findByStatus → PublicApiController.convertTradeModeToDTO → TradeModeMapper.selectList[READ] | trade_mode | — | DB读 | 1 |
| 69 | `GET /api/public/delivery-methods` | `PublicApiController.getDeliveryMethods` | PublicApiController.getDeliveryMethods → DeliveryMethodService.findByStatus → PublicApiController.convertDeliveryMethodToDTO → DeliveryMethodMapper.selectList[READ] | delivery_method | — | DB读 | 1 |
| 70 | `POST /api/v1/sdk/versions` | `SdkVersionController.publishVersion` | SdkVersionController.publishVersion → SdkVersionServiceImpl.publishVersion → SdkVersionServiceImpl.publishVersion | — | — | — | 2 |
| 71 | `GET /api/v1/sdk/versions/{id}` | `SdkVersionController.getVersionById` | SdkVersionController.getVersionById → SdkVersionServiceImpl.getVersionById | — | — | — | 2 |
| 72 | `GET /api/v1/sdk/versions/latest` | `SdkVersionController.getLatestVersion` | SdkVersionController.getLatestVersion → SdkVersionServiceImpl.getLatestVersion | — | — | — | 2 |
| 73 | `GET /api/v1/sdk/versions/language/{language}` | `SdkVersionController.getVersionsByLanguage` | SdkVersionController.getVersionsByLanguage → SdkVersionServiceImpl.getVersionsByLanguage | — | — | — | 2 |
| 74 | `POST /api/v1/sdk/versions/{id}/download` | `SdkVersionController.recordDownload` | SdkVersionController.recordDownload → SdkVersionServiceImpl.incrementDownloadCount | — | — | — | 2 |
| 75 | `PUT /api/v1/sdk/versions/{id}/latest` | `SdkVersionController.markAsLatest` | SdkVersionController.markAsLatest → SdkVersionServiceImpl.markAsLatest | — | — | — | 2 |
| 76 | `POST /api/v1/webhooks/subscriptions` | `WebhookController.createSubscription` | WebhookController.createSubscription → WebhookSubscriptionServiceImpl.createSubscription | — | — | — | 2 |
| 77 | `GET /api/v1/webhooks/subscriptions` | `WebhookController.getSubscriptions` | WebhookController.getSubscriptions → WebhookSubscriptionServiceImpl.getSubscriptionsByAppId → WebhookSubscriptionServiceImpl.getSubscriptionsByEventType → BaseMapper.selectPage[READ] | webhook_subscription | — | DB读 | 1 |
| 78 | `GET /api/v1/webhooks/subscriptions/{id}` | `WebhookController.getSubscriptionById` | WebhookController.getSubscriptionById → BaseMapper.selectById[READ] | webhook_subscription | — | DB读 | 1 |
| 79 | `DELETE /api/v1/webhooks/subscriptions/{id}` | `WebhookController.deleteSubscription` | WebhookController.deleteSubscription → WebhookSubscriptionServiceImpl.deleteSubscription | — | — | — | 2 |
| 80 | `GET /api/v1/webhooks/events` | `WebhookController.getEvents` | WebhookController.getEvents → BaseMapper.selectPage[READ] | webhook_event | — | DB读 | 1 |
| 81 | `GET /api/v1/webhooks/events/{id}` | `WebhookController.getEventById` | WebhookController.getEventById → BaseMapper.selectById[READ] | webhook_event | — | DB读 | 1 |
| 82 | `POST /api/v1/webhooks/events/{id}/retry` | `WebhookController.retryEvent` | WebhookController.retryEvent → WebhookSubscriptionServiceImpl.sendWebhook → BaseMapper.selectById[READ] | webhook_event | — | DB写、DB读 | 2 |
| 83 | `POST /api/v1/webhooks/retry-failed` | `WebhookController.retryFailedWebhooks` | WebhookController.retryFailedWebhooks → WebhookSubscriptionServiceImpl.retryFailedWebhooks | — | — | — | 2 |
| 84 | `POST /api/v1/webhooks/trigger` | `WebhookController.triggerEvent` | WebhookController.triggerEvent → WebhookSubscriptionServiceImpl.triggerEvent | — | — | — | 2 |

## 4. 逐接口调用链明细

### 1. `GET /api/v1/admin/api-applications` — 获取所有应用列表：获取所有 API 应用列表（平台端）

- **接口标识**：`GET /api/v1/admin/api-applications`（Controller：`AdminApiApplicationController.listApplications`，`src/main/java/com/petshop/controller/api/AdminApiApplicationController.java:29`；方法头行 `31`）
- **模块/用途**：`open-api`；获取所有应用列表：获取所有 API 应用列表（平台端）
- **返回类型**：`ResponseEntity<ApiResponse<List<ApiApplicationDTO>>>`

**主要调用链**

- `AdminApiApplicationController.listApplications`（`src/main/java/com/petshop/controller/api/AdminApiApplicationController.java:31`）
  - `ApiApplicationServiceImpl.getApplicationsByStatus`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:145`）
    - `ApiApplicationMapper.selectList` **[READ]** 表 `api_application`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/api/ApiApplicationMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `BaseMapper.selectList` **[READ]** 表 `api_application`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/api/AdminApiApplicationController.java:31）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `AdminApiApplicationController.convertToDTO`（`src/main/java/com/petshop/controller/api/AdminApiApplicationController.java:90`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`api_application`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminApiApplicationController.listApplications` → `ApiApplicationServiceImpl.getApplicationsByStatus` [遗留核心业务]（AdminApiApplicationController:38）；`AdminApiApplicationController.listApplications` → `AdminApiApplicationController.convertToDTO` [遗留核心业务]（AdminApiApplicationController:44）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`ApiApplicationMapper.selectList` 查 `api_application`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(ApiApplication::getStatus, status)；`BaseMapper.selectList` 查 `api_application`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `AdminApiApplicationController.listApplications:37` `status != null` → `applications = apiApplicationService.getApplicationsByStatus(status)`
  - [分支] `AdminApiApplicationController.listApplications:39` `else（前面条件均不满足）` → `applications = apiApplicationService.list()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 47 行）：`return ResponseEntity.ok(ApiResponse.success(dtos));`
  - 组装/转换：`AdminApiApplicationController.listApplications` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<ApiApplication> applications;

        if (status != null) {
            applications = apiApplicationService.getApplicationsByStatus(status);
        } else {
            applications = apiApplicationService.list();
        }

        List<ApiApplicationDTO> dtos = applications.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        return ResponseEntity.ok(ApiResponse.success(dtos));
```

`ApiApplicationServiceImpl.getApplicationsByStatus`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:145`；方法体共 4 行）：

```java
        LambdaQueryWrapper<ApiApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiApplication::getStatus, status)
               .orderByDesc(ApiApplication::getCreatedAt);
        return baseMapper.selectList(wrapper);
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 2. `GET /api/v1/admin/api-applications/{id}` — 获取应用详情：根据应用 ID 获取详细信息

- **接口标识**：`GET /api/v1/admin/api-applications/{id}`（Controller：`AdminApiApplicationController.getApplication`，`src/main/java/com/petshop/controller/api/AdminApiApplicationController.java:50`；方法头行 `52`）
- **模块/用途**：`open-api`；获取应用详情：根据应用 ID 获取详细信息
- **返回类型**：`ResponseEntity<ApiResponse<ApiApplicationDTO>>`

**主要调用链**

- `AdminApiApplicationController.getApplication`（`src/main/java/com/petshop/controller/api/AdminApiApplicationController.java:52`）
  - `ApiApplicationServiceImpl.getApplicationById`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:92`）
    - `ApiApplicationMapper.selectById` **[READ]** 表 `api_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/api/ApiApplicationMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `AdminApiApplicationController.convertToDTO`（`src/main/java/com/petshop/controller/api/AdminApiApplicationController.java:90`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`api_application`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminApiApplicationController.getApplication` → `ApiApplicationServiceImpl.getApplicationById` [遗留核心业务]（AdminApiApplicationController:55）；`AdminApiApplicationController.getApplication` → `AdminApiApplicationController.convertToDTO` [遗留核心业务]（AdminApiApplicationController:56）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`ApiApplicationMapper.selectById` 查 `api_application`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `application == null` 时 → `throw new RuntimeException("应用不存在")`（ApiApplicationServiceImpl.getApplicationById:94）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ApiApplicationServiceImpl.getApplicationById:94` `application == null` → `throw new RuntimeException("应用不存在")`
- **异常触发条件**：
  - `ApiApplicationServiceImpl.getApplicationById:95` 抛出 `RuntimeException`：`throw new RuntimeException("应用不存在")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 56 行）：`return ResponseEntity.ok(ApiResponse.success(convertToDTO(application)));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ApiApplication application = apiApplicationService.getApplicationById(id);
        return ResponseEntity.ok(ApiResponse.success(convertToDTO(application)));
```

`ApiApplicationServiceImpl.getApplicationById`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:92`；方法体共 5 行）：

```java
        ApiApplication application = baseMapper.selectById(applicationId);
        if (application == null) {
            throw new RuntimeException("应用不存在");
        }
        return application;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 3. `PUT /api/v1/admin/api-applications/{id}/audit` — 审核应用：平台管理员审核 API 应用

- **接口标识**：`PUT /api/v1/admin/api-applications/{id}/audit`（Controller：`AdminApiApplicationController.auditApplication`，`src/main/java/com/petshop/controller/api/AdminApiApplicationController.java:59`；方法头行 `61`）
- **模块/用途**：`open-api`；审核应用：平台管理员审核 API 应用
- **返回类型**：`ResponseEntity<ApiResponse<ApiApplicationDTO>>`

**主要调用链**

- `AdminApiApplicationController.auditApplication`（`src/main/java/com/petshop/controller/api/AdminApiApplicationController.java:61`）
  - `ApiApplicationServiceImpl.auditApplication`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:64`）
    - `ApiApplicationMapper.selectById` **[READ]** 表 `api_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/api/ApiApplicationMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ApiGatewayServiceImpl.createApiKey`（`src/main/java/com/petshop/service/api/impl/ApiGatewayServiceImpl.java:41`）
    - `ApiApplicationMapper.updateById` **[UPDATE]** 表 `api_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/api/ApiApplicationMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `AdminApiApplicationController.convertToDTO`（`src/main/java/com/petshop/controller/api/AdminApiApplicationController.java:90`）

- **可能产生的副作用**：`UPDATE` `api_application`（`ApiApplicationMapper.updateById`，字段：status、auditorId、auditedAt、auditRemark、updatedAt）
- **关联数据表**：`api_application`
- **事务边界**：
  - `ApiApplicationServiceImpl.auditApplication`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:64`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminApiApplicationController.auditApplication` → `ApiApplicationServiceImpl.auditApplication` [遗留核心业务]（AdminApiApplicationController:66）；`ApiApplicationServiceImpl.auditApplication` → `ApiGatewayServiceImpl.createApiKey` [遗留核心业务]（ApiApplicationServiceImpl:81）；`AdminApiApplicationController.auditApplication` → `AdminApiApplicationController.convertToDTO` [遗留核心业务]（AdminApiApplicationController:67）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApiGatewayServiceImpl.createApiKey`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 写入/修改规则：修改 `api_application`：可写字段/赋值 [status、auditorId、auditedAt、auditRemark、updatedAt]（ApiApplicationServiceImpl.auditApplication 内变量 `application` 的 setter）；`ApiApplicationMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `application == null` 时 → `throw new RuntimeException("应用不存在")`（ApiApplicationServiceImpl.auditApplication:66）；当 `!"pending".equals(application.getStatus())` 时 → `throw new RuntimeException("该应用已审核，无法重复审核")`（ApiApplicationServiceImpl.auditApplication:70）。
  - 处理分支规则：当 `"approved".equals(request.getStatus())` 时 → `ApiKey apiKey = apiGatewayService.createApiKey(applicationId, "默认密钥")`（ApiApplicationServiceImpl.auditApplication:80）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ApiApplicationServiceImpl.auditApplication:66` `application == null` → `throw new RuntimeException("应用不存在")`
  - [拒绝/异常] `ApiApplicationServiceImpl.auditApplication:70` `!"pending".equals(application.getStatus())` → `throw new RuntimeException("该应用已审核，无法重复审核")`
  - [分支] `ApiApplicationServiceImpl.auditApplication:80` `"approved".equals(request.getStatus())` → `ApiKey apiKey = apiGatewayService.createApiKey(applicationId, "默认密钥")`
- **异常触发条件**：
  - `ApiApplicationServiceImpl.auditApplication:67` 抛出 `RuntimeException`：`throw new RuntimeException("应用不存在")`
  - `ApiApplicationServiceImpl.auditApplication:71` 抛出 `RuntimeException`：`throw new RuntimeException("该应用已审核，无法重复审核")`
- **数据修改及副作用明细**：
  - `ApiApplicationServiceImpl.auditApplication:85` → `ApiApplicationMapper.updateById` **UPDATE** `api_application`；字段：status、auditorId、auditedAt、auditRemark、updatedAt（ApiApplicationServiceImpl.auditApplication 内变量 `application` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`ApiApplicationMapper.selectById`→`api_application`；查重/重复分支：ApiApplicationServiceImpl.auditApplication:70 `!"pending".equals(application.getStatus())` → “该应用已审核，无法重复审核”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：ApiApplicationServiceImpl.auditApplication:70 `!"pending".equals(application.getStatus())` → “该应用已审核，无法重复审核”（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`api_application` 先读后写（`ApiApplicationMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 67 行）：`return ResponseEntity.ok(ApiResponse.success("审核完成", convertToDTO(application)));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ApiApplication application = apiApplicationService.auditApplication(id, request, auditorId);
        return ResponseEntity.ok(ApiResponse.success("审核完成", convertToDTO(application)));
```

`ApiApplicationServiceImpl.auditApplication`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:64`；方法体共 22 行）：

```java
        ApiApplication application = baseMapper.selectById(applicationId);
        if (application == null) {
            throw new RuntimeException("应用不存在");
        }

        if (!"pending".equals(application.getStatus())) {
            throw new RuntimeException("该应用已审核，无法重复审核");
        }

        application.setStatus(request.getStatus());
        application.setAuditorId(auditorId);
        application.setAuditedAt(LocalDateTime.now());
        application.setAuditRemark(request.getAuditRemark());
        application.setUpdatedAt(LocalDateTime.now());

        if ("approved".equals(request.getStatus())) {
    // …（已截断，共 22 行，其余见源码）
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 4. `PUT /api/v1/admin/api-applications/{id}/status` — 更新应用状态：更新应用状态（暂停/恢复）

- **接口标识**：`PUT /api/v1/admin/api-applications/{id}/status`（Controller：`AdminApiApplicationController.updateStatus`，`src/main/java/com/petshop/controller/api/AdminApiApplicationController.java:70`；方法头行 `72`）
- **模块/用途**：`open-api`；更新应用状态：更新应用状态（暂停/恢复）
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `AdminApiApplicationController.updateStatus`（`src/main/java/com/petshop/controller/api/AdminApiApplicationController.java:72`）
  - `ApiApplicationServiceImpl.updateApplicationStatus`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:121`）
    - `ApiApplicationMapper.selectById` **[READ]** 表 `api_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/api/ApiApplicationMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ApiApplicationMapper.updateById` **[UPDATE]** 表 `api_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/api/ApiApplicationMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `api_application`（`ApiApplicationMapper.updateById`，字段：status、updatedAt）
- **关联数据表**：`api_application`
- **事务边界**：
  - `ApiApplicationServiceImpl.updateApplicationStatus`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:121`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 3 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminApiApplicationController.updateStatus` → `ApiApplicationServiceImpl.updateApplicationStatus` [遗留核心业务]（AdminApiApplicationController:76）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `api_application`：可写字段/赋值 [status、updatedAt]（ApiApplicationServiceImpl.updateApplicationStatus 内变量 `application` 的 setter）；`ApiApplicationMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `application == null` 时 → `throw new RuntimeException("应用不存在")`（ApiApplicationServiceImpl.updateApplicationStatus:123）；当 `!"approved".equals(application.getStatus())` 时 → `throw new RuntimeException("只有已通过的应用才能更改状态")`（ApiApplicationServiceImpl.updateApplicationStatus:127）；当 `!"suspended".equals(status) && !"approved".equals(status)` 时 → `throw new RuntimeException("无效的状态，只能是approved或suspended")`（ApiApplicationServiceImpl.updateApplicationStatus:131）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ApiApplicationServiceImpl.updateApplicationStatus:123` `application == null` → `throw new RuntimeException("应用不存在")`
  - [拒绝/异常] `ApiApplicationServiceImpl.updateApplicationStatus:127` `!"approved".equals(application.getStatus())` → `throw new RuntimeException("只有已通过的应用才能更改状态")`
  - [拒绝/异常] `ApiApplicationServiceImpl.updateApplicationStatus:131` `!"suspended".equals(status) && !"approved".equals(status)` → `throw new RuntimeException("无效的状态，只能是approved或suspended")`
- **异常触发条件**：
  - `ApiApplicationServiceImpl.updateApplicationStatus:124` 抛出 `RuntimeException`：`throw new RuntimeException("应用不存在")`
  - `ApiApplicationServiceImpl.updateApplicationStatus:128` 抛出 `RuntimeException`：`throw new RuntimeException("只有已通过的应用才能更改状态")`
  - `ApiApplicationServiceImpl.updateApplicationStatus:132` 抛出 `RuntimeException`：`throw new RuntimeException("无效的状态，只能是approved或suspended")`
- **数据修改及副作用明细**：
  - `ApiApplicationServiceImpl.updateApplicationStatus:138` → `ApiApplicationMapper.updateById` **UPDATE** `api_application`；字段：status、updatedAt（ApiApplicationServiceImpl.updateApplicationStatus 内变量 `application` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`ApiApplicationMapper.selectById`→`api_application`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`api_application` 先读后写（`ApiApplicationMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 77 行）：`return ResponseEntity.ok(ApiResponse.success("状态更新成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = apiApplicationService.updateApplicationStatus(id, status);
        return ResponseEntity.ok(ApiResponse.success("状态更新成功", result));
```

`ApiApplicationServiceImpl.updateApplicationStatus`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:121`；方法体共 19 行）：

```java
        ApiApplication application = baseMapper.selectById(applicationId);
        if (application == null) {
            throw new RuntimeException("应用不存在");
        }

        if (!"approved".equals(application.getStatus())) {
            throw new RuntimeException("只有已通过的应用才能更改状态");
        }

        if (!"suspended".equals(status) && !"approved".equals(status)) {
            throw new RuntimeException("无效的状态，只能是approved或suspended");
        }

        application.setStatus(status);
        application.setUpdatedAt(LocalDateTime.now());

    // …（已截断，共 19 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 5. `GET /api/v1/admin/api-applications/pending` — 获取待审核应用：获取所有待审核的应用列表

- **接口标识**：`GET /api/v1/admin/api-applications/pending`（Controller：`AdminApiApplicationController.getPendingApplications`，`src/main/java/com/petshop/controller/api/AdminApiApplicationController.java:80`；方法头行 `82`）
- **模块/用途**：`open-api`；获取待审核应用：获取所有待审核的应用列表
- **返回类型**：`ResponseEntity<ApiResponse<List<ApiApplicationDTO>>>`

**主要调用链**

- `AdminApiApplicationController.getPendingApplications`（`src/main/java/com/petshop/controller/api/AdminApiApplicationController.java:82`）
  - `ApiApplicationServiceImpl.getPendingApplications`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:112`）
    - `ApiApplicationMapper.selectList` **[READ]** 表 `api_application`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/api/ApiApplicationMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `AdminApiApplicationController.convertToDTO`（`src/main/java/com/petshop/controller/api/AdminApiApplicationController.java:90`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`api_application`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminApiApplicationController.getPendingApplications` → `ApiApplicationServiceImpl.getPendingApplications` [遗留核心业务]（AdminApiApplicationController:83）；`AdminApiApplicationController.getPendingApplications` → `AdminApiApplicationController.convertToDTO` [遗留核心业务]（AdminApiApplicationController:85）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`ApiApplicationMapper.selectList` 查 `api_application`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(ApiApplication::getStatus, "pending")。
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
  - Controller 返回（第 87 行）：`return ResponseEntity.ok(ApiResponse.success(dtos));`
  - 组装/转换：`AdminApiApplicationController.getPendingApplications` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<ApiApplication> applications = apiApplicationService.getPendingApplications();
        List<ApiApplicationDTO> dtos = applications.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(dtos));
```

`ApiApplicationServiceImpl.getPendingApplications`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:112`；方法体共 4 行）：

```java
        LambdaQueryWrapper<ApiApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiApplication::getStatus, "pending")
               .orderByAsc(ApiApplication::getCreatedAt);
        return baseMapper.selectList(wrapper);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 6. `GET /api/v1/admin/api-permissions/app/{appId}` — 获取应用权限列表：获取指定应用的所有 API 权限

- **接口标识**：`GET /api/v1/admin/api-permissions/app/{appId}`（Controller：`AdminApiPermissionController.getPermissionsByAppId`，`src/main/java/com/petshop/controller/api/AdminApiPermissionController.java:26`；方法头行 `28`）
- **模块/用途**：`open-api`；获取应用权限列表：获取指定应用的所有 API 权限
- **返回类型**：`ResponseEntity<ApiResponse<List<ApiPermission>>>`

**主要调用链**

- `AdminApiPermissionController.getPermissionsByAppId`（`src/main/java/com/petshop/controller/api/AdminApiPermissionController.java:28`）
  - `ApiPermissionServiceImpl.getPermissionsByAppId`（`src/main/java/com/petshop/service/api/impl/ApiPermissionServiceImpl.java:17`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminApiPermissionController.getPermissionsByAppId` → `ApiPermissionServiceImpl.getPermissionsByAppId` [遗留核心业务]（AdminApiPermissionController:31）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApiPermissionServiceImpl.getPermissionsByAppId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 32 行）：`return ResponseEntity.ok(ApiResponse.success(permissions));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<ApiPermission> permissions = apiPermissionService.getPermissionsByAppId(appId);
        return ResponseEntity.ok(ApiResponse.success(permissions));
```

`ApiPermissionServiceImpl.getPermissionsByAppId`（`src/main/java/com/petshop/service/api/impl/ApiPermissionServiceImpl.java:17`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：AdminApiPermissionController.getPermissionsByAppId:31 接收者 apiPermissionService 静态匹配到多个实现类：ApiPermissionServiceImpl, ApiPermissionServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ApiPermissionServiceImpl.getPermissionsByAppId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 7. `POST /api/v1/admin/api-permissions` — 授予权限：为应用授予 API 访问权限

- **接口标识**：`POST /api/v1/admin/api-permissions`（Controller：`AdminApiPermissionController.grantPermission`，`src/main/java/com/petshop/controller/api/AdminApiPermissionController.java:35`；方法头行 `37`）
- **模块/用途**：`open-api`；授予权限：为应用授予 API 访问权限
- **返回类型**：`ResponseEntity<ApiResponse<ApiPermission>>`

**主要调用链**

- `AdminApiPermissionController.grantPermission`（`src/main/java/com/petshop/controller/api/AdminApiPermissionController.java:37`）
  - `ApiPermissionServiceImpl.grantPermission`（`src/main/java/com/petshop/service/api/impl/ApiPermissionServiceImpl.java:22`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminApiPermissionController.grantPermission` → `ApiPermissionServiceImpl.grantPermission` [遗留核心业务]（AdminApiPermissionController:44）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApiPermissionServiceImpl.grantPermission`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 45 行）：`return ResponseEntity.ok(ApiResponse.success("权限授予成功", permission));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ApiPermission permission = apiPermissionService.grantPermission(appId, apiPath, apiName, permissionType);
        return ResponseEntity.ok(ApiResponse.success("权限授予成功", permission));
```

`ApiPermissionServiceImpl.grantPermission`（`src/main/java/com/petshop/service/api/impl/ApiPermissionServiceImpl.java:22`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：AdminApiPermissionController.grantPermission:44 接收者 apiPermissionService 静态匹配到多个实现类：ApiPermissionServiceImpl, ApiPermissionServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ApiPermissionServiceImpl.grantPermission），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 8. `DELETE /api/v1/admin/api-permissions/{id}` — 撤销权限：撤销应用的 API 访问权限

- **接口标识**：`DELETE /api/v1/admin/api-permissions/{id}`（Controller：`AdminApiPermissionController.revokePermission`，`src/main/java/com/petshop/controller/api/AdminApiPermissionController.java:48`；方法头行 `50`）
- **模块/用途**：`open-api`；撤销权限：撤销应用的 API 访问权限
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `AdminApiPermissionController.revokePermission`（`src/main/java/com/petshop/controller/api/AdminApiPermissionController.java:50`）
  - `ApiPermissionServiceImpl.revokePermission`（`src/main/java/com/petshop/service/api/impl/ApiPermissionServiceImpl.java:27`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminApiPermissionController.revokePermission` → `ApiPermissionServiceImpl.revokePermission` [遗留核心业务]（AdminApiPermissionController:53）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApiPermissionServiceImpl.revokePermission`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 54 行）：`return ResponseEntity.ok(ApiResponse.success("权限撤销成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = apiPermissionService.revokePermission(id);
        return ResponseEntity.ok(ApiResponse.success("权限撤销成功", result));
```

`ApiPermissionServiceImpl.revokePermission`（`src/main/java/com/petshop/service/api/impl/ApiPermissionServiceImpl.java:27`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：AdminApiPermissionController.revokePermission:53 接收者 apiPermissionService 静态匹配到多个实现类：ApiPermissionServiceImpl, ApiPermissionServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ApiPermissionServiceImpl.revokePermission），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 9. `GET /api/v1/admin/api-permissions/check` — 检查权限：检查应用是否有指定 API 的访问权限

- **接口标识**：`GET /api/v1/admin/api-permissions/check`（Controller：`AdminApiPermissionController.checkPermission`，`src/main/java/com/petshop/controller/api/AdminApiPermissionController.java:57`；方法头行 `59`）
- **模块/用途**：`open-api`；检查权限：检查应用是否有指定 API 的访问权限
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `AdminApiPermissionController.checkPermission`（`src/main/java/com/petshop/controller/api/AdminApiPermissionController.java:59`）
  - `ApiPermissionServiceImpl.hasPermission`（`src/main/java/com/petshop/service/api/impl/ApiPermissionServiceImpl.java:32`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminApiPermissionController.checkPermission` → `ApiPermissionServiceImpl.hasPermission` [遗留核心业务]（AdminApiPermissionController:63）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApiPermissionServiceImpl.hasPermission`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 64 行）：`return ResponseEntity.ok(ApiResponse.success(hasPermission));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean hasPermission = apiPermissionService.hasPermission(appId, apiPath);
        return ResponseEntity.ok(ApiResponse.success(hasPermission));
```

`ApiPermissionServiceImpl.hasPermission`（`src/main/java/com/petshop/service/api/impl/ApiPermissionServiceImpl.java:32`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：AdminApiPermissionController.checkPermission:63 接收者 apiPermissionService 静态匹配到多个实现类：ApiPermissionServiceImpl, ApiPermissionServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ApiPermissionServiceImpl.hasPermission），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 10. `POST /api/v1/admin/sdk-versions` — 发布 SDK 版本：发布新的 SDK 版本

- **接口标识**：`POST /api/v1/admin/sdk-versions`（Controller：`AdminSdkVersionController.publishVersion`，`src/main/java/com/petshop/controller/api/AdminSdkVersionController.java:26`；方法头行 `28`）
- **模块/用途**：`open-api`；发布 SDK 版本：发布新的 SDK 版本
- **返回类型**：`ResponseEntity<ApiResponse<SdkVersionDTO>>`

**主要调用链**

- `AdminSdkVersionController.publishVersion`（`src/main/java/com/petshop/controller/api/AdminSdkVersionController.java:28`）
  - `SdkVersionServiceImpl.publishVersion`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:18`）
  - `SdkVersionServiceImpl.publishVersion`（`src/main/java/com/petshop/service/impl/SdkVersionServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminSdkVersionController.publishVersion` → `SdkVersionServiceImpl.publishVersion` [遗留核心业务]（AdminSdkVersionController:36）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SdkVersionServiceImpl.publishVersion`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 37 行）：`return ResponseEntity.ok(ApiResponse.success("版本发布成功", dto));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        SdkVersionDTO dto = sdkVersionService.publishVersion(sdkName, version, language, downloadUrl, docUrl, changelog);
        return ResponseEntity.ok(ApiResponse.success("版本发布成功", dto));
```

`SdkVersionServiceImpl.publishVersion`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:18`；方法体共 1 行）：

```java
        return null;
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：AdminSdkVersionController.publishVersion:36 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择待确认；AdminSdkVersionController.publishVersion:36 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开…
  - 调用链服务方法为占位/桩实现（SdkVersionServiceImpl.publishVersion），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 11. `GET /api/v1/admin/sdk-versions/{id}` — 获取版本详情：根据版本 ID 获取详细信息

- **接口标识**：`GET /api/v1/admin/sdk-versions/{id}`（Controller：`AdminSdkVersionController.getVersion`，`src/main/java/com/petshop/controller/api/AdminSdkVersionController.java:40`；方法头行 `42`）
- **模块/用途**：`open-api`；获取版本详情：根据版本 ID 获取详细信息
- **返回类型**：`ResponseEntity<ApiResponse<SdkVersionDTO>>`

**主要调用链**

- `AdminSdkVersionController.getVersion`（`src/main/java/com/petshop/controller/api/AdminSdkVersionController.java:42`）
  - `SdkVersionServiceImpl.getVersionById`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:24`）
  - `SdkVersionServiceImpl.getVersionById`（`src/main/java/com/petshop/service/impl/SdkVersionServiceImpl.java:24`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminSdkVersionController.getVersion` → `SdkVersionServiceImpl.getVersionById` [遗留核心业务]（AdminSdkVersionController:45）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SdkVersionServiceImpl.getVersionById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `dto == null` 时 → `return ResponseEntity.ok(ApiResponse.error(404, "版本不存在"))`（AdminSdkVersionController.getVersion:46）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AdminSdkVersionController.getVersion:46` `dto == null` → `return ResponseEntity.ok(ApiResponse.error(404, "版本不存在"))`
- **异常触发条件**：
  - `AdminSdkVersionController.getVersion:47` 错误返回：`return ResponseEntity.ok(ApiResponse.error(404, "版本不存在"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 47 行）：`return ResponseEntity.ok(ApiResponse.error(404, "版本不存在"));`
  - Controller 返回（第 49 行）：`return ResponseEntity.ok(ApiResponse.success(dto));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        SdkVersionDTO dto = sdkVersionService.getVersionById(id);
        if (dto == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "版本不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(dto));
```

`SdkVersionServiceImpl.getVersionById`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:24`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：AdminSdkVersionController.getVersion:45 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择待确认；AdminSdkVersionController.getVersion:45 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（SdkVersionServiceImpl.getVersionById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 12. `GET /api/v1/admin/sdk-versions/latest` — 获取最新版本：获取指定语言的最新 SDK 版本

- **接口标识**：`GET /api/v1/admin/sdk-versions/latest`（Controller：`AdminSdkVersionController.getLatestVersion`，`src/main/java/com/petshop/controller/api/AdminSdkVersionController.java:52`；方法头行 `54`）
- **模块/用途**：`open-api`；获取最新版本：获取指定语言的最新 SDK 版本
- **返回类型**：`ResponseEntity<ApiResponse<SdkVersionDTO>>`

**主要调用链**

- `AdminSdkVersionController.getLatestVersion`（`src/main/java/com/petshop/controller/api/AdminSdkVersionController.java:54`）
  - `SdkVersionServiceImpl.getLatestVersion`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:29`）
  - `SdkVersionServiceImpl.getLatestVersion`（`src/main/java/com/petshop/service/impl/SdkVersionServiceImpl.java:29`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminSdkVersionController.getLatestVersion` → `SdkVersionServiceImpl.getLatestVersion` [遗留核心业务]（AdminSdkVersionController:57）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SdkVersionServiceImpl.getLatestVersion`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `dto == null` 时 → `return ResponseEntity.ok(ApiResponse.error(404, "未找到该语言的 SDK 版本"))`（AdminSdkVersionController.getLatestVersion:58）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AdminSdkVersionController.getLatestVersion:58` `dto == null` → `return ResponseEntity.ok(ApiResponse.error(404, "未找到该语言的 SDK 版本"))`
- **异常触发条件**：
  - `AdminSdkVersionController.getLatestVersion:59` 错误返回：`return ResponseEntity.ok(ApiResponse.error(404, "未找到该语言的 SDK 版本"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 59 行）：`return ResponseEntity.ok(ApiResponse.error(404, "未找到该语言的 SDK 版本"));`
  - Controller 返回（第 61 行）：`return ResponseEntity.ok(ApiResponse.success(dto));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        SdkVersionDTO dto = sdkVersionService.getLatestVersion(language);
        if (dto == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "未找到该语言的 SDK 版本"));
        }
        return ResponseEntity.ok(ApiResponse.success(dto));
```

`SdkVersionServiceImpl.getLatestVersion`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:29`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：AdminSdkVersionController.getLatestVersion:57 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择待确认；AdminSdkVersionController.getLatestVersion:57 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已…
  - 调用链服务方法为占位/桩实现（SdkVersionServiceImpl.getLatestVersion），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 13. `GET /api/v1/admin/sdk-versions/language/{language}` — 获取所有版本：获取指定语言的所有 SDK 版本

- **接口标识**：`GET /api/v1/admin/sdk-versions/language/{language}`（Controller：`AdminSdkVersionController.getVersionsByLanguage`，`src/main/java/com/petshop/controller/api/AdminSdkVersionController.java:64`；方法头行 `66`）
- **模块/用途**：`open-api`；获取所有版本：获取指定语言的所有 SDK 版本
- **返回类型**：`ResponseEntity<ApiResponse<List<SdkVersionDTO>>>`

**主要调用链**

- `AdminSdkVersionController.getVersionsByLanguage`（`src/main/java/com/petshop/controller/api/AdminSdkVersionController.java:66`）
  - `SdkVersionServiceImpl.getVersionsByLanguage`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:34`）
  - `SdkVersionServiceImpl.getVersionsByLanguage`（`src/main/java/com/petshop/service/impl/SdkVersionServiceImpl.java:34`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminSdkVersionController.getVersionsByLanguage` → `SdkVersionServiceImpl.getVersionsByLanguage` [遗留核心业务]（AdminSdkVersionController:69）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SdkVersionServiceImpl.getVersionsByLanguage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 70 行）：`return ResponseEntity.ok(ApiResponse.success(versions));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<SdkVersionDTO> versions = sdkVersionService.getVersionsByLanguage(language);
        return ResponseEntity.ok(ApiResponse.success(versions));
```

`SdkVersionServiceImpl.getVersionsByLanguage`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:34`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：AdminSdkVersionController.getVersionsByLanguage:69 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择待确认；AdminSdkVersionController.getVersionsByLanguage:69 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionSer…
  - 调用链服务方法为占位/桩实现（SdkVersionServiceImpl.getVersionsByLanguage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 14. `PUT /api/v1/admin/sdk-versions/{id}/latest` — 标记为最新版本：将指定版本标记为最新版本

- **接口标识**：`PUT /api/v1/admin/sdk-versions/{id}/latest`（Controller：`AdminSdkVersionController.markAsLatest`，`src/main/java/com/petshop/controller/api/AdminSdkVersionController.java:73`；方法头行 `75`）
- **模块/用途**：`open-api`；标记为最新版本：将指定版本标记为最新版本
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `AdminSdkVersionController.markAsLatest`（`src/main/java/com/petshop/controller/api/AdminSdkVersionController.java:75`）
  - `SdkVersionServiceImpl.markAsLatest`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:44`）
  - `SdkVersionServiceImpl.markAsLatest`（`src/main/java/com/petshop/service/impl/SdkVersionServiceImpl.java:44`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminSdkVersionController.markAsLatest` → `SdkVersionServiceImpl.markAsLatest` [遗留核心业务]（AdminSdkVersionController:79）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SdkVersionServiceImpl.markAsLatest`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 80 行）：`return ResponseEntity.ok(ApiResponse.success("标记成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = sdkVersionService.markAsLatest(language, id);
        return ResponseEntity.ok(ApiResponse.success("标记成功", result));
```

`SdkVersionServiceImpl.markAsLatest`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:44`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：AdminSdkVersionController.markAsLatest:79 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择待确认；AdminSdkVersionController.markAsLatest:79 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时…
  - 调用链服务方法为占位/桩实现（SdkVersionServiceImpl.markAsLatest），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 15. `DELETE /api/v1/admin/sdk-versions/{id}` — 弃用版本：弃用指定的 SDK 版本

- **接口标识**：`DELETE /api/v1/admin/sdk-versions/{id}`（Controller：`AdminSdkVersionController.deprecateVersion`，`src/main/java/com/petshop/controller/api/AdminSdkVersionController.java:83`；方法头行 `85`）
- **模块/用途**：`open-api`；弃用版本：弃用指定的 SDK 版本
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `AdminSdkVersionController.deprecateVersion`（`src/main/java/com/petshop/controller/api/AdminSdkVersionController.java:85`）
  - `SdkVersionServiceImpl.deprecateVersion`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:49`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminSdkVersionController.deprecateVersion` → `SdkVersionServiceImpl.deprecateVersion` [遗留核心业务]（AdminSdkVersionController:88）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SdkVersionServiceImpl.deprecateVersion`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 89 行）：`return ResponseEntity.ok(ApiResponse.success("弃用成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = sdkVersionService.deprecateVersion(id);
        return ResponseEntity.ok(ApiResponse.success("弃用成功", result));
```

`SdkVersionServiceImpl.deprecateVersion`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:49`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：AdminSdkVersionController.deprecateVersion:88 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（SdkVersionServiceImpl.deprecateVersion），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 16. `GET /api/v1/admin/webhook-events` — 获取事件列表：获取所有 Webhook 事件列表

- **接口标识**：`GET /api/v1/admin/webhook-events`（Controller：`AdminWebhookEventController.listEvents`，`src/main/java/com/petshop/controller/api/AdminWebhookEventController.java:26`；方法头行 `28`）
- **模块/用途**：`open-api`；获取事件列表：获取所有 Webhook 事件列表
- **返回类型**：`ResponseEntity<ApiResponse<List<WebhookEvent>>>`

**主要调用链**

- `AdminWebhookEventController.listEvents`（`src/main/java/com/petshop/controller/api/AdminWebhookEventController.java:28`）
  - `WebhookEventServiceImpl.getEventsBySubscriptionId`（`src/main/java/com/petshop/service/api/impl/WebhookEventServiceImpl.java:27`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminWebhookEventController.listEvents` → `WebhookEventServiceImpl.getEventsBySubscriptionId` [遗留核心业务]（AdminWebhookEventController:34）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WebhookEventServiceImpl.getEventsBySubscriptionId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 35 行）：`return ResponseEntity.ok(ApiResponse.success(events));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<WebhookEvent> events = webhookEventService.getEventsBySubscriptionId(subscriptionId, size * page);
        return ResponseEntity.ok(ApiResponse.success(events));
```

`WebhookEventServiceImpl.getEventsBySubscriptionId`（`src/main/java/com/petshop/service/api/impl/WebhookEventServiceImpl.java:27`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：AdminWebhookEventController.listEvents:34 接收者 webhookEventService 静态匹配到多个实现类：WebhookEventServiceImpl, WebhookEventServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（WebhookEventServiceImpl.getEventsBySubscriptionId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 17. `GET /api/v1/admin/webhook-events/{id}` — 获取事件详情：根据事件 ID 获取详细信息

- **接口标识**：`GET /api/v1/admin/webhook-events/{id}`（Controller：`AdminWebhookEventController.getEvent`，`src/main/java/com/petshop/controller/api/AdminWebhookEventController.java:38`；方法头行 `40`）
- **模块/用途**：`open-api`；获取事件详情：根据事件 ID 获取详细信息
- **返回类型**：`ResponseEntity<ApiResponse<WebhookEvent>>`

**主要调用链**

- `AdminWebhookEventController.getEvent`（`src/main/java/com/petshop/controller/api/AdminWebhookEventController.java:40`）
  - `WebhookEventServiceImpl.getEventById`（`src/main/java/com/petshop/service/api/impl/WebhookEventServiceImpl.java:22`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminWebhookEventController.getEvent` → `WebhookEventServiceImpl.getEventById` [遗留核心业务]（AdminWebhookEventController:43）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WebhookEventServiceImpl.getEventById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `event == null` 时 → `return ResponseEntity.ok(ApiResponse.error(404, "事件不存在"))`（AdminWebhookEventController.getEvent:44）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AdminWebhookEventController.getEvent:44` `event == null` → `return ResponseEntity.ok(ApiResponse.error(404, "事件不存在"))`
- **异常触发条件**：
  - `AdminWebhookEventController.getEvent:45` 错误返回：`return ResponseEntity.ok(ApiResponse.error(404, "事件不存在"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 45 行）：`return ResponseEntity.ok(ApiResponse.error(404, "事件不存在"));`
  - Controller 返回（第 47 行）：`return ResponseEntity.ok(ApiResponse.success(event));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        WebhookEvent event = webhookEventService.getEventById(id);
        if (event == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "事件不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(event));
```

`WebhookEventServiceImpl.getEventById`（`src/main/java/com/petshop/service/api/impl/WebhookEventServiceImpl.java:22`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：AdminWebhookEventController.getEvent:43 接收者 webhookEventService 静态匹配到多个实现类：WebhookEventServiceImpl, WebhookEventServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（WebhookEventServiceImpl.getEventById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 18. `GET /api/v1/admin/webhook-events/failed` — 获取失败事件：获取所有失败的 Webhook 事件

- **接口标识**：`GET /api/v1/admin/webhook-events/failed`（Controller：`AdminWebhookEventController.getFailedEvents`，`src/main/java/com/petshop/controller/api/AdminWebhookEventController.java:50`；方法头行 `52`）
- **模块/用途**：`open-api`；获取失败事件：获取所有失败的 Webhook 事件
- **返回类型**：`ResponseEntity<ApiResponse<List<WebhookEvent>>>`

**主要调用链**

- `AdminWebhookEventController.getFailedEvents`（`src/main/java/com/petshop/controller/api/AdminWebhookEventController.java:52`）
  - `WebhookEventServiceImpl.getFailedEvents`（`src/main/java/com/petshop/service/api/impl/WebhookEventServiceImpl.java:32`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminWebhookEventController.getFailedEvents` → `WebhookEventServiceImpl.getFailedEvents` [遗留核心业务]（AdminWebhookEventController:55）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WebhookEventServiceImpl.getFailedEvents`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 56 行）：`return ResponseEntity.ok(ApiResponse.success(events));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<WebhookEvent> events = webhookEventService.getFailedEvents(limit);
        return ResponseEntity.ok(ApiResponse.success(events));
```

`WebhookEventServiceImpl.getFailedEvents`（`src/main/java/com/petshop/service/api/impl/WebhookEventServiceImpl.java:32`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：AdminWebhookEventController.getFailedEvents:55 接收者 webhookEventService 静态匹配到多个实现类：WebhookEventServiceImpl, WebhookEventServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（WebhookEventServiceImpl.getFailedEvents），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 19. `POST /api/v1/admin/webhook-events/{id}/retry` — 重试事件：手动重试指定的 Webhook 事件

- **接口标识**：`POST /api/v1/admin/webhook-events/{id}/retry`（Controller：`AdminWebhookEventController.retryEvent`，`src/main/java/com/petshop/controller/api/AdminWebhookEventController.java:59`；方法头行 `61`）
- **模块/用途**：`open-api`；重试事件：手动重试指定的 Webhook 事件
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `AdminWebhookEventController.retryEvent`（`src/main/java/com/petshop/controller/api/AdminWebhookEventController.java:61`）
  - `WebhookEventServiceImpl.getEventById`（`src/main/java/com/petshop/service/api/impl/WebhookEventServiceImpl.java:22`）
  - `WebhookEventServiceImpl.updateEventStatus`（`src/main/java/com/petshop/service/api/impl/WebhookEventServiceImpl.java:37`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminWebhookEventController.retryEvent` → `WebhookEventServiceImpl.getEventById` [遗留核心业务]（AdminWebhookEventController:64）；`AdminWebhookEventController.retryEvent` → `WebhookEventServiceImpl.updateEventStatus` [遗留核心业务]（AdminWebhookEventController:69）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WebhookEventServiceImpl.getEventById`、`WebhookEventServiceImpl.updateEventStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `event == null` 时 → `return ResponseEntity.ok(ApiResponse.error(404, "事件不存在"))`（AdminWebhookEventController.retryEvent:65）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AdminWebhookEventController.retryEvent:65` `event == null` → `return ResponseEntity.ok(ApiResponse.error(404, "事件不存在"))`
- **异常触发条件**：
  - `AdminWebhookEventController.retryEvent:66` 错误返回：`return ResponseEntity.ok(ApiResponse.error(404, "事件不存在"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 66 行）：`return ResponseEntity.ok(ApiResponse.error(404, "事件不存在"));`
  - Controller 返回（第 70 行）：`return ResponseEntity.ok(ApiResponse.success("重试请求已提交", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        WebhookEvent event = webhookEventService.getEventById(id);
        if (event == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "事件不存在"));
        }

        boolean result = webhookEventService.updateEventStatus(id, "pending", null, null);
        return ResponseEntity.ok(ApiResponse.success("重试请求已提交", result));
```

`WebhookEventServiceImpl.getEventById`（`src/main/java/com/petshop/service/api/impl/WebhookEventServiceImpl.java:22`；方法体共 1 行）：

```java
        return null;
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：AdminWebhookEventController.retryEvent:64 接收者 webhookEventService 静态匹配到多个实现类：WebhookEventServiceImpl, WebhookEventServiceImpl；已全部展开，运行时选择待确认；AdminWebhookEventController.retryEvent:69 接收者 webhookEventService 静态匹配到多个实现类：WebhookEventServiceImpl, WebhookEventServiceIm…
  - 调用链服务方法为占位/桩实现（WebhookEventServiceImpl.getEventById、WebhookEventServiceImpl.updateEventStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 20. `POST /api/v1/api-applications` — 创建API应用申请：用户或商家申请创建新的API应用

- **接口标识**：`POST /api/v1/api-applications`（Controller：`ApiApplicationController.createApplication`，`src/main/java/com/petshop/controller/api/ApiApplicationController.java:28`；方法头行 `34`）
- **模块/用途**：`open-api`；创建API应用申请：用户或商家申请创建新的API应用
- **返回类型**：`ResponseEntity<ApiResponse<ApiApplication>>`

**主要调用链**

- `ApiApplicationController.createApplication`（`src/main/java/com/petshop/controller/api/ApiApplicationController.java:34`）
  - `ApiApplicationServiceImpl.createApplication`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:31`）
    - `ApiApplicationMapper.selectOne` **[READ]** 表 `api_application`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/api/ApiApplicationMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ApiApplicationMapper.insert` **[INSERT]** 表 `api_application`（来源 `src/main/java/com/petshop/mapper/api/ApiApplicationMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `api_application`（`ApiApplicationMapper.insert`，字段：name、description、appType、ownerId、ownerType、status、callbackUrl、icon、website、contactName、contactEmail、contactPhone、createdAt、updatedAt）
- **关联数据表**：`api_application`
- **事务边界**：
  - `ApiApplicationServiceImpl.createApplication`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:31`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ApiApplicationController.createApplication` → `ApiApplicationServiceImpl.createApplication` [遗留核心业务]（ApiApplicationController:39）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：未发现角色/权限注解；request: @Valid。
  - 写入/修改规则：新增 `api_application`：写入字段 [name、description、appType、ownerId、ownerType、status、callbackUrl、icon、website、contactName、contactEmail、contactPhone、createdAt、updatedAt]（ApiApplicationServiceImpl.createApplication 内变量 `application` 的 setter）；使用 `ApiApplicationMapper.insert`。
  - 拒绝/异常业务规则：当 `existing != null` 时 → `throw new RuntimeException("应用名称已存在")`（ApiApplicationServiceImpl.createApplication:36）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ApiApplicationServiceImpl.createApplication:36` `existing != null` → `throw new RuntimeException("应用名称已存在")`
- **异常触发条件**：
  - `ApiApplicationServiceImpl.createApplication:37` 抛出 `RuntimeException`：`throw new RuntimeException("应用名称已存在")`
  - `ApiApplicationController.createApplication:42` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
- **数据修改及副作用明细**：
  - `ApiApplicationServiceImpl.createApplication:56` → `ApiApplicationMapper.insert` **INSERT** `api_application`；字段：name、description、appType、ownerId、ownerType、status、callbackUrl、icon、website、contactName、contactEmail、contactPhone、createdAt、updatedAt（ApiApplicationServiceImpl.createApplication 内变量 `application` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`ApiApplicationMapper.selectOne`→`api_application`；查重/重复分支：ApiApplicationServiceImpl.createApplication:36 `existing != null` → “应用名称已存在”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：ApiApplicationServiceImpl.createApplication:36 `existing != null` → “应用名称已存在”（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；存在写前查重，但查重与插入非原子，仍可能并发重复插入；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 40 行）：`return ResponseEntity.ok(ApiResponse.success("API应用申请创建成功", application));`
  - Controller 返回（第 42 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ApiApplication application = apiApplicationService.createApplication(request, userId, ownerType);
            return ResponseEntity.ok(ApiResponse.success("API应用申请创建成功", application));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        }
```

`ApiApplicationServiceImpl.createApplication`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:31`；方法体共 27 行）：

```java
        LambdaQueryWrapper<ApiApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiApplication::getName, request.getName())
               .eq(ApiApplication::getOwnerId, userId);
        ApiApplication existing = baseMapper.selectOne(wrapper);
        if (existing != null) {
            throw new RuntimeException("应用名称已存在");
        }

        ApiApplication application = new ApiApplication();
        application.setName(request.getName());
        application.setDescription(request.getDescription());
        application.setAppType(request.getAppType());
        application.setOwnerId(userId);
        application.setOwnerType(ownerType != null ? ownerType : "user");
        application.setStatus("pending");
        application.setCallbackUrl(request.getCallbackUrl());
    // …（已截断，共 27 行，其余见源码）
```

- **尚未确认的问题**：
  - ApiApplicationController.createApplication:41 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 21. `PUT /api/v1/api-applications/{id}/audit` — 审核API应用：管理员审核API应用申请，审核通过后自动生成AppID和密钥

- **接口标识**：`PUT /api/v1/api-applications/{id}/audit`（Controller：`ApiApplicationController.auditApplication`，`src/main/java/com/petshop/controller/api/ApiApplicationController.java:47`；方法头行 `54`）
- **模块/用途**：`open-api`；审核API应用：管理员审核API应用申请，审核通过后自动生成AppID和密钥
- **返回类型**：`ResponseEntity<ApiResponse<ApiApplication>>`

**主要调用链**

- `ApiApplicationController.auditApplication`（`src/main/java/com/petshop/controller/api/ApiApplicationController.java:54`）
  - `ApiApplicationServiceImpl.auditApplication`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:64`）
    - `ApiApplicationMapper.selectById` **[READ]** 表 `api_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/api/ApiApplicationMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ApiGatewayServiceImpl.createApiKey`（`src/main/java/com/petshop/service/api/impl/ApiGatewayServiceImpl.java:41`）
    - `ApiApplicationMapper.updateById` **[UPDATE]** 表 `api_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/api/ApiApplicationMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `api_application`（`ApiApplicationMapper.updateById`，字段：status、auditorId、auditedAt、auditRemark、updatedAt）
- **关联数据表**：`api_application`
- **事务边界**：
  - `ApiApplicationServiceImpl.auditApplication`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:64`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ApiApplicationController.auditApplication` → `ApiApplicationServiceImpl.auditApplication` [遗留核心业务]（ApiApplicationController:59）；`ApiApplicationServiceImpl.auditApplication` → `ApiGatewayServiceImpl.createApiKey` [遗留核心业务]（ApiApplicationServiceImpl:81）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApiGatewayServiceImpl.createApiKey`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；request: @Valid。
  - 写入/修改规则：修改 `api_application`：可写字段/赋值 [status、auditorId、auditedAt、auditRemark、updatedAt]（ApiApplicationServiceImpl.auditApplication 内变量 `application` 的 setter）；`ApiApplicationMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `e.getMessage().contains("不存在")` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`（ApiApplicationController.auditApplication:62）；当 `application == null` 时 → `throw new RuntimeException("应用不存在")`（ApiApplicationServiceImpl.auditApplication:66）；当 `!"pending".equals(application.getStatus())` 时 → `throw new RuntimeException("该应用已审核，无法重复审核")`（ApiApplicationServiceImpl.auditApplication:70）。
  - 处理分支规则：当 `"approved".equals(request.getStatus())` 时 → `ApiKey apiKey = apiGatewayService.createApiKey(applicationId, "默认密钥")`（ApiApplicationServiceImpl.auditApplication:80）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ApiApplicationController.auditApplication:62` `e.getMessage().contains("不存在")` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`
  - [拒绝/异常] `ApiApplicationServiceImpl.auditApplication:66` `application == null` → `throw new RuntimeException("应用不存在")`
  - [拒绝/异常] `ApiApplicationServiceImpl.auditApplication:70` `!"pending".equals(application.getStatus())` → `throw new RuntimeException("该应用已审核，无法重复审核")`
  - [分支] `ApiApplicationServiceImpl.auditApplication:80` `"approved".equals(request.getStatus())` → `ApiKey apiKey = apiGatewayService.createApiKey(applicationId, "默认密钥")`
- **异常触发条件**：
  - `ApiApplicationServiceImpl.auditApplication:67` 抛出 `RuntimeException`：`throw new RuntimeException("应用不存在")`
  - `ApiApplicationServiceImpl.auditApplication:71` 抛出 `RuntimeException`：`throw new RuntimeException("该应用已审核，无法重复审核")`
  - `ApiApplicationController.auditApplication:63` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - `ApiApplicationController.auditApplication:66` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
- **数据修改及副作用明细**：
  - `ApiApplicationServiceImpl.auditApplication:85` → `ApiApplicationMapper.updateById` **UPDATE** `api_application`；字段：status、auditorId、auditedAt、auditRemark、updatedAt（ApiApplicationServiceImpl.auditApplication 内变量 `application` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`ApiApplicationMapper.selectById`→`api_application`；查重/重复分支：ApiApplicationServiceImpl.auditApplication:70 `!"pending".equals(application.getStatus())` → “该应用已审核，无法重复审核”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：ApiApplicationServiceImpl.auditApplication:70 `!"pending".equals(application.getStatus())` → “该应用已审核，无法重复审核”（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`api_application` 先读后写（`ApiApplicationMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 60 行）：`return ResponseEntity.ok(ApiResponse.success("审核完成", application));`
  - Controller 返回（第 63 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - Controller 返回（第 66 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ApiApplication application = apiApplicationService.auditApplication(id, request, auditorId);
            return ResponseEntity.ok(ApiResponse.success("审核完成", application));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        }
```

`ApiApplicationServiceImpl.auditApplication`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:64`；方法体共 22 行）：

```java
        ApiApplication application = baseMapper.selectById(applicationId);
        if (application == null) {
            throw new RuntimeException("应用不存在");
        }

        if (!"pending".equals(application.getStatus())) {
            throw new RuntimeException("该应用已审核，无法重复审核");
        }

        application.setStatus(request.getStatus());
        application.setAuditorId(auditorId);
        application.setAuditedAt(LocalDateTime.now());
        application.setAuditRemark(request.getAuditRemark());
        application.setUpdatedAt(LocalDateTime.now());

        if ("approved".equals(request.getStatus())) {
    // …（已截断，共 22 行，其余见源码）
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - ApiApplicationController.auditApplication:61 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 22. `GET /api/v1/api-applications/{id}` — 获取应用详情：根据应用ID获取API应用的详细信息

- **接口标识**：`GET /api/v1/api-applications/{id}`（Controller：`ApiApplicationController.getApplicationById`，`src/main/java/com/petshop/controller/api/ApiApplicationController.java:71`；方法头行 `77`）
- **模块/用途**：`open-api`；获取应用详情：根据应用ID获取API应用的详细信息
- **返回类型**：`ResponseEntity<ApiResponse<ApiApplication>>`

**主要调用链**

- `ApiApplicationController.getApplicationById`（`src/main/java/com/petshop/controller/api/ApiApplicationController.java:77`）
  - `ApiApplicationServiceImpl.getApplicationById`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:92`）
    - `ApiApplicationMapper.selectById` **[READ]** 表 `api_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/api/ApiApplicationMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`api_application`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ApiApplicationController.getApplicationById` → `ApiApplicationServiceImpl.getApplicationById` [遗留核心业务]（ApiApplicationController:80）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`ApiApplicationMapper.selectById` 查 `api_application`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `application == null` 时 → `throw new RuntimeException("应用不存在")`（ApiApplicationServiceImpl.getApplicationById:94）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ApiApplicationServiceImpl.getApplicationById:94` `application == null` → `throw new RuntimeException("应用不存在")`
- **异常触发条件**：
  - `ApiApplicationServiceImpl.getApplicationById:95` 抛出 `RuntimeException`：`throw new RuntimeException("应用不存在")`
  - `ApiApplicationController.getApplicationById:83` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 81 行）：`return ResponseEntity.ok(ApiResponse.success(application));`
  - Controller 返回（第 83 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ApiApplication application = apiApplicationService.getApplicationById(id);
            return ResponseEntity.ok(ApiResponse.success(application));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        }
```

`ApiApplicationServiceImpl.getApplicationById`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:92`；方法体共 5 行）：

```java
        ApiApplication application = baseMapper.selectById(applicationId);
        if (application == null) {
            throw new RuntimeException("应用不存在");
        }
        return application;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 23. `GET /api/v1/api-applications/user/{userId}` — 获取用户应用列表：获取指定用户或商家的所有API应用列表

- **接口标识**：`GET /api/v1/api-applications/user/{userId}`（Controller：`ApiApplicationController.getApplicationsByUserId`，`src/main/java/com/petshop/controller/api/ApiApplicationController.java:88`；方法头行 `93`）
- **模块/用途**：`open-api`；获取用户应用列表：获取指定用户或商家的所有API应用列表
- **返回类型**：`ResponseEntity<ApiResponse<List<ApiApplication>>>`

**主要调用链**

- `ApiApplicationController.getApplicationsByUserId`（`src/main/java/com/petshop/controller/api/ApiApplicationController.java:93`）
  - `ApiApplicationServiceImpl.getApplicationsByOwnerId`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:101`）
    - `ApiApplicationMapper.selectList` **[READ]** 表 `api_application`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/api/ApiApplicationMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`api_application`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ApiApplicationController.getApplicationsByUserId` → `ApiApplicationServiceImpl.getApplicationsByOwnerId` [遗留核心业务]（ApiApplicationController:96）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`ApiApplicationMapper.selectList` 查 `api_application`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(ApiApplication::getOwnerId, ownerId)；wrapper..eq(ApiApplication::getOwnerType, ownerType)；wrapper..orderByDesc(ApiApplication::…。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `ApiApplicationServiceImpl.getApplicationsByOwnerId:104` `ownerType != null && !ownerType.isEmpty()` → `wrapper.eq(ApiApplication::getOwnerType, ownerType)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 97 行）：`return ResponseEntity.ok(ApiResponse.success(applications));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<ApiApplication> applications = apiApplicationService.getApplicationsByOwnerId(userId, ownerType);
        return ResponseEntity.ok(ApiResponse.success(applications));
```

`ApiApplicationServiceImpl.getApplicationsByOwnerId`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:101`；方法体共 7 行）：

```java
        LambdaQueryWrapper<ApiApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiApplication::getOwnerId, ownerId);
        if (ownerType != null && !ownerType.isEmpty()) {
            wrapper.eq(ApiApplication::getOwnerType, ownerType);
        }
        wrapper.orderByDesc(ApiApplication::getCreatedAt);
        return baseMapper.selectList(wrapper);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 24. `GET /api/v1/api-applications/pending` — 获取待审核应用列表：获取所有待审核状态的API应用列表

- **接口标识**：`GET /api/v1/api-applications/pending`（Controller：`ApiApplicationController.getPendingApplications`，`src/main/java/com/petshop/controller/api/ApiApplicationController.java:100`；方法头行 `105`）
- **模块/用途**：`open-api`；获取待审核应用列表：获取所有待审核状态的API应用列表
- **返回类型**：`ResponseEntity<ApiResponse<List<ApiApplication>>>`

**主要调用链**

- `ApiApplicationController.getPendingApplications`（`src/main/java/com/petshop/controller/api/ApiApplicationController.java:105`）
  - `ApiApplicationServiceImpl.getPendingApplications`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:112`）
    - `ApiApplicationMapper.selectList` **[READ]** 表 `api_application`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/api/ApiApplicationMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`api_application`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ApiApplicationController.getPendingApplications` → `ApiApplicationServiceImpl.getPendingApplications` [遗留核心业务]（ApiApplicationController:106）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`ApiApplicationMapper.selectList` 查 `api_application`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(ApiApplication::getStatus, "pending")。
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
  - Controller 返回（第 107 行）：`return ResponseEntity.ok(ApiResponse.success(applications));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<ApiApplication> applications = apiApplicationService.getPendingApplications();
        return ResponseEntity.ok(ApiResponse.success(applications));
```

`ApiApplicationServiceImpl.getPendingApplications`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:112`；方法体共 4 行）：

```java
        LambdaQueryWrapper<ApiApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiApplication::getStatus, "pending")
               .orderByAsc(ApiApplication::getCreatedAt);
        return baseMapper.selectList(wrapper);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 25. `GET /api/v1/api-applications/status/{status}` — 根据状态获取应用列表：获取指定状态的API应用列表

- **接口标识**：`GET /api/v1/api-applications/status/{status}`（Controller：`ApiApplicationController.getApplicationsByStatus`，`src/main/java/com/petshop/controller/api/ApiApplicationController.java:110`；方法头行 `115`）
- **模块/用途**：`open-api`；根据状态获取应用列表：获取指定状态的API应用列表
- **返回类型**：`ResponseEntity<ApiResponse<List<ApiApplication>>>`

**主要调用链**

- `ApiApplicationController.getApplicationsByStatus`（`src/main/java/com/petshop/controller/api/ApiApplicationController.java:115`）
  - `ApiApplicationServiceImpl.getApplicationsByStatus`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:145`）
    - `ApiApplicationMapper.selectList` **[READ]** 表 `api_application`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/api/ApiApplicationMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`api_application`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ApiApplicationController.getApplicationsByStatus` → `ApiApplicationServiceImpl.getApplicationsByStatus` [遗留核心业务]（ApiApplicationController:118）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`ApiApplicationMapper.selectList` 查 `api_application`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(ApiApplication::getStatus, status)。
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
  - Controller 返回（第 119 行）：`return ResponseEntity.ok(ApiResponse.success(applications));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<ApiApplication> applications = apiApplicationService.getApplicationsByStatus(status);
        return ResponseEntity.ok(ApiResponse.success(applications));
```

`ApiApplicationServiceImpl.getApplicationsByStatus`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:145`；方法体共 4 行）：

```java
        LambdaQueryWrapper<ApiApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiApplication::getStatus, status)
               .orderByDesc(ApiApplication::getCreatedAt);
        return baseMapper.selectList(wrapper);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 26. `PUT /api/v1/api-applications/{id}/status` — 更新应用状态：更新API应用的状态（暂停/恢复）

- **接口标识**：`PUT /api/v1/api-applications/{id}/status`（Controller：`ApiApplicationController.updateApplicationStatus`，`src/main/java/com/petshop/controller/api/ApiApplicationController.java:122`；方法头行 `129`）
- **模块/用途**：`open-api`；更新应用状态：更新API应用的状态（暂停/恢复）
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `ApiApplicationController.updateApplicationStatus`（`src/main/java/com/petshop/controller/api/ApiApplicationController.java:129`）
  - `ApiApplicationServiceImpl.updateApplicationStatus`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:121`）
    - `ApiApplicationMapper.selectById` **[READ]** 表 `api_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/api/ApiApplicationMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ApiApplicationMapper.updateById` **[UPDATE]** 表 `api_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/api/ApiApplicationMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `api_application`（`ApiApplicationMapper.updateById`，字段：status、updatedAt）
- **关联数据表**：`api_application`
- **事务边界**：
  - `ApiApplicationServiceImpl.updateApplicationStatus`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:121`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 3 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ApiApplicationController.updateApplicationStatus` → `ApiApplicationServiceImpl.updateApplicationStatus` [遗留核心业务]（ApiApplicationController:133）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `api_application`：可写字段/赋值 [status、updatedAt]（ApiApplicationServiceImpl.updateApplicationStatus 内变量 `application` 的 setter）；`ApiApplicationMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `e.getMessage().contains("不存在")` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`（ApiApplicationController.updateApplicationStatus:136）；当 `application == null` 时 → `throw new RuntimeException("应用不存在")`（ApiApplicationServiceImpl.updateApplicationStatus:123）；当 `!"approved".equals(application.getStatus())` 时 → `throw new RuntimeException("只有已通过的应用才能更改状态")`（ApiApplicationServiceImpl.updateApplicationStatus:127）；当 `!"suspended".equals(status) && !"approved".equals(status)` 时 → `throw new RuntimeException("无效的状态，只能是approved或suspended")`（ApiApplicationServiceImpl.updateApplicationStatus:131）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ApiApplicationController.updateApplicationStatus:136` `e.getMessage().contains("不存在")` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`
  - [拒绝/异常] `ApiApplicationServiceImpl.updateApplicationStatus:123` `application == null` → `throw new RuntimeException("应用不存在")`
  - [拒绝/异常] `ApiApplicationServiceImpl.updateApplicationStatus:127` `!"approved".equals(application.getStatus())` → `throw new RuntimeException("只有已通过的应用才能更改状态")`
  - [拒绝/异常] `ApiApplicationServiceImpl.updateApplicationStatus:131` `!"suspended".equals(status) && !"approved".equals(status)` → `throw new RuntimeException("无效的状态，只能是approved或suspended")`
- **异常触发条件**：
  - `ApiApplicationServiceImpl.updateApplicationStatus:124` 抛出 `RuntimeException`：`throw new RuntimeException("应用不存在")`
  - `ApiApplicationServiceImpl.updateApplicationStatus:128` 抛出 `RuntimeException`：`throw new RuntimeException("只有已通过的应用才能更改状态")`
  - `ApiApplicationServiceImpl.updateApplicationStatus:132` 抛出 `RuntimeException`：`throw new RuntimeException("无效的状态，只能是approved或suspended")`
  - `ApiApplicationController.updateApplicationStatus:137` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - `ApiApplicationController.updateApplicationStatus:140` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
- **数据修改及副作用明细**：
  - `ApiApplicationServiceImpl.updateApplicationStatus:138` → `ApiApplicationMapper.updateById` **UPDATE** `api_application`；字段：status、updatedAt（ApiApplicationServiceImpl.updateApplicationStatus 内变量 `application` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`ApiApplicationMapper.selectById`→`api_application`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`api_application` 先读后写（`ApiApplicationMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 134 行）：`return ResponseEntity.ok(ApiResponse.success("状态更新成功", result));`
  - Controller 返回（第 137 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - Controller 返回（第 140 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            boolean result = apiApplicationService.updateApplicationStatus(id, status);
            return ResponseEntity.ok(ApiResponse.success("状态更新成功", result));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        }
```

`ApiApplicationServiceImpl.updateApplicationStatus`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:121`；方法体共 19 行）：

```java
        ApiApplication application = baseMapper.selectById(applicationId);
        if (application == null) {
            throw new RuntimeException("应用不存在");
        }

        if (!"approved".equals(application.getStatus())) {
            throw new RuntimeException("只有已通过的应用才能更改状态");
        }

        if (!"suspended".equals(status) && !"approved".equals(status)) {
            throw new RuntimeException("无效的状态，只能是approved或suspended");
        }

        application.setStatus(status);
        application.setUpdatedAt(LocalDateTime.now());

    // …（已截断，共 19 行，其余见源码）
```

- **尚未确认的问题**：
  - ApiApplicationController.updateApplicationStatus:135 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 27. `GET /api/v1/api-applications` — 获取所有应用列表：获取所有API应用列表

- **接口标识**：`GET /api/v1/api-applications`（Controller：`ApiApplicationController.getAllApplications`，`src/main/java/com/petshop/controller/api/ApiApplicationController.java:145`；方法头行 `150`）
- **模块/用途**：`open-api`；获取所有应用列表：获取所有API应用列表
- **返回类型**：`ResponseEntity<ApiResponse<List<ApiApplication>>>`

**主要调用链**

- `ApiApplicationController.getAllApplications`（`src/main/java/com/petshop/controller/api/ApiApplicationController.java:150`）
  - `BaseMapper.selectList` **[READ]** 表 `api_application`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/api/ApiApplicationController.java:150）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`api_application`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`BaseMapper.selectList` 查 `api_application`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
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
  - Controller 返回（第 152 行）：`return ResponseEntity.ok(ApiResponse.success(applications));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<ApiApplication> applications = apiApplicationService.list();
        return ResponseEntity.ok(ApiResponse.success(applications));
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 28. `POST /api/v1/api-keys` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/v1/api-keys`（Controller：`ApiKeyController.createApiKey`，`src/main/java/com/petshop/controller/api/ApiKeyController.java:22`；方法头行 `23`）
- **模块/用途**：`open-api`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<ApiKeyDTO>>`

**主要调用链**

- `ApiKeyController.createApiKey`（`src/main/java/com/petshop/controller/api/ApiKeyController.java:23`）
  - `ApiKeyServiceImpl.createApiKey`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ApiKeyController.createApiKey` → `ApiKeyServiceImpl.createApiKey` [遗留核心业务]（ApiKeyController:25）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApiKeyServiceImpl.createApiKey`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ApiKeyController.createApiKey:29` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "创建失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 26 行）：`return ResponseEntity.ok(ApiResponse.success("创建API密钥成功", dto));`
  - Controller 返回（第 29 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "创建失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ApiKeyDTO dto = apiKeyService.createApiKey(request);
            return ResponseEntity.ok(ApiResponse.success("创建API密钥成功", dto));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "创建失败：" + e.getMessage()));
        }
```

`ApiKeyServiceImpl.createApiKey`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:19`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ApiKeyServiceImpl.createApiKey），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 29. `GET /api/v1/api-keys/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/v1/api-keys/{id}`（Controller：`ApiKeyController.getApiKeyById`，`src/main/java/com/petshop/controller/api/ApiKeyController.java:34`；方法头行 `35`）
- **模块/用途**：`open-api`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<ApiKeyDTO>>`

**主要调用链**

- `ApiKeyController.getApiKeyById`（`src/main/java/com/petshop/controller/api/ApiKeyController.java:35`）
  - `ApiKeyServiceImpl.getApiKeyById`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ApiKeyController.getApiKeyById` → `ApiKeyServiceImpl.getApiKeyById` [遗留核心业务]（ApiKeyController:36）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApiKeyServiceImpl.getApiKeyById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `dto == null` 时 → `return ResponseEntity.status(404); .body(ApiResponse.error(404, "API密钥不存在"))`（ApiKeyController.getApiKeyById:37）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ApiKeyController.getApiKeyById:37` `dto == null` → `return ResponseEntity.status(404); .body(ApiResponse.error(404, "API密钥不存在"))`
- **异常触发条件**：
  - `ApiKeyController.getApiKeyById:38` 错误返回：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "API密钥不存在"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 38 行）：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "API密钥不存在"));`
  - Controller 返回（第 41 行）：`return ResponseEntity.ok(ApiResponse.success(dto));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ApiKeyDTO dto = apiKeyService.getApiKeyById(id);
        if (dto == null) {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404, "API密钥不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(dto));
```

`ApiKeyServiceImpl.getApiKeyById`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:24`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ApiKeyServiceImpl.getApiKeyById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 30. `GET /api/v1/api-keys/application/{applicationId}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/v1/api-keys/application/{applicationId}`（Controller：`ApiKeyController.getApiKeysByAppId`，`src/main/java/com/petshop/controller/api/ApiKeyController.java:44`；方法头行 `45`）
- **模块/用途**：`open-api`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<ApiKeyDTO>>>`

**主要调用链**

- `ApiKeyController.getApiKeysByAppId`（`src/main/java/com/petshop/controller/api/ApiKeyController.java:45`）
  - `ApiKeyServiceImpl.getApiKeysByAppId`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ApiKeyController.getApiKeysByAppId` → `ApiKeyServiceImpl.getApiKeysByAppId` [遗留核心业务]（ApiKeyController:46）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApiKeyServiceImpl.getApiKeysByAppId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 47 行）：`return ResponseEntity.ok(ApiResponse.success(keys));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<ApiKeyDTO> keys = apiKeyService.getApiKeysByAppId(applicationId);
        return ResponseEntity.ok(ApiResponse.success(keys));
```

`ApiKeyServiceImpl.getApiKeysByAppId`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:29`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ApiKeyServiceImpl.getApiKeysByAppId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 31. `PUT /api/v1/api-keys/{id}/permissions` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/v1/api-keys/{id}/permissions`（Controller：`ApiKeyController.updateApiKeyPermissions`，`src/main/java/com/petshop/controller/api/ApiKeyController.java:50`；方法头行 `51`）
- **模块/用途**：`open-api`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<ApiKeyDTO>>`

**主要调用链**

- `ApiKeyController.updateApiKeyPermissions`（`src/main/java/com/petshop/controller/api/ApiKeyController.java:51`）
  - `ApiKeyServiceImpl.updateApiKeyPermissions`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:34`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ApiKeyController.updateApiKeyPermissions` → `ApiKeyServiceImpl.updateApiKeyPermissions` [遗留核心业务]（ApiKeyController:57）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApiKeyServiceImpl.updateApiKeyPermissions`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ApiKeyController.updateApiKeyPermissions:61` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "更新失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 58 行）：`return ResponseEntity.ok(ApiResponse.success("更新权限成功", dto));`
  - Controller 返回（第 61 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "更新失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ApiKeyDTO dto = apiKeyService.updateApiKeyPermissions(id, ipWhitelist, dailyLimit, rateLimit);
            return ResponseEntity.ok(ApiResponse.success("更新权限成功", dto));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "更新失败：" + e.getMessage()));
        }
```

`ApiKeyServiceImpl.updateApiKeyPermissions`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:34`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ApiKeyServiceImpl.updateApiKeyPermissions），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 32. `POST /api/v1/api-keys/{id}/rotate` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/v1/api-keys/{id}/rotate`（Controller：`ApiKeyController.rotateApiKey`，`src/main/java/com/petshop/controller/api/ApiKeyController.java:66`；方法头行 `67`）
- **模块/用途**：`open-api`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<ApiKeyDTO>>`

**主要调用链**

- `ApiKeyController.rotateApiKey`（`src/main/java/com/petshop/controller/api/ApiKeyController.java:67`）
  - `ApiKeyServiceImpl.rotateApiKey`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ApiKeyController.rotateApiKey` → `ApiKeyServiceImpl.rotateApiKey` [遗留核心业务]（ApiKeyController:69）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApiKeyServiceImpl.rotateApiKey`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ApiKeyController.rotateApiKey:73` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "轮换失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 70 行）：`return ResponseEntity.ok(ApiResponse.success("密钥轮换成功", dto));`
  - Controller 返回（第 73 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "轮换失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ApiKeyDTO dto = apiKeyService.rotateApiKey(id);
            return ResponseEntity.ok(ApiResponse.success("密钥轮换成功", dto));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "轮换失败：" + e.getMessage()));
        }
```

`ApiKeyServiceImpl.rotateApiKey`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:39`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ApiKeyServiceImpl.rotateApiKey），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 33. `DELETE /api/v1/api-keys/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`DELETE /api/v1/api-keys/{id}`（Controller：`ApiKeyController.revokeApiKey`，`src/main/java/com/petshop/controller/api/ApiKeyController.java:78`；方法头行 `79`）
- **模块/用途**：`open-api`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `ApiKeyController.revokeApiKey`（`src/main/java/com/petshop/controller/api/ApiKeyController.java:79`）
  - `ApiKeyServiceImpl.revokeApiKey`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:44`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ApiKeyController.revokeApiKey` → `ApiKeyServiceImpl.revokeApiKey` [遗留核心业务]（ApiKeyController:81）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApiKeyServiceImpl.revokeApiKey`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `ApiKeyController.revokeApiKey:82` `result` → `return ResponseEntity.ok(ApiResponse.success("撤销密钥成功", true))`
  - [分支] `ApiKeyController.revokeApiKey:84` `else（前面条件均不满足）` → `return ResponseEntity.status(404)`
- **异常触发条件**：
  - `ApiKeyController.revokeApiKey:85` 错误返回：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "API密钥不存在"));`
  - `ApiKeyController.revokeApiKey:90` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "撤销失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 83 行）：`return ResponseEntity.ok(ApiResponse.success("撤销密钥成功", true));`
  - Controller 返回（第 85 行）：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "API密钥不存在"));`
  - Controller 返回（第 90 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "撤销失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            boolean result = apiKeyService.revokeApiKey(id);
            if (result) {
                return ResponseEntity.ok(ApiResponse.success("撤销密钥成功", true));
            } else {
                return ResponseEntity.status(404)
                        .body(ApiResponse.error(404, "API密钥不存在"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "撤销失败：" + e.getMessage()));
        }
```

`ApiKeyServiceImpl.revokeApiKey`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:44`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ApiKeyServiceImpl.revokeApiKey），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 34. `POST /api/v1/api-keys/validate` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/v1/api-keys/validate`（Controller：`ApiKeyController.validateApiKey`，`src/main/java/com/petshop/controller/api/ApiKeyController.java:95`；方法头行 `96`）
- **模块/用途**：`open-api`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `ApiKeyController.validateApiKey`（`src/main/java/com/petshop/controller/api/ApiKeyController.java:96`）
  - `ApiKeyServiceImpl.validateApiKey`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:49`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ApiKeyController.validateApiKey` → `ApiKeyServiceImpl.validateApiKey` [遗留核心业务]（ApiKeyController:99）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApiKeyServiceImpl.validateApiKey`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `ApiKeyController.validateApiKey:100` `valid` → `return ResponseEntity.ok(ApiResponse.success("密钥验证通过", true))`
  - [分支] `ApiKeyController.validateApiKey:102` `else（前面条件均不满足）` → `return ResponseEntity.status(401)`
- **异常触发条件**：
  - `ApiKeyController.validateApiKey:103` 错误返回：`return ResponseEntity.status(401) .body(ApiResponse.error(401, "密钥验证失败"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 101 行）：`return ResponseEntity.ok(ApiResponse.success("密钥验证通过", true));`
  - Controller 返回（第 103 行）：`return ResponseEntity.status(401) .body(ApiResponse.error(401, "密钥验证失败"));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean valid = apiKeyService.validateApiKey(accessKey, secretKey);
        if (valid) {
            return ResponseEntity.ok(ApiResponse.success("密钥验证通过", true));
        } else {
            return ResponseEntity.status(401)
                    .body(ApiResponse.error(401, "密钥验证失败"));
        }
```

`ApiKeyServiceImpl.validateApiKey`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:49`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ApiKeyServiceImpl.validateApiKey），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 35. `POST /api/v1/developer/api-keys` — 创建密钥：为应用创建新的 API 密钥

- **接口标识**：`POST /api/v1/developer/api-keys`（Controller：`DeveloperApiKeyController.createApiKey`，`src/main/java/com/petshop/controller/api/DeveloperApiKeyController.java:28`；方法头行 `30`）
- **模块/用途**：`open-api`；创建密钥：为应用创建新的 API 密钥
- **返回类型**：`ResponseEntity<ApiResponse<ApiKeyDTO>>`

**主要调用链**

- `DeveloperApiKeyController.createApiKey`（`src/main/java/com/petshop/controller/api/DeveloperApiKeyController.java:30`）
  - `ApiKeyServiceImpl.createApiKey`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DeveloperApiKeyController.createApiKey` → `ApiKeyServiceImpl.createApiKey` [遗留核心业务]（DeveloperApiKeyController:33）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApiKeyServiceImpl.createApiKey`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 34 行）：`return ResponseEntity.ok(ApiResponse.success("密钥创建成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ApiKeyDTO result = apiKeyService.createApiKey(dto);
        return ResponseEntity.ok(ApiResponse.success("密钥创建成功", result));
```

`ApiKeyServiceImpl.createApiKey`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:19`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ApiKeyServiceImpl.createApiKey），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 36. `GET /api/v1/developer/api-keys/{id}` — 获取密钥详情：根据密钥 ID 获取详细信息

- **接口标识**：`GET /api/v1/developer/api-keys/{id}`（Controller：`DeveloperApiKeyController.getApiKey`，`src/main/java/com/petshop/controller/api/DeveloperApiKeyController.java:37`；方法头行 `39`）
- **模块/用途**：`open-api`；获取密钥详情：根据密钥 ID 获取详细信息
- **返回类型**：`ResponseEntity<ApiResponse<ApiKeyDTO>>`

**主要调用链**

- `DeveloperApiKeyController.getApiKey`（`src/main/java/com/petshop/controller/api/DeveloperApiKeyController.java:39`）
  - `ApiKeyServiceImpl.getApiKeyById`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DeveloperApiKeyController.getApiKey` → `ApiKeyServiceImpl.getApiKeyById` [遗留核心业务]（DeveloperApiKeyController:42）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApiKeyServiceImpl.getApiKeyById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `dto == null` 时 → `return ResponseEntity.ok(ApiResponse.error(404, "密钥不存在"))`（DeveloperApiKeyController.getApiKey:43）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `DeveloperApiKeyController.getApiKey:43` `dto == null` → `return ResponseEntity.ok(ApiResponse.error(404, "密钥不存在"))`
- **异常触发条件**：
  - `DeveloperApiKeyController.getApiKey:44` 错误返回：`return ResponseEntity.ok(ApiResponse.error(404, "密钥不存在"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 44 行）：`return ResponseEntity.ok(ApiResponse.error(404, "密钥不存在"));`
  - Controller 返回（第 46 行）：`return ResponseEntity.ok(ApiResponse.success(dto));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ApiKeyDTO dto = apiKeyService.getApiKeyById(id);
        if (dto == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "密钥不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(dto));
```

`ApiKeyServiceImpl.getApiKeyById`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:24`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ApiKeyServiceImpl.getApiKeyById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 37. `GET /api/v1/developer/api-keys/app/{appId}` — 获取应用密钥列表：获取指定应用的所有密钥列表

- **接口标识**：`GET /api/v1/developer/api-keys/app/{appId}`（Controller：`DeveloperApiKeyController.getApiKeysByAppId`，`src/main/java/com/petshop/controller/api/DeveloperApiKeyController.java:49`；方法头行 `51`）
- **模块/用途**：`open-api`；获取应用密钥列表：获取指定应用的所有密钥列表
- **返回类型**：`ResponseEntity<ApiResponse<List<ApiKeyDTO>>>`

**主要调用链**

- `DeveloperApiKeyController.getApiKeysByAppId`（`src/main/java/com/petshop/controller/api/DeveloperApiKeyController.java:51`）
  - `ApiKeyServiceImpl.getApiKeysByAppId`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DeveloperApiKeyController.getApiKeysByAppId` → `ApiKeyServiceImpl.getApiKeysByAppId` [遗留核心业务]（DeveloperApiKeyController:54）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApiKeyServiceImpl.getApiKeysByAppId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 55 行）：`return ResponseEntity.ok(ApiResponse.success(keys));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<ApiKeyDTO> keys = apiKeyService.getApiKeysByAppId(appId);
        return ResponseEntity.ok(ApiResponse.success(keys));
```

`ApiKeyServiceImpl.getApiKeysByAppId`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:29`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ApiKeyServiceImpl.getApiKeysByAppId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 38. `PUT /api/v1/developer/api-keys/{id}/permissions` — 更新密钥权限：更新密钥的 IP 白名单和限流配置

- **接口标识**：`PUT /api/v1/developer/api-keys/{id}/permissions`（Controller：`DeveloperApiKeyController.updatePermissions`，`src/main/java/com/petshop/controller/api/DeveloperApiKeyController.java:58`；方法头行 `60`）
- **模块/用途**：`open-api`；更新密钥权限：更新密钥的 IP 白名单和限流配置
- **返回类型**：`ResponseEntity<ApiResponse<ApiKeyDTO>>`

**主要调用链**

- `DeveloperApiKeyController.updatePermissions`（`src/main/java/com/petshop/controller/api/DeveloperApiKeyController.java:60`）
  - `ApiKeyServiceImpl.updateApiKeyPermissions`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:34`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DeveloperApiKeyController.updatePermissions` → `ApiKeyServiceImpl.updateApiKeyPermissions` [遗留核心业务]（DeveloperApiKeyController:66）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApiKeyServiceImpl.updateApiKeyPermissions`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 67 行）：`return ResponseEntity.ok(ApiResponse.success("权限更新成功", dto));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ApiKeyDTO dto = apiKeyService.updateApiKeyPermissions(id, ipWhitelist, dailyLimit, rateLimit);
        return ResponseEntity.ok(ApiResponse.success("权限更新成功", dto));
```

`ApiKeyServiceImpl.updateApiKeyPermissions`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:34`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ApiKeyServiceImpl.updateApiKeyPermissions），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 39. `POST /api/v1/developer/api-keys/{id}/rotate` — 轮换密钥：重新生成密钥的 Secret Key

- **接口标识**：`POST /api/v1/developer/api-keys/{id}/rotate`（Controller：`DeveloperApiKeyController.rotateApiKey`，`src/main/java/com/petshop/controller/api/DeveloperApiKeyController.java:70`；方法头行 `72`）
- **模块/用途**：`open-api`；轮换密钥：重新生成密钥的 Secret Key
- **返回类型**：`ResponseEntity<ApiResponse<ApiKeyDTO>>`

**主要调用链**

- `DeveloperApiKeyController.rotateApiKey`（`src/main/java/com/petshop/controller/api/DeveloperApiKeyController.java:72`）
  - `ApiKeyServiceImpl.rotateApiKey`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DeveloperApiKeyController.rotateApiKey` → `ApiKeyServiceImpl.rotateApiKey` [遗留核心业务]（DeveloperApiKeyController:75）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApiKeyServiceImpl.rotateApiKey`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 76 行）：`return ResponseEntity.ok(ApiResponse.success("密钥轮换成功", dto));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ApiKeyDTO dto = apiKeyService.rotateApiKey(id);
        return ResponseEntity.ok(ApiResponse.success("密钥轮换成功", dto));
```

`ApiKeyServiceImpl.rotateApiKey`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:39`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ApiKeyServiceImpl.rotateApiKey），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 40. `DELETE /api/v1/developer/api-keys/{id}` — 撤销密钥：撤销指定的 API 密钥

- **接口标识**：`DELETE /api/v1/developer/api-keys/{id}`（Controller：`DeveloperApiKeyController.revokeApiKey`，`src/main/java/com/petshop/controller/api/DeveloperApiKeyController.java:79`；方法头行 `81`）
- **模块/用途**：`open-api`；撤销密钥：撤销指定的 API 密钥
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `DeveloperApiKeyController.revokeApiKey`（`src/main/java/com/petshop/controller/api/DeveloperApiKeyController.java:81`）
  - `ApiKeyServiceImpl.revokeApiKey`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:44`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DeveloperApiKeyController.revokeApiKey` → `ApiKeyServiceImpl.revokeApiKey` [遗留核心业务]（DeveloperApiKeyController:84）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApiKeyServiceImpl.revokeApiKey`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 85 行）：`return ResponseEntity.ok(ApiResponse.success("密钥撤销成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = apiKeyService.revokeApiKey(id);
        return ResponseEntity.ok(ApiResponse.success("密钥撤销成功", result));
```

`ApiKeyServiceImpl.revokeApiKey`（`src/main/java/com/petshop/service/api/impl/ApiKeyServiceImpl.java:44`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ApiKeyServiceImpl.revokeApiKey），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 41. `GET /api/v1/developer/api-stats/app/{appId}` — 获取应用统计：获取指定应用的 API 调用统计

- **接口标识**：`GET /api/v1/developer/api-stats/app/{appId}`（Controller：`DeveloperApiStatsController.getStats`，`src/main/java/com/petshop/controller/api/DeveloperApiStatsController.java:24`；方法头行 `26`）
- **模块/用途**：`open-api`；获取应用统计：获取指定应用的 API 调用统计
- **返回类型**：`ResponseEntity<ApiResponse<ApiStatsDTO>>`

**主要调用链**

- `DeveloperApiStatsController.getStats`（`src/main/java/com/petshop/controller/api/DeveloperApiStatsController.java:26`）
  - `ApiGatewayServiceImpl.getApiAccessStats`（`src/main/java/com/petshop/service/api/impl/ApiGatewayServiceImpl.java:85`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DeveloperApiStatsController.getStats` → `ApiGatewayServiceImpl.getApiAccessStats` [遗留核心业务]（DeveloperApiStatsController:31）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApiGatewayServiceImpl.getApiAccessStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 处理分支规则：当 `stats instanceof java.util.Map` 时 → `dto.setTotalCalls(map.get("totalRequests") != null ? ((Number) map.get("totalRequests")).longValue() : 0L); dto.setSuccessCalls(map.get("successReque…`（DeveloperApiStatsController.getStats:38）；当 `dto.getTotalCalls() > 0` 时 → `dto.setSuccessRate((double) dto.getSuccessCalls() / dto.getTotalCalls() * 100)`（DeveloperApiStatsController.getStats:46）；当 `else（前面条件均不满足）` 时 → `dto.setSuccessRate(0.0)`（DeveloperApiStatsController.getStats:48）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `DeveloperApiStatsController.getStats:38` `stats instanceof java.util.Map` → `dto.setTotalCalls(map.get("totalRequests") != null ? ((Number) map.get("totalRequests")).longValue() : 0L); dto.setSuccessCalls(map.get("successRequests") != null ? ((Number) map.…`
  - [分支] `DeveloperApiStatsController.getStats:46` `dto.getTotalCalls() > 0` → `dto.setSuccessRate((double) dto.getSuccessCalls() / dto.getTotalCalls() * 100)`
  - [分支] `DeveloperApiStatsController.getStats:48` `else（前面条件均不满足）` → `dto.setSuccessRate(0.0)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 52 行）：`return ResponseEntity.ok(ApiResponse.success(dto));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Object stats = apiGatewayService.getApiAccessStats(appId, startTime, endTime);

        ApiStatsDTO dto = new ApiStatsDTO();
        dto.setAppId(appId);
        dto.setStartTime(startTime);
        dto.setEndTime(endTime);

        if (stats instanceof java.util.Map) {
            java.util.Map<?, ?> map = (java.util.Map<?, ?>) stats;
            dto.setTotalCalls(map.get("totalRequests") != null ? ((Number) map.get("totalRequests")).longValue() : 0L);
            dto.setSuccessCalls(map.get("successRequests") != null ? ((Number) map.get("successRequests")).longValue() : 0L);
            dto.setFailedCalls(map.get("failedRequests") != null ? ((Number) map.get("failedRequests")).longValue() : 0L);
            dto.setAvgResponseTime(map.get("avgResponseTime") != null ? ((Number) map.get("avgResponseTime")).longValue() : 0L);
        }

        if (dto.getTotalCalls() > 0) {
            dto.setSuccessRate((double) dto.getSuccessCalls() / dto.getTotalCalls() * 100);
        } else {
            dto.setSuccessRate(0.0);
        }

        return ResponseEntity.ok(ApiResponse.success(dto));
```

`ApiGatewayServiceImpl.getApiAccessStats`（`src/main/java/com/petshop/service/api/impl/ApiGatewayServiceImpl.java:85`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ApiGatewayServiceImpl.getApiAccessStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 42. `GET /api/v1/developer/api-stats/app/{appId}/daily` — 获取日统计：获取指定应用的每日调用统计

- **接口标识**：`GET /api/v1/developer/api-stats/app/{appId}/daily`（Controller：`DeveloperApiStatsController.getDailyStats`，`src/main/java/com/petshop/controller/api/DeveloperApiStatsController.java:55`；方法头行 `57`）
- **模块/用途**：`open-api`；获取日统计：获取指定应用的每日调用统计
- **返回类型**：`ResponseEntity<ApiResponse<ApiStatsDTO>>`

**主要调用链**

- `DeveloperApiStatsController.getDailyStats`（`src/main/java/com/petshop/controller/api/DeveloperApiStatsController.java:57`）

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
  - Controller 返回（第 71 行）：`return ResponseEntity.ok(ApiResponse.success(dto));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ApiStatsDTO dto = new ApiStatsDTO();
        dto.setAppId(appId);
        dto.setStartTime(date + " 00:00:00");
        dto.setEndTime(date + " 23:59:59");
        dto.setTotalCalls(0L);
        dto.setSuccessCalls(0L);
        dto.setFailedCalls(0L);
        dto.setSuccessRate(0.0);
        dto.setAvgResponseTime(0L);

        return ResponseEntity.ok(ApiResponse.success(dto));
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 43. `POST /api/v1/developer/applications` — 创建应用：创建新的 API 应用

- **接口标识**：`POST /api/v1/developer/applications`（Controller：`DeveloperApplicationController.createApplication`，`src/main/java/com/petshop/controller/api/DeveloperApplicationController.java:30`；方法头行 `32`）
- **模块/用途**：`open-api`；创建应用：创建新的 API 应用
- **返回类型**：`ResponseEntity<ApiResponse<ApiApplicationDTO>>`

**主要调用链**

- `DeveloperApplicationController.createApplication`（`src/main/java/com/petshop/controller/api/DeveloperApplicationController.java:32`）
  - `ApiApplicationServiceImpl.createApplication`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:31`）
    - `ApiApplicationMapper.selectOne` **[READ]** 表 `api_application`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/api/ApiApplicationMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ApiApplicationMapper.insert` **[INSERT]** 表 `api_application`（来源 `src/main/java/com/petshop/mapper/api/ApiApplicationMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `DeveloperApplicationController.convertToDTO`（`src/main/java/com/petshop/controller/api/DeveloperApplicationController.java:95`）

- **可能产生的副作用**：`INSERT` `api_application`（`ApiApplicationMapper.insert`，字段：name、description、appType、ownerId、ownerType、status、callbackUrl、icon、website、contactName、contactEmail、contactPhone、createdAt、updatedAt）
- **关联数据表**：`api_application`
- **事务边界**：
  - `ApiApplicationServiceImpl.createApplication`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:31`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DeveloperApplicationController.createApplication` → `ApiApplicationServiceImpl.createApplication` [遗留核心业务]（DeveloperApplicationController:37）；`DeveloperApplicationController.createApplication` → `DeveloperApplicationController.convertToDTO` [遗留核心业务]（DeveloperApplicationController:38）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：未发现角色/权限注解；request: @Valid。
  - 写入/修改规则：新增 `api_application`：写入字段 [name、description、appType、ownerId、ownerType、status、callbackUrl、icon、website、contactName、contactEmail、contactPhone、createdAt、updatedAt]（ApiApplicationServiceImpl.createApplication 内变量 `application` 的 setter）；使用 `ApiApplicationMapper.insert`。
  - 拒绝/异常业务规则：当 `existing != null` 时 → `throw new RuntimeException("应用名称已存在")`（ApiApplicationServiceImpl.createApplication:36）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ApiApplicationServiceImpl.createApplication:36` `existing != null` → `throw new RuntimeException("应用名称已存在")`
- **异常触发条件**：
  - `ApiApplicationServiceImpl.createApplication:37` 抛出 `RuntimeException`：`throw new RuntimeException("应用名称已存在")`
- **数据修改及副作用明细**：
  - `ApiApplicationServiceImpl.createApplication:56` → `ApiApplicationMapper.insert` **INSERT** `api_application`；字段：name、description、appType、ownerId、ownerType、status、callbackUrl、icon、website、contactName、contactEmail、contactPhone、createdAt、updatedAt（ApiApplicationServiceImpl.createApplication 内变量 `application` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`ApiApplicationMapper.selectOne`→`api_application`；查重/重复分支：ApiApplicationServiceImpl.createApplication:36 `existing != null` → “应用名称已存在”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：ApiApplicationServiceImpl.createApplication:36 `existing != null` → “应用名称已存在”（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；存在写前查重，但查重与插入非原子，仍可能并发重复插入；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 38 行）：`return ResponseEntity.ok(ApiResponse.success("应用创建成功", convertToDTO(application)));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ApiApplication application = apiApplicationService.createApplication(request, developerId, ownerType);
        return ResponseEntity.ok(ApiResponse.success("应用创建成功", convertToDTO(application)));
```

`ApiApplicationServiceImpl.createApplication`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:31`；方法体共 27 行）：

```java
        LambdaQueryWrapper<ApiApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiApplication::getName, request.getName())
               .eq(ApiApplication::getOwnerId, userId);
        ApiApplication existing = baseMapper.selectOne(wrapper);
        if (existing != null) {
            throw new RuntimeException("应用名称已存在");
        }

        ApiApplication application = new ApiApplication();
        application.setName(request.getName());
        application.setDescription(request.getDescription());
        application.setAppType(request.getAppType());
        application.setOwnerId(userId);
        application.setOwnerType(ownerType != null ? ownerType : "user");
        application.setStatus("pending");
        application.setCallbackUrl(request.getCallbackUrl());
    // …（已截断，共 27 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 44. `GET /api/v1/developer/applications/{id}` — 获取应用详情：根据应用 ID 获取详细信息

- **接口标识**：`GET /api/v1/developer/applications/{id}`（Controller：`DeveloperApplicationController.getApplication`，`src/main/java/com/petshop/controller/api/DeveloperApplicationController.java:41`；方法头行 `43`）
- **模块/用途**：`open-api`；获取应用详情：根据应用 ID 获取详细信息
- **返回类型**：`ResponseEntity<ApiResponse<ApiApplicationDTO>>`

**主要调用链**

- `DeveloperApplicationController.getApplication`（`src/main/java/com/petshop/controller/api/DeveloperApplicationController.java:43`）
  - `ApiApplicationServiceImpl.getApplicationById`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:92`）
    - `ApiApplicationMapper.selectById` **[READ]** 表 `api_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/api/ApiApplicationMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `DeveloperApplicationController.convertToDTO`（`src/main/java/com/petshop/controller/api/DeveloperApplicationController.java:95`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`api_application`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DeveloperApplicationController.getApplication` → `ApiApplicationServiceImpl.getApplicationById` [遗留核心业务]（DeveloperApplicationController:46）；`DeveloperApplicationController.getApplication` → `DeveloperApplicationController.convertToDTO` [遗留核心业务]（DeveloperApplicationController:47）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`ApiApplicationMapper.selectById` 查 `api_application`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `application == null` 时 → `throw new RuntimeException("应用不存在")`（ApiApplicationServiceImpl.getApplicationById:94）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ApiApplicationServiceImpl.getApplicationById:94` `application == null` → `throw new RuntimeException("应用不存在")`
- **异常触发条件**：
  - `ApiApplicationServiceImpl.getApplicationById:95` 抛出 `RuntimeException`：`throw new RuntimeException("应用不存在")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 47 行）：`return ResponseEntity.ok(ApiResponse.success(convertToDTO(application)));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ApiApplication application = apiApplicationService.getApplicationById(id);
        return ResponseEntity.ok(ApiResponse.success(convertToDTO(application)));
```

`ApiApplicationServiceImpl.getApplicationById`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:92`；方法体共 5 行）：

```java
        ApiApplication application = baseMapper.selectById(applicationId);
        if (application == null) {
            throw new RuntimeException("应用不存在");
        }
        return application;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 45. `GET /api/v1/developer/applications` — 获取应用列表：获取开发者的所有应用列表

- **接口标识**：`GET /api/v1/developer/applications`（Controller：`DeveloperApplicationController.getApplications`，`src/main/java/com/petshop/controller/api/DeveloperApplicationController.java:50`；方法头行 `52`）
- **模块/用途**：`open-api`；获取应用列表：获取开发者的所有应用列表
- **返回类型**：`ResponseEntity<ApiResponse<List<ApiApplicationDTO>>>`

**主要调用链**

- `DeveloperApplicationController.getApplications`（`src/main/java/com/petshop/controller/api/DeveloperApplicationController.java:52`）
  - `ApiApplicationServiceImpl.getApplicationsByOwnerId`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:101`）
    - `ApiApplicationMapper.selectList` **[READ]** 表 `api_application`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/api/ApiApplicationMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `DeveloperApplicationController.convertToDTO`（`src/main/java/com/petshop/controller/api/DeveloperApplicationController.java:95`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`api_application`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DeveloperApplicationController.getApplications` → `ApiApplicationServiceImpl.getApplicationsByOwnerId` [遗留核心业务]（DeveloperApplicationController:56）；`DeveloperApplicationController.getApplications` → `DeveloperApplicationController.convertToDTO` [遗留核心业务]（DeveloperApplicationController:58）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`ApiApplicationMapper.selectList` 查 `api_application`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(ApiApplication::getOwnerId, ownerId)；wrapper..eq(ApiApplication::getOwnerType, ownerType)；wrapper..orderByDesc(ApiApplication::…。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `ApiApplicationServiceImpl.getApplicationsByOwnerId:104` `ownerType != null && !ownerType.isEmpty()` → `wrapper.eq(ApiApplication::getOwnerType, ownerType)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 60 行）：`return ResponseEntity.ok(ApiResponse.success(dtos));`
  - 组装/转换：`DeveloperApplicationController.getApplications` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<ApiApplication> applications = apiApplicationService.getApplicationsByOwnerId(developerId, ownerType);
        List<ApiApplicationDTO> dtos = applications.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(dtos));
```

`ApiApplicationServiceImpl.getApplicationsByOwnerId`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:101`；方法体共 7 行）：

```java
        LambdaQueryWrapper<ApiApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiApplication::getOwnerId, ownerId);
        if (ownerType != null && !ownerType.isEmpty()) {
            wrapper.eq(ApiApplication::getOwnerType, ownerType);
        }
        wrapper.orderByDesc(ApiApplication::getCreatedAt);
        return baseMapper.selectList(wrapper);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 46. `PUT /api/v1/developer/applications/{id}` — 更新应用信息：更新应用的基本信息

- **接口标识**：`PUT /api/v1/developer/applications/{id}`（Controller：`DeveloperApplicationController.updateApplication`，`src/main/java/com/petshop/controller/api/DeveloperApplicationController.java:63`；方法头行 `65`）
- **模块/用途**：`open-api`；更新应用信息：更新应用的基本信息
- **返回类型**：`ResponseEntity<ApiResponse<ApiApplicationDTO>>`

**主要调用链**

- `DeveloperApplicationController.updateApplication`（`src/main/java/com/petshop/controller/api/DeveloperApplicationController.java:65`）
  - `ApiApplicationServiceImpl.getApplicationById`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:92`）
    - `ApiApplicationMapper.selectById` **[READ]** 表 `api_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/api/ApiApplicationMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `BaseMapper.updateById` **[UPDATE]** 表 `api_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/controller/api/DeveloperApplicationController.java:65（BaseMapper 内置方法）`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `DeveloperApplicationController.convertToDTO`（`src/main/java/com/petshop/controller/api/DeveloperApplicationController.java:95`）

- **可能产生的副作用**：`UPDATE` `api_application`（`BaseMapper.updateById`，字段：name、description、callbackUrl、icon、website、contactName、contactEmail、contactPhone、updatedAt）
- **关联数据表**：`api_application`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DeveloperApplicationController.updateApplication` → `ApiApplicationServiceImpl.getApplicationById` [遗留核心业务]（DeveloperApplicationController:69）；`DeveloperApplicationController.updateApplication` → `DeveloperApplicationController.convertToDTO` [遗留核心业务]（DeveloperApplicationController:83）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：未发现角色/权限注解；request: @Valid。
  - 写入/修改规则：修改 `api_application`：可写字段/赋值 [name、description、callbackUrl、icon、website、contactName、contactEmail、contactPhone、updatedAt]（DeveloperApplicationController.updateApplication 内变量 `application` 的 setter）；`BaseMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `application == null` 时 → `throw new RuntimeException("应用不存在")`（ApiApplicationServiceImpl.getApplicationById:94）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ApiApplicationServiceImpl.getApplicationById:94` `application == null` → `throw new RuntimeException("应用不存在")`
- **异常触发条件**：
  - `ApiApplicationServiceImpl.getApplicationById:95` 抛出 `RuntimeException`：`throw new RuntimeException("应用不存在")`
- **数据修改及副作用明细**：
  - `DeveloperApplicationController.updateApplication:81` → `BaseMapper.updateById` **UPDATE** `api_application`；字段：name、description、callbackUrl、icon、website、contactName、contactEmail、contactPhone、updatedAt（DeveloperApplicationController.updateApplication 内变量 `application` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`ApiApplicationMapper.selectById`→`api_application`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`api_application` 先读后写（`BaseMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 83 行）：`return ResponseEntity.ok(ApiResponse.success("应用更新成功", convertToDTO(application)));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ApiApplication application = apiApplicationService.getApplicationById(id);

        application.setName(request.getName());
        application.setDescription(request.getDescription());
        application.setCallbackUrl(request.getCallbackUrl());
        application.setIcon(request.getIcon());
        application.setWebsite(request.getWebsite());
        application.setContactName(request.getContactName());
        application.setContactEmail(request.getContactEmail());
        application.setContactPhone(request.getContactPhone());
        application.setUpdatedAt(java.time.LocalDateTime.now());

        apiApplicationService.updateById(application);

        return ResponseEntity.ok(ApiResponse.success("应用更新成功", convertToDTO(application)));
```

`ApiApplicationServiceImpl.getApplicationById`（`src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java:92`；方法体共 5 行）：

```java
        ApiApplication application = baseMapper.selectById(applicationId);
        if (application == null) {
            throw new RuntimeException("应用不存在");
        }
        return application;
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 47. `DELETE /api/v1/developer/applications/{id}` — 删除应用：删除指定的 API 应用

- **接口标识**：`DELETE /api/v1/developer/applications/{id}`（Controller：`DeveloperApplicationController.deleteApplication`，`src/main/java/com/petshop/controller/api/DeveloperApplicationController.java:86`；方法头行 `88`）
- **模块/用途**：`open-api`；删除应用：删除指定的 API 应用
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `DeveloperApplicationController.deleteApplication`（`src/main/java/com/petshop/controller/api/DeveloperApplicationController.java:88`）
  - `BaseMapper.deleteById` **[DELETE]** 表 `api_application`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/service/api/impl/ApiApplicationServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/api/DeveloperApplicationController.java:88）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：`DELETE` `api_application`（`BaseMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`api_application`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：删除 `api_application`：物理删除（未发现 @TableLogic）；`BaseMapper.deleteById`。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `DeveloperApplicationController.deleteApplication:91` → `BaseMapper.deleteById` **DELETE** `api_application`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在并发更新风险：未见乐观锁/行锁/条件更新影响行数校验或同步锁；先读后写或状态检查与更新分离时可能后写覆盖先写（待确认数据库隔离级别与业务容忍度）
- **返回数据组装逻辑**：
  - Controller 返回（第 92 行）：`return ResponseEntity.ok(ApiResponse.success("应用删除成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = apiApplicationService.removeById(id);
        return ResponseEntity.ok(ApiResponse.success("应用删除成功", result));
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 48. `GET /api/v1/developer/sdk/latest` — 获取最新版本：获取指定编程语言的最新 SDK 版本

- **接口标识**：`GET /api/v1/developer/sdk/latest`（Controller：`DeveloperSdkController.getLatestVersion`，`src/main/java/com/petshop/controller/api/DeveloperSdkController.java:26`；方法头行 `28`）
- **模块/用途**：`open-api`；获取最新版本：获取指定编程语言的最新 SDK 版本
- **返回类型**：`ResponseEntity<ApiResponse<SdkVersionDTO>>`

**主要调用链**

- `DeveloperSdkController.getLatestVersion`（`src/main/java/com/petshop/controller/api/DeveloperSdkController.java:28`）
  - `SdkVersionServiceImpl.getLatestVersion`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:29`）
  - `SdkVersionServiceImpl.getLatestVersion`（`src/main/java/com/petshop/service/impl/SdkVersionServiceImpl.java:29`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DeveloperSdkController.getLatestVersion` → `SdkVersionServiceImpl.getLatestVersion` [遗留核心业务]（DeveloperSdkController:31）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SdkVersionServiceImpl.getLatestVersion`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `dto == null` 时 → `return ResponseEntity.ok(ApiResponse.error(404, "未找到该语言的 SDK 版本"))`（DeveloperSdkController.getLatestVersion:32）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `DeveloperSdkController.getLatestVersion:32` `dto == null` → `return ResponseEntity.ok(ApiResponse.error(404, "未找到该语言的 SDK 版本"))`
- **异常触发条件**：
  - `DeveloperSdkController.getLatestVersion:33` 错误返回：`return ResponseEntity.ok(ApiResponse.error(404, "未找到该语言的 SDK 版本"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 33 行）：`return ResponseEntity.ok(ApiResponse.error(404, "未找到该语言的 SDK 版本"));`
  - Controller 返回（第 35 行）：`return ResponseEntity.ok(ApiResponse.success(dto));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        SdkVersionDTO dto = sdkVersionService.getLatestVersion(language);
        if (dto == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "未找到该语言的 SDK 版本"));
        }
        return ResponseEntity.ok(ApiResponse.success(dto));
```

`SdkVersionServiceImpl.getLatestVersion`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:29`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：DeveloperSdkController.getLatestVersion:31 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择待确认；DeveloperSdkController.getLatestVersion:31 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运…
  - 调用链服务方法为占位/桩实现（SdkVersionServiceImpl.getLatestVersion），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 49. `GET /api/v1/developer/sdk/versions` — 获取所有版本：获取指定编程语言的所有 SDK 版本

- **接口标识**：`GET /api/v1/developer/sdk/versions`（Controller：`DeveloperSdkController.getVersions`，`src/main/java/com/petshop/controller/api/DeveloperSdkController.java:38`；方法头行 `40`）
- **模块/用途**：`open-api`；获取所有版本：获取指定编程语言的所有 SDK 版本
- **返回类型**：`ResponseEntity<ApiResponse<List<SdkVersionDTO>>>`

**主要调用链**

- `DeveloperSdkController.getVersions`（`src/main/java/com/petshop/controller/api/DeveloperSdkController.java:40`）
  - `SdkVersionServiceImpl.getVersionsByLanguage`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:34`）
  - `SdkVersionServiceImpl.getVersionsByLanguage`（`src/main/java/com/petshop/service/impl/SdkVersionServiceImpl.java:34`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DeveloperSdkController.getVersions` → `SdkVersionServiceImpl.getVersionsByLanguage` [遗留核心业务]（DeveloperSdkController:43）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SdkVersionServiceImpl.getVersionsByLanguage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 44 行）：`return ResponseEntity.ok(ApiResponse.success(versions));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<SdkVersionDTO> versions = sdkVersionService.getVersionsByLanguage(language);
        return ResponseEntity.ok(ApiResponse.success(versions));
```

`SdkVersionServiceImpl.getVersionsByLanguage`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:34`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：DeveloperSdkController.getVersions:43 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择待确认；DeveloperSdkController.getVersions:43 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（SdkVersionServiceImpl.getVersionsByLanguage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 50. `GET /api/v1/developer/sdk/{id}` — 获取版本详情：根据版本 ID 获取 SDK 版本详细信息

- **接口标识**：`GET /api/v1/developer/sdk/{id}`（Controller：`DeveloperSdkController.getVersion`，`src/main/java/com/petshop/controller/api/DeveloperSdkController.java:47`；方法头行 `49`）
- **模块/用途**：`open-api`；获取版本详情：根据版本 ID 获取 SDK 版本详细信息
- **返回类型**：`ResponseEntity<ApiResponse<SdkVersionDTO>>`

**主要调用链**

- `DeveloperSdkController.getVersion`（`src/main/java/com/petshop/controller/api/DeveloperSdkController.java:49`）
  - `SdkVersionServiceImpl.getVersionById`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:24`）
  - `SdkVersionServiceImpl.getVersionById`（`src/main/java/com/petshop/service/impl/SdkVersionServiceImpl.java:24`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DeveloperSdkController.getVersion` → `SdkVersionServiceImpl.getVersionById` [遗留核心业务]（DeveloperSdkController:52）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SdkVersionServiceImpl.getVersionById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `dto == null` 时 → `return ResponseEntity.ok(ApiResponse.error(404, "版本不存在"))`（DeveloperSdkController.getVersion:53）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `DeveloperSdkController.getVersion:53` `dto == null` → `return ResponseEntity.ok(ApiResponse.error(404, "版本不存在"))`
- **异常触发条件**：
  - `DeveloperSdkController.getVersion:54` 错误返回：`return ResponseEntity.ok(ApiResponse.error(404, "版本不存在"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 54 行）：`return ResponseEntity.ok(ApiResponse.error(404, "版本不存在"));`
  - Controller 返回（第 56 行）：`return ResponseEntity.ok(ApiResponse.success(dto));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        SdkVersionDTO dto = sdkVersionService.getVersionById(id);
        if (dto == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "版本不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(dto));
```

`SdkVersionServiceImpl.getVersionById`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:24`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：DeveloperSdkController.getVersion:52 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择待确认；DeveloperSdkController.getVersion:52 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（SdkVersionServiceImpl.getVersionById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 51. `POST /api/v1/developer/sdk/{id}/download` — 记录下载：记录 SDK 版本下载次数

- **接口标识**：`POST /api/v1/developer/sdk/{id}/download`（Controller：`DeveloperSdkController.recordDownload`，`src/main/java/com/petshop/controller/api/DeveloperSdkController.java:59`；方法头行 `61`）
- **模块/用途**：`open-api`；记录下载：记录 SDK 版本下载次数
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `DeveloperSdkController.recordDownload`（`src/main/java/com/petshop/controller/api/DeveloperSdkController.java:61`）
  - `SdkVersionServiceImpl.incrementDownloadCount`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:39`）
  - `SdkVersionServiceImpl.incrementDownloadCount`（`src/main/java/com/petshop/service/impl/SdkVersionServiceImpl.java:39`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DeveloperSdkController.recordDownload` → `SdkVersionServiceImpl.incrementDownloadCount` [遗留核心业务]（DeveloperSdkController:64）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SdkVersionServiceImpl.incrementDownloadCount`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 65 行）：`return ResponseEntity.ok(ApiResponse.success("下载已记录", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = sdkVersionService.incrementDownloadCount(id);
        return ResponseEntity.ok(ApiResponse.success("下载已记录", result));
```

`SdkVersionServiceImpl.incrementDownloadCount`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:39`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：DeveloperSdkController.recordDownload:64 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择待确认；DeveloperSdkController.recordDownload:64 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择…
  - 调用链服务方法为占位/桩实现（SdkVersionServiceImpl.incrementDownloadCount），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 52. `POST /api/v1/developer/webhook-subscriptions` — 创建订阅：创建新的 Webhook 事件订阅

- **接口标识**：`POST /api/v1/developer/webhook-subscriptions`（Controller：`DeveloperWebhookSubscriptionController.createSubscription`，`src/main/java/com/petshop/controller/api/DeveloperWebhookSubscriptionController.java:29`；方法头行 `31`）
- **模块/用途**：`open-api`；创建订阅：创建新的 Webhook 事件订阅
- **返回类型**：`ResponseEntity<ApiResponse<WebhookSubscriptionDTO>>`

**主要调用链**

- `DeveloperWebhookSubscriptionController.createSubscription`（`src/main/java/com/petshop/controller/api/DeveloperWebhookSubscriptionController.java:31`）
  - `WebhookSubscriptionServiceImpl.createSubscription`（`src/main/java/com/petshop/service/api/impl/WebhookSubscriptionServiceImpl.java:19`）
  - `WebhookSubscriptionServiceImpl.createSubscription`（`src/main/java/com/petshop/service/impl/WebhookSubscriptionServiceImpl.java:19`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DeveloperWebhookSubscriptionController.createSubscription` → `WebhookSubscriptionServiceImpl.createSubscription` [遗留核心业务]（DeveloperWebhookSubscriptionController:34）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WebhookSubscriptionServiceImpl.createSubscription`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 35 行）：`return ResponseEntity.ok(ApiResponse.success("订阅创建成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        WebhookSubscriptionDTO result = webhookSubscriptionService.createSubscription(dto);
        return ResponseEntity.ok(ApiResponse.success("订阅创建成功", result));
```

`WebhookSubscriptionServiceImpl.createSubscription`（`src/main/java/com/petshop/service/api/impl/WebhookSubscriptionServiceImpl.java:19`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：DeveloperWebhookSubscriptionController.createSubscription:34 接收者 webhookSubscriptionService 静态匹配到多个实现类：WebhookSubscriptionServiceImpl, WebhookSubscriptionServiceImpl；已全部展开，运行时选择待确认；DeveloperWebhookSubscriptionController.createSubscription:34 接收者 webhookSubscriptio…
  - 调用链服务方法为占位/桩实现（WebhookSubscriptionServiceImpl.createSubscription），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 53. `GET /api/v1/developer/webhook-subscriptions/{id}` — 获取订阅详情：根据订阅 ID 获取详细信息

- **接口标识**：`GET /api/v1/developer/webhook-subscriptions/{id}`（Controller：`DeveloperWebhookSubscriptionController.getSubscription`，`src/main/java/com/petshop/controller/api/DeveloperWebhookSubscriptionController.java:38`；方法头行 `40`）
- **模块/用途**：`open-api`；获取订阅详情：根据订阅 ID 获取详细信息
- **返回类型**：`ResponseEntity<ApiResponse<WebhookSubscriptionDTO>>`

**主要调用链**

- `DeveloperWebhookSubscriptionController.getSubscription`（`src/main/java/com/petshop/controller/api/DeveloperWebhookSubscriptionController.java:40`）
  - `WebhookSubscriptionServiceImpl.getSubscriptionById`（`src/main/java/com/petshop/service/api/impl/WebhookSubscriptionServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DeveloperWebhookSubscriptionController.getSubscription` → `WebhookSubscriptionServiceImpl.getSubscriptionById` [遗留核心业务]（DeveloperWebhookSubscriptionController:43）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WebhookSubscriptionServiceImpl.getSubscriptionById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `dto == null` 时 → `return ResponseEntity.ok(ApiResponse.error(404, "订阅不存在"))`（DeveloperWebhookSubscriptionController.getSubscription:44）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `DeveloperWebhookSubscriptionController.getSubscription:44` `dto == null` → `return ResponseEntity.ok(ApiResponse.error(404, "订阅不存在"))`
- **异常触发条件**：
  - `DeveloperWebhookSubscriptionController.getSubscription:45` 错误返回：`return ResponseEntity.ok(ApiResponse.error(404, "订阅不存在"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 45 行）：`return ResponseEntity.ok(ApiResponse.error(404, "订阅不存在"));`
  - Controller 返回（第 47 行）：`return ResponseEntity.ok(ApiResponse.success(dto));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        WebhookSubscriptionDTO dto = webhookSubscriptionService.getSubscriptionById(id);
        if (dto == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "订阅不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(dto));
```

`WebhookSubscriptionServiceImpl.getSubscriptionById`（`src/main/java/com/petshop/service/api/impl/WebhookSubscriptionServiceImpl.java:24`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：DeveloperWebhookSubscriptionController.getSubscription:43 接收者 webhookSubscriptionService 静态匹配到多个实现类：WebhookSubscriptionServiceImpl, WebhookSubscriptionServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（WebhookSubscriptionServiceImpl.getSubscriptionById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 54. `GET /api/v1/developer/webhook-subscriptions/app/{appId}` — 获取应用订阅列表：获取指定应用的所有 Webhook 订阅

- **接口标识**：`GET /api/v1/developer/webhook-subscriptions/app/{appId}`（Controller：`DeveloperWebhookSubscriptionController.getSubscriptionsByAppId`，`src/main/java/com/petshop/controller/api/DeveloperWebhookSubscriptionController.java:50`；方法头行 `52`）
- **模块/用途**：`open-api`；获取应用订阅列表：获取指定应用的所有 Webhook 订阅
- **返回类型**：`ResponseEntity<ApiResponse<List<WebhookSubscriptionDTO>>>`

**主要调用链**

- `DeveloperWebhookSubscriptionController.getSubscriptionsByAppId`（`src/main/java/com/petshop/controller/api/DeveloperWebhookSubscriptionController.java:52`）
  - `WebhookSubscriptionServiceImpl.getSubscriptionsByAppId`（`src/main/java/com/petshop/service/api/impl/WebhookSubscriptionServiceImpl.java:29`）
  - `WebhookSubscriptionServiceImpl.getSubscriptionsByAppId`（`src/main/java/com/petshop/service/impl/WebhookSubscriptionServiceImpl.java:44`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DeveloperWebhookSubscriptionController.getSubscriptionsByAppId` → `WebhookSubscriptionServiceImpl.getSubscriptionsByAppId` [遗留核心业务]（DeveloperWebhookSubscriptionController:55）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WebhookSubscriptionServiceImpl.getSubscriptionsByAppId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 56 行）：`return ResponseEntity.ok(ApiResponse.success(subscriptions));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<WebhookSubscriptionDTO> subscriptions = webhookSubscriptionService.getSubscriptionsByAppId(appId);
        return ResponseEntity.ok(ApiResponse.success(subscriptions));
```

`WebhookSubscriptionServiceImpl.getSubscriptionsByAppId`（`src/main/java/com/petshop/service/api/impl/WebhookSubscriptionServiceImpl.java:29`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：DeveloperWebhookSubscriptionController.getSubscriptionsByAppId:55 接收者 webhookSubscriptionService 静态匹配到多个实现类：WebhookSubscriptionServiceImpl, WebhookSubscriptionServiceImpl；已全部展开，运行时选择待确认；DeveloperWebhookSubscriptionController.getSubscriptionsByAppId:55 接收者 webhookS…
  - 调用链服务方法为占位/桩实现（WebhookSubscriptionServiceImpl.getSubscriptionsByAppId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 55. `PUT /api/v1/developer/webhook-subscriptions/{id}/enable` — 启用订阅：启用指定的 Webhook 订阅

- **接口标识**：`PUT /api/v1/developer/webhook-subscriptions/{id}/enable`（Controller：`DeveloperWebhookSubscriptionController.enableSubscription`，`src/main/java/com/petshop/controller/api/DeveloperWebhookSubscriptionController.java:59`；方法头行 `61`）
- **模块/用途**：`open-api`；启用订阅：启用指定的 Webhook 订阅
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `DeveloperWebhookSubscriptionController.enableSubscription`（`src/main/java/com/petshop/controller/api/DeveloperWebhookSubscriptionController.java:61`）
  - `WebhookSubscriptionServiceImpl.enableSubscription`（`src/main/java/com/petshop/service/api/impl/WebhookSubscriptionServiceImpl.java:44`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DeveloperWebhookSubscriptionController.enableSubscription` → `WebhookSubscriptionServiceImpl.enableSubscription` [遗留核心业务]（DeveloperWebhookSubscriptionController:64）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WebhookSubscriptionServiceImpl.enableSubscription`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 65 行）：`return ResponseEntity.ok(ApiResponse.success("订阅已启用", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = webhookSubscriptionService.enableSubscription(id);
        return ResponseEntity.ok(ApiResponse.success("订阅已启用", result));
```

`WebhookSubscriptionServiceImpl.enableSubscription`（`src/main/java/com/petshop/service/api/impl/WebhookSubscriptionServiceImpl.java:44`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：DeveloperWebhookSubscriptionController.enableSubscription:64 接收者 webhookSubscriptionService 静态匹配到多个实现类：WebhookSubscriptionServiceImpl, WebhookSubscriptionServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（WebhookSubscriptionServiceImpl.enableSubscription），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 56. `PUT /api/v1/developer/webhook-subscriptions/{id}/disable` — 禁用订阅：禁用指定的 Webhook 订阅

- **接口标识**：`PUT /api/v1/developer/webhook-subscriptions/{id}/disable`（Controller：`DeveloperWebhookSubscriptionController.disableSubscription`，`src/main/java/com/petshop/controller/api/DeveloperWebhookSubscriptionController.java:68`；方法头行 `70`）
- **模块/用途**：`open-api`；禁用订阅：禁用指定的 Webhook 订阅
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `DeveloperWebhookSubscriptionController.disableSubscription`（`src/main/java/com/petshop/controller/api/DeveloperWebhookSubscriptionController.java:70`）
  - `WebhookSubscriptionServiceImpl.disableSubscription`（`src/main/java/com/petshop/service/api/impl/WebhookSubscriptionServiceImpl.java:49`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DeveloperWebhookSubscriptionController.disableSubscription` → `WebhookSubscriptionServiceImpl.disableSubscription` [遗留核心业务]（DeveloperWebhookSubscriptionController:73）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WebhookSubscriptionServiceImpl.disableSubscription`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 74 行）：`return ResponseEntity.ok(ApiResponse.success("订阅已禁用", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = webhookSubscriptionService.disableSubscription(id);
        return ResponseEntity.ok(ApiResponse.success("订阅已禁用", result));
```

`WebhookSubscriptionServiceImpl.disableSubscription`（`src/main/java/com/petshop/service/api/impl/WebhookSubscriptionServiceImpl.java:49`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：DeveloperWebhookSubscriptionController.disableSubscription:73 接收者 webhookSubscriptionService 静态匹配到多个实现类：WebhookSubscriptionServiceImpl, WebhookSubscriptionServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（WebhookSubscriptionServiceImpl.disableSubscription），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 57. `DELETE /api/v1/developer/webhook-subscriptions/{id}` — 删除订阅：删除指定的 Webhook 订阅

- **接口标识**：`DELETE /api/v1/developer/webhook-subscriptions/{id}`（Controller：`DeveloperWebhookSubscriptionController.deleteSubscription`，`src/main/java/com/petshop/controller/api/DeveloperWebhookSubscriptionController.java:77`；方法头行 `79`）
- **模块/用途**：`open-api`；删除订阅：删除指定的 Webhook 订阅
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `DeveloperWebhookSubscriptionController.deleteSubscription`（`src/main/java/com/petshop/controller/api/DeveloperWebhookSubscriptionController.java:79`）
  - `WebhookSubscriptionServiceImpl.deleteSubscription`（`src/main/java/com/petshop/service/api/impl/WebhookSubscriptionServiceImpl.java:39`）
  - `WebhookSubscriptionServiceImpl.deleteSubscription`（`src/main/java/com/petshop/service/impl/WebhookSubscriptionServiceImpl.java:49`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DeveloperWebhookSubscriptionController.deleteSubscription` → `WebhookSubscriptionServiceImpl.deleteSubscription` [遗留核心业务]（DeveloperWebhookSubscriptionController:82）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WebhookSubscriptionServiceImpl.deleteSubscription`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 83 行）：`return ResponseEntity.ok(ApiResponse.success("订阅已删除", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = webhookSubscriptionService.deleteSubscription(id);
        return ResponseEntity.ok(ApiResponse.success("订阅已删除", result));
```

`WebhookSubscriptionServiceImpl.deleteSubscription`（`src/main/java/com/petshop/service/api/impl/WebhookSubscriptionServiceImpl.java:39`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：DeveloperWebhookSubscriptionController.deleteSubscription:82 接收者 webhookSubscriptionService 静态匹配到多个实现类：WebhookSubscriptionServiceImpl, WebhookSubscriptionServiceImpl；已全部展开，运行时选择待确认；DeveloperWebhookSubscriptionController.deleteSubscription:82 接收者 webhookSubscriptio…
  - 调用链服务方法为占位/桩实现（WebhookSubscriptionServiceImpl.deleteSubscription），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 58. `GET /api/public/services` — 获取所有服务：获取所有可用的宠物服务列表

- **接口标识**：`GET /api/public/services`（Controller：`PublicApiController.getServices`，`src/main/java/com/petshop/controller/api/PublicApiController.java:49`；方法头行 `50`）
- **模块/用途**：`open-api`；获取所有服务：获取所有可用的宠物服务列表
- **返回类型**：`ResponseEntity<List<PetService>>`

**主要调用链**

- `PublicApiController.getServices`（`src/main/java/com/petshop/controller/api/PublicApiController.java:50`）
  - `PetServiceService.findAll`（`src/main/java/com/petshop/service/PetServiceService.java:44`）
    - `PetServiceMapper.selectList` **[READ]** 表 `service`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/mapper/PetServiceMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`service`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PublicApiController.getServices` → `PetServiceService.findAll` [遗留核心业务]（PublicApiController:51）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`PetServiceMapper.selectList` 查 `service`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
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
  - Controller 返回（第 52 行）：`return ResponseEntity.ok(services);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<PetService> services = serviceService.findAll();
        return ResponseEntity.ok(services);
```

`PetServiceService.findAll`（`src/main/java/com/petshop/service/PetServiceService.java:44`；方法体共 1 行）：

```java
        return serviceMapper.selectList(null);
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 59. `GET /api/public/services/{id}` — 获取服务详情：根据 ID 获取指定服务的详细信息

- **接口标识**：`GET /api/public/services/{id}`（Controller：`PublicApiController.getService`，`src/main/java/com/petshop/controller/api/PublicApiController.java:56`；方法头行 `57`）
- **模块/用途**：`open-api`；获取服务详情：根据 ID 获取指定服务的详细信息
- **返回类型**：`ResponseEntity<PetService>`

**主要调用链**

- `PublicApiController.getService`（`src/main/java/com/petshop/controller/api/PublicApiController.java:57`）
  - `PetServiceService.findById`（`src/main/java/com/petshop/service/PetServiceService.java:25`）
    - `PetServiceMapper.selectById` **[READ]** 表 `service`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/PetServiceMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`service`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PublicApiController.getService` → `PetServiceService.findById` [遗留核心业务]（PublicApiController:58）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`PetServiceMapper.selectById` 查 `service`：主键 id = 入参。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PublicApiController.getService:59` `service == null` → `return ResponseEntity.notFound().build()`
- **异常触发条件**：
  - `PublicApiController.getService:60` 错误返回：`return ResponseEntity.notFound().build();`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 60 行）：`return ResponseEntity.notFound().build();`
  - Controller 返回（第 62 行）：`return ResponseEntity.ok(service);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        PetService service = serviceService.findById(id);
        if (service == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(service);
```

`PetServiceService.findById`（`src/main/java/com/petshop/service/PetServiceService.java:25`；方法体共 1 行）：

```java
        return serviceMapper.selectById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 60. `GET /api/public/merchants` — 获取所有商家：获取所有已审核通过的商家列表

- **接口标识**：`GET /api/public/merchants`（Controller：`PublicApiController.getMerchants`，`src/main/java/com/petshop/controller/api/PublicApiController.java:66`；方法头行 `67`）
- **模块/用途**：`open-api`；获取所有商家：获取所有已审核通过的商家列表
- **返回类型**：`ResponseEntity<List<Merchant>>`

**主要调用链**

- `PublicApiController.getMerchants`（`src/main/java/com/petshop/controller/api/PublicApiController.java:67`）
  - `MerchantService.findAll`（`src/main/java/com/petshop/service/MerchantService.java:51`）
    - `MerchantMapper.selectList` **[READ]** 表 `merchant`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PublicApiController.getMerchants` → `MerchantService.findAll` [遗留核心业务]（PublicApiController:68）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantMapper.selectList` 查 `merchant`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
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
  - Controller 返回（第 72 行）：`return ResponseEntity.ok(merchants);`
  - 组装/转换：`PublicApiController.getMerchants` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<Merchant> merchants = merchantService.findAll();
        merchants = merchants.stream()
                .filter(merchant -> "approved".equals(merchant.getStatus()))
                .toList();
        return ResponseEntity.ok(merchants);
```

`MerchantService.findAll`（`src/main/java/com/petshop/service/MerchantService.java:51`；方法体共 1 行）：

```java
        return merchantMapper.selectList(null);
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 61. `GET /api/public/merchants/{id}` — 获取商家详情：根据ID获取指定商家的详细信息

- **接口标识**：`GET /api/public/merchants/{id}`（Controller：`PublicApiController.getMerchant`，`src/main/java/com/petshop/controller/api/PublicApiController.java:76`；方法头行 `77`）
- **模块/用途**：`open-api`；获取商家详情：根据ID获取指定商家的详细信息
- **返回类型**：`ResponseEntity<Merchant>`

**主要调用链**

- `PublicApiController.getMerchant`（`src/main/java/com/petshop/controller/api/PublicApiController.java:77`）
  - `MerchantService.findById`（`src/main/java/com/petshop/service/MerchantService.java:47`）
    - `MerchantMapper.selectById` **[READ]** 表 `merchant`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PublicApiController.getMerchant` → `MerchantService.findById` [遗留核心业务]（PublicApiController:78）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantMapper.selectById` 查 `merchant`：主键 id = 入参。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PublicApiController.getMerchant:79` `merchant == null || !"approved".equals(merchant.getStatus())` → `return ResponseEntity.notFound().build()`
- **异常触发条件**：
  - `PublicApiController.getMerchant:80` 错误返回：`return ResponseEntity.notFound().build();`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 80 行）：`return ResponseEntity.notFound().build();`
  - Controller 返回（第 82 行）：`return ResponseEntity.ok(merchant);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = merchantService.findById(id);
        if (merchant == null || !"approved".equals(merchant.getStatus())) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(merchant);
```

`MerchantService.findById`（`src/main/java/com/petshop/service/MerchantService.java:47`；方法体共 1 行）：

```java
        return merchantMapper.selectById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 62. `GET /api/public/merchants/{id}/services` — 获取商家服务：根据商家 ID 获取该商家提供的所有服务

- **接口标识**：`GET /api/public/merchants/{id}/services`（Controller：`PublicApiController.getMerchantServices`，`src/main/java/com/petshop/controller/api/PublicApiController.java:86`；方法头行 `87`）
- **模块/用途**：`open-api`；获取商家服务：根据商家 ID 获取该商家提供的所有服务
- **返回类型**：`ResponseEntity<List<PetService>>`

**主要调用链**

- `PublicApiController.getMerchantServices`（`src/main/java/com/petshop/controller/api/PublicApiController.java:87`）
  - `MerchantService.findById`（`src/main/java/com/petshop/service/MerchantService.java:47`）
    - `MerchantMapper.selectById` **[READ]** 表 `merchant`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PetServiceService.findByMerchantId`（`src/main/java/com/petshop/service/PetServiceService.java:39`）
    - `PetServiceMapper.selectList` **[READ]** 表 `service`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<PetService>() .eq(PetService::getMerchantId, merchantId)`（来源 `src/main/java/com/petshop/mapper/PetServiceMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant`、`service`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PublicApiController.getMerchantServices` → `MerchantService.findById` [遗留核心业务]（PublicApiController:88）；`PublicApiController.getMerchantServices` → `PetServiceService.findByMerchantId` [遗留核心业务]（PublicApiController:92）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantMapper.selectById` 查 `merchant`：主键 id = 入参；`PetServiceMapper.selectList` 查 `service`：Wrapper/条件对象：new LambdaQueryWrapper<PetService>() .eq(PetService::getMerchantId, merchantId)。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PublicApiController.getMerchantServices:89` `merchant == null || !"approved".equals(merchant.getStatus())` → `return ResponseEntity.notFound().build()`
- **异常触发条件**：
  - `PublicApiController.getMerchantServices:90` 错误返回：`return ResponseEntity.notFound().build();`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 90 行）：`return ResponseEntity.notFound().build();`
  - Controller 返回（第 93 行）：`return ResponseEntity.ok(services);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = merchantService.findById(id);
        if (merchant == null || !"approved".equals(merchant.getStatus())) {
            return ResponseEntity.notFound().build();
        }
        List<PetService> services = serviceService.findByMerchantId(id);
        return ResponseEntity.ok(services);
```

`MerchantService.findById`（`src/main/java/com/petshop/service/MerchantService.java:47`；方法体共 1 行）：

```java
        return merchantMapper.selectById(id);
```

`PetServiceService.findByMerchantId`（`src/main/java/com/petshop/service/PetServiceService.java:39`；方法体共 2 行）：

```java
        return serviceMapper.selectList(new LambdaQueryWrapper<PetService>()
                .eq(PetService::getMerchantId, merchantId));
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 63. `GET /api/public/merchants/{id}/products` — 获取商家商品：根据商家ID获取该商家销售的所有商品

- **接口标识**：`GET /api/public/merchants/{id}/products`（Controller：`PublicApiController.getMerchantProducts`，`src/main/java/com/petshop/controller/api/PublicApiController.java:97`；方法头行 `98`）
- **模块/用途**：`open-api`；获取商家商品：根据商家ID获取该商家销售的所有商品
- **返回类型**：`ResponseEntity<List<Product>>`

**主要调用链**

- `PublicApiController.getMerchantProducts`（`src/main/java/com/petshop/controller/api/PublicApiController.java:98`）
  - `MerchantService.findById`（`src/main/java/com/petshop/service/MerchantService.java:47`）
    - `MerchantMapper.selectById` **[READ]** 表 `merchant`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `ProductServiceImpl.findByMerchantIdAndStatus`（`src/main/java/com/petshop/service/impl/ProductServiceImpl.java:50`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`merchant`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PublicApiController.getMerchantProducts` → `MerchantService.findById` [遗留核心业务]（PublicApiController:99）；`PublicApiController.getMerchantProducts` → `ProductServiceImpl.findByMerchantIdAndStatus` [遗留核心业务]（PublicApiController:103）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductServiceImpl.findByMerchantIdAndStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 真实查询条件：`MerchantMapper.selectById` 查 `merchant`：主键 id = 入参。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PublicApiController.getMerchantProducts:100` `merchant == null || !"approved".equals(merchant.getStatus())` → `return ResponseEntity.notFound().build()`
- **异常触发条件**：
  - `PublicApiController.getMerchantProducts:101` 错误返回：`return ResponseEntity.notFound().build();`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 101 行）：`return ResponseEntity.notFound().build();`
  - Controller 返回（第 104 行）：`return ResponseEntity.ok(products);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Merchant merchant = merchantService.findById(id);
        if (merchant == null || !"approved".equals(merchant.getStatus())) {
            return ResponseEntity.notFound().build();
        }
        List<Product> products = productService.findByMerchantIdAndStatus(id, "enabled");
        return ResponseEntity.ok(products);
```

`MerchantService.findById`（`src/main/java/com/petshop/service/MerchantService.java:47`；方法体共 1 行）：

```java
        return merchantMapper.selectById(id);
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 64. `GET /api/public/products/{id}` — 获取商品详情：根据ID获取指定商品的详细信息

- **接口标识**：`GET /api/public/products/{id}`（Controller：`PublicApiController.getProduct`，`src/main/java/com/petshop/controller/api/PublicApiController.java:108`；方法头行 `109`）
- **模块/用途**：`open-api`；获取商品详情：根据ID获取指定商品的详细信息
- **返回类型**：`ResponseEntity<Product>`

**主要调用链**

- `PublicApiController.getProduct`（`src/main/java/com/petshop/controller/api/PublicApiController.java:109`）
  - `ProductServiceImpl.findById`（`src/main/java/com/petshop/service/impl/ProductServiceImpl.java:30`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PublicApiController.getProduct` → `ProductServiceImpl.findById` [遗留核心业务]（PublicApiController:110）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductServiceImpl.findById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PublicApiController.getProduct:111` `product == null` → `return ResponseEntity.notFound().build()`
- **异常触发条件**：
  - `PublicApiController.getProduct:112` 错误返回：`return ResponseEntity.notFound().build();`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 112 行）：`return ResponseEntity.notFound().build();`
  - Controller 返回（第 114 行）：`return ResponseEntity.ok(product);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Product product = productService.findById(id);
        if (product == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(product);
```

`ProductServiceImpl.findById`（`src/main/java/com/petshop/service/impl/ProductServiceImpl.java:30`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductServiceImpl.findById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 65. `GET /api/public/products` — 获取商品列表：获取所有已启用的商品列表

- **接口标识**：`GET /api/public/products`（Controller：`PublicApiController.getProducts`，`src/main/java/com/petshop/controller/api/PublicApiController.java:118`；方法头行 `119`）
- **模块/用途**：`open-api`；获取商品列表：获取所有已启用的商品列表
- **返回类型**：`ResponseEntity<List<Product>>`

**主要调用链**

- `PublicApiController.getProducts`（`src/main/java/com/petshop/controller/api/PublicApiController.java:119`）
  - `ProductServiceImpl.findByStatus`（`src/main/java/com/petshop/service/impl/ProductServiceImpl.java:70`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PublicApiController.getProducts` → `ProductServiceImpl.findByStatus` [遗留核心业务]（PublicApiController:123）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductServiceImpl.findByStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PublicApiController.getProducts:125` `petType != null && !petType.isEmpty()` → `products = products.stream(); .filter(p -> petType.equals(p.getPetType()))`
  - [分支] `PublicApiController.getProducts:131` `category != null && !category.isEmpty()` → `products = products.stream(); .filter(p -> category.equals(p.getCategory()))`
  - [分支] `PublicApiController.getProducts:137` `products.size() > limit` → `products = products.subList(0, limit)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 141 行）：`return ResponseEntity.ok(products);`
  - 组装/转换：`PublicApiController.getProducts` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<Product> products = productService.findByStatus("enabled");

        if (petType != null && !petType.isEmpty()) {
            products = products.stream()
                    .filter(p -> petType.equals(p.getPetType()))
                    .toList();
        }

        if (category != null && !category.isEmpty()) {
            products = products.stream()
                    .filter(p -> category.equals(p.getCategory()))
                    .toList();
        }

        if (products.size() > limit) {
            products = products.subList(0, limit);
        }

        return ResponseEntity.ok(products);
```

`ProductServiceImpl.findByStatus`（`src/main/java/com/petshop/service/impl/ProductServiceImpl.java:70`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductServiceImpl.findByStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 66. `GET /api/public/categories` — 获取分类树：获取已启用的分类树结构（公共）

- **接口标识**：`GET /api/public/categories`（Controller：`PublicApiController.getCategories`，`src/main/java/com/petshop/controller/api/PublicApiController.java:145`；方法头行 `146`）
- **模块/用途**：`open-api`；获取分类树：获取已启用的分类树结构（公共）
- **返回类型**：`ResponseEntity<ApiResponse<List<CategoryDTO>>>`

**主要调用链**

- `PublicApiController.getCategories`（`src/main/java/com/petshop/controller/api/PublicApiController.java:146`）
  - `AdminCategoryService.getCategoryTree`（`src/main/java/com/petshop/service/AdminCategoryService.java:38`）
    - `AdminCategoryMapper.selectList` **[READ]** 表 `category`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/AdminCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AdminCategoryService.buildCategoryTree`（`src/main/java/com/petshop/service/AdminCategoryService.java:49`）
      - `AdminCategoryService.convertToDTO`（`src/main/java/com/petshop/service/AdminCategoryService.java:69`）
      - `AdminCategoryService.buildCategoryTree`（`src/main/java/com/petshop/service/AdminCategoryService.java:49`） — 递归/循环调用（不再展开）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`category`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PublicApiController.getCategories` → `AdminCategoryService.getCategoryTree` [遗留核心业务]（PublicApiController:147）；`AdminCategoryService.getCategoryTree` → `AdminCategoryService.buildCategoryTree` [遗留核心业务]（AdminCategoryService:46）；`AdminCategoryService.buildCategoryTree` → `AdminCategoryService.convertToDTO` [遗留核心业务]（AdminCategoryService:57）；`AdminCategoryService.buildCategoryTree` → `AdminCategoryService.buildCategoryTree` [遗留核心业务]（AdminCategoryService:58）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`AdminCategoryMapper.selectList` 查 `category`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(Category::getEnabled, enabled)；wrapper..orderByAsc(Category::getSortOrder)。
  - 处理分支规则：当 `matchesParent` 时 → `dto.setChildren(children)`（AdminCategoryService.buildCategoryTree:56）；当 `!children.isEmpty()` 时 → `dto.setChildren(children)`（AdminCategoryService.buildCategoryTree:59）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `AdminCategoryService.getCategoryTree:40` `enabled != null` → `wrapper.eq(Category::getEnabled, enabled)`
  - [分支] `AdminCategoryService.buildCategoryTree:56` `matchesParent` → `dto.setChildren(children)`
  - [分支] `AdminCategoryService.buildCategoryTree:59` `!children.isEmpty()` → `dto.setChildren(children)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 148 行）：`return ResponseEntity.ok(ApiResponse.success(categoryTree));`
  - 组装/转换：`AdminCategoryService.buildCategoryTree` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<CategoryDTO> categoryTree = adminCategoryService.getCategoryTree(true);
        return ResponseEntity.ok(ApiResponse.success(categoryTree));
```

`AdminCategoryService.getCategoryTree`（`src/main/java/com/petshop/service/AdminCategoryService.java:38`；方法体共 8 行）：

```java
        LambdaQueryWrapper<Category> wrapper = new LambdaQueryWrapper<>();
        if (enabled != null) {
            wrapper.eq(Category::getEnabled, enabled);
        }
        wrapper.orderByAsc(Category::getSortOrder);

        List<Category> allCategories = adminCategoryMapper.selectList(wrapper);
        return buildCategoryTree(allCategories, null);
```

`AdminCategoryService.buildCategoryTree`（`src/main/java/com/petshop/service/AdminCategoryService.java:49`；方法体共 17 行）：

```java
        List<CategoryDTO> tree = new ArrayList<>();

        for (Category category : allCategories) {
            boolean matchesParent = (category.getParentId() == null && parentId == null) ||
                (category.getParentId() != null && category.getParentId().equals(parentId));

            if (matchesParent) {
                CategoryDTO dto = convertToDTO(category);
                List<CategoryDTO> children = buildCategoryTree(allCategories, category.getId());
                if (!children.isEmpty()) {
                    dto.setChildren(children);
                }
                tree.add(dto);
            }
        }

    // …（已截断，共 17 行，其余见源码）
```

`AdminCategoryService.convertToDTO`（`src/main/java/com/petshop/service/AdminCategoryService.java:69`；方法体共 15 行）：

```java
        CategoryDTO dto = new CategoryDTO();
        dto.setId(category.getId());
        dto.setParentId(category.getParentId());
        dto.setLevel(category.getLevel());
        dto.setName(category.getName());
        dto.setCode(category.getCode());
        dto.setIcon(category.getIcon());
        dto.setDescription(category.getDescription());
        dto.setSortOrder(category.getSortOrder());
        dto.setEnabled(category.getEnabled());
        dto.setSpecialRules(category.getSpecialRules());
        dto.setMetadata(category.getMetadata());
        dto.setCreatedAt(category.getCreatedAt());
        dto.setUpdatedAt(category.getUpdatedAt());
        return dto;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 67. `GET /api/public/pet-types` — 获取宠物类型列表：获取已启用的宠物类型列表（公共）

- **接口标识**：`GET /api/public/pet-types`（Controller：`PublicApiController.getPetTypes`，`src/main/java/com/petshop/controller/api/PublicApiController.java:152`；方法头行 `153`）
- **模块/用途**：`open-api`；获取宠物类型列表：获取已启用的宠物类型列表（公共）
- **返回类型**：`ResponseEntity<ApiResponse<List<PetTypeDTO>>>`

**主要调用链**

- `PublicApiController.getPetTypes`（`src/main/java/com/petshop/controller/api/PublicApiController.java:153`）
  - `PetTypeServiceImpl.findActive`（`src/main/java/com/petshop/service/impl/PetTypeServiceImpl.java:35`）
  - `PublicApiController.convertPetTypeToDTO`（`src/main/java/com/petshop/controller/api/PublicApiController.java:181`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PublicApiController.getPetTypes` → `PetTypeServiceImpl.findActive` [遗留核心业务]（PublicApiController:154）；`PublicApiController.getPetTypes` → `PublicApiController.convertPetTypeToDTO` [遗留核心业务]（PublicApiController:156）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PetTypeServiceImpl.findActive`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 158 行）：`return ResponseEntity.ok(ApiResponse.success(dtos));`
  - 组装/转换：`PublicApiController.getPetTypes` 存在集合/流式/属性拷贝聚合；`PublicApiController.convertPetTypeToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：PublicApiController.convertPetTypeToDTO：`BeanUtils.copyProperties(petType, dto)`
- **Controller 实现摘录**：

```java
        List<PetType> petTypes = petTypeService.findActive();
        List<PetTypeDTO> dtos = petTypes.stream()
                .map(this::convertPetTypeToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(dtos));
```

`PetTypeServiceImpl.findActive`（`src/main/java/com/petshop/service/impl/PetTypeServiceImpl.java:35`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PetTypeServiceImpl.findActive），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 68. `GET /api/public/trade-modes` — 获取交易模式列表：获取已启用的交易模式列表（公共）

- **接口标识**：`GET /api/public/trade-modes`（Controller：`PublicApiController.getTradeModes`，`src/main/java/com/petshop/controller/api/PublicApiController.java:162`；方法头行 `163`）
- **模块/用途**：`open-api`；获取交易模式列表：获取已启用的交易模式列表（公共）
- **返回类型**：`ResponseEntity<ApiResponse<List<TradeModeDTO>>>`

**主要调用链**

- `PublicApiController.getTradeModes`（`src/main/java/com/petshop/controller/api/PublicApiController.java:163`）
  - `TradeModeService.findByStatus`（`src/main/java/com/petshop/service/TradeModeService.java:51`）
    - `TradeModeMapper.selectList` **[READ]** 表 `trade_mode`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<TradeMode>() .eq(TradeMode::getEnabled, enabled) .orderByAsc(TradeMode::getSortOrder)`（来源 `src/main/java/com/petshop/mapper/TradeModeMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PublicApiController.convertTradeModeToDTO`（`src/main/java/com/petshop/controller/api/PublicApiController.java:187`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`trade_mode`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PublicApiController.getTradeModes` → `TradeModeService.findByStatus` [遗留核心业务]（PublicApiController:164）；`PublicApiController.getTradeModes` → `PublicApiController.convertTradeModeToDTO` [遗留核心业务]（PublicApiController:166）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`TradeModeMapper.selectList` 查 `trade_mode`：Wrapper/条件对象：new LambdaQueryWrapper<TradeMode>() .eq(TradeMode::getEnabled, enabled) .orderByAsc(TradeMode::getSortOrder)。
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
  - Controller 返回（第 168 行）：`return ResponseEntity.ok(ApiResponse.success(dtos));`
  - 组装/转换：`PublicApiController.getTradeModes` 存在集合/流式/属性拷贝聚合；`PublicApiController.convertTradeModeToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：PublicApiController.convertTradeModeToDTO：`BeanUtils.copyProperties(tradeMode, dto)`
- **Controller 实现摘录**：

```java
        List<TradeMode> tradeModes = tradeModeService.findByStatus(true);
        List<TradeModeDTO> dtos = tradeModes.stream()
                .map(this::convertTradeModeToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(dtos));
```

`TradeModeService.findByStatus`（`src/main/java/com/petshop/service/TradeModeService.java:51`；方法体共 3 行）：

```java
        return tradeModeMapper.selectList(new LambdaQueryWrapper<TradeMode>()
                .eq(TradeMode::getEnabled, enabled)
                .orderByAsc(TradeMode::getSortOrder));
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 69. `GET /api/public/delivery-methods` — 获取配送方式列表：获取已启用的配送方式列表（公共）

- **接口标识**：`GET /api/public/delivery-methods`（Controller：`PublicApiController.getDeliveryMethods`，`src/main/java/com/petshop/controller/api/PublicApiController.java:172`；方法头行 `173`）
- **模块/用途**：`open-api`；获取配送方式列表：获取已启用的配送方式列表（公共）
- **返回类型**：`ResponseEntity<ApiResponse<List<DeliveryMethodDTO>>>`

**主要调用链**

- `PublicApiController.getDeliveryMethods`（`src/main/java/com/petshop/controller/api/PublicApiController.java:173`）
  - `DeliveryMethodService.findByStatus`（`src/main/java/com/petshop/service/DeliveryMethodService.java:51`）
    - `DeliveryMethodMapper.selectList` **[READ]** 表 `delivery_method`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<DeliveryMethod>() .eq(DeliveryMethod::getEnabled, enabled) .orderByAsc(DeliveryMethod::getSortOrder)`（来源 `src/main/java/com/petshop/mapper/DeliveryMethodMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PublicApiController.convertDeliveryMethodToDTO`（`src/main/java/com/petshop/controller/api/PublicApiController.java:193`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`delivery_method`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PublicApiController.getDeliveryMethods` → `DeliveryMethodService.findByStatus` [遗留核心业务]（PublicApiController:174）；`PublicApiController.getDeliveryMethods` → `PublicApiController.convertDeliveryMethodToDTO` [遗留核心业务]（PublicApiController:176）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`DeliveryMethodMapper.selectList` 查 `delivery_method`：Wrapper/条件对象：new LambdaQueryWrapper<DeliveryMethod>() .eq(DeliveryMethod::getEnabled, enabled) .orderByAsc(DeliveryMethod::getSortOrder)。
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
  - Controller 返回（第 178 行）：`return ResponseEntity.ok(ApiResponse.success(dtos));`
  - 组装/转换：`PublicApiController.getDeliveryMethods` 存在集合/流式/属性拷贝聚合；`PublicApiController.convertDeliveryMethodToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：PublicApiController.convertDeliveryMethodToDTO：`BeanUtils.copyProperties(deliveryMethod, dto)`
- **Controller 实现摘录**：

```java
        List<DeliveryMethod> deliveryMethods = deliveryMethodService.findByStatus(true);
        List<DeliveryMethodDTO> dtos = deliveryMethods.stream()
                .map(this::convertDeliveryMethodToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(dtos));
```

`DeliveryMethodService.findByStatus`（`src/main/java/com/petshop/service/DeliveryMethodService.java:51`；方法体共 3 行）：

```java
        return deliveryMethodMapper.selectList(new LambdaQueryWrapper<DeliveryMethod>()
                .eq(DeliveryMethod::getEnabled, enabled)
                .orderByAsc(DeliveryMethod::getSortOrder));
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 70. `POST /api/v1/sdk/versions` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/v1/sdk/versions`（Controller：`SdkVersionController.publishVersion`，`src/main/java/com/petshop/controller/api/SdkVersionController.java:22`；方法头行 `23`）
- **模块/用途**：`open-api`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<SdkVersionDTO>>`

**主要调用链**

- `SdkVersionController.publishVersion`（`src/main/java/com/petshop/controller/api/SdkVersionController.java:23`）
  - `SdkVersionServiceImpl.publishVersion`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:18`）
  - `SdkVersionServiceImpl.publishVersion`（`src/main/java/com/petshop/service/impl/SdkVersionServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`SdkVersionController.publishVersion` → `SdkVersionServiceImpl.publishVersion` [遗留核心业务]（SdkVersionController:38）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SdkVersionServiceImpl.publishVersion`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `request.getSdkName() == null || request.getSdkName().isBlank()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "SDK名称不能为空"))`（SdkVersionController.publishVersion:25）；当 `request.getSdkLanguage() == null || request.getSdkLanguage().isBlank()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "SDK语言不能为空"))`（SdkVersionController.publishVersion:29）；当 `request.getVersionNumber() == null || request.getVersionNumber().isBlank()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "版本号不能为空"))`（SdkVersionController.publishVersion:33）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `SdkVersionController.publishVersion:25` `request.getSdkName() == null || request.getSdkName().isBlank()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "SDK名称不能为空"))`
  - [拒绝/异常] `SdkVersionController.publishVersion:29` `request.getSdkLanguage() == null || request.getSdkLanguage().isBlank()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "SDK语言不能为空"))`
  - [拒绝/异常] `SdkVersionController.publishVersion:33` `request.getVersionNumber() == null || request.getVersionNumber().isBlank()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "版本号不能为空"))`
- **异常触发条件**：
  - `SdkVersionController.publishVersion:26` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "SDK名称不能为空"));`
  - `SdkVersionController.publishVersion:30` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "SDK语言不能为空"));`
  - `SdkVersionController.publishVersion:34` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "版本号不能为空"));`
  - `SdkVersionController.publishVersion:42` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "发布失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 26 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "SDK名称不能为空"));`
  - Controller 返回（第 30 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "SDK语言不能为空"));`
  - Controller 返回（第 34 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "版本号不能为空"));`
  - Controller 返回（第 39 行）：`return ResponseEntity.ok(ApiResponse.success("发布SDK版本成功", dto));`
  - Controller 返回（第 42 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "发布失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            if (request.getSdkName() == null || request.getSdkName().isBlank()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "SDK名称不能为空"));
            }
            if (request.getSdkLanguage() == null || request.getSdkLanguage().isBlank()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "SDK语言不能为空"));
            }
            if (request.getVersionNumber() == null || request.getVersionNumber().isBlank()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "版本号不能为空"));
            }

            SdkVersionDTO dto = sdkVersionService.publishVersion(request);
            return ResponseEntity.ok(ApiResponse.success("发布SDK版本成功", dto));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "发布失败：" + e.getMessage()));
        }
```

`SdkVersionServiceImpl.publishVersion`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:18`；方法体共 1 行）：

```java
        return null;
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：SdkVersionController.publishVersion:38 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择待确认；SdkVersionController.publishVersion:38 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（SdkVersionServiceImpl.publishVersion），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 71. `GET /api/v1/sdk/versions/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/v1/sdk/versions/{id}`（Controller：`SdkVersionController.getVersionById`，`src/main/java/com/petshop/controller/api/SdkVersionController.java:47`；方法头行 `48`）
- **模块/用途**：`open-api`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<SdkVersionDTO>>`

**主要调用链**

- `SdkVersionController.getVersionById`（`src/main/java/com/petshop/controller/api/SdkVersionController.java:48`）
  - `SdkVersionServiceImpl.getVersionById`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:24`）
  - `SdkVersionServiceImpl.getVersionById`（`src/main/java/com/petshop/service/impl/SdkVersionServiceImpl.java:24`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`SdkVersionController.getVersionById` → `SdkVersionServiceImpl.getVersionById` [遗留核心业务]（SdkVersionController:49）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SdkVersionServiceImpl.getVersionById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `dto == null` 时 → `return ResponseEntity.status(404); .body(ApiResponse.error(404, "SDK版本不存在"))`（SdkVersionController.getVersionById:50）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `SdkVersionController.getVersionById:50` `dto == null` → `return ResponseEntity.status(404); .body(ApiResponse.error(404, "SDK版本不存在"))`
- **异常触发条件**：
  - `SdkVersionController.getVersionById:51` 错误返回：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "SDK版本不存在"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 51 行）：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "SDK版本不存在"));`
  - Controller 返回（第 54 行）：`return ResponseEntity.ok(ApiResponse.success("语言参数不能为空", dto));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        SdkVersionDTO dto = sdkVersionService.getVersionById(id);
        if (dto == null) {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404, "SDK版本不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success("语言参数不能为空", dto));
```

`SdkVersionServiceImpl.getVersionById`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:24`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：SdkVersionController.getVersionById:49 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择待确认；SdkVersionController.getVersionById:49 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（SdkVersionServiceImpl.getVersionById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 72. `GET /api/v1/sdk/versions/latest` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/v1/sdk/versions/latest`（Controller：`SdkVersionController.getLatestVersion`，`src/main/java/com/petshop/controller/api/SdkVersionController.java:57`；方法头行 `58`）
- **模块/用途**：`open-api`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<SdkVersionDTO>>`

**主要调用链**

- `SdkVersionController.getLatestVersion`（`src/main/java/com/petshop/controller/api/SdkVersionController.java:58`）
  - `SdkVersionServiceImpl.getLatestVersion`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:29`）
  - `SdkVersionServiceImpl.getLatestVersion`（`src/main/java/com/petshop/service/impl/SdkVersionServiceImpl.java:29`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`SdkVersionController.getLatestVersion` → `SdkVersionServiceImpl.getLatestVersion` [遗留核心业务]（SdkVersionController:64）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SdkVersionServiceImpl.getLatestVersion`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `language == null || language.isBlank()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400))`（SdkVersionController.getLatestVersion:59）；当 `dto == null` 时 → `return ResponseEntity.status(404); .body(ApiResponse.error(404, "未找到该语言的SDK版本"))`（SdkVersionController.getLatestVersion:65）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `SdkVersionController.getLatestVersion:59` `language == null || language.isBlank()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400))`
  - [拒绝/异常] `SdkVersionController.getLatestVersion:65` `dto == null` → `return ResponseEntity.status(404); .body(ApiResponse.error(404, "未找到该语言的SDK版本"))`
- **异常触发条件**：
  - `SdkVersionController.getLatestVersion:60` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400));`
  - `SdkVersionController.getLatestVersion:66` 错误返回：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "未找到该语言的SDK版本"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 60 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400));`
  - Controller 返回（第 66 行）：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "未找到该语言的SDK版本"));`
  - Controller 返回（第 69 行）：`return ResponseEntity.ok(ApiResponse.success("语言参数不能为空", dto));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        if (language == null || language.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400));
        }

        SdkVersionDTO dto = sdkVersionService.getLatestVersion(language);
        if (dto == null) {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404, "未找到该语言的SDK版本"));
        }
        return ResponseEntity.ok(ApiResponse.success("语言参数不能为空", dto));
```

`SdkVersionServiceImpl.getLatestVersion`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:29`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：SdkVersionController.getLatestVersion:64 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择待确认；SdkVersionController.getLatestVersion:64 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择…
  - 调用链服务方法为占位/桩实现（SdkVersionServiceImpl.getLatestVersion），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 73. `GET /api/v1/sdk/versions/language/{language}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/v1/sdk/versions/language/{language}`（Controller：`SdkVersionController.getVersionsByLanguage`，`src/main/java/com/petshop/controller/api/SdkVersionController.java:72`；方法头行 `73`）
- **模块/用途**：`open-api`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<SdkVersionDTO>>>`

**主要调用链**

- `SdkVersionController.getVersionsByLanguage`（`src/main/java/com/petshop/controller/api/SdkVersionController.java:73`）
  - `SdkVersionServiceImpl.getVersionsByLanguage`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:34`）
  - `SdkVersionServiceImpl.getVersionsByLanguage`（`src/main/java/com/petshop/service/impl/SdkVersionServiceImpl.java:34`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`SdkVersionController.getVersionsByLanguage` → `SdkVersionServiceImpl.getVersionsByLanguage` [遗留核心业务]（SdkVersionController:79）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SdkVersionServiceImpl.getVersionsByLanguage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `language == null || language.isBlank()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400))`（SdkVersionController.getVersionsByLanguage:74）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `SdkVersionController.getVersionsByLanguage:74` `language == null || language.isBlank()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400))`
- **异常触发条件**：
  - `SdkVersionController.getVersionsByLanguage:75` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 75 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400));`
  - Controller 返回（第 80 行）：`return ResponseEntity.ok(ApiResponse.success(versions));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        if (language == null || language.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400));
        }

        List<SdkVersionDTO> versions = sdkVersionService.getVersionsByLanguage(language);
        return ResponseEntity.ok(ApiResponse.success(versions));
```

`SdkVersionServiceImpl.getVersionsByLanguage`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:34`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：SdkVersionController.getVersionsByLanguage:79 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择待确认；SdkVersionController.getVersionsByLanguage:79 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已…
  - 调用链服务方法为占位/桩实现（SdkVersionServiceImpl.getVersionsByLanguage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 74. `POST /api/v1/sdk/versions/{id}/download` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/v1/sdk/versions/{id}/download`（Controller：`SdkVersionController.recordDownload`，`src/main/java/com/petshop/controller/api/SdkVersionController.java:83`；方法头行 `84`）
- **模块/用途**：`open-api`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `SdkVersionController.recordDownload`（`src/main/java/com/petshop/controller/api/SdkVersionController.java:84`）
  - `SdkVersionServiceImpl.incrementDownloadCount`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:39`）
  - `SdkVersionServiceImpl.incrementDownloadCount`（`src/main/java/com/petshop/service/impl/SdkVersionServiceImpl.java:39`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`SdkVersionController.recordDownload` → `SdkVersionServiceImpl.incrementDownloadCount` [遗留核心业务]（SdkVersionController:85）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SdkVersionServiceImpl.incrementDownloadCount`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `SdkVersionController.recordDownload:86` `result` → `return ResponseEntity.ok(ApiResponse.success("记录下载成功", true))`
  - [分支] `SdkVersionController.recordDownload:88` `else（前面条件均不满足）` → `return ResponseEntity.status(404)`
- **异常触发条件**：
  - `SdkVersionController.recordDownload:89` 错误返回：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "SDK版本不存在"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 87 行）：`return ResponseEntity.ok(ApiResponse.success("记录下载成功", true));`
  - Controller 返回（第 89 行）：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "SDK版本不存在"));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = sdkVersionService.incrementDownloadCount(id);
        if (result) {
            return ResponseEntity.ok(ApiResponse.success("记录下载成功", true));
        } else {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404, "SDK版本不存在"));
        }
```

`SdkVersionServiceImpl.incrementDownloadCount`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:39`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：SdkVersionController.recordDownload:85 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择待确认；SdkVersionController.recordDownload:85 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（SdkVersionServiceImpl.incrementDownloadCount），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 75. `PUT /api/v1/sdk/versions/{id}/latest` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/v1/sdk/versions/{id}/latest`（Controller：`SdkVersionController.markAsLatest`，`src/main/java/com/petshop/controller/api/SdkVersionController.java:94`；方法头行 `95`）
- **模块/用途**：`open-api`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `SdkVersionController.markAsLatest`（`src/main/java/com/petshop/controller/api/SdkVersionController.java:95`）
  - `SdkVersionServiceImpl.markAsLatest`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:44`）
  - `SdkVersionServiceImpl.markAsLatest`（`src/main/java/com/petshop/service/impl/SdkVersionServiceImpl.java:44`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`SdkVersionController.markAsLatest` → `SdkVersionServiceImpl.markAsLatest` [遗留核心业务]（SdkVersionController:104）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SdkVersionServiceImpl.markAsLatest`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `language == null || language.isBlank()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "语言参数不能为空"))`（SdkVersionController.markAsLatest:99）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `SdkVersionController.markAsLatest:99` `language == null || language.isBlank()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "语言参数不能为空"))`
  - [分支] `SdkVersionController.markAsLatest:105` `result` → `return ResponseEntity.ok(ApiResponse.success("标记为最新版本成功", true))`
  - [分支] `SdkVersionController.markAsLatest:107` `else（前面条件均不满足）` → `return ResponseEntity.status(404)`
- **异常触发条件**：
  - `SdkVersionController.markAsLatest:100` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "语言参数不能为空"));`
  - `SdkVersionController.markAsLatest:108` 错误返回：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "SDK版本不存在或语言不匹配"));`
  - `SdkVersionController.markAsLatest:113` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "标记失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 100 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "语言参数不能为空"));`
  - Controller 返回（第 106 行）：`return ResponseEntity.ok(ApiResponse.success("标记为最新版本成功", true));`
  - Controller 返回（第 108 行）：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "SDK版本不存在或语言不匹配"));`
  - Controller 返回（第 113 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "标记失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            if (language == null || language.isBlank()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "语言参数不能为空"));
            }

            boolean result = sdkVersionService.markAsLatest(language, id);
            if (result) {
                return ResponseEntity.ok(ApiResponse.success("标记为最新版本成功", true));
            } else {
                return ResponseEntity.status(404)
                        .body(ApiResponse.error(404, "SDK版本不存在或语言不匹配"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "标记失败：" + e.getMessage()));
        }
```

`SdkVersionServiceImpl.markAsLatest`（`src/main/java/com/petshop/service/api/impl/SdkVersionServiceImpl.java:44`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：SdkVersionController.markAsLatest:104 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择待确认；SdkVersionController.markAsLatest:104 接收者 sdkVersionService 静态匹配到多个实现类：SdkVersionServiceImpl, SdkVersionServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（SdkVersionServiceImpl.markAsLatest），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 76. `POST /api/v1/webhooks/subscriptions` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/v1/webhooks/subscriptions`（Controller：`WebhookController.createSubscription`，`src/main/java/com/petshop/controller/api/WebhookController.java:29`；方法头行 `30`）
- **模块/用途**：`open-api`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<WebhookSubscription>>`

**主要调用链**

- `WebhookController.createSubscription`（`src/main/java/com/petshop/controller/api/WebhookController.java:30`）
  - `WebhookSubscriptionServiceImpl.createSubscription`（`src/main/java/com/petshop/service/api/impl/WebhookSubscriptionServiceImpl.java:19`）
  - `WebhookSubscriptionServiceImpl.createSubscription`（`src/main/java/com/petshop/service/impl/WebhookSubscriptionServiceImpl.java:19`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`WebhookController.createSubscription` → `WebhookSubscriptionServiceImpl.createSubscription` [遗留核心业务]（WebhookController:33）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WebhookSubscriptionServiceImpl.createSubscription`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `WebhookController.createSubscription:37` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "创建失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 34 行）：`return ResponseEntity.ok(ApiResponse.success("创建Webhook订阅成功", subscription));`
  - Controller 返回（第 37 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "创建失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            WebhookSubscription subscription = webhookSubscriptionService.createSubscription(request);
            return ResponseEntity.ok(ApiResponse.success("创建Webhook订阅成功", subscription));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "创建失败：" + e.getMessage()));
        }
```

`WebhookSubscriptionServiceImpl.createSubscription`（`src/main/java/com/petshop/service/api/impl/WebhookSubscriptionServiceImpl.java:19`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：WebhookController.createSubscription:33 接收者 webhookSubscriptionService 静态匹配到多个实现类：WebhookSubscriptionServiceImpl, WebhookSubscriptionServiceImpl；已全部展开，运行时选择待确认；WebhookController.createSubscription:33 接收者 webhookSubscriptionService 静态匹配到多个实现类：WebhookSubscriptionSer…
  - 调用链服务方法为占位/桩实现（WebhookSubscriptionServiceImpl.createSubscription），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 77. `GET /api/v1/webhooks/subscriptions` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/v1/webhooks/subscriptions`（Controller：`WebhookController.getSubscriptions`，`src/main/java/com/petshop/controller/api/WebhookController.java:42`；方法头行 `43`）
- **模块/用途**：`open-api`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<WebhookSubscription>>>`

**主要调用链**

- `WebhookController.getSubscriptions`（`src/main/java/com/petshop/controller/api/WebhookController.java:43`）
  - `WebhookSubscriptionServiceImpl.getSubscriptionsByAppId`（`src/main/java/com/petshop/service/api/impl/WebhookSubscriptionServiceImpl.java:29`）
  - `WebhookSubscriptionServiceImpl.getSubscriptionsByAppId`（`src/main/java/com/petshop/service/impl/WebhookSubscriptionServiceImpl.java:44`） — 已展开（见前）
  - `WebhookSubscriptionServiceImpl.getSubscriptionsByEventType`（`src/main/java/com/petshop/service/api/impl/WebhookSubscriptionServiceImpl.java:34`）
  - `WebhookSubscriptionServiceImpl.getSubscriptionsByEventType`（`src/main/java/com/petshop/service/impl/WebhookSubscriptionServiceImpl.java:39`） — 已展开（见前）
  - `BaseMapper.selectPage` **[READ]** 表 `webhook_subscription`；条件：`Wrapper/条件对象：pageObj, queryWrapper`（来源 `src/main/java/com/petshop/service/api/impl/WebhookSubscriptionServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/api/WebhookController.java:43）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`webhook_subscription`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`WebhookController.getSubscriptions` → `WebhookSubscriptionServiceImpl.getSubscriptionsByAppId` [遗留核心业务]（WebhookController:52）；`WebhookController.getSubscriptions` → `WebhookSubscriptionServiceImpl.getSubscriptionsByEventType` [遗留核心业务]（WebhookController:54）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WebhookSubscriptionServiceImpl.getSubscriptionsByAppId`、`WebhookSubscriptionServiceImpl.getSubscriptionsByEventType`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 真实查询条件：`BaseMapper.selectPage` 查 `webhook_subscription`：Wrapper/条件对象：pageObj, queryWrapper；Wrapper: queryWrapper..orderByDesc(WebhookSubscription::getCreatedAt)。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `WebhookController.getSubscriptions:51` `appId != null` → `subscriptions = webhookSubscriptionService.getSubscriptionsByAppId(appId)`
  - [分支] `WebhookController.getSubscriptions:53` `eventType != null` → `subscriptions = webhookSubscriptionService.getSubscriptionsByEventType(eventType)`
  - [分支] `WebhookController.getSubscriptions:55` `else（前面条件均不满足）` → `LambdaQueryWrapper<WebhookSubscription> queryWrapper = new LambdaQueryWrapper<>(); queryWrapper.orderByDesc(WebhookSubscription::getCreatedAt)`
- **异常触发条件**：
  - `WebhookController.getSubscriptions:67` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "获取失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 64 行）：`return ResponseEntity.ok(ApiResponse.success(subscriptions));`
  - Controller 返回（第 67 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "获取失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<WebhookSubscription> subscriptions;

            if (appId != null) {
                subscriptions = webhookSubscriptionService.getSubscriptionsByAppId(appId);
            } else if (eventType != null) {
                subscriptions = webhookSubscriptionService.getSubscriptionsByEventType(eventType);
            } else {
                LambdaQueryWrapper<WebhookSubscription> queryWrapper = new LambdaQueryWrapper<>();
                queryWrapper.orderByDesc(WebhookSubscription::getCreatedAt);

                Page<WebhookSubscription> pageObj = new Page<>(page, size);
                Page<WebhookSubscription> result = webhookSubscriptionService.page(pageObj, queryWrapper);
                subscriptions = result.getRecords();
            }

            return ResponseEntity.ok(ApiResponse.success(subscriptions));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取失败：" + e.getMessage()));
        }
```

`WebhookSubscriptionServiceImpl.getSubscriptionsByAppId`（`src/main/java/com/petshop/service/api/impl/WebhookSubscriptionServiceImpl.java:29`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 4 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：WebhookController.getSubscriptions:52 接收者 webhookSubscriptionService 静态匹配到多个实现类：WebhookSubscriptionServiceImpl, WebhookSubscriptionServiceImpl；已全部展开，运行时选择待确认；WebhookController.getSubscriptions:52 接收者 webhookSubscriptionService 静态匹配到多个实现类：WebhookSubscriptionService…

### 78. `GET /api/v1/webhooks/subscriptions/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/v1/webhooks/subscriptions/{id}`（Controller：`WebhookController.getSubscriptionById`，`src/main/java/com/petshop/controller/api/WebhookController.java:72`；方法头行 `73`）
- **模块/用途**：`open-api`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<WebhookSubscription>>`

**主要调用链**

- `WebhookController.getSubscriptionById`（`src/main/java/com/petshop/controller/api/WebhookController.java:73`）
  - `BaseMapper.selectById` **[READ]** 表 `webhook_subscription`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/api/impl/WebhookSubscriptionServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/api/WebhookController.java:73）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`webhook_subscription`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`BaseMapper.selectById` 查 `webhook_subscription`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `subscription == null` 时 → `return ResponseEntity.status(404); .body(ApiResponse.error(404, "Webhook订阅不存在"))`（WebhookController.getSubscriptionById:75）。
- **关键分支条件**：
  - [拒绝/异常] `WebhookController.getSubscriptionById:75` `subscription == null` → `return ResponseEntity.status(404); .body(ApiResponse.error(404, "Webhook订阅不存在"))`
- **异常触发条件**：
  - `WebhookController.getSubscriptionById:76` 错误返回：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "Webhook订阅不存在"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 76 行）：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "Webhook订阅不存在"));`
  - Controller 返回（第 79 行）：`return ResponseEntity.ok(ApiResponse.success(subscription));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        WebhookSubscription subscription = webhookSubscriptionService.getById(id);
        if (subscription == null) {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404, "Webhook订阅不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(subscription));
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 79. `DELETE /api/v1/webhooks/subscriptions/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`DELETE /api/v1/webhooks/subscriptions/{id}`（Controller：`WebhookController.deleteSubscription`，`src/main/java/com/petshop/controller/api/WebhookController.java:82`；方法头行 `83`）
- **模块/用途**：`open-api`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `WebhookController.deleteSubscription`（`src/main/java/com/petshop/controller/api/WebhookController.java:83`）
  - `WebhookSubscriptionServiceImpl.deleteSubscription`（`src/main/java/com/petshop/service/api/impl/WebhookSubscriptionServiceImpl.java:39`）
  - `WebhookSubscriptionServiceImpl.deleteSubscription`（`src/main/java/com/petshop/service/impl/WebhookSubscriptionServiceImpl.java:49`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`WebhookController.deleteSubscription` → `WebhookSubscriptionServiceImpl.deleteSubscription` [遗留核心业务]（WebhookController:85）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WebhookSubscriptionServiceImpl.deleteSubscription`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `WebhookController.deleteSubscription:86` `result` → `return ResponseEntity.ok(ApiResponse.success("删除Webhook订阅成功", true))`
  - [分支] `WebhookController.deleteSubscription:88` `else（前面条件均不满足）` → `return ResponseEntity.status(404)`
- **异常触发条件**：
  - `WebhookController.deleteSubscription:89` 错误返回：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "Webhook订阅不存在"));`
  - `WebhookController.deleteSubscription:94` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "删除失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 87 行）：`return ResponseEntity.ok(ApiResponse.success("删除Webhook订阅成功", true));`
  - Controller 返回（第 89 行）：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "Webhook订阅不存在"));`
  - Controller 返回（第 94 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "删除失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            boolean result = webhookSubscriptionService.deleteSubscription(id);
            if (result) {
                return ResponseEntity.ok(ApiResponse.success("删除Webhook订阅成功", true));
            } else {
                return ResponseEntity.status(404)
                        .body(ApiResponse.error(404, "Webhook订阅不存在"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "删除失败：" + e.getMessage()));
        }
```

`WebhookSubscriptionServiceImpl.deleteSubscription`（`src/main/java/com/petshop/service/api/impl/WebhookSubscriptionServiceImpl.java:39`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：WebhookController.deleteSubscription:85 接收者 webhookSubscriptionService 静态匹配到多个实现类：WebhookSubscriptionServiceImpl, WebhookSubscriptionServiceImpl；已全部展开，运行时选择待确认；WebhookController.deleteSubscription:85 接收者 webhookSubscriptionService 静态匹配到多个实现类：WebhookSubscriptionSer…
  - 调用链服务方法为占位/桩实现（WebhookSubscriptionServiceImpl.deleteSubscription），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 80. `GET /api/v1/webhooks/events` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/v1/webhooks/events`（Controller：`WebhookController.getEvents`，`src/main/java/com/petshop/controller/api/WebhookController.java:99`；方法头行 `100`）
- **模块/用途**：`open-api`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<WebhookEvent>>>`

**主要调用链**

- `WebhookController.getEvents`（`src/main/java/com/petshop/controller/api/WebhookController.java:100`）
  - `BaseMapper.selectPage` **[READ]** 表 `webhook_event`；条件：`Wrapper/条件对象：pageObj, queryWrapper`（来源 `src/main/java/com/petshop/service/api/impl/WebhookEventServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/api/WebhookController.java:100）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`webhook_event`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`BaseMapper.selectPage` 查 `webhook_event`：Wrapper/条件对象：pageObj, queryWrapper；Wrapper: queryWrapper..eq(WebhookEvent::getSubscriptionId, subscriptionId)；queryWrapper..eq(WebhookEvent::getStatus, status)；queryWrap…。
- **关键分支条件**：
  - [分支] `WebhookController.getEvents:108` `subscriptionId != null` → `queryWrapper.eq(WebhookEvent::getSubscriptionId, subscriptionId)`
  - [分支] `WebhookController.getEvents:111` `status != null` → `queryWrapper.eq(WebhookEvent::getStatus, status)`
- **异常触发条件**：
  - `WebhookController.getEvents:123` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "获取失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 120 行）：`return ResponseEntity.ok(ApiResponse.success(result.getRecords()));`
  - Controller 返回（第 123 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "获取失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            LambdaQueryWrapper<WebhookEvent> queryWrapper = new LambdaQueryWrapper<>();

            if (subscriptionId != null) {
                queryWrapper.eq(WebhookEvent::getSubscriptionId, subscriptionId);
            }
            if (status != null) {
                queryWrapper.eq(WebhookEvent::getStatus, status);
            }

            queryWrapper.orderByDesc(WebhookEvent::getCreatedAt);

            Page<WebhookEvent> pageObj = new Page<>(page, size);
            Page<WebhookEvent> result = webhookEventService.page(pageObj, queryWrapper);

            return ResponseEntity.ok(ApiResponse.success(result.getRecords()));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 81. `GET /api/v1/webhooks/events/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/v1/webhooks/events/{id}`（Controller：`WebhookController.getEventById`，`src/main/java/com/petshop/controller/api/WebhookController.java:128`；方法头行 `129`）
- **模块/用途**：`open-api`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<WebhookEvent>>`

**主要调用链**

- `WebhookController.getEventById`（`src/main/java/com/petshop/controller/api/WebhookController.java:129`）
  - `BaseMapper.selectById` **[READ]** 表 `webhook_event`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/api/impl/WebhookEventServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/api/WebhookController.java:129）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`webhook_event`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`BaseMapper.selectById` 查 `webhook_event`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `event == null` 时 → `return ResponseEntity.status(404); .body(ApiResponse.error(404, "Webhook事件不存在"))`（WebhookController.getEventById:131）。
- **关键分支条件**：
  - [拒绝/异常] `WebhookController.getEventById:131` `event == null` → `return ResponseEntity.status(404); .body(ApiResponse.error(404, "Webhook事件不存在"))`
- **异常触发条件**：
  - `WebhookController.getEventById:132` 错误返回：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "Webhook事件不存在"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 132 行）：`return ResponseEntity.status(404) .body(ApiResponse.error(404, "Webhook事件不存在"));`
  - Controller 返回（第 135 行）：`return ResponseEntity.ok(ApiResponse.success("Webhook事件不存在", event));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        WebhookEvent event = webhookEventService.getById(id);
        if (event == null) {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404, "Webhook事件不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success("Webhook事件不存在", event));
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 82. `POST /api/v1/webhooks/events/{id}/retry` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/v1/webhooks/events/{id}/retry`（Controller：`WebhookController.retryEvent`，`src/main/java/com/petshop/controller/api/WebhookController.java:138`；方法头行 `139`）
- **模块/用途**：`open-api`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `WebhookController.retryEvent`（`src/main/java/com/petshop/controller/api/WebhookController.java:139`）
  - `BaseMapper.selectById` **[READ]** 表 `webhook_event`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/api/impl/WebhookEventServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/api/WebhookController.java:139）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `WebhookSubscriptionServiceImpl.sendWebhook`（`src/main/java/com/petshop/service/impl/WebhookSubscriptionServiceImpl.java:29`）
  - `BaseMapper.updateById` **[UPDATE]** 表 `webhook_event`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/controller/api/WebhookController.java:139（BaseMapper 内置方法）`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `webhook_event`（`BaseMapper.updateById`，字段：status、updatedAt）
- **关联数据表**：`webhook_event`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`WebhookController.retryEvent` → `WebhookSubscriptionServiceImpl.sendWebhook` [遗留核心业务]（WebhookController:147）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WebhookSubscriptionServiceImpl.sendWebhook`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 写入/修改规则：修改 `webhook_event`：可写字段/赋值 [status、updatedAt]（WebhookController.retryEvent 内变量 `event` 的 setter）；`BaseMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `event == null` 时 → `return ResponseEntity.status(404); .body(ApiResponse.error(404))`（WebhookController.retryEvent:142）。
  - 处理分支规则：当 `success` 时 → `event.setUpdatedAt(java.time.LocalDateTime.now()); return ResponseEntity.ok(ApiResponse.success("Webhook重试成功", true))`（WebhookController.retryEvent:149）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `WebhookController.retryEvent:142` `event == null` → `return ResponseEntity.status(404); .body(ApiResponse.error(404))`
  - [分支] `WebhookController.retryEvent:149` `success` → `event.setUpdatedAt(java.time.LocalDateTime.now()); return ResponseEntity.ok(ApiResponse.success("Webhook重试成功", true))`
  - [分支] `WebhookController.retryEvent:155` `else（前面条件均不满足）` → `return ResponseEntity.status(500)`
- **异常触发条件**：
  - `WebhookController.retryEvent:143` 错误返回：`return ResponseEntity.status(404) .body(ApiResponse.error(404));`
  - `WebhookController.retryEvent:156` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "Webhook重试失败"));`
  - `WebhookController.retryEvent:161` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "重试失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `WebhookController.retryEvent:152` → `BaseMapper.updateById` **UPDATE** `webhook_event`；字段：status、updatedAt（WebhookController.retryEvent 内变量 `event` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`BaseMapper.selectById`→`webhook_event`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`webhook_event` 先读后写（`BaseMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 143 行）：`return ResponseEntity.status(404) .body(ApiResponse.error(404));`
  - Controller 返回（第 154 行）：`return ResponseEntity.ok(ApiResponse.success("Webhook重试成功", true));`
  - Controller 返回（第 156 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "Webhook重试失败"));`
  - Controller 返回（第 161 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "重试失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            WebhookEvent event = webhookEventService.getById(id);
            if (event == null) {
                return ResponseEntity.status(404)
                        .body(ApiResponse.error(404));
            }

            boolean success = webhookSubscriptionService.sendWebhook(event);

            if (success) {
                event.setStatus("success");
                event.setUpdatedAt(java.time.LocalDateTime.now());
                webhookEventService.updateById(event);

                return ResponseEntity.ok(ApiResponse.success("Webhook重试成功", true));
            } else {
                return ResponseEntity.status(500)
                        .body(ApiResponse.error(500, "Webhook重试失败"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "重试失败：" + e.getMessage()));
        }
```

`WebhookSubscriptionServiceImpl.sendWebhook`（`src/main/java/com/petshop/service/impl/WebhookSubscriptionServiceImpl.java:29`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：WebhookController.retryEvent:147 接收者 webhookSubscriptionService 静态匹配到多个实现类：WebhookSubscriptionServiceImpl, WebhookSubscriptionServiceImpl；已全部展开，运行时选择待确认
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 83. `POST /api/v1/webhooks/retry-failed` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/v1/webhooks/retry-failed`（Controller：`WebhookController.retryFailedWebhooks`，`src/main/java/com/petshop/controller/api/WebhookController.java:166`；方法头行 `167`）
- **模块/用途**：`open-api`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `WebhookController.retryFailedWebhooks`（`src/main/java/com/petshop/controller/api/WebhookController.java:167`）
  - `WebhookSubscriptionServiceImpl.retryFailedWebhooks`（`src/main/java/com/petshop/service/impl/WebhookSubscriptionServiceImpl.java:34`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`WebhookController.retryFailedWebhooks` → `WebhookSubscriptionServiceImpl.retryFailedWebhooks` [遗留核心业务]（WebhookController:169）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WebhookSubscriptionServiceImpl.retryFailedWebhooks`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `WebhookController.retryFailedWebhooks:173` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "重试失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 170 行）：`return ResponseEntity.ok(ApiResponse.success("重试失败的Webhook成功", true));`
  - Controller 返回（第 173 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "重试失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            webhookSubscriptionService.retryFailedWebhooks();
            return ResponseEntity.ok(ApiResponse.success("重试失败的Webhook成功", true));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "重试失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：WebhookController.retryFailedWebhooks:169 接收者 webhookSubscriptionService 静态匹配到多个实现类：WebhookSubscriptionServiceImpl, WebhookSubscriptionServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（WebhookSubscriptionServiceImpl.retryFailedWebhooks），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 84. `POST /api/v1/webhooks/trigger` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/v1/webhooks/trigger`（Controller：`WebhookController.triggerEvent`，`src/main/java/com/petshop/controller/api/WebhookController.java:178`；方法头行 `179`）
- **模块/用途**：`open-api`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `WebhookController.triggerEvent`（`src/main/java/com/petshop/controller/api/WebhookController.java:179`）
  - `WebhookSubscriptionServiceImpl.triggerEvent`（`src/main/java/com/petshop/service/impl/WebhookSubscriptionServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`WebhookController.triggerEvent` → `WebhookSubscriptionServiceImpl.triggerEvent` [遗留核心业务]（WebhookController:183）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WebhookSubscriptionServiceImpl.triggerEvent`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `WebhookController.triggerEvent:187` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "触发失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 184 行）：`return ResponseEntity.ok(ApiResponse.success("触发Webhook事件成功", true));`
  - Controller 返回（第 187 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "触发失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            webhookSubscriptionService.triggerEvent(eventType, eventData);
            return ResponseEntity.ok(ApiResponse.success("触发Webhook事件成功", true));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "触发失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：WebhookController.triggerEvent:183 接收者 webhookSubscriptionService 静态匹配到多个实现类：WebhookSubscriptionServiceImpl, WebhookSubscriptionServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（WebhookSubscriptionServiceImpl.triggerEvent），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。