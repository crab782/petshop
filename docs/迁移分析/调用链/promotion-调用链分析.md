# promotion（促销）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/promotion-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

## 1. 范围与口径

- 本模块接口数：**36**（来自接口清单；相同 URL 不同 Method 分行；多路径映射分行）。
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
| Controller 数 | 3 |
| 接口数 | 36 |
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
| 1 | `GET /api/promotion/full-reduction` | `PromotionFullReductionController.getList` | PromotionFullReductionController.getList → PromotionFullReductionServiceImpl.search | — | — | — | 1 |
| 2 | `GET /api/promotion/full-reduction/{id}` | `PromotionFullReductionController.getById` | PromotionFullReductionController.getById → PromotionFullReductionServiceImpl.getById | — | — | — | 1 |
| 3 | `POST /api/promotion/full-reduction` | `PromotionFullReductionController.create` | PromotionFullReductionController.create → PromotionFullReductionServiceImpl.create | — | — | — | 1 |
| 4 | `PUT /api/promotion/full-reduction/{id}` | `PromotionFullReductionController.update` | PromotionFullReductionController.update → PromotionFullReductionServiceImpl.update | — | — | — | 1 |
| 5 | `DELETE /api/promotion/full-reduction/{id}` | `PromotionFullReductionController.delete` | PromotionFullReductionController.delete → PromotionFullReductionServiceImpl.delete | — | — | — | 1 |
| 6 | `POST /api/promotion/full-reduction/{id}/start` | `PromotionFullReductionController.start` | PromotionFullReductionController.start → PromotionFullReductionServiceImpl.start | — | — | — | 1 |
| 7 | `POST /api/promotion/full-reduction/{id}/end` | `PromotionFullReductionController.end` | PromotionFullReductionController.end → PromotionFullReductionServiceImpl.end | — | — | — | 1 |
| 8 | `POST /api/promotion/full-reduction/check` | `PromotionFullReductionController.checkEligibility` | PromotionFullReductionController.checkEligibility → PromotionFullReductionServiceImpl.checkEligibility → PromotionFullReductionServiceImpl.calculateDiscount | — | — | — | 1 |
| 9 | `POST /api/promotion/full-reduction/calculate` | `PromotionFullReductionController.calculateDiscount` | PromotionFullReductionController.calculateDiscount → PromotionFullReductionServiceImpl.calculateDiscount | — | — | — | 1 |
| 10 | `GET /api/admin/flash-sales` | `FlashSaleController.getFlashSales` | FlashSaleController.getFlashSales → FlashSaleServiceImpl.getFlashSales | — | — | — | 1 |
| 11 | `GET /api/admin/flash-sales/search` | `FlashSaleController.searchFlashSales` | FlashSaleController.searchFlashSales → FlashSaleServiceImpl.searchFlashSales | — | — | — | 1 |
| 12 | `GET /api/admin/flash-sales/{id}` | `FlashSaleController.getFlashSaleById` | FlashSaleController.getFlashSaleById → FlashSaleServiceImpl.getFlashSaleById | — | — | — | 1 |
| 13 | `POST /api/admin/flash-sales` | `FlashSaleController.createFlashSale` | FlashSaleController.createFlashSale → FlashSaleServiceImpl.createFlashSale | — | — | — | 1 |
| 14 | `PUT /api/admin/flash-sales/{id}` | `FlashSaleController.updateFlashSale` | FlashSaleController.updateFlashSale → FlashSaleServiceImpl.updateFlashSale | — | — | — | 1 |
| 15 | `DELETE /api/admin/flash-sales/{id}` | `FlashSaleController.deleteFlashSale` | FlashSaleController.deleteFlashSale → FlashSaleServiceImpl.deleteFlashSale | — | — | — | 1 |
| 16 | `DELETE /api/admin/flash-sales/batch` | `FlashSaleController.batchDeleteFlashSales` | FlashSaleController.batchDeleteFlashSales → FlashSaleServiceImpl.batchDeleteFlashSales | — | — | — | 1 |
| 17 | `PUT /api/admin/flash-sales/{id}/start` | `FlashSaleController.startFlashSale` | FlashSaleController.startFlashSale → FlashSaleServiceImpl.startFlashSale | — | — | — | 1 |
| 18 | `PUT /api/admin/flash-sales/{id}/end` | `FlashSaleController.endFlashSale` | FlashSaleController.endFlashSale → FlashSaleServiceImpl.endFlashSale | — | — | — | 1 |
| 19 | `GET /api/admin/flash-sales/active` | `FlashSaleController.getActiveFlashSales` | FlashSaleController.getActiveFlashSales → FlashSaleServiceImpl.getActiveFlashSalesDTO | — | — | — | 1 |
| 20 | `POST /api/admin/flash-sales/{id}/order` | `FlashSaleController.placeFlashOrder` | FlashSaleController.placeFlashOrder → FlashSaleServiceImpl.placeFlashOrder | — | — | — | 1 |
| 21 | `GET /api/admin/flash-sales/{id}/orders` | `FlashSaleController.getFlashOrders` | FlashSaleController.getFlashOrders → FlashSaleServiceImpl.getFlashOrders | — | — | — | 1 |
| 22 | `GET /api/admin/flash-sales/{id}/stats` | `FlashSaleController.getFlashSaleStatistics` | FlashSaleController.getFlashSaleStatistics → FlashSaleServiceImpl.getFlashSaleStatistics | — | — | — | 1 |
| 23 | `GET /api/admin/flash-sales/user/{userId}/history` | `FlashSaleController.getFlashOrderHistory` | FlashSaleController.getFlashOrderHistory → FlashSaleServiceImpl.getFlashOrderHistory | — | — | — | 1 |
| 24 | `GET /api/admin/group-buying` | `GroupBuyingController.getGroupBuyings` | GroupBuyingController.getGroupBuyings → GroupBuyingServiceImpl.getGroupBuyings | — | — | — | 1 |
| 25 | `GET /api/admin/group-buying/search` | `GroupBuyingController.searchGroupBuyings` | GroupBuyingController.searchGroupBuyings → GroupBuyingServiceImpl.searchGroupBuyings | — | — | — | 1 |
| 26 | `GET /api/admin/group-buying/{id}` | `GroupBuyingController.getGroupBuyingById` | GroupBuyingController.getGroupBuyingById → GroupBuyingServiceImpl.getGroupBuyingById | — | — | — | 1 |
| 27 | `POST /api/admin/group-buying` | `GroupBuyingController.createGroupBuying` | GroupBuyingController.createGroupBuying → GroupBuyingServiceImpl.createGroupBuying | — | — | — | 1 |
| 28 | `PUT /api/admin/group-buying/{id}` | `GroupBuyingController.updateGroupBuying` | GroupBuyingController.updateGroupBuying → GroupBuyingServiceImpl.updateGroupBuying | — | — | — | 1 |
| 29 | `DELETE /api/admin/group-buying/{id}` | `GroupBuyingController.deleteGroupBuying` | GroupBuyingController.deleteGroupBuying → GroupBuyingServiceImpl.deleteGroupBuying | — | — | — | 1 |
| 30 | `DELETE /api/admin/group-buying/batch` | `GroupBuyingController.batchDeleteGroupBuyings` | GroupBuyingController.batchDeleteGroupBuyings → GroupBuyingServiceImpl.batchDeleteGroupBuyings | — | — | — | 1 |
| 31 | `PUT /api/admin/group-buying/{id}/start` | `GroupBuyingController.startGroupBuying` | GroupBuyingController.startGroupBuying → GroupBuyingServiceImpl.startGroupBuying | — | — | — | 1 |
| 32 | `PUT /api/admin/group-buying/{id}/end` | `GroupBuyingController.endGroupBuying` | GroupBuyingController.endGroupBuying → GroupBuyingServiceImpl.endGroupBuying | — | — | — | 1 |
| 33 | `POST /api/admin/group-buying/{id}/join` | `GroupBuyingController.joinGroupBuying` | GroupBuyingController.joinGroupBuying → GroupBuyingServiceImpl.joinGroupBuying | — | — | — | 1 |
| 34 | `GET /api/admin/group-buying/{id}/orders` | `GroupBuyingController.getGroupOrders` | GroupBuyingController.getGroupOrders → GroupBuyingServiceImpl.getGroupOrders | — | — | — | 1 |
| 35 | `GET /api/admin/group-buying/{id}/stats` | `GroupBuyingController.getGroupBuyingStatistics` | GroupBuyingController.getGroupBuyingStatistics → GroupBuyingServiceImpl.getGroupBuyingStatistics | — | — | — | 1 |
| 36 | `GET /api/admin/group-buying/user/{userId}/history` | `GroupBuyingController.getGroupOrderHistory` | GroupBuyingController.getGroupOrderHistory → GroupBuyingServiceImpl.getGroupOrderHistory | — | — | — | 1 |

