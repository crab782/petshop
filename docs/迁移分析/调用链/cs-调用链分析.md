# cs（客服）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/cs-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

## 1. 范围与口径

- 本模块接口数：**42**（来自接口清单；相同 URL 不同 Method 分行；多路径映射分行）。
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
| 接口数 | 42 |
| 有数据库读取的接口 | 1 |
| 有数据库写入（INSERT/UPDATE/DELETE）的接口 | 0 |
| 调用链带 @Transactional 的接口 | 0 |
| 调用链带缓存注解/缓存访问的接口 | 0 |
| 有第三方 HTTP/SDK 调用的接口 | 0 |
| 有事件发布/消息/WebSocket 推送的接口 | 0 |
| 调用链分析失败的接口 | 0 |

## 3. 接口调用链索引

| # | 接口 | Controller.方法 | 调用链摘要 | 数据表 | 事务 | 副作用 | 待确认项数 |
|---:|---|---|---|---|---|---|---:|
| 1 | `POST /api/v1/complaints/check/{complaintId}` | `ComplaintEscalationController.checkAndEscalate` | ComplaintEscalationController.checkAndEscalate → ComplaintEscalationServiceImpl.checkAndEscalate | — | — | — | 1 |
| 2 | `POST /api/v1/complaints/escalate` | `ComplaintEscalationController.escalateComplaint` | ComplaintEscalationController.escalateComplaint → ComplaintEscalationServiceImpl.escalateComplaint | — | — | — | 1 |
| 3 | `GET /api/v1/complaints/status/{status}` | `ComplaintEscalationController.getEscalationsByStatus` | ComplaintEscalationController.getEscalationsByStatus → ComplaintEscalationServiceImpl.getEscalationsByStatus | — | — | — | 1 |
| 4 | `GET /api/v1/complaints/{complaintId}/escalations` | `ComplaintEscalationController.getEscalationsByComplaint` | ComplaintEscalationController.getEscalationsByComplaint → ComplaintEscalationServiceImpl.getEscalationsByComplaint | — | — | — | 1 |
| 5 | `GET /api/v1/complaints/escalations/{escalationId}` | `ComplaintEscalationController.getEscalation` | ComplaintEscalationController.getEscalation → BaseMapper.selectById[READ] | complaint_escalation | — | DB读 | 1 |
| 6 | `POST /api/v1/complaints/escalations/{escalationId}/approve` | `ComplaintEscalationController.approveEscalation` | ComplaintEscalationController.approveEscalation → ComplaintEscalationServiceImpl.approveEscalation | — | — | — | 1 |
| 7 | `POST /api/v1/complaints/escalations/{escalationId}/notify` | `ComplaintEscalationController.notifyEscalation` | ComplaintEscalationController.notifyEscalation → ComplaintEscalationServiceImpl.notifyEscalation | — | — | — | 1 |
| 8 | `POST /api/v1/complaints/escalations/check-timeout` | `ComplaintEscalationController.checkTimeout` | ComplaintEscalationController.checkTimeout → ComplaintEscalationServiceImpl.checkTimeout | — | — | — | 1 |
| 9 | `GET /api/v1/complaints/{complaintId}/escalation-count` | `ComplaintEscalationController.getEscalationCount` | ComplaintEscalationController.getEscalationCount → ComplaintEscalationServiceImpl.getEscalationCount | — | — | — | 1 |
| 10 | `POST /api/v1/workbench/login` | `CustomerServiceWorkbenchController.agentLogin` | CustomerServiceWorkbenchController.agentLogin → CustomerServiceWorkbenchServiceImpl.agentLogin | — | — | — | 1 |
| 11 | `GET /api/v1/workbench/pending-sessions/{agentId}` | `CustomerServiceWorkbenchController.getPendingSessions` | CustomerServiceWorkbenchController.getPendingSessions → CustomerServiceWorkbenchServiceImpl.getPendingSessions | — | — | — | 1 |
| 12 | `POST /api/v1/workbench/assign` | `CustomerServiceWorkbenchController.assignSession` | CustomerServiceWorkbenchController.assignSession → CustomerServiceWorkbenchServiceImpl.assignSession | — | — | — | 1 |
| 13 | `POST /api/v1/workbench/take-over/{sessionId}` | `CustomerServiceWorkbenchController.takeOverSession` | CustomerServiceWorkbenchController.takeOverSession → CustomerServiceWorkbenchServiceImpl.takeOverSession | — | — | — | 1 |
| 14 | `POST /api/v1/workbench/record-call` | `CustomerServiceWorkbenchController.recordCall` | CustomerServiceWorkbenchController.recordCall → CustomerServiceWorkbenchServiceImpl.recordCall | — | — | — | 1 |
| 15 | `POST /api/v1/workbench/quality-check` | `CustomerServiceWorkbenchController.performQualityCheck` | CustomerServiceWorkbenchController.performQualityCheck → CustomerServiceWorkbenchServiceImpl.performQualityCheck | — | — | — | 1 |
| 16 | `GET /api/v1/workbench/sessions/{sessionId}` | `CustomerServiceWorkbenchController.getSession` | CustomerServiceWorkbenchController.getSession → CustomerServiceWorkbenchServiceImpl.getSessionById | — | — | — | 1 |
| 17 | `GET /api/v1/workbench/sessions/agent/{agentId}` | `CustomerServiceWorkbenchController.getSessionsByAgent` | CustomerServiceWorkbenchController.getSessionsByAgent → CustomerServiceWorkbenchServiceImpl.getSessionsByAgent | — | — | — | 1 |
| 18 | `GET /api/v1/workbench/sessions/user/{userId}` | `CustomerServiceWorkbenchController.getSessionsByUser` | CustomerServiceWorkbenchController.getSessionsByUser → CustomerServiceWorkbenchServiceImpl.getSessionsByUser | — | — | — | 1 |
| 19 | `GET /api/v1/workbench/sessions/merchant/{merchantId}` | `CustomerServiceWorkbenchController.getSessionsByMerchant` | CustomerServiceWorkbenchController.getSessionsByMerchant → CustomerServiceWorkbenchServiceImpl.getSessionsByMerchant | — | — | — | 1 |
| 20 | `GET /api/v1/workbench/waiting-sessions` | `CustomerServiceWorkbenchController.getWaitingSessions` | CustomerServiceWorkbenchController.getWaitingSessions → CustomerServiceWorkbenchServiceImpl.getWaitingSessions | — | — | — | 1 |
| 21 | `GET /api/v1/workbench/active-count/{agentId}` | `CustomerServiceWorkbenchController.getActiveSessionCount` | CustomerServiceWorkbenchController.getActiveSessionCount → CustomerServiceWorkbenchServiceImpl.getActiveSessionCount | — | — | — | 1 |
| 22 | `GET /api/v1/workbench/statistics/{agentId}` | `CustomerServiceWorkbenchController.getAgentStatistics` | CustomerServiceWorkbenchController.getAgentStatistics → CustomerServiceWorkbenchServiceImpl.getAgentStatistics | — | — | — | 1 |
| 23 | `POST /api/v1/workbench/close/{sessionId}` | `CustomerServiceWorkbenchController.closeSession` | CustomerServiceWorkbenchController.closeSession → CustomerServiceWorkbenchServiceImpl.closeSession | — | — | — | 1 |
| 24 | `POST /api/v1/workbench/transfer/{sessionId}` | `CustomerServiceWorkbenchController.transferSession` | CustomerServiceWorkbenchController.transferSession → CustomerServiceWorkbenchServiceImpl.transferSession | — | — | — | 1 |
| 25 | `POST /api/v1/chatbot/chat` | `ChatbotController.chat` | ChatbotController.chat → ChatbotController.getCurrentUserId → ChatbotServiceImpl.chat → 等 4 个方法 | — | — | — | 2 |
| 26 | `POST /api/v1/chatbot/escalate` | `ChatbotController.escalateToHuman` | ChatbotController.escalateToHuman → ChatbotController.getCurrentUserId → ChatbotServiceImpl.escalateToHuman | — | — | — | 2 |
| 27 | `GET /api/v1/chatbot/history` | `ChatbotController.getChatHistory` | ChatbotController.getChatHistory → ChatbotController.getCurrentUserId → ChatbotServiceImpl.getChatHistory | — | — | — | 2 |
| 28 | `POST /api/v1/chatbot/feedback` | `ChatbotController.submitFeedback` | ChatbotController.submitFeedback → ChatbotServiceImpl.saveFeedback | — | — | — | 2 |
| 29 | `GET /api/v1/chatbot/suggestions` | `ChatbotController.getSuggestions` | ChatbotController.getSuggestions → ChatbotServiceImpl.getIntentSuggestions | — | — | — | 2 |
| 30 | `POST /api/v1/chatbot/detect-intent` | `ChatbotController.detectIntent` | ChatbotController.detectIntent → ChatbotServiceImpl.detectIntent | — | — | — | 2 |
| 31 | `GET /api/v1/chatbot/stats` | `ChatbotController.getChatStats` | ChatbotController.getChatStats → ChatbotController.getCurrentUserId → ChatbotServiceImpl.getChatHistory | — | — | — | 2 |
| 32 | `POST /api/v1/tickets` | `TicketController.createTicket` | TicketController.createTicket → TicketController.getCurrentMerchantId → TicketController.getCurrentUserId → 等 5 个方法 | — | — | — | 1 |
| 33 | `PUT /api/v1/tickets/{id}/assign` | `TicketController.assignTicket` | TicketController.assignTicket → TicketController.getCurrentUserId → TicketServiceImpl.assignTicket | — | — | — | 1 |
| 34 | `PUT /api/v1/tickets/{id}/status` | `TicketController.updateTicketStatus` | TicketController.updateTicketStatus → TicketController.getCurrentUserId → TicketServiceImpl.updateTicketStatus | — | — | — | 1 |
| 35 | `GET /api/v1/tickets/{id}` | `TicketController.getTicketById` | TicketController.getTicketById → TicketServiceImpl.getTicketById | — | — | — | 1 |
| 36 | `GET /api/v1/tickets/assignee/{assigneeId}` | `TicketController.getTicketsByAssignee` | TicketController.getTicketsByAssignee → TicketServiceImpl.getTicketsByAssignee | — | — | — | 1 |
| 37 | `GET /api/v1/tickets/status/{status}` | `TicketController.getTicketsByStatus` | TicketController.getTicketsByStatus → TicketServiceImpl.getTicketsByStatus | — | — | — | 1 |
| 38 | `GET /api/v1/tickets/merchant` | `TicketController.getTicketsByMerchant` | TicketController.getTicketsByMerchant → TicketController.getCurrentMerchantId → TicketServiceImpl.getTicketsByMerchant | — | — | — | 1 |
| 39 | `GET /api/v1/tickets/my` | `TicketController.getMyTickets` | TicketController.getMyTickets → TicketController.getCurrentUserId → TicketServiceImpl.getTicketsByCreator | — | — | — | 1 |
| 40 | `PUT /api/v1/tickets/{id}` | `TicketController.updateTicket` | TicketController.updateTicket → TicketController.getCurrentUserId → TicketServiceImpl.updateTicket | — | — | — | 1 |
| 41 | `DELETE /api/v1/tickets/{id}` | `TicketController.deleteTicket` | TicketController.deleteTicket → TicketController.getCurrentUserId → TicketServiceImpl.deleteTicket | — | — | — | 1 |
| 42 | `GET /api/v1/tickets/stats` | `TicketController.getTicketStats` | TicketController.getTicketStats → TicketController.getCurrentUserId → TicketServiceImpl.getActiveTicketCount → 等 4 个方法 | — | — | — | 1 |

