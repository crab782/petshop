# workflow（工作流）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/workflow-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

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
| Controller 数 | 2 |
| 接口数 | 32 |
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
| 1 | `POST /api/v1/approvals` | `ApprovalWorkflowController.createWorkflow` | ApprovalWorkflowController.createWorkflow → ApprovalWorkflowServiceImpl.createWorkflow | — | — | — | 2 |
| 2 | `POST /api/v1/approvals/{id}/approve` | `ApprovalWorkflowController.approve` | ApprovalWorkflowController.approve → ApprovalWorkflowServiceImpl.approve | — | — | — | 2 |
| 3 | `POST /api/v1/approvals/{id}/reject` | `ApprovalWorkflowController.reject` | ApprovalWorkflowController.reject → ApprovalWorkflowServiceImpl.reject | — | — | — | 2 |
| 4 | `GET /api/v1/approvals/{id}` | `ApprovalWorkflowController.getWorkflow` | ApprovalWorkflowController.getWorkflow → ApprovalWorkflowServiceImpl.getWorkflowById | — | — | — | 2 |
| 5 | `GET /api/v1/approvals/pending/{userId}` | `ApprovalWorkflowController.getPendingApprovals` | ApprovalWorkflowController.getPendingApprovals → ApprovalWorkflowServiceImpl.getMyPendingApprovals | — | — | — | 2 |
| 6 | `GET /api/v1/approvals/{id}/history` | `ApprovalWorkflowController.getWorkflowHistory` | ApprovalWorkflowController.getWorkflowHistory → ApprovalWorkflowServiceImpl.getWorkflowHistory | — | — | — | 2 |
| 7 | `GET /api/v1/approvals/my-applications/{userId}` | `ApprovalWorkflowController.getMyApplications` | ApprovalWorkflowController.getMyApplications → ApprovalWorkflowServiceImpl.getMyApplications | — | — | — | 2 |
| 8 | `POST /api/v1/approvals/{id}/withdraw` | `ApprovalWorkflowController.withdraw` | ApprovalWorkflowController.withdraw → ApprovalWorkflowServiceImpl.withdraw | — | — | — | 2 |
| 9 | `GET /api/v1/approvals/pending-count/{userId}` | `ApprovalWorkflowController.getPendingCount` | ApprovalWorkflowController.getPendingCount → ApprovalWorkflowServiceImpl.getPendingCount | — | — | — | 2 |
| 10 | `POST /api/workflow/definitions` | `WorkflowController.deployProcess` | WorkflowController.deployProcess → WorkflowServiceImpl.deployProcess | — | — | — | 1 |
| 11 | `GET /api/workflow/definitions/{id}` | `WorkflowController.getProcessDefinition` | WorkflowController.getProcessDefinition → WorkflowServiceImpl.getProcessDefinition | — | — | — | 1 |
| 12 | `GET /api/workflow/definitions` | `WorkflowController.listProcessDefinitions` | WorkflowController.listProcessDefinitions → WorkflowServiceImpl.listProcessDefinitions | — | — | — | 1 |
| 13 | `POST /api/workflow/definitions/{id}/suspend` | `WorkflowController.suspendProcessDefinition` | WorkflowController.suspendProcessDefinition → WorkflowServiceImpl.suspendProcessDefinition | — | — | — | 1 |
| 14 | `POST /api/workflow/definitions/{id}/activate` | `WorkflowController.activateProcessDefinition` | WorkflowController.activateProcessDefinition → WorkflowServiceImpl.activateProcessDefinition | — | — | — | 1 |
| 15 | `DELETE /api/workflow/definitions/{id}` | `WorkflowController.deleteProcessDefinition` | WorkflowController.deleteProcessDefinition → WorkflowServiceImpl.deleteProcessDefinition | — | — | — | 1 |
| 16 | `GET /api/workflow/definitions/{id}/export` | `WorkflowController.exportProcessDefinition` | WorkflowController.exportProcessDefinition → WorkflowServiceImpl.exportProcessDefinition | — | — | — | 1 |
| 17 | `GET /api/workflow/instances/{processInstanceId}/diagram` | `WorkflowController.getProcessDiagram` | WorkflowController.getProcessDiagram → WorkflowServiceImpl.getProcessDiagram | — | — | — | 1 |
| 18 | `POST /api/workflow/instances` | `WorkflowController.startProcess` | WorkflowController.startProcess → WorkflowServiceImpl.startProcess | — | — | — | 1 |
| 19 | `GET /api/workflow/instances/{processInstanceId}` | `WorkflowController.getProcessInstance` | WorkflowController.getProcessInstance → WorkflowServiceImpl.getProcessInstance | — | — | — | 1 |
| 20 | `GET /api/workflow/instances` | `WorkflowController.listProcessInstances` | WorkflowController.listProcessInstances → WorkflowServiceImpl.listProcessInstances | — | — | — | 1 |
| 21 | `POST /api/workflow/instances/{processInstanceId}/suspend` | `WorkflowController.suspendProcessInstance` | WorkflowController.suspendProcessInstance → WorkflowServiceImpl.suspendProcessInstance | — | — | — | 1 |
| 22 | `POST /api/workflow/instances/{processInstanceId}/activate` | `WorkflowController.activateProcessInstance` | WorkflowController.activateProcessInstance → WorkflowServiceImpl.activateProcessInstance | — | — | — | 1 |
| 23 | `POST /api/workflow/instances/{processInstanceId}/terminate` | `WorkflowController.terminateProcessInstance` | WorkflowController.terminateProcessInstance → WorkflowServiceImpl.terminateProcessInstance | — | — | — | 1 |
| 24 | `GET /api/workflow/tasks/{taskId}` | `WorkflowController.getTask` | WorkflowController.getTask → WorkflowServiceImpl.getTask | — | — | — | 1 |
| 25 | `GET /api/workflow/tasks/my` | `WorkflowController.listMyTasks` | WorkflowController.listMyTasks → WorkflowServiceImpl.listMyTasks | — | — | — | 1 |
| 26 | `POST /api/workflow/tasks/{taskId}/complete` | `WorkflowController.completeTask` | WorkflowController.completeTask → WorkflowServiceImpl.completeTask | — | — | — | 1 |
| 27 | `POST /api/workflow/tasks/{taskId}/claim` | `WorkflowController.claimTask` | WorkflowController.claimTask → WorkflowServiceImpl.claimTask | — | — | — | 1 |
| 28 | `POST /api/workflow/tasks/{taskId}/transfer` | `WorkflowController.transferTask` | WorkflowController.transferTask → WorkflowServiceImpl.transferTask | — | — | — | 1 |
| 29 | `POST /api/workflow/tasks/{taskId}/delegate` | `WorkflowController.delegateTask` | WorkflowController.delegateTask → WorkflowServiceImpl.delegateTask | — | — | — | 1 |
| 30 | `GET /api/workflow/tasks/{taskId}/comments` | `WorkflowController.getTaskComments` | WorkflowController.getTaskComments → WorkflowServiceImpl.getTaskComments | — | — | — | 1 |
| 31 | `POST /api/workflow/tasks/{taskId}/comments` | `WorkflowController.addTaskComment` | WorkflowController.addTaskComment → WorkflowServiceImpl.addTaskComment | — | — | — | 1 |
| 32 | `GET /api/workflow/monitor/{processInstanceId}` | `WorkflowController.getProcessMonitor` | WorkflowController.getProcessMonitor → WorkflowServiceImpl.getProcessMonitor | — | — | — | 1 |

