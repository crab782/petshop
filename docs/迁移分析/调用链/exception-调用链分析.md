# exception（异常处理）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/exception-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

## 1. 范围与口径

- 本模块接口数：**32**（来自接口清单；相同 URL 不同 Method 分行；多路径映射分行）。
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
| 接口数 | 32 |
| 有数据库读取的接口 | 8 |
| 有数据库写入（INSERT/UPDATE/DELETE）的接口 | 0 |
| 调用链带 @Transactional 的接口 | 0 |
| 调用链带缓存注解/缓存访问的接口 | 0 |
| 有第三方 HTTP/SDK 调用的接口 | 0 |
| 有事件发布/消息/WebSocket 推送的接口 | 0 |
| 调用链分析失败的接口 | 0 |

## 3. 接口调用链索引

| # | 接口 | Controller.方法 | 调用链摘要 | 数据表 | 事务 | 副作用 | 待确认项数 |
|---:|---|---|---|---|---|---|---:|
| 1 | `GET /api/exception/audit-log/list` | `ExceptionAuditLogController.list` | ExceptionAuditLogController.list → ExceptionAuditLogServiceImpl.getAuditLogs → BaseMapper.selectList[READ] | exception_audit_log | — | DB读 | 1 |
| 2 | `GET /api/exception/audit-log/{id}` | `ExceptionAuditLogController.getDetail` | ExceptionAuditLogController.getDetail → BaseMapper.selectById[READ] | exception_audit_log | — | DB读 | 1 |
| 3 | `GET /api/exception/audit-log/sensitive` | `ExceptionAuditLogController.getSensitiveLogs` | ExceptionAuditLogController.getSensitiveLogs → ExceptionAuditLogServiceImpl.getSensitiveLogs | — | — | — | 1 |
| 4 | `GET /api/exception/audit-log/high-risk` | `ExceptionAuditLogController.getHighRiskLogs` | ExceptionAuditLogController.getHighRiskLogs → ExceptionAuditLogServiceImpl.getHighRiskLogs | — | — | — | 1 |
| 5 | `GET /api/exception/audit-log/statistics` | `ExceptionAuditLogController.getStatistics` | ExceptionAuditLogController.getStatistics → ExceptionAuditLogServiceImpl.getOperationStatistics | — | — | — | 1 |
| 6 | `POST /api/exception/audit-log/export` | `ExceptionAuditLogController.export` | ExceptionAuditLogController.export → ExceptionAuditLogServiceImpl.exportAuditLogs | — | — | — | 1 |
| 7 | `GET /api/exception/list` | `ExceptionController.list` | ExceptionController.list → BaseMapper.selectList[READ] | exception_record | — | DB读 | 1 |
| 8 | `GET /api/exception/{id}` | `ExceptionController.getDetail` | ExceptionController.getDetail → BaseMapper.selectById[READ] | exception_record | — | DB读 | 1 |
| 9 | `POST /api/exception/{id}/assign` | `ExceptionController.assign` | ExceptionController.assign → ExceptionRecordServiceImpl.assignException | — | — | — | 1 |
| 10 | `POST /api/exception/{id}/resolve` | `ExceptionController.resolve` | ExceptionController.resolve → ExceptionHandlerServiceImpl.resolve | — | — | — | 2 |
| 11 | `POST /api/exception/{id}/close` | `ExceptionController.close` | ExceptionController.close → ExceptionHandlerServiceImpl.close | — | — | — | 2 |
| 12 | `POST /api/exception/{id}/escalate` | `ExceptionController.escalate` | ExceptionController.escalate → ExceptionHandlerServiceImpl.escalate | — | — | — | 2 |
| 13 | `GET /api/exception/pending` | `ExceptionController.getPendingExceptions` | ExceptionController.getPendingExceptions → ExceptionRecordServiceImpl.getPendingExceptions | — | — | — | 1 |
| 14 | `GET /api/exception/overdue` | `ExceptionController.getOverdueExceptions` | ExceptionController.getOverdueExceptions → ExceptionRecordServiceImpl.getOverdueExceptions | — | — | — | 1 |
| 15 | `GET /api/exception/statistics` | `ExceptionController.getStatistics` | ExceptionController.getStatistics → ExceptionRecordServiceImpl.getExceptionStatistics → ExceptionRecordServiceImpl.countByLevel → 等 4 个方法 | — | — | — | 1 |
| 16 | `GET /api/exception/{id}/progress` | `ExceptionController.getProgress` | ExceptionController.getProgress → ExceptionHandlerServiceImpl.getProcessProgress | — | — | — | 2 |
| 17 | `POST /api/exception/export` | `ExceptionController.export` | ExceptionController.export → ExceptionRecordServiceImpl.exportExceptions | — | — | — | 1 |
| 18 | `POST /api/exception/rule` | `ExceptionRuleController.create` | ExceptionRuleController.create → ExceptionRuleServiceImpl.createRule | — | — | — | 1 |
| 19 | `PUT /api/exception/rule` | `ExceptionRuleController.update` | ExceptionRuleController.update → ExceptionRuleServiceImpl.updateRule | — | — | — | 1 |
| 20 | `DELETE /api/exception/rule/{id}` | `ExceptionRuleController.delete` | ExceptionRuleController.delete → ExceptionRuleServiceImpl.deleteRule | — | — | — | 1 |
| 21 | `GET /api/exception/rule/{id}` | `ExceptionRuleController.getDetail` | ExceptionRuleController.getDetail → BaseMapper.selectById[READ] | exception_rule | — | DB读 | 1 |
| 22 | `GET /api/exception/rule/list` | `ExceptionRuleController.list` | ExceptionRuleController.list → BaseMapper.selectList[READ] | exception_rule | — | DB读 | 1 |
| 23 | `GET /api/exception/rule/active` | `ExceptionRuleController.getActiveRules` | ExceptionRuleController.getActiveRules → ExceptionRuleServiceImpl.getActiveRules | — | — | — | 1 |
| 24 | `GET /api/exception/rule/{id}/versions` | `ExceptionRuleController.getVersions` | ExceptionRuleController.getVersions → ExceptionRuleServiceImpl.getRuleVersions → BaseMapper.selectById[READ] | exception_rule | — | DB读 | 1 |
| 25 | `POST /api/exception/rule/{id}/upgrade` | `ExceptionRuleController.upgradeVersion` | ExceptionRuleController.upgradeVersion → ExceptionRuleServiceImpl.upgradeRuleVersion | — | — | — | 1 |
| 26 | `GET /api/exception/rule/{id}/statistics` | `ExceptionRuleController.getStatistics` | ExceptionRuleController.getStatistics → ExceptionRuleServiceImpl.getRuleStatistics | — | — | — | 1 |
| 27 | `GET /api/exception/rule/ranking` | `ExceptionRuleController.getRanking` | ExceptionRuleController.getRanking → ExceptionRuleServiceImpl.getRuleExecutionRanking | — | — | — | 1 |
| 28 | `POST /api/exception/order/report` | `OrderExceptionController.reportException` | OrderExceptionController.reportException → ExceptionUtils.createExceptionRecord → ExceptionUtils.generateExceptionNo → 等 10 个方法 | — | — | — | 2 |
| 29 | `POST /api/exception/order/{id}/handle` | `OrderExceptionController.handleException` | OrderExceptionController.handleException → ExceptionHandlerServiceImpl.resolve | — | — | — | 2 |
| 30 | `POST /api/exception/order/{id}/compensate` | `OrderExceptionController.compensate` | OrderExceptionController.compensate → ExceptionHandlerServiceImpl.compensate → BaseMapper.selectById[READ] | exception_record | — | DB读 | 1 |
| 31 | `GET /api/exception/order/statistics` | `OrderExceptionController.getStatistics` | OrderExceptionController.getStatistics | — | — | — | 1 |
| 32 | `GET /api/exception/order/my-exceptions` | `OrderExceptionController.getMyExceptions` | OrderExceptionController.getMyExceptions → ExceptionRecordServiceImpl.getUserExceptions | — | — | — | 1 |

## 4. 逐接口调用链明细

### 1. `GET /api/exception/audit-log/list` — 查询审计日志列表