## 4. 逐接口调用链明细

### 1. `GET /api/promotion/full-reduction` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/promotion/full-reduction`（Controller：`PromotionFullReductionController.getList`，`src/main/java/com/petshop/controller/promotion/PromotionFullReductionController.java:28`；方法头行 `29`）
- **模块/用途**：`promotion`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ApiResponse<Page<PromotionFullReductionDTO>>`

**主要调用链**

- `PromotionFullReductionController.getList`（`src/main/java/com/petshop/controller/promotion/PromotionFullReductionController.java:29`）
  - `PromotionFullReductionServiceImpl.search`（`src/main/java/com/petshop/service/promotion/impl/PromotionFullReductionServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PromotionFullReductionServiceImpl.search`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 38 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"));
        Page<PromotionFullReductionDTO> result = fullReductionService.search(merchantId, keyword, status, pageable);
        return ApiResponse.success(result);
```

`PromotionFullReductionServiceImpl.search`（`src/main/java/com/petshop/service/promotion/impl/PromotionFullReductionServiceImpl.java:31`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PromotionFullReductionServiceImpl.search），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 2. `GET /api/promotion/full-reduction/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/promotion/full-reduction/{id}`（Controller：`PromotionFullReductionController.getById`，`src/main/java/com/petshop/controller/promotion/PromotionFullReductionController.java:41`；方法头行 `42`）
- **模块/用途**：`promotion`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ApiResponse<PromotionFullReductionDTO>`

**主要调用链**

- `PromotionFullReductionController.getById`（`src/main/java/com/petshop/controller/promotion/PromotionFullReductionController.java:42`）
  - `PromotionFullReductionServiceImpl.getById`（`src/main/java/com/petshop/service/promotion/impl/PromotionFullReductionServiceImpl.java:16`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PromotionFullReductionServiceImpl.getById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `dto == null` 时 → `return ApiResponse.error("活动不存在")`（PromotionFullReductionController.getById:44）。
- **关键分支条件**：
  - [拒绝/异常] `PromotionFullReductionController.getById:44` `dto == null` → `return ApiResponse.error("活动不存在")`
- **异常触发条件**：
  - `PromotionFullReductionController.getById:45` 错误返回：`return ApiResponse.error("活动不存在");`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 45 行）：`return ApiResponse.error("活动不存在");`
  - Controller 返回（第 47 行）：`return ApiResponse.success(dto);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        PromotionFullReductionDTO dto = fullReductionService.getById(id);
        if (dto == null) {
            return ApiResponse.error("活动不存在");
        }
        return ApiResponse.success(dto);
