# prediction（预测）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/prediction-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

## 1. 范围与口径

- 本模块接口数：**8**（来自接口清单；相同 URL 不同 Method 分行；多路径映射分行）。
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
| Controller 数 | 1 |
| 接口数 | 8 |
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
| 1 | `POST /api/v1/predictions/inventory` | `PredictionController.predictInventory` | PredictionController.predictInventory → PredictionServiceImpl.predictInventoryReplenishment | — | — | — | 1 |
| 2 | `POST /api/v1/predictions/medical-resource` | `PredictionController.predictMedicalResource` | PredictionController.predictMedicalResource → PredictionServiceImpl.predictMedicalResourceDemand | — | — | — | 1 |
| 3 | `POST /api/v1/predictions/supply-demand` | `PredictionController.analyzeSupplyDemand` | PredictionController.analyzeSupplyDemand → PredictionServiceImpl.analyzeSupplyDemandMatch | — | — | — | 1 |
| 4 | `GET /api/v1/predictions/replenishment-suggestions/{merchantId}` | `PredictionController.getReplenishmentSuggestions` | PredictionController.getReplenishmentSuggestions → PredictionServiceImpl.getReplenishmentSuggestions | — | — | — | 1 |
| 5 | `GET /api/v1/predictions/inventory-predictions/{merchantId}` | `PredictionController.getInventoryPredictions` | PredictionController.getInventoryPredictions → PredictionServiceImpl.getReplenishmentSuggestions → PredictionController.convertToPredictionResult | — | — | — | 1 |
| 6 | `POST /api/v1/predictions/refresh/{merchantId}` | `PredictionController.refreshPredictions` | PredictionController.refreshPredictions → PredictionServiceImpl.refreshPredictions | — | — | — | 1 |
| 7 | `GET /api/v1/predictions/prediction/{id}` | `PredictionController.getPredictionById` | PredictionController.getPredictionById → PredictionServiceImpl.getPredictionById | — | — | — | 1 |
| 8 | `PUT /api/v1/predictions/prediction/{id}/accuracy` | `PredictionController.updatePredictionAccuracy` | PredictionController.updatePredictionAccuracy → PredictionServiceImpl.updatePredictionAccuracy | — | — | — | 1 |

## 4. 逐接口调用链明细

### 1. `POST /api/v1/predictions/inventory` — 库存补货预测：根据历史销售数据预测商品库存补货需求

- **接口标识**：`POST /api/v1/predictions/inventory`（Controller：`PredictionController.predictInventory`，`src/main/java/com/petshop/controller/api/PredictionController.java:28`；方法头行 `30`）
- **模块/用途**：`prediction`；库存补货预测：根据历史销售数据预测商品库存补货需求
- **返回类型**：`ApiResponse<PredictionResult>`

**主要调用链**

- `PredictionController.predictInventory`（`src/main/java/com/petshop/controller/api/PredictionController.java:30`）
  - `PredictionServiceImpl.predictInventoryReplenishment`（`src/main/java/com/petshop/service/impl/PredictionServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PredictionController.predictInventory` → `PredictionServiceImpl.predictInventoryReplenishment` [遗留核心业务]（PredictionController:33）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PredictionServiceImpl.predictInventoryReplenishment`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 38 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        PredictionResult result = predictionService.predictInventoryReplenishment(
                request.getMerchantId(),
                request.getProductId()
        );

        return ApiResponse.success(result);
```

`PredictionServiceImpl.predictInventoryReplenishment`（`src/main/java/com/petshop/service/impl/PredictionServiceImpl.java:19`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PredictionServiceImpl.predictInventoryReplenishment），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 2. `POST /api/v1/predictions/medical-resource` — 医疗资源需求预测：预测医疗资源需求，优化资源调度

- **接口标识**：`POST /api/v1/predictions/medical-resource`（Controller：`PredictionController.predictMedicalResource`，`src/main/java/com/petshop/controller/api/PredictionController.java:41`；方法头行 `43`）
- **模块/用途**：`prediction`；医疗资源需求预测：预测医疗资源需求，优化资源调度
- **返回类型**：`ApiResponse<PredictionResult>`

**主要调用链**

- `PredictionController.predictMedicalResource`（`src/main/java/com/petshop/controller/api/PredictionController.java:43`）
  - `PredictionServiceImpl.predictMedicalResourceDemand`（`src/main/java/com/petshop/service/impl/PredictionServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PredictionController.predictMedicalResource` → `PredictionServiceImpl.predictMedicalResourceDemand` [遗留核心业务]（PredictionController:46）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PredictionServiceImpl.predictMedicalResourceDemand`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 51 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        PredictionResult result = predictionService.predictMedicalResourceDemand(
                request.getMerchantId(),
                request.getResourceType()
        );

        return ApiResponse.success(result);
```