## 4. 逐接口调用链明细

### 1. `POST /api/v1/approvals` — 创建审批流程：创建新的审批流程

- **接口标识**：`POST /api/v1/approvals`（Controller：`ApprovalWorkflowController.createWorkflow`，`src/main/java/com/petshop/controller/ApprovalWorkflowController.java:30`；方法头行 `31`）
- **模块/用途**：`workflow`；创建审批流程：创建新的审批流程
- **返回类型**：`ResponseEntity<ApiResponse<ApprovalWorkflow>>`

**主要调用链**

- `ApprovalWorkflowController.createWorkflow`（`src/main/java/com/petshop/controller/ApprovalWorkflowController.java:31`）
  - `ApprovalWorkflowServiceImpl.createWorkflow`（`src/main/java/com/petshop/service/impl/ApprovalWorkflowServiceImpl.java:15`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ApprovalWorkflowController.createWorkflow` → `ApprovalWorkflowServiceImpl.createWorkflow` [遗留核心业务]（ApprovalWorkflowController:34）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApprovalWorkflowServiceImpl.createWorkflow`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ApprovalWorkflowController.createWorkflow:37` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "创建审批流程失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 35 行）：`return ResponseEntity.ok(ApiResponse.success("审批流程创建成功", workflow));`
  - Controller 返回（第 37 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "创建审批流程失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ApprovalWorkflow workflow = approvalWorkflowService.createWorkflow(request);
            return ResponseEntity.ok(ApiResponse.success("审批流程创建成功", workflow));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "创建审批流程失败：" + e.getMessage()));
        }
```

`ApprovalWorkflowServiceImpl.createWorkflow`（`src/main/java/com/petshop/service/impl/ApprovalWorkflowServiceImpl.java:15`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ApprovalWorkflowController.createWorkflow:34 接收者 approvalWorkflowService 静态匹配到多个实现类：ApprovalWorkflowServiceImpl, ApprovalWorkflowServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ApprovalWorkflowServiceImpl.createWorkflow），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 2. `POST /api/v1/approvals/{id}/approve` — 审批通过：审批人通过当前审批节点

- **接口标识**：`POST /api/v1/approvals/{id}/approve`（Controller：`ApprovalWorkflowController.approve`，`src/main/java/com/petshop/controller/ApprovalWorkflowController.java:43`；方法头行 `44`）
- **模块/用途**：`workflow`；审批通过：审批人通过当前审批节点
- **返回类型**：`ResponseEntity<ApiResponse<ApprovalWorkflow>>`

**主要调用链**

- `ApprovalWorkflowController.approve`（`src/main/java/com/petshop/controller/ApprovalWorkflowController.java:44`）
  - `ApprovalWorkflowServiceImpl.approve`（`src/main/java/com/petshop/service/impl/ApprovalWorkflowServiceImpl.java:18`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ApprovalWorkflowController.approve` → `ApprovalWorkflowServiceImpl.approve` [遗留核心业务]（ApprovalWorkflowController:48）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApprovalWorkflowServiceImpl.approve`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ApprovalWorkflowController.approve:51` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "审批操作失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 49 行）：`return ResponseEntity.ok(ApiResponse.success("审批通过", workflow));`
  - Controller 返回（第 51 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "审批操作失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ApprovalWorkflow workflow = approvalWorkflowService.approve(id, request);
            return ResponseEntity.ok(ApiResponse.success("审批通过", workflow));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "审批操作失败：" + e.getMessage()));
        }
```

`ApprovalWorkflowServiceImpl.approve`（`src/main/java/com/petshop/service/impl/ApprovalWorkflowServiceImpl.java:18`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ApprovalWorkflowController.approve:48 接收者 approvalWorkflowService 静态匹配到多个实现类：ApprovalWorkflowServiceImpl, ApprovalWorkflowServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ApprovalWorkflowServiceImpl.approve），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 3. `POST /api/v1/approvals/{id}/reject` — 审批拒绝：审批人拒绝当前审批申请

