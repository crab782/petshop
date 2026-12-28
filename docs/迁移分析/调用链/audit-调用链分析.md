# audit（审计）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/audit-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

## 1. 范围与口径

- 本模块接口数：**31**（来自接口清单；相同 URL 不同 Method 分行；多路径映射分行）。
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
| Controller 数 | 7 |
| 接口数 | 31 |
| 有数据库读取的接口 | 3 |
| 有数据库写入（INSERT/UPDATE/DELETE）的接口 | 0 |
| 调用链带 @Transactional 的接口 | 0 |
| 调用链带缓存注解/缓存访问的接口 | 0 |
| 有第三方 HTTP/SDK 调用的接口 | 0 |
| 有事件发布/消息/WebSocket 推送的接口 | 0 |
| 调用链分析失败的接口 | 0 |

## 3. 接口调用链索引

| # | 接口 | Controller.方法 | 调用链摘要 | 数据表 | 事务 | 副作用 | 待确认项数 |
|---:|---|---|---|---|---|---|---:|
| 1 | `GET /api/admin/audit/api-log/page` | `AuditApiLogController.pageQuery` | AuditApiLogController.pageQuery → AuditApiLogServiceImpl.pageQuery → AuditApiLogServiceImpl.countQuery | — | — | — | 1 |
| 2 | `GET /api/admin/audit/api-log/stats` | `AuditApiLogController.getStats` | AuditApiLogController.getStats → AuditApiLogServiceImpl.getStats | — | — | — | 1 |
| 3 | `GET /api/admin/audit/api-log/export` | `AuditApiLogController.exportList` | AuditApiLogController.exportList → AuditApiLogServiceImpl.exportList | — | — | — | 1 |
| 4 | `GET /api/admin/audit/dashboard/overview` | `AuditDashboardController.getOverview` | AuditDashboardController.getOverview → AuditOperationLogServiceImpl.getStats → AuditLoginLogServiceImpl.getStats → 等 5 个方法 | — | — | — | 1 |
| 5 | `GET /api/admin/audit/dashboard/stats` | `AuditDashboardController.getStats` | AuditDashboardController.getStats → AuditOperationLogServiceImpl.getStats → AuditLoginLogServiceImpl.getStats → 等 5 个方法 | — | — | — | 1 |
| 6 | `GET /api/admin/audit/ip-blacklist/page` | `AuditIpBlacklistController.pageQuery` | AuditIpBlacklistController.pageQuery → AuditIpBlacklistServiceImpl.pageQuery → AuditIpBlacklistServiceImpl.countQuery | — | — | — | 1 |
| 7 | `GET /api/admin/audit/ip-blacklist/{id}` | `AuditIpBlacklistController.getDetail` | AuditIpBlacklistController.getDetail → BaseMapper.selectById[READ] | audit_ip_blacklist | — | DB读 | 1 |
| 8 | `POST /api/admin/audit/ip-blacklist` | `AuditIpBlacklistController.addToBlacklist` | AuditIpBlacklistController.addToBlacklist → AuditIpBlacklistServiceImpl.addToBlacklist | — | — | — | 1 |
| 9 | `PUT /api/admin/audit/ip-blacklist/{id}` | `AuditIpBlacklistController.updateBlacklist` | AuditIpBlacklistController.updateBlacklist → AuditIpBlacklistServiceImpl.updateBlacklist | — | — | — | 1 |
| 10 | `DELETE /api/admin/audit/ip-blacklist/{id}` | `AuditIpBlacklistController.removeFromBlacklist` | AuditIpBlacklistController.removeFromBlacklist → AuditIpBlacklistServiceImpl.removeFromBlacklist | — | — | — | 1 |
| 11 | `PUT /api/admin/audit/ip-blacklist/{id}/toggle` | `AuditIpBlacklistController.toggleBlacklist` | AuditIpBlacklistController.toggleBlacklist → AuditIpBlacklistServiceImpl.toggleBlacklist | — | — | — | 1 |
| 12 | `GET /api/admin/audit/ip-blacklist/check/{ip}` | `AuditIpBlacklistController.checkIp` | AuditIpBlacklistController.checkIp → AuditIpBlacklistServiceImpl.isBlacklisted | — | — | — | 1 |
| 13 | `GET /api/admin/audit/login-log/page` | `AuditLoginLogController.pageQuery` | AuditLoginLogController.pageQuery → AuditLoginLogServiceImpl.pageQuery → AuditLoginLogServiceImpl.countQuery | — | — | — | 1 |
| 14 | `GET /api/admin/audit/login-log/stats` | `AuditLoginLogController.getStats` | AuditLoginLogController.getStats → AuditLoginLogServiceImpl.getStats | — | — | — | 1 |
| 15 | `GET /api/admin/audit/login-log/export` | `AuditLoginLogController.exportList` | AuditLoginLogController.exportList → AuditLoginLogServiceImpl.exportList | — | — | — | 1 |
| 16 | `GET /api/admin/audit/operation-log/page` | `AuditOperationLogController.pageQuery` | AuditOperationLogController.pageQuery → AuditOperationLogServiceImpl.pageQuery → AuditOperationLogServiceImpl.countQuery | — | — | — | 1 |
| 17 | `GET /api/admin/audit/operation-log/stats` | `AuditOperationLogController.getStats` | AuditOperationLogController.getStats → AuditOperationLogServiceImpl.getStats | — | — | — | 1 |
| 18 | `GET /api/admin/audit/operation-log/export` | `AuditOperationLogController.exportList` | AuditOperationLogController.exportList → AuditOperationLogServiceImpl.exportList | — | — | — | 1 |
| 19 | `GET /api/admin/audit/rate-limit-config/page` | `AuditRateLimitConfigController.pageQuery` | AuditRateLimitConfigController.pageQuery → AuditRateLimitConfigServiceImpl.pageQuery → AuditRateLimitConfigServiceImpl.countQuery | — | — | — | 1 |
| 20 | `GET /api/admin/audit/rate-limit-config/{id}` | `AuditRateLimitConfigController.getDetail` | AuditRateLimitConfigController.getDetail → BaseMapper.selectById[READ] | audit_rate_limit_config | — | DB读 | 1 |
| 21 | `POST /api/admin/audit/rate-limit-config` | `AuditRateLimitConfigController.createConfig` | AuditRateLimitConfigController.createConfig → AuditRateLimitConfigServiceImpl.createConfig | — | — | — | 1 |
| 22 | `PUT /api/admin/audit/rate-limit-config/{id}` | `AuditRateLimitConfigController.updateConfig` | AuditRateLimitConfigController.updateConfig → AuditRateLimitConfigServiceImpl.updateConfig | — | — | — | 1 |
| 23 | `DELETE /api/admin/audit/rate-limit-config/{id}` | `AuditRateLimitConfigController.deleteConfig` | AuditRateLimitConfigController.deleteConfig → AuditRateLimitConfigServiceImpl.deleteConfig | — | — | — | 1 |
| 24 | `PUT /api/admin/audit/rate-limit-config/{id}/toggle` | `AuditRateLimitConfigController.toggleConfig` | AuditRateLimitConfigController.toggleConfig → AuditRateLimitConfigServiceImpl.toggleConfig | — | — | — | 1 |
| 25 | `GET /api/admin/audit/rate-limit-config/enabled` | `AuditRateLimitConfigController.getEnabledConfigs` | AuditRateLimitConfigController.getEnabledConfigs → AuditRateLimitConfigServiceImpl.getEnabledConfigs | — | — | — | 1 |
| 26 | `GET /api/admin/audit/security-alert/page` | `AuditSecurityAlertController.pageQuery` | AuditSecurityAlertController.pageQuery → AuditSecurityAlertServiceImpl.pageQuery → AuditSecurityAlertServiceImpl.countQuery | — | — | — | 1 |
| 27 | `GET /api/admin/audit/security-alert/stats` | `AuditSecurityAlertController.getStats` | AuditSecurityAlertController.getStats → AuditSecurityAlertServiceImpl.getStats | — | — | — | 1 |
| 28 | `GET /api/admin/audit/security-alert/{id}` | `AuditSecurityAlertController.getDetail` | AuditSecurityAlertController.getDetail → BaseMapper.selectById[READ] | audit_security_alert | — | DB读 | 1 |
| 29 | `POST /api/admin/audit/security-alert/handle/{id}` | `AuditSecurityAlertController.handleAlert` | AuditSecurityAlertController.handleAlert → AuditSecurityAlertServiceImpl.handleAlert | — | — | — | 1 |
| 30 | `POST /api/admin/audit/security-alert/ignore/{id}` | `AuditSecurityAlertController.ignoreAlert` | AuditSecurityAlertController.ignoreAlert → AuditSecurityAlertServiceImpl.ignoreAlert | — | — | — | 1 |
| 31 | `POST /api/admin/audit/security-alert` | `AuditSecurityAlertController.createAlert` | AuditSecurityAlertController.createAlert → AuditSecurityAlertServiceImpl.createAlert | — | — | — | 1 |

