# monitor（监控）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/monitor-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

## 1. 范围与口径

- 本模块接口数：**11**（来自接口清单；相同 URL 不同 Method 分行；多路径映射分行）。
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
| 接口数 | 11 |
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
| 1 | `POST /api/v1/monitoring/alerts` | `MonitoringController.createAlert` | MonitoringController.createAlert → MonitoringServiceImpl.createAlert | — | — | — | 1 |
| 2 | `POST /api/v1/monitoring/health` | `MonitoringController.checkServiceHealth` | MonitoringController.checkServiceHealth → MonitoringServiceImpl.checkServiceHealth | — | — | — | 1 |
| 3 | `POST /api/v1/monitoring/anomaly` | `MonitoringController.detectAnomaly` | MonitoringController.detectAnomaly → MonitoringServiceImpl.detectAnomaly | — | — | — | 1 |
| 4 | `GET /api/v1/monitoring/alerts/status/{status}` | `MonitoringController.getAlertsByStatus` | MonitoringController.getAlertsByStatus → MonitoringServiceImpl.getAlertsByStatus | — | — | — | 1 |
| 5 | `GET /api/v1/monitoring/alerts/{alertId}` | `MonitoringController.getAlertById` | MonitoringController.getAlertById → MonitoringServiceImpl.getAlertById | — | — | — | 1 |
| 6 | `POST /api/v1/monitoring/alerts/{alertId}/notify` | `MonitoringController.sendAlertNotification` | MonitoringController.sendAlertNotification → MonitoringServiceImpl.sendAlertNotification | — | — | — | 1 |
| 7 | `POST /api/v1/monitoring/alerts/{alertId}/handle` | `MonitoringController.handleAlert` | MonitoringController.handleAlert → MonitoringServiceImpl.handleAlert | — | — | — | 1 |
| 8 | `POST /api/v1/monitoring/alerts/{alertId}/ignore` | `MonitoringController.ignoreAlert` | MonitoringController.ignoreAlert → MonitoringServiceImpl.ignoreAlert | — | — | — | 1 |
| 9 | `GET /api/v1/monitoring/alerts/statistics` | `MonitoringController.getAlertStatistics` | MonitoringController.getAlertStatistics → MonitoringServiceImpl.getAlertStatistics | — | — | — | 1 |
| 10 | `GET /api/v1/monitoring/alerts/service/{serviceName}` | `MonitoringController.getAlertsByServiceName` | MonitoringController.getAlertsByServiceName → MonitoringServiceImpl.getAlertsByServiceName | — | — | — | 1 |
| 11 | `GET /api/v1/monitoring/alerts/level/{alertLevel}` | `MonitoringController.getAlertsByAlertLevel` | MonitoringController.getAlertsByAlertLevel → MonitoringServiceImpl.getAlertsByAlertLevel | — | — | — | 1 |

## 4. 逐接口调用链明细

### 1. `POST /api/v1/monitoring/alerts` — 创建告警：创建新的监控告警

- **接口标识**：`POST /api/v1/monitoring/alerts`（Controller：`MonitoringController.createAlert`，`src/main/java/com/petshop/controller/MonitoringController.java:28`；方法头行 `29`）
- **模块/用途**：`monitor`；创建告警：创建新的监控告警
- **返回类型**：`ResponseEntity<ApiResponse<Long>>`

**主要调用链**

- `MonitoringController.createAlert`（`src/main/java/com/petshop/controller/MonitoringController.java:29`）
  - `MonitoringServiceImpl.createAlert`（`src/main/java/com/petshop/service/impl/MonitoringServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MonitoringController.createAlert` → `MonitoringServiceImpl.createAlert` [遗留核心业务]（MonitoringController:31）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MonitoringServiceImpl.createAlert`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 32 行）：`return ResponseEntity.ok(ApiResponse.success("告警创建成功", alertId));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long alertId = monitoringService.createAlert(request);
        return ResponseEntity.ok(ApiResponse.success("告警创建成功", alertId));
```

`MonitoringServiceImpl.createAlert`（`src/main/java/com/petshop/service/impl/MonitoringServiceImpl.java:20`；方法体共 1 行）：

```java
        return 0L;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MonitoringServiceImpl.createAlert），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 2. `POST /api/v1/monitoring/health` — 检查服务健康：检查指定服务的健康状态