## 4. 逐接口调用链明细

### 1. `POST /api/v1/complaints/check/{complaintId}` — 检查并升级投诉：检查投诉是否满足升级条件，满足则自动升级

- **接口标识**：`POST /api/v1/complaints/check/{complaintId}`（Controller：`ComplaintEscalationController.checkAndEscalate`，`src/main/java/com/petshop/controller/ComplaintEscalationController.java:28`；方法头行 `29`）
- **模块/用途**：`cs`；检查并升级投诉：检查投诉是否满足升级条件，满足则自动升级
- **返回类型**：`ResponseEntity<ApiResponse<ComplaintEscalation>>`

**主要调用链**

- `ComplaintEscalationController.checkAndEscalate`（`src/main/java/com/petshop/controller/ComplaintEscalationController.java:29`）
  - `ComplaintEscalationServiceImpl.checkAndEscalate`（`src/main/java/com/petshop/service/impl/ComplaintEscalationServiceImpl.java:18`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ComplaintEscalationController.checkAndEscalate` → `ComplaintEscalationServiceImpl.checkAndEscalate` [遗留核心业务]（ComplaintEscalationController:32）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ComplaintEscalationServiceImpl.checkAndEscalate`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `ComplaintEscalationController.checkAndEscalate:33` `escalation != null` → `return ResponseEntity.ok(ApiResponse.success("投诉已自动升级", escalation))`
  - [分支] `ComplaintEscalationController.checkAndEscalate:35` `else（前面条件均不满足）` → `return ResponseEntity.ok(ApiResponse.success("投诉暂不满足升级条件", null))`
- **异常触发条件**：
  - `ComplaintEscalationController.checkAndEscalate:39` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "检查升级失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 34 行）：`return ResponseEntity.ok(ApiResponse.success("投诉已自动升级", escalation));`
  - Controller 返回（第 36 行）：`return ResponseEntity.ok(ApiResponse.success("投诉暂不满足升级条件", null));`
  - Controller 返回（第 39 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "检查升级失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ComplaintEscalation escalation = complaintEscalationService.checkAndEscalate(complaintId);
            if (escalation != null) {
                return ResponseEntity.ok(ApiResponse.success("投诉已自动升级", escalation));
            } else {
                return ResponseEntity.ok(ApiResponse.success("投诉暂不满足升级条件", null));
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "检查升级失败：" + e.getMessage()));
        }
```

`ComplaintEscalationServiceImpl.checkAndEscalate`（`src/main/java/com/petshop/service/impl/ComplaintEscalationServiceImpl.java:18`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ComplaintEscalationServiceImpl.checkAndEscalate），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 2. `POST /api/v1/complaints/escalate` — 升级投诉：手动升级投诉到更高级别处理

- **接口标识**：`POST /api/v1/complaints/escalate`（Controller：`ComplaintEscalationController.escalateComplaint`，`src/main/java/com/petshop/controller/ComplaintEscalationController.java:45`；方法头行 `46`）
- **模块/用途**：`cs`；升级投诉：手动升级投诉到更高级别处理
- **返回类型**：`ResponseEntity<ApiResponse<ComplaintEscalation>>`

**主要调用链**

- `ComplaintEscalationController.escalateComplaint`（`src/main/java/com/petshop/controller/ComplaintEscalationController.java:46`）
  - `ComplaintEscalationServiceImpl.escalateComplaint`（`src/main/java/com/petshop/service/impl/ComplaintEscalationServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ComplaintEscalationController.escalateComplaint` → `ComplaintEscalationServiceImpl.escalateComplaint` [遗留核心业务]（ComplaintEscalationController:49）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ComplaintEscalationServiceImpl.escalateComplaint`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ComplaintEscalationController.escalateComplaint:52` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "升级失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 50 行）：`return ResponseEntity.ok(ApiResponse.success("投诉升级成功", escalation));`
  - Controller 返回（第 52 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "升级失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ComplaintEscalation escalation = complaintEscalationService.escalateComplaint(request);
            return ResponseEntity.ok(ApiResponse.success("投诉升级成功", escalation));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "升级失败：" + e.getMessage()));
        }
```

`ComplaintEscalationServiceImpl.escalateComplaint`（`src/main/java/com/petshop/service/impl/ComplaintEscalationServiceImpl.java:28`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ComplaintEscalationServiceImpl.escalateComplaint），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 3. `GET /api/v1/complaints/status/{status}` — 按状态查询升级记录：根据状态查询投诉升级记录列表

- **接口标识**：`GET /api/v1/complaints/status/{status}`（Controller：`ComplaintEscalationController.getEscalationsByStatus`，`src/main/java/com/petshop/controller/ComplaintEscalationController.java:58`；方法头行 `59`）
- **模块/用途**：`cs`；按状态查询升级记录：根据状态查询投诉升级记录列表
- **返回类型**：`ResponseEntity<ApiResponse<List<ComplaintEscalation>>>`

**主要调用链**

- `ComplaintEscalationController.getEscalationsByStatus`（`src/main/java/com/petshop/controller/ComplaintEscalationController.java:59`）
  - `ComplaintEscalationServiceImpl.getEscalationsByStatus`（`src/main/java/com/petshop/service/impl/ComplaintEscalationServiceImpl.java:38`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ComplaintEscalationController.getEscalationsByStatus` → `ComplaintEscalationServiceImpl.getEscalationsByStatus` [遗留核心业务]（ComplaintEscalationController:61）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ComplaintEscalationServiceImpl.getEscalationsByStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 62 行）：`return ResponseEntity.ok(ApiResponse.success(escalations));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<ComplaintEscalation> escalations = complaintEscalationService.getEscalationsByStatus(status);
        return ResponseEntity.ok(ApiResponse.success(escalations));
```

`ComplaintEscalationServiceImpl.getEscalationsByStatus`（`src/main/java/com/petshop/service/impl/ComplaintEscalationServiceImpl.java:38`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ComplaintEscalationServiceImpl.getEscalationsByStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 4. `GET /api/v1/complaints/{complaintId}/escalations` — 查询投诉的升级记录：根据投诉ID查询所有升级记录

- **接口标识**：`GET /api/v1/complaints/{complaintId}/escalations`（Controller：`ComplaintEscalationController.getEscalationsByComplaint`，`src/main/java/com/petshop/controller/ComplaintEscalationController.java:66`；方法头行 `67`）
- **模块/用途**：`cs`；查询投诉的升级记录：根据投诉ID查询所有升级记录
- **返回类型**：`ResponseEntity<ApiResponse<List<ComplaintEscalation>>>`

**主要调用链**

- `ComplaintEscalationController.getEscalationsByComplaint`（`src/main/java/com/petshop/controller/ComplaintEscalationController.java:67`）
  - `ComplaintEscalationServiceImpl.getEscalationsByComplaint`（`src/main/java/com/petshop/service/impl/ComplaintEscalationServiceImpl.java:43`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ComplaintEscalationController.getEscalationsByComplaint` → `ComplaintEscalationServiceImpl.getEscalationsByComplaint` [遗留核心业务]（ComplaintEscalationController:69）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ComplaintEscalationServiceImpl.getEscalationsByComplaint`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 70 行）：`return ResponseEntity.ok(ApiResponse.success(escalations));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<ComplaintEscalation> escalations = complaintEscalationService.getEscalationsByComplaint(complaintId);
        return ResponseEntity.ok(ApiResponse.success(escalations));