- **接口标识**：`POST /api/v1/approvals/{id}/reject`（Controller：`ApprovalWorkflowController.reject`，`src/main/java/com/petshop/controller/ApprovalWorkflowController.java:57`；方法头行 `58`）
- **模块/用途**：`workflow`；审批拒绝：审批人拒绝当前审批申请
- **返回类型**：`ResponseEntity<ApiResponse<ApprovalWorkflow>>`

**主要调用链**

- `ApprovalWorkflowController.reject`（`src/main/java/com/petshop/controller/ApprovalWorkflowController.java:58`）
  - `ApprovalWorkflowServiceImpl.reject`（`src/main/java/com/petshop/service/impl/ApprovalWorkflowServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ApprovalWorkflowController.reject` → `ApprovalWorkflowServiceImpl.reject` [遗留核心业务]（ApprovalWorkflowController:62）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApprovalWorkflowServiceImpl.reject`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ApprovalWorkflowController.reject:65` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "审批操作失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 63 行）：`return ResponseEntity.ok(ApiResponse.success("审批已拒绝", workflow));`
  - Controller 返回（第 65 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "审批操作失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ApprovalWorkflow workflow = approvalWorkflowService.reject(id, request);
            return ResponseEntity.ok(ApiResponse.success("审批已拒绝", workflow));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "审批操作失败：" + e.getMessage()));
        }
```

`ApprovalWorkflowServiceImpl.reject`（`src/main/java/com/petshop/service/impl/ApprovalWorkflowServiceImpl.java:21`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ApprovalWorkflowController.reject:62 接收者 approvalWorkflowService 静态匹配到多个实现类：ApprovalWorkflowServiceImpl, ApprovalWorkflowServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ApprovalWorkflowServiceImpl.reject），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 4. `GET /api/v1/approvals/{id}` — 获取审批详情：根据ID获取审批流程详细信息

- **接口标识**：`GET /api/v1/approvals/{id}`（Controller：`ApprovalWorkflowController.getWorkflow`，`src/main/java/com/petshop/controller/ApprovalWorkflowController.java:71`；方法头行 `72`）
- **模块/用途**：`workflow`；获取审批详情：根据ID获取审批流程详细信息
- **返回类型**：`ResponseEntity<ApiResponse<ApprovalWorkflow>>`

**主要调用链**

- `ApprovalWorkflowController.getWorkflow`（`src/main/java/com/petshop/controller/ApprovalWorkflowController.java:72`）
  - `ApprovalWorkflowServiceImpl.getWorkflowById`（`src/main/java/com/petshop/service/impl/ApprovalWorkflowServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ApprovalWorkflowController.getWorkflow` → `ApprovalWorkflowServiceImpl.getWorkflowById` [遗留核心业务]（ApprovalWorkflowController:75）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApprovalWorkflowServiceImpl.getWorkflowById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ApprovalWorkflowController.getWorkflow:78` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取审批详情失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 76 行）：`return ResponseEntity.ok(ApiResponse.success(workflow));`
  - Controller 返回（第 78 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取审批详情失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ApprovalWorkflow workflow = approvalWorkflowService.getWorkflowById(id);
            return ResponseEntity.ok(ApiResponse.success(workflow));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取审批详情失败：" + e.getMessage()));
        }
```

`ApprovalWorkflowServiceImpl.getWorkflowById`（`src/main/java/com/petshop/service/impl/ApprovalWorkflowServiceImpl.java:24`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ApprovalWorkflowController.getWorkflow:75 接收者 approvalWorkflowService 静态匹配到多个实现类：ApprovalWorkflowServiceImpl, ApprovalWorkflowServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ApprovalWorkflowServiceImpl.getWorkflowById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 5. `GET /api/v1/approvals/pending/{userId}` — 获取待审批列表：获取当前用户的待审批列表

- **接口标识**：`GET /api/v1/approvals/pending/{userId}`（Controller：`ApprovalWorkflowController.getPendingApprovals`，`src/main/java/com/petshop/controller/ApprovalWorkflowController.java:84`；方法头行 `85`）
- **模块/用途**：`workflow`；获取待审批列表：获取当前用户的待审批列表
- **返回类型**：`ResponseEntity<ApiResponse<List<ApprovalWorkflow>>>`

**主要调用链**

- `ApprovalWorkflowController.getPendingApprovals`（`src/main/java/com/petshop/controller/ApprovalWorkflowController.java:85`）
  - `ApprovalWorkflowServiceImpl.getMyPendingApprovals`（`src/main/java/com/petshop/service/impl/ApprovalWorkflowServiceImpl.java:27`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ApprovalWorkflowController.getPendingApprovals` → `ApprovalWorkflowServiceImpl.getMyPendingApprovals` [遗留核心业务]（ApprovalWorkflowController:88）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApprovalWorkflowServiceImpl.getMyPendingApprovals`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ApprovalWorkflowController.getPendingApprovals:91` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取待审批列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 89 行）：`return ResponseEntity.ok(ApiResponse.success(workflows));`
  - Controller 返回（第 91 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取待审批列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<ApprovalWorkflow> workflows = approvalWorkflowService.getMyPendingApprovals(userId);
            return ResponseEntity.ok(ApiResponse.success(workflows));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取待审批列表失败：" + e.getMessage()));
        }