`PredictionServiceImpl.predictMedicalResourceDemand`（`src/main/java/com/petshop/service/impl/PredictionServiceImpl.java:24`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PredictionServiceImpl.predictMedicalResourceDemand），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 3. `POST /api/v1/predictions/supply-demand` — 供需匹配分析：分析特定宠物品种和区域的供需匹配情况

- **接口标识**：`POST /api/v1/predictions/supply-demand`（Controller：`PredictionController.analyzeSupplyDemand`，`src/main/java/com/petshop/controller/api/PredictionController.java:54`；方法头行 `56`）
- **模块/用途**：`prediction`；供需匹配分析：分析特定宠物品种和区域的供需匹配情况
- **返回类型**：`ApiResponse<PredictionResult>`

**主要调用链**

- `PredictionController.analyzeSupplyDemand`（`src/main/java/com/petshop/controller/api/PredictionController.java:56`）
  - `PredictionServiceImpl.analyzeSupplyDemandMatch`（`src/main/java/com/petshop/service/impl/PredictionServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PredictionController.analyzeSupplyDemand` → `PredictionServiceImpl.analyzeSupplyDemandMatch` [遗留核心业务]（PredictionController:59）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PredictionServiceImpl.analyzeSupplyDemandMatch`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 64 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        PredictionResult result = predictionService.analyzeSupplyDemandMatch(
                request.getPetBreed(),
                request.getRegion()
        );

        return ApiResponse.success(result);
```

`PredictionServiceImpl.analyzeSupplyDemandMatch`（`src/main/java/com/petshop/service/impl/PredictionServiceImpl.java:29`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PredictionServiceImpl.analyzeSupplyDemandMatch），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 4. `GET /api/v1/predictions/replenishment-suggestions/{merchantId}` — 获取补货建议列表：获取指定商家的所有商品补货建议

- **接口标识**：`GET /api/v1/predictions/replenishment-suggestions/{merchantId}`（Controller：`PredictionController.getReplenishmentSuggestions`，`src/main/java/com/petshop/controller/api/PredictionController.java:67`；方法头行 `69`）
- **模块/用途**：`prediction`；获取补货建议列表：获取指定商家的所有商品补货建议
- **返回类型**：`ApiResponse<List<ReplenishmentSuggestion>>`

**主要调用链**

- `PredictionController.getReplenishmentSuggestions`（`src/main/java/com/petshop/controller/api/PredictionController.java:69`）
  - `PredictionServiceImpl.getReplenishmentSuggestions`（`src/main/java/com/petshop/service/impl/PredictionServiceImpl.java:34`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PredictionController.getReplenishmentSuggestions` → `PredictionServiceImpl.getReplenishmentSuggestions` [遗留核心业务]（PredictionController:73）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PredictionServiceImpl.getReplenishmentSuggestions`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；merchantId: @NotNull(message = "商家ID不能为空")。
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
  - Controller 返回（第 75 行）：`return ApiResponse.success(suggestions);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<ReplenishmentSuggestion> suggestions = predictionService.getReplenishmentSuggestions(merchantId);

        return ApiResponse.success(suggestions);
```

`PredictionServiceImpl.getReplenishmentSuggestions`（`src/main/java/com/petshop/service/impl/PredictionServiceImpl.java:34`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PredictionServiceImpl.getReplenishmentSuggestions），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 5. `GET /api/v1/predictions/inventory-predictions/{merchantId}` — 获取库存预测列表：获取指定商家的库存预测数据

- **接口标识**：`GET /api/v1/predictions/inventory-predictions/{merchantId}`（Controller：`PredictionController.getInventoryPredictions`，`src/main/java/com/petshop/controller/api/PredictionController.java:78`；方法头行 `80`）
- **模块/用途**：`prediction`；获取库存预测列表：获取指定商家的库存预测数据
- **返回类型**：`ApiResponse<List<PredictionResult>>`

**主要调用链**

- `PredictionController.getInventoryPredictions`（`src/main/java/com/petshop/controller/api/PredictionController.java:80`）
  - `PredictionServiceImpl.getReplenishmentSuggestions`（`src/main/java/com/petshop/service/impl/PredictionServiceImpl.java:34`）
  - `PredictionController.convertToPredictionResult`（`src/main/java/com/petshop/controller/api/PredictionController.java:138`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PredictionController.getInventoryPredictions` → `PredictionServiceImpl.getReplenishmentSuggestions` [遗留核心业务]（PredictionController:86）；`PredictionController.getInventoryPredictions` → `PredictionController.convertToPredictionResult` [遗留核心业务]（PredictionController:89）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PredictionServiceImpl.getReplenishmentSuggestions`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；merchantId: @NotNull(message = "商家ID不能为空")。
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
  - Controller 返回（第 92 行）：`return ApiResponse.success(results);`
  - 组装/转换：`PredictionController.getInventoryPredictions` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<ReplenishmentSuggestion> suggestions = predictionService.getReplenishmentSuggestions(merchantId);

        List<PredictionResult> results = suggestions.stream()
                .map(this::convertToPredictionResult)
                .toList();

        return ApiResponse.success(results);