- **接口标识**：`GET /api/exception/audit-log/list`（Controller：`ExceptionAuditLogController.list`，`src/main/java/com/petshop/controller/ExceptionAuditLogController.java:33`；方法头行 `36`）
- **模块/用途**：`exception`；查询审计日志列表
- **返回类型**：`ApiResponse<List<ExceptionAuditLog>>`

**主要调用链**

- `ExceptionAuditLogController.list`（`src/main/java/com/petshop/controller/ExceptionAuditLogController.java:36`）
  - `ExceptionAuditLogServiceImpl.getAuditLogs`（`src/main/java/com/petshop/service/impl/ExceptionAuditLogServiceImpl.java:24`）
  - `BaseMapper.selectList` **[READ]** 表 `exception_audit_log`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/service/impl/ExceptionAuditLogServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/ExceptionAuditLogController.java:36）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`exception_audit_log`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ExceptionAuditLogController.list` → `ExceptionAuditLogServiceImpl.getAuditLogs` [遗留核心业务]（ExceptionAuditLogController:47）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionAuditLogServiceImpl.getAuditLogs`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectList` 查 `exception_audit_log`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
  - 拒绝/异常业务规则：当 `exceptionId != null` 时 → `return ApiResponse.success(list)`（ExceptionAuditLogController.list:46）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ExceptionAuditLogController.list:46` `exceptionId != null` → `return ApiResponse.success(list)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 48 行）：`return ApiResponse.success(list);`
  - Controller 返回（第 53 行）：`return ApiResponse.success(list);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        if (exceptionId != null) {
            List<ExceptionAuditLog> list = auditLogService.getAuditLogs(exceptionId);
            return ApiResponse.success(list);
        }

        List<ExceptionAuditLog> list = auditLogService.list();
        return ApiResponse.success(list);
```

`ExceptionAuditLogServiceImpl.getAuditLogs`（`src/main/java/com/petshop/service/impl/ExceptionAuditLogServiceImpl.java:24`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 2. `GET /api/exception/audit-log/{id}` — 获取审计日志详情

- **接口标识**：`GET /api/exception/audit-log/{id}`（Controller：`ExceptionAuditLogController.getDetail`，`src/main/java/com/petshop/controller/ExceptionAuditLogController.java:59`；方法头行 `62`）
- **模块/用途**：`exception`；获取审计日志详情
- **返回类型**：`ApiResponse<ExceptionAuditLog>`

**主要调用链**

- `ExceptionAuditLogController.getDetail`（`src/main/java/com/petshop/controller/ExceptionAuditLogController.java:62`）
  - `BaseMapper.selectById` **[READ]** 表 `exception_audit_log`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/impl/ExceptionAuditLogServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/ExceptionAuditLogController.java:62）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`exception_audit_log`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectById` 查 `exception_audit_log`：主键 id = 入参。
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
  - Controller 返回（第 66 行）：`return ApiResponse.success(log);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ExceptionAuditLog log = auditLogService.getById(id);
        return ApiResponse.success(log);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 3. `GET /api/exception/audit-log/sensitive` — 查询敏感操作日志

- **接口标识**：`GET /api/exception/audit-log/sensitive`（Controller：`ExceptionAuditLogController.getSensitiveLogs`，`src/main/java/com/petshop/controller/ExceptionAuditLogController.java:72`；方法头行 `75`）
- **模块/用途**：`exception`；查询敏感操作日志
- **返回类型**：`ApiResponse<List<ExceptionAuditLog>>`

**主要调用链**

- `ExceptionAuditLogController.getSensitiveLogs`（`src/main/java/com/petshop/controller/ExceptionAuditLogController.java:75`）
  - `ExceptionAuditLogServiceImpl.getSensitiveLogs`（`src/main/java/com/petshop/service/impl/ExceptionAuditLogServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ExceptionAuditLogController.getSensitiveLogs` → `ExceptionAuditLogServiceImpl.getSensitiveLogs` [遗留核心业务]（ExceptionAuditLogController:84）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionAuditLogServiceImpl.getSensitiveLogs`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 85 行）：`return ApiResponse.success(list);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        LocalDateTime start = startTime != null ? startTime : LocalDateTime.now().minusDays(30);
        LocalDateTime end = endTime != null ? endTime : LocalDateTime.now();

        List<ExceptionAuditLog> list = auditLogService.getSensitiveLogs(start, end);
        return ApiResponse.success(list);
```

`ExceptionAuditLogServiceImpl.getSensitiveLogs`（`src/main/java/com/petshop/service/impl/ExceptionAuditLogServiceImpl.java:29`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ExceptionAuditLogServiceImpl.getSensitiveLogs），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 4. `GET /api/exception/audit-log/high-risk` — 查询高风险操作日志

- **接口标识**：`GET /api/exception/audit-log/high-risk`（Controller：`ExceptionAuditLogController.getHighRiskLogs`，`src/main/java/com/petshop/controller/ExceptionAuditLogController.java:91`；方法头行 `94`）
- **模块/用途**：`exception`；查询高风险操作日志
- **返回类型**：`ApiResponse<List<ExceptionAuditLog>>`

**主要调用链**

- `ExceptionAuditLogController.getHighRiskLogs`（`src/main/java/com/petshop/controller/ExceptionAuditLogController.java:94`）
  - `ExceptionAuditLogServiceImpl.getHighRiskLogs`（`src/main/java/com/petshop/service/impl/ExceptionAuditLogServiceImpl.java:34`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ExceptionAuditLogController.getHighRiskLogs` → `ExceptionAuditLogServiceImpl.getHighRiskLogs` [遗留核心业务]（ExceptionAuditLogController:103）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionAuditLogServiceImpl.getHighRiskLogs`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 104 行）：`return ApiResponse.success(list);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        LocalDateTime start = startTime != null ? startTime : LocalDateTime.now().minusDays(30);
        LocalDateTime end = endTime != null ? endTime : LocalDateTime.now();

        List<ExceptionAuditLog> list = auditLogService.getHighRiskLogs(start, end);
        return ApiResponse.success(list);
```

`ExceptionAuditLogServiceImpl.getHighRiskLogs`（`src/main/java/com/petshop/service/impl/ExceptionAuditLogServiceImpl.java:34`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ExceptionAuditLogServiceImpl.getHighRiskLogs），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 5. `GET /api/exception/audit-log/statistics` — 获取统计信息

- **接口标识**：`GET /api/exception/audit-log/statistics`（Controller：`ExceptionAuditLogController.getStatistics`，`src/main/java/com/petshop/controller/ExceptionAuditLogController.java:110`；方法头行 `113`）
- **模块/用途**：`exception`；获取统计信息
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ExceptionAuditLogController.getStatistics`（`src/main/java/com/petshop/controller/ExceptionAuditLogController.java:113`）
  - `ExceptionAuditLogServiceImpl.getOperationStatistics`（`src/main/java/com/petshop/service/impl/ExceptionAuditLogServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ExceptionAuditLogController.getStatistics` → `ExceptionAuditLogServiceImpl.getOperationStatistics` [遗留核心业务]（ExceptionAuditLogController:123）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionAuditLogServiceImpl.getOperationStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 124 行）：`return ApiResponse.success(stats);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        LocalDateTime start = startTime != null ? startTime : LocalDateTime.now().minusDays(30);
        LocalDateTime end = endTime != null ? endTime : LocalDateTime.now();

        Map<String, Object> stats = auditLogService.getOperationStatistics(operation, start, end);
        return ApiResponse.success(stats);
```

`ExceptionAuditLogServiceImpl.getOperationStatistics`（`src/main/java/com/petshop/service/impl/ExceptionAuditLogServiceImpl.java:39`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ExceptionAuditLogServiceImpl.getOperationStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 6. `POST /api/exception/audit-log/export` — 导出审计日志

- **接口标识**：`POST /api/exception/audit-log/export`（Controller：`ExceptionAuditLogController.export`，`src/main/java/com/petshop/controller/ExceptionAuditLogController.java:130`；方法头行 `133`）
- **模块/用途**：`exception`；导出审计日志
- **返回类型**：`ApiResponse<byte[]>`

**主要调用链**

- `ExceptionAuditLogController.export`（`src/main/java/com/petshop/controller/ExceptionAuditLogController.java:133`）
  - `ExceptionAuditLogServiceImpl.exportAuditLogs`（`src/main/java/com/petshop/service/impl/ExceptionAuditLogServiceImpl.java:46`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ExceptionAuditLogController.export` → `ExceptionAuditLogServiceImpl.exportAuditLogs` [遗留核心业务]（ExceptionAuditLogController:139）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionAuditLogServiceImpl.exportAuditLogs`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 140 行）：`return ApiResponse.success(data);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        byte[] data = auditLogService.exportAuditLogs(ids, format);
        return ApiResponse.success(data);