```

`ApprovalWorkflowServiceImpl.getMyPendingApprovals`（`src/main/java/com/petshop/service/impl/ApprovalWorkflowServiceImpl.java:27`；方法体共 1 行）：

```java
 return List.of();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ApprovalWorkflowController.getPendingApprovals:88 接收者 approvalWorkflowService 静态匹配到多个实现类：ApprovalWorkflowServiceImpl, ApprovalWorkflowServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ApprovalWorkflowServiceImpl.getMyPendingApprovals），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 6. `GET /api/v1/approvals/{id}/history` — 获取审批历史：获取指定审批流程的操作历史记录

- **接口标识**：`GET /api/v1/approvals/{id}/history`（Controller：`ApprovalWorkflowController.getWorkflowHistory`，`src/main/java/com/petshop/controller/ApprovalWorkflowController.java:97`；方法头行 `98`）
- **模块/用途**：`workflow`；获取审批历史：获取指定审批流程的操作历史记录
- **返回类型**：`ResponseEntity<ApiResponse<List<ApprovalHistory>>>`

**主要调用链**

- `ApprovalWorkflowController.getWorkflowHistory`（`src/main/java/com/petshop/controller/ApprovalWorkflowController.java:98`）
  - `ApprovalWorkflowServiceImpl.getWorkflowHistory`（`src/main/java/com/petshop/service/impl/ApprovalWorkflowServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ApprovalWorkflowController.getWorkflowHistory` → `ApprovalWorkflowServiceImpl.getWorkflowHistory` [遗留核心业务]（ApprovalWorkflowController:101）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApprovalWorkflowServiceImpl.getWorkflowHistory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ApprovalWorkflowController.getWorkflowHistory:104` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取审批历史失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 102 行）：`return ResponseEntity.ok(ApiResponse.success(history));`
  - Controller 返回（第 104 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取审批历史失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<ApprovalHistory> history = approvalWorkflowService.getWorkflowHistory(id);
            return ResponseEntity.ok(ApiResponse.success(history));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取审批历史失败：" + e.getMessage()));
        }
```

`ApprovalWorkflowServiceImpl.getWorkflowHistory`（`src/main/java/com/petshop/service/impl/ApprovalWorkflowServiceImpl.java:33`；方法体共 1 行）：

```java
 return List.of();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ApprovalWorkflowController.getWorkflowHistory:101 接收者 approvalWorkflowService 静态匹配到多个实现类：ApprovalWorkflowServiceImpl, ApprovalWorkflowServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ApprovalWorkflowServiceImpl.getWorkflowHistory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 7. `GET /api/v1/approvals/my-applications/{userId}` — 获取我的申请列表：获取当前用户提交的审批申请列表

- **接口标识**：`GET /api/v1/approvals/my-applications/{userId}`（Controller：`ApprovalWorkflowController.getMyApplications`，`src/main/java/com/petshop/controller/ApprovalWorkflowController.java:110`；方法头行 `111`）
- **模块/用途**：`workflow`；获取我的申请列表：获取当前用户提交的审批申请列表
- **返回类型**：`ResponseEntity<ApiResponse<List<ApprovalWorkflow>>>`

**主要调用链**

- `ApprovalWorkflowController.getMyApplications`（`src/main/java/com/petshop/controller/ApprovalWorkflowController.java:111`）
  - `ApprovalWorkflowServiceImpl.getMyApplications`（`src/main/java/com/petshop/service/impl/ApprovalWorkflowServiceImpl.java:30`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ApprovalWorkflowController.getMyApplications` → `ApprovalWorkflowServiceImpl.getMyApplications` [遗留核心业务]（ApprovalWorkflowController:114）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApprovalWorkflowServiceImpl.getMyApplications`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ApprovalWorkflowController.getMyApplications:117` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取申请列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 115 行）：`return ResponseEntity.ok(ApiResponse.success(workflows));`
  - Controller 返回（第 117 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取申请列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<ApprovalWorkflow> workflows = approvalWorkflowService.getMyApplications(userId);
            return ResponseEntity.ok(ApiResponse.success(workflows));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取申请列表失败：" + e.getMessage()));
        }
```

`ApprovalWorkflowServiceImpl.getMyApplications`（`src/main/java/com/petshop/service/impl/ApprovalWorkflowServiceImpl.java:30`；方法体共 1 行）：

```java
 return List.of();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ApprovalWorkflowController.getMyApplications:114 接收者 approvalWorkflowService 静态匹配到多个实现类：ApprovalWorkflowServiceImpl, ApprovalWorkflowServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ApprovalWorkflowServiceImpl.getMyApplications），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 8. `POST /api/v1/approvals/{id}/withdraw` — 撤回审批：申请人撤回审批申请

- **接口标识**：`POST /api/v1/approvals/{id}/withdraw`（Controller：`ApprovalWorkflowController.withdraw`，`src/main/java/com/petshop/controller/ApprovalWorkflowController.java:123`；方法头行 `124`）
- **模块/用途**：`workflow`；撤回审批：申请人撤回审批申请
- **返回类型**：`ResponseEntity<ApiResponse<ApprovalWorkflow>>`

**主要调用链**

- `ApprovalWorkflowController.withdraw`（`src/main/java/com/petshop/controller/ApprovalWorkflowController.java:124`）
  - `ApprovalWorkflowServiceImpl.withdraw`（`src/main/java/com/petshop/service/impl/ApprovalWorkflowServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ApprovalWorkflowController.withdraw` → `ApprovalWorkflowServiceImpl.withdraw` [遗留核心业务]（ApprovalWorkflowController:128）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApprovalWorkflowServiceImpl.withdraw`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ApprovalWorkflowController.withdraw:131` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "撤回审批失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 129 行）：`return ResponseEntity.ok(ApiResponse.success("审批已撤回", workflow));`
  - Controller 返回（第 131 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "撤回审批失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ApprovalWorkflow workflow = approvalWorkflowService.withdraw(id, userId);
            return ResponseEntity.ok(ApiResponse.success("审批已撤回", workflow));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "撤回审批失败：" + e.getMessage()));
        }