- **接口标识**：`POST /api/v1/monitoring/health`（Controller：`MonitoringController.checkServiceHealth`，`src/main/java/com/petshop/controller/MonitoringController.java:36`；方法头行 `37`）
- **模块/用途**：`monitor`；检查服务健康：检查指定服务的健康状态
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `MonitoringController.checkServiceHealth`（`src/main/java/com/petshop/controller/MonitoringController.java:37`）
  - `MonitoringServiceImpl.checkServiceHealth`（`src/main/java/com/petshop/service/impl/MonitoringServiceImpl.java:25`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MonitoringController.checkServiceHealth` → `MonitoringServiceImpl.checkServiceHealth` [遗留核心业务]（MonitoringController:39）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MonitoringServiceImpl.checkServiceHealth`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 40 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = monitoringService.checkServiceHealth(request);
        return ResponseEntity.ok(ApiResponse.success(result));
```

`MonitoringServiceImpl.checkServiceHealth`（`src/main/java/com/petshop/service/impl/MonitoringServiceImpl.java:25`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MonitoringServiceImpl.checkServiceHealth），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 3. `POST /api/v1/monitoring/anomaly` — 检测异常：检测业务指标是否异常

- **接口标识**：`POST /api/v1/monitoring/anomaly`（Controller：`MonitoringController.detectAnomaly`，`src/main/java/com/petshop/controller/MonitoringController.java:44`；方法头行 `45`）
- **模块/用途**：`monitor`；检测异常：检测业务指标是否异常
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `MonitoringController.detectAnomaly`（`src/main/java/com/petshop/controller/MonitoringController.java:45`）
  - `MonitoringServiceImpl.detectAnomaly`（`src/main/java/com/petshop/service/impl/MonitoringServiceImpl.java:30`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MonitoringController.detectAnomaly` → `MonitoringServiceImpl.detectAnomaly` [遗留核心业务]（MonitoringController:48）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MonitoringServiceImpl.detectAnomaly`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 49 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = monitoringService.detectAnomaly(metricType, threshold);
        return ResponseEntity.ok(ApiResponse.success(result));
```

`MonitoringServiceImpl.detectAnomaly`（`src/main/java/com/petshop/service/impl/MonitoringServiceImpl.java:30`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MonitoringServiceImpl.detectAnomaly），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 4. `GET /api/v1/monitoring/alerts/status/{status}` — 按状态查询告警：根据状态查询告警列表

- **接口标识**：`GET /api/v1/monitoring/alerts/status/{status}`（Controller：`MonitoringController.getAlertsByStatus`，`src/main/java/com/petshop/controller/MonitoringController.java:53`；方法头行 `54`）
- **模块/用途**：`monitor`；按状态查询告警：根据状态查询告警列表
- **返回类型**：`ResponseEntity<ApiResponse<List<MonitoringAlert>>>`

**主要调用链**

- `MonitoringController.getAlertsByStatus`（`src/main/java/com/petshop/controller/MonitoringController.java:54`）
  - `MonitoringServiceImpl.getAlertsByStatus`（`src/main/java/com/petshop/service/impl/MonitoringServiceImpl.java:40`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MonitoringController.getAlertsByStatus` → `MonitoringServiceImpl.getAlertsByStatus` [遗留核心业务]（MonitoringController:56）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MonitoringServiceImpl.getAlertsByStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 57 行）：`return ResponseEntity.ok(ApiResponse.success(alerts));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<MonitoringAlert> alerts = monitoringService.getAlertsByStatus(status);
        return ResponseEntity.ok(ApiResponse.success(alerts));
```

`MonitoringServiceImpl.getAlertsByStatus`（`src/main/java/com/petshop/service/impl/MonitoringServiceImpl.java:40`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MonitoringServiceImpl.getAlertsByStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 5. `GET /api/v1/monitoring/alerts/{alertId}` — 获取告警详情：根据ID获取告警详情

- **接口标识**：`GET /api/v1/monitoring/alerts/{alertId}`（Controller：`MonitoringController.getAlertById`，`src/main/java/com/petshop/controller/MonitoringController.java:61`；方法头行 `62`）
- **模块/用途**：`monitor`；获取告警详情：根据ID获取告警详情
- **返回类型**：`ResponseEntity<ApiResponse<MonitoringAlert>>`

**主要调用链**

- `MonitoringController.getAlertById`（`src/main/java/com/petshop/controller/MonitoringController.java:62`）
  - `MonitoringServiceImpl.getAlertById`（`src/main/java/com/petshop/service/impl/MonitoringServiceImpl.java:45`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MonitoringController.getAlertById` → `MonitoringServiceImpl.getAlertById` [遗留核心业务]（MonitoringController:64）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MonitoringServiceImpl.getAlertById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 65 行）：`return ResponseEntity.ok(ApiResponse.success(alert));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        MonitoringAlert alert = monitoringService.getAlertById(alertId);
        return ResponseEntity.ok(ApiResponse.success(alert));
```