```

`PromotionFullReductionServiceImpl.getById`（`src/main/java/com/petshop/service/promotion/impl/PromotionFullReductionServiceImpl.java:16`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PromotionFullReductionServiceImpl.getById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 3. `POST /api/promotion/full-reduction` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/promotion/full-reduction`（Controller：`PromotionFullReductionController.create`，`src/main/java/com/petshop/controller/promotion/PromotionFullReductionController.java:50`；方法头行 `51`）
- **模块/用途**：`promotion`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ApiResponse<PromotionFullReductionDTO>`

**主要调用链**

- `PromotionFullReductionController.create`（`src/main/java/com/petshop/controller/promotion/PromotionFullReductionController.java:51`）
  - `PromotionFullReductionServiceImpl.create`（`src/main/java/com/petshop/service/promotion/impl/PromotionFullReductionServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PromotionFullReductionServiceImpl.create`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 53 行）：`return ApiResponse.success("创建成功", result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        PromotionFullReductionDTO result = fullReductionService.create(dto);
        return ApiResponse.success("创建成功", result);
```

`PromotionFullReductionServiceImpl.create`（`src/main/java/com/petshop/service/promotion/impl/PromotionFullReductionServiceImpl.java:36`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PromotionFullReductionServiceImpl.create），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 4. `PUT /api/promotion/full-reduction/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/promotion/full-reduction/{id}`（Controller：`PromotionFullReductionController.update`，`src/main/java/com/petshop/controller/promotion/PromotionFullReductionController.java:56`；方法头行 `57`）
- **模块/用途**：`promotion`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ApiResponse<PromotionFullReductionDTO>`

**主要调用链**

- `PromotionFullReductionController.update`（`src/main/java/com/petshop/controller/promotion/PromotionFullReductionController.java:57`）
  - `PromotionFullReductionServiceImpl.update`（`src/main/java/com/petshop/service/promotion/impl/PromotionFullReductionServiceImpl.java:41`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PromotionFullReductionServiceImpl.update`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 63 行）：`return ApiResponse.success("更新成功", result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        dto.setId(id);
        PromotionFullReductionDTO result = fullReductionService.update(dto);
        return ApiResponse.success("更新成功", result);
```

`PromotionFullReductionServiceImpl.update`（`src/main/java/com/petshop/service/promotion/impl/PromotionFullReductionServiceImpl.java:41`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PromotionFullReductionServiceImpl.update），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 5. `DELETE /api/promotion/full-reduction/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`DELETE /api/promotion/full-reduction/{id}`（Controller：`PromotionFullReductionController.delete`，`src/main/java/com/petshop/controller/promotion/PromotionFullReductionController.java:66`；方法头行 `67`）
- **模块/用途**：`promotion`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PromotionFullReductionController.delete`（`src/main/java/com/petshop/controller/promotion/PromotionFullReductionController.java:67`）
  - `PromotionFullReductionServiceImpl.delete`（`src/main/java/com/petshop/service/promotion/impl/PromotionFullReductionServiceImpl.java:46`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PromotionFullReductionServiceImpl.delete`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 69 行）：`return ApiResponse.success("删除成功");`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        fullReductionService.delete(id);
        return ApiResponse.success("删除成功");
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PromotionFullReductionServiceImpl.delete），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 6. `POST /api/promotion/full-reduction/{id}/start` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/promotion/full-reduction/{id}/start`（Controller：`PromotionFullReductionController.start`，`src/main/java/com/petshop/controller/promotion/PromotionFullReductionController.java:72`；方法头行 `73`）
- **模块/用途**：`promotion`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ApiResponse<PromotionFullReductionDTO>`

**主要调用链**

- `PromotionFullReductionController.start`（`src/main/java/com/petshop/controller/promotion/PromotionFullReductionController.java:73`）
  - `PromotionFullReductionServiceImpl.start`（`src/main/java/com/petshop/service/promotion/impl/PromotionFullReductionServiceImpl.java:56`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PromotionFullReductionServiceImpl.start`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 75 行）：`return ApiResponse.success("活动已启动", result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        PromotionFullReductionDTO result = fullReductionService.start(id);
        return ApiResponse.success("活动已启动", result);
```

`PromotionFullReductionServiceImpl.start`（`src/main/java/com/petshop/service/promotion/impl/PromotionFullReductionServiceImpl.java:56`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PromotionFullReductionServiceImpl.start），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 7. `POST /api/promotion/full-reduction/{id}/end` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/promotion/full-reduction/{id}/end`（Controller：`PromotionFullReductionController.end`，`src/main/java/com/petshop/controller/promotion/PromotionFullReductionController.java:78`；方法头行 `79`）
- **模块/用途**：`promotion`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ApiResponse<PromotionFullReductionDTO>`

**主要调用链**

- `PromotionFullReductionController.end`（`src/main/java/com/petshop/controller/promotion/PromotionFullReductionController.java:79`）
  - `PromotionFullReductionServiceImpl.end`（`src/main/java/com/petshop/service/promotion/impl/PromotionFullReductionServiceImpl.java:61`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PromotionFullReductionServiceImpl.end`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 81 行）：`return ApiResponse.success("活动已结束", result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        PromotionFullReductionDTO result = fullReductionService.end(id);
        return ApiResponse.success("活动已结束", result);
```

`PromotionFullReductionServiceImpl.end`（`src/main/java/com/petshop/service/promotion/impl/PromotionFullReductionServiceImpl.java:61`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PromotionFullReductionServiceImpl.end），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 8. `POST /api/promotion/full-reduction/check` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/promotion/full-reduction/check`（Controller：`PromotionFullReductionController.checkEligibility`，`src/main/java/com/petshop/controller/promotion/PromotionFullReductionController.java:84`；方法头行 `85`）
- **模块/用途**：`promotion`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `PromotionFullReductionController.checkEligibility`（`src/main/java/com/petshop/controller/promotion/PromotionFullReductionController.java:85`）
  - `PromotionFullReductionServiceImpl.checkEligibility`（`src/main/java/com/petshop/service/promotion/impl/PromotionFullReductionServiceImpl.java:66`）
  - `PromotionFullReductionServiceImpl.calculateDiscount`（`src/main/java/com/petshop/service/promotion/impl/PromotionFullReductionServiceImpl.java:71`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PromotionFullReductionServiceImpl.checkEligibility`、`PromotionFullReductionServiceImpl.calculateDiscount`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
- **关键分支条件**：
  - [分支] `PromotionFullReductionController.checkEligibility:94` `eligible` → `BigDecimal discount = fullReductionService.calculateDiscount(promotionId, orderAmount, orderQuantity); result.put("discount", discount)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 98 行）：`return ApiResponse.success(result);`
  - 组装/转换：`PromotionFullReductionController.checkEligibility` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        boolean eligible = fullReductionService.checkEligibility(promotionId, orderAmount, orderQuantity, userId);
        Map<String, Object> result = new HashMap<>();
        result.put("eligible", eligible);
        if (eligible) {
            BigDecimal discount = fullReductionService.calculateDiscount(promotionId, orderAmount, orderQuantity);
            result.put("discount", discount);
        }
        return ApiResponse.success(result);
```

`PromotionFullReductionServiceImpl.checkEligibility`（`src/main/java/com/petshop/service/promotion/impl/PromotionFullReductionServiceImpl.java:66`；方法体共 1 行）：

```java
        return false;
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PromotionFullReductionServiceImpl.checkEligibility、PromotionFullReductionServiceImpl.calculateDiscount），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 9. `POST /api/promotion/full-reduction/calculate` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/promotion/full-reduction/calculate`（Controller：`PromotionFullReductionController.calculateDiscount`，`src/main/java/com/petshop/controller/promotion/PromotionFullReductionController.java:101`；方法头行 `102`）
- **模块/用途**：`promotion`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ApiResponse<BigDecimal>`

**主要调用链**

- `PromotionFullReductionController.calculateDiscount`（`src/main/java/com/petshop/controller/promotion/PromotionFullReductionController.java:102`）
  - `PromotionFullReductionServiceImpl.calculateDiscount`（`src/main/java/com/petshop/service/promotion/impl/PromotionFullReductionServiceImpl.java:71`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PromotionFullReductionServiceImpl.calculateDiscount`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 108 行）：`return ApiResponse.success(discount);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        BigDecimal discount = fullReductionService.calculateDiscount(promotionId, orderAmount, orderQuantity);
        return ApiResponse.success(discount);
```

`PromotionFullReductionServiceImpl.calculateDiscount`（`src/main/java/com/petshop/service/promotion/impl/PromotionFullReductionServiceImpl.java:71`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PromotionFullReductionServiceImpl.calculateDiscount），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 10. `GET /api/admin/flash-sales` — 获取秒杀活动分页列表：获取所有秒杀活动的分页列表，支持分页和排序

- **接口标识**：`GET /api/admin/flash-sales`（Controller：`FlashSaleController.getFlashSales`，`src/main/java/com/petshop/controller/api/FlashSaleController.java:29`；方法头行 `30`）
- **模块/用途**：`promotion`；获取秒杀活动分页列表：获取所有秒杀活动的分页列表，支持分页和排序
- **返回类型**：`ResponseEntity<ApiResponse<PageResponse<FlashSaleDTO>>>`

**主要调用链**

- `FlashSaleController.getFlashSales`（`src/main/java/com/petshop/controller/api/FlashSaleController.java:30`）
  - `FlashSaleServiceImpl.getFlashSales`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:56`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FlashSaleController.getFlashSales` → `FlashSaleServiceImpl.getFlashSales` [遗留核心业务]（FlashSaleController:36）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FlashSaleServiceImpl.getFlashSales`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `FlashSaleController.getFlashSales:48` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取秒杀活动列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 46 行）：`return ResponseEntity.ok(ApiResponse.success(response));`
  - Controller 返回（第 48 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取秒杀活动列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Page<FlashSaleDTO> flashSalePage = flashSaleService.getFlashSales(page, pageSize);

            PageResponse<FlashSaleDTO> response = PageResponse.<FlashSaleDTO>builder()
                    .data(flashSalePage.getRecords())
                    .total(flashSalePage.getTotal())
                    .page((int) flashSalePage.getCurrent())
                    .pageSize((int) flashSalePage.getSize())
                    .totalPages((int) flashSalePage.getPages())
                    .build();

            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取秒杀活动列表失败：" + e.getMessage()));
        }
```

`FlashSaleServiceImpl.getFlashSales`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:56`；方法体共 1 行）：

```java
        return new Page<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FlashSaleServiceImpl.getFlashSales），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 11. `GET /api/admin/flash-sales/search` — 搜索秒杀活动：根据商家 ID、关键字和状态搜索秒杀活动

- **接口标识**：`GET /api/admin/flash-sales/search`（Controller：`FlashSaleController.searchFlashSales`，`src/main/java/com/petshop/controller/api/FlashSaleController.java:54`；方法头行 `55`）
- **模块/用途**：`promotion`；搜索秒杀活动：根据商家 ID、关键字和状态搜索秒杀活动
- **返回类型**：`ResponseEntity<ApiResponse<PageResponse<FlashSaleDTO>>>`

**主要调用链**

- `FlashSaleController.searchFlashSales`（`src/main/java/com/petshop/controller/api/FlashSaleController.java:55`）
  - `FlashSaleServiceImpl.searchFlashSales`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:61`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FlashSaleController.searchFlashSales` → `FlashSaleServiceImpl.searchFlashSales` [遗留核心业务]（FlashSaleController:62）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FlashSaleServiceImpl.searchFlashSales`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `FlashSaleController.searchFlashSales:74` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "搜索秒杀活动失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 72 行）：`return ResponseEntity.ok(ApiResponse.success(response));`
  - Controller 返回（第 74 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "搜索秒杀活动失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Page<FlashSaleDTO> flashSalePage = flashSaleService.searchFlashSales(merchantId, keyword, status, page, pageSize);

            PageResponse<FlashSaleDTO> response = PageResponse.<FlashSaleDTO>builder()
                    .data(flashSalePage.getRecords())
                    .total(flashSalePage.getTotal())
                    .page((int) flashSalePage.getCurrent())
                    .pageSize((int) flashSalePage.getSize())
                    .totalPages((int) flashSalePage.getPages())
                    .build();

            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "搜索秒杀活动失败：" + e.getMessage()));
        }
```

`FlashSaleServiceImpl.searchFlashSales`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:61`；方法体共 1 行）：

```java
        return new Page<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FlashSaleServiceImpl.searchFlashSales），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 12. `GET /api/admin/flash-sales/{id}` — 获取秒杀活动详情：根据 ID 获取秒杀活动的详细信息

- **接口标识**：`GET /api/admin/flash-sales/{id}`（Controller：`FlashSaleController.getFlashSaleById`，`src/main/java/com/petshop/controller/api/FlashSaleController.java:80`；方法头行 `81`）
- **模块/用途**：`promotion`；获取秒杀活动详情：根据 ID 获取秒杀活动的详细信息
- **返回类型**：`ResponseEntity<ApiResponse<FlashSaleDTO>>`

**主要调用链**

- `FlashSaleController.getFlashSaleById`（`src/main/java/com/petshop/controller/api/FlashSaleController.java:81`）
  - `FlashSaleServiceImpl.getFlashSaleById`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:66`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FlashSaleController.getFlashSaleById` → `FlashSaleServiceImpl.getFlashSaleById` [遗留核心业务]（FlashSaleController:84）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FlashSaleServiceImpl.getFlashSaleById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `flashSale == null` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "秒杀活动不存在"))`（FlashSaleController.getFlashSaleById:85）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `FlashSaleController.getFlashSaleById:85` `flashSale == null` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "秒杀活动不存在"))`
- **异常触发条件**：
  - `FlashSaleController.getFlashSaleById:86` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "秒杀活动不存在"));`
  - `FlashSaleController.getFlashSaleById:91` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取秒杀活动详情失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 86 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "秒杀活动不存在"));`
  - Controller 返回（第 89 行）：`return ResponseEntity.ok(ApiResponse.success(flashSale));`
  - Controller 返回（第 91 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取秒杀活动详情失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            FlashSaleDTO flashSale = flashSaleService.getFlashSaleById(id);
            if (flashSale == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "秒杀活动不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success(flashSale));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取秒杀活动详情失败：" + e.getMessage()));
        }