```

`ComplaintEscalationServiceImpl.getEscalationsByComplaint`（`src/main/java/com/petshop/service/impl/ComplaintEscalationServiceImpl.java:43`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ComplaintEscalationServiceImpl.getEscalationsByComplaint），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 5. `GET /api/v1/complaints/escalations/{escalationId}` — 获取升级记录详情：根据升级ID获取详细信息

- **接口标识**：`GET /api/v1/complaints/escalations/{escalationId}`（Controller：`ComplaintEscalationController.getEscalation`，`src/main/java/com/petshop/controller/ComplaintEscalationController.java:74`；方法头行 `75`）
- **模块/用途**：`cs`；获取升级记录详情：根据升级ID获取详细信息
- **返回类型**：`ResponseEntity<ApiResponse<ComplaintEscalation>>`

**主要调用链**

- `ComplaintEscalationController.getEscalation`（`src/main/java/com/petshop/controller/ComplaintEscalationController.java:75`）
  - `BaseMapper.selectById` **[READ]** 表 `complaint_escalation`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/impl/ComplaintEscalationServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/ComplaintEscalationController.java:75）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`complaint_escalation`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`BaseMapper.selectById` 查 `complaint_escalation`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `escalation == null` 时 → `return ResponseEntity.ok(ApiResponse.error(404, "升级记录不存在"))`（ComplaintEscalationController.getEscalation:78）。
- **关键分支条件**：
  - [拒绝/异常] `ComplaintEscalationController.getEscalation:78` `escalation == null` → `return ResponseEntity.ok(ApiResponse.error(404, "升级记录不存在"))`
- **异常触发条件**：
  - `ComplaintEscalationController.getEscalation:79` 错误返回：`return ResponseEntity.ok(ApiResponse.error(404, "升级记录不存在"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 79 行）：`return ResponseEntity.ok(ApiResponse.error(404, "升级记录不存在"));`
  - Controller 返回（第 81 行）：`return ResponseEntity.ok(ApiResponse.success(escalation));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ComplaintEscalation escalation = complaintEscalationService.getById(escalationId);
        if (escalation == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "升级记录不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(escalation));
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 6. `POST /api/v1/complaints/escalations/{escalationId}/approve` — 审批升级记录：审批投诉升级申请

- **接口标识**：`POST /api/v1/complaints/escalations/{escalationId}/approve`（Controller：`ComplaintEscalationController.approveEscalation`，`src/main/java/com/petshop/controller/ComplaintEscalationController.java:85`；方法头行 `86`）
- **模块/用途**：`cs`；审批升级记录：审批投诉升级申请
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `ComplaintEscalationController.approveEscalation`（`src/main/java/com/petshop/controller/ComplaintEscalationController.java:86`）
  - `ComplaintEscalationServiceImpl.approveEscalation`（`src/main/java/com/petshop/service/impl/ComplaintEscalationServiceImpl.java:48`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ComplaintEscalationController.approveEscalation` → `ComplaintEscalationServiceImpl.approveEscalation` [遗留核心业务]（ComplaintEscalationController:93）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ComplaintEscalationServiceImpl.approveEscalation`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ComplaintEscalationController.approveEscalation:96` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "审批失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 94 行）：`return ResponseEntity.ok(ApiResponse.success(approved ? "升级已批准" : "升级已拒绝", result));`
  - Controller 返回（第 96 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "审批失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            boolean result = complaintEscalationService.approveEscalation(escalationId, approverId, approverName, approved, comment);
            return ResponseEntity.ok(ApiResponse.success(approved ? "升级已批准" : "升级已拒绝", result));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "审批失败：" + e.getMessage()));
        }