## 4. 逐接口调用链明细

### 1. `GET /api/admin/audit/api-log/page` — 分页查询 API 日志

- **接口标识**：`GET /api/admin/audit/api-log/page`（Controller：`AuditApiLogController.pageQuery`，`src/main/java/com/petshop/controller/api/AuditApiLogController.java:27`；方法头行 `29`）
- **模块/用途**：`audit`；分页查询 API 日志
- **返回类型**：`ApiResponse<PageResult<AuditApiLogDTO>>`

**主要调用链**

- `AuditApiLogController.pageQuery`（`src/main/java/com/petshop/controller/api/AuditApiLogController.java:29`）
  - `AuditApiLogServiceImpl.pageQuery`（`src/main/java/com/petshop/service/audit/impl/AuditApiLogServiceImpl.java:18`）
  - `AuditApiLogServiceImpl.countQuery`（`src/main/java/com/petshop/service/audit/impl/AuditApiLogServiceImpl.java:23`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditApiLogServiceImpl.pageQuery`、`AuditApiLogServiceImpl.countQuery`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 42 行）：`return ApiResponse.success(pageResult);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<AuditApiLogDTO> list = auditApiLogService.pageQuery(query);
        Long total = auditApiLogService.countQuery(query);
        int pageNum = query.getPageNum() != null ? query.getPageNum() : 1;
        int pageSize = query.getPageSize() != null ? query.getPageSize() : 10;
        int pages = (int) Math.ceil((double) total / pageSize);
        PageResult<AuditApiLogDTO> pageResult = PageResult.<AuditApiLogDTO>builder()
                .list(list)
                .total(total)
                .pageNum(pageNum)
                .pageSize(pageSize)
                .pages(pages)
                .build();
        return ApiResponse.success(pageResult);
```

`AuditApiLogServiceImpl.pageQuery`（`src/main/java/com/petshop/service/audit/impl/AuditApiLogServiceImpl.java:18`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditApiLogServiceImpl.pageQuery、AuditApiLogServiceImpl.countQuery），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 2. `GET /api/admin/audit/api-log/stats` — 获取统计信息

- **接口标识**：`GET /api/admin/audit/api-log/stats`（Controller：`AuditApiLogController.getStats`，`src/main/java/com/petshop/controller/api/AuditApiLogController.java:45`；方法头行 `47`）
- **模块/用途**：`audit`；获取统计信息
- **返回类型**：`ApiResponse<AuditApiStatsDTO>`

**主要调用链**

- `AuditApiLogController.getStats`（`src/main/java/com/petshop/controller/api/AuditApiLogController.java:47`）
  - `AuditApiLogServiceImpl.getStats`（`src/main/java/com/petshop/service/audit/impl/AuditApiLogServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditApiLogServiceImpl.getStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 49 行）：`return ApiResponse.success(stats);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        AuditApiStatsDTO stats = auditApiLogService.getStats(query);
        return ApiResponse.success(stats);
```

`AuditApiLogServiceImpl.getStats`（`src/main/java/com/petshop/service/audit/impl/AuditApiLogServiceImpl.java:28`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditApiLogServiceImpl.getStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 3. `GET /api/admin/audit/api-log/export` — 导出 API 日志

- **接口标识**：`GET /api/admin/audit/api-log/export`（Controller：`AuditApiLogController.exportList`，`src/main/java/com/petshop/controller/api/AuditApiLogController.java:52`；方法头行 `54`）
- **模块/用途**：`audit`；导出 API 日志
- **返回类型**：`ApiResponse<List<AuditApiLogDTO>>`

**主要调用链**

- `AuditApiLogController.exportList`（`src/main/java/com/petshop/controller/api/AuditApiLogController.java:54`）
  - `AuditApiLogServiceImpl.exportList`（`src/main/java/com/petshop/service/audit/impl/AuditApiLogServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditApiLogServiceImpl.exportList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 56 行）：`return ApiResponse.success(list);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<AuditApiLogDTO> list = auditApiLogService.exportList(query);
        return ApiResponse.success(list);