```

`ApprovalWorkflowServiceImpl.withdraw`（`src/main/java/com/petshop/service/impl/ApprovalWorkflowServiceImpl.java:39`；方法体共 1 行）：

```java
 return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ApprovalWorkflowController.withdraw:128 接收者 approvalWorkflowService 静态匹配到多个实现类：ApprovalWorkflowServiceImpl, ApprovalWorkflowServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ApprovalWorkflowServiceImpl.withdraw），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 9. `GET /api/v1/approvals/pending-count/{userId}` — 获取待审批数量：获取当前用户的待审批数量

- **接口标识**：`GET /api/v1/approvals/pending-count/{userId}`（Controller：`ApprovalWorkflowController.getPendingCount`，`src/main/java/com/petshop/controller/ApprovalWorkflowController.java:137`；方法头行 `138`）
- **模块/用途**：`workflow`；获取待审批数量：获取当前用户的待审批数量
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `ApprovalWorkflowController.getPendingCount`（`src/main/java/com/petshop/controller/ApprovalWorkflowController.java:138`）
  - `ApprovalWorkflowServiceImpl.getPendingCount`（`src/main/java/com/petshop/service/impl/ApprovalWorkflowServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ApprovalWorkflowController.getPendingCount` → `ApprovalWorkflowServiceImpl.getPendingCount` [遗留核心业务]（ApprovalWorkflowController:141）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApprovalWorkflowServiceImpl.getPendingCount`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ApprovalWorkflowController.getPendingCount:144` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取待审批数量失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 142 行）：`return ResponseEntity.ok(ApiResponse.success(count));`
  - Controller 返回（第 144 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取待审批数量失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            int count = approvalWorkflowService.getPendingCount(userId);
            return ResponseEntity.ok(ApiResponse.success(count));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取待审批数量失败：" + e.getMessage()));
        }
```

`ApprovalWorkflowServiceImpl.getPendingCount`（`src/main/java/com/petshop/service/impl/ApprovalWorkflowServiceImpl.java:36`；方法体共 1 行）：

```java
 return 0;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ApprovalWorkflowController.getPendingCount:141 接收者 approvalWorkflowService 静态匹配到多个实现类：ApprovalWorkflowServiceImpl, ApprovalWorkflowServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ApprovalWorkflowServiceImpl.getPendingCount），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 10. `POST /api/workflow/definitions` — 部署流程定义

- **接口标识**：`POST /api/workflow/definitions`（Controller：`WorkflowController.deployProcess`，`src/main/java/com/petshop/controller/api/WorkflowController.java:29`；方法头行 `30`）
- **模块/用途**：`workflow`；部署流程定义
- **返回类型**：`ApiResponse<ProcessDefinitionDTO>`

**主要调用链**

- `WorkflowController.deployProcess`（`src/main/java/com/petshop/controller/api/WorkflowController.java:30`）
  - `WorkflowServiceImpl.deployProcess`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:13`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WorkflowServiceImpl.deployProcess`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；request: @Valid。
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
  - Controller 返回（第 32 行）：`return ApiResponse.success("attachment;`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ProcessDefinitionDTO result = workflowService.deployProcess(request);
        return ApiResponse.success("attachment; filename=process.bpmn20.xml", result);
```

`WorkflowServiceImpl.deployProcess`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:13`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WorkflowServiceImpl.deployProcess），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 11. `GET /api/workflow/definitions/{id}` — 获取流程定义详情

- **接口标识**：`GET /api/workflow/definitions/{id}`（Controller：`WorkflowController.getProcessDefinition`，`src/main/java/com/petshop/controller/api/WorkflowController.java:36`；方法头行 `37`）
- **模块/用途**：`workflow`；获取流程定义详情
- **返回类型**：`ApiResponse<ProcessDefinitionDTO>`

**主要调用链**

- `WorkflowController.getProcessDefinition`（`src/main/java/com/petshop/controller/api/WorkflowController.java:37`）
  - `WorkflowServiceImpl.getProcessDefinition`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:18`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WorkflowServiceImpl.getProcessDefinition`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 39 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ProcessDefinitionDTO result = workflowService.getProcessDefinition(id);
        return ApiResponse.success(result);
```

`WorkflowServiceImpl.getProcessDefinition`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:18`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WorkflowServiceImpl.getProcessDefinition），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 12. `GET /api/workflow/definitions` — 查询流程定义列表

- **接口标识**：`GET /api/workflow/definitions`（Controller：`WorkflowController.listProcessDefinitions`，`src/main/java/com/petshop/controller/api/WorkflowController.java:43`；方法头行 `44`）
- **模块/用途**：`workflow`；查询流程定义列表
- **返回类型**：`ApiResponse<List<ProcessDefinitionDTO>>`

**主要调用链**

- `WorkflowController.listProcessDefinitions`（`src/main/java/com/petshop/controller/api/WorkflowController.java:44`）
  - `WorkflowServiceImpl.listProcessDefinitions`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:23`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WorkflowServiceImpl.listProcessDefinitions`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 47 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<ProcessDefinitionDTO> result = workflowService.listProcessDefinitions(category);
        return ApiResponse.success(result);
```

`WorkflowServiceImpl.listProcessDefinitions`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:23`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WorkflowServiceImpl.listProcessDefinitions），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 13. `POST /api/workflow/definitions/{id}/suspend` — 挂起流程定义

