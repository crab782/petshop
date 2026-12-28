# currency-i18n-region-operations（币种/国际化/区域/运营）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/currency-i18n-region-operations-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

## 1. 范围与口径

- 本模块接口数：**57**（来自接口清单；相同 URL 不同 Method 分行；多路径映射分行）。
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
| Controller 数 | 4 |
| 接口数 | 57 |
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
| 1 | `POST /api/v1/currency/rate` | `CurrencyController.updateExchangeRate` | CurrencyController.updateExchangeRate → CurrencyServiceImpl.updateRate | — | — | — | 1 |
| 2 | `POST /api/v1/currency/convert` | `CurrencyController.convertCurrency` | CurrencyController.convertCurrency → CurrencyServiceImpl.convert → CurrencyServiceImpl.getRate → 等 4 个方法 | — | — | — | 1 |
| 3 | `GET /api/v1/currency/list` | `CurrencyController.getSupportedCurrencies` | CurrencyController.getSupportedCurrencies → CurrencyServiceImpl.getSupportedCurrencies | — | — | — | 1 |
| 4 | `GET /api/v1/currency/rate/{from}/{to}` | `CurrencyController.getLatestRate` | CurrencyController.getLatestRate → CurrencyServiceImpl.getRate → CurrencyServiceImpl.getCurrencyConfig | — | — | — | 1 |
| 5 | `GET /api/v1/currency/base` | `CurrencyController.getBaseCurrency` | CurrencyController.getBaseCurrency → CurrencyServiceImpl.getBaseCurrency | — | — | — | 1 |
| 6 | `GET /api/v1/currency/history/{from}/{to}` | `CurrencyController.getRateHistory` | CurrencyController.getRateHistory → CurrencyServiceImpl.getRateHistory | — | — | — | 1 |
| 7 | `POST /api/v1/currency/auto-update` | `CurrencyController.autoUpdateRates` | CurrencyController.autoUpdateRates → CurrencyServiceImpl.autoUpdateRates | — | — | — | 1 |
| 8 | `GET /api/v1/currency/config/{currencyCode}` | `CurrencyController.getCurrencyConfig` | CurrencyController.getCurrencyConfig → CurrencyServiceImpl.getCurrencyConfig | — | — | — | 1 |
| 9 | `GET /api/v1/currency/region/{regionCode}` | `CurrencyController.getRegionDefaultCurrency` | CurrencyController.getRegionDefaultCurrency → CurrencyServiceImpl.getRegionDefaultCurrency | — | — | — | 1 |
| 10 | `POST /api/v1/i18n/language/switch` | `LanguageController.switchLanguage` | LanguageController.switchLanguage → LanguageServiceImpl.switchLanguage → LanguageServiceImpl.updateUserLanguage | — | — | — | 1 |
| 11 | `GET /api/v1/i18n/languages` | `LanguageController.getSupportedLanguages` | LanguageController.getSupportedLanguages → LanguageServiceImpl.getSupportedLanguages | — | — | — | 1 |
| 12 | `POST /api/v1/i18n/translate` | `LanguageController.translateContent` | LanguageController.translateContent → LanguageServiceImpl.translateContent | — | — | — | 1 |
| 13 | `GET /api/v1/i18n/config/{code}` | `LanguageController.getLanguageConfig` | LanguageController.getLanguageConfig → LanguageServiceImpl.getLanguageConfig | — | — | — | 1 |
| 14 | `GET /api/v1/i18n/language/default` | `LanguageController.getDefaultLanguage` | LanguageController.getDefaultLanguage → LanguageServiceImpl.getDefaultLanguage | — | — | — | 1 |
| 15 | `GET /api/v1/i18n/language/check/{code}` | `LanguageController.checkLanguageSupport` | LanguageController.checkLanguageSupport → LanguageServiceImpl.isLanguageSupported | — | — | — | 1 |
| 16 | `GET /api/v1/i18n/resources/{code}` | `LanguageController.getLanguageResources` | LanguageController.getLanguageResources → LanguageServiceImpl.getLanguageResources | — | — | — | 1 |
| 17 | `GET /api/admin/operations/merchant-stats/dashboard` | `MerchantStatsController.getDashboard` | MerchantStatsController.getDashboard → MerchantStatsServiceImpl.getDashboardStats | — | — | — | 1 |
| 18 | `GET /api/admin/operations/merchant-stats/revenue` | `MerchantStatsController.getRevenueStats` | MerchantStatsController.getRevenueStats → MerchantStatsServiceImpl.getRevenueStats | — | — | — | 1 |
| 19 | `GET /api/admin/operations/merchant-stats/appointments` | `MerchantStatsController.getAppointmentStats` | MerchantStatsController.getAppointmentStats → MerchantStatsServiceImpl.getAppointmentStats | — | — | — | 1 |
| 20 | `GET /api/admin/operations/merchant-stats/revenue/export` | `MerchantStatsController.getRevenueStatsForExport` | MerchantStatsController.getRevenueStatsForExport → MerchantStatsServiceImpl.getRevenueStatsForExport | — | — | — | 1 |
| 21 | `GET /api/admin/operations/merchant-stats/appointments/export` | `MerchantStatsController.getAppointmentStatsForExport` | MerchantStatsController.getAppointmentStatsForExport → MerchantStatsServiceImpl.getAppointmentStatsForExport | — | — | — | 1 |
| 22 | `GET /api/admin/operations/merchant-stats/reviews/recent` | `MerchantStatsController.getRecentReviews` | MerchantStatsController.getRecentReviews → MerchantStatsServiceImpl.getRecentReviews | — | — | — | 1 |
| 23 | `GET /api/admin/operations/merchant-stats/appointments/recent` | `MerchantStatsController.getRecentAppointments` | MerchantStatsController.getRecentAppointments → MerchantStatsServiceImpl.getRecentAppointments | — | — | — | 1 |
| 24 | `GET /api/admin/operations/merchant-stats/orders/recent` | `MerchantStatsController.getRecentOrders` | MerchantStatsController.getRecentOrders → MerchantStatsServiceImpl.getRecentOrders | — | — | — | 1 |
| 25 | `GET /api/admin/operations/merchant-stats/products` | `MerchantStatsController.getProductStats` | MerchantStatsController.getProductStats → MerchantStatsServiceImpl.getProductStats | — | — | — | 1 |
| 26 | `GET /api/admin/operations/merchant-stats/services` | `MerchantStatsController.getServiceStats` | MerchantStatsController.getServiceStats → MerchantStatsServiceImpl.getServiceStats | — | — | — | 1 |
| 27 | `GET /api/admin/operations/merchant-stats/reviews` | `MerchantStatsController.getReviewStats` | MerchantStatsController.getReviewStats → MerchantStatsServiceImpl.getReviewStats | — | — | — | 1 |
| 28 | `GET /api/admin/operations/merchant-stats/products/export` | `MerchantStatsController.getProductStatsForExport` | MerchantStatsController.getProductStatsForExport → MerchantStatsServiceImpl.getProductStatsForExport | — | — | — | 1 |
| 29 | `GET /api/admin/operations/merchant-stats/monthly` | `MerchantStatsController.getMonthlyStats` | MerchantStatsController.getMonthlyStats → MerchantStatsServiceImpl.getMonthlyStats | — | — | — | 1 |
| 30 | `GET /api/admin/operations/merchant-stats/yearly` | `MerchantStatsController.getYearlyStats` | MerchantStatsController.getYearlyStats → MerchantStatsServiceImpl.getYearlyStats | — | — | — | 1 |
| 31 | `GET /api/admin/operations/merchant-stats/products/ranking` | `MerchantStatsController.getProductSalesRanking` | MerchantStatsController.getProductSalesRanking → MerchantStatsServiceImpl.getProductSalesRanking | — | — | — | 1 |
| 32 | `GET /api/admin/operations/merchant-stats/services/ranking` | `MerchantStatsController.getServiceBookingRanking` | MerchantStatsController.getServiceBookingRanking → MerchantStatsServiceImpl.getServiceBookingRanking | — | — | — | 1 |
| 33 | `GET /api/admin/operations/merchant-stats/customers` | `MerchantStatsController.getCustomerStats` | MerchantStatsController.getCustomerStats → MerchantStatsServiceImpl.getCustomerStats | — | — | — | 1 |
| 34 | `GET /api/admin/operations/merchant-stats/orders/trend` | `MerchantStatsController.getOrderTrend` | MerchantStatsController.getOrderTrend → MerchantStatsServiceImpl.getOrderTrend | — | — | — | 1 |
| 35 | `GET /api/admin/operations/merchant-stats/revenue/trend` | `MerchantStatsController.getRevenueTrend` | MerchantStatsController.getRevenueTrend → MerchantStatsServiceImpl.getRevenueTrend | — | — | — | 1 |
| 36 | `GET /api/admin/operations/service-dispute/list` | `ServiceDisputeController.getList` | ServiceDisputeController.getList → ServiceDisputeServiceImpl.getServiceDisputePage | — | — | — | 1 |
| 37 | `GET /api/admin/operations/service-dispute/{id}` | `ServiceDisputeController.getDetail` | ServiceDisputeController.getDetail → ServiceDisputeServiceImpl.getServiceDisputeDetail | — | — | — | 1 |
| 38 | `POST /api/admin/operations/service-dispute/create` | `ServiceDisputeController.create` | ServiceDisputeController.create → ServiceDisputeServiceImpl.createServiceDispute | — | — | — | 1 |
| 39 | `PUT /api/admin/operations/service-dispute/update` | `ServiceDisputeController.update` | ServiceDisputeController.update → ServiceDisputeServiceImpl.updateServiceDispute | — | — | — | 1 |
| 40 | `DELETE /api/admin/operations/service-dispute/{id}` | `ServiceDisputeController.delete` | ServiceDisputeController.delete → ServiceDisputeServiceImpl.deleteServiceDispute | — | — | — | 1 |
| 41 | `PUT /api/admin/operations/service-dispute/{id}/accept` | `ServiceDisputeController.accept` | ServiceDisputeController.accept → ServiceDisputeServiceImpl.acceptDispute | — | — | — | 1 |
| 42 | `PUT /api/admin/operations/service-dispute/{id}/handle` | `ServiceDisputeController.handle` | ServiceDisputeController.handle → ServiceDisputeServiceImpl.handleDispute | — | — | — | 1 |
| 43 | `PUT /api/admin/operations/service-dispute/{id}/cancel` | `ServiceDisputeController.cancel` | ServiceDisputeController.cancel → ServiceDisputeServiceImpl.cancelDispute | — | — | — | 1 |
| 44 | `POST /api/admin/operations/service-dispute/process` | `ServiceDisputeController.addProcess` | ServiceDisputeController.addProcess → ServiceDisputeServiceImpl.addProcessRecord | — | — | — | 1 |
| 45 | `GET /api/admin/operations/service-dispute/{id}/process` | `ServiceDisputeController.getProcess` | ServiceDisputeController.getProcess → ServiceDisputeServiceImpl.getProcessRecords | — | — | — | 1 |
| 46 | `GET /api/admin/operations/service-dispute/pending` | `ServiceDisputeController.getPending` | ServiceDisputeController.getPending → ServiceDisputeServiceImpl.getPendingDisputes | — | — | — | 1 |
| 47 | `GET /api/admin/operations/service-dispute/statistics` | `ServiceDisputeController.getStatistics` | ServiceDisputeController.getStatistics → ServiceDisputeServiceImpl.getDisputeStatistics | — | — | — | 1 |
| 48 | `PUT /api/admin/operations/service-dispute/{id}/assign` | `ServiceDisputeController.assignHandler` | ServiceDisputeController.assignHandler → ServiceDisputeServiceImpl.assignHandler | — | — | — | 1 |
| 49 | `PUT /api/admin/operations/service-dispute/{id}/audit` | `ServiceDisputeController.auditDispute` | ServiceDisputeController.auditDispute → ServiceDisputeServiceImpl.auditDispute | — | — | — | 1 |
| 50 | `PUT /api/admin/operations/service-dispute/{id}/mediate` | `ServiceDisputeController.mediateDispute` | ServiceDisputeController.mediateDispute → ServiceDisputeServiceImpl.mediateDispute | — | — | — | 1 |
| 51 | `PUT /api/admin/operations/service-dispute/{id}/arbitrate` | `ServiceDisputeController.arbitrateDispute` | ServiceDisputeController.arbitrateDispute → ServiceDisputeServiceImpl.arbitrateDispute | — | — | — | 1 |
| 52 | `PUT /api/admin/operations/service-dispute/{id}/merchant-response` | `ServiceDisputeController.merchantResponse` | ServiceDisputeController.merchantResponse → ServiceDisputeServiceImpl.merchantResponse | — | — | — | 1 |
| 53 | `PUT /api/admin/operations/service-dispute/{id}/confirm` | `ServiceDisputeController.confirmResult` | ServiceDisputeController.confirmResult → ServiceDisputeServiceImpl.confirmResult | — | — | — | 1 |
| 54 | `PUT /api/admin/operations/service-dispute/{id}/close` | `ServiceDisputeController.closeDispute` | ServiceDisputeController.closeDispute → ServiceDisputeServiceImpl.closeDispute | — | — | — | 1 |
| 55 | `PUT /api/admin/operations/service-dispute/batch-assign` | `ServiceDisputeController.batchAssignHandler` | ServiceDisputeController.batchAssignHandler → ServiceDisputeServiceImpl.batchAssignHandler | — | — | — | 1 |
| 56 | `GET /api/admin/operations/service-dispute/merchant/{merchantId}` | `ServiceDisputeController.getMerchantDisputes` | ServiceDisputeController.getMerchantDisputes → ServiceDisputeServiceImpl.getMerchantDisputes | — | — | — | 1 |
| 57 | `GET /api/admin/operations/service-dispute/user/{userId}` | `ServiceDisputeController.getUserDisputes` | ServiceDisputeController.getUserDisputes → ServiceDisputeServiceImpl.getUserDisputes | — | — | — | 1 |