```

`AuditApiLogServiceImpl.exportList`（`src/main/java/com/petshop/service/audit/impl/AuditApiLogServiceImpl.java:33`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditApiLogServiceImpl.exportList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 4. `GET /api/admin/audit/dashboard/overview` — 获取审计概览数据

- **接口标识**：`GET /api/admin/audit/dashboard/overview`（Controller：`AuditDashboardController.getOverview`，`src/main/java/com/petshop/controller/api/AuditDashboardController.java:37`；方法头行 `39`）
- **模块/用途**：`audit`；获取审计概览数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `AuditDashboardController.getOverview`（`src/main/java/com/petshop/controller/api/AuditDashboardController.java:39`）
  - `AuditOperationLogServiceImpl.getStats`（`src/main/java/com/petshop/service/audit/impl/AuditOperationLogServiceImpl.java:28`）
  - `AuditLoginLogServiceImpl.getStats`（`src/main/java/com/petshop/service/audit/impl/AuditLoginLogServiceImpl.java:28`）
  - `AuditApiLogServiceImpl.getStats`（`src/main/java/com/petshop/service/audit/impl/AuditApiLogServiceImpl.java:28`）
  - `AuditSecurityAlertServiceImpl.getStats`（`src/main/java/com/petshop/service/audit/impl/AuditSecurityAlertServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditOperationLogServiceImpl.getStats`、`AuditLoginLogServiceImpl.getStats`、`AuditApiLogServiceImpl.getStats`、`AuditSecurityAlertServiceImpl.getStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 68 行）：`return ApiResponse.success(overview);`
  - 组装/转换：`AuditDashboardController.getOverview` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> overview = new HashMap<>();

        AuditOperationLogQuery opQuery = new AuditOperationLogQuery();
        opQuery.setStartTime(LocalDateTime.now().minusDays(7));
        opQuery.setEndTime(LocalDateTime.now());
        AuditOperationLogStatsDTO opStats = auditOperationLogService.getStats(opQuery);
        overview.put("operationLog", opStats);

        AuditLoginLogQuery loginQuery = new AuditLoginLogQuery();
        loginQuery.setStartTime(LocalDateTime.now().minusDays(7));
        loginQuery.setEndTime(LocalDateTime.now());
        AuditLoginStatsDTO loginStats = auditLoginLogService.getStats(loginQuery);
        overview.put("loginLog", loginStats);

        AuditApiLogQuery apiQuery = new AuditApiLogQuery();
        apiQuery.setStartTime(LocalDateTime.now().minusDays(7));
        apiQuery.setEndTime(LocalDateTime.now());
        AuditApiStatsDTO apiStats = auditApiLogService.getStats(apiQuery);
        overview.put("apiLog", apiStats);

        AuditAlertQuery alertQuery = new AuditAlertQuery();
        AuditAlertStatsDTO alertStats = auditSecurityAlertService.getStats(alertQuery);
        overview.put("securityAlert", alertStats);

    // …（已截断，共 25 行，其余见源码）
```

`AuditOperationLogServiceImpl.getStats`（`src/main/java/com/petshop/service/audit/impl/AuditOperationLogServiceImpl.java:28`；方法体共 1 行）：

```java
        return null;
```

> 另有 3 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditOperationLogServiceImpl.getStats、AuditLoginLogServiceImpl.getStats、AuditApiLogServiceImpl.getStats、AuditSecurityAlertServiceImpl.getStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 5. `GET /api/admin/audit/dashboard/stats` — 获取详细统计数据

- **接口标识**：`GET /api/admin/audit/dashboard/stats`（Controller：`AuditDashboardController.getStats`，`src/main/java/com/petshop/controller/api/AuditDashboardController.java:71`；方法头行 `73`）
- **模块/用途**：`audit`；获取详细统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `AuditDashboardController.getStats`（`src/main/java/com/petshop/controller/api/AuditDashboardController.java:73`）
  - `AuditOperationLogServiceImpl.getStats`（`src/main/java/com/petshop/service/audit/impl/AuditOperationLogServiceImpl.java:28`）
  - `AuditLoginLogServiceImpl.getStats`（`src/main/java/com/petshop/service/audit/impl/AuditLoginLogServiceImpl.java:28`）
  - `AuditApiLogServiceImpl.getStats`（`src/main/java/com/petshop/service/audit/impl/AuditApiLogServiceImpl.java:28`）
  - `AuditSecurityAlertServiceImpl.getStats`（`src/main/java/com/petshop/service/audit/impl/AuditSecurityAlertServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditOperationLogServiceImpl.getStats`、`AuditLoginLogServiceImpl.getStats`、`AuditApiLogServiceImpl.getStats`、`AuditSecurityAlertServiceImpl.getStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 处理分支规则：当 `type == null || "operation".equals(type)` 时 → `query.setStartTime(LocalDateTime.now().minusDays(30)); query.setEndTime(LocalDateTime.now())`（AuditDashboardController.getStats:76）；当 `type == null || "login".equals(type)` 时 → `query.setStartTime(LocalDateTime.now().minusDays(30)); query.setEndTime(LocalDateTime.now())`（AuditDashboardController.getStats:83）；当 `type == null || "api".equals(type)` 时 → `query.setStartTime(LocalDateTime.now().minusDays(30)); query.setEndTime(LocalDateTime.now())`（AuditDashboardController.getStats:90）。
- **关键分支条件**：
  - [分支] `AuditDashboardController.getStats:76` `type == null || "operation".equals(type)` → `query.setStartTime(LocalDateTime.now().minusDays(30)); query.setEndTime(LocalDateTime.now())`
  - [分支] `AuditDashboardController.getStats:83` `type == null || "login".equals(type)` → `query.setStartTime(LocalDateTime.now().minusDays(30)); query.setEndTime(LocalDateTime.now())`
  - [分支] `AuditDashboardController.getStats:90` `type == null || "api".equals(type)` → `query.setStartTime(LocalDateTime.now().minusDays(30)); query.setEndTime(LocalDateTime.now())`
  - [分支] `AuditDashboardController.getStats:97` `type == null || "alert".equals(type)` → `AuditAlertQuery query = new AuditAlertQuery(); stats.put("alert", auditSecurityAlertService.getStats(query))`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 102 行）：`return ApiResponse.success(stats);`
  - 组装/转换：`AuditDashboardController.getStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> stats = new HashMap<>();

        if (type == null || "operation".equals(type)) {
            AuditOperationLogQuery query = new AuditOperationLogQuery();
            query.setStartTime(LocalDateTime.now().minusDays(30));
            query.setEndTime(LocalDateTime.now());
            stats.put("operation", auditOperationLogService.getStats(query));
        }

        if (type == null || "login".equals(type)) {
            AuditLoginLogQuery query = new AuditLoginLogQuery();
            query.setStartTime(LocalDateTime.now().minusDays(30));
            query.setEndTime(LocalDateTime.now());
            stats.put("login", auditLoginLogService.getStats(query));
        }

        if (type == null || "api".equals(type)) {
            AuditApiLogQuery query = new AuditApiLogQuery();
            query.setStartTime(LocalDateTime.now().minusDays(30));
            query.setEndTime(LocalDateTime.now());
            stats.put("api", auditApiLogService.getStats(query));
        }

        if (type == null || "alert".equals(type)) {
    // …（已截断，共 29 行，其余见源码）
```

`AuditOperationLogServiceImpl.getStats`（`src/main/java/com/petshop/service/audit/impl/AuditOperationLogServiceImpl.java:28`；方法体共 1 行）：

```java
        return null;
```

> 另有 3 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditOperationLogServiceImpl.getStats、AuditLoginLogServiceImpl.getStats、AuditApiLogServiceImpl.getStats、AuditSecurityAlertServiceImpl.getStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 6. `GET /api/admin/audit/ip-blacklist/page` — 分页查询 IP 黑名单

- **接口标识**：`GET /api/admin/audit/ip-blacklist/page`（Controller：`AuditIpBlacklistController.pageQuery`，`src/main/java/com/petshop/controller/api/AuditIpBlacklistController.java:31`；方法头行 `33`）
- **模块/用途**：`audit`；分页查询 IP 黑名单
- **返回类型**：`ApiResponse<PageResult<AuditIpBlacklistDTO>>`

**主要调用链**