```

`PredictionServiceImpl.getReplenishmentSuggestions`（`src/main/java/com/petshop/service/impl/PredictionServiceImpl.java:34`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PredictionServiceImpl.getReplenishmentSuggestions），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 6. `POST /api/v1/predictions/refresh/{merchantId}` — 刷新预测数据：刷新指定商家的所有预测数据

- **接口标识**：`POST /api/v1/predictions/refresh/{merchantId}`（Controller：`PredictionController.refreshPredictions`，`src/main/java/com/petshop/controller/api/PredictionController.java:95`；方法头行 `97`）
- **模块/用途**：`prediction`；刷新预测数据：刷新指定商家的所有预测数据
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PredictionController.refreshPredictions`（`src/main/java/com/petshop/controller/api/PredictionController.java:97`）
  - `PredictionServiceImpl.refreshPredictions`（`src/main/java/com/petshop/service/impl/PredictionServiceImpl.java:54`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PredictionController.refreshPredictions` → `PredictionServiceImpl.refreshPredictions` [遗留核心业务]（PredictionController:101）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PredictionServiceImpl.refreshPredictions`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；merchantId: @NotNull(message = "商家ID不能为空")。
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
  - Controller 返回（第 103 行）：`return ApiResponse.success("预测数据刷新成功", null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        predictionService.refreshPredictions(merchantId);

        return ApiResponse.success("预测数据刷新成功", null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PredictionServiceImpl.refreshPredictions），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 7. `GET /api/v1/predictions/prediction/{id}` — 获取预测详情：根据ID获取预测详情

- **接口标识**：`GET /api/v1/predictions/prediction/{id}`（Controller：`PredictionController.getPredictionById`，`src/main/java/com/petshop/controller/api/PredictionController.java:106`；方法头行 `108`）
- **模块/用途**：`prediction`；获取预测详情：根据ID获取预测详情
- **返回类型**：`ApiResponse<PredictionResult>`

**主要调用链**

- `PredictionController.getPredictionById`（`src/main/java/com/petshop/controller/api/PredictionController.java:108`）
  - `PredictionServiceImpl.getPredictionById`（`src/main/java/com/petshop/service/impl/PredictionServiceImpl.java:59`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PredictionController.getPredictionById` → `PredictionServiceImpl.getPredictionById` [遗留核心业务]（PredictionController:114）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PredictionServiceImpl.getPredictionById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；id: @NotNull(message = "预测ID不能为空")；predictionType: @NotNull(message = "预测类型不能为空")。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `result == null` 时 → `return ApiResponse.error(404, "预测数据不存在")`（PredictionController.getPredictionById:116）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PredictionController.getPredictionById:116` `result == null` → `return ApiResponse.error(404, "预测数据不存在")`
- **异常触发条件**：
  - `PredictionController.getPredictionById:117` 错误返回：`return ApiResponse.error(404, "预测数据不存在");`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 117 行）：`return ApiResponse.error(404, "预测数据不存在");`
  - Controller 返回（第 120 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        PredictionResult result = predictionService.getPredictionById(id, predictionType);

        if (result == null) {
            return ApiResponse.error(404, "预测数据不存在");
        }

        return ApiResponse.success(result);
```

`PredictionServiceImpl.getPredictionById`（`src/main/java/com/petshop/service/impl/PredictionServiceImpl.java:59`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PredictionServiceImpl.getPredictionById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 8. `PUT /api/v1/predictions/prediction/{id}/accuracy` — 更新预测准确率：根据实际值更新预测准确率

- **接口标识**：`PUT /api/v1/predictions/prediction/{id}/accuracy`（Controller：`PredictionController.updatePredictionAccuracy`，`src/main/java/com/petshop/controller/api/PredictionController.java:123`；方法头行 `125`）
- **模块/用途**：`prediction`；更新预测准确率：根据实际值更新预测准确率
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PredictionController.updatePredictionAccuracy`（`src/main/java/com/petshop/controller/api/PredictionController.java:125`）
  - `PredictionServiceImpl.updatePredictionAccuracy`（`src/main/java/com/petshop/service/impl/PredictionServiceImpl.java:64`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PredictionController.updatePredictionAccuracy` → `PredictionServiceImpl.updatePredictionAccuracy` [遗留核心业务]（PredictionController:133）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PredictionServiceImpl.updatePredictionAccuracy`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；id: @NotNull(message = "预测ID不能为空")；predictionType: @NotNull(message = "预测类型不能为空")；actualValue: @NotNull(message = "实际值不能为空")。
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
  - Controller 返回（第 135 行）：`return ApiResponse.success("预测准确率更新成功", null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        predictionService.updatePredictionAccuracy(id, predictionType, actualValue);

        return ApiResponse.success("预测准确率更新成功", null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PredictionServiceImpl.updatePredictionAccuracy），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。