## 4. 逐接口调用链明细

### 1. `POST /api/v1/currency/rate` — 更新汇率：更新指定货币对的汇率信息

- **接口标识**：`POST /api/v1/currency/rate`（Controller：`CurrencyController.updateExchangeRate`，`src/main/java/com/petshop/controller/CurrencyController.java:32`；方法头行 `34`）
- **模块/用途**：`currency-i18n-region-operations`；更新汇率：更新指定货币对的汇率信息
- **返回类型**：`ApiResponse<Boolean>`

**主要调用链**

- `CurrencyController.updateExchangeRate`（`src/main/java/com/petshop/controller/CurrencyController.java:34`）
  - `CurrencyServiceImpl.updateRate`（`src/main/java/com/petshop/service/currency/impl/CurrencyServiceImpl.java:55`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CurrencyController.updateExchangeRate` → `CurrencyServiceImpl.updateRate` [遗留核心业务]（CurrencyController:40）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CurrencyServiceImpl.updateRate`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `else（前面条件均不满足）` 时 → `return ApiResponse.error("汇率更新失败")`（CurrencyController.updateExchangeRate:49）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `CurrencyController.updateExchangeRate:47` `result` → `return ApiResponse.success("汇率更新成功", true)`
  - [分支] `CurrencyController.updateExchangeRate:49` `else（前面条件均不满足）` → `return ApiResponse.error("汇率更新失败")`
- **异常触发条件**：
  - `CurrencyController.updateExchangeRate:50` 错误返回：`return ApiResponse.error("汇率更新失败");`
  - `CurrencyController.updateExchangeRate:54` 错误返回：`return ApiResponse.error("更新汇率失败: " + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 48 行）：`return ApiResponse.success("汇率更新成功", true);`
  - Controller 返回（第 50 行）：`return ApiResponse.error("汇率更新失败");`
  - Controller 返回（第 54 行）：`return ApiResponse.error("更新汇率失败: " + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
                request.getFromCurrency(), request.getToCurrency(), request.getRate());

        try {
            String rateSource = request.getRateSource() != null ? request.getRateSource() : "MANUAL";
            boolean result = currencyService.updateRate(
                    request.getFromCurrency(),
                    request.getToCurrency(),
                    request.getRate(),
                    rateSource
            );

            if (result) {
                return ApiResponse.success("汇率更新成功", true);
            } else {
                return ApiResponse.error("汇率更新失败");
            }
        } catch (Exception e) {
            return ApiResponse.error("更新汇率失败: " + e.getMessage());
        }