- `AuditIpBlacklistController.pageQuery`（`src/main/java/com/petshop/controller/api/AuditIpBlacklistController.java:33`）
  - `AuditIpBlacklistServiceImpl.pageQuery`（`src/main/java/com/petshop/service/audit/impl/AuditIpBlacklistServiceImpl.java:19`）
  - `AuditIpBlacklistServiceImpl.countQuery`（`src/main/java/com/petshop/service/audit/impl/AuditIpBlacklistServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditIpBlacklistServiceImpl.pageQuery`、`AuditIpBlacklistServiceImpl.countQuery`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 40 行）：`return ApiResponse.success(pageResult);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<AuditIpBlacklistDTO> list = auditIpBlacklistService.pageQuery(query);
        Long total = auditIpBlacklistService.countQuery(query);
        PageResult<AuditIpBlacklistDTO> pageResult = PageResult.<AuditIpBlacklistDTO>builder()
                .list(list)
                .total(total)
                .build();
        return ApiResponse.success(pageResult);
```

`AuditIpBlacklistServiceImpl.pageQuery`（`src/main/java/com/petshop/service/audit/impl/AuditIpBlacklistServiceImpl.java:19`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditIpBlacklistServiceImpl.pageQuery、AuditIpBlacklistServiceImpl.countQuery），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 7. `GET /api/admin/audit/ip-blacklist/{id}` — 获取黑名单详情

- **接口标识**：`GET /api/admin/audit/ip-blacklist/{id}`（Controller：`AuditIpBlacklistController.getDetail`，`src/main/java/com/petshop/controller/api/AuditIpBlacklistController.java:43`；方法头行 `45`）
- **模块/用途**：`audit`；获取黑名单详情
- **返回类型**：`ApiResponse<AuditIpBlacklistDTO>`

**主要调用链**

- `AuditIpBlacklistController.getDetail`（`src/main/java/com/petshop/controller/api/AuditIpBlacklistController.java:45`）
  - `BaseMapper.selectById` **[READ]** 表 `audit_ip_blacklist`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/audit/impl/AuditIpBlacklistServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/api/AuditIpBlacklistController.java:45）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`audit_ip_blacklist`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectById` 查 `audit_ip_blacklist`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `blacklist == null` 时 → `return ApiResponse.error("黑名单记录不存在")`（AuditIpBlacklistController.getDetail:47）。
- **关键分支条件**：
  - [拒绝/异常] `AuditIpBlacklistController.getDetail:47` `blacklist == null` → `return ApiResponse.error("黑名单记录不存在")`
- **异常触发条件**：
  - `AuditIpBlacklistController.getDetail:48` 错误返回：`return ApiResponse.error("黑名单记录不存在");`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 48 行）：`return ApiResponse.error("黑名单记录不存在");`
  - Controller 返回（第 52 行）：`return ApiResponse.success(dto);`
  - 组装/转换：`AuditIpBlacklistController.getDetail` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：AuditIpBlacklistController.getDetail：`BeanUtils.copyProperties(blacklist, dto)`
- **Controller 实现摘录**：

```java
        AuditIpBlacklist blacklist = auditIpBlacklistService.getById(id);
        if (blacklist == null) {
            return ApiResponse.error("黑名单记录不存在");
        }
        AuditIpBlacklistDTO dto = new AuditIpBlacklistDTO();
        org.springframework.beans.BeanUtils.copyProperties(blacklist, dto);
        return ApiResponse.success(dto);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 8. `POST /api/admin/audit/ip-blacklist` — 添加到黑名单

- **接口标识**：`POST /api/admin/audit/ip-blacklist`（Controller：`AuditIpBlacklistController.addToBlacklist`，`src/main/java/com/petshop/controller/api/AuditIpBlacklistController.java:55`；方法头行 `57`）
- **模块/用途**：`audit`；添加到黑名单
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `AuditIpBlacklistController.addToBlacklist`（`src/main/java/com/petshop/controller/api/AuditIpBlacklistController.java:57`）
  - `AuditIpBlacklistServiceImpl.addToBlacklist`（`src/main/java/com/petshop/service/audit/impl/AuditIpBlacklistServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：AuditIpBlacklistController.addToBlacklist:58 SecurityContextHolder.getContext().getAuthentication(); blacklist.setOperatorId(1);；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditIpBlacklistServiceImpl.addToBlacklist`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：AuditIpBlacklistController.addToBlacklist:58 SecurityContextHolder.getContext().getAuthentication(); blacklist.setOperatorId(1);
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 64 行）：`return ApiResponse.success("添加成功");`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        blacklist.setOperatorId(1);
        blacklist.setOperatorName(authentication.getName());
        blacklist.setCreatedAt(LocalDateTime.now());
        blacklist.setEnabled(true);
        auditIpBlacklistService.addToBlacklist(blacklist);
        return ApiResponse.success("添加成功");
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditIpBlacklistServiceImpl.addToBlacklist），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 9. `PUT /api/admin/audit/ip-blacklist/{id}` — 更新黑名单

- **接口标识**：`PUT /api/admin/audit/ip-blacklist/{id}`（Controller：`AuditIpBlacklistController.updateBlacklist`，`src/main/java/com/petshop/controller/api/AuditIpBlacklistController.java:67`；方法头行 `69`）
- **模块/用途**：`audit`；更新黑名单
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `AuditIpBlacklistController.updateBlacklist`（`src/main/java/com/petshop/controller/api/AuditIpBlacklistController.java:69`）
  - `AuditIpBlacklistServiceImpl.updateBlacklist`（`src/main/java/com/petshop/service/audit/impl/AuditIpBlacklistServiceImpl.java:44`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditIpBlacklistServiceImpl.updateBlacklist`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 73 行）：`return ApiResponse.success("更新成功");`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        blacklist.setId(id);
        auditIpBlacklistService.updateBlacklist(blacklist);
        return ApiResponse.success("更新成功");
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditIpBlacklistServiceImpl.updateBlacklist），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 10. `DELETE /api/admin/audit/ip-blacklist/{id}` — 从黑名单移除

- **接口标识**：`DELETE /api/admin/audit/ip-blacklist/{id}`（Controller：`AuditIpBlacklistController.removeFromBlacklist`，`src/main/java/com/petshop/controller/api/AuditIpBlacklistController.java:76`；方法头行 `78`）
- **模块/用途**：`audit`；从黑名单移除
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `AuditIpBlacklistController.removeFromBlacklist`（`src/main/java/com/petshop/controller/api/AuditIpBlacklistController.java:78`）
  - `AuditIpBlacklistServiceImpl.removeFromBlacklist`（`src/main/java/com/petshop/service/audit/impl/AuditIpBlacklistServiceImpl.java:34`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditIpBlacklistServiceImpl.removeFromBlacklist`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 80 行）：`return ApiResponse.success("删除成功");`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        auditIpBlacklistService.removeFromBlacklist(id);
        return ApiResponse.success("删除成功");
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditIpBlacklistServiceImpl.removeFromBlacklist），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 11. `PUT /api/admin/audit/ip-blacklist/{id}/toggle` — 启用/禁用黑名单