```

`FlashSaleServiceImpl.getFlashSaleById`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:66`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FlashSaleServiceImpl.getFlashSaleById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 13. `POST /api/admin/flash-sales` — 创建秒杀活动：创建新的秒杀活动

- **接口标识**：`POST /api/admin/flash-sales`（Controller：`FlashSaleController.createFlashSale`，`src/main/java/com/petshop/controller/api/FlashSaleController.java:97`；方法头行 `98`）
- **模块/用途**：`promotion`；创建秒杀活动：创建新的秒杀活动
- **返回类型**：`ResponseEntity<ApiResponse<FlashSaleDTO>>`

**主要调用链**

- `FlashSaleController.createFlashSale`（`src/main/java/com/petshop/controller/api/FlashSaleController.java:98`）
  - `FlashSaleServiceImpl.createFlashSale`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:21`）
  - `FlashSaleServiceImpl.createFlashSale`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:26`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FlashSaleController.createFlashSale` → `FlashSaleServiceImpl.createFlashSale` [遗留核心业务]（FlashSaleController:101）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FlashSaleServiceImpl.createFlashSale`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `FlashSaleController.createFlashSale:102` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("创建成功", created));`
  - `FlashSaleController.createFlashSale:105` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "创建秒杀活动失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 102 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("创建成功", created));`
  - Controller 返回（第 105 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "创建秒杀活动失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            FlashSaleDTO created = flashSaleService.createFlashSale(flashSaleDTO);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建秒杀活动失败：" + e.getMessage()));
        }
```

`FlashSaleServiceImpl.createFlashSale`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:21`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FlashSaleServiceImpl.createFlashSale），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 14. `PUT /api/admin/flash-sales/{id}` — 更新秒杀活动：根据 ID 更新秒杀活动信息

- **接口标识**：`PUT /api/admin/flash-sales/{id}`（Controller：`FlashSaleController.updateFlashSale`，`src/main/java/com/petshop/controller/api/FlashSaleController.java:111`；方法头行 `112`）
- **模块/用途**：`promotion`；更新秒杀活动：根据 ID 更新秒杀活动信息
- **返回类型**：`ResponseEntity<ApiResponse<FlashSaleDTO>>`

**主要调用链**

- `FlashSaleController.updateFlashSale`（`src/main/java/com/petshop/controller/api/FlashSaleController.java:112`）
  - `FlashSaleServiceImpl.updateFlashSale`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:71`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FlashSaleController.updateFlashSale` → `FlashSaleServiceImpl.updateFlashSale` [遗留核心业务]（FlashSaleController:117）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FlashSaleServiceImpl.updateFlashSale`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `FlashSaleController.updateFlashSale:120` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "更新秒杀活动失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 118 行）：`return ResponseEntity.ok(ApiResponse.success("更新成功", updated));`
  - Controller 返回（第 120 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "更新秒杀活动失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            flashSaleDTO.setId(id);
            FlashSaleDTO updated = flashSaleService.updateFlashSale(flashSaleDTO);
            return ResponseEntity.ok(ApiResponse.success("更新成功", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新秒杀活动失败：" + e.getMessage()));
        }
```

`FlashSaleServiceImpl.updateFlashSale`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:71`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FlashSaleServiceImpl.updateFlashSale），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 15. `DELETE /api/admin/flash-sales/{id}` — 删除秒杀活动：根据 ID 删除秒杀活动

- **接口标识**：`DELETE /api/admin/flash-sales/{id}`（Controller：`FlashSaleController.deleteFlashSale`，`src/main/java/com/petshop/controller/api/FlashSaleController.java:126`；方法头行 `127`）
- **模块/用途**：`promotion`；删除秒杀活动：根据 ID 删除秒杀活动
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `FlashSaleController.deleteFlashSale`（`src/main/java/com/petshop/controller/api/FlashSaleController.java:127`）
  - `FlashSaleServiceImpl.deleteFlashSale`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:76`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FlashSaleController.deleteFlashSale` → `FlashSaleServiceImpl.deleteFlashSale` [遗留核心业务]（FlashSaleController:130）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FlashSaleServiceImpl.deleteFlashSale`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `FlashSaleController.deleteFlashSale:133` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "删除秒杀活动失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 131 行）：`return ResponseEntity.ok(ApiResponse.success("删除成功", null));`
  - Controller 返回（第 133 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "删除秒杀活动失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            flashSaleService.deleteFlashSale(id);
            return ResponseEntity.ok(ApiResponse.success("删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除秒杀活动失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FlashSaleServiceImpl.deleteFlashSale），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 16. `DELETE /api/admin/flash-sales/batch` — 批量删除秒杀活动：批量删除多个秒杀活动

- **接口标识**：`DELETE /api/admin/flash-sales/batch`（Controller：`FlashSaleController.batchDeleteFlashSales`，`src/main/java/com/petshop/controller/api/FlashSaleController.java:139`；方法头行 `140`）
- **模块/用途**：`promotion`；批量删除秒杀活动：批量删除多个秒杀活动
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `FlashSaleController.batchDeleteFlashSales`（`src/main/java/com/petshop/controller/api/FlashSaleController.java:140`）
  - `FlashSaleServiceImpl.batchDeleteFlashSales`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:81`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FlashSaleController.batchDeleteFlashSales` → `FlashSaleServiceImpl.batchDeleteFlashSales` [遗留核心业务]（FlashSaleController:143）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FlashSaleServiceImpl.batchDeleteFlashSales`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `FlashSaleController.batchDeleteFlashSales:146` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "批量删除秒杀活动失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 144 行）：`return ResponseEntity.ok(ApiResponse.success("批量删除成功", null));`
  - Controller 返回（第 146 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "批量删除秒杀活动失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            flashSaleService.batchDeleteFlashSales(ids);
            return ResponseEntity.ok(ApiResponse.success("批量删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "批量删除秒杀活动失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FlashSaleServiceImpl.batchDeleteFlashSales），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 17. `PUT /api/admin/flash-sales/{id}/start` — 开始秒杀活动：开始指定的秒杀活动

- **接口标识**：`PUT /api/admin/flash-sales/{id}/start`（Controller：`FlashSaleController.startFlashSale`，`src/main/java/com/petshop/controller/api/FlashSaleController.java:152`；方法头行 `153`）
- **模块/用途**：`promotion`；开始秒杀活动：开始指定的秒杀活动
- **返回类型**：`ResponseEntity<ApiResponse<FlashSaleDTO>>`

**主要调用链**

- `FlashSaleController.startFlashSale`（`src/main/java/com/petshop/controller/api/FlashSaleController.java:153`）
  - `FlashSaleServiceImpl.startFlashSale`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:86`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FlashSaleController.startFlashSale` → `FlashSaleServiceImpl.startFlashSale` [遗留核心业务]（FlashSaleController:156）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FlashSaleServiceImpl.startFlashSale`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `FlashSaleController.startFlashSale:159` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "启动秒杀活动失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 157 行）：`return ResponseEntity.ok(ApiResponse.success("活动已启动", flashSale));`
  - Controller 返回（第 159 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "启动秒杀活动失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            FlashSaleDTO flashSale = flashSaleService.startFlashSale(id);
            return ResponseEntity.ok(ApiResponse.success("活动已启动", flashSale));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "启动秒杀活动失败：" + e.getMessage()));
        }
```

`FlashSaleServiceImpl.startFlashSale`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:86`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FlashSaleServiceImpl.startFlashSale），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 18. `PUT /api/admin/flash-sales/{id}/end` — 结束秒杀活动：结束指定的秒杀活动