```

`CurrencyServiceImpl.updateRate`（`src/main/java/com/petshop/service/currency/impl/CurrencyServiceImpl.java:55`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CurrencyServiceImpl.updateRate），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 2. `POST /api/v1/currency/convert` — 货币转换：将金额从一种货币转换为另一种货币

- **接口标识**：`POST /api/v1/currency/convert`（Controller：`CurrencyController.convertCurrency`，`src/main/java/com/petshop/controller/CurrencyController.java:58`；方法头行 `60`）
- **模块/用途**：`currency-i18n-region-operations`；货币转换：将金额从一种货币转换为另一种货币
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `CurrencyController.convertCurrency`（`src/main/java/com/petshop/controller/CurrencyController.java:60`）
  - `CurrencyServiceImpl.convert`（`src/main/java/com/petshop/service/currency/impl/CurrencyServiceImpl.java:45`）
  - `CurrencyServiceImpl.getRate`（`src/main/java/com/petshop/service/currency/impl/CurrencyServiceImpl.java:35`）
  - `CurrencyServiceImpl.format`（`src/main/java/com/petshop/service/currency/impl/CurrencyServiceImpl.java:50`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CurrencyController.convertCurrency` → `CurrencyServiceImpl.convert` [遗留核心业务]（CurrencyController:65）；`CurrencyController.convertCurrency` → `CurrencyServiceImpl.getRate` [遗留核心业务]（CurrencyController:71）；`CurrencyController.convertCurrency` → `CurrencyServiceImpl.format` [遗留核心业务]（CurrencyController:76）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CurrencyServiceImpl.convert`、`CurrencyServiceImpl.getRate`、`CurrencyServiceImpl.format`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `CurrencyController.convertCurrency:92` 错误返回：`return ApiResponse.error("货币转换失败: " + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 89 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 92 行）：`return ApiResponse.error("货币转换失败: " + e.getMessage());`
  - 组装/转换：`CurrencyController.convertCurrency` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
                request.getAmount(), request.getFromCurrency(), request.getToCurrency());

        try {
            BigDecimal convertedAmount = currencyService.convert(
                    request.getAmount(),
                    request.getFromCurrency(),
                    request.getToCurrency()
            );

            BigDecimal rate = currencyService.getRate(
                    request.getFromCurrency(),
                    request.getToCurrency()
            );

            String formattedAmount = currencyService.format(
                    convertedAmount,
                    request.getToCurrency()
            );

            Map<String, Object> result = new HashMap<>();
            result.put("originalAmount", request.getAmount());
            result.put("fromCurrency", request.getFromCurrency());
            result.put("toCurrency", request.getToCurrency());
            result.put("convertedAmount", convertedAmount);
    // …（已截断，共 31 行，其余见源码）
```

`CurrencyServiceImpl.convert`（`src/main/java/com/petshop/service/currency/impl/CurrencyServiceImpl.java:45`；方法体共 1 行）：

```java
        return null;
```

> 另有 2 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CurrencyServiceImpl.convert、CurrencyServiceImpl.getRate、CurrencyServiceImpl.format），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 3. `GET /api/v1/currency/list` — 获取支持的货币列表：获取系统支持的所有货币列表

- **接口标识**：`GET /api/v1/currency/list`（Controller：`CurrencyController.getSupportedCurrencies`，`src/main/java/com/petshop/controller/CurrencyController.java:96`；方法头行 `98`）
- **模块/用途**：`currency-i18n-region-operations`；获取支持的货币列表：获取系统支持的所有货币列表
- **返回类型**：`ApiResponse<List<CurrencyConfig>>`

**主要调用链**

- `CurrencyController.getSupportedCurrencies`（`src/main/java/com/petshop/controller/CurrencyController.java:98`）
  - `CurrencyServiceImpl.getSupportedCurrencies`（`src/main/java/com/petshop/service/currency/impl/CurrencyServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CurrencyController.getSupportedCurrencies` → `CurrencyServiceImpl.getSupportedCurrencies` [遗留核心业务]（CurrencyController:102）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CurrencyServiceImpl.getSupportedCurrencies`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `CurrencyController.getSupportedCurrencies:106` 错误返回：`return ApiResponse.error("获取货币列表失败: " + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 103 行）：`return ApiResponse.success(currencies);`
  - Controller 返回（第 106 行）：`return ApiResponse.error("获取货币列表失败: " + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<CurrencyConfig> currencies = currencyService.getSupportedCurrencies();
            return ApiResponse.success(currencies);
        } catch (Exception e) {
            return ApiResponse.error("获取货币列表失败: " + e.getMessage());
        }
```

`CurrencyServiceImpl.getSupportedCurrencies`（`src/main/java/com/petshop/service/currency/impl/CurrencyServiceImpl.java:20`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CurrencyServiceImpl.getSupportedCurrencies），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 4. `GET /api/v1/currency/rate/{from}/{to}` — 获取最新汇率：获取指定货币对的最新汇率

- **接口标识**：`GET /api/v1/currency/rate/{from}/{to}`（Controller：`CurrencyController.getLatestRate`，`src/main/java/com/petshop/controller/CurrencyController.java:110`；方法头行 `112`）
- **模块/用途**：`currency-i18n-region-operations`；获取最新汇率：获取指定货币对的最新汇率
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `CurrencyController.getLatestRate`（`src/main/java/com/petshop/controller/CurrencyController.java:112`）
  - `CurrencyServiceImpl.getRate`（`src/main/java/com/petshop/service/currency/impl/CurrencyServiceImpl.java:35`）
  - `CurrencyServiceImpl.getCurrencyConfig`（`src/main/java/com/petshop/service/currency/impl/CurrencyServiceImpl.java:75`）
  - `CurrencyServiceImpl.getCurrencyConfig`（`src/main/java/com/petshop/service/currency/impl/CurrencyServiceImpl.java:75`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CurrencyController.getLatestRate` → `CurrencyServiceImpl.getRate` [遗留核心业务]（CurrencyController:118）；`CurrencyController.getLatestRate` → `CurrencyServiceImpl.getCurrencyConfig` [遗留核心业务]（CurrencyController:124）；`CurrencyController.getLatestRate` → `CurrencyServiceImpl.getCurrencyConfig` [遗留核心业务]（CurrencyController:125）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CurrencyServiceImpl.getRate`、`CurrencyServiceImpl.getCurrencyConfig`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `rate == null` 时 → `return ApiResponse.error("未找到汇率信息: " + from + " -> " + to)`（CurrencyController.getLatestRate:120）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `CurrencyController.getLatestRate:120` `rate == null` → `return ApiResponse.error("未找到汇率信息: " + from + " -> " + to)`
- **异常触发条件**：
  - `CurrencyController.getLatestRate:121` 错误返回：`return ApiResponse.error("未找到汇率信息: " + from + " -> " + to);`
  - `CurrencyController.getLatestRate:139` 错误返回：`return ApiResponse.error("获取汇率失败: " + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 121 行）：`return ApiResponse.error("未找到汇率信息: " + from + " -> " + to);`
  - Controller 返回（第 136 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 139 行）：`return ApiResponse.error("获取汇率失败: " + e.getMessage());`
  - 组装/转换：`CurrencyController.getLatestRate` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            BigDecimal rate = currencyService.getRate(from, to);

            if (rate == null) {
                return ApiResponse.error("未找到汇率信息: " + from + " -> " + to);
            }

            CurrencyConfig fromConfig = currencyService.getCurrencyConfig(from);
            CurrencyConfig toConfig = currencyService.getCurrencyConfig(to);

            Map<String, Object> result = new HashMap<>();
            result.put("fromCurrency", from);
            result.put("toCurrency", to);
            result.put("rate", rate);
            result.put("fromCurrencyName", fromConfig != null ? fromConfig.getCurrencyName() : from);
            result.put("toCurrencyName", toConfig != null ? toConfig.getCurrencyName() : to);
            result.put("fromSymbol", fromConfig != null ? fromConfig.getCurrencySymbol() : from);
            result.put("toSymbol", toConfig != null ? toConfig.getCurrencySymbol() : to);

            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error("获取汇率失败: " + e.getMessage());
        }
```

`CurrencyServiceImpl.getRate`（`src/main/java/com/petshop/service/currency/impl/CurrencyServiceImpl.java:35`；方法体共 1 行）：

```java
        return null;
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CurrencyServiceImpl.getRate、CurrencyServiceImpl.getCurrencyConfig），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 5. `GET /api/v1/currency/base` — 获取基础货币：获取系统设置的基础货币

- **接口标识**：`GET /api/v1/currency/base`（Controller：`CurrencyController.getBaseCurrency`，`src/main/java/com/petshop/controller/CurrencyController.java:143`；方法头行 `145`）
- **模块/用途**：`currency-i18n-region-operations`；获取基础货币：获取系统设置的基础货币
- **返回类型**：`ApiResponse<CurrencyConfig>`

**主要调用链**

- `CurrencyController.getBaseCurrency`（`src/main/java/com/petshop/controller/CurrencyController.java:145`）
  - `CurrencyServiceImpl.getBaseCurrency`（`src/main/java/com/petshop/service/currency/impl/CurrencyServiceImpl.java:25`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CurrencyController.getBaseCurrency` → `CurrencyServiceImpl.getBaseCurrency` [遗留核心业务]（CurrencyController:149）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CurrencyServiceImpl.getBaseCurrency`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `baseCurrency == null` 时 → `return ApiResponse.error("未设置基础货币")`（CurrencyController.getBaseCurrency:150）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `CurrencyController.getBaseCurrency:150` `baseCurrency == null` → `return ApiResponse.error("未设置基础货币")`
- **异常触发条件**：
  - `CurrencyController.getBaseCurrency:151` 错误返回：`return ApiResponse.error("未设置基础货币");`
  - `CurrencyController.getBaseCurrency:156` 错误返回：`return ApiResponse.error("获取基础货币失败: " + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 151 行）：`return ApiResponse.error("未设置基础货币");`
  - Controller 返回（第 153 行）：`return ApiResponse.success(baseCurrency);`
  - Controller 返回（第 156 行）：`return ApiResponse.error("获取基础货币失败: " + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            CurrencyConfig baseCurrency = currencyService.getBaseCurrency();
            if (baseCurrency == null) {
                return ApiResponse.error("未设置基础货币");
            }
            return ApiResponse.success(baseCurrency);
        } catch (Exception e) {
            return ApiResponse.error("获取基础货币失败: " + e.getMessage());
        }
```

`CurrencyServiceImpl.getBaseCurrency`（`src/main/java/com/petshop/service/currency/impl/CurrencyServiceImpl.java:25`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CurrencyServiceImpl.getBaseCurrency），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 6. `GET /api/v1/currency/history/{from}/{to}` — 获取汇率历史：获取指定货币对的汇率历史记录

- **接口标识**：`GET /api/v1/currency/history/{from}/{to}`（Controller：`CurrencyController.getRateHistory`，`src/main/java/com/petshop/controller/CurrencyController.java:160`；方法头行 `162`）
- **模块/用途**：`currency-i18n-region-operations`；获取汇率历史：获取指定货币对的汇率历史记录
- **返回类型**：`ApiResponse<List<CurrencyRate>>`

**主要调用链**

- `CurrencyController.getRateHistory`（`src/main/java/com/petshop/controller/CurrencyController.java:162`）
  - `CurrencyServiceImpl.getRateHistory`（`src/main/java/com/petshop/service/currency/impl/CurrencyServiceImpl.java:70`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CurrencyController.getRateHistory` → `CurrencyServiceImpl.getRateHistory` [遗留核心业务]（CurrencyController:169）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CurrencyServiceImpl.getRateHistory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `CurrencyController.getRateHistory:173` 错误返回：`return ApiResponse.error("获取汇率历史失败: " + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 170 行）：`return ApiResponse.success(history);`
  - Controller 返回（第 173 行）：`return ApiResponse.error("获取汇率历史失败: " + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<CurrencyRate> history = currencyService.getRateHistory(from, to, days);
            return ApiResponse.success(history);
        } catch (Exception e) {
            return ApiResponse.error("获取汇率历史失败: " + e.getMessage());
        }
```

`CurrencyServiceImpl.getRateHistory`（`src/main/java/com/petshop/service/currency/impl/CurrencyServiceImpl.java:70`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CurrencyServiceImpl.getRateHistory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 7. `POST /api/v1/currency/auto-update` — 自动更新汇率：触发系统自动更新所有汇率

- **接口标识**：`POST /api/v1/currency/auto-update`（Controller：`CurrencyController.autoUpdateRates`，`src/main/java/com/petshop/controller/CurrencyController.java:177`；方法头行 `179`）
- **模块/用途**：`currency-i18n-region-operations`；自动更新汇率：触发系统自动更新所有汇率
- **返回类型**：`ApiResponse<Boolean>`

**主要调用链**

- `CurrencyController.autoUpdateRates`（`src/main/java/com/petshop/controller/CurrencyController.java:179`）
  - `CurrencyServiceImpl.autoUpdateRates`（`src/main/java/com/petshop/service/currency/impl/CurrencyServiceImpl.java:65`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CurrencyController.autoUpdateRates` → `CurrencyServiceImpl.autoUpdateRates` [遗留核心业务]（CurrencyController:183）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CurrencyServiceImpl.autoUpdateRates`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `else（前面条件均不满足）` 时 → `return ApiResponse.error("汇率自动更新失败")`（CurrencyController.autoUpdateRates:186）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `CurrencyController.autoUpdateRates:184` `result` → `return ApiResponse.success("汇率自动更新成功", true)`
  - [分支] `CurrencyController.autoUpdateRates:186` `else（前面条件均不满足）` → `return ApiResponse.error("汇率自动更新失败")`
- **异常触发条件**：
  - `CurrencyController.autoUpdateRates:187` 错误返回：`return ApiResponse.error("汇率自动更新失败");`
  - `CurrencyController.autoUpdateRates:191` 错误返回：`return ApiResponse.error("自动更新汇率失败: " + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 185 行）：`return ApiResponse.success("汇率自动更新成功", true);`
  - Controller 返回（第 187 行）：`return ApiResponse.error("汇率自动更新失败");`
  - Controller 返回（第 191 行）：`return ApiResponse.error("自动更新汇率失败: " + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            boolean result = currencyService.autoUpdateRates();
            if (result) {
                return ApiResponse.success("汇率自动更新成功", true);
            } else {
                return ApiResponse.error("汇率自动更新失败");
            }
        } catch (Exception e) {
            return ApiResponse.error("自动更新汇率失败: " + e.getMessage());
        }
```

`CurrencyServiceImpl.autoUpdateRates`（`src/main/java/com/petshop/service/currency/impl/CurrencyServiceImpl.java:65`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CurrencyServiceImpl.autoUpdateRates），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 8. `GET /api/v1/currency/config/{currencyCode}` — 获取货币配置：获取指定货币的详细配置信息

- **接口标识**：`GET /api/v1/currency/config/{currencyCode}`（Controller：`CurrencyController.getCurrencyConfig`，`src/main/java/com/petshop/controller/CurrencyController.java:195`；方法头行 `197`）
- **模块/用途**：`currency-i18n-region-operations`；获取货币配置：获取指定货币的详细配置信息
- **返回类型**：`ApiResponse<CurrencyConfig>`

**主要调用链**

- `CurrencyController.getCurrencyConfig`（`src/main/java/com/petshop/controller/CurrencyController.java:197`）
  - `CurrencyServiceImpl.getCurrencyConfig`（`src/main/java/com/petshop/service/currency/impl/CurrencyServiceImpl.java:75`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CurrencyController.getCurrencyConfig` → `CurrencyServiceImpl.getCurrencyConfig` [遗留核心业务]（CurrencyController:202）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CurrencyServiceImpl.getCurrencyConfig`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `config == null` 时 → `return ApiResponse.error("未找到货币配置: " + currencyCode)`（CurrencyController.getCurrencyConfig:203）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `CurrencyController.getCurrencyConfig:203` `config == null` → `return ApiResponse.error("未找到货币配置: " + currencyCode)`
- **异常触发条件**：
  - `CurrencyController.getCurrencyConfig:204` 错误返回：`return ApiResponse.error("未找到货币配置: " + currencyCode);`
  - `CurrencyController.getCurrencyConfig:209` 错误返回：`return ApiResponse.error("获取货币配置失败: " + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 204 行）：`return ApiResponse.error("未找到货币配置: " + currencyCode);`
  - Controller 返回（第 206 行）：`return ApiResponse.success(config);`
  - Controller 返回（第 209 行）：`return ApiResponse.error("获取货币配置失败: " + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            CurrencyConfig config = currencyService.getCurrencyConfig(currencyCode);
            if (config == null) {
                return ApiResponse.error("未找到货币配置: " + currencyCode);
            }
            return ApiResponse.success(config);
        } catch (Exception e) {
            return ApiResponse.error("获取货币配置失败: " + e.getMessage());
        }
```

`CurrencyServiceImpl.getCurrencyConfig`（`src/main/java/com/petshop/service/currency/impl/CurrencyServiceImpl.java:75`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CurrencyServiceImpl.getCurrencyConfig），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 9. `GET /api/v1/currency/region/{regionCode}` — 获取地区默认货币：根据地区代码获取默认货币

- **接口标识**：`GET /api/v1/currency/region/{regionCode}`（Controller：`CurrencyController.getRegionDefaultCurrency`，`src/main/java/com/petshop/controller/CurrencyController.java:213`；方法头行 `215`）
- **模块/用途**：`currency-i18n-region-operations`；获取地区默认货币：根据地区代码获取默认货币
- **返回类型**：`ApiResponse<CurrencyConfig>`

**主要调用链**

- `CurrencyController.getRegionDefaultCurrency`（`src/main/java/com/petshop/controller/CurrencyController.java:215`）
  - `CurrencyServiceImpl.getRegionDefaultCurrency`（`src/main/java/com/petshop/service/currency/impl/CurrencyServiceImpl.java:80`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CurrencyController.getRegionDefaultCurrency` → `CurrencyServiceImpl.getRegionDefaultCurrency` [遗留核心业务]（CurrencyController:220）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CurrencyServiceImpl.getRegionDefaultCurrency`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `config == null` 时 → `return ApiResponse.error("未找到地区默认货币: " + regionCode)`（CurrencyController.getRegionDefaultCurrency:221）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `CurrencyController.getRegionDefaultCurrency:221` `config == null` → `return ApiResponse.error("未找到地区默认货币: " + regionCode)`
- **异常触发条件**：
  - `CurrencyController.getRegionDefaultCurrency:222` 错误返回：`return ApiResponse.error("未找到地区默认货币: " + regionCode);`
  - `CurrencyController.getRegionDefaultCurrency:227` 错误返回：`return ApiResponse.error("获取地区默认货币失败: " + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 222 行）：`return ApiResponse.error("未找到地区默认货币: " + regionCode);`
  - Controller 返回（第 224 行）：`return ApiResponse.success(config);`
  - Controller 返回（第 227 行）：`return ApiResponse.error("获取地区默认货币失败: " + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            CurrencyConfig config = currencyService.getRegionDefaultCurrency(regionCode);
            if (config == null) {
                return ApiResponse.error("未找到地区默认货币: " + regionCode);
            }
            return ApiResponse.success(config);
        } catch (Exception e) {
            return ApiResponse.error("获取地区默认货币失败: " + e.getMessage());
        }
```

`CurrencyServiceImpl.getRegionDefaultCurrency`（`src/main/java/com/petshop/service/currency/impl/CurrencyServiceImpl.java:80`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CurrencyServiceImpl.getRegionDefaultCurrency），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 10. `POST /api/v1/i18n/language/switch` — 切换语言：切换当前用户的语言设置

- **接口标识**：`POST /api/v1/i18n/language/switch`（Controller：`LanguageController.switchLanguage`，`src/main/java/com/petshop/controller/LanguageController.java:28`；方法头行 `29`）
- **模块/用途**：`currency-i18n-region-operations`；切换语言：切换当前用户的语言设置
- **返回类型**：`ResponseEntity<ApiResponse<LanguageConfig>>`

**主要调用链**

- `LanguageController.switchLanguage`（`src/main/java/com/petshop/controller/LanguageController.java:29`）
  - `LanguageServiceImpl.switchLanguage`（`src/main/java/com/petshop/service/impl/LanguageServiceImpl.java:17`）
  - `LanguageServiceImpl.updateUserLanguage`（`src/main/java/com/petshop/service/impl/LanguageServiceImpl.java:52`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`LanguageController.switchLanguage` → `LanguageServiceImpl.switchLanguage` [遗留核心业务]（LanguageController:31）；`LanguageController.switchLanguage` → `LanguageServiceImpl.updateUserLanguage` [遗留核心业务]（LanguageController:34）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`LanguageServiceImpl.switchLanguage`、`LanguageServiceImpl.updateUserLanguage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 处理分支规则：当 `request.getUserId() != null` 时 → `languageService.updateUserLanguage(request.getUserId(), request.getLanguageCode())`（LanguageController.switchLanguage:33）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `LanguageController.switchLanguage:33` `request.getUserId() != null` → `languageService.updateUserLanguage(request.getUserId(), request.getLanguageCode())`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 37 行）：`return ResponseEntity.ok(ApiResponse.success("语言切换成功", config));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        LanguageConfig config = languageService.switchLanguage(request.getLanguageCode());

        if (request.getUserId() != null) {
            languageService.updateUserLanguage(request.getUserId(), request.getLanguageCode());
        }

        return ResponseEntity.ok(ApiResponse.success("语言切换成功", config));
```

`LanguageServiceImpl.switchLanguage`（`src/main/java/com/petshop/service/impl/LanguageServiceImpl.java:17`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（LanguageServiceImpl.switchLanguage、LanguageServiceImpl.updateUserLanguage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 11. `GET /api/v1/i18n/languages` — 获取支持的语言列表：获取系统支持的所有语言列表

- **接口标识**：`GET /api/v1/i18n/languages`（Controller：`LanguageController.getSupportedLanguages`，`src/main/java/com/petshop/controller/LanguageController.java:41`；方法头行 `42`）
- **模块/用途**：`currency-i18n-region-operations`；获取支持的语言列表：获取系统支持的所有语言列表
- **返回类型**：`ResponseEntity<ApiResponse<List<LanguageConfig>>>`

**主要调用链**

- `LanguageController.getSupportedLanguages`（`src/main/java/com/petshop/controller/LanguageController.java:42`）
  - `LanguageServiceImpl.getSupportedLanguages`（`src/main/java/com/petshop/service/impl/LanguageServiceImpl.java:22`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`LanguageController.getSupportedLanguages` → `LanguageServiceImpl.getSupportedLanguages` [遗留核心业务]（LanguageController:43）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`LanguageServiceImpl.getSupportedLanguages`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 44 行）：`return ResponseEntity.ok(ApiResponse.success(languages));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<LanguageConfig> languages = languageService.getSupportedLanguages();
        return ResponseEntity.ok(ApiResponse.success(languages));
```

`LanguageServiceImpl.getSupportedLanguages`（`src/main/java/com/petshop/service/impl/LanguageServiceImpl.java:22`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（LanguageServiceImpl.getSupportedLanguages），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 12. `POST /api/v1/i18n/translate` — 翻译内容：将内容从源语言翻译到目标语言

- **接口标识**：`POST /api/v1/i18n/translate`（Controller：`LanguageController.translateContent`，`src/main/java/com/petshop/controller/LanguageController.java:48`；方法头行 `49`）
- **模块/用途**：`currency-i18n-region-operations`；翻译内容：将内容从源语言翻译到目标语言
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `LanguageController.translateContent`（`src/main/java/com/petshop/controller/LanguageController.java:49`）
  - `LanguageServiceImpl.translateContent`（`src/main/java/com/petshop/service/impl/LanguageServiceImpl.java:27`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`LanguageController.translateContent` → `LanguageServiceImpl.translateContent` [遗留核心业务]（LanguageController:51）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`LanguageServiceImpl.translateContent`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；request: @Valid。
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
  - Controller 返回（第 52 行）：`return ResponseEntity.ok(ApiResponse.success("翻译成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = languageService.translateContent(request);
        return ResponseEntity.ok(ApiResponse.success("翻译成功", result));
```

`LanguageServiceImpl.translateContent`（`src/main/java/com/petshop/service/impl/LanguageServiceImpl.java:27`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（LanguageServiceImpl.translateContent），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 13. `GET /api/v1/i18n/config/{code}` — 获取语言配置：根据语言代码获取详细配置信息

- **接口标识**：`GET /api/v1/i18n/config/{code}`（Controller：`LanguageController.getLanguageConfig`，`src/main/java/com/petshop/controller/LanguageController.java:56`；方法头行 `57`）
- **模块/用途**：`currency-i18n-region-operations`；获取语言配置：根据语言代码获取详细配置信息
- **返回类型**：`ResponseEntity<ApiResponse<LanguageConfig>>`

**主要调用链**

- `LanguageController.getLanguageConfig`（`src/main/java/com/petshop/controller/LanguageController.java:57`）
  - `LanguageServiceImpl.getLanguageConfig`（`src/main/java/com/petshop/service/impl/LanguageServiceImpl.java:32`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`LanguageController.getLanguageConfig` → `LanguageServiceImpl.getLanguageConfig` [遗留核心业务]（LanguageController:59）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`LanguageServiceImpl.getLanguageConfig`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `config == null` 时 → `return ResponseEntity.ok(ApiResponse.error(404, "语言配置不存在"))`（LanguageController.getLanguageConfig:60）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `LanguageController.getLanguageConfig:60` `config == null` → `return ResponseEntity.ok(ApiResponse.error(404, "语言配置不存在"))`
- **异常触发条件**：
  - `LanguageController.getLanguageConfig:61` 错误返回：`return ResponseEntity.ok(ApiResponse.error(404, "语言配置不存在"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 61 行）：`return ResponseEntity.ok(ApiResponse.error(404, "语言配置不存在"));`
  - Controller 返回（第 63 行）：`return ResponseEntity.ok(ApiResponse.success(config));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        LanguageConfig config = languageService.getLanguageConfig(languageCode);
        if (config == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "语言配置不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(config));
```

`LanguageServiceImpl.getLanguageConfig`（`src/main/java/com/petshop/service/impl/LanguageServiceImpl.java:32`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（LanguageServiceImpl.getLanguageConfig），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 14. `GET /api/v1/i18n/language/default` — 获取默认语言：获取系统默认语言配置

- **接口标识**：`GET /api/v1/i18n/language/default`（Controller：`LanguageController.getDefaultLanguage`，`src/main/java/com/petshop/controller/LanguageController.java:67`；方法头行 `68`）
- **模块/用途**：`currency-i18n-region-operations`；获取默认语言：获取系统默认语言配置
- **返回类型**：`ResponseEntity<ApiResponse<LanguageConfig>>`

**主要调用链**

- `LanguageController.getDefaultLanguage`（`src/main/java/com/petshop/controller/LanguageController.java:68`）
  - `LanguageServiceImpl.getDefaultLanguage`（`src/main/java/com/petshop/service/impl/LanguageServiceImpl.java:37`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`LanguageController.getDefaultLanguage` → `LanguageServiceImpl.getDefaultLanguage` [遗留核心业务]（LanguageController:69）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`LanguageServiceImpl.getDefaultLanguage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 70 行）：`return ResponseEntity.ok(ApiResponse.success(config));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        LanguageConfig config = languageService.getDefaultLanguage();
        return ResponseEntity.ok(ApiResponse.success(config));
```

`LanguageServiceImpl.getDefaultLanguage`（`src/main/java/com/petshop/service/impl/LanguageServiceImpl.java:37`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（LanguageServiceImpl.getDefaultLanguage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 15. `GET /api/v1/i18n/language/check/{code}` — 检查语言支持：检查指定语言是否被系统支持

- **接口标识**：`GET /api/v1/i18n/language/check/{code}`（Controller：`LanguageController.checkLanguageSupport`，`src/main/java/com/petshop/controller/LanguageController.java:74`；方法头行 `75`）
- **模块/用途**：`currency-i18n-region-operations`；检查语言支持：检查指定语言是否被系统支持
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `LanguageController.checkLanguageSupport`（`src/main/java/com/petshop/controller/LanguageController.java:75`）
  - `LanguageServiceImpl.isLanguageSupported`（`src/main/java/com/petshop/service/impl/LanguageServiceImpl.java:42`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`LanguageController.checkLanguageSupport` → `LanguageServiceImpl.isLanguageSupported` [遗留核心业务]（LanguageController:77）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`LanguageServiceImpl.isLanguageSupported`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 78 行）：`return ResponseEntity.ok(ApiResponse.success(supported));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean supported = languageService.isLanguageSupported(languageCode);
        return ResponseEntity.ok(ApiResponse.success(supported));
```

`LanguageServiceImpl.isLanguageSupported`（`src/main/java/com/petshop/service/impl/LanguageServiceImpl.java:42`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（LanguageServiceImpl.isLanguageSupported），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 16. `GET /api/v1/i18n/resources/{code}` — 获取语言资源：获取指定模块的语言资源文件

- **接口标识**：`GET /api/v1/i18n/resources/{code}`（Controller：`LanguageController.getLanguageResources`，`src/main/java/com/petshop/controller/LanguageController.java:82`；方法头行 `83`）
- **模块/用途**：`currency-i18n-region-operations`；获取语言资源：获取指定模块的语言资源文件
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, String>>>`

**主要调用链**

- `LanguageController.getLanguageResources`（`src/main/java/com/petshop/controller/LanguageController.java:83`）
  - `LanguageServiceImpl.getLanguageResources`（`src/main/java/com/petshop/service/impl/LanguageServiceImpl.java:47`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`LanguageController.getLanguageResources` → `LanguageServiceImpl.getLanguageResources` [遗留核心业务]（LanguageController:86）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`LanguageServiceImpl.getLanguageResources`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 87 行）：`return ResponseEntity.ok(ApiResponse.success(resources));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Map<String, String> resources = languageService.getLanguageResources(languageCode, module);
        return ResponseEntity.ok(ApiResponse.success(resources));
```

`LanguageServiceImpl.getLanguageResources`（`src/main/java/com/petshop/service/impl/LanguageServiceImpl.java:47`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（LanguageServiceImpl.getLanguageResources），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 17. `GET /api/admin/operations/merchant-stats/dashboard` — 获取商家首页统计概览：获取商家的核心经营数据概览

- **接口标识**：`GET /api/admin/operations/merchant-stats/dashboard`（Controller：`MerchantStatsController.getDashboard`，`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:35`；方法头行 `37`）
- **模块/用途**：`currency-i18n-region-operations`；获取商家首页统计概览：获取商家的核心经营数据概览
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `MerchantStatsController.getDashboard`（`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:37`）
  - `MerchantStatsServiceImpl.getDashboardStats`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:18`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantStatsController.getDashboard` → `MerchantStatsServiceImpl.getDashboardStats` [遗留核心业务]（MerchantStatsController:39）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantStatsServiceImpl.getDashboardStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 39 行）：`return merchantStatsService.getDashboardStats(merchantId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return merchantStatsService.getDashboardStats(merchantId);
```

`MerchantStatsServiceImpl.getDashboardStats`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:18`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantStatsServiceImpl.getDashboardStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 18. `GET /api/admin/operations/merchant-stats/revenue` — 获取营收统计：获取指定时间范围内的营收统计数据

- **接口标识**：`GET /api/admin/operations/merchant-stats/revenue`（Controller：`MerchantStatsController.getRevenueStats`，`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:45`；方法头行 `47`）
- **模块/用途**：`currency-i18n-region-operations`；获取营收统计：获取指定时间范围内的营收统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `MerchantStatsController.getRevenueStats`（`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:47`）
  - `MerchantStatsServiceImpl.getRevenueStats`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:23`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantStatsController.getRevenueStats` → `MerchantStatsServiceImpl.getRevenueStats` [遗留核心业务]（MerchantStatsController:51）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantStatsServiceImpl.getRevenueStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 51 行）：`return merchantStatsService.getRevenueStats(merchantId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return merchantStatsService.getRevenueStats(merchantId, startDate, endDate);
```

`MerchantStatsServiceImpl.getRevenueStats`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:23`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantStatsServiceImpl.getRevenueStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 19. `GET /api/admin/operations/merchant-stats/appointments` — 获取预约统计：获取指定时间范围内的预约统计数据

- **接口标识**：`GET /api/admin/operations/merchant-stats/appointments`（Controller：`MerchantStatsController.getAppointmentStats`，`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:57`；方法头行 `59`）
- **模块/用途**：`currency-i18n-region-operations`；获取预约统计：获取指定时间范围内的预约统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `MerchantStatsController.getAppointmentStats`（`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:59`）
  - `MerchantStatsServiceImpl.getAppointmentStats`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantStatsController.getAppointmentStats` → `MerchantStatsServiceImpl.getAppointmentStats` [遗留核心业务]（MerchantStatsController:63）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantStatsServiceImpl.getAppointmentStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 63 行）：`return merchantStatsService.getAppointmentStats(merchantId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return merchantStatsService.getAppointmentStats(merchantId, startDate, endDate);
```

`MerchantStatsServiceImpl.getAppointmentStats`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:28`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantStatsServiceImpl.getAppointmentStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 20. `GET /api/admin/operations/merchant-stats/revenue/export` — 获取营收统计（导出用）：获取营收统计数据用于导出 Excel

- **接口标识**：`GET /api/admin/operations/merchant-stats/revenue/export`（Controller：`MerchantStatsController.getRevenueStatsForExport`，`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:69`；方法头行 `71`）
- **模块/用途**：`currency-i18n-region-operations`；获取营收统计（导出用）：获取营收统计数据用于导出 Excel
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `MerchantStatsController.getRevenueStatsForExport`（`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:71`）
  - `MerchantStatsServiceImpl.getRevenueStatsForExport`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:48`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantStatsController.getRevenueStatsForExport` → `MerchantStatsServiceImpl.getRevenueStatsForExport` [遗留核心业务]（MerchantStatsController:75）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantStatsServiceImpl.getRevenueStatsForExport`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 75 行）：`return ApiResponse.success(merchantStatsService.getRevenueStatsForExport(merchantId, startDate, endDate));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(merchantStatsService.getRevenueStatsForExport(merchantId, startDate, endDate));
```

`MerchantStatsServiceImpl.getRevenueStatsForExport`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:48`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantStatsServiceImpl.getRevenueStatsForExport），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 21. `GET /api/admin/operations/merchant-stats/appointments/export` — 获取预约统计（导出用）：获取预约统计数据用于导出 Excel

- **接口标识**：`GET /api/admin/operations/merchant-stats/appointments/export`（Controller：`MerchantStatsController.getAppointmentStatsForExport`，`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:81`；方法头行 `83`）
- **模块/用途**：`currency-i18n-region-operations`；获取预约统计（导出用）：获取预约统计数据用于导出 Excel
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `MerchantStatsController.getAppointmentStatsForExport`（`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:83`）
  - `MerchantStatsServiceImpl.getAppointmentStatsForExport`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:53`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantStatsController.getAppointmentStatsForExport` → `MerchantStatsServiceImpl.getAppointmentStatsForExport` [遗留核心业务]（MerchantStatsController:87）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantStatsServiceImpl.getAppointmentStatsForExport`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 87 行）：`return ApiResponse.success(merchantStatsService.getAppointmentStatsForExport(merchantId, startDate, endDate));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(merchantStatsService.getAppointmentStatsForExport(merchantId, startDate, endDate));
```

`MerchantStatsServiceImpl.getAppointmentStatsForExport`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:53`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantStatsServiceImpl.getAppointmentStatsForExport），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 22. `GET /api/admin/operations/merchant-stats/reviews/recent` — 获取最近评价：获取商家最近的评价记录

- **接口标识**：`GET /api/admin/operations/merchant-stats/reviews/recent`（Controller：`MerchantStatsController.getRecentReviews`，`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:93`；方法头行 `95`）
- **模块/用途**：`currency-i18n-region-operations`；获取最近评价：获取商家最近的评价记录
- **返回类型**：`ApiResponse<List<Review>>`

**主要调用链**

- `MerchantStatsController.getRecentReviews`（`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:95`）
  - `MerchantStatsServiceImpl.getRecentReviews`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:63`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantStatsController.getRecentReviews` → `MerchantStatsServiceImpl.getRecentReviews` [遗留核心业务]（MerchantStatsController:98）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantStatsServiceImpl.getRecentReviews`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 98 行）：`return merchantStatsService.getRecentReviews(merchantId, limit);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return merchantStatsService.getRecentReviews(merchantId, limit);
```

`MerchantStatsServiceImpl.getRecentReviews`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:63`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantStatsServiceImpl.getRecentReviews），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 23. `GET /api/admin/operations/merchant-stats/appointments/recent` — 获取最近预约：获取商家最近的预约记录

- **接口标识**：`GET /api/admin/operations/merchant-stats/appointments/recent`（Controller：`MerchantStatsController.getRecentAppointments`，`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:104`；方法头行 `106`）
- **模块/用途**：`currency-i18n-region-operations`；获取最近预约：获取商家最近的预约记录
- **返回类型**：`ApiResponse<List<Appointment>>`

**主要调用链**

- `MerchantStatsController.getRecentAppointments`（`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:106`）
  - `MerchantStatsServiceImpl.getRecentAppointments`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:68`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantStatsController.getRecentAppointments` → `MerchantStatsServiceImpl.getRecentAppointments` [遗留核心业务]（MerchantStatsController:109）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantStatsServiceImpl.getRecentAppointments`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 109 行）：`return merchantStatsService.getRecentAppointments(merchantId, limit);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return merchantStatsService.getRecentAppointments(merchantId, limit);
```

`MerchantStatsServiceImpl.getRecentAppointments`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:68`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantStatsServiceImpl.getRecentAppointments），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 24. `GET /api/admin/operations/merchant-stats/orders/recent` — 获取最近订单：获取商家最近的商品订单记录

- **接口标识**：`GET /api/admin/operations/merchant-stats/orders/recent`（Controller：`MerchantStatsController.getRecentOrders`，`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:115`；方法头行 `117`）
- **模块/用途**：`currency-i18n-region-operations`；获取最近订单：获取商家最近的商品订单记录
- **返回类型**：`ApiResponse<List<ProductOrder>>`

**主要调用链**

- `MerchantStatsController.getRecentOrders`（`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:117`）
  - `MerchantStatsServiceImpl.getRecentOrders`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:73`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantStatsController.getRecentOrders` → `MerchantStatsServiceImpl.getRecentOrders` [遗留核心业务]（MerchantStatsController:120）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantStatsServiceImpl.getRecentOrders`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 120 行）：`return merchantStatsService.getRecentOrders(merchantId, limit);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return merchantStatsService.getRecentOrders(merchantId, limit);
```

`MerchantStatsServiceImpl.getRecentOrders`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:73`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantStatsServiceImpl.getRecentOrders），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 25. `GET /api/admin/operations/merchant-stats/products` — 获取商品统计：获取指定时间范围内的商品统计数据

- **接口标识**：`GET /api/admin/operations/merchant-stats/products`（Controller：`MerchantStatsController.getProductStats`，`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:126`；方法头行 `128`）
- **模块/用途**：`currency-i18n-region-operations`；获取商品统计：获取指定时间范围内的商品统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `MerchantStatsController.getProductStats`（`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:128`）
  - `MerchantStatsServiceImpl.getProductStats`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantStatsController.getProductStats` → `MerchantStatsServiceImpl.getProductStats` [遗留核心业务]（MerchantStatsController:132）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantStatsServiceImpl.getProductStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 132 行）：`return merchantStatsService.getProductStats(merchantId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return merchantStatsService.getProductStats(merchantId, startDate, endDate);
```

`MerchantStatsServiceImpl.getProductStats`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:33`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantStatsServiceImpl.getProductStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 26. `GET /api/admin/operations/merchant-stats/services` — 获取服务统计：获取指定时间范围内的服务统计数据

- **接口标识**：`GET /api/admin/operations/merchant-stats/services`（Controller：`MerchantStatsController.getServiceStats`，`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:138`；方法头行 `140`）
- **模块/用途**：`currency-i18n-region-operations`；获取服务统计：获取指定时间范围内的服务统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `MerchantStatsController.getServiceStats`（`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:140`）
  - `MerchantStatsServiceImpl.getServiceStats`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:38`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantStatsController.getServiceStats` → `MerchantStatsServiceImpl.getServiceStats` [遗留核心业务]（MerchantStatsController:144）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantStatsServiceImpl.getServiceStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 144 行）：`return merchantStatsService.getServiceStats(merchantId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return merchantStatsService.getServiceStats(merchantId, startDate, endDate);
```

`MerchantStatsServiceImpl.getServiceStats`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:38`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantStatsServiceImpl.getServiceStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 27. `GET /api/admin/operations/merchant-stats/reviews` — 获取评价统计：获取指定时间范围内的评价统计数据

- **接口标识**：`GET /api/admin/operations/merchant-stats/reviews`（Controller：`MerchantStatsController.getReviewStats`，`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:150`；方法头行 `152`）
- **模块/用途**：`currency-i18n-region-operations`；获取评价统计：获取指定时间范围内的评价统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `MerchantStatsController.getReviewStats`（`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:152`）
  - `MerchantStatsServiceImpl.getReviewStats`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:43`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantStatsController.getReviewStats` → `MerchantStatsServiceImpl.getReviewStats` [遗留核心业务]（MerchantStatsController:156）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantStatsServiceImpl.getReviewStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 156 行）：`return merchantStatsService.getReviewStats(merchantId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return merchantStatsService.getReviewStats(merchantId, startDate, endDate);
```

`MerchantStatsServiceImpl.getReviewStats`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:43`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantStatsServiceImpl.getReviewStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 28. `GET /api/admin/operations/merchant-stats/products/export` — 获取商品统计（导出用）：获取商品统计数据用于导出 Excel

- **接口标识**：`GET /api/admin/operations/merchant-stats/products/export`（Controller：`MerchantStatsController.getProductStatsForExport`，`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:162`；方法头行 `164`）
- **模块/用途**：`currency-i18n-region-operations`；获取商品统计（导出用）：获取商品统计数据用于导出 Excel
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `MerchantStatsController.getProductStatsForExport`（`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:164`）
  - `MerchantStatsServiceImpl.getProductStatsForExport`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:58`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantStatsController.getProductStatsForExport` → `MerchantStatsServiceImpl.getProductStatsForExport` [遗留核心业务]（MerchantStatsController:168）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantStatsServiceImpl.getProductStatsForExport`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 168 行）：`return ApiResponse.success(merchantStatsService.getProductStatsForExport(merchantId, startDate, endDate));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(merchantStatsService.getProductStatsForExport(merchantId, startDate, endDate));
```

`MerchantStatsServiceImpl.getProductStatsForExport`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:58`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantStatsServiceImpl.getProductStatsForExport），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 29. `GET /api/admin/operations/merchant-stats/monthly` — 获取月度统计：获取商家指定月份的统计数据

- **接口标识**：`GET /api/admin/operations/merchant-stats/monthly`（Controller：`MerchantStatsController.getMonthlyStats`，`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:174`；方法头行 `176`）
- **模块/用途**：`currency-i18n-region-operations`；获取月度统计：获取商家指定月份的统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `MerchantStatsController.getMonthlyStats`（`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:176`）
  - `MerchantStatsServiceImpl.getMonthlyStats`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:78`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantStatsController.getMonthlyStats` → `MerchantStatsServiceImpl.getMonthlyStats` [遗留核心业务]（MerchantStatsController:179）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantStatsServiceImpl.getMonthlyStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 179 行）：`return merchantStatsService.getMonthlyStats(merchantId, month);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return merchantStatsService.getMonthlyStats(merchantId, month);
```

`MerchantStatsServiceImpl.getMonthlyStats`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:78`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantStatsServiceImpl.getMonthlyStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 30. `GET /api/admin/operations/merchant-stats/yearly` — 获取年度统计：获取商家指定年度的统计数据

- **接口标识**：`GET /api/admin/operations/merchant-stats/yearly`（Controller：`MerchantStatsController.getYearlyStats`，`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:185`；方法头行 `187`）
- **模块/用途**：`currency-i18n-region-operations`；获取年度统计：获取商家指定年度的统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `MerchantStatsController.getYearlyStats`（`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:187`）
  - `MerchantStatsServiceImpl.getYearlyStats`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:83`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantStatsController.getYearlyStats` → `MerchantStatsServiceImpl.getYearlyStats` [遗留核心业务]（MerchantStatsController:190）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantStatsServiceImpl.getYearlyStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 190 行）：`return merchantStatsService.getYearlyStats(merchantId, year);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return merchantStatsService.getYearlyStats(merchantId, year);
```

`MerchantStatsServiceImpl.getYearlyStats`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:83`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantStatsServiceImpl.getYearlyStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 31. `GET /api/admin/operations/merchant-stats/products/ranking` — 获取商品销售排行：获取指定时间范围内的商品销售排行榜

- **接口标识**：`GET /api/admin/operations/merchant-stats/products/ranking`（Controller：`MerchantStatsController.getProductSalesRanking`，`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:196`；方法头行 `198`）
- **模块/用途**：`currency-i18n-region-operations`；获取商品销售排行：获取指定时间范围内的商品销售排行榜
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `MerchantStatsController.getProductSalesRanking`（`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:198`）
  - `MerchantStatsServiceImpl.getProductSalesRanking`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:88`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantStatsController.getProductSalesRanking` → `MerchantStatsServiceImpl.getProductSalesRanking` [遗留核心业务]（MerchantStatsController:203）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantStatsServiceImpl.getProductSalesRanking`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 203 行）：`return merchantStatsService.getProductSalesRanking(merchantId, limit, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return merchantStatsService.getProductSalesRanking(merchantId, limit, startDate, endDate);
```

`MerchantStatsServiceImpl.getProductSalesRanking`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:88`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantStatsServiceImpl.getProductSalesRanking），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 32. `GET /api/admin/operations/merchant-stats/services/ranking` — 获取服务预约排行：获取指定时间范围内的服务预约排行榜

- **接口标识**：`GET /api/admin/operations/merchant-stats/services/ranking`（Controller：`MerchantStatsController.getServiceBookingRanking`，`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:209`；方法头行 `211`）
- **模块/用途**：`currency-i18n-region-operations`；获取服务预约排行：获取指定时间范围内的服务预约排行榜
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `MerchantStatsController.getServiceBookingRanking`（`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:211`）
  - `MerchantStatsServiceImpl.getServiceBookingRanking`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:93`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantStatsController.getServiceBookingRanking` → `MerchantStatsServiceImpl.getServiceBookingRanking` [遗留核心业务]（MerchantStatsController:216）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantStatsServiceImpl.getServiceBookingRanking`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 216 行）：`return merchantStatsService.getServiceBookingRanking(merchantId, limit, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return merchantStatsService.getServiceBookingRanking(merchantId, limit, startDate, endDate);
```

`MerchantStatsServiceImpl.getServiceBookingRanking`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:93`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantStatsServiceImpl.getServiceBookingRanking），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 33. `GET /api/admin/operations/merchant-stats/customers` — 获取客户统计：获取指定时间范围内的客户统计数据

- **接口标识**：`GET /api/admin/operations/merchant-stats/customers`（Controller：`MerchantStatsController.getCustomerStats`，`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:222`；方法头行 `224`）
- **模块/用途**：`currency-i18n-region-operations`；获取客户统计：获取指定时间范围内的客户统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `MerchantStatsController.getCustomerStats`（`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:224`）
  - `MerchantStatsServiceImpl.getCustomerStats`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:98`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantStatsController.getCustomerStats` → `MerchantStatsServiceImpl.getCustomerStats` [遗留核心业务]（MerchantStatsController:228）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantStatsServiceImpl.getCustomerStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 228 行）：`return merchantStatsService.getCustomerStats(merchantId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return merchantStatsService.getCustomerStats(merchantId, startDate, endDate);
```

`MerchantStatsServiceImpl.getCustomerStats`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:98`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantStatsServiceImpl.getCustomerStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 34. `GET /api/admin/operations/merchant-stats/orders/trend` — 获取订单趋势：获取订单数量趋势数据

- **接口标识**：`GET /api/admin/operations/merchant-stats/orders/trend`（Controller：`MerchantStatsController.getOrderTrend`，`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:234`；方法头行 `236`）
- **模块/用途**：`currency-i18n-region-operations`；获取订单趋势：获取订单数量趋势数据
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `MerchantStatsController.getOrderTrend`（`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:236`）
  - `MerchantStatsServiceImpl.getOrderTrend`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:103`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantStatsController.getOrderTrend` → `MerchantStatsServiceImpl.getOrderTrend` [遗留核心业务]（MerchantStatsController:241）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantStatsServiceImpl.getOrderTrend`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 241 行）：`return merchantStatsService.getOrderTrend(merchantId, startDate, endDate, groupBy);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return merchantStatsService.getOrderTrend(merchantId, startDate, endDate, groupBy);
```

`MerchantStatsServiceImpl.getOrderTrend`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:103`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantStatsServiceImpl.getOrderTrend），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 35. `GET /api/admin/operations/merchant-stats/revenue/trend` — 获取收入趋势：获取收入趋势数据

- **接口标识**：`GET /api/admin/operations/merchant-stats/revenue/trend`（Controller：`MerchantStatsController.getRevenueTrend`，`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:247`；方法头行 `249`）
- **模块/用途**：`currency-i18n-region-operations`；获取收入趋势：获取收入趋势数据
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `MerchantStatsController.getRevenueTrend`（`src/main/java/com/petshop/controller/operations/MerchantStatsController.java:249`）
  - `MerchantStatsServiceImpl.getRevenueTrend`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:108`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantStatsController.getRevenueTrend` → `MerchantStatsServiceImpl.getRevenueTrend` [遗留核心业务]（MerchantStatsController:254）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantStatsServiceImpl.getRevenueTrend`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 254 行）：`return merchantStatsService.getRevenueTrend(merchantId, startDate, endDate, groupBy);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return merchantStatsService.getRevenueTrend(merchantId, startDate, endDate, groupBy);
```

`MerchantStatsServiceImpl.getRevenueTrend`（`src/main/java/com/petshop/service/impl/MerchantStatsServiceImpl.java:108`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantStatsServiceImpl.getRevenueTrend），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 36. `GET /api/admin/operations/service-dispute/list` — 分页查询服务纠纷列表：支持按商家、用户、状态、类型筛选

- **接口标识**：`GET /api/admin/operations/service-dispute/list`（Controller：`ServiceDisputeController.getList`，`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:34`；方法头行 `36`）
- **模块/用途**：`currency-i18n-region-operations`；分页查询服务纠纷列表：支持按商家、用户、状态、类型筛选
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ServiceDisputeController.getList`（`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:36`）
  - `ServiceDisputeServiceImpl.getServiceDisputePage`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:22`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceDisputeController.getList` → `ServiceDisputeServiceImpl.getServiceDisputePage` [遗留核心业务]（ServiceDisputeController:43）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceDisputeServiceImpl.getServiceDisputePage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 43 行）：`return serviceDisputeService.getServiceDisputePage(merchantId, userId, status, disputeType, pageNum, pageSize);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return serviceDisputeService.getServiceDisputePage(merchantId, userId, status, disputeType, pageNum, pageSize);
```

`ServiceDisputeServiceImpl.getServiceDisputePage`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:22`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceDisputeServiceImpl.getServiceDisputePage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 37. `GET /api/admin/operations/service-dispute/{id}` — 查询服务纠纷详情：根据纠纷 ID 查询详细信息

- **接口标识**：`GET /api/admin/operations/service-dispute/{id}`（Controller：`ServiceDisputeController.getDetail`，`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:49`；方法头行 `51`）
- **模块/用途**：`currency-i18n-region-operations`；查询服务纠纷详情：根据纠纷 ID 查询详细信息
- **返回类型**：`ApiResponse<ServiceDispute>`

**主要调用链**

- `ServiceDisputeController.getDetail`（`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:51`）
  - `ServiceDisputeServiceImpl.getServiceDisputeDetail`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:27`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceDisputeController.getDetail` → `ServiceDisputeServiceImpl.getServiceDisputeDetail` [遗留核心业务]（ServiceDisputeController:53）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceDisputeServiceImpl.getServiceDisputeDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 53 行）：`return serviceDisputeService.getServiceDisputeDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return serviceDisputeService.getServiceDisputeDetail(id);
```

`ServiceDisputeServiceImpl.getServiceDisputeDetail`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:27`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceDisputeServiceImpl.getServiceDisputeDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 38. `POST /api/admin/operations/service-dispute/create` — 创建服务纠纷记录：新增服务纠纷

- **接口标识**：`POST /api/admin/operations/service-dispute/create`（Controller：`ServiceDisputeController.create`，`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:59`；方法头行 `61`）
- **模块/用途**：`currency-i18n-region-operations`；创建服务纠纷记录：新增服务纠纷
- **返回类型**：`ApiResponse<ServiceDispute>`

**主要调用链**

- `ServiceDisputeController.create`（`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:61`）
  - `ServiceDisputeServiceImpl.createServiceDispute`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:32`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceDisputeController.create` → `ServiceDisputeServiceImpl.createServiceDispute` [遗留核心业务]（ServiceDisputeController:63）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceDisputeServiceImpl.createServiceDispute`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 63 行）：`return serviceDisputeService.createServiceDispute(serviceDispute);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return serviceDisputeService.createServiceDispute(serviceDispute);
```

`ServiceDisputeServiceImpl.createServiceDispute`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:32`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceDisputeServiceImpl.createServiceDispute），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 39. `PUT /api/admin/operations/service-dispute/update` — 更新服务纠纷：修改服务纠纷信息

- **接口标识**：`PUT /api/admin/operations/service-dispute/update`（Controller：`ServiceDisputeController.update`，`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:69`；方法头行 `71`）
- **模块/用途**：`currency-i18n-region-operations`；更新服务纠纷：修改服务纠纷信息
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ServiceDisputeController.update`（`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:71`）
  - `ServiceDisputeServiceImpl.updateServiceDispute`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:37`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceDisputeController.update` → `ServiceDisputeServiceImpl.updateServiceDispute` [遗留核心业务]（ServiceDisputeController:73）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceDisputeServiceImpl.updateServiceDispute`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 73 行）：`return serviceDisputeService.updateServiceDispute(serviceDispute);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return serviceDisputeService.updateServiceDispute(serviceDispute);
```

`ServiceDisputeServiceImpl.updateServiceDispute`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:37`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceDisputeServiceImpl.updateServiceDispute），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 40. `DELETE /api/admin/operations/service-dispute/{id}` — 删除服务纠纷：删除已完成的纠纷记录

- **接口标识**：`DELETE /api/admin/operations/service-dispute/{id}`（Controller：`ServiceDisputeController.delete`，`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:79`；方法头行 `81`）
- **模块/用途**：`currency-i18n-region-operations`；删除服务纠纷：删除已完成的纠纷记录
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ServiceDisputeController.delete`（`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:81`）
  - `ServiceDisputeServiceImpl.deleteServiceDispute`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:42`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceDisputeController.delete` → `ServiceDisputeServiceImpl.deleteServiceDispute` [遗留核心业务]（ServiceDisputeController:83）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceDisputeServiceImpl.deleteServiceDispute`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 83 行）：`return serviceDisputeService.deleteServiceDispute(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return serviceDisputeService.deleteServiceDispute(id);
```

`ServiceDisputeServiceImpl.deleteServiceDispute`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:42`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceDisputeServiceImpl.deleteServiceDispute），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 41. `PUT /api/admin/operations/service-dispute/{id}/accept` — 受理纠纷：平台客服受理纠纷

- **接口标识**：`PUT /api/admin/operations/service-dispute/{id}/accept`（Controller：`ServiceDisputeController.accept`，`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:89`；方法头行 `91`）
- **模块/用途**：`currency-i18n-region-operations`；受理纠纷：平台客服受理纠纷
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ServiceDisputeController.accept`（`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:91`）
  - `ServiceDisputeServiceImpl.acceptDispute`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:47`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceDisputeController.accept` → `ServiceDisputeServiceImpl.acceptDispute` [遗留核心业务]（ServiceDisputeController:95）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceDisputeServiceImpl.acceptDispute`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 95 行）：`return serviceDisputeService.acceptDispute(id, handlerId, opinion);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return serviceDisputeService.acceptDispute(id, handlerId, opinion);
```

`ServiceDisputeServiceImpl.acceptDispute`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:47`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceDisputeServiceImpl.acceptDispute），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 42. `PUT /api/admin/operations/service-dispute/{id}/handle` — 处理纠纷：平台仲裁员处理纠纷

- **接口标识**：`PUT /api/admin/operations/service-dispute/{id}/handle`（Controller：`ServiceDisputeController.handle`，`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:101`；方法头行 `103`）
- **模块/用途**：`currency-i18n-region-operations`；处理纠纷：平台仲裁员处理纠纷
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ServiceDisputeController.handle`（`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:103`）
  - `ServiceDisputeServiceImpl.handleDispute`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:52`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceDisputeController.handle` → `ServiceDisputeServiceImpl.handleDispute` [遗留核心业务]（ServiceDisputeController:110）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceDisputeServiceImpl.handleDispute`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 110 行）：`return serviceDisputeService.handleDispute(id, handlerId, result, refundAmount, compensationAmount, description);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return serviceDisputeService.handleDispute(id, handlerId, result, refundAmount, compensationAmount, description);
```

`ServiceDisputeServiceImpl.handleDispute`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:52`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceDisputeServiceImpl.handleDispute），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 43. `PUT /api/admin/operations/service-dispute/{id}/cancel` — 取消纠纷：用户撤回纠纷申请

- **接口标识**：`PUT /api/admin/operations/service-dispute/{id}/cancel`（Controller：`ServiceDisputeController.cancel`，`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:116`；方法头行 `118`）
- **模块/用途**：`currency-i18n-region-operations`；取消纠纷：用户撤回纠纷申请
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ServiceDisputeController.cancel`（`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:118`）
  - `ServiceDisputeServiceImpl.cancelDispute`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:60`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceDisputeController.cancel` → `ServiceDisputeServiceImpl.cancelDispute` [遗留核心业务]（ServiceDisputeController:122）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceDisputeServiceImpl.cancelDispute`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 122 行）：`return serviceDisputeService.cancelDispute(id, userId, reason);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return serviceDisputeService.cancelDispute(id, userId, reason);
```

`ServiceDisputeServiceImpl.cancelDispute`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:60`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceDisputeServiceImpl.cancelDispute），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 44. `POST /api/admin/operations/service-dispute/process` — 添加处理流程记录：记录纠纷处理过程

- **接口标识**：`POST /api/admin/operations/service-dispute/process`（Controller：`ServiceDisputeController.addProcess`，`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:128`；方法头行 `130`）
- **模块/用途**：`currency-i18n-region-operations`；添加处理流程记录：记录纠纷处理过程
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ServiceDisputeController.addProcess`（`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:130`）
  - `ServiceDisputeServiceImpl.addProcessRecord`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:65`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceDisputeController.addProcess` → `ServiceDisputeServiceImpl.addProcessRecord` [遗留核心业务]（ServiceDisputeController:132）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceDisputeServiceImpl.addProcessRecord`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 132 行）：`return serviceDisputeService.addProcessRecord(disputeProcess);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return serviceDisputeService.addProcessRecord(disputeProcess);
```

`ServiceDisputeServiceImpl.addProcessRecord`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:65`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceDisputeServiceImpl.addProcessRecord），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 45. `GET /api/admin/operations/service-dispute/{id}/process` — 查询纠纷处理流程：获取纠纷的完整处理流程

- **接口标识**：`GET /api/admin/operations/service-dispute/{id}/process`（Controller：`ServiceDisputeController.getProcess`，`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:138`；方法头行 `140`）
- **模块/用途**：`currency-i18n-region-operations`；查询纠纷处理流程：获取纠纷的完整处理流程
- **返回类型**：`ApiResponse<List<DisputeProcess>>`

**主要调用链**

- `ServiceDisputeController.getProcess`（`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:140`）
  - `ServiceDisputeServiceImpl.getProcessRecords`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:70`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceDisputeController.getProcess` → `ServiceDisputeServiceImpl.getProcessRecords` [遗留核心业务]（ServiceDisputeController:142）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceDisputeServiceImpl.getProcessRecords`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 142 行）：`return serviceDisputeService.getProcessRecords(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return serviceDisputeService.getProcessRecords(id);
```

`ServiceDisputeServiceImpl.getProcessRecords`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:70`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceDisputeServiceImpl.getProcessRecords），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 46. `GET /api/admin/operations/service-dispute/pending` — 查询待处理纠纷：获取所有待处理的纠纷

- **接口标识**：`GET /api/admin/operations/service-dispute/pending`（Controller：`ServiceDisputeController.getPending`，`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:148`；方法头行 `150`）
- **模块/用途**：`currency-i18n-region-operations`；查询待处理纠纷：获取所有待处理的纠纷
- **返回类型**：`ApiResponse<List<ServiceDispute>>`

**主要调用链**

- `ServiceDisputeController.getPending`（`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:150`）
  - `ServiceDisputeServiceImpl.getPendingDisputes`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:75`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceDisputeController.getPending` → `ServiceDisputeServiceImpl.getPendingDisputes` [遗留核心业务]（ServiceDisputeController:151）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceDisputeServiceImpl.getPendingDisputes`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 151 行）：`return serviceDisputeService.getPendingDisputes();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return serviceDisputeService.getPendingDisputes();
```

`ServiceDisputeServiceImpl.getPendingDisputes`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:75`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceDisputeServiceImpl.getPendingDisputes），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 47. `GET /api/admin/operations/service-dispute/statistics` — 统计纠纷数据：统计纠纷处理情况

- **接口标识**：`GET /api/admin/operations/service-dispute/statistics`（Controller：`ServiceDisputeController.getStatistics`，`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:157`；方法头行 `159`）
- **模块/用途**：`currency-i18n-region-operations`；统计纠纷数据：统计纠纷处理情况
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ServiceDisputeController.getStatistics`（`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:159`）
  - `ServiceDisputeServiceImpl.getDisputeStatistics`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:80`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceDisputeController.getStatistics` → `ServiceDisputeServiceImpl.getDisputeStatistics` [遗留核心业务]（ServiceDisputeController:161）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceDisputeServiceImpl.getDisputeStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 161 行）：`return serviceDisputeService.getDisputeStatistics(merchantId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return serviceDisputeService.getDisputeStatistics(merchantId);
```

`ServiceDisputeServiceImpl.getDisputeStatistics`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:80`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceDisputeServiceImpl.getDisputeStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 48. `PUT /api/admin/operations/service-dispute/{id}/assign` — 分配处理人：为纠纷分配客服或仲裁员处理

- **接口标识**：`PUT /api/admin/operations/service-dispute/{id}/assign`（Controller：`ServiceDisputeController.assignHandler`，`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:167`；方法头行 `169`）
- **模块/用途**：`currency-i18n-region-operations`；分配处理人：为纠纷分配客服或仲裁员处理
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ServiceDisputeController.assignHandler`（`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:169`）
  - `ServiceDisputeServiceImpl.assignHandler`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:85`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceDisputeController.assignHandler` → `ServiceDisputeServiceImpl.assignHandler` [遗留核心业务]（ServiceDisputeController:174）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceDisputeServiceImpl.assignHandler`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 174 行）：`return serviceDisputeService.assignHandler(id, handlerId, handlerName, handlerType);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return serviceDisputeService.assignHandler(id, handlerId, handlerName, handlerType);
```

`ServiceDisputeServiceImpl.assignHandler`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:85`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceDisputeServiceImpl.assignHandler），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 49. `PUT /api/admin/operations/service-dispute/{id}/audit` — 审核纠纷：平台管理员审核纠纷申请

- **接口标识**：`PUT /api/admin/operations/service-dispute/{id}/audit`（Controller：`ServiceDisputeController.auditDispute`，`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:180`；方法头行 `182`）
- **模块/用途**：`currency-i18n-region-operations`；审核纠纷：平台管理员审核纠纷申请
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ServiceDisputeController.auditDispute`（`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:182`）
  - `ServiceDisputeServiceImpl.auditDispute`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:90`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceDisputeController.auditDispute` → `ServiceDisputeServiceImpl.auditDispute` [遗留核心业务]（ServiceDisputeController:187）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceDisputeServiceImpl.auditDispute`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 187 行）：`return serviceDisputeService.auditDispute(id, auditorId, auditResult, auditOpinion);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return serviceDisputeService.auditDispute(id, auditorId, auditResult, auditOpinion);
```

`ServiceDisputeServiceImpl.auditDispute`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:90`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceDisputeServiceImpl.auditDispute），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 50. `PUT /api/admin/operations/service-dispute/{id}/mediate` — 协调纠纷：平台客服协调双方的纠纷

- **接口标识**：`PUT /api/admin/operations/service-dispute/{id}/mediate`（Controller：`ServiceDisputeController.mediateDispute`，`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:193`；方法头行 `195`）
- **模块/用途**：`currency-i18n-region-operations`；协调纠纷：平台客服协调双方的纠纷
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ServiceDisputeController.mediateDispute`（`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:195`）
  - `ServiceDisputeServiceImpl.mediateDispute`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:95`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceDisputeController.mediateDispute` → `ServiceDisputeServiceImpl.mediateDispute` [遗留核心业务]（ServiceDisputeController:201）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceDisputeServiceImpl.mediateDispute`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 201 行）：`return serviceDisputeService.mediateDispute(id, handlerId, mediationResult, mediationOpinion, refundAmount);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return serviceDisputeService.mediateDispute(id, handlerId, mediationResult, mediationOpinion, refundAmount);
```

`ServiceDisputeServiceImpl.mediateDispute`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:95`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceDisputeServiceImpl.mediateDispute），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 51. `PUT /api/admin/operations/service-dispute/{id}/arbitrate` — 仲裁纠纷：平台仲裁员对纠纷进行最终仲裁

- **接口标识**：`PUT /api/admin/operations/service-dispute/{id}/arbitrate`（Controller：`ServiceDisputeController.arbitrateDispute`，`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:207`；方法头行 `209`）
- **模块/用途**：`currency-i18n-region-operations`；仲裁纠纷：平台仲裁员对纠纷进行最终仲裁
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ServiceDisputeController.arbitrateDispute`（`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:209`）
  - `ServiceDisputeServiceImpl.arbitrateDispute`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:101`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceDisputeController.arbitrateDispute` → `ServiceDisputeServiceImpl.arbitrateDispute` [遗留核心业务]（ServiceDisputeController:216）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceDisputeServiceImpl.arbitrateDispute`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 216 行）：`return serviceDisputeService.arbitrateDispute(id, arbitratorId, arbitrationResult, arbitrationOpinion, refundAmount, compensationAmount);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return serviceDisputeService.arbitrateDispute(id, arbitratorId, arbitrationResult, arbitrationOpinion, refundAmount, compensationAmount);
```

`ServiceDisputeServiceImpl.arbitrateDispute`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:101`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceDisputeServiceImpl.arbitrateDispute），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 52. `PUT /api/admin/operations/service-dispute/{id}/merchant-response` — 商家回应纠纷：商家对用户的纠纷申请进行回应

- **接口标识**：`PUT /api/admin/operations/service-dispute/{id}/merchant-response`（Controller：`ServiceDisputeController.merchantResponse`，`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:222`；方法头行 `224`）
- **模块/用途**：`currency-i18n-region-operations`；商家回应纠纷：商家对用户的纠纷申请进行回应
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ServiceDisputeController.merchantResponse`（`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:224`）
  - `ServiceDisputeServiceImpl.merchantResponse`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:108`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceDisputeController.merchantResponse` → `ServiceDisputeServiceImpl.merchantResponse` [遗留核心业务]（ServiceDisputeController:229）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceDisputeServiceImpl.merchantResponse`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 229 行）：`return serviceDisputeService.merchantResponse(id, merchantId, response, responseAttachments);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return serviceDisputeService.merchantResponse(id, merchantId, response, responseAttachments);
```

`ServiceDisputeServiceImpl.merchantResponse`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:108`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceDisputeServiceImpl.merchantResponse），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 53. `PUT /api/admin/operations/service-dispute/{id}/confirm` — 用户确认处理结果：用户对纠纷处理结果进行确认和评分

- **接口标识**：`PUT /api/admin/operations/service-dispute/{id}/confirm`（Controller：`ServiceDisputeController.confirmResult`，`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:235`；方法头行 `237`）
- **模块/用途**：`currency-i18n-region-operations`；用户确认处理结果：用户对纠纷处理结果进行确认和评分
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ServiceDisputeController.confirmResult`（`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:237`）
  - `ServiceDisputeServiceImpl.confirmResult`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:113`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceDisputeController.confirmResult` → `ServiceDisputeServiceImpl.confirmResult` [遗留核心业务]（ServiceDisputeController:241）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceDisputeServiceImpl.confirmResult`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 241 行）：`return serviceDisputeService.confirmResult(id, userId, satisfaction);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return serviceDisputeService.confirmResult(id, userId, satisfaction);
```

`ServiceDisputeServiceImpl.confirmResult`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:113`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceDisputeServiceImpl.confirmResult），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 54. `PUT /api/admin/operations/service-dispute/{id}/close` — 关闭纠纷：关闭已处理的纠纷记录

- **接口标识**：`PUT /api/admin/operations/service-dispute/{id}/close`（Controller：`ServiceDisputeController.closeDispute`，`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:247`；方法头行 `249`）
- **模块/用途**：`currency-i18n-region-operations`；关闭纠纷：关闭已处理的纠纷记录
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ServiceDisputeController.closeDispute`（`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:249`）
  - `ServiceDisputeServiceImpl.closeDispute`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:118`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceDisputeController.closeDispute` → `ServiceDisputeServiceImpl.closeDispute` [遗留核心业务]（ServiceDisputeController:253）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceDisputeServiceImpl.closeDispute`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 253 行）：`return serviceDisputeService.closeDispute(id, operatorId, closeReason);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return serviceDisputeService.closeDispute(id, operatorId, closeReason);
```

`ServiceDisputeServiceImpl.closeDispute`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:118`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceDisputeServiceImpl.closeDispute），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 55. `PUT /api/admin/operations/service-dispute/batch-assign` — 批量分配处理人：批量为多个纠纷分配同一个处理人

- **接口标识**：`PUT /api/admin/operations/service-dispute/batch-assign`（Controller：`ServiceDisputeController.batchAssignHandler`，`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:259`；方法头行 `261`）
- **模块/用途**：`currency-i18n-region-operations`；批量分配处理人：批量为多个纠纷分配同一个处理人
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ServiceDisputeController.batchAssignHandler`（`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:261`）
  - `ServiceDisputeServiceImpl.batchAssignHandler`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:123`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceDisputeController.batchAssignHandler` → `ServiceDisputeServiceImpl.batchAssignHandler` [遗留核心业务]（ServiceDisputeController:265）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceDisputeServiceImpl.batchAssignHandler`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 265 行）：`return serviceDisputeService.batchAssignHandler(ids, handlerId, handlerName);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return serviceDisputeService.batchAssignHandler(ids, handlerId, handlerName);
```

`ServiceDisputeServiceImpl.batchAssignHandler`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:123`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceDisputeServiceImpl.batchAssignHandler），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 56. `GET /api/admin/operations/service-dispute/merchant/{merchantId}` — 查询商家纠纷列表：获取指定商家的所有纠纷

- **接口标识**：`GET /api/admin/operations/service-dispute/merchant/{merchantId}`（Controller：`ServiceDisputeController.getMerchantDisputes`，`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:271`；方法头行 `273`）
- **模块/用途**：`currency-i18n-region-operations`；查询商家纠纷列表：获取指定商家的所有纠纷
- **返回类型**：`ApiResponse<List<ServiceDispute>>`

**主要调用链**

- `ServiceDisputeController.getMerchantDisputes`（`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:273`）
  - `ServiceDisputeServiceImpl.getMerchantDisputes`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:128`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceDisputeController.getMerchantDisputes` → `ServiceDisputeServiceImpl.getMerchantDisputes` [遗留核心业务]（ServiceDisputeController:276）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceDisputeServiceImpl.getMerchantDisputes`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 276 行）：`return serviceDisputeService.getMerchantDisputes(merchantId, status);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return serviceDisputeService.getMerchantDisputes(merchantId, status);
```

`ServiceDisputeServiceImpl.getMerchantDisputes`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:128`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceDisputeServiceImpl.getMerchantDisputes），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 57. `GET /api/admin/operations/service-dispute/user/{userId}` — 查询用户纠纷列表：获取指定用户的所有纠纷

- **接口标识**：`GET /api/admin/operations/service-dispute/user/{userId}`（Controller：`ServiceDisputeController.getUserDisputes`，`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:282`；方法头行 `284`）
- **模块/用途**：`currency-i18n-region-operations`；查询用户纠纷列表：获取指定用户的所有纠纷
- **返回类型**：`ApiResponse<List<ServiceDispute>>`

**主要调用链**

- `ServiceDisputeController.getUserDisputes`（`src/main/java/com/petshop/controller/operations/ServiceDisputeController.java:284`）
  - `ServiceDisputeServiceImpl.getUserDisputes`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:133`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceDisputeController.getUserDisputes` → `ServiceDisputeServiceImpl.getUserDisputes` [遗留核心业务]（ServiceDisputeController:287）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceDisputeServiceImpl.getUserDisputes`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 287 行）：`return serviceDisputeService.getUserDisputes(userId, status);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return serviceDisputeService.getUserDisputes(userId, status);
```

`ServiceDisputeServiceImpl.getUserDisputes`（`src/main/java/com/petshop/service/operations/impl/ServiceDisputeServiceImpl.java:133`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceDisputeServiceImpl.getUserDisputes），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。