- **接口标识**：`PUT /api/admin/audit/ip-blacklist/{id}/toggle`（Controller：`AuditIpBlacklistController.toggleBlacklist`，`src/main/java/com/petshop/controller/api/AuditIpBlacklistController.java:83`；方法头行 `85`）
- **模块/用途**：`audit`；启用/禁用黑名单
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `AuditIpBlacklistController.toggleBlacklist`（`src/main/java/com/petshop/controller/api/AuditIpBlacklistController.java:85`）
  - `AuditIpBlacklistServiceImpl.toggleBlacklist`（`src/main/java/com/petshop/service/audit/impl/AuditIpBlacklistServiceImpl.java:49`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditIpBlacklistServiceImpl.toggleBlacklist`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 88 行）：`return ApiResponse.success("操作成功");`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        auditIpBlacklistService.toggleBlacklist(id, enabled);
        return ApiResponse.success("操作成功");
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditIpBlacklistServiceImpl.toggleBlacklist），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 12. `GET /api/admin/audit/ip-blacklist/check/{ip}` — 检查 IP 是否在黑名单中

- **接口标识**：`GET /api/admin/audit/ip-blacklist/check/{ip}`（Controller：`AuditIpBlacklistController.checkIp`，`src/main/java/com/petshop/controller/api/AuditIpBlacklistController.java:91`；方法头行 `93`）
- **模块/用途**：`audit`；检查 IP 是否在黑名单中
- **返回类型**：`ApiResponse<Boolean>`

**主要调用链**

- `AuditIpBlacklistController.checkIp`（`src/main/java/com/petshop/controller/api/AuditIpBlacklistController.java:93`）
  - `AuditIpBlacklistServiceImpl.isBlacklisted`（`src/main/java/com/petshop/service/audit/impl/AuditIpBlacklistServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditIpBlacklistServiceImpl.isBlacklisted`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 95 行）：`return ApiResponse.success(isBlacklisted);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean isBlacklisted = auditIpBlacklistService.isBlacklisted(ip);
        return ApiResponse.success(isBlacklisted);
```

`AuditIpBlacklistServiceImpl.isBlacklisted`（`src/main/java/com/petshop/service/audit/impl/AuditIpBlacklistServiceImpl.java:39`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditIpBlacklistServiceImpl.isBlacklisted），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 13. `GET /api/admin/audit/login-log/page` — 分页查询登录日志

- **接口标识**：`GET /api/admin/audit/login-log/page`（Controller：`AuditLoginLogController.pageQuery`，`src/main/java/com/petshop/controller/api/AuditLoginLogController.java:27`；方法头行 `29`）
- **模块/用途**：`audit`；分页查询登录日志
- **返回类型**：`ApiResponse<PageResult<AuditLoginLogDTO>>`

**主要调用链**

- `AuditLoginLogController.pageQuery`（`src/main/java/com/petshop/controller/api/AuditLoginLogController.java:29`）
  - `AuditLoginLogServiceImpl.pageQuery`（`src/main/java/com/petshop/service/audit/impl/AuditLoginLogServiceImpl.java:18`）
  - `AuditLoginLogServiceImpl.countQuery`（`src/main/java/com/petshop/service/audit/impl/AuditLoginLogServiceImpl.java:23`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditLoginLogServiceImpl.pageQuery`、`AuditLoginLogServiceImpl.countQuery`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 41 行）：`return ApiResponse.success(pageResult);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<AuditLoginLogDTO> list = auditLoginLogService.pageQuery(query);
        Long total = auditLoginLogService.countQuery(query);
        int pageSize = query.getPageSize() != null ? query.getPageSize() : 10;
        int pageNum = query.getPageNum() != null ? query.getPageNum() : 1;
        PageResult<AuditLoginLogDTO> pageResult = PageResult.<AuditLoginLogDTO>builder()
                .list(list)
                .total(total)
                .pageNum(pageNum)
                .pageSize(pageSize)
                .pages((int) Math.ceil((double) total / pageSize))
                .build();
        return ApiResponse.success(pageResult);
```

`AuditLoginLogServiceImpl.pageQuery`（`src/main/java/com/petshop/service/audit/impl/AuditLoginLogServiceImpl.java:18`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditLoginLogServiceImpl.pageQuery、AuditLoginLogServiceImpl.countQuery），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 14. `GET /api/admin/audit/login-log/stats` — 获取统计信息

- **接口标识**：`GET /api/admin/audit/login-log/stats`（Controller：`AuditLoginLogController.getStats`，`src/main/java/com/petshop/controller/api/AuditLoginLogController.java:44`；方法头行 `46`）
- **模块/用途**：`audit`；获取统计信息
- **返回类型**：`ApiResponse<AuditLoginStatsDTO>`

**主要调用链**

- `AuditLoginLogController.getStats`（`src/main/java/com/petshop/controller/api/AuditLoginLogController.java:46`）
  - `AuditLoginLogServiceImpl.getStats`（`src/main/java/com/petshop/service/audit/impl/AuditLoginLogServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditLoginLogServiceImpl.getStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 48 行）：`return ApiResponse.success(stats);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        AuditLoginStatsDTO stats = auditLoginLogService.getStats(query);
        return ApiResponse.success(stats);
```

`AuditLoginLogServiceImpl.getStats`（`src/main/java/com/petshop/service/audit/impl/AuditLoginLogServiceImpl.java:28`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditLoginLogServiceImpl.getStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 15. `GET /api/admin/audit/login-log/export` — 导出登录日志

- **接口标识**：`GET /api/admin/audit/login-log/export`（Controller：`AuditLoginLogController.exportList`，`src/main/java/com/petshop/controller/api/AuditLoginLogController.java:51`；方法头行 `53`）
- **模块/用途**：`audit`；导出登录日志
- **返回类型**：`ApiResponse<List<AuditLoginLogDTO>>`

**主要调用链**

- `AuditLoginLogController.exportList`（`src/main/java/com/petshop/controller/api/AuditLoginLogController.java:53`）
  - `AuditLoginLogServiceImpl.exportList`（`src/main/java/com/petshop/service/audit/impl/AuditLoginLogServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditLoginLogServiceImpl.exportList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 55 行）：`return ApiResponse.success(list);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<AuditLoginLogDTO> list = auditLoginLogService.exportList(query);
        return ApiResponse.success(list);
```

`AuditLoginLogServiceImpl.exportList`（`src/main/java/com/petshop/service/audit/impl/AuditLoginLogServiceImpl.java:33`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditLoginLogServiceImpl.exportList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 16. `GET /api/admin/audit/operation-log/page` — 分页查询操作日志

- **接口标识**：`GET /api/admin/audit/operation-log/page`（Controller：`AuditOperationLogController.pageQuery`，`src/main/java/com/petshop/controller/api/AuditOperationLogController.java:27`；方法头行 `29`）
- **模块/用途**：`audit`；分页查询操作日志
- **返回类型**：`ApiResponse<PageResult<AuditOperationLogDTO>>`

**主要调用链**