- **接口标识**：`PUT /api/admin/flash-sales/{id}/end`（Controller：`FlashSaleController.endFlashSale`，`src/main/java/com/petshop/controller/api/FlashSaleController.java:165`；方法头行 `166`）
- **模块/用途**：`promotion`；结束秒杀活动：结束指定的秒杀活动
- **返回类型**：`ResponseEntity<ApiResponse<FlashSaleDTO>>`

**主要调用链**

- `FlashSaleController.endFlashSale`（`src/main/java/com/petshop/controller/api/FlashSaleController.java:166`）
  - `FlashSaleServiceImpl.endFlashSale`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:91`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FlashSaleController.endFlashSale` → `FlashSaleServiceImpl.endFlashSale` [遗留核心业务]（FlashSaleController:169）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FlashSaleServiceImpl.endFlashSale`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `FlashSaleController.endFlashSale:172` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "结束秒杀活动失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 170 行）：`return ResponseEntity.ok(ApiResponse.success("活动已结束", flashSale));`
  - Controller 返回（第 172 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "结束秒杀活动失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            FlashSaleDTO flashSale = flashSaleService.endFlashSale(id);
            return ResponseEntity.ok(ApiResponse.success("活动已结束", flashSale));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "结束秒杀活动失败：" + e.getMessage()));
        }
```

`FlashSaleServiceImpl.endFlashSale`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:91`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FlashSaleServiceImpl.endFlashSale），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 19. `GET /api/admin/flash-sales/active` — 获取进行中的秒杀活动：获取所有正在进行中的秒杀活动列表

- **接口标识**：`GET /api/admin/flash-sales/active`（Controller：`FlashSaleController.getActiveFlashSales`，`src/main/java/com/petshop/controller/api/FlashSaleController.java:178`；方法头行 `179`）
- **模块/用途**：`promotion`；获取进行中的秒杀活动：获取所有正在进行中的秒杀活动列表
- **返回类型**：`ResponseEntity<ApiResponse<List<FlashSaleDTO>>>`

**主要调用链**

- `FlashSaleController.getActiveFlashSales`（`src/main/java/com/petshop/controller/api/FlashSaleController.java:179`）
  - `FlashSaleServiceImpl.getActiveFlashSalesDTO`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:51`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FlashSaleController.getActiveFlashSales` → `FlashSaleServiceImpl.getActiveFlashSalesDTO` [遗留核心业务]（FlashSaleController:181）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FlashSaleServiceImpl.getActiveFlashSalesDTO`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `FlashSaleController.getActiveFlashSales:184` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取进行中秒杀活动失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 182 行）：`return ResponseEntity.ok(ApiResponse.success(activeSales));`
  - Controller 返回（第 184 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取进行中秒杀活动失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<FlashSaleDTO> activeSales = flashSaleService.getActiveFlashSalesDTO();
            return ResponseEntity.ok(ApiResponse.success(activeSales));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取进行中秒杀活动失败：" + e.getMessage()));
        }
```

`FlashSaleServiceImpl.getActiveFlashSalesDTO`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:51`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FlashSaleServiceImpl.getActiveFlashSalesDTO），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 20. `POST /api/admin/flash-sales/{id}/order` — 用户下单秒杀商品：用户参与秒杀活动并下单

- **接口标识**：`POST /api/admin/flash-sales/{id}/order`（Controller：`FlashSaleController.placeFlashOrder`，`src/main/java/com/petshop/controller/api/FlashSaleController.java:190`；方法头行 `191`）
- **模块/用途**：`promotion`；用户下单秒杀商品：用户参与秒杀活动并下单
- **返回类型**：`ResponseEntity<ApiResponse<FlashOrderDTO>>`

**主要调用链**

- `FlashSaleController.placeFlashOrder`（`src/main/java/com/petshop/controller/api/FlashSaleController.java:191`）
  - `FlashSaleServiceImpl.placeFlashOrder`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:96`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FlashSaleController.placeFlashOrder` → `FlashSaleServiceImpl.placeFlashOrder` [遗留核心业务]（FlashSaleController:196）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FlashSaleServiceImpl.placeFlashOrder`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `FlashSaleController.placeFlashOrder:197` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("秒杀下单成功", flashOrder));`
  - `FlashSaleController.placeFlashOrder:200` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "秒杀下单失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 197 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("秒杀下单成功", flashOrder));`
  - Controller 返回（第 200 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "秒杀下单失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            FlashOrderDTO flashOrder = flashSaleService.placeFlashOrder(id, userId, quantity);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("秒杀下单成功", flashOrder));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "秒杀下单失败：" + e.getMessage()));
        }
```

`FlashSaleServiceImpl.placeFlashOrder`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:96`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FlashSaleServiceImpl.placeFlashOrder），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 21. `GET /api/admin/flash-sales/{id}/orders` — 获取秒杀订单列表：获取指定秒杀活动的所有订单

- **接口标识**：`GET /api/admin/flash-sales/{id}/orders`（Controller：`FlashSaleController.getFlashOrders`，`src/main/java/com/petshop/controller/api/FlashSaleController.java:206`；方法头行 `207`）
- **模块/用途**：`promotion`；获取秒杀订单列表：获取指定秒杀活动的所有订单
- **返回类型**：`ResponseEntity<ApiResponse<List<FlashOrderDTO>>>`

**主要调用链**

- `FlashSaleController.getFlashOrders`（`src/main/java/com/petshop/controller/api/FlashSaleController.java:207`）
  - `FlashSaleServiceImpl.getFlashOrders`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:101`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FlashSaleController.getFlashOrders` → `FlashSaleServiceImpl.getFlashOrders` [遗留核心业务]（FlashSaleController:210）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FlashSaleServiceImpl.getFlashOrders`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `FlashSaleController.getFlashOrders:213` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取秒杀订单列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 211 行）：`return ResponseEntity.ok(ApiResponse.success(orders));`
  - Controller 返回（第 213 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取秒杀订单列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<FlashOrderDTO> orders = flashSaleService.getFlashOrders(id);
            return ResponseEntity.ok(ApiResponse.success(orders));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取秒杀订单列表失败：" + e.getMessage()));
        }
```

`FlashSaleServiceImpl.getFlashOrders`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:101`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FlashSaleServiceImpl.getFlashOrders），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 22. `GET /api/admin/flash-sales/{id}/stats` — 获取秒杀活动统计信息：获取指定秒杀活动的统计数据

- **接口标识**：`GET /api/admin/flash-sales/{id}/stats`（Controller：`FlashSaleController.getFlashSaleStatistics`，`src/main/java/com/petshop/controller/api/FlashSaleController.java:219`；方法头行 `220`）
- **模块/用途**：`promotion`；获取秒杀活动统计信息：获取指定秒杀活动的统计数据
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `FlashSaleController.getFlashSaleStatistics`（`src/main/java/com/petshop/controller/api/FlashSaleController.java:220`）
  - `FlashSaleServiceImpl.getFlashSaleStatistics`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:36`）
  - `FlashSaleServiceImpl.getFlashSaleStatistics`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:41`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FlashSaleController.getFlashSaleStatistics` → `FlashSaleServiceImpl.getFlashSaleStatistics` [遗留核心业务]（FlashSaleController:223）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FlashSaleServiceImpl.getFlashSaleStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `FlashSaleController.getFlashSaleStatistics:226` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取秒杀活动统计信息失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 224 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - Controller 返回（第 226 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取秒杀活动统计信息失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> stats = flashSaleService.getFlashSaleStatistics(id);
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取秒杀活动统计信息失败：" + e.getMessage()));
        }
```

`FlashSaleServiceImpl.getFlashSaleStatistics`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:36`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FlashSaleServiceImpl.getFlashSaleStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 23. `GET /api/admin/flash-sales/user/{userId}/history` — 获取用户秒杀历史：获取指定用户的秒杀订单历史记录

- **接口标识**：`GET /api/admin/flash-sales/user/{userId}/history`（Controller：`FlashSaleController.getFlashOrderHistory`，`src/main/java/com/petshop/controller/api/FlashSaleController.java:232`；方法头行 `233`）
- **模块/用途**：`promotion`；获取用户秒杀历史：获取指定用户的秒杀订单历史记录
- **返回类型**：`ResponseEntity<ApiResponse<PageResponse<FlashOrderDTO>>>`

**主要调用链**