```

`ExceptionAuditLogServiceImpl.exportAuditLogs`（`src/main/java/com/petshop/service/impl/ExceptionAuditLogServiceImpl.java:46`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ExceptionAuditLogServiceImpl.exportAuditLogs），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 7. `GET /api/exception/list` — 查询异常列表

- **接口标识**：`GET /api/exception/list`（Controller：`ExceptionController.list`，`src/main/java/com/petshop/controller/ExceptionController.java:41`；方法头行 `44`）
- **模块/用途**：`exception`；查询异常列表
- **返回类型**：`ApiResponse<PageResult<ExceptionRecord>>`

**主要调用链**

- `ExceptionController.list`（`src/main/java/com/petshop/controller/ExceptionController.java:44`）
  - `BaseMapper.selectList` **[READ]** 表 `exception_record`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/service/impl/ExceptionRecordServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/ExceptionController.java:44）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `BaseMapper.selectList` **[READ]** 表 `exception_record`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/service/impl/ExceptionRecordServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/ExceptionController.java:44）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`exception_record`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectList` 查 `exception_record`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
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
  - Controller 返回（第 62 行）：`return ApiResponse.success(pageResult);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        PageResult<ExceptionRecord> pageResult = new PageResult<>();
        pageResult.setList(exceptionRecordService.list());
        pageResult.setTotal((long) exceptionRecordService.list().size());
        pageResult.setPageNum(pageNum);
        pageResult.setPageSize(pageSize);

        return ApiResponse.success(pageResult);
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 8. `GET /api/exception/{id}` — 获取异常详情

- **接口标识**：`GET /api/exception/{id}`（Controller：`ExceptionController.getDetail`，`src/main/java/com/petshop/controller/ExceptionController.java:68`；方法头行 `71`）
- **模块/用途**：`exception`；获取异常详情
- **返回类型**：`ApiResponse<ExceptionRecord>`

**主要调用链**

- `ExceptionController.getDetail`（`src/main/java/com/petshop/controller/ExceptionController.java:71`）
  - `BaseMapper.selectById` **[READ]** 表 `exception_record`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/impl/ExceptionRecordServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/ExceptionController.java:71）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`exception_record`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectById` 查 `exception_record`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `record == null` 时 → `return ApiResponse.error("异常记录不存在")`（ExceptionController.getDetail:77）。
- **关键分支条件**：
  - [拒绝/异常] `ExceptionController.getDetail:77` `record == null` → `return ApiResponse.error("异常记录不存在")`
- **异常触发条件**：
  - `ExceptionController.getDetail:78` 错误返回：`return ApiResponse.error("异常记录不存在");`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 78 行）：`return ApiResponse.error("异常记录不存在");`
  - Controller 返回（第 81 行）：`return ApiResponse.success(record);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ExceptionRecord record = exceptionRecordService.getById(id);
        if (record == null) {
            return ApiResponse.error("异常记录不存在");
        }

        return ApiResponse.success(record);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 9. `POST /api/exception/{id}/assign` — 分配异常

- **接口标识**：`POST /api/exception/{id}/assign`（Controller：`ExceptionController.assign`，`src/main/java/com/petshop/controller/ExceptionController.java:87`；方法头行 `90`）
- **模块/用途**：`exception`；分配异常
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ExceptionController.assign`（`src/main/java/com/petshop/controller/ExceptionController.java:90`）
  - `ExceptionRecordServiceImpl.assignException`（`src/main/java/com/petshop/service/impl/ExceptionRecordServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ExceptionController.assign` → `ExceptionRecordServiceImpl.assignException` [遗留核心业务]（ExceptionController:98）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionRecordServiceImpl.assignException`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ExceptionController.assign:99` 错误返回：`return success ? ApiResponse.success("分配成功") : ApiResponse.error("分配失败");`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 99 行）：`return success ? ApiResponse.success("分配成功") : ApiResponse.error("分配失败");`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean success = exceptionRecordService.assignException(id, handlerId, handlerName, remark);
        return success ? ApiResponse.success("分配成功") : ApiResponse.error("分配失败");
```

`ExceptionRecordServiceImpl.assignException`（`src/main/java/com/petshop/service/impl/ExceptionRecordServiceImpl.java:28`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ExceptionRecordServiceImpl.assignException），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 10. `POST /api/exception/{id}/resolve` — 解决异常

- **接口标识**：`POST /api/exception/{id}/resolve`（Controller：`ExceptionController.resolve`，`src/main/java/com/petshop/controller/ExceptionController.java:105`；方法头行 `108`）
- **模块/用途**：`exception`；解决异常
- **返回类型**：`ApiResponse<ExceptionHandleResult>`

**主要调用链**

- `ExceptionController.resolve`（`src/main/java/com/petshop/controller/ExceptionController.java:108`）
  - `ExceptionHandlerServiceImpl.resolve`（`src/main/java/com/petshop/service/exception/impl/ExceptionHandlerServiceImpl.java:52`）
  - `ExceptionHandlerServiceImpl.resolve`（`src/main/java/com/petshop/service/impl/exception/ExceptionHandlerServiceImpl.java:46`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionHandlerServiceImpl.resolve`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `else（前面条件均不满足）` 时 → `return ApiResponse.error(result.getMessage())`（ExceptionController.resolve:120）。
- **关键分支条件**：
  - [分支] `ExceptionController.resolve:118` `result.getSuccess()` → `return ApiResponse.success(result)`
  - [分支] `ExceptionController.resolve:120` `else（前面条件均不满足）` → `return ApiResponse.error(result.getMessage())`