- `AuditOperationLogController.pageQuery`（`src/main/java/com/petshop/controller/api/AuditOperationLogController.java:29`）
  - `AuditOperationLogServiceImpl.pageQuery`（`src/main/java/com/petshop/service/audit/impl/AuditOperationLogServiceImpl.java:18`）
  - `AuditOperationLogServiceImpl.countQuery`（`src/main/java/com/petshop/service/audit/impl/AuditOperationLogServiceImpl.java:23`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditOperationLogServiceImpl.pageQuery`、`AuditOperationLogServiceImpl.countQuery`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 36 行）：`return ApiResponse.success(pageResult);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<AuditOperationLogDTO> list = auditOperationLogService.pageQuery(query);
        Long total = auditOperationLogService.countQuery(query);
        PageResult<AuditOperationLogDTO> pageResult = PageResult.<AuditOperationLogDTO>builder()
                .list(list)
                .total(total)
                .build();
        return ApiResponse.success(pageResult);
```

`AuditOperationLogServiceImpl.pageQuery`（`src/main/java/com/petshop/service/audit/impl/AuditOperationLogServiceImpl.java:18`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditOperationLogServiceImpl.pageQuery、AuditOperationLogServiceImpl.countQuery），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 17. `GET /api/admin/audit/operation-log/stats` — 获取统计信息

- **接口标识**：`GET /api/admin/audit/operation-log/stats`（Controller：`AuditOperationLogController.getStats`，`src/main/java/com/petshop/controller/api/AuditOperationLogController.java:39`；方法头行 `41`）
- **模块/用途**：`audit`；获取统计信息
- **返回类型**：`ApiResponse<AuditOperationLogStatsDTO>`

**主要调用链**

- `AuditOperationLogController.getStats`（`src/main/java/com/petshop/controller/api/AuditOperationLogController.java:41`）
  - `AuditOperationLogServiceImpl.getStats`（`src/main/java/com/petshop/service/audit/impl/AuditOperationLogServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditOperationLogServiceImpl.getStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 43 行）：`return ApiResponse.success(stats);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        AuditOperationLogStatsDTO stats = auditOperationLogService.getStats(query);
        return ApiResponse.success(stats);
```

`AuditOperationLogServiceImpl.getStats`（`src/main/java/com/petshop/service/audit/impl/AuditOperationLogServiceImpl.java:28`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditOperationLogServiceImpl.getStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 18. `GET /api/admin/audit/operation-log/export` — 导出操作日志

- **接口标识**：`GET /api/admin/audit/operation-log/export`（Controller：`AuditOperationLogController.exportList`，`src/main/java/com/petshop/controller/api/AuditOperationLogController.java:46`；方法头行 `48`）
- **模块/用途**：`audit`；导出操作日志
- **返回类型**：`ApiResponse<List<AuditOperationLogDTO>>`

**主要调用链**

- `AuditOperationLogController.exportList`（`src/main/java/com/petshop/controller/api/AuditOperationLogController.java:48`）
  - `AuditOperationLogServiceImpl.exportList`（`src/main/java/com/petshop/service/audit/impl/AuditOperationLogServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditOperationLogServiceImpl.exportList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 50 行）：`return ApiResponse.success(list);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<AuditOperationLogDTO> list = auditOperationLogService.exportList(query);
        return ApiResponse.success(list);
```

`AuditOperationLogServiceImpl.exportList`（`src/main/java/com/petshop/service/audit/impl/AuditOperationLogServiceImpl.java:33`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditOperationLogServiceImpl.exportList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 19. `GET /api/admin/audit/rate-limit-config/page` — 分页查询限流配置

- **接口标识**：`GET /api/admin/audit/rate-limit-config/page`（Controller：`AuditRateLimitConfigController.pageQuery`，`src/main/java/com/petshop/controller/api/AuditRateLimitConfigController.java:29`；方法头行 `31`）
- **模块/用途**：`audit`；分页查询限流配置
- **返回类型**：`ApiResponse<PageResult<AuditRateLimitConfigDTO>>`

**主要调用链**

- `AuditRateLimitConfigController.pageQuery`（`src/main/java/com/petshop/controller/api/AuditRateLimitConfigController.java:31`）
  - `AuditRateLimitConfigServiceImpl.pageQuery`（`src/main/java/com/petshop/service/audit/impl/AuditRateLimitConfigServiceImpl.java:18`）
  - `AuditRateLimitConfigServiceImpl.countQuery`（`src/main/java/com/petshop/service/audit/impl/AuditRateLimitConfigServiceImpl.java:23`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditRateLimitConfigServiceImpl.pageQuery`、`AuditRateLimitConfigServiceImpl.countQuery`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 40 行）：`return ApiResponse.success(pageResult);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<AuditRateLimitConfigDTO> list = auditRateLimitConfigService.pageQuery(query);
        Long total = auditRateLimitConfigService.countQuery(query);
        PageResult<AuditRateLimitConfigDTO> pageResult = PageResult.<AuditRateLimitConfigDTO>builder()
                .list(list)
                .total(total)
                .pageNum(query.getPageNum())
                .pageSize(query.getPageSize())
                .build();
        return ApiResponse.success(pageResult);
```

`AuditRateLimitConfigServiceImpl.pageQuery`（`src/main/java/com/petshop/service/audit/impl/AuditRateLimitConfigServiceImpl.java:18`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditRateLimitConfigServiceImpl.pageQuery、AuditRateLimitConfigServiceImpl.countQuery），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 20. `GET /api/admin/audit/rate-limit-config/{id}` — 获取限流配置详情

- **接口标识**：`GET /api/admin/audit/rate-limit-config/{id}`（Controller：`AuditRateLimitConfigController.getDetail`，`src/main/java/com/petshop/controller/api/AuditRateLimitConfigController.java:43`；方法头行 `45`）
- **模块/用途**：`audit`；获取限流配置详情
- **返回类型**：`ApiResponse<AuditRateLimitConfigDTO>`

**主要调用链**

- `AuditRateLimitConfigController.getDetail`（`src/main/java/com/petshop/controller/api/AuditRateLimitConfigController.java:45`）
  - `BaseMapper.selectById` **[READ]** 表 `audit_rate_limit_config`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/audit/impl/AuditRateLimitConfigServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/api/AuditRateLimitConfigController.java:45）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`audit_rate_limit_config`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectById` 查 `audit_rate_limit_config`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `config == null` 时 → `return ApiResponse.error("限流配置不存在")`（AuditRateLimitConfigController.getDetail:47）。
- **关键分支条件**：
  - [拒绝/异常] `AuditRateLimitConfigController.getDetail:47` `config == null` → `return ApiResponse.error("限流配置不存在")`
- **异常触发条件**：
  - `AuditRateLimitConfigController.getDetail:48` 错误返回：`return ApiResponse.error("限流配置不存在");`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 48 行）：`return ApiResponse.error("限流配置不存在");`
  - Controller 返回（第 52 行）：`return ApiResponse.success(dto);`
  - 组装/转换：`AuditRateLimitConfigController.getDetail` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：AuditRateLimitConfigController.getDetail：`BeanUtils.copyProperties(config, dto)`
- **Controller 实现摘录**：

```java
        AuditRateLimitConfig config = auditRateLimitConfigService.getById(id);
        if (config == null) {
            return ApiResponse.error("限流配置不存在");
        }
        AuditRateLimitConfigDTO dto = new AuditRateLimitConfigDTO();
        org.springframework.beans.BeanUtils.copyProperties(config, dto);
        return ApiResponse.success(dto);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 21. `POST /api/admin/audit/rate-limit-config` — 创建限流配置