- `FlashSaleController.getFlashOrderHistory`（`src/main/java/com/petshop/controller/api/FlashSaleController.java:233`）
  - `FlashSaleServiceImpl.getFlashOrderHistory`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:106`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FlashSaleController.getFlashOrderHistory` → `FlashSaleServiceImpl.getFlashOrderHistory` [遗留核心业务]（FlashSaleController:238）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FlashSaleServiceImpl.getFlashOrderHistory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `FlashSaleController.getFlashOrderHistory:250` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取秒杀历史失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 248 行）：`return ResponseEntity.ok(ApiResponse.success(response));`
  - Controller 返回（第 250 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取秒杀历史失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Page<FlashOrderDTO> orderPage = flashSaleService.getFlashOrderHistory(userId, page, pageSize);

            PageResponse<FlashOrderDTO> response = PageResponse.<FlashOrderDTO>builder()
                    .data(orderPage.getRecords())
                    .total(orderPage.getTotal())
                    .page((int) orderPage.getCurrent())
                    .pageSize((int) orderPage.getSize())
                    .totalPages((int) orderPage.getPages())
                    .build();

            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取秒杀历史失败：" + e.getMessage()));
        }
```

`FlashSaleServiceImpl.getFlashOrderHistory`（`src/main/java/com/petshop/service/impl/FlashSaleServiceImpl.java:106`；方法体共 1 行）：

```java
        return new Page<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FlashSaleServiceImpl.getFlashOrderHistory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 24. `GET /api/admin/group-buying` — 获取拼团活动分页列表：获取所有拼团活动的分页列表，支持分页和排序

- **接口标识**：`GET /api/admin/group-buying`（Controller：`GroupBuyingController.getGroupBuyings`，`src/main/java/com/petshop/controller/api/GroupBuyingController.java:32`；方法头行 `33`）
- **模块/用途**：`promotion`；获取拼团活动分页列表：获取所有拼团活动的分页列表，支持分页和排序
- **返回类型**：`ResponseEntity<ApiResponse<PageResponse<GroupBuyingDTO>>>`

**主要调用链**

- `GroupBuyingController.getGroupBuyings`（`src/main/java/com/petshop/controller/api/GroupBuyingController.java:33`）
  - `GroupBuyingServiceImpl.getGroupBuyings`（`src/main/java/com/petshop/service/impl/GroupBuyingServiceImpl.java:27`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`GroupBuyingController.getGroupBuyings` → `GroupBuyingServiceImpl.getGroupBuyings` [遗留核心业务]（GroupBuyingController:42）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`GroupBuyingServiceImpl.getGroupBuyings`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `GroupBuyingController.getGroupBuyings:54` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取拼团活动列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 52 行）：`return ResponseEntity.ok(ApiResponse.success(response));`
  - Controller 返回（第 54 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取拼团活动列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Sort sort = "asc".equalsIgnoreCase(sortOrder) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
            Pageable pageable = PageRequest.of(page, pageSize, sort);

            Page<GroupBuyingDTO> groupBuyingPage = groupBuyingService.getGroupBuyings(pageable);

            PageResponse<GroupBuyingDTO> response = PageResponse.<GroupBuyingDTO>builder()
                    .data(groupBuyingPage.getContent())
                    .total(groupBuyingPage.getTotalElements())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages(groupBuyingPage.getTotalPages())
                    .build();

            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取拼团活动列表失败：" + e.getMessage()));
        }
```

`GroupBuyingServiceImpl.getGroupBuyings`（`src/main/java/com/petshop/service/impl/GroupBuyingServiceImpl.java:27`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（GroupBuyingServiceImpl.getGroupBuyings），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 25. `GET /api/admin/group-buying/search` — 搜索拼团活动：根据商家 ID、关键字和状态搜索拼团活动

- **接口标识**：`GET /api/admin/group-buying/search`（Controller：`GroupBuyingController.searchGroupBuyings`，`src/main/java/com/petshop/controller/api/GroupBuyingController.java:60`；方法头行 `61`）
- **模块/用途**：`promotion`；搜索拼团活动：根据商家 ID、关键字和状态搜索拼团活动
- **返回类型**：`ResponseEntity<ApiResponse<PageResponse<GroupBuyingDTO>>>`

**主要调用链**

- `GroupBuyingController.searchGroupBuyings`（`src/main/java/com/petshop/controller/api/GroupBuyingController.java:61`）
  - `GroupBuyingServiceImpl.searchGroupBuyings`（`src/main/java/com/petshop/service/impl/GroupBuyingServiceImpl.java:32`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`GroupBuyingController.searchGroupBuyings` → `GroupBuyingServiceImpl.searchGroupBuyings` [遗留核心业务]（GroupBuyingController:73）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`GroupBuyingServiceImpl.searchGroupBuyings`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `GroupBuyingController.searchGroupBuyings:85` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "搜索拼团活动失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 83 行）：`return ResponseEntity.ok(ApiResponse.success(response));`
  - Controller 返回（第 85 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "搜索拼团活动失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Sort sort = "asc".equalsIgnoreCase(sortOrder) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
            Pageable pageable = PageRequest.of(page, pageSize, sort);

            Page<GroupBuyingDTO> groupBuyingPage = groupBuyingService.searchGroupBuyings(merchantId, keyword, status, pageable);

            PageResponse<GroupBuyingDTO> response = PageResponse.<GroupBuyingDTO>builder()
                    .data(groupBuyingPage.getContent())
                    .total(groupBuyingPage.getTotalElements())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages(groupBuyingPage.getTotalPages())
                    .build();

            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "搜索拼团活动失败：" + e.getMessage()));
        }
```

`GroupBuyingServiceImpl.searchGroupBuyings`（`src/main/java/com/petshop/service/impl/GroupBuyingServiceImpl.java:32`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（GroupBuyingServiceImpl.searchGroupBuyings），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 26. `GET /api/admin/group-buying/{id}` — 获取拼团活动详情：根据 ID 获取拼团活动的详细信息

- **接口标识**：`GET /api/admin/group-buying/{id}`（Controller：`GroupBuyingController.getGroupBuyingById`，`src/main/java/com/petshop/controller/api/GroupBuyingController.java:91`；方法头行 `92`）
- **模块/用途**：`promotion`；获取拼团活动详情：根据 ID 获取拼团活动的详细信息
- **返回类型**：`ResponseEntity<ApiResponse<GroupBuyingDTO>>`

**主要调用链**

- `GroupBuyingController.getGroupBuyingById`（`src/main/java/com/petshop/controller/api/GroupBuyingController.java:92`）
  - `GroupBuyingServiceImpl.getGroupBuyingById`（`src/main/java/com/petshop/service/impl/GroupBuyingServiceImpl.java:17`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`GroupBuyingController.getGroupBuyingById` → `GroupBuyingServiceImpl.getGroupBuyingById` [遗留核心业务]（GroupBuyingController:95）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`GroupBuyingServiceImpl.getGroupBuyingById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `groupBuying == null` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "拼团活动不存在"))`（GroupBuyingController.getGroupBuyingById:96）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `GroupBuyingController.getGroupBuyingById:96` `groupBuying == null` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "拼团活动不存在"))`
- **异常触发条件**：
  - `GroupBuyingController.getGroupBuyingById:97` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "拼团活动不存在"));`
  - `GroupBuyingController.getGroupBuyingById:102` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取拼团活动详情失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 97 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "拼团活动不存在"));`
  - Controller 返回（第 100 行）：`return ResponseEntity.ok(ApiResponse.success(groupBuying));`
  - Controller 返回（第 102 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取拼团活动详情失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            GroupBuyingDTO groupBuying = groupBuyingService.getGroupBuyingById(id);
            if (groupBuying == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "拼团活动不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success(groupBuying));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取拼团活动详情失败：" + e.getMessage()));
        }
```

`GroupBuyingServiceImpl.getGroupBuyingById`（`src/main/java/com/petshop/service/impl/GroupBuyingServiceImpl.java:17`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（GroupBuyingServiceImpl.getGroupBuyingById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 27. `POST /api/admin/group-buying` — 创建拼团活动：创建新的拼团活动

- **接口标识**：`POST /api/admin/group-buying`（Controller：`GroupBuyingController.createGroupBuying`，`src/main/java/com/petshop/controller/api/GroupBuyingController.java:108`；方法头行 `109`）
- **模块/用途**：`promotion`；创建拼团活动：创建新的拼团活动
- **返回类型**：`ResponseEntity<ApiResponse<GroupBuyingDTO>>`