- **异常触发条件**：
  - `ExceptionController.resolve:121` 错误返回：`return ApiResponse.error(result.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 119 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 121 行）：`return ApiResponse.error(result.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ExceptionHandleResult result = exceptionHandlerService.resolve(id, solution, handlerId, handlerName);

        if (result.getSuccess()) {
            return ApiResponse.success(result);
        } else {
            return ApiResponse.error(result.getMessage());
        }
```

`ExceptionHandlerServiceImpl.resolve`（`src/main/java/com/petshop/service/exception/impl/ExceptionHandlerServiceImpl.java:52`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ExceptionController.resolve:116 接收者 exceptionHandlerService 静态匹配到多个实现类：ExceptionHandlerServiceImpl, ExceptionHandlerServiceImpl；已全部展开，运行时选择待确认；ExceptionController.resolve:116 接收者 exceptionHandlerService 静态匹配到多个实现类：ExceptionHandlerServiceImpl, ExceptionHandlerServi…
  - 调用链服务方法为占位/桩实现（ExceptionHandlerServiceImpl.resolve），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 11. `POST /api/exception/{id}/close` — 关闭异常

- **接口标识**：`POST /api/exception/{id}/close`（Controller：`ExceptionController.close`，`src/main/java/com/petshop/controller/ExceptionController.java:128`；方法头行 `131`）
- **模块/用途**：`exception`；关闭异常
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ExceptionController.close`（`src/main/java/com/petshop/controller/ExceptionController.java:131`）
  - `ExceptionHandlerServiceImpl.close`（`src/main/java/com/petshop/service/exception/impl/ExceptionHandlerServiceImpl.java:60`）
  - `ExceptionHandlerServiceImpl.close`（`src/main/java/com/petshop/service/impl/exception/ExceptionHandlerServiceImpl.java:51`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionHandlerServiceImpl.close`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 139 行）：`return ApiResponse.success("关闭成功");`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        exceptionHandlerService.close(id, remark, handlerId);
        return ApiResponse.success("关闭成功");
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ExceptionController.close:138 接收者 exceptionHandlerService 静态匹配到多个实现类：ExceptionHandlerServiceImpl, ExceptionHandlerServiceImpl；已全部展开，运行时选择待确认；ExceptionController.close:138 接收者 exceptionHandlerService 静态匹配到多个实现类：ExceptionHandlerServiceImpl, ExceptionHandlerServiceIm…
  - 调用链服务方法为占位/桩实现（ExceptionHandlerServiceImpl.close），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 12. `POST /api/exception/{id}/escalate` — 升级异常

- **接口标识**：`POST /api/exception/{id}/escalate`（Controller：`ExceptionController.escalate`，`src/main/java/com/petshop/controller/ExceptionController.java:145`；方法头行 `148`）
- **模块/用途**：`exception`；升级异常
- **返回类型**：`ApiResponse<ExceptionRecord>`

**主要调用链**

- `ExceptionController.escalate`（`src/main/java/com/petshop/controller/ExceptionController.java:148`）
  - `ExceptionHandlerServiceImpl.escalate`（`src/main/java/com/petshop/service/exception/impl/ExceptionHandlerServiceImpl.java:47`）
  - `ExceptionHandlerServiceImpl.escalate`（`src/main/java/com/petshop/service/impl/exception/ExceptionHandlerServiceImpl.java:41`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionHandlerServiceImpl.escalate`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 155 行）：`return ApiResponse.success(record);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ExceptionRecord record = exceptionHandlerService.escalate(id, reason);
        return ApiResponse.success(record);
```

`ExceptionHandlerServiceImpl.escalate`（`src/main/java/com/petshop/service/exception/impl/ExceptionHandlerServiceImpl.java:47`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ExceptionController.escalate:154 接收者 exceptionHandlerService 静态匹配到多个实现类：ExceptionHandlerServiceImpl, ExceptionHandlerServiceImpl；已全部展开，运行时选择待确认；ExceptionController.escalate:154 接收者 exceptionHandlerService 静态匹配到多个实现类：ExceptionHandlerServiceImpl, ExceptionHandlerSer…
  - 调用链服务方法为占位/桩实现（ExceptionHandlerServiceImpl.escalate），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 13. `GET /api/exception/pending` — 查询待处理异常

- **接口标识**：`GET /api/exception/pending`（Controller：`ExceptionController.getPendingExceptions`，`src/main/java/com/petshop/controller/ExceptionController.java:161`；方法头行 `164`）
- **模块/用途**：`exception`；查询待处理异常
- **返回类型**：`ApiResponse<List<ExceptionRecord>>`

**主要调用链**

- `ExceptionController.getPendingExceptions`（`src/main/java/com/petshop/controller/ExceptionController.java:164`）
  - `ExceptionRecordServiceImpl.getPendingExceptions`（`src/main/java/com/petshop/service/impl/ExceptionRecordServiceImpl.java:48`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ExceptionController.getPendingExceptions` → `ExceptionRecordServiceImpl.getPendingExceptions` [遗留核心业务]（ExceptionController:170）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionRecordServiceImpl.getPendingExceptions`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 171 行）：`return ApiResponse.success(list);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<ExceptionRecord> list = exceptionRecordService.getPendingExceptions(businessType, limit);
        return ApiResponse.success(list);
```

`ExceptionRecordServiceImpl.getPendingExceptions`（`src/main/java/com/petshop/service/impl/ExceptionRecordServiceImpl.java:48`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ExceptionRecordServiceImpl.getPendingExceptions），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 14. `GET /api/exception/overdue` — 查询超时异常

- **接口标识**：`GET /api/exception/overdue`（Controller：`ExceptionController.getOverdueExceptions`，`src/main/java/com/petshop/controller/ExceptionController.java:177`；方法头行 `180`）
- **模块/用途**：`exception`；查询超时异常
- **返回类型**：`ApiResponse<List<ExceptionRecord>>`

**主要调用链**

- `ExceptionController.getOverdueExceptions`（`src/main/java/com/petshop/controller/ExceptionController.java:180`）
  - `ExceptionRecordServiceImpl.getOverdueExceptions`（`src/main/java/com/petshop/service/impl/ExceptionRecordServiceImpl.java:58`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ExceptionController.getOverdueExceptions` → `ExceptionRecordServiceImpl.getOverdueExceptions` [遗留核心业务]（ExceptionController:183）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionRecordServiceImpl.getOverdueExceptions`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 184 行）：`return ApiResponse.success(list);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<ExceptionRecord> list = exceptionRecordService.getOverdueExceptions();
        return ApiResponse.success(list);
```

`ExceptionRecordServiceImpl.getOverdueExceptions`（`src/main/java/com/petshop/service/impl/ExceptionRecordServiceImpl.java:58`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ExceptionRecordServiceImpl.getOverdueExceptions），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 15. `GET /api/exception/statistics` — 获取统计信息

- **接口标识**：`GET /api/exception/statistics`（Controller：`ExceptionController.getStatistics`，`src/main/java/com/petshop/controller/ExceptionController.java:190`；方法头行 `193`）
- **模块/用途**：`exception`；获取统计信息
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ExceptionController.getStatistics`（`src/main/java/com/petshop/controller/ExceptionController.java:193`）
  - `ExceptionRecordServiceImpl.getExceptionStatistics`（`src/main/java/com/petshop/service/impl/ExceptionRecordServiceImpl.java:63`）
  - `ExceptionRecordServiceImpl.countByLevel`（`src/main/java/com/petshop/service/impl/ExceptionRecordServiceImpl.java:71`）
  - `ExceptionRecordServiceImpl.countByType`（`src/main/java/com/petshop/service/impl/ExceptionRecordServiceImpl.java:77`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ExceptionController.getStatistics` → `ExceptionRecordServiceImpl.getExceptionStatistics` [遗留核心业务]（ExceptionController:201）；`ExceptionController.getStatistics` → `ExceptionRecordServiceImpl.countByLevel` [遗留核心业务]（ExceptionController:207）；`ExceptionController.getStatistics` → `ExceptionRecordServiceImpl.countByType` [遗留核心业务]（ExceptionController:208）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionRecordServiceImpl.getExceptionStatistics`、`ExceptionRecordServiceImpl.countByLevel`、`ExceptionRecordServiceImpl.countByType`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `ExceptionController.getStatistics:206` `startTime != null && endTime != null` → `stats.put("byLevel", exceptionRecordService.countByLevel(startTime, endTime)); stats.put("byType", exceptionRecordService.countByType(startTime, endTime))`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 211 行）：`return ApiResponse.success(stats);`
  - 组装/转换：`ExceptionController.getStatistics` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> stats = exceptionRecordService.getExceptionStatistics(
                exceptionType, status, startTime, endTime
        );

        if (startTime != null && endTime != null) {
            stats.put("byLevel", exceptionRecordService.countByLevel(startTime, endTime));
            stats.put("byType", exceptionRecordService.countByType(startTime, endTime));
        }

        return ApiResponse.success(stats);
```

`ExceptionRecordServiceImpl.getExceptionStatistics`（`src/main/java/com/petshop/service/impl/ExceptionRecordServiceImpl.java:63`；方法体共 1 行）：

```java
        return Map.of();
```

> 另有 2 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ExceptionRecordServiceImpl.getExceptionStatistics、ExceptionRecordServiceImpl.countByLevel、ExceptionRecordServiceImpl.countByType），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 16. `GET /api/exception/{id}/progress` — 获取处理进度

- **接口标识**：`GET /api/exception/{id}/progress`（Controller：`ExceptionController.getProgress`，`src/main/java/com/petshop/controller/ExceptionController.java:217`；方法头行 `220`）
- **模块/用途**：`exception`；获取处理进度
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ExceptionController.getProgress`（`src/main/java/com/petshop/controller/ExceptionController.java:220`）
  - `ExceptionHandlerServiceImpl.getProcessProgress`（`src/main/java/com/petshop/service/exception/impl/ExceptionHandlerServiceImpl.java:70`）
  - `ExceptionHandlerServiceImpl.getProcessProgress`（`src/main/java/com/petshop/service/impl/exception/ExceptionHandlerServiceImpl.java:61`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionHandlerServiceImpl.getProcessProgress`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasAnyRole('ADMIN', 'STAFF', 'USER')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 226 行）：`return ApiResponse.success(progress);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> progress = exceptionHandlerService.getProcessProgress(id);
        return ApiResponse.success(progress);
```

`ExceptionHandlerServiceImpl.getProcessProgress`（`src/main/java/com/petshop/service/exception/impl/ExceptionHandlerServiceImpl.java:70`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ExceptionController.getProgress:225 接收者 exceptionHandlerService 静态匹配到多个实现类：ExceptionHandlerServiceImpl, ExceptionHandlerServiceImpl；已全部展开，运行时选择待确认；ExceptionController.getProgress:225 接收者 exceptionHandlerService 静态匹配到多个实现类：ExceptionHandlerServiceImpl, ExceptionHand…
  - 调用链服务方法为占位/桩实现（ExceptionHandlerServiceImpl.getProcessProgress），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 17. `POST /api/exception/export` — 导出异常记录

- **接口标识**：`POST /api/exception/export`（Controller：`ExceptionController.export`，`src/main/java/com/petshop/controller/ExceptionController.java:232`；方法头行 `235`）
- **模块/用途**：`exception`；导出异常记录
- **返回类型**：`ApiResponse<byte[]>`

**主要调用链**

- `ExceptionController.export`（`src/main/java/com/petshop/controller/ExceptionController.java:235`）
  - `ExceptionRecordServiceImpl.exportExceptions`（`src/main/java/com/petshop/service/impl/ExceptionRecordServiceImpl.java:93`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ExceptionController.export` → `ExceptionRecordServiceImpl.exportExceptions` [遗留核心业务]（ExceptionController:241）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionRecordServiceImpl.exportExceptions`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 242 行）：`return ApiResponse.success(data);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        byte[] data = exceptionRecordService.exportExceptions(ids, format);
        return ApiResponse.success(data);
```

`ExceptionRecordServiceImpl.exportExceptions`（`src/main/java/com/petshop/service/impl/ExceptionRecordServiceImpl.java:93`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ExceptionRecordServiceImpl.exportExceptions），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 18. `POST /api/exception/rule` — 创建异常规则

- **接口标识**：`POST /api/exception/rule`（Controller：`ExceptionRuleController.create`，`src/main/java/com/petshop/controller/ExceptionRuleController.java:32`；方法头行 `35`）
- **模块/用途**：`exception`；创建异常规则
- **返回类型**：`ApiResponse<ExceptionRule>`

**主要调用链**

- `ExceptionRuleController.create`（`src/main/java/com/petshop/controller/ExceptionRuleController.java:35`）
  - `ExceptionRuleServiceImpl.createRule`（`src/main/java/com/petshop/service/impl/ExceptionRuleServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ExceptionRuleController.create` → `ExceptionRuleServiceImpl.createRule` [遗留核心业务]（ExceptionRuleController:38）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionRuleServiceImpl.createRule`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 39 行）：`return ApiResponse.success(created);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ExceptionRule created = ruleService.createRule(rule);
        return ApiResponse.success(created);
```

`ExceptionRuleServiceImpl.createRule`（`src/main/java/com/petshop/service/impl/ExceptionRuleServiceImpl.java:19`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ExceptionRuleServiceImpl.createRule），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 19. `PUT /api/exception/rule` — 更新异常规则

- **接口标识**：`PUT /api/exception/rule`（Controller：`ExceptionRuleController.update`，`src/main/java/com/petshop/controller/ExceptionRuleController.java:45`；方法头行 `48`）
- **模块/用途**：`exception`；更新异常规则
- **返回类型**：`ApiResponse<Boolean>`

**主要调用链**

- `ExceptionRuleController.update`（`src/main/java/com/petshop/controller/ExceptionRuleController.java:48`）
  - `ExceptionRuleServiceImpl.updateRule`（`src/main/java/com/petshop/service/impl/ExceptionRuleServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ExceptionRuleController.update` → `ExceptionRuleServiceImpl.updateRule` [遗留核心业务]（ExceptionRuleController:51）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionRuleServiceImpl.updateRule`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ExceptionRuleController.update:52` 错误返回：`return success ? ApiResponse.success(true) : ApiResponse.error("更新失败");`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 52 行）：`return success ? ApiResponse.success(true) : ApiResponse.error("更新失败");`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean success = ruleService.updateRule(rule);
        return success ? ApiResponse.success(true) : ApiResponse.error("更新失败");
```

`ExceptionRuleServiceImpl.updateRule`（`src/main/java/com/petshop/service/impl/ExceptionRuleServiceImpl.java:24`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ExceptionRuleServiceImpl.updateRule），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 20. `DELETE /api/exception/rule/{id}` — 删除异常规则

- **接口标识**：`DELETE /api/exception/rule/{id}`（Controller：`ExceptionRuleController.delete`，`src/main/java/com/petshop/controller/ExceptionRuleController.java:58`；方法头行 `61`）
- **模块/用途**：`exception`；删除异常规则
- **返回类型**：`ApiResponse<Boolean>`

**主要调用链**

- `ExceptionRuleController.delete`（`src/main/java/com/petshop/controller/ExceptionRuleController.java:61`）
  - `ExceptionRuleServiceImpl.deleteRule`（`src/main/java/com/petshop/service/impl/ExceptionRuleServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ExceptionRuleController.delete` → `ExceptionRuleServiceImpl.deleteRule` [遗留核心业务]（ExceptionRuleController:64）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionRuleServiceImpl.deleteRule`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ExceptionRuleController.delete:65` 错误返回：`return success ? ApiResponse.success(true) : ApiResponse.error("删除失败");`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 65 行）：`return success ? ApiResponse.success(true) : ApiResponse.error("删除失败");`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean success = ruleService.deleteRule(id);
        return success ? ApiResponse.success(true) : ApiResponse.error("删除失败");
```

`ExceptionRuleServiceImpl.deleteRule`（`src/main/java/com/petshop/service/impl/ExceptionRuleServiceImpl.java:29`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ExceptionRuleServiceImpl.deleteRule），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 21. `GET /api/exception/rule/{id}` — 获取规则详情

- **接口标识**：`GET /api/exception/rule/{id}`（Controller：`ExceptionRuleController.getDetail`，`src/main/java/com/petshop/controller/ExceptionRuleController.java:71`；方法头行 `74`）
- **模块/用途**：`exception`；获取规则详情
- **返回类型**：`ApiResponse<ExceptionRule>`

**主要调用链**

- `ExceptionRuleController.getDetail`（`src/main/java/com/petshop/controller/ExceptionRuleController.java:74`）
  - `BaseMapper.selectById` **[READ]** 表 `exception_rule`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/impl/ExceptionRuleServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/ExceptionRuleController.java:74）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`exception_rule`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectById` 查 `exception_rule`：主键 id = 入参。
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
  - Controller 返回（第 78 行）：`return ApiResponse.success(rule);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ExceptionRule rule = ruleService.getById(id);
        return ApiResponse.success(rule);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 22. `GET /api/exception/rule/list` — 查询规则列表

- **接口标识**：`GET /api/exception/rule/list`（Controller：`ExceptionRuleController.list`，`src/main/java/com/petshop/controller/ExceptionRuleController.java:84`；方法头行 `87`）
- **模块/用途**：`exception`；查询规则列表
- **返回类型**：`ApiResponse<List<ExceptionRule>>`

**主要调用链**

- `ExceptionRuleController.list`（`src/main/java/com/petshop/controller/ExceptionRuleController.java:87`）
  - `BaseMapper.selectList` **[READ]** 表 `exception_rule`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/service/impl/ExceptionRuleServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/ExceptionRuleController.java:87）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`exception_rule`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectList` 查 `exception_rule`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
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
  - Controller 返回（第 95 行）：`return ApiResponse.success(list);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<ExceptionRule> list = ruleService.list();
        return ApiResponse.success(list);
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 23. `GET /api/exception/rule/active` — 获取启用的规则

- **接口标识**：`GET /api/exception/rule/active`（Controller：`ExceptionRuleController.getActiveRules`，`src/main/java/com/petshop/controller/ExceptionRuleController.java:101`；方法头行 `103`）
- **模块/用途**：`exception`；获取启用的规则
- **返回类型**：`ApiResponse<List<ExceptionRule>>`

**主要调用链**

- `ExceptionRuleController.getActiveRules`（`src/main/java/com/petshop/controller/ExceptionRuleController.java:103`）
  - `ExceptionRuleServiceImpl.getActiveRules`（`src/main/java/com/petshop/service/impl/ExceptionRuleServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ExceptionRuleController.getActiveRules` → `ExceptionRuleServiceImpl.getActiveRules` [遗留核心业务]（ExceptionRuleController:106）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionRuleServiceImpl.getActiveRules`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 107 行）：`return ApiResponse.success(list);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<ExceptionRule> list = ruleService.getActiveRules();
        return ApiResponse.success(list);
```

`ExceptionRuleServiceImpl.getActiveRules`（`src/main/java/com/petshop/service/impl/ExceptionRuleServiceImpl.java:39`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ExceptionRuleServiceImpl.getActiveRules），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 24. `GET /api/exception/rule/{id}/versions` — 获取规则版本历史

- **接口标识**：`GET /api/exception/rule/{id}/versions`（Controller：`ExceptionRuleController.getVersions`，`src/main/java/com/petshop/controller/ExceptionRuleController.java:113`；方法头行 `116`）
- **模块/用途**：`exception`；获取规则版本历史
- **返回类型**：`ApiResponse<List<ExceptionRule>>`

**主要调用链**

- `ExceptionRuleController.getVersions`（`src/main/java/com/petshop/controller/ExceptionRuleController.java:116`）
  - `BaseMapper.selectById` **[READ]** 表 `exception_rule`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/impl/ExceptionRuleServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/ExceptionRuleController.java:116）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `ExceptionRuleServiceImpl.getRuleVersions`（`src/main/java/com/petshop/service/impl/ExceptionRuleServiceImpl.java:44`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`exception_rule`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ExceptionRuleController.getVersions` → `ExceptionRuleServiceImpl.getRuleVersions` [遗留核心业务]（ExceptionRuleController:124）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionRuleServiceImpl.getRuleVersions`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectById` 查 `exception_rule`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `rule == null` 时 → `return ApiResponse.error("规则不存在")`（ExceptionRuleController.getVersions:120）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ExceptionRuleController.getVersions:120` `rule == null` → `return ApiResponse.error("规则不存在")`
- **异常触发条件**：
  - `ExceptionRuleController.getVersions:121` 错误返回：`return ApiResponse.error("规则不存在");`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 121 行）：`return ApiResponse.error("规则不存在");`
  - Controller 返回（第 125 行）：`return ApiResponse.success(versions);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ExceptionRule rule = ruleService.getById(id);
        if (rule == null) {
            return ApiResponse.error("规则不存在");
        }

        List<ExceptionRule> versions = ruleService.getRuleVersions(rule.getRuleName());
        return ApiResponse.success(versions);
```

`ExceptionRuleServiceImpl.getRuleVersions`（`src/main/java/com/petshop/service/impl/ExceptionRuleServiceImpl.java:44`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 25. `POST /api/exception/rule/{id}/upgrade` — 升级规则版本

- **接口标识**：`POST /api/exception/rule/{id}/upgrade`（Controller：`ExceptionRuleController.upgradeVersion`，`src/main/java/com/petshop/controller/ExceptionRuleController.java:131`；方法头行 `134`）
- **模块/用途**：`exception`；升级规则版本
- **返回类型**：`ApiResponse<ExceptionRule>`

**主要调用链**

- `ExceptionRuleController.upgradeVersion`（`src/main/java/com/petshop/controller/ExceptionRuleController.java:134`）
  - `ExceptionRuleServiceImpl.upgradeRuleVersion`（`src/main/java/com/petshop/service/impl/ExceptionRuleServiceImpl.java:49`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ExceptionRuleController.upgradeVersion` → `ExceptionRuleServiceImpl.upgradeRuleVersion` [遗留核心业务]（ExceptionRuleController:137）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionRuleServiceImpl.upgradeRuleVersion`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 138 行）：`return ApiResponse.success(newRule);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ExceptionRule newRule = ruleService.upgradeRuleVersion(id);
        return ApiResponse.success(newRule);
```

`ExceptionRuleServiceImpl.upgradeRuleVersion`（`src/main/java/com/petshop/service/impl/ExceptionRuleServiceImpl.java:49`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ExceptionRuleServiceImpl.upgradeRuleVersion），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 26. `GET /api/exception/rule/{id}/statistics` — 获取规则统计信息

- **接口标识**：`GET /api/exception/rule/{id}/statistics`（Controller：`ExceptionRuleController.getStatistics`，`src/main/java/com/petshop/controller/ExceptionRuleController.java:144`；方法头行 `147`）
- **模块/用途**：`exception`；获取规则统计信息
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ExceptionRuleController.getStatistics`（`src/main/java/com/petshop/controller/ExceptionRuleController.java:147`）
  - `ExceptionRuleServiceImpl.getRuleStatistics`（`src/main/java/com/petshop/service/impl/ExceptionRuleServiceImpl.java:54`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ExceptionRuleController.getStatistics` → `ExceptionRuleServiceImpl.getRuleStatistics` [遗留核心业务]（ExceptionRuleController:150）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionRuleServiceImpl.getRuleStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 151 行）：`return ApiResponse.success(stats);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> stats = ruleService.getRuleStatistics(id);
        return ApiResponse.success(stats);
```

`ExceptionRuleServiceImpl.getRuleStatistics`（`src/main/java/com/petshop/service/impl/ExceptionRuleServiceImpl.java:54`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ExceptionRuleServiceImpl.getRuleStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 27. `GET /api/exception/rule/ranking` — 获取规则执行排名

- **接口标识**：`GET /api/exception/rule/ranking`（Controller：`ExceptionRuleController.getRanking`，`src/main/java/com/petshop/controller/ExceptionRuleController.java:157`；方法头行 `160`）
- **模块/用途**：`exception`；获取规则执行排名
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `ExceptionRuleController.getRanking`（`src/main/java/com/petshop/controller/ExceptionRuleController.java:160`）
  - `ExceptionRuleServiceImpl.getRuleExecutionRanking`（`src/main/java/com/petshop/service/impl/ExceptionRuleServiceImpl.java:59`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ExceptionRuleController.getRanking` → `ExceptionRuleServiceImpl.getRuleExecutionRanking` [遗留核心业务]（ExceptionRuleController:165）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionRuleServiceImpl.getRuleExecutionRanking`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 166 行）：`return ApiResponse.success(ranking);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<Map<String, Object>> ranking = ruleService.getRuleExecutionRanking(limit);
        return ApiResponse.success(ranking);
```

`ExceptionRuleServiceImpl.getRuleExecutionRanking`（`src/main/java/com/petshop/service/impl/ExceptionRuleServiceImpl.java:59`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ExceptionRuleServiceImpl.getRuleExecutionRanking），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 28. `POST /api/exception/order/report` — 上报订单异常

- **接口标识**：`POST /api/exception/order/report`（Controller：`OrderExceptionController.reportException`，`src/main/java/com/petshop/controller/OrderExceptionController.java:43`；方法头行 `46`）
- **模块/用途**：`exception`；上报订单异常
- **返回类型**：`ApiResponse<ExceptionHandleResult>`

**主要调用链**

- `OrderExceptionController.reportException`（`src/main/java/com/petshop/controller/OrderExceptionController.java:46`）
  - `ExceptionUtils.createExceptionRecord`（`src/main/java/com/petshop/utils/ExceptionUtils.java:286`）
    - `ExceptionUtils.generateExceptionNo`（`src/main/java/com/petshop/utils/ExceptionUtils.java:38`）
    - `ExceptionUtils.determineExceptionLevel`（`src/main/java/com/petshop/utils/ExceptionUtils.java:68`）
    - `ExceptionUtils.determineExceptionLevel`（`src/main/java/com/petshop/utils/ExceptionUtils.java:104`） — 已展开（见前）
    - `ExceptionUtils.determineExceptionLevel`（`src/main/java/com/petshop/utils/ExceptionUtils.java:113`） — 已展开（见前）
    - `ExceptionUtils.getStackTraceAsString`（`src/main/java/com/petshop/utils/ExceptionUtils.java:130`）
    - `ExceptionUtils.getRequestUrl`（`src/main/java/com/petshop/utils/ExceptionUtils.java:224`）
    - `ExceptionUtils.getRequestMethod`（`src/main/java/com/petshop/utils/ExceptionUtils.java:243`）
    - `ExceptionUtils.getClientIp`（`src/main/java/com/petshop/utils/ExceptionUtils.java:166`）
    - `ExceptionUtils.getUserAgent`（`src/main/java/com/petshop/utils/ExceptionUtils.java:205`）
  - `ExceptionHandlerServiceImpl.handleException`（`src/main/java/com/petshop/service/exception/impl/ExceptionHandlerServiceImpl.java:18`）
  - `ExceptionHandlerServiceImpl.handleException`（`src/main/java/com/petshop/service/impl/exception/ExceptionHandlerServiceImpl.java:16`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OrderExceptionController.reportException` → `ExceptionUtils.createExceptionRecord` [遗留核心业务]（OrderExceptionController:56）；`ExceptionUtils.createExceptionRecord` → `ExceptionUtils.generateExceptionNo` [遗留核心业务]（ExceptionUtils:297）；`ExceptionUtils.createExceptionRecord` → `ExceptionUtils.determineExceptionLevel` [遗留核心业务]（ExceptionUtils:299）；`ExceptionUtils.createExceptionRecord` → `ExceptionUtils.getStackTraceAsString` [遗留核心业务]（ExceptionUtils:305）；`ExceptionUtils.createExceptionRecord` → `ExceptionUtils.getRequestUrl` [遗留核心业务]（ExceptionUtils:313）；`ExceptionUtils.createExceptionRecord` → `ExceptionUtils.getRequestMethod` [遗留核心业务]（ExceptionUtils:314）；`ExceptionUtils.createExceptionRecord` → `ExceptionUtils.getClientIp` [遗留核心业务]（ExceptionUtils:315）；`ExceptionUtils.createExceptionRecord` → `ExceptionUtils.getUserAgent` [遗留核心业务]（ExceptionUtils:316）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionHandlerServiceImpl.handleException`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasAnyRole('USER', 'MERCHANT', 'ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `throwable != null` 时 → `record.setStackTrace(getStackTraceAsString(throwable)); record.setLocation(throwable.getStackTrace()[0].toString())`（ExceptionUtils.createExceptionRecord:304）；当 `exceptionType == null` 时 → `return ExceptionLevel.INFO`（ExceptionUtils.determineExceptionLevel:69）。
  - 处理分支规则：当 `remark != null` 时 → `record.setExtraData("{\"remark\":\"" + remark + "\"}")`（OrderExceptionController.reportException:68）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `OrderExceptionController.reportException:68` `remark != null` → `record.setExtraData("{\"remark\":\"" + remark + "\"}")`
  - [分支] `ExceptionUtils.createExceptionRecord:304` `throwable != null` → `record.setStackTrace(getStackTraceAsString(throwable)); record.setLocation(throwable.getStackTrace()[0].toString())`
  - [拒绝/异常] `ExceptionUtils.determineExceptionLevel:69` `exceptionType == null` → `return ExceptionLevel.INFO`
  - [分支] `ExceptionUtils.determineExceptionLevel:73` `switch (exceptionType)` → `按 case 分支处理（详见实现摘录）`
  - [分支] `ExceptionUtils.getStackTraceAsString:131` `throwable == null` → `return null`
  - [分支] `ExceptionUtils.getRequestUrl:228` `attributes == null` → `return "unknown"`
  - [分支] `ExceptionUtils.getRequestMethod:247` `attributes == null` → `return "unknown"`
  - [分支] `ExceptionUtils.getClientIp:170` `attributes == null` → `return "unknown"`
  - [分支] `ExceptionUtils.getClientIp:177` `ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)` → `ip = request.getHeader("X-Real-IP")`
  - [分支] `ExceptionUtils.getClientIp:180` `ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)` → `ip = request.getHeader("Proxy-Client-IP")`
  - [分支] `ExceptionUtils.getClientIp:183` `ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)` → `ip = request.getHeader("WL-Proxy-Client-IP")`
  - [分支] `ExceptionUtils.getClientIp:186` `ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)` → `ip = request.getRemoteAddr()`
  - [分支] `ExceptionUtils.getClientIp:191` `ip != null && ip.contains(",")` → `ip = ip.split(",")[0]`
  - [分支] `ExceptionUtils.getUserAgent:209` `attributes == null` → `return "unknown"`
- **异常触发条件**：
  - `OrderExceptionController.reportException:75` 错误返回：`return result.getSuccess() ? ApiResponse.success(result) : ApiResponse.error(result.getMessage());`
  - `OrderExceptionController.reportException:81` 错误返回：`return ApiResponse.error("上报失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 75 行）：`return result.getSuccess() ? ApiResponse.success(result) : ApiResponse.error(result.getMessage());`
  - Controller 返回（第 81 行）：`return ApiResponse.error("上报失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {

            ExceptionRecord record = ExceptionUtils.createExceptionRecord(
                    ExceptionType.valueOfCode(exceptionType),
                    "订单异常：" + orderId,
                    description,
                    null,
                    orderId,
                    ExceptionConstants.BusinessType.ORDER,
                    null,
                    null
            );
            record.setSource(ExceptionConstants.ExceptionSource.USER);

            if (remark != null) {
                record.setExtraData("{\"remark\":\"" + remark + "\"}");
            }

            ExceptionHandleResult result = exceptionHandlerService.handleException(record);

            return result.getSuccess() ?
                    ApiResponse.success(result) :
                    ApiResponse.error(result.getMessage());

    // …（已截断，共 27 行，其余见源码）
```

`ExceptionUtils.createExceptionRecord`（`src/main/java/com/petshop/utils/ExceptionUtils.java:286`；方法体共 29 行）：

```java
        ExceptionRecord record = new ExceptionRecord();
        record.setExceptionNo(generateExceptionNo());
        record.setExceptionType(exceptionType.getCode());
        record.setExceptionLevel(determineExceptionLevel(exceptionType).getCode());
        record.setExceptionStatus(ExceptionConstants.ExceptionStatus.PENDING);
        record.setTitle(title);
        record.setDescription(description);

        if (throwable != null) {
            record.setStackTrace(getStackTraceAsString(throwable));
            record.setLocation(throwable.getStackTrace()[0].toString());
        }

        record.setBusinessId(businessId);
        record.setBusinessType(businessType);
        record.setUserId(userId);
    // …（已截断，共 29 行，其余见源码）
```

`ExceptionUtils.generateExceptionNo`（`src/main/java/com/petshop/utils/ExceptionUtils.java:38`；方法体共 3 行）：

```java
        String timestamp = LocalDateTime.now().format(DATE_TIME_FORMATTER);
        String random = UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
        return "EX" + timestamp + random;
```

`ExceptionUtils.determineExceptionLevel`（`src/main/java/com/petshop/utils/ExceptionUtils.java:68`；方法体共 29 行）：

```java
        if (exceptionType == null) {
            return ExceptionLevel.INFO;
        }

        switch (exceptionType) {
            case SYSTEM_CRASH:
            case SYSTEM_DATA_LOSS:
            case PAYMENT_FAILED:
            case ORDER_PAY:
                return ExceptionLevel.CRITICAL;

            case ORDER_CREATE:
            case ORDER_DELIVERY:
            case SERVICE_QUALITY:
            case PRODUCT_QUALITY:
            case PRODUCT_EXPIRED:
    // …（已截断，共 29 行，其余见源码）
```

`ExceptionUtils.getStackTraceAsString`（`src/main/java/com/petshop/utils/ExceptionUtils.java:130`；方法体共 10 行）：

```java
        if (throwable == null) {
            return null;
        }

        StringWriter stringWriter = new StringWriter();
        PrintWriter printWriter = new PrintWriter(stringWriter);
        throwable.printStackTrace(printWriter);
        printWriter.close();

        return stringWriter.toString();
```

`ExceptionUtils.getRequestUrl`（`src/main/java/com/petshop/utils/ExceptionUtils.java:224`；方法体共 12 行）：

```java
        try {
            ServletRequestAttributes attributes =
                    (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes == null) {
                return "unknown";
            }

            HttpServletRequest request = attributes.getRequest();
            return request.getRequestURL().toString();
        } catch (Exception e) {
            return "unknown";
        }
```

`ExceptionUtils.getRequestMethod`（`src/main/java/com/petshop/utils/ExceptionUtils.java:243`；方法体共 12 行）：

```java
        try {
            ServletRequestAttributes attributes =
                    (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes == null) {
                return "unknown";
            }

            HttpServletRequest request = attributes.getRequest();
            return request.getMethod();
        } catch (Exception e) {
            return "unknown";
        }
```

`ExceptionUtils.getClientIp`（`src/main/java/com/petshop/utils/ExceptionUtils.java:166`；方法体共 31 行）：

```java
        try {
            ServletRequestAttributes attributes =
                    (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes == null) {
                return "unknown";
            }

            HttpServletRequest request = attributes.getRequest();

            String ip = request.getHeader("X-Forwarded-For");
            if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
                ip = request.getHeader("X-Real-IP");
            }
            if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
                ip = request.getHeader("Proxy-Client-IP");
            }
    // …（已截断，共 31 行，其余见源码）
```

> 另有 2 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：OrderExceptionController.reportException:73 接收者 exceptionHandlerService 静态匹配到多个实现类：ExceptionHandlerServiceImpl, ExceptionHandlerServiceImpl；已全部展开，运行时选择待确认；OrderExceptionController.reportException:73 接收者 exceptionHandlerService 静态匹配到多个实现类：ExceptionHandlerServiceImp…
  - 调用链服务方法为占位/桩实现（ExceptionHandlerServiceImpl.handleException），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 29. `POST /api/exception/order/{id}/handle` — 处理订单异常

- **接口标识**：`POST /api/exception/order/{id}/handle`（Controller：`OrderExceptionController.handleException`，`src/main/java/com/petshop/controller/OrderExceptionController.java:88`；方法头行 `91`）
- **模块/用途**：`exception`；处理订单异常
- **返回类型**：`ApiResponse<ExceptionHandleResult>`

**主要调用链**

- `OrderExceptionController.handleException`（`src/main/java/com/petshop/controller/OrderExceptionController.java:91`）
  - `ExceptionHandlerServiceImpl.resolve`（`src/main/java/com/petshop/service/exception/impl/ExceptionHandlerServiceImpl.java:52`）
  - `ExceptionHandlerServiceImpl.resolve`（`src/main/java/com/petshop/service/impl/exception/ExceptionHandlerServiceImpl.java:46`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionHandlerServiceImpl.resolve`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `OrderExceptionController.handleException:101` 错误返回：`return result.getSuccess() ? ApiResponse.success(result) : ApiResponse.error(result.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 101 行）：`return result.getSuccess() ? ApiResponse.success(result) : ApiResponse.error(result.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ExceptionHandleResult result = exceptionHandlerService.resolve(id, solution, handlerId, handlerName);

        return result.getSuccess() ?
                ApiResponse.success(result) :
                ApiResponse.error(result.getMessage());
```

`ExceptionHandlerServiceImpl.resolve`（`src/main/java/com/petshop/service/exception/impl/ExceptionHandlerServiceImpl.java:52`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：OrderExceptionController.handleException:99 接收者 exceptionHandlerService 静态匹配到多个实现类：ExceptionHandlerServiceImpl, ExceptionHandlerServiceImpl；已全部展开，运行时选择待确认；OrderExceptionController.handleException:99 接收者 exceptionHandlerService 静态匹配到多个实现类：ExceptionHandlerServiceImp…
  - 调用链服务方法为占位/桩实现（ExceptionHandlerServiceImpl.resolve），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 30. `POST /api/exception/order/{id}/compensate` — 执行补偿

- **接口标识**：`POST /api/exception/order/{id}/compensate`（Controller：`OrderExceptionController.compensate`，`src/main/java/com/petshop/controller/OrderExceptionController.java:109`；方法头行 `112`）
- **模块/用途**：`exception`；执行补偿
- **返回类型**：`ApiResponse<CompensationResult>`

**主要调用链**

- `OrderExceptionController.compensate`（`src/main/java/com/petshop/controller/OrderExceptionController.java:112`）
  - `BaseMapper.selectById` **[READ]** 表 `exception_record`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/impl/ExceptionRecordServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/OrderExceptionController.java:112）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `ExceptionHandlerServiceImpl.compensate`（`src/main/java/com/petshop/service/exception/impl/ExceptionHandlerServiceImpl.java:33`）
  - `ExceptionHandlerServiceImpl.compensate`（`src/main/java/com/petshop/service/impl/exception/ExceptionHandlerServiceImpl.java:31`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`exception_record`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionHandlerServiceImpl.compensate`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `record == null` 时 → `return ApiResponse.error("异常记录不存在")`（OrderExceptionController.compensate:120）。
- **关键分支条件**：
  - [拒绝/异常] `OrderExceptionController.compensate:120` `record == null` → `return ApiResponse.error("异常记录不存在")`
- **异常触发条件**：
  - `OrderExceptionController.compensate:121` 错误返回：`return ApiResponse.error("异常记录不存在");`
  - `OrderExceptionController.compensate:130` 错误返回：`return result.getSuccess() ? ApiResponse.success(result) : ApiResponse.error(result.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 121 行）：`return ApiResponse.error("异常记录不存在");`
  - Controller 返回（第 130 行）：`return result.getSuccess() ? ApiResponse.success(result) : ApiResponse.error(result.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ExceptionRecord record = exceptionRecordService.getById(id);
        if (record == null) {
            return ApiResponse.error("异常记录不存在");
        }

        CompensationResult result = exceptionHandlerService.compensate(
                record,
                compensationType,
                compensationAmount
        );

        return result.getSuccess() ?
                ApiResponse.success(result) :
                ApiResponse.error(result.getMessage());
```

`ExceptionHandlerServiceImpl.compensate`（`src/main/java/com/petshop/service/exception/impl/ExceptionHandlerServiceImpl.java:33`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：OrderExceptionController.compensate:124 接收者 exceptionHandlerService 静态匹配到多个实现类：ExceptionHandlerServiceImpl, ExceptionHandlerServiceImpl；已全部展开，运行时选择待确认；OrderExceptionController.compensate:124 接收者 exceptionHandlerService 静态匹配到多个实现类：ExceptionHandlerServiceImpl, Excep…

### 31. `GET /api/exception/order/statistics` — 查询订单异常统计

- **接口标识**：`GET /api/exception/order/statistics`（Controller：`OrderExceptionController.getStatistics`，`src/main/java/com/petshop/controller/OrderExceptionController.java:138`；方法头行 `141`）
- **模块/用途**：`exception`；查询订单异常统计
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `OrderExceptionController.getStatistics`（`src/main/java/com/petshop/controller/OrderExceptionController.java:141`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasAnyRole('ADMIN', 'STAFF', 'MERCHANT')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 155 行）：`return ApiResponse.success(stats);`
  - 组装/转换：`OrderExceptionController.getStatistics` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> stats = new HashMap<>();

        stats.put("totalCount", 0);
        stats.put("pendingCount", 0);
        stats.put("processingCount", 0);
        stats.put("resolvedCount", 0);

        return ApiResponse.success(stats);
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 32. `GET /api/exception/order/my-exceptions` — 获取我的订单异常

- **接口标识**：`GET /api/exception/order/my-exceptions`（Controller：`OrderExceptionController.getMyExceptions`，`src/main/java/com/petshop/controller/OrderExceptionController.java:161`；方法头行 `164`）
- **模块/用途**：`exception`；获取我的订单异常
- **返回类型**：`ApiResponse<List<ExceptionRecord>>`

**主要调用链**

- `OrderExceptionController.getMyExceptions`（`src/main/java/com/petshop/controller/OrderExceptionController.java:164`）
  - `ExceptionRecordServiceImpl.getUserExceptions`（`src/main/java/com/petshop/service/impl/ExceptionRecordServiceImpl.java:83`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`OrderExceptionController.getMyExceptions` → `ExceptionRecordServiceImpl.getUserExceptions` [遗留核心业务]（OrderExceptionController:173）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ExceptionRecordServiceImpl.getUserExceptions`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('USER')")；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 174 行）：`return ApiResponse.success(list);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = 1L;

        List<ExceptionRecord> list = exceptionRecordService.getUserExceptions(userId, pageSize);
        return ApiResponse.success(list);
```

`ExceptionRecordServiceImpl.getUserExceptions`（`src/main/java/com/petshop/service/impl/ExceptionRecordServiceImpl.java:83`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ExceptionRecordServiceImpl.getUserExceptions），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。