- **接口标识**：`POST /api/workflow/definitions/{id}/suspend`（Controller：`WorkflowController.suspendProcessDefinition`，`src/main/java/com/petshop/controller/api/WorkflowController.java:51`；方法头行 `52`）
- **模块/用途**：`workflow`；挂起流程定义
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `WorkflowController.suspendProcessDefinition`（`src/main/java/com/petshop/controller/api/WorkflowController.java:52`）
  - `WorkflowServiceImpl.suspendProcessDefinition`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WorkflowServiceImpl.suspendProcessDefinition`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 54 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        workflowService.suspendProcessDefinition(id);
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WorkflowServiceImpl.suspendProcessDefinition），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 14. `POST /api/workflow/definitions/{id}/activate` — 激活流程定义

- **接口标识**：`POST /api/workflow/definitions/{id}/activate`（Controller：`WorkflowController.activateProcessDefinition`，`src/main/java/com/petshop/controller/api/WorkflowController.java:58`；方法头行 `59`）
- **模块/用途**：`workflow`；激活流程定义
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `WorkflowController.activateProcessDefinition`（`src/main/java/com/petshop/controller/api/WorkflowController.java:59`）
  - `WorkflowServiceImpl.activateProcessDefinition`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WorkflowServiceImpl.activateProcessDefinition`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 61 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        workflowService.activateProcessDefinition(id);
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WorkflowServiceImpl.activateProcessDefinition），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 15. `DELETE /api/workflow/definitions/{id}` — 删除流程定义

- **接口标识**：`DELETE /api/workflow/definitions/{id}`（Controller：`WorkflowController.deleteProcessDefinition`，`src/main/java/com/petshop/controller/api/WorkflowController.java:65`；方法头行 `66`）
- **模块/用途**：`workflow`；删除流程定义
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `WorkflowController.deleteProcessDefinition`（`src/main/java/com/petshop/controller/api/WorkflowController.java:66`）
  - `WorkflowServiceImpl.deleteProcessDefinition`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:38`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WorkflowServiceImpl.deleteProcessDefinition`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 68 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        workflowService.deleteProcessDefinition(id);
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WorkflowServiceImpl.deleteProcessDefinition），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 16. `GET /api/workflow/definitions/{id}/export` — 导出流程定义

- **接口标识**：`GET /api/workflow/definitions/{id}/export`（Controller：`WorkflowController.exportProcessDefinition`，`src/main/java/com/petshop/controller/api/WorkflowController.java:72`；方法头行 `73`）
- **模块/用途**：`workflow`；导出流程定义
- **返回类型**：`ResponseEntity<String>`

**主要调用链**

- `WorkflowController.exportProcessDefinition`（`src/main/java/com/petshop/controller/api/WorkflowController.java:73`）
  - `WorkflowServiceImpl.exportProcessDefinition`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:43`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WorkflowServiceImpl.exportProcessDefinition`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 75 行）：`return ResponseEntity.ok() .header(HttpHeaders.CONTENT_DISPOSITION) .contentType(MediaType.APPLICATION_XML) .body(bpmnXml);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        String bpmnXml = workflowService.exportProcessDefinition(id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION)
                .contentType(MediaType.APPLICATION_XML)
                .body(bpmnXml);
```

`WorkflowServiceImpl.exportProcessDefinition`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:43`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WorkflowServiceImpl.exportProcessDefinition），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 17. `GET /api/workflow/instances/{processInstanceId}/diagram` — 获取流程图

- **接口标识**：`GET /api/workflow/instances/{processInstanceId}/diagram`（Controller：`WorkflowController.getProcessDiagram`，`src/main/java/com/petshop/controller/api/WorkflowController.java:82`；方法头行 `83`）
- **模块/用途**：`workflow`；获取流程图
- **返回类型**：`ResponseEntity<byte[]>`

**主要调用链**

- `WorkflowController.getProcessDiagram`（`src/main/java/com/petshop/controller/api/WorkflowController.java:83`）
  - `WorkflowServiceImpl.getProcessDiagram`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:48`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WorkflowServiceImpl.getProcessDiagram`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 85 行）：`return ResponseEntity.ok() .contentType(MediaType.IMAGE_PNG) .body(diagram);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        byte[] diagram = workflowService.getProcessDiagram(processInstanceId);
        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_PNG)
                .body(diagram);
```

`WorkflowServiceImpl.getProcessDiagram`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:48`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WorkflowServiceImpl.getProcessDiagram），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 18. `POST /api/workflow/instances` — 启动流程实例

- **接口标识**：`POST /api/workflow/instances`（Controller：`WorkflowController.startProcess`，`src/main/java/com/petshop/controller/api/WorkflowController.java:91`；方法头行 `92`）
- **模块/用途**：`workflow`；启动流程实例
- **返回类型**：`ApiResponse<ProcessInstanceDTO>`

**主要调用链**

- `WorkflowController.startProcess`（`src/main/java/com/petshop/controller/api/WorkflowController.java:92`）
  - `WorkflowServiceImpl.startProcess`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:53`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WorkflowServiceImpl.startProcess`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；request: @Valid。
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
  - Controller 返回（第 95 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ProcessInstanceDTO result = workflowService.startProcess(request);
        return ApiResponse.success(result);
```

`WorkflowServiceImpl.startProcess`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:53`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WorkflowServiceImpl.startProcess），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 19. `GET /api/workflow/instances/{processInstanceId}` — 获取流程实例详情

- **接口标识**：`GET /api/workflow/instances/{processInstanceId}`（Controller：`WorkflowController.getProcessInstance`，`src/main/java/com/petshop/controller/api/WorkflowController.java:99`；方法头行 `100`）
- **模块/用途**：`workflow`；获取流程实例详情
- **返回类型**：`ApiResponse<ProcessInstanceDTO>`

**主要调用链**