**主要调用链**

- `GroupBuyingController.createGroupBuying`（`src/main/java/com/petshop/controller/api/GroupBuyingController.java:109`）
  - `GroupBuyingServiceImpl.createGroupBuying`（`src/main/java/com/petshop/service/impl/GroupBuyingServiceImpl.java:37`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`GroupBuyingController.createGroupBuying` → `GroupBuyingServiceImpl.createGroupBuying` [遗留核心业务]（GroupBuyingController:112）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`GroupBuyingServiceImpl.createGroupBuying`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `GroupBuyingController.createGroupBuying:113` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("创建成功", created));`
  - `GroupBuyingController.createGroupBuying:116` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "创建拼团活动失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 113 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("创建成功", created));`
  - Controller 返回（第 116 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "创建拼团活动失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            GroupBuyingDTO created = groupBuyingService.createGroupBuying(groupBuyingDTO);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建拼团活动失败：" + e.getMessage()));
        }
```

`GroupBuyingServiceImpl.createGroupBuying`（`src/main/java/com/petshop/service/impl/GroupBuyingServiceImpl.java:37`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（GroupBuyingServiceImpl.createGroupBuying），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 28. `PUT /api/admin/group-buying/{id}` — 更新拼团活动：根据 ID 更新拼团活动信息

- **接口标识**：`PUT /api/admin/group-buying/{id}`（Controller：`GroupBuyingController.updateGroupBuying`，`src/main/java/com/petshop/controller/api/GroupBuyingController.java:122`；方法头行 `123`）
- **模块/用途**：`promotion`；更新拼团活动：根据 ID 更新拼团活动信息
- **返回类型**：`ResponseEntity<ApiResponse<GroupBuyingDTO>>`

**主要调用链**

- `GroupBuyingController.updateGroupBuying`（`src/main/java/com/petshop/controller/api/GroupBuyingController.java:123`）
  - `GroupBuyingServiceImpl.updateGroupBuying`（`src/main/java/com/petshop/service/impl/GroupBuyingServiceImpl.java:42`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`GroupBuyingController.updateGroupBuying` → `GroupBuyingServiceImpl.updateGroupBuying` [遗留核心业务]（GroupBuyingController:128）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`GroupBuyingServiceImpl.updateGroupBuying`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `GroupBuyingController.updateGroupBuying:131` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "更新拼团活动失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 129 行）：`return ResponseEntity.ok(ApiResponse.success("更新成功", updated));`
  - Controller 返回（第 131 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "更新拼团活动失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            groupBuyingDTO.setId(id);
            GroupBuyingDTO updated = groupBuyingService.updateGroupBuying(groupBuyingDTO);
            return ResponseEntity.ok(ApiResponse.success("更新成功", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新拼团活动失败：" + e.getMessage()));
        }
```

`GroupBuyingServiceImpl.updateGroupBuying`（`src/main/java/com/petshop/service/impl/GroupBuyingServiceImpl.java:42`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（GroupBuyingServiceImpl.updateGroupBuying），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 29. `DELETE /api/admin/group-buying/{id}` — 删除拼团活动：根据 ID 删除拼团活动

- **接口标识**：`DELETE /api/admin/group-buying/{id}`（Controller：`GroupBuyingController.deleteGroupBuying`，`src/main/java/com/petshop/controller/api/GroupBuyingController.java:137`；方法头行 `138`）
- **模块/用途**：`promotion`；删除拼团活动：根据 ID 删除拼团活动
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `GroupBuyingController.deleteGroupBuying`（`src/main/java/com/petshop/controller/api/GroupBuyingController.java:138`）
  - `GroupBuyingServiceImpl.deleteGroupBuying`（`src/main/java/com/petshop/service/impl/GroupBuyingServiceImpl.java:47`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`GroupBuyingController.deleteGroupBuying` → `GroupBuyingServiceImpl.deleteGroupBuying` [遗留核心业务]（GroupBuyingController:141）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`GroupBuyingServiceImpl.deleteGroupBuying`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `GroupBuyingController.deleteGroupBuying:144` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "删除拼团活动失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 142 行）：`return ResponseEntity.ok(ApiResponse.success("删除成功", null));`
  - Controller 返回（第 144 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "删除拼团活动失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            groupBuyingService.deleteGroupBuying(id);
            return ResponseEntity.ok(ApiResponse.success("删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除拼团活动失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（GroupBuyingServiceImpl.deleteGroupBuying），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 30. `DELETE /api/admin/group-buying/batch` — 批量删除拼团活动：批量删除多个拼团活动

- **接口标识**：`DELETE /api/admin/group-buying/batch`（Controller：`GroupBuyingController.batchDeleteGroupBuyings`，`src/main/java/com/petshop/controller/api/GroupBuyingController.java:150`；方法头行 `151`）
- **模块/用途**：`promotion`；批量删除拼团活动：批量删除多个拼团活动
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `GroupBuyingController.batchDeleteGroupBuyings`（`src/main/java/com/petshop/controller/api/GroupBuyingController.java:151`）
  - `GroupBuyingServiceImpl.batchDeleteGroupBuyings`（`src/main/java/com/petshop/service/impl/GroupBuyingServiceImpl.java:52`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`GroupBuyingController.batchDeleteGroupBuyings` → `GroupBuyingServiceImpl.batchDeleteGroupBuyings` [遗留核心业务]（GroupBuyingController:154）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`GroupBuyingServiceImpl.batchDeleteGroupBuyings`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `GroupBuyingController.batchDeleteGroupBuyings:157` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "批量删除拼团活动失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 155 行）：`return ResponseEntity.ok(ApiResponse.success("批量删除成功", null));`
  - Controller 返回（第 157 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "批量删除拼团活动失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            groupBuyingService.batchDeleteGroupBuyings(ids);
            return ResponseEntity.ok(ApiResponse.success("批量删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "批量删除拼团活动失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（GroupBuyingServiceImpl.batchDeleteGroupBuyings），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 31. `PUT /api/admin/group-buying/{id}/start` — 开始拼团活动：开始指定的拼团活动

- **接口标识**：`PUT /api/admin/group-buying/{id}/start`（Controller：`GroupBuyingController.startGroupBuying`，`src/main/java/com/petshop/controller/api/GroupBuyingController.java:163`；方法头行 `164`）
- **模块/用途**：`promotion`；开始拼团活动：开始指定的拼团活动
- **返回类型**：`ResponseEntity<ApiResponse<GroupBuyingDTO>>`

**主要调用链**

- `GroupBuyingController.startGroupBuying`（`src/main/java/com/petshop/controller/api/GroupBuyingController.java:164`）
  - `GroupBuyingServiceImpl.startGroupBuying`（`src/main/java/com/petshop/service/impl/GroupBuyingServiceImpl.java:57`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`GroupBuyingController.startGroupBuying` → `GroupBuyingServiceImpl.startGroupBuying` [遗留核心业务]（GroupBuyingController:167）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`GroupBuyingServiceImpl.startGroupBuying`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `GroupBuyingController.startGroupBuying:170` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "启动拼团活动失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 168 行）：`return ResponseEntity.ok(ApiResponse.success("活动已启动", groupBuying));`
  - Controller 返回（第 170 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "启动拼团活动失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            GroupBuyingDTO groupBuying = groupBuyingService.startGroupBuying(id);
            return ResponseEntity.ok(ApiResponse.success("活动已启动", groupBuying));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "启动拼团活动失败：" + e.getMessage()));
        }
```

`GroupBuyingServiceImpl.startGroupBuying`（`src/main/java/com/petshop/service/impl/GroupBuyingServiceImpl.java:57`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（GroupBuyingServiceImpl.startGroupBuying），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 32. `PUT /api/admin/group-buying/{id}/end` — 结束拼团活动：结束指定的拼团活动

- **接口标识**：`PUT /api/admin/group-buying/{id}/end`（Controller：`GroupBuyingController.endGroupBuying`，`src/main/java/com/petshop/controller/api/GroupBuyingController.java:176`；方法头行 `177`）
- **模块/用途**：`promotion`；结束拼团活动：结束指定的拼团活动
- **返回类型**：`ResponseEntity<ApiResponse<GroupBuyingDTO>>`

**主要调用链**

- `GroupBuyingController.endGroupBuying`（`src/main/java/com/petshop/controller/api/GroupBuyingController.java:177`）
  - `GroupBuyingServiceImpl.endGroupBuying`（`src/main/java/com/petshop/service/impl/GroupBuyingServiceImpl.java:62`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`GroupBuyingController.endGroupBuying` → `GroupBuyingServiceImpl.endGroupBuying` [遗留核心业务]（GroupBuyingController:180）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`GroupBuyingServiceImpl.endGroupBuying`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `GroupBuyingController.endGroupBuying:183` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "结束拼团活动失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 181 行）：`return ResponseEntity.ok(ApiResponse.success("活动已结束", groupBuying));`
  - Controller 返回（第 183 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "结束拼团活动失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            GroupBuyingDTO groupBuying = groupBuyingService.endGroupBuying(id);
            return ResponseEntity.ok(ApiResponse.success("活动已结束", groupBuying));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "结束拼团活动失败：" + e.getMessage()));
        }
```

`GroupBuyingServiceImpl.endGroupBuying`（`src/main/java/com/petshop/service/impl/GroupBuyingServiceImpl.java:62`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（GroupBuyingServiceImpl.endGroupBuying），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 33. `POST /api/admin/group-buying/{id}/join` — 参与拼团：用户参与指定的拼团活动

- **接口标识**：`POST /api/admin/group-buying/{id}/join`（Controller：`GroupBuyingController.joinGroupBuying`，`src/main/java/com/petshop/controller/api/GroupBuyingController.java:189`；方法头行 `190`）
- **模块/用途**：`promotion`；参与拼团：用户参与指定的拼团活动
- **返回类型**：`ResponseEntity<ApiResponse<GroupOrderDTO>>`

**主要调用链**

- `GroupBuyingController.joinGroupBuying`（`src/main/java/com/petshop/controller/api/GroupBuyingController.java:190`）
  - `GroupBuyingServiceImpl.joinGroupBuying`（`src/main/java/com/petshop/service/impl/GroupBuyingServiceImpl.java:67`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`GroupBuyingController.joinGroupBuying` → `GroupBuyingServiceImpl.joinGroupBuying` [遗留核心业务]（GroupBuyingController:194）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`GroupBuyingServiceImpl.joinGroupBuying`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `GroupBuyingController.joinGroupBuying:195` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("参团成功", groupOrder));`
  - `GroupBuyingController.joinGroupBuying:198` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "参与拼团失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 195 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("参团成功", groupOrder));`
  - Controller 返回（第 198 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "参与拼团失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            GroupOrderDTO groupOrder = groupBuyingService.joinGroupBuying(id, userId);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("参团成功", groupOrder));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "参与拼团失败：" + e.getMessage()));
        }