- **接口标识**：`POST /api/admin/audit/rate-limit-config`（Controller：`AuditRateLimitConfigController.createConfig`，`src/main/java/com/petshop/controller/api/AuditRateLimitConfigController.java:55`；方法头行 `57`）
- **模块/用途**：`audit`；创建限流配置
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `AuditRateLimitConfigController.createConfig`（`src/main/java/com/petshop/controller/api/AuditRateLimitConfigController.java:57`）
  - `AuditRateLimitConfigServiceImpl.createConfig`（`src/main/java/com/petshop/service/audit/impl/AuditRateLimitConfigServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditRateLimitConfigServiceImpl.createConfig`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 60 行）：`return ApiResponse.success("创建成功");`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        config.setCreatedAt(LocalDateTime.now());
        auditRateLimitConfigService.createConfig(config);
        return ApiResponse.success("创建成功");
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditRateLimitConfigServiceImpl.createConfig），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 22. `PUT /api/admin/audit/rate-limit-config/{id}` — 更新限流配置

- **接口标识**：`PUT /api/admin/audit/rate-limit-config/{id}`（Controller：`AuditRateLimitConfigController.updateConfig`，`src/main/java/com/petshop/controller/api/AuditRateLimitConfigController.java:63`；方法头行 `65`）
- **模块/用途**：`audit`；更新限流配置
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `AuditRateLimitConfigController.updateConfig`（`src/main/java/com/petshop/controller/api/AuditRateLimitConfigController.java:65`）
  - `AuditRateLimitConfigServiceImpl.updateConfig`（`src/main/java/com/petshop/service/audit/impl/AuditRateLimitConfigServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditRateLimitConfigServiceImpl.updateConfig`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 69 行）：`return ApiResponse.success("更新成功");`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        config.setId(id);
        auditRateLimitConfigService.updateConfig(config);
        return ApiResponse.success("更新成功");
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditRateLimitConfigServiceImpl.updateConfig），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 23. `DELETE /api/admin/audit/rate-limit-config/{id}` — 删除限流配置

- **接口标识**：`DELETE /api/admin/audit/rate-limit-config/{id}`（Controller：`AuditRateLimitConfigController.deleteConfig`，`src/main/java/com/petshop/controller/api/AuditRateLimitConfigController.java:72`；方法头行 `74`）
- **模块/用途**：`audit`；删除限流配置
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `AuditRateLimitConfigController.deleteConfig`（`src/main/java/com/petshop/controller/api/AuditRateLimitConfigController.java:74`）
  - `AuditRateLimitConfigServiceImpl.deleteConfig`（`src/main/java/com/petshop/service/audit/impl/AuditRateLimitConfigServiceImpl.java:38`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditRateLimitConfigServiceImpl.deleteConfig`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 76 行）：`return ApiResponse.success("删除成功");`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        auditRateLimitConfigService.deleteConfig(id);
        return ApiResponse.success("删除成功");
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditRateLimitConfigServiceImpl.deleteConfig），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 24. `PUT /api/admin/audit/rate-limit-config/{id}/toggle` — 启用/禁用限流配置

- **接口标识**：`PUT /api/admin/audit/rate-limit-config/{id}/toggle`（Controller：`AuditRateLimitConfigController.toggleConfig`，`src/main/java/com/petshop/controller/api/AuditRateLimitConfigController.java:79`；方法头行 `81`）
- **模块/用途**：`audit`；启用/禁用限流配置
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `AuditRateLimitConfigController.toggleConfig`（`src/main/java/com/petshop/controller/api/AuditRateLimitConfigController.java:81`）
  - `AuditRateLimitConfigServiceImpl.toggleConfig`（`src/main/java/com/petshop/service/audit/impl/AuditRateLimitConfigServiceImpl.java:43`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditRateLimitConfigServiceImpl.toggleConfig`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 84 行）：`return ApiResponse.success("操作成功");`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        auditRateLimitConfigService.toggleConfig(id, enabled);
        return ApiResponse.success("操作成功");
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditRateLimitConfigServiceImpl.toggleConfig），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 25. `GET /api/admin/audit/rate-limit-config/enabled` — 获取所有启用的限流配置

- **接口标识**：`GET /api/admin/audit/rate-limit-config/enabled`（Controller：`AuditRateLimitConfigController.getEnabledConfigs`，`src/main/java/com/petshop/controller/api/AuditRateLimitConfigController.java:87`；方法头行 `89`）
- **模块/用途**：`audit`；获取所有启用的限流配置
- **返回类型**：`ApiResponse<List<AuditRateLimitConfig>>`

**主要调用链**

- `AuditRateLimitConfigController.getEnabledConfigs`（`src/main/java/com/petshop/controller/api/AuditRateLimitConfigController.java:89`）
  - `AuditRateLimitConfigServiceImpl.getEnabledConfigs`（`src/main/java/com/petshop/service/audit/impl/AuditRateLimitConfigServiceImpl.java:48`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditRateLimitConfigServiceImpl.getEnabledConfigs`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 91 行）：`return ApiResponse.success(configs);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<AuditRateLimitConfig> configs = auditRateLimitConfigService.getEnabledConfigs();
        return ApiResponse.success(configs);
```

`AuditRateLimitConfigServiceImpl.getEnabledConfigs`（`src/main/java/com/petshop/service/audit/impl/AuditRateLimitConfigServiceImpl.java:48`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditRateLimitConfigServiceImpl.getEnabledConfigs），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 26. `GET /api/admin/audit/security-alert/page` — 分页查询安全告警

- **接口标识**：`GET /api/admin/audit/security-alert/page`（Controller：`AuditSecurityAlertController.pageQuery`，`src/main/java/com/petshop/controller/api/AuditSecurityAlertController.java:31`；方法头行 `33`）
- **模块/用途**：`audit`；分页查询安全告警
- **返回类型**：`ApiResponse<PageResult<AuditSecurityAlertDTO>>`

**主要调用链**

- `AuditSecurityAlertController.pageQuery`（`src/main/java/com/petshop/controller/api/AuditSecurityAlertController.java:33`）
  - `AuditSecurityAlertServiceImpl.pageQuery`（`src/main/java/com/petshop/service/audit/impl/AuditSecurityAlertServiceImpl.java:18`）
  - `AuditSecurityAlertServiceImpl.countQuery`（`src/main/java/com/petshop/service/audit/impl/AuditSecurityAlertServiceImpl.java:23`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditSecurityAlertServiceImpl.pageQuery`、`AuditSecurityAlertServiceImpl.countQuery`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 40 行）：`return ApiResponse.success(pageResult);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<AuditSecurityAlertDTO> list = auditSecurityAlertService.pageQuery(query);
        Long total = auditSecurityAlertService.countQuery(query);
        PageResult<AuditSecurityAlertDTO> pageResult = PageResult.<AuditSecurityAlertDTO>builder()
                .list(list)
                .total(total)
                .build();
        return ApiResponse.success(pageResult);
```