`MonitoringServiceImpl.getAlertById`（`src/main/java/com/petshop/service/impl/MonitoringServiceImpl.java:45`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MonitoringServiceImpl.getAlertById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 6. `POST /api/v1/monitoring/alerts/{alertId}/notify` — 发送告警通知：发送告警通知

- **接口标识**：`POST /api/v1/monitoring/alerts/{alertId}/notify`（Controller：`MonitoringController.sendAlertNotification`，`src/main/java/com/petshop/controller/MonitoringController.java:69`；方法头行 `70`）
- **模块/用途**：`monitor`；发送告警通知：发送告警通知
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `MonitoringController.sendAlertNotification`（`src/main/java/com/petshop/controller/MonitoringController.java:70`）
  - `MonitoringServiceImpl.sendAlertNotification`（`src/main/java/com/petshop/service/impl/MonitoringServiceImpl.java:35`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MonitoringController.sendAlertNotification` → `MonitoringServiceImpl.sendAlertNotification` [遗留核心业务]（MonitoringController:72）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MonitoringServiceImpl.sendAlertNotification`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 73 行）：`return ResponseEntity.ok(ApiResponse.success(result ? "通知发送成功" : "通知发送失败", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = monitoringService.sendAlertNotification(alertId);
        return ResponseEntity.ok(ApiResponse.success(result ? "通知发送成功" : "通知发送失败", result));
```

`MonitoringServiceImpl.sendAlertNotification`（`src/main/java/com/petshop/service/impl/MonitoringServiceImpl.java:35`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MonitoringServiceImpl.sendAlertNotification），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 7. `POST /api/v1/monitoring/alerts/{alertId}/handle` — 处理告警：处理告警并标记为已解决

- **接口标识**：`POST /api/v1/monitoring/alerts/{alertId}/handle`（Controller：`MonitoringController.handleAlert`，`src/main/java/com/petshop/controller/MonitoringController.java:77`；方法头行 `78`）
- **模块/用途**：`monitor`；处理告警：处理告警并标记为已解决
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `MonitoringController.handleAlert`（`src/main/java/com/petshop/controller/MonitoringController.java:78`）
  - `MonitoringServiceImpl.handleAlert`（`src/main/java/com/petshop/service/impl/MonitoringServiceImpl.java:50`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MonitoringController.handleAlert` → `MonitoringServiceImpl.handleAlert` [遗留核心业务]（MonitoringController:84）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MonitoringServiceImpl.handleAlert`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 85 行）：`return ResponseEntity.ok(ApiResponse.success(result ? "处理成功" : "处理失败", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = monitoringService.handleAlert(alertId, handlerId, handlerName, handleRemark, solution);
        return ResponseEntity.ok(ApiResponse.success(result ? "处理成功" : "处理失败", result));
```

`MonitoringServiceImpl.handleAlert`（`src/main/java/com/petshop/service/impl/MonitoringServiceImpl.java:50`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MonitoringServiceImpl.handleAlert），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 8. `POST /api/v1/monitoring/alerts/{alertId}/ignore` — 忽略告警：忽略告警

- **接口标识**：`POST /api/v1/monitoring/alerts/{alertId}/ignore`（Controller：`MonitoringController.ignoreAlert`，`src/main/java/com/petshop/controller/MonitoringController.java:89`；方法头行 `90`）
- **模块/用途**：`monitor`；忽略告警：忽略告警
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `MonitoringController.ignoreAlert`（`src/main/java/com/petshop/controller/MonitoringController.java:90`）
  - `MonitoringServiceImpl.ignoreAlert`（`src/main/java/com/petshop/service/impl/MonitoringServiceImpl.java:55`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MonitoringController.ignoreAlert` → `MonitoringServiceImpl.ignoreAlert` [遗留核心业务]（MonitoringController:95）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MonitoringServiceImpl.ignoreAlert`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 96 行）：`return ResponseEntity.ok(ApiResponse.success(result ? "忽略成功" : "忽略失败", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = monitoringService.ignoreAlert(alertId, handlerId, handlerName, handleRemark);
        return ResponseEntity.ok(ApiResponse.success(result ? "忽略成功" : "忽略失败", result));
```