```

`GroupBuyingServiceImpl.joinGroupBuying`（`src/main/java/com/petshop/service/impl/GroupBuyingServiceImpl.java:67`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（GroupBuyingServiceImpl.joinGroupBuying），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 34. `GET /api/admin/group-buying/{id}/orders` — 获取拼团订单列表：获取指定拼团活动的所有订单

- **接口标识**：`GET /api/admin/group-buying/{id}/orders`（Controller：`GroupBuyingController.getGroupOrders`，`src/main/java/com/petshop/controller/api/GroupBuyingController.java:204`；方法头行 `205`）
- **模块/用途**：`promotion`；获取拼团订单列表：获取指定拼团活动的所有订单
- **返回类型**：`ResponseEntity<ApiResponse<List<GroupOrderDTO>>>`

**主要调用链**

- `GroupBuyingController.getGroupOrders`（`src/main/java/com/petshop/controller/api/GroupBuyingController.java:205`）
  - `GroupBuyingServiceImpl.getGroupOrders`（`src/main/java/com/petshop/service/impl/GroupBuyingServiceImpl.java:72`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`GroupBuyingController.getGroupOrders` → `GroupBuyingServiceImpl.getGroupOrders` [遗留核心业务]（GroupBuyingController:208）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`GroupBuyingServiceImpl.getGroupOrders`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `GroupBuyingController.getGroupOrders:211` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取拼团订单列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 209 行）：`return ResponseEntity.ok(ApiResponse.success(orders));`
  - Controller 返回（第 211 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取拼团订单列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<GroupOrderDTO> orders = groupBuyingService.getGroupOrders(id);
            return ResponseEntity.ok(ApiResponse.success(orders));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取拼团订单列表失败：" + e.getMessage()));
        }
```

`GroupBuyingServiceImpl.getGroupOrders`（`src/main/java/com/petshop/service/impl/GroupBuyingServiceImpl.java:72`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（GroupBuyingServiceImpl.getGroupOrders），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 35. `GET /api/admin/group-buying/{id}/stats` — 获取拼团活动统计信息：获取指定拼团活动的统计数据

- **接口标识**：`GET /api/admin/group-buying/{id}/stats`（Controller：`GroupBuyingController.getGroupBuyingStatistics`，`src/main/java/com/petshop/controller/api/GroupBuyingController.java:217`；方法头行 `218`）
- **模块/用途**：`promotion`；获取拼团活动统计信息：获取指定拼团活动的统计数据
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `GroupBuyingController.getGroupBuyingStatistics`（`src/main/java/com/petshop/controller/api/GroupBuyingController.java:218`）
  - `GroupBuyingServiceImpl.getGroupBuyingStatistics`（`src/main/java/com/petshop/service/impl/GroupBuyingServiceImpl.java:77`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`GroupBuyingController.getGroupBuyingStatistics` → `GroupBuyingServiceImpl.getGroupBuyingStatistics` [遗留核心业务]（GroupBuyingController:221）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`GroupBuyingServiceImpl.getGroupBuyingStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `GroupBuyingController.getGroupBuyingStatistics:224` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取拼团活动统计信息失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 222 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - Controller 返回（第 224 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取拼团活动统计信息失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> stats = groupBuyingService.getGroupBuyingStatistics(id);
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取拼团活动统计信息失败：" + e.getMessage()));
        }
```

`GroupBuyingServiceImpl.getGroupBuyingStatistics`（`src/main/java/com/petshop/service/impl/GroupBuyingServiceImpl.java:77`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（GroupBuyingServiceImpl.getGroupBuyingStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 36. `GET /api/admin/group-buying/user/{userId}/history` — 获取用户拼团历史：获取指定用户的拼团订单历史记录

- **接口标识**：`GET /api/admin/group-buying/user/{userId}/history`（Controller：`GroupBuyingController.getGroupOrderHistory`，`src/main/java/com/petshop/controller/api/GroupBuyingController.java:230`；方法头行 `231`）
- **模块/用途**：`promotion`；获取用户拼团历史：获取指定用户的拼团订单历史记录
- **返回类型**：`ResponseEntity<ApiResponse<PageResponse<GroupOrderDTO>>>`

**主要调用链**

- `GroupBuyingController.getGroupOrderHistory`（`src/main/java/com/petshop/controller/api/GroupBuyingController.java:231`）
  - `GroupBuyingServiceImpl.getGroupOrderHistory`（`src/main/java/com/petshop/service/impl/GroupBuyingServiceImpl.java:82`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`GroupBuyingController.getGroupOrderHistory` → `GroupBuyingServiceImpl.getGroupOrderHistory` [遗留核心业务]（GroupBuyingController:241）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`GroupBuyingServiceImpl.getGroupOrderHistory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `GroupBuyingController.getGroupOrderHistory:253` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取拼团历史失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 251 行）：`return ResponseEntity.ok(ApiResponse.success(response));`
  - Controller 返回（第 253 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取拼团历史失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Sort sort = "asc".equalsIgnoreCase(sortOrder) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
            Pageable pageable = PageRequest.of(page, pageSize, sort);

            Page<GroupOrderDTO> orderPage = groupBuyingService.getGroupOrderHistory(userId, pageable);

            PageResponse<GroupOrderDTO> response = PageResponse.<GroupOrderDTO>builder()
                    .data(orderPage.getContent())
                    .total(orderPage.getTotalElements())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages(orderPage.getTotalPages())
                    .build();

            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取拼团历史失败：" + e.getMessage()));
        }
```

`GroupBuyingServiceImpl.getGroupOrderHistory`（`src/main/java/com/petshop/service/impl/GroupBuyingServiceImpl.java:82`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（GroupBuyingServiceImpl.getGroupOrderHistory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。