- `WorkflowController.getProcessInstance`（`src/main/java/com/petshop/controller/api/WorkflowController.java:100`）
  - `WorkflowServiceImpl.getProcessInstance`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:58`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WorkflowServiceImpl.getProcessInstance`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 102 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ProcessInstanceDTO result = workflowService.getProcessInstance(processInstanceId);
        return ApiResponse.success(result);
```

`WorkflowServiceImpl.getProcessInstance`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:58`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WorkflowServiceImpl.getProcessInstance），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 20. `GET /api/workflow/instances` — 查询流程实例列表

- **接口标识**：`GET /api/workflow/instances`（Controller：`WorkflowController.listProcessInstances`，`src/main/java/com/petshop/controller/api/WorkflowController.java:106`；方法头行 `107`）
- **模块/用途**：`workflow`；查询流程实例列表
- **返回类型**：`ApiResponse<PageResult<ProcessInstanceDTO>>`

**主要调用链**

- `WorkflowController.listProcessInstances`（`src/main/java/com/petshop/controller/api/WorkflowController.java:107`）
  - `WorkflowServiceImpl.listProcessInstances`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:63`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WorkflowServiceImpl.listProcessInstances`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 112 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        PageResult<ProcessInstanceDTO> result = workflowService.listProcessInstances(status, page, size);
        return ApiResponse.success(result);
```

`WorkflowServiceImpl.listProcessInstances`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:63`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WorkflowServiceImpl.listProcessInstances），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 21. `POST /api/workflow/instances/{processInstanceId}/suspend` — 挂起流程实例

- **接口标识**：`POST /api/workflow/instances/{processInstanceId}/suspend`（Controller：`WorkflowController.suspendProcessInstance`，`src/main/java/com/petshop/controller/api/WorkflowController.java:116`；方法头行 `117`）
- **模块/用途**：`workflow`；挂起流程实例
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `WorkflowController.suspendProcessInstance`（`src/main/java/com/petshop/controller/api/WorkflowController.java:117`）
  - `WorkflowServiceImpl.suspendProcessInstance`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:68`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WorkflowServiceImpl.suspendProcessInstance`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 119 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        workflowService.suspendProcessInstance(processInstanceId);
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WorkflowServiceImpl.suspendProcessInstance），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 22. `POST /api/workflow/instances/{processInstanceId}/activate` — 激活流程实例

- **接口标识**：`POST /api/workflow/instances/{processInstanceId}/activate`（Controller：`WorkflowController.activateProcessInstance`，`src/main/java/com/petshop/controller/api/WorkflowController.java:123`；方法头行 `124`）
- **模块/用途**：`workflow`；激活流程实例
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `WorkflowController.activateProcessInstance`（`src/main/java/com/petshop/controller/api/WorkflowController.java:124`）
  - `WorkflowServiceImpl.activateProcessInstance`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:73`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WorkflowServiceImpl.activateProcessInstance`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 126 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        workflowService.activateProcessInstance(processInstanceId);
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WorkflowServiceImpl.activateProcessInstance），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 23. `POST /api/workflow/instances/{processInstanceId}/terminate` — 终止流程实例

- **接口标识**：`POST /api/workflow/instances/{processInstanceId}/terminate`（Controller：`WorkflowController.terminateProcessInstance`，`src/main/java/com/petshop/controller/api/WorkflowController.java:130`；方法头行 `131`）
- **模块/用途**：`workflow`；终止流程实例
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `WorkflowController.terminateProcessInstance`（`src/main/java/com/petshop/controller/api/WorkflowController.java:131`）
  - `WorkflowServiceImpl.terminateProcessInstance`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:78`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WorkflowServiceImpl.terminateProcessInstance`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 135 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        workflowService.terminateProcessInstance(processInstanceId, reason);
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WorkflowServiceImpl.terminateProcessInstance），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 24. `GET /api/workflow/tasks/{taskId}` — 获取任务详情

- **接口标识**：`GET /api/workflow/tasks/{taskId}`（Controller：`WorkflowController.getTask`，`src/main/java/com/petshop/controller/api/WorkflowController.java:139`；方法头行 `140`）
- **模块/用途**：`workflow`；获取任务详情
- **返回类型**：`ApiResponse<TaskDTO>`

**主要调用链**

- `WorkflowController.getTask`（`src/main/java/com/petshop/controller/api/WorkflowController.java:140`）
  - `WorkflowServiceImpl.getTask`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:83`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WorkflowServiceImpl.getTask`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 142 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        TaskDTO result = workflowService.getTask(taskId);
        return ApiResponse.success(result);
```

`WorkflowServiceImpl.getTask`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:83`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WorkflowServiceImpl.getTask），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 25. `GET /api/workflow/tasks/my` — 查询我的任务列表

- **接口标识**：`GET /api/workflow/tasks/my`（Controller：`WorkflowController.listMyTasks`，`src/main/java/com/petshop/controller/api/WorkflowController.java:146`；方法头行 `147`）
- **模块/用途**：`workflow`；查询我的任务列表
- **返回类型**：`ApiResponse<PageResult<TaskDTO>>`

**主要调用链**

- `WorkflowController.listMyTasks`（`src/main/java/com/petshop/controller/api/WorkflowController.java:147`）
  - `WorkflowServiceImpl.listMyTasks`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:88`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WorkflowServiceImpl.listMyTasks`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 154 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        String userId = userDetails.getUsername();
        PageResult<TaskDTO> result = workflowService.listMyTasks(userId, status, page, size);
        return ApiResponse.success(result);
```

`WorkflowServiceImpl.listMyTasks`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:88`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WorkflowServiceImpl.listMyTasks），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 26. `POST /api/workflow/tasks/{taskId}/complete` — 完成任务