`AuditSecurityAlertServiceImpl.pageQuery`（`src/main/java/com/petshop/service/audit/impl/AuditSecurityAlertServiceImpl.java:18`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditSecurityAlertServiceImpl.pageQuery、AuditSecurityAlertServiceImpl.countQuery），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 27. `GET /api/admin/audit/security-alert/stats` — 获取统计信息

- **接口标识**：`GET /api/admin/audit/security-alert/stats`（Controller：`AuditSecurityAlertController.getStats`，`src/main/java/com/petshop/controller/api/AuditSecurityAlertController.java:43`；方法头行 `45`）
- **模块/用途**：`audit`；获取统计信息
- **返回类型**：`ApiResponse<AuditAlertStatsDTO>`

**主要调用链**

- `AuditSecurityAlertController.getStats`（`src/main/java/com/petshop/controller/api/AuditSecurityAlertController.java:45`）
  - `AuditSecurityAlertServiceImpl.getStats`（`src/main/java/com/petshop/service/audit/impl/AuditSecurityAlertServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditSecurityAlertServiceImpl.getStats`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 47 行）：`return ApiResponse.success(stats);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        AuditAlertStatsDTO stats = auditSecurityAlertService.getStats(query);
        return ApiResponse.success(stats);
```

`AuditSecurityAlertServiceImpl.getStats`（`src/main/java/com/petshop/service/audit/impl/AuditSecurityAlertServiceImpl.java:28`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditSecurityAlertServiceImpl.getStats），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 28. `GET /api/admin/audit/security-alert/{id}` — 获取告警详情

- **接口标识**：`GET /api/admin/audit/security-alert/{id}`（Controller：`AuditSecurityAlertController.getDetail`，`src/main/java/com/petshop/controller/api/AuditSecurityAlertController.java:50`；方法头行 `52`）
- **模块/用途**：`audit`；获取告警详情
- **返回类型**：`ApiResponse<AuditSecurityAlertDTO>`

**主要调用链**

- `AuditSecurityAlertController.getDetail`（`src/main/java/com/petshop/controller/api/AuditSecurityAlertController.java:52`）
  - `BaseMapper.selectById` **[READ]** 表 `audit_security_alert`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/audit/impl/AuditSecurityAlertServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/api/AuditSecurityAlertController.java:52）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`audit_security_alert`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectById` 查 `audit_security_alert`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `alert == null` 时 → `return ApiResponse.error("告警不存在")`（AuditSecurityAlertController.getDetail:54）。
- **关键分支条件**：
  - [拒绝/异常] `AuditSecurityAlertController.getDetail:54` `alert == null` → `return ApiResponse.error("告警不存在")`
- **异常触发条件**：
  - `AuditSecurityAlertController.getDetail:55` 错误返回：`return ApiResponse.error("告警不存在");`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 55 行）：`return ApiResponse.error("告警不存在");`
  - Controller 返回（第 59 行）：`return ApiResponse.success(dto);`
  - 组装/转换：`AuditSecurityAlertController.getDetail` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：AuditSecurityAlertController.getDetail：`BeanUtils.copyProperties(alert, dto)`
- **Controller 实现摘录**：

```java
        AuditSecurityAlert alert = auditSecurityAlertService.getById(id);
        if (alert == null) {
            return ApiResponse.error("告警不存在");
        }
        AuditSecurityAlertDTO dto = new AuditSecurityAlertDTO();
        org.springframework.beans.BeanUtils.copyProperties(alert, dto);
        return ApiResponse.success(dto);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 29. `POST /api/admin/audit/security-alert/handle/{id}` — 处理安全告警

- **接口标识**：`POST /api/admin/audit/security-alert/handle/{id}`（Controller：`AuditSecurityAlertController.handleAlert`，`src/main/java/com/petshop/controller/api/AuditSecurityAlertController.java:62`；方法头行 `64`）
- **模块/用途**：`audit`；处理安全告警
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `AuditSecurityAlertController.handleAlert`（`src/main/java/com/petshop/controller/api/AuditSecurityAlertController.java:64`）
  - `AuditSecurityAlertServiceImpl.handleAlert`（`src/main/java/com/petshop/service/audit/impl/AuditSecurityAlertServiceImpl.java:38`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：AuditSecurityAlertController.handleAlert:66 SecurityContextHolder.getContext().getAuthentication(); Integer handlerId = 1;；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditSecurityAlertServiceImpl.handleAlert`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：AuditSecurityAlertController.handleAlert:66 SecurityContextHolder.getContext().getAuthentication(); Integer handlerId = 1;
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 70 行）：`return ApiResponse.success("处理成功");`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        Integer handlerId = 1;
        String handlerName = authentication.getName();
        auditSecurityAlertService.handleAlert(id, handlerId, handlerName, handleResult);
        return ApiResponse.success("处理成功");
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditSecurityAlertServiceImpl.handleAlert），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 30. `POST /api/admin/audit/security-alert/ignore/{id}` — 忽略安全告警

- **接口标识**：`POST /api/admin/audit/security-alert/ignore/{id}`（Controller：`AuditSecurityAlertController.ignoreAlert`，`src/main/java/com/petshop/controller/api/AuditSecurityAlertController.java:73`；方法头行 `75`）
- **模块/用途**：`audit`；忽略安全告警
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `AuditSecurityAlertController.ignoreAlert`（`src/main/java/com/petshop/controller/api/AuditSecurityAlertController.java:75`）
  - `AuditSecurityAlertServiceImpl.ignoreAlert`（`src/main/java/com/petshop/service/audit/impl/AuditSecurityAlertServiceImpl.java:43`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditSecurityAlertServiceImpl.ignoreAlert`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 77 行）：`return ApiResponse.success("忽略成功");`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        auditSecurityAlertService.ignoreAlert(id);
        return ApiResponse.success("忽略成功");
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditSecurityAlertServiceImpl.ignoreAlert），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 31. `POST /api/admin/audit/security-alert` — 创建安全告警

- **接口标识**：`POST /api/admin/audit/security-alert`（Controller：`AuditSecurityAlertController.createAlert`，`src/main/java/com/petshop/controller/api/AuditSecurityAlertController.java:80`；方法头行 `82`）
- **模块/用途**：`audit`；创建安全告警
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `AuditSecurityAlertController.createAlert`（`src/main/java/com/petshop/controller/api/AuditSecurityAlertController.java:82`）
  - `AuditSecurityAlertServiceImpl.createAlert`（`src/main/java/com/petshop/service/audit/impl/AuditSecurityAlertServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`AuditSecurityAlertServiceImpl.createAlert`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 85 行）：`return ApiResponse.success("创建成功");`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        alert.setCreatedAt(LocalDateTime.now());
        auditSecurityAlertService.createAlert(alert);
        return ApiResponse.success("创建成功");
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（AuditSecurityAlertServiceImpl.createAlert），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。