```

`ComplaintEscalationServiceImpl.approveEscalation`（`src/main/java/com/petshop/service/impl/ComplaintEscalationServiceImpl.java:48`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ComplaintEscalationServiceImpl.approveEscalation），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 7. `POST /api/v1/complaints/escalations/{escalationId}/notify` — 发送升级通知：手动发送升级通知

- **接口标识**：`POST /api/v1/complaints/escalations/{escalationId}/notify`（Controller：`ComplaintEscalationController.notifyEscalation`，`src/main/java/com/petshop/controller/ComplaintEscalationController.java:102`；方法头行 `103`）
- **模块/用途**：`cs`；发送升级通知：手动发送升级通知
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `ComplaintEscalationController.notifyEscalation`（`src/main/java/com/petshop/controller/ComplaintEscalationController.java:103`）
  - `ComplaintEscalationServiceImpl.notifyEscalation`（`src/main/java/com/petshop/service/impl/ComplaintEscalationServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ComplaintEscalationController.notifyEscalation` → `ComplaintEscalationServiceImpl.notifyEscalation` [遗留核心业务]（ComplaintEscalationController:106）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ComplaintEscalationServiceImpl.notifyEscalation`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ComplaintEscalationController.notifyEscalation:109` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "发送通知失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 107 行）：`return ResponseEntity.ok(ApiResponse.success("通知发送成功", null));`
  - Controller 返回（第 109 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "发送通知失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            complaintEscalationService.notifyEscalation(escalationId);
            return ResponseEntity.ok(ApiResponse.success("通知发送成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "发送通知失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ComplaintEscalationServiceImpl.notifyEscalation），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 8. `POST /api/v1/complaints/escalations/check-timeout` — 检查超时升级：检查所有待处理的升级记录是否超时

- **接口标识**：`POST /api/v1/complaints/escalations/check-timeout`（Controller：`ComplaintEscalationController.checkTimeout`，`src/main/java/com/petshop/controller/ComplaintEscalationController.java:115`；方法头行 `116`）
- **模块/用途**：`cs`；检查超时升级：检查所有待处理的升级记录是否超时
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `ComplaintEscalationController.checkTimeout`（`src/main/java/com/petshop/controller/ComplaintEscalationController.java:116`）
  - `ComplaintEscalationServiceImpl.checkTimeout`（`src/main/java/com/petshop/service/impl/ComplaintEscalationServiceImpl.java:58`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ComplaintEscalationController.checkTimeout` → `ComplaintEscalationServiceImpl.checkTimeout` [遗留核心业务]（ComplaintEscalationController:118）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ComplaintEscalationServiceImpl.checkTimeout`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ComplaintEscalationController.checkTimeout:121` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "超时检查失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 119 行）：`return ResponseEntity.ok(ApiResponse.success("超时检查完成", null));`
  - Controller 返回（第 121 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "超时检查失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            complaintEscalationService.checkTimeout();
            return ResponseEntity.ok(ApiResponse.success("超时检查完成", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "超时检查失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ComplaintEscalationServiceImpl.checkTimeout），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 9. `GET /api/v1/complaints/{complaintId}/escalation-count` — 获取投诉升级次数：获取指定投诉的升级次数

- **接口标识**：`GET /api/v1/complaints/{complaintId}/escalation-count`（Controller：`ComplaintEscalationController.getEscalationCount`，`src/main/java/com/petshop/controller/ComplaintEscalationController.java:127`；方法头行 `128`）
- **模块/用途**：`cs`；获取投诉升级次数：获取指定投诉的升级次数
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `ComplaintEscalationController.getEscalationCount`（`src/main/java/com/petshop/controller/ComplaintEscalationController.java:128`）
  - `ComplaintEscalationServiceImpl.getEscalationCount`（`src/main/java/com/petshop/service/impl/ComplaintEscalationServiceImpl.java:53`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ComplaintEscalationController.getEscalationCount` → `ComplaintEscalationServiceImpl.getEscalationCount` [遗留核心业务]（ComplaintEscalationController:130）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ComplaintEscalationServiceImpl.getEscalationCount`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 131 行）：`return ResponseEntity.ok(ApiResponse.success(count));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        int count = complaintEscalationService.getEscalationCount(complaintId);
        return ResponseEntity.ok(ApiResponse.success(count));
```

`ComplaintEscalationServiceImpl.getEscalationCount`（`src/main/java/com/petshop/service/impl/ComplaintEscalationServiceImpl.java:53`；方法体共 1 行）：

```java
        return 0;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ComplaintEscalationServiceImpl.getEscalationCount），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 10. `POST /api/v1/workbench/login` — 客服登录：客服人员登录工作台

- **接口标识**：`POST /api/v1/workbench/login`（Controller：`CustomerServiceWorkbenchController.agentLogin`，`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:29`；方法头行 `30`）
- **模块/用途**：`cs`；客服登录：客服人员登录工作台
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `CustomerServiceWorkbenchController.agentLogin`（`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:30`）
  - `CustomerServiceWorkbenchServiceImpl.agentLogin`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CustomerServiceWorkbenchController.agentLogin` → `CustomerServiceWorkbenchServiceImpl.agentLogin` [遗留核心业务]（CustomerServiceWorkbenchController:32）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CustomerServiceWorkbenchServiceImpl.agentLogin`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 33 行）：`return ResponseEntity.ok(ApiResponse.success("登录成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = workbenchService.agentLogin(request);
        return ResponseEntity.ok(ApiResponse.success("登录成功", result));
```

`CustomerServiceWorkbenchServiceImpl.agentLogin`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:21`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CustomerServiceWorkbenchServiceImpl.agentLogin），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 11. `GET /api/v1/workbench/pending-sessions/{agentId}` — 获取待处理会话：获取客服的待处理会话列表

- **接口标识**：`GET /api/v1/workbench/pending-sessions/{agentId}`（Controller：`CustomerServiceWorkbenchController.getPendingSessions`，`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:37`；方法头行 `38`）
- **模块/用途**：`cs`；获取待处理会话：获取客服的待处理会话列表
- **返回类型**：`ResponseEntity<ApiResponse<List<CustomerServiceSession>>>`

**主要调用链**

- `CustomerServiceWorkbenchController.getPendingSessions`（`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:38`）
  - `CustomerServiceWorkbenchServiceImpl.getPendingSessions`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CustomerServiceWorkbenchController.getPendingSessions` → `CustomerServiceWorkbenchServiceImpl.getPendingSessions` [遗留核心业务]（CustomerServiceWorkbenchController:40）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CustomerServiceWorkbenchServiceImpl.getPendingSessions`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 41 行）：`return ResponseEntity.ok(ApiResponse.success(sessions));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CustomerServiceSession> sessions = workbenchService.getPendingSessions(agentId);
        return ResponseEntity.ok(ApiResponse.success(sessions));
```

`CustomerServiceWorkbenchServiceImpl.getPendingSessions`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:26`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CustomerServiceWorkbenchServiceImpl.getPendingSessions），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 12. `POST /api/v1/workbench/assign` — 分配会话：将等待中的会话分配给指定客服

- **接口标识**：`POST /api/v1/workbench/assign`（Controller：`CustomerServiceWorkbenchController.assignSession`，`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:45`；方法头行 `46`）
- **模块/用途**：`cs`；分配会话：将等待中的会话分配给指定客服
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `CustomerServiceWorkbenchController.assignSession`（`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:46`）
  - `CustomerServiceWorkbenchServiceImpl.assignSession`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CustomerServiceWorkbenchController.assignSession` → `CustomerServiceWorkbenchServiceImpl.assignSession` [遗留核心业务]（CustomerServiceWorkbenchController:49）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CustomerServiceWorkbenchServiceImpl.assignSession`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 50 行）：`return ResponseEntity.ok(ApiResponse.success(result ? "分配成功" : "分配失败", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = workbenchService.assignSession(request, operatorId);
        return ResponseEntity.ok(ApiResponse.success(result ? "分配成功" : "分配失败", result));
```

`CustomerServiceWorkbenchServiceImpl.assignSession`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:31`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CustomerServiceWorkbenchServiceImpl.assignSession），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 13. `POST /api/v1/workbench/take-over/{sessionId}` — 接手会话：客服主动接手会话

- **接口标识**：`POST /api/v1/workbench/take-over/{sessionId}`（Controller：`CustomerServiceWorkbenchController.takeOverSession`，`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:54`；方法头行 `55`）
- **模块/用途**：`cs`；接手会话：客服主动接手会话
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `CustomerServiceWorkbenchController.takeOverSession`（`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:55`）
  - `CustomerServiceWorkbenchServiceImpl.takeOverSession`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CustomerServiceWorkbenchController.takeOverSession` → `CustomerServiceWorkbenchServiceImpl.takeOverSession` [遗留核心业务]（CustomerServiceWorkbenchController:59）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CustomerServiceWorkbenchServiceImpl.takeOverSession`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 60 行）：`return ResponseEntity.ok(ApiResponse.success(result ? "接手成功" : "接手失败", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = workbenchService.takeOverSession(sessionId, agentId, agentName);
        return ResponseEntity.ok(ApiResponse.success(result ? "接手成功" : "接手失败", result));
```

`CustomerServiceWorkbenchServiceImpl.takeOverSession`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:36`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CustomerServiceWorkbenchServiceImpl.takeOverSession），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 14. `POST /api/v1/workbench/record-call` — 记录通话：记录会话的通话录音信息

- **接口标识**：`POST /api/v1/workbench/record-call`（Controller：`CustomerServiceWorkbenchController.recordCall`，`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:64`；方法头行 `65`）
- **模块/用途**：`cs`；记录通话：记录会话的通话录音信息
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `CustomerServiceWorkbenchController.recordCall`（`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:65`）
  - `CustomerServiceWorkbenchServiceImpl.recordCall`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:41`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CustomerServiceWorkbenchController.recordCall` → `CustomerServiceWorkbenchServiceImpl.recordCall` [遗留核心业务]（CustomerServiceWorkbenchController:69）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CustomerServiceWorkbenchServiceImpl.recordCall`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 70 行）：`return ResponseEntity.ok(ApiResponse.success(result ? "记录成功" : "记录失败", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = workbenchService.recordCall(sessionId, recordingUrl, duration);
        return ResponseEntity.ok(ApiResponse.success(result ? "记录成功" : "记录失败", result));
```

`CustomerServiceWorkbenchServiceImpl.recordCall`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:41`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CustomerServiceWorkbenchServiceImpl.recordCall），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 15. `POST /api/v1/workbench/quality-check` — 质检评分：对客服会话进行质检评分

- **接口标识**：`POST /api/v1/workbench/quality-check`（Controller：`CustomerServiceWorkbenchController.performQualityCheck`，`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:74`；方法头行 `75`）
- **模块/用途**：`cs`；质检评分：对客服会话进行质检评分
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `CustomerServiceWorkbenchController.performQualityCheck`（`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:75`）
  - `CustomerServiceWorkbenchServiceImpl.performQualityCheck`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:46`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CustomerServiceWorkbenchController.performQualityCheck` → `CustomerServiceWorkbenchServiceImpl.performQualityCheck` [遗留核心业务]（CustomerServiceWorkbenchController:77）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CustomerServiceWorkbenchServiceImpl.performQualityCheck`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 78 行）：`return ResponseEntity.ok(ApiResponse.success(result ? "质检成功" : "质检失败", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = workbenchService.performQualityCheck(request.getSessionId(), request);
        return ResponseEntity.ok(ApiResponse.success(result ? "质检成功" : "质检失败", result));
```

`CustomerServiceWorkbenchServiceImpl.performQualityCheck`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:46`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CustomerServiceWorkbenchServiceImpl.performQualityCheck），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 16. `GET /api/v1/workbench/sessions/{sessionId}` — 获取会话详情：根据ID获取会话详情

- **接口标识**：`GET /api/v1/workbench/sessions/{sessionId}`（Controller：`CustomerServiceWorkbenchController.getSession`，`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:82`；方法头行 `83`）
- **模块/用途**：`cs`；获取会话详情：根据ID获取会话详情
- **返回类型**：`ResponseEntity<ApiResponse<CustomerServiceSession>>`

**主要调用链**

- `CustomerServiceWorkbenchController.getSession`（`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:83`）
  - `CustomerServiceWorkbenchServiceImpl.getSessionById`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:51`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CustomerServiceWorkbenchController.getSession` → `CustomerServiceWorkbenchServiceImpl.getSessionById` [遗留核心业务]（CustomerServiceWorkbenchController:85）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CustomerServiceWorkbenchServiceImpl.getSessionById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 86 行）：`return ResponseEntity.ok(ApiResponse.success(session));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        CustomerServiceSession session = workbenchService.getSessionById(sessionId);
        return ResponseEntity.ok(ApiResponse.success(session));
```

`CustomerServiceWorkbenchServiceImpl.getSessionById`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:51`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CustomerServiceWorkbenchServiceImpl.getSessionById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 17. `GET /api/v1/workbench/sessions/agent/{agentId}` — 获取客服的会话列表：获取指定客服的所有会话

- **接口标识**：`GET /api/v1/workbench/sessions/agent/{agentId}`（Controller：`CustomerServiceWorkbenchController.getSessionsByAgent`，`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:90`；方法头行 `91`）
- **模块/用途**：`cs`；获取客服的会话列表：获取指定客服的所有会话
- **返回类型**：`ResponseEntity<ApiResponse<List<CustomerServiceSession>>>`

**主要调用链**

- `CustomerServiceWorkbenchController.getSessionsByAgent`（`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:91`）
  - `CustomerServiceWorkbenchServiceImpl.getSessionsByAgent`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:56`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CustomerServiceWorkbenchController.getSessionsByAgent` → `CustomerServiceWorkbenchServiceImpl.getSessionsByAgent` [遗留核心业务]（CustomerServiceWorkbenchController:93）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CustomerServiceWorkbenchServiceImpl.getSessionsByAgent`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 94 行）：`return ResponseEntity.ok(ApiResponse.success(sessions));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CustomerServiceSession> sessions = workbenchService.getSessionsByAgent(agentId);
        return ResponseEntity.ok(ApiResponse.success(sessions));
```

`CustomerServiceWorkbenchServiceImpl.getSessionsByAgent`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:56`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CustomerServiceWorkbenchServiceImpl.getSessionsByAgent），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 18. `GET /api/v1/workbench/sessions/user/{userId}` — 获取用户的会话列表：获取指定用户的所有会话

- **接口标识**：`GET /api/v1/workbench/sessions/user/{userId}`（Controller：`CustomerServiceWorkbenchController.getSessionsByUser`，`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:98`；方法头行 `99`）
- **模块/用途**：`cs`；获取用户的会话列表：获取指定用户的所有会话
- **返回类型**：`ResponseEntity<ApiResponse<List<CustomerServiceSession>>>`

**主要调用链**

- `CustomerServiceWorkbenchController.getSessionsByUser`（`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:99`）
  - `CustomerServiceWorkbenchServiceImpl.getSessionsByUser`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:61`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CustomerServiceWorkbenchController.getSessionsByUser` → `CustomerServiceWorkbenchServiceImpl.getSessionsByUser` [遗留核心业务]（CustomerServiceWorkbenchController:101）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CustomerServiceWorkbenchServiceImpl.getSessionsByUser`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 102 行）：`return ResponseEntity.ok(ApiResponse.success(sessions));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CustomerServiceSession> sessions = workbenchService.getSessionsByUser(userId);
        return ResponseEntity.ok(ApiResponse.success(sessions));
```

`CustomerServiceWorkbenchServiceImpl.getSessionsByUser`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:61`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CustomerServiceWorkbenchServiceImpl.getSessionsByUser），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 19. `GET /api/v1/workbench/sessions/merchant/{merchantId}` — 获取商家的会话列表：获取指定商家的所有会话

- **接口标识**：`GET /api/v1/workbench/sessions/merchant/{merchantId}`（Controller：`CustomerServiceWorkbenchController.getSessionsByMerchant`，`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:106`；方法头行 `107`）
- **模块/用途**：`cs`；获取商家的会话列表：获取指定商家的所有会话
- **返回类型**：`ResponseEntity<ApiResponse<List<CustomerServiceSession>>>`

**主要调用链**

- `CustomerServiceWorkbenchController.getSessionsByMerchant`（`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:107`）
  - `CustomerServiceWorkbenchServiceImpl.getSessionsByMerchant`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:66`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CustomerServiceWorkbenchController.getSessionsByMerchant` → `CustomerServiceWorkbenchServiceImpl.getSessionsByMerchant` [遗留核心业务]（CustomerServiceWorkbenchController:109）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CustomerServiceWorkbenchServiceImpl.getSessionsByMerchant`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 110 行）：`return ResponseEntity.ok(ApiResponse.success(sessions));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CustomerServiceSession> sessions = workbenchService.getSessionsByMerchant(merchantId);
        return ResponseEntity.ok(ApiResponse.success(sessions));
```

`CustomerServiceWorkbenchServiceImpl.getSessionsByMerchant`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:66`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CustomerServiceWorkbenchServiceImpl.getSessionsByMerchant），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 20. `GET /api/v1/workbench/waiting-sessions` — 获取等待中的会话：获取所有等待中的会话列表

- **接口标识**：`GET /api/v1/workbench/waiting-sessions`（Controller：`CustomerServiceWorkbenchController.getWaitingSessions`，`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:114`；方法头行 `115`）
- **模块/用途**：`cs`；获取等待中的会话：获取所有等待中的会话列表
- **返回类型**：`ResponseEntity<ApiResponse<List<CustomerServiceSession>>>`

**主要调用链**

- `CustomerServiceWorkbenchController.getWaitingSessions`（`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:115`）
  - `CustomerServiceWorkbenchServiceImpl.getWaitingSessions`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:71`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CustomerServiceWorkbenchController.getWaitingSessions` → `CustomerServiceWorkbenchServiceImpl.getWaitingSessions` [遗留核心业务]（CustomerServiceWorkbenchController:116）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CustomerServiceWorkbenchServiceImpl.getWaitingSessions`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 117 行）：`return ResponseEntity.ok(ApiResponse.success(sessions));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CustomerServiceSession> sessions = workbenchService.getWaitingSessions();
        return ResponseEntity.ok(ApiResponse.success(sessions));
```

`CustomerServiceWorkbenchServiceImpl.getWaitingSessions`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:71`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CustomerServiceWorkbenchServiceImpl.getWaitingSessions），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 21. `GET /api/v1/workbench/active-count/{agentId}` — 获取活跃会话数量：获取客服当前的活跃会话数量

- **接口标识**：`GET /api/v1/workbench/active-count/{agentId}`（Controller：`CustomerServiceWorkbenchController.getActiveSessionCount`，`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:121`；方法头行 `122`）
- **模块/用途**：`cs`；获取活跃会话数量：获取客服当前的活跃会话数量
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `CustomerServiceWorkbenchController.getActiveSessionCount`（`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:122`）
  - `CustomerServiceWorkbenchServiceImpl.getActiveSessionCount`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:76`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CustomerServiceWorkbenchController.getActiveSessionCount` → `CustomerServiceWorkbenchServiceImpl.getActiveSessionCount` [遗留核心业务]（CustomerServiceWorkbenchController:124）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CustomerServiceWorkbenchServiceImpl.getActiveSessionCount`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 125 行）：`return ResponseEntity.ok(ApiResponse.success(count));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        int count = workbenchService.getActiveSessionCount(agentId);
        return ResponseEntity.ok(ApiResponse.success(count));
```

`CustomerServiceWorkbenchServiceImpl.getActiveSessionCount`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:76`；方法体共 1 行）：

```java
        return 0;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CustomerServiceWorkbenchServiceImpl.getActiveSessionCount），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 22. `GET /api/v1/workbench/statistics/{agentId}` — 获取客服统计：获取客服的工作统计数据

- **接口标识**：`GET /api/v1/workbench/statistics/{agentId}`（Controller：`CustomerServiceWorkbenchController.getAgentStatistics`，`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:129`；方法头行 `130`）
- **模块/用途**：`cs`；获取客服统计：获取客服的工作统计数据
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `CustomerServiceWorkbenchController.getAgentStatistics`（`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:130`）
  - `CustomerServiceWorkbenchServiceImpl.getAgentStatistics`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:81`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CustomerServiceWorkbenchController.getAgentStatistics` → `CustomerServiceWorkbenchServiceImpl.getAgentStatistics` [遗留核心业务]（CustomerServiceWorkbenchController:132）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CustomerServiceWorkbenchServiceImpl.getAgentStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 133 行）：`return ResponseEntity.ok(ApiResponse.success(statistics));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> statistics = workbenchService.getAgentStatistics(agentId);
        return ResponseEntity.ok(ApiResponse.success(statistics));
```

`CustomerServiceWorkbenchServiceImpl.getAgentStatistics`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:81`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CustomerServiceWorkbenchServiceImpl.getAgentStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 23. `POST /api/v1/workbench/close/{sessionId}` — 关闭会话：关闭客服会话

- **接口标识**：`POST /api/v1/workbench/close/{sessionId}`（Controller：`CustomerServiceWorkbenchController.closeSession`，`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:137`；方法头行 `138`）
- **模块/用途**：`cs`；关闭会话：关闭客服会话
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `CustomerServiceWorkbenchController.closeSession`（`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:138`）
  - `CustomerServiceWorkbenchServiceImpl.closeSession`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:86`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CustomerServiceWorkbenchController.closeSession` → `CustomerServiceWorkbenchServiceImpl.closeSession` [遗留核心业务]（CustomerServiceWorkbenchController:142）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CustomerServiceWorkbenchServiceImpl.closeSession`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 143 行）：`return ResponseEntity.ok(ApiResponse.success(result ? "关闭成功" : "关闭失败", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = workbenchService.closeSession(sessionId, solution, operatorId);
        return ResponseEntity.ok(ApiResponse.success(result ? "关闭成功" : "关闭失败", result));
```

`CustomerServiceWorkbenchServiceImpl.closeSession`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:86`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CustomerServiceWorkbenchServiceImpl.closeSession），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 24. `POST /api/v1/workbench/transfer/{sessionId}` — 转接会话：将会话转接给其他客服

- **接口标识**：`POST /api/v1/workbench/transfer/{sessionId}`（Controller：`CustomerServiceWorkbenchController.transferSession`，`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:147`；方法头行 `148`）
- **模块/用途**：`cs`；转接会话：将会话转接给其他客服
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `CustomerServiceWorkbenchController.transferSession`（`src/main/java/com/petshop/controller/CustomerServiceWorkbenchController.java:148`）
  - `CustomerServiceWorkbenchServiceImpl.transferSession`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:91`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CustomerServiceWorkbenchController.transferSession` → `CustomerServiceWorkbenchServiceImpl.transferSession` [遗留核心业务]（CustomerServiceWorkbenchController:153）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CustomerServiceWorkbenchServiceImpl.transferSession`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 154 行）：`return ResponseEntity.ok(ApiResponse.success(result ? "转接成功" : "转接失败", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean result = workbenchService.transferSession(sessionId, targetAgentId, transferReason, operatorId);
        return ResponseEntity.ok(ApiResponse.success(result ? "转接成功" : "转接失败", result));
```

`CustomerServiceWorkbenchServiceImpl.transferSession`（`src/main/java/com/petshop/service/impl/CustomerServiceWorkbenchServiceImpl.java:91`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CustomerServiceWorkbenchServiceImpl.transferSession），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 25. `POST /api/v1/chatbot/chat` — 智能对话：与智能客服进行对话，自动识别意图并返回回复

- **接口标识**：`POST /api/v1/chatbot/chat`（Controller：`ChatbotController.chat`，`src/main/java/com/petshop/controller/api/ChatbotController.java:35`；方法头行 `36`）
- **模块/用途**：`cs`；智能对话：与智能客服进行对话，自动识别意图并返回回复
- **返回类型**：`ResponseEntity<ApiResponse<ChatbotResponse>>`

**主要调用链**

- `ChatbotController.chat`（`src/main/java/com/petshop/controller/api/ChatbotController.java:36`）
  - `ChatbotController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/ChatbotController.java:30`）
  - `ChatbotServiceImpl.chat`（`src/main/java/com/petshop/service/cs/impl/ChatbotServiceImpl.java:35`）
  - `ChatbotServiceImpl.chat`（`src/main/java/com/petshop/service/impl/ChatbotServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ChatbotController.chat` → `ChatbotController.getCurrentUserId` [遗留核心业务]（ChatbotController:41）；`ChatbotController.chat` → `ChatbotServiceImpl.chat` [遗留核心业务]（ChatbotController:47）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ChatbotServiceImpl.chat`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `ChatbotController.chat:38` `request.getUserId() == null` → `request = ChatbotRequest.builder(); .question(request.getQuestion())`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 48 行）：`return ResponseEntity.ok(ApiResponse.success(response));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        if (request.getUserId() == null) {
            request = ChatbotRequest.builder()
                .question(request.getQuestion())
                .userId(getCurrentUserId())
                .sessionId(request.getSessionId())
                .attemptCount(request.getAttemptCount())
                .build();
        }

        ChatbotResponse response = chatbotService.chat(request);
        return ResponseEntity.ok(ApiResponse.success(response));
```

`ChatbotServiceImpl.chat`（`src/main/java/com/petshop/service/cs/impl/ChatbotServiceImpl.java:35`；方法体共 1 行）：

```java
        return null;
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ChatbotController.chat:47 接收者 chatbotService 静态匹配到多个实现类：ChatbotServiceImpl, ChatbotServiceImpl；已全部展开，运行时选择待确认；ChatbotController.chat:47 接收者 chatbotService 静态匹配到多个实现类：ChatbotServiceImpl, ChatbotServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ChatbotServiceImpl.chat），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 26. `POST /api/v1/chatbot/escalate` — 转人工客服：将对话转接给人工客服

- **接口标识**：`POST /api/v1/chatbot/escalate`（Controller：`ChatbotController.escalateToHuman`，`src/main/java/com/petshop/controller/api/ChatbotController.java:52`；方法头行 `53`）
- **模块/用途**：`cs`；转人工客服：将对话转接给人工客服
- **返回类型**：`ResponseEntity<ApiResponse<ChatbotResponse>>`

**主要调用链**

- `ChatbotController.escalateToHuman`（`src/main/java/com/petshop/controller/api/ChatbotController.java:53`）
  - `ChatbotController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/ChatbotController.java:30`）
  - `ChatbotServiceImpl.escalateToHuman`（`src/main/java/com/petshop/service/impl/ChatbotServiceImpl.java:49`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ChatbotController.escalateToHuman` → `ChatbotController.getCurrentUserId` [遗留核心业务]（ChatbotController:55）；`ChatbotController.escalateToHuman` → `ChatbotServiceImpl.escalateToHuman` [遗留核心业务]（ChatbotController:63）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ChatbotServiceImpl.escalateToHuman`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `ChatbotController.escalateToHuman:59` `sessionId == null || sessionId.isEmpty()` → `sessionId = java.util.UUID.randomUUID().toString()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 64 行）：`return ResponseEntity.ok(ApiResponse.success("已为您转接人工客服", response));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId();
        String sessionId = body.get("sessionId");
        String reason = body.get("reason");

        if (sessionId == null || sessionId.isEmpty()) {
            sessionId = java.util.UUID.randomUUID().toString();
        }

        ChatbotResponse response = chatbotService.escalateToHuman(userId, sessionId, reason);
        return ResponseEntity.ok(ApiResponse.success("已为您转接人工客服", response));
```

`ChatbotServiceImpl.escalateToHuman`（`src/main/java/com/petshop/service/impl/ChatbotServiceImpl.java:49`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ChatbotController.escalateToHuman:63 接收者 chatbotService 静态匹配到多个实现类：ChatbotServiceImpl, ChatbotServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ChatbotServiceImpl.escalateToHuman），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 27. `GET /api/v1/chatbot/history` — 获取聊天历史：获取用户的聊天历史记录

- **接口标识**：`GET /api/v1/chatbot/history`（Controller：`ChatbotController.getChatHistory`，`src/main/java/com/petshop/controller/api/ChatbotController.java:68`；方法头行 `69`）
- **模块/用途**：`cs`；获取聊天历史：获取用户的聊天历史记录
- **返回类型**：`ResponseEntity<ApiResponse<List<ChatbotLog>>>`

**主要调用链**

- `ChatbotController.getChatHistory`（`src/main/java/com/petshop/controller/api/ChatbotController.java:69`）
  - `ChatbotController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/ChatbotController.java:30`）
  - `ChatbotServiceImpl.getChatHistory`（`src/main/java/com/petshop/service/impl/ChatbotServiceImpl.java:59`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ChatbotController.getChatHistory` → `ChatbotController.getCurrentUserId` [遗留核心业务]（ChatbotController:71）；`ChatbotController.getChatHistory` → `ChatbotServiceImpl.getChatHistory` [遗留核心业务]（ChatbotController:72）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ChatbotServiceImpl.getChatHistory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 73 行）：`return ResponseEntity.ok(ApiResponse.success(history));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId();
        List<ChatbotLog> history = chatbotService.getChatHistory(userId, sessionId);
        return ResponseEntity.ok(ApiResponse.success(history));
```

`ChatbotServiceImpl.getChatHistory`（`src/main/java/com/petshop/service/impl/ChatbotServiceImpl.java:59`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ChatbotController.getChatHistory:72 接收者 chatbotService 静态匹配到多个实现类：ChatbotServiceImpl, ChatbotServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ChatbotServiceImpl.getChatHistory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 28. `POST /api/v1/chatbot/feedback` — 提交反馈：对智能客服回复进行评价反馈

- **接口标识**：`POST /api/v1/chatbot/feedback`（Controller：`ChatbotController.submitFeedback`，`src/main/java/com/petshop/controller/api/ChatbotController.java:77`；方法头行 `78`）
- **模块/用途**：`cs`；提交反馈：对智能客服回复进行评价反馈
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `ChatbotController.submitFeedback`（`src/main/java/com/petshop/controller/api/ChatbotController.java:78`）
  - `ChatbotServiceImpl.saveFeedback`（`src/main/java/com/petshop/service/impl/ChatbotServiceImpl.java:54`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ChatbotController.submitFeedback` → `ChatbotServiceImpl.saveFeedback` [遗留核心业务]（ChatbotController:84）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ChatbotServiceImpl.saveFeedback`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 85 行）：`return ResponseEntity.ok(ApiResponse.success("感谢您的反馈", true));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long logId = Long.valueOf(body.get("logId").toString());
        String feedback = (String) body.get("feedback");
        Integer rating = body.get("rating") != null ? Integer.valueOf(body.get("rating").toString()) : null;

        chatbotService.saveFeedback(logId, feedback, rating);
        return ResponseEntity.ok(ApiResponse.success("感谢您的反馈", true));
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ChatbotController.submitFeedback:84 接收者 chatbotService 静态匹配到多个实现类：ChatbotServiceImpl, ChatbotServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ChatbotServiceImpl.saveFeedback），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 29. `GET /api/v1/chatbot/suggestions` — 获取意图建议：根据部分输入获取可能的意图建议

- **接口标识**：`GET /api/v1/chatbot/suggestions`（Controller：`ChatbotController.getSuggestions`，`src/main/java/com/petshop/controller/api/ChatbotController.java:89`；方法头行 `90`）
- **模块/用途**：`cs`；获取意图建议：根据部分输入获取可能的意图建议
- **返回类型**：`ResponseEntity<ApiResponse<List<String>>>`

**主要调用链**

- `ChatbotController.getSuggestions`（`src/main/java/com/petshop/controller/api/ChatbotController.java:90`）
  - `ChatbotServiceImpl.getIntentSuggestions`（`src/main/java/com/petshop/service/impl/ChatbotServiceImpl.java:64`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ChatbotController.getSuggestions` → `ChatbotServiceImpl.getIntentSuggestions` [遗留核心业务]（ChatbotController:92）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ChatbotServiceImpl.getIntentSuggestions`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 93 行）：`return ResponseEntity.ok(ApiResponse.success(suggestions));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<String> suggestions = chatbotService.getIntentSuggestions(query);
        return ResponseEntity.ok(ApiResponse.success(suggestions));
```

`ChatbotServiceImpl.getIntentSuggestions`（`src/main/java/com/petshop/service/impl/ChatbotServiceImpl.java:64`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ChatbotController.getSuggestions:92 接收者 chatbotService 静态匹配到多个实现类：ChatbotServiceImpl, ChatbotServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ChatbotServiceImpl.getIntentSuggestions），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 30. `POST /api/v1/chatbot/detect-intent` — 检测意图：检测用户问题的意图类型

- **接口标识**：`POST /api/v1/chatbot/detect-intent`（Controller：`ChatbotController.detectIntent`，`src/main/java/com/petshop/controller/api/ChatbotController.java:97`；方法头行 `98`）
- **模块/用途**：`cs`；检测意图：检测用户问题的意图类型
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `ChatbotController.detectIntent`（`src/main/java/com/petshop/controller/api/ChatbotController.java:98`）
  - `ChatbotServiceImpl.detectIntent`（`src/main/java/com/petshop/service/impl/ChatbotServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ChatbotController.detectIntent` → `ChatbotServiceImpl.detectIntent` [遗留核心业务]（ChatbotController:105）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ChatbotServiceImpl.detectIntent`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `question == null || question.trim().isEmpty()` 时 → `return ResponseEntity.ok(ApiResponse.error(400, "问题不能为空"))`（ChatbotController.detectIntent:101）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ChatbotController.detectIntent:101` `question == null || question.trim().isEmpty()` → `return ResponseEntity.ok(ApiResponse.error(400, "问题不能为空"))`
- **异常触发条件**：
  - `ChatbotController.detectIntent:102` 错误返回：`return ResponseEntity.ok(ApiResponse.error(400, "问题不能为空"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 102 行）：`return ResponseEntity.ok(ApiResponse.error(400, "问题不能为空"));`
  - Controller 返回（第 110 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - 组装/转换：`ChatbotController.detectIntent` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        String question = body.get("question");
        if (question == null || question.trim().isEmpty()) {
            return ResponseEntity.ok(ApiResponse.error(400, "问题不能为空"));
        }

        String intent = chatbotService.detectIntent(question);
        Map<String, Object> result = new HashMap<>();
        result.put("intent", intent);
        result.put("question", question);

        return ResponseEntity.ok(ApiResponse.success(result));
```

`ChatbotServiceImpl.detectIntent`（`src/main/java/com/petshop/service/impl/ChatbotServiceImpl.java:24`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ChatbotController.detectIntent:105 接收者 chatbotService 静态匹配到多个实现类：ChatbotServiceImpl, ChatbotServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ChatbotServiceImpl.detectIntent），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 31. `GET /api/v1/chatbot/stats` — 获取对话统计：获取用户的对话统计数据

- **接口标识**：`GET /api/v1/chatbot/stats`（Controller：`ChatbotController.getChatStats`，`src/main/java/com/petshop/controller/api/ChatbotController.java:114`；方法头行 `115`）
- **模块/用途**：`cs`；获取对话统计：获取用户的对话统计数据
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `ChatbotController.getChatStats`（`src/main/java/com/petshop/controller/api/ChatbotController.java:115`）
  - `ChatbotController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/ChatbotController.java:30`）
  - `ChatbotServiceImpl.getChatHistory`（`src/main/java/com/petshop/service/impl/ChatbotServiceImpl.java:59`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ChatbotController.getChatStats` → `ChatbotController.getCurrentUserId` [遗留核心业务]（ChatbotController:116）；`ChatbotController.getChatStats` → `ChatbotServiceImpl.getChatHistory` [遗留核心业务]（ChatbotController:117）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ChatbotServiceImpl.getChatHistory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 137 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：`ChatbotController.getChatStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId();
        List<ChatbotLog> allLogs = chatbotService.getChatHistory(userId, null);

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalConversations", allLogs.size());
        stats.put("escalatedCount", allLogs.stream().filter(l -> Boolean.TRUE.equals(l.getIsEscalated())).count());

        Map<String, Long> intentCounts = new HashMap<>();
        for (ChatbotLog log : allLogs) {
            String intent = log.getIntent();
            intentCounts.put(intent, intentCounts.getOrDefault(intent, 0L) + 1);
        }
        stats.put("intentDistribution", intentCounts);

        double avgRating = allLogs.stream()
            .filter(l -> l.getFeedbackRating() != null)
            .mapToInt(ChatbotLog::getFeedbackRating)
            .average()
            .orElse(0.0);
        stats.put("averageRating", avgRating);

        return ResponseEntity.ok(ApiResponse.success(stats));
```

`ChatbotServiceImpl.getChatHistory`（`src/main/java/com/petshop/service/impl/ChatbotServiceImpl.java:59`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ChatbotController.getChatStats:117 接收者 chatbotService 静态匹配到多个实现类：ChatbotServiceImpl, ChatbotServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ChatbotServiceImpl.getChatHistory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 32. `POST /api/v1/tickets` — 创建工单

- **接口标识**：`POST /api/v1/tickets`（Controller：`TicketController.createTicket`，`src/main/java/com/petshop/controller/api/TicketController.java:44`；方法头行 `45`）
- **模块/用途**：`cs`；创建工单
- **返回类型**：`ResponseEntity<ApiResponse<Long>>`

**主要调用链**

- `TicketController.createTicket`（`src/main/java/com/petshop/controller/api/TicketController.java:45`）
  - `TicketController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/TicketController.java:31`）
  - `TicketController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/TicketController.java:35`）
  - `TicketController.getCurrentUserName`（`src/main/java/com/petshop/controller/api/TicketController.java:39`）
  - `TicketServiceImpl.createTicket`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`TicketController.createTicket` → `TicketController.getCurrentMerchantId` [遗留核心业务]（TicketController:47）；`TicketController.createTicket` → `TicketController.getCurrentUserId` [遗留核心业务]（TicketController:48）；`TicketController.createTicket` → `TicketController.getCurrentUserName` [遗留核心业务]（TicketController:49）；`TicketController.createTicket` → `TicketServiceImpl.createTicket` [遗留核心业务]（TicketController:51）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`TicketServiceImpl.createTicket`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 52 行）：`return ResponseEntity.ok(ApiResponse.success("创建工单成功", ticketId));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getCurrentMerchantId();
        Long userId = getCurrentUserId();
        String userName = getCurrentUserName();

        Long ticketId = ticketService.createTicket(request, merchantId, userId, userName);
        return ResponseEntity.ok(ApiResponse.success("创建工单成功", ticketId));
```

`TicketServiceImpl.createTicket`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:20`；方法体共 1 行）：

```java
        return 0L;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（TicketServiceImpl.createTicket），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 33. `PUT /api/v1/tickets/{id}/assign` — 分配工单

- **接口标识**：`PUT /api/v1/tickets/{id}/assign`（Controller：`TicketController.assignTicket`，`src/main/java/com/petshop/controller/api/TicketController.java:56`；方法头行 `57`）
- **模块/用途**：`cs`；分配工单
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `TicketController.assignTicket`（`src/main/java/com/petshop/controller/api/TicketController.java:57`）
  - `TicketController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/TicketController.java:35`）
  - `TicketServiceImpl.assignTicket`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:25`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`TicketController.assignTicket` → `TicketController.getCurrentUserId` [遗留核心业务]（TicketController:60）；`TicketController.assignTicket` → `TicketServiceImpl.assignTicket` [遗留核心业务]（TicketController:62）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`TicketServiceImpl.assignTicket`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 63 行）：`return ResponseEntity.ok(ApiResponse.success("分配工单成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId();

        boolean result = ticketService.assignTicket(id, request, userId);
        return ResponseEntity.ok(ApiResponse.success("分配工单成功", result));
```

`TicketServiceImpl.assignTicket`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:25`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（TicketServiceImpl.assignTicket），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 34. `PUT /api/v1/tickets/{id}/status` — 更新工单状态

- **接口标识**：`PUT /api/v1/tickets/{id}/status`（Controller：`TicketController.updateTicketStatus`，`src/main/java/com/petshop/controller/api/TicketController.java:67`；方法头行 `68`）
- **模块/用途**：`cs`；更新工单状态
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `TicketController.updateTicketStatus`（`src/main/java/com/petshop/controller/api/TicketController.java:68`）
  - `TicketController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/TicketController.java:35`）
  - `TicketServiceImpl.updateTicketStatus`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:30`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`TicketController.updateTicketStatus` → `TicketController.getCurrentUserId` [遗留核心业务]（TicketController:71）；`TicketController.updateTicketStatus` → `TicketServiceImpl.updateTicketStatus` [遗留核心业务]（TicketController:79）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`TicketServiceImpl.updateTicketStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `status == null || status.isEmpty()` 时 → `return ResponseEntity.ok(ApiResponse.error(400, "状态不能为空"))`（TicketController.updateTicketStatus:75）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `TicketController.updateTicketStatus:75` `status == null || status.isEmpty()` → `return ResponseEntity.ok(ApiResponse.error(400, "状态不能为空"))`
- **异常触发条件**：
  - `TicketController.updateTicketStatus:76` 错误返回：`return ResponseEntity.ok(ApiResponse.error(400, "状态不能为空"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 76 行）：`return ResponseEntity.ok(ApiResponse.error(400, "状态不能为空"));`
  - Controller 返回（第 80 行）：`return ResponseEntity.ok(ApiResponse.success("更新状态成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId();
        String status = body.get("status");
        String solution = body.get("solution");

        if (status == null || status.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.error(400, "状态不能为空"));
        }

        boolean result = ticketService.updateTicketStatus(id, status, solution, userId);
        return ResponseEntity.ok(ApiResponse.success("更新状态成功", result));
```

`TicketServiceImpl.updateTicketStatus`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:30`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（TicketServiceImpl.updateTicketStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 35. `GET /api/v1/tickets/{id}` — 获取工单详情

- **接口标识**：`GET /api/v1/tickets/{id}`（Controller：`TicketController.getTicketById`，`src/main/java/com/petshop/controller/api/TicketController.java:84`；方法头行 `85`）
- **模块/用途**：`cs`；获取工单详情
- **返回类型**：`ResponseEntity<ApiResponse<Ticket>>`

**主要调用链**

- `TicketController.getTicketById`（`src/main/java/com/petshop/controller/api/TicketController.java:85`）
  - `TicketServiceImpl.getTicketById`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:35`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`TicketController.getTicketById` → `TicketServiceImpl.getTicketById` [遗留核心业务]（TicketController:87）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`TicketServiceImpl.getTicketById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 88 行）：`return ResponseEntity.ok(ApiResponse.success(ticket));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Ticket ticket = ticketService.getTicketById(id);
        return ResponseEntity.ok(ApiResponse.success(ticket));
```

`TicketServiceImpl.getTicketById`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:35`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（TicketServiceImpl.getTicketById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 36. `GET /api/v1/tickets/assignee/{assigneeId}` — 获取分配给我的工单

- **接口标识**：`GET /api/v1/tickets/assignee/{assigneeId}`（Controller：`TicketController.getTicketsByAssignee`，`src/main/java/com/petshop/controller/api/TicketController.java:92`；方法头行 `93`）
- **模块/用途**：`cs`；获取分配给我的工单
- **返回类型**：`ResponseEntity<ApiResponse<List<Ticket>>>`

**主要调用链**

- `TicketController.getTicketsByAssignee`（`src/main/java/com/petshop/controller/api/TicketController.java:93`）
  - `TicketServiceImpl.getTicketsByAssignee`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:40`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`TicketController.getTicketsByAssignee` → `TicketServiceImpl.getTicketsByAssignee` [遗留核心业务]（TicketController:95）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`TicketServiceImpl.getTicketsByAssignee`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 96 行）：`return ResponseEntity.ok(ApiResponse.success(tickets));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<Ticket> tickets = ticketService.getTicketsByAssignee(assigneeId);
        return ResponseEntity.ok(ApiResponse.success(tickets));
```

`TicketServiceImpl.getTicketsByAssignee`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:40`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（TicketServiceImpl.getTicketsByAssignee），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 37. `GET /api/v1/tickets/status/{status}` — 按状态查询工单

- **接口标识**：`GET /api/v1/tickets/status/{status}`（Controller：`TicketController.getTicketsByStatus`，`src/main/java/com/petshop/controller/api/TicketController.java:100`；方法头行 `101`）
- **模块/用途**：`cs`；按状态查询工单
- **返回类型**：`ResponseEntity<ApiResponse<List<Ticket>>>`

**主要调用链**

- `TicketController.getTicketsByStatus`（`src/main/java/com/petshop/controller/api/TicketController.java:101`）
  - `TicketServiceImpl.getTicketsByStatus`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:45`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`TicketController.getTicketsByStatus` → `TicketServiceImpl.getTicketsByStatus` [遗留核心业务]（TicketController:103）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`TicketServiceImpl.getTicketsByStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 104 行）：`return ResponseEntity.ok(ApiResponse.success(tickets));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<Ticket> tickets = ticketService.getTicketsByStatus(status);
        return ResponseEntity.ok(ApiResponse.success(tickets));
```

`TicketServiceImpl.getTicketsByStatus`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:45`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（TicketServiceImpl.getTicketsByStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 38. `GET /api/v1/tickets/merchant` — 获取当前商家的工单列表

- **接口标识**：`GET /api/v1/tickets/merchant`（Controller：`TicketController.getTicketsByMerchant`，`src/main/java/com/petshop/controller/api/TicketController.java:108`；方法头行 `109`）
- **模块/用途**：`cs`；获取当前商家的工单列表
- **返回类型**：`ResponseEntity<ApiResponse<List<Ticket>>>`

**主要调用链**

- `TicketController.getTicketsByMerchant`（`src/main/java/com/petshop/controller/api/TicketController.java:109`）
  - `TicketController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/TicketController.java:31`）
  - `TicketServiceImpl.getTicketsByMerchant`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:50`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`TicketController.getTicketsByMerchant` → `TicketController.getCurrentMerchantId` [遗留核心业务]（TicketController:110）；`TicketController.getTicketsByMerchant` → `TicketServiceImpl.getTicketsByMerchant` [遗留核心业务]（TicketController:111）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`TicketServiceImpl.getTicketsByMerchant`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 112 行）：`return ResponseEntity.ok(ApiResponse.success(tickets));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long merchantId = getCurrentMerchantId();
        List<Ticket> tickets = ticketService.getTicketsByMerchant(merchantId);
        return ResponseEntity.ok(ApiResponse.success(tickets));
```

`TicketServiceImpl.getTicketsByMerchant`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:50`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（TicketServiceImpl.getTicketsByMerchant），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 39. `GET /api/v1/tickets/my` — 获取我创建的工单

- **接口标识**：`GET /api/v1/tickets/my`（Controller：`TicketController.getMyTickets`，`src/main/java/com/petshop/controller/api/TicketController.java:116`；方法头行 `117`）
- **模块/用途**：`cs`；获取我创建的工单
- **返回类型**：`ResponseEntity<ApiResponse<List<Ticket>>>`

**主要调用链**

- `TicketController.getMyTickets`（`src/main/java/com/petshop/controller/api/TicketController.java:117`）
  - `TicketController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/TicketController.java:35`）
  - `TicketServiceImpl.getTicketsByCreator`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:55`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`TicketController.getMyTickets` → `TicketController.getCurrentUserId` [遗留核心业务]（TicketController:118）；`TicketController.getMyTickets` → `TicketServiceImpl.getTicketsByCreator` [遗留核心业务]（TicketController:119）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`TicketServiceImpl.getTicketsByCreator`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 120 行）：`return ResponseEntity.ok(ApiResponse.success(tickets));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId();
        List<Ticket> tickets = ticketService.getTicketsByCreator(userId);
        return ResponseEntity.ok(ApiResponse.success(tickets));
```

`TicketServiceImpl.getTicketsByCreator`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:55`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（TicketServiceImpl.getTicketsByCreator），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 40. `PUT /api/v1/tickets/{id}` — 更新工单

- **接口标识**：`PUT /api/v1/tickets/{id}`（Controller：`TicketController.updateTicket`，`src/main/java/com/petshop/controller/api/TicketController.java:124`；方法头行 `125`）
- **模块/用途**：`cs`；更新工单
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `TicketController.updateTicket`（`src/main/java/com/petshop/controller/api/TicketController.java:125`）
  - `TicketController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/TicketController.java:35`）
  - `TicketServiceImpl.updateTicket`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:60`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`TicketController.updateTicket` → `TicketController.getCurrentUserId` [遗留核心业务]（TicketController:128）；`TicketController.updateTicket` → `TicketServiceImpl.updateTicket` [遗留核心业务]（TicketController:130）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`TicketServiceImpl.updateTicket`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 131 行）：`return ResponseEntity.ok(ApiResponse.success("更新工单成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId();

        boolean result = ticketService.updateTicket(id, request, userId);
        return ResponseEntity.ok(ApiResponse.success("更新工单成功", result));
```

`TicketServiceImpl.updateTicket`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:60`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（TicketServiceImpl.updateTicket），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 41. `DELETE /api/v1/tickets/{id}` — 删除工单

- **接口标识**：`DELETE /api/v1/tickets/{id}`（Controller：`TicketController.deleteTicket`，`src/main/java/com/petshop/controller/api/TicketController.java:135`；方法头行 `136`）
- **模块/用途**：`cs`；删除工单
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `TicketController.deleteTicket`（`src/main/java/com/petshop/controller/api/TicketController.java:136`）
  - `TicketController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/TicketController.java:35`）
  - `TicketServiceImpl.deleteTicket`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:65`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`TicketController.deleteTicket` → `TicketController.getCurrentUserId` [遗留核心业务]（TicketController:138）；`TicketController.deleteTicket` → `TicketServiceImpl.deleteTicket` [遗留核心业务]（TicketController:140）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`TicketServiceImpl.deleteTicket`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 141 行）：`return ResponseEntity.ok(ApiResponse.success("删除工单成功", result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId();

        boolean result = ticketService.deleteTicket(id, userId);
        return ResponseEntity.ok(ApiResponse.success("删除工单成功", result));
```

`TicketServiceImpl.deleteTicket`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:65`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（TicketServiceImpl.deleteTicket），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 42. `GET /api/v1/tickets/stats` — 获取工单统计

- **接口标识**：`GET /api/v1/tickets/stats`（Controller：`TicketController.getTicketStats`，`src/main/java/com/petshop/controller/api/TicketController.java:145`；方法头行 `146`）
- **模块/用途**：`cs`；获取工单统计
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `TicketController.getTicketStats`（`src/main/java/com/petshop/controller/api/TicketController.java:146`）
  - `TicketController.getCurrentUserId`（`src/main/java/com/petshop/controller/api/TicketController.java:35`）
  - `TicketServiceImpl.getActiveTicketCount`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:70`）
  - `TicketServiceImpl.getTicketsByStatus`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:45`）
  - `TicketServiceImpl.getTicketsByStatus`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:45`） — 已展开（见前）
  - `TicketServiceImpl.getTicketsByStatus`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:45`） — 已展开（见前）
  - `TicketServiceImpl.getTicketsByStatus`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:45`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`TicketController.getTicketStats` → `TicketController.getCurrentUserId` [遗留核心业务]（TicketController:147）；`TicketController.getTicketStats` → `TicketServiceImpl.getActiveTicketCount` [遗留核心业务]（TicketController:150）；`TicketController.getTicketStats` → `TicketServiceImpl.getTicketsByStatus` [遗留核心业务]（TicketController:151）；`TicketController.getTicketStats` → `TicketServiceImpl.getTicketsByStatus` [遗留核心业务]（TicketController:152）；`TicketController.getTicketStats` → `TicketServiceImpl.getTicketsByStatus` [遗留核心业务]（TicketController:153）；`TicketController.getTicketStats` → `TicketServiceImpl.getTicketsByStatus` [遗留核心业务]（TicketController:154）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`TicketServiceImpl.getActiveTicketCount`、`TicketServiceImpl.getTicketsByStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 156 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：`TicketController.getTicketStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Long userId = getCurrentUserId();

        Map<String, Object> stats = new HashMap<>();
        stats.put("activeCount", ticketService.getActiveTicketCount(userId));
        stats.put("pendingCount", ticketService.getTicketsByStatus("pending").size());
        stats.put("inProgressCount", ticketService.getTicketsByStatus("in_progress").size());
        stats.put("resolvedCount", ticketService.getTicketsByStatus("resolved").size());
        stats.put("closedCount", ticketService.getTicketsByStatus("closed").size());

        return ResponseEntity.ok(ApiResponse.success(stats));
```

`TicketServiceImpl.getActiveTicketCount`（`src/main/java/com/petshop/service/impl/TicketServiceImpl.java:70`；方法体共 1 行）：

```java
        return 0;
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（TicketServiceImpl.getActiveTicketCount、TicketServiceImpl.getTicketsByStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。