- **接口标识**：`POST /api/workflow/tasks/{taskId}/complete`（Controller：`WorkflowController.completeTask`，`src/main/java/com/petshop/controller/api/WorkflowController.java:158`；方法头行 `159`）
- **模块/用途**：`workflow`；完成任务
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `WorkflowController.completeTask`（`src/main/java/com/petshop/controller/api/WorkflowController.java:159`）
  - `WorkflowServiceImpl.completeTask`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:93`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WorkflowServiceImpl.completeTask`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；request: @Valid。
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
  - Controller 返回（第 166 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        request.setTaskId(taskId);
        String userId = userDetails.getUsername();
        workflowService.completeTask(request, userId);
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WorkflowServiceImpl.completeTask），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 27. `POST /api/workflow/tasks/{taskId}/claim` — 认领任务

- **接口标识**：`POST /api/workflow/tasks/{taskId}/claim`（Controller：`WorkflowController.claimTask`，`src/main/java/com/petshop/controller/api/WorkflowController.java:170`；方法头行 `171`）
- **模块/用途**：`workflow`；认领任务
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `WorkflowController.claimTask`（`src/main/java/com/petshop/controller/api/WorkflowController.java:171`）
  - `WorkflowServiceImpl.claimTask`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:98`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WorkflowServiceImpl.claimTask`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 176 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        String userId = userDetails.getUsername();
        workflowService.claimTask(taskId, userId);
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WorkflowServiceImpl.claimTask），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 28. `POST /api/workflow/tasks/{taskId}/transfer` — 转办任务

- **接口标识**：`POST /api/workflow/tasks/{taskId}/transfer`（Controller：`WorkflowController.transferTask`，`src/main/java/com/petshop/controller/api/WorkflowController.java:180`；方法头行 `181`）
- **模块/用途**：`workflow`；转办任务
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `WorkflowController.transferTask`（`src/main/java/com/petshop/controller/api/WorkflowController.java:181`）
  - `WorkflowServiceImpl.transferTask`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:103`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WorkflowServiceImpl.transferTask`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；request: @Valid。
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
  - Controller 返回（第 186 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        request.setTaskId(taskId);
        workflowService.transferTask(request);
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WorkflowServiceImpl.transferTask），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 29. `POST /api/workflow/tasks/{taskId}/delegate` — 委托任务

- **接口标识**：`POST /api/workflow/tasks/{taskId}/delegate`（Controller：`WorkflowController.delegateTask`，`src/main/java/com/petshop/controller/api/WorkflowController.java:190`；方法头行 `191`）
- **模块/用途**：`workflow`；委托任务
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `WorkflowController.delegateTask`（`src/main/java/com/petshop/controller/api/WorkflowController.java:191`）
  - `WorkflowServiceImpl.delegateTask`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:108`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WorkflowServiceImpl.delegateTask`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 195 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        workflowService.delegateTask(taskId, targetUserId);
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WorkflowServiceImpl.delegateTask），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 30. `GET /api/workflow/tasks/{taskId}/comments` — 获取任务评论

- **接口标识**：`GET /api/workflow/tasks/{taskId}/comments`（Controller：`WorkflowController.getTaskComments`，`src/main/java/com/petshop/controller/api/WorkflowController.java:199`；方法头行 `200`）
- **模块/用途**：`workflow`；获取任务评论
- **返回类型**：`ApiResponse<List<TaskCommentDTO>>`

**主要调用链**

- `WorkflowController.getTaskComments`（`src/main/java/com/petshop/controller/api/WorkflowController.java:200`）
  - `WorkflowServiceImpl.getTaskComments`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:113`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WorkflowServiceImpl.getTaskComments`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 202 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<TaskCommentDTO> result = workflowService.getTaskComments(taskId);
        return ApiResponse.success(result);
```

`WorkflowServiceImpl.getTaskComments`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:113`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WorkflowServiceImpl.getTaskComments），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 31. `POST /api/workflow/tasks/{taskId}/comments` — 添加任务评论

- **接口标识**：`POST /api/workflow/tasks/{taskId}/comments`（Controller：`WorkflowController.addTaskComment`，`src/main/java/com/petshop/controller/api/WorkflowController.java:206`；方法头行 `207`）
- **模块/用途**：`workflow`；添加任务评论
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `WorkflowController.addTaskComment`（`src/main/java/com/petshop/controller/api/WorkflowController.java:207`）
  - `WorkflowServiceImpl.addTaskComment`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:118`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WorkflowServiceImpl.addTaskComment`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 213 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        String userId = userDetails.getUsername();
        workflowService.addTaskComment(taskId, userId, message);
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WorkflowServiceImpl.addTaskComment），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 32. `GET /api/workflow/monitor/{processInstanceId}` — 获取流程监控信息

- **接口标识**：`GET /api/workflow/monitor/{processInstanceId}`（Controller：`WorkflowController.getProcessMonitor`，`src/main/java/com/petshop/controller/api/WorkflowController.java:217`；方法头行 `218`）
- **模块/用途**：`workflow`；获取流程监控信息
- **返回类型**：`ApiResponse<ProcessMonitorDTO>`

**主要调用链**

- `WorkflowController.getProcessMonitor`（`src/main/java/com/petshop/controller/api/WorkflowController.java:218`）
  - `WorkflowServiceImpl.getProcessMonitor`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:123`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WorkflowServiceImpl.getProcessMonitor`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 220 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ProcessMonitorDTO result = workflowService.getProcessMonitor(processInstanceId);
        return ApiResponse.success(result);
```

`WorkflowServiceImpl.getProcessMonitor`（`src/main/java/com/petshop/service/workflow/impl/WorkflowServiceImpl.java:123`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WorkflowServiceImpl.getProcessMonitor），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。