`MonitoringServiceImpl.ignoreAlert`（`src/main/java/com/petshop/service/impl/MonitoringServiceImpl.java:55`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MonitoringServiceImpl.ignoreAlert），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 9. `GET /api/v1/monitoring/alerts/statistics` — 获取告警统计：获取告警统计数据

- **接口标识**：`GET /api/v1/monitoring/alerts/statistics`（Controller：`MonitoringController.getAlertStatistics`，`src/main/java/com/petshop/controller/MonitoringController.java:100`；方法头行 `101`）
- **模块/用途**：`monitor`；获取告警统计：获取告警统计数据
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `MonitoringController.getAlertStatistics`（`src/main/java/com/petshop/controller/MonitoringController.java:101`）
  - `MonitoringServiceImpl.getAlertStatistics`（`src/main/java/com/petshop/service/impl/MonitoringServiceImpl.java:60`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MonitoringController.getAlertStatistics` → `MonitoringServiceImpl.getAlertStatistics` [遗留核心业务]（MonitoringController:102）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MonitoringServiceImpl.getAlertStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 103 行）：`return ResponseEntity.ok(ApiResponse.success(statistics));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> statistics = monitoringService.getAlertStatistics();
        return ResponseEntity.ok(ApiResponse.success(statistics));
```

`MonitoringServiceImpl.getAlertStatistics`（`src/main/java/com/petshop/service/impl/MonitoringServiceImpl.java:60`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MonitoringServiceImpl.getAlertStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 10. `GET /api/v1/monitoring/alerts/service/{serviceName}` — 按服务名称查询告警：根据服务名称查询告警列表

- **接口标识**：`GET /api/v1/monitoring/alerts/service/{serviceName}`（Controller：`MonitoringController.getAlertsByServiceName`，`src/main/java/com/petshop/controller/MonitoringController.java:107`；方法头行 `108`）
- **模块/用途**：`monitor`；按服务名称查询告警：根据服务名称查询告警列表
- **返回类型**：`ResponseEntity<ApiResponse<List<MonitoringAlert>>>`

**主要调用链**

- `MonitoringController.getAlertsByServiceName`（`src/main/java/com/petshop/controller/MonitoringController.java:108`）
  - `MonitoringServiceImpl.getAlertsByServiceName`（`src/main/java/com/petshop/service/impl/MonitoringServiceImpl.java:65`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MonitoringController.getAlertsByServiceName` → `MonitoringServiceImpl.getAlertsByServiceName` [遗留核心业务]（MonitoringController:110）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MonitoringServiceImpl.getAlertsByServiceName`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 111 行）：`return ResponseEntity.ok(ApiResponse.success(alerts));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<MonitoringAlert> alerts = monitoringService.getAlertsByServiceName(serviceName);
        return ResponseEntity.ok(ApiResponse.success(alerts));
```

`MonitoringServiceImpl.getAlertsByServiceName`（`src/main/java/com/petshop/service/impl/MonitoringServiceImpl.java:65`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MonitoringServiceImpl.getAlertsByServiceName），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 11. `GET /api/v1/monitoring/alerts/level/{alertLevel}` — 按告警级别查询告警：根据告警级别查询告警列表

- **接口标识**：`GET /api/v1/monitoring/alerts/level/{alertLevel}`（Controller：`MonitoringController.getAlertsByAlertLevel`，`src/main/java/com/petshop/controller/MonitoringController.java:115`；方法头行 `116`）
- **模块/用途**：`monitor`；按告警级别查询告警：根据告警级别查询告警列表
- **返回类型**：`ResponseEntity<ApiResponse<List<MonitoringAlert>>>`

**主要调用链**

- `MonitoringController.getAlertsByAlertLevel`（`src/main/java/com/petshop/controller/MonitoringController.java:116`）
  - `MonitoringServiceImpl.getAlertsByAlertLevel`（`src/main/java/com/petshop/service/impl/MonitoringServiceImpl.java:70`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MonitoringController.getAlertsByAlertLevel` → `MonitoringServiceImpl.getAlertsByAlertLevel` [遗留核心业务]（MonitoringController:118）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MonitoringServiceImpl.getAlertsByAlertLevel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 119 行）：`return ResponseEntity.ok(ApiResponse.success(alerts));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<MonitoringAlert> alerts = monitoringService.getAlertsByAlertLevel(alertLevel);
        return ResponseEntity.ok(ApiResponse.success(alerts));
```

`MonitoringServiceImpl.getAlertsByAlertLevel`（`src/main/java/com/petshop/service/impl/MonitoringServiceImpl.java:70`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MonitoringServiceImpl.getAlertsByAlertLevel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。