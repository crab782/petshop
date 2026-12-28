# content（内容）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/content-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

## 1. 范围与口径

- 本模块接口数：**30**（来自接口清单；相同 URL 不同 Method 分行；多路径映射分行）。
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
| 接口数 | 30 |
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
| 1 | `POST /api/v1/knowledge/articles` | `KnowledgeArticleController.publishArticle` | KnowledgeArticleController.publishArticle → KnowledgeArticleController.getUserIdFromUserDetails → KnowledgeArticleServiceImpl.publishArticle | — | — | — | 1 |
| 2 | `GET /api/v1/knowledge/articles/search` | `KnowledgeArticleController.searchArticles` | KnowledgeArticleController.searchArticles → KnowledgeArticleServiceImpl.searchArticles | — | — | — | 1 |
| 3 | `GET /api/v1/knowledge/articles/recommend/{petId}` | `KnowledgeArticleController.recommendArticles` | KnowledgeArticleController.recommendArticles → KnowledgeArticleServiceImpl.recommendArticles | — | — | — | 1 |
| 4 | `GET /api/v1/knowledge/articles/{id}` | `KnowledgeArticleController.getArticleById` | KnowledgeArticleController.getArticleById → KnowledgeArticleServiceImpl.getArticleById → KnowledgeArticleServiceImpl.incrementViewCount | — | — | — | 1 |
| 5 | `PUT /api/v1/knowledge/articles/{id}` | `KnowledgeArticleController.updateArticle` | KnowledgeArticleController.updateArticle → KnowledgeArticleController.getUserIdFromUserDetails → KnowledgeArticleServiceImpl.updateArticle | — | — | — | 1 |
| 6 | `DELETE /api/v1/knowledge/articles/{id}` | `KnowledgeArticleController.deleteArticle` | KnowledgeArticleController.deleteArticle → KnowledgeArticleController.getUserIdFromUserDetails → KnowledgeArticleServiceImpl.deleteArticle | — | — | — | 1 |
| 7 | `POST /api/v1/knowledge/articles/{id}/like` | `KnowledgeArticleController.likeArticle` | KnowledgeArticleController.likeArticle → KnowledgeArticleServiceImpl.incrementLikeCount | — | — | — | 1 |
| 8 | `POST /api/v1/knowledge-base` | `KnowledgeBaseController.createArticle` | KnowledgeBaseController.createArticle → KnowledgeBaseController.getUserIdFromUserDetails → KnowledgeBaseServiceImpl.createArticle | — | — | — | 1 |
| 9 | `PUT /api/v1/knowledge-base/{id}` | `KnowledgeBaseController.updateArticle` | KnowledgeBaseController.updateArticle → KnowledgeBaseController.getUserIdFromUserDetails → KnowledgeBaseServiceImpl.updateArticle | — | — | — | 1 |
| 10 | `GET /api/v1/knowledge-base/search` | `KnowledgeBaseController.searchArticles` | KnowledgeBaseController.searchArticles → KnowledgeBaseServiceImpl.searchArticles | — | — | — | 1 |
| 11 | `GET /api/v1/knowledge-base/{id}` | `KnowledgeBaseController.getArticleById` | KnowledgeBaseController.getArticleById → KnowledgeBaseServiceImpl.getArticleById → KnowledgeBaseServiceImpl.incrementViewCount | — | — | — | 1 |
| 12 | `POST /api/v1/knowledge-base/{id}/submit` | `KnowledgeBaseController.submitForReview` | KnowledgeBaseController.submitForReview → KnowledgeBaseController.getUserIdFromUserDetails → KnowledgeBaseServiceImpl.submitForReview | — | — | — | 1 |
| 13 | `POST /api/v1/knowledge-base/{id}/approve` | `KnowledgeBaseController.approveArticle` | KnowledgeBaseController.approveArticle → KnowledgeBaseController.getUserIdFromUserDetails → KnowledgeBaseServiceImpl.approveArticle | — | — | — | 1 |
| 14 | `POST /api/v1/knowledge-base/{id}/reject` | `KnowledgeBaseController.rejectArticle` | KnowledgeBaseController.rejectArticle → KnowledgeBaseController.getUserIdFromUserDetails → KnowledgeBaseServiceImpl.rejectArticle | — | — | — | 1 |
| 15 | `DELETE /api/v1/knowledge-base/{id}` | `KnowledgeBaseController.deleteArticle` | KnowledgeBaseController.deleteArticle → KnowledgeBaseController.getUserIdFromUserDetails → KnowledgeBaseServiceImpl.deleteArticle | — | — | — | 1 |
| 16 | `POST /api/v1/knowledge-base/{id}/like` | `KnowledgeBaseController.likeArticle` | KnowledgeBaseController.likeArticle → KnowledgeBaseServiceImpl.incrementLikeCount | — | — | — | 1 |
| 17 | `POST /api/v1/kol/collaborations` | `KolCollaborationController.createCollaboration` | KolCollaborationController.createCollaboration → KolCollaborationServiceImpl.createCollaboration | — | — | — | 1 |
| 18 | `GET /api/v1/kol/collaborations/{id}/effect` | `KolCollaborationController.trackPromotionEffect` | KolCollaborationController.trackPromotionEffect → KolCollaborationServiceImpl.trackPromotionEffect | — | — | — | 1 |
| 19 | `POST /api/v1/kol/collaborations/{id}/settle` | `KolCollaborationController.settleCommission` | KolCollaborationController.settleCommission → KolCollaborationServiceImpl.settleCommission | — | — | — | 1 |
| 20 | `GET /api/v1/kol/collaborations/kol/{kolName}` | `KolCollaborationController.getCollaborationsByKol` | KolCollaborationController.getCollaborationsByKol → KolCollaborationServiceImpl.getCollaborationsByKol | — | — | — | 1 |
| 21 | `GET /api/v1/kol/collaborations/{id}` | `KolCollaborationController.getCollaborationById` | KolCollaborationController.getCollaborationById → KolCollaborationServiceImpl.getCollaborationById | — | — | — | 1 |
| 22 | `GET /api/v1/kol/collaborations/merchant/{merchantId}` | `KolCollaborationController.getCollaborationsByMerchant` | KolCollaborationController.getCollaborationsByMerchant → KolCollaborationServiceImpl.getCollaborationsByMerchant | — | — | — | 1 |
| 23 | `PUT /api/v1/kol/collaborations/{id}/status` | `KolCollaborationController.updateCollaborationStatus` | KolCollaborationController.updateCollaborationStatus → KolCollaborationServiceImpl.updateCollaborationStatus | — | — | — | 1 |
| 24 | `POST /api/v1/ugc/contents` | `UgcContentController.publishContent` | UgcContentController.publishContent → UgcContentController.getUserIdFromUserDetails → UgcContentServiceImpl.publishContent | — | — | — | 1 |
| 25 | `POST /api/v1/ugc/contents/{id}/interact` | `UgcContentController.interact` | UgcContentController.interact → UgcContentController.getUserIdFromUserDetails → UgcContentServiceImpl.interact | — | — | — | 1 |
| 26 | `POST /api/v1/ugc/contents/{id}/audit` | `UgcContentController.auditContent` | UgcContentController.auditContent → UgcContentController.getUserIdFromUserDetails → UgcContentServiceImpl.auditContent | — | — | — | 1 |
| 27 | `GET /api/v1/ugc/contents/user/{userId}` | `UgcContentController.getContentsByUserId` | UgcContentController.getContentsByUserId → UgcContentServiceImpl.getContentsByUserId | — | — | — | 1 |
| 28 | `GET /api/v1/ugc/contents` | `UgcContentController.getContents` | UgcContentController.getContents → UgcContentServiceImpl.getContents | — | — | — | 1 |
| 29 | `GET /api/v1/ugc/contents/{id}` | `UgcContentController.getContentById` | UgcContentController.getContentById → UgcContentServiceImpl.getContentById | — | — | — | 1 |
| 30 | `DELETE /api/v1/ugc/contents/{id}` | `UgcContentController.deleteContent` | UgcContentController.deleteContent → UgcContentController.getUserIdFromUserDetails → UgcContentServiceImpl.deleteContent | — | — | — | 1 |

## 4. 逐接口调用链明细

### 1. `POST /api/v1/knowledge/articles` — 发布文章：发布新的知识库文章

- **接口标识**：`POST /api/v1/knowledge/articles`（Controller：`KnowledgeArticleController.publishArticle`，`src/main/java/com/petshop/controller/KnowledgeArticleController.java:37`；方法头行 `39`）
- **模块/用途**：`content`；发布文章：发布新的知识库文章
- **返回类型**：`ResponseEntity<ApiResponse<KnowledgeArticleDTO>>`

**主要调用链**

- `KnowledgeArticleController.publishArticle`（`src/main/java/com/petshop/controller/KnowledgeArticleController.java:39`）
  - `KnowledgeArticleController.getUserIdFromUserDetails`（`src/main/java/com/petshop/controller/KnowledgeArticleController.java:171`）
  - `KnowledgeArticleServiceImpl.publishArticle`（`src/main/java/com/petshop/service/impl/KnowledgeArticleServiceImpl.java:18`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`KnowledgeArticleController.publishArticle` → `KnowledgeArticleController.getUserIdFromUserDetails` [遗留核心业务]（KnowledgeArticleController:43）；`KnowledgeArticleController.publishArticle` → `KnowledgeArticleServiceImpl.publishArticle` [遗留核心业务]（KnowledgeArticleController:45）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`KnowledgeArticleServiceImpl.publishArticle`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `userDetails == null` 时 → `throw new RuntimeException("用户未登录")`（KnowledgeArticleController.getUserIdFromUserDetails:172）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `KnowledgeArticleController.getUserIdFromUserDetails:172` `userDetails == null` → `throw new RuntimeException("用户未登录")`
- **异常触发条件**：
  - `KnowledgeArticleController.getUserIdFromUserDetails:173` 抛出 `RuntimeException`：`throw new RuntimeException("用户未登录")`
  - `KnowledgeArticleController.publishArticle:48` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "发布文章失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 46 行）：`return ResponseEntity.ok(ApiResponse.success("文章发布成功", article));`
  - Controller 返回（第 48 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "发布文章失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Long authorId = getUserIdFromUserDetails(userDetails);
            String authorName = userDetails.getUsername();
            KnowledgeArticleDTO article = knowledgeArticleService.publishArticle(request, authorId, authorName);
            return ResponseEntity.ok(ApiResponse.success("文章发布成功", article));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "发布文章失败：" + e.getMessage()));
        }
```

`KnowledgeArticleServiceImpl.publishArticle`（`src/main/java/com/petshop/service/impl/KnowledgeArticleServiceImpl.java:18`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（KnowledgeArticleServiceImpl.publishArticle），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 2. `GET /api/v1/knowledge/articles/search` — 搜索文章：根据条件搜索知识库文章

- **接口标识**：`GET /api/v1/knowledge/articles/search`（Controller：`KnowledgeArticleController.searchArticles`，`src/main/java/com/petshop/controller/KnowledgeArticleController.java:54`；方法头行 `55`）
- **模块/用途**：`content`；搜索文章：根据条件搜索知识库文章
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `KnowledgeArticleController.searchArticles`（`src/main/java/com/petshop/controller/KnowledgeArticleController.java:55`）
  - `KnowledgeArticleServiceImpl.searchArticles`（`src/main/java/com/petshop/service/impl/KnowledgeArticleServiceImpl.java:23`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`KnowledgeArticleController.searchArticles` → `KnowledgeArticleServiceImpl.searchArticles` [遗留核心业务]（KnowledgeArticleController:82）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`KnowledgeArticleServiceImpl.searchArticles`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `KnowledgeArticleController.searchArticles:93` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "搜索文章失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 91 行）：`return ResponseEntity.ok(ApiResponse.success("搜索成功", response));`
  - Controller 返回（第 93 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "搜索文章失败：" + e.getMessage()));`
  - 组装/转换：`KnowledgeArticleController.searchArticles` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            KnowledgeArticleSearchRequest request = KnowledgeArticleSearchRequest.builder()
                    .keyword(keyword)
                    .category(category)
                    .status(status)
                    .authorName(authorName)
                    .petType(petType)
                    .petBreed(petBreed)
                    .isRecommend(isRecommend)
                    .pageNum(pageNum)
                    .pageSize(pageSize)
                    .sortBy(sortBy)
                    .sortOrder(sortOrder)
                    .build();

            Page<KnowledgeArticleDTO> result = knowledgeArticleService.searchArticles(request);

            Map<String, Object> response = new HashMap<>();
            response.put("records", result.getRecords());
            response.put("total", result.getTotal());
            response.put("pageNum", result.getCurrent());
            response.put("pageSize", result.getSize());
            response.put("pages", result.getPages());

    // …（已截断，共 29 行，其余见源码）
```

`KnowledgeArticleServiceImpl.searchArticles`（`src/main/java/com/petshop/service/impl/KnowledgeArticleServiceImpl.java:23`；方法体共 1 行）：

```java
        return new Page<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（KnowledgeArticleServiceImpl.searchArticles），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 3. `GET /api/v1/knowledge/articles/recommend/{petId}` — 推荐文章：根据宠物信息推荐相关知识库文章

- **接口标识**：`GET /api/v1/knowledge/articles/recommend/{petId}`（Controller：`KnowledgeArticleController.recommendArticles`，`src/main/java/com/petshop/controller/KnowledgeArticleController.java:99`；方法头行 `100`）
- **模块/用途**：`content`；推荐文章：根据宠物信息推荐相关知识库文章
- **返回类型**：`ResponseEntity<ApiResponse<List<KnowledgeArticleDTO>>>`

**主要调用链**

- `KnowledgeArticleController.recommendArticles`（`src/main/java/com/petshop/controller/KnowledgeArticleController.java:100`）
  - `KnowledgeArticleServiceImpl.recommendArticles`（`src/main/java/com/petshop/service/impl/KnowledgeArticleServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`KnowledgeArticleController.recommendArticles` → `KnowledgeArticleServiceImpl.recommendArticles` [遗留核心业务]（KnowledgeArticleController:103）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`KnowledgeArticleServiceImpl.recommendArticles`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `KnowledgeArticleController.recommendArticles:106` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取推荐文章失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 104 行）：`return ResponseEntity.ok(ApiResponse.success("获取推荐文章成功", articles));`
  - Controller 返回（第 106 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取推荐文章失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<KnowledgeArticleDTO> articles = knowledgeArticleService.recommendArticles(petId);
            return ResponseEntity.ok(ApiResponse.success("获取推荐文章成功", articles));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取推荐文章失败：" + e.getMessage()));
        }
```

`KnowledgeArticleServiceImpl.recommendArticles`（`src/main/java/com/petshop/service/impl/KnowledgeArticleServiceImpl.java:28`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（KnowledgeArticleServiceImpl.recommendArticles），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 4. `GET /api/v1/knowledge/articles/{id}` — 获取文章详情：根据ID获取知识库文章详情

- **接口标识**：`GET /api/v1/knowledge/articles/{id}`（Controller：`KnowledgeArticleController.getArticleById`，`src/main/java/com/petshop/controller/KnowledgeArticleController.java:112`；方法头行 `113`）
- **模块/用途**：`content`；获取文章详情：根据ID获取知识库文章详情
- **返回类型**：`ResponseEntity<ApiResponse<KnowledgeArticleDTO>>`

**主要调用链**

- `KnowledgeArticleController.getArticleById`（`src/main/java/com/petshop/controller/KnowledgeArticleController.java:113`）
  - `KnowledgeArticleServiceImpl.getArticleById`（`src/main/java/com/petshop/service/impl/KnowledgeArticleServiceImpl.java:33`）
  - `KnowledgeArticleServiceImpl.incrementViewCount`（`src/main/java/com/petshop/service/impl/KnowledgeArticleServiceImpl.java:48`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`KnowledgeArticleController.getArticleById` → `KnowledgeArticleServiceImpl.getArticleById` [遗留核心业务]（KnowledgeArticleController:116）；`KnowledgeArticleController.getArticleById` → `KnowledgeArticleServiceImpl.incrementViewCount` [遗留核心业务]（KnowledgeArticleController:117）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`KnowledgeArticleServiceImpl.getArticleById`、`KnowledgeArticleServiceImpl.incrementViewCount`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `KnowledgeArticleController.getArticleById:120` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取文章详情失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 118 行）：`return ResponseEntity.ok(ApiResponse.success("获取文章详情成功", article));`
  - Controller 返回（第 120 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取文章详情失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            KnowledgeArticleDTO article = knowledgeArticleService.getArticleById(id);
            knowledgeArticleService.incrementViewCount(id);
            return ResponseEntity.ok(ApiResponse.success("获取文章详情成功", article));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取文章详情失败：" + e.getMessage()));
        }
```

`KnowledgeArticleServiceImpl.getArticleById`（`src/main/java/com/petshop/service/impl/KnowledgeArticleServiceImpl.java:33`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（KnowledgeArticleServiceImpl.getArticleById、KnowledgeArticleServiceImpl.incrementViewCount），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 5. `PUT /api/v1/knowledge/articles/{id}` — 更新文章：更新知识库文章内容

- **接口标识**：`PUT /api/v1/knowledge/articles/{id}`（Controller：`KnowledgeArticleController.updateArticle`，`src/main/java/com/petshop/controller/KnowledgeArticleController.java:126`；方法头行 `128`）
- **模块/用途**：`content`；更新文章：更新知识库文章内容
- **返回类型**：`ResponseEntity<ApiResponse<KnowledgeArticleDTO>>`

**主要调用链**

- `KnowledgeArticleController.updateArticle`（`src/main/java/com/petshop/controller/KnowledgeArticleController.java:128`）
  - `KnowledgeArticleController.getUserIdFromUserDetails`（`src/main/java/com/petshop/controller/KnowledgeArticleController.java:171`）
  - `KnowledgeArticleServiceImpl.updateArticle`（`src/main/java/com/petshop/service/impl/KnowledgeArticleServiceImpl.java:38`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`KnowledgeArticleController.updateArticle` → `KnowledgeArticleController.getUserIdFromUserDetails` [遗留核心业务]（KnowledgeArticleController:133）；`KnowledgeArticleController.updateArticle` → `KnowledgeArticleServiceImpl.updateArticle` [遗留核心业务]（KnowledgeArticleController:134）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`KnowledgeArticleServiceImpl.updateArticle`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `userDetails == null` 时 → `throw new RuntimeException("用户未登录")`（KnowledgeArticleController.getUserIdFromUserDetails:172）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `KnowledgeArticleController.getUserIdFromUserDetails:172` `userDetails == null` → `throw new RuntimeException("用户未登录")`
- **异常触发条件**：
  - `KnowledgeArticleController.getUserIdFromUserDetails:173` 抛出 `RuntimeException`：`throw new RuntimeException("用户未登录")`
  - `KnowledgeArticleController.updateArticle:137` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "更新文章失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 135 行）：`return ResponseEntity.ok(ApiResponse.success("文章更新成功", article));`
  - Controller 返回（第 137 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "更新文章失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Long userId = getUserIdFromUserDetails(userDetails);
            KnowledgeArticleDTO article = knowledgeArticleService.updateArticle(id, request, userId);
            return ResponseEntity.ok(ApiResponse.success("文章更新成功", article));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "更新文章失败：" + e.getMessage()));
        }
```

`KnowledgeArticleServiceImpl.updateArticle`（`src/main/java/com/petshop/service/impl/KnowledgeArticleServiceImpl.java:38`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（KnowledgeArticleServiceImpl.updateArticle），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 6. `DELETE /api/v1/knowledge/articles/{id}` — 删除文章：删除知识库文章

- **接口标识**：`DELETE /api/v1/knowledge/articles/{id}`（Controller：`KnowledgeArticleController.deleteArticle`，`src/main/java/com/petshop/controller/KnowledgeArticleController.java:143`；方法头行 `145`）
- **模块/用途**：`content`；删除文章：删除知识库文章
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `KnowledgeArticleController.deleteArticle`（`src/main/java/com/petshop/controller/KnowledgeArticleController.java:145`）
  - `KnowledgeArticleController.getUserIdFromUserDetails`（`src/main/java/com/petshop/controller/KnowledgeArticleController.java:171`）
  - `KnowledgeArticleServiceImpl.deleteArticle`（`src/main/java/com/petshop/service/impl/KnowledgeArticleServiceImpl.java:43`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`KnowledgeArticleController.deleteArticle` → `KnowledgeArticleController.getUserIdFromUserDetails` [遗留核心业务]（KnowledgeArticleController:149）；`KnowledgeArticleController.deleteArticle` → `KnowledgeArticleServiceImpl.deleteArticle` [遗留核心业务]（KnowledgeArticleController:150）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`KnowledgeArticleServiceImpl.deleteArticle`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `userDetails == null` 时 → `throw new RuntimeException("用户未登录")`（KnowledgeArticleController.getUserIdFromUserDetails:172）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `KnowledgeArticleController.getUserIdFromUserDetails:172` `userDetails == null` → `throw new RuntimeException("用户未登录")`
- **异常触发条件**：
  - `KnowledgeArticleController.getUserIdFromUserDetails:173` 抛出 `RuntimeException`：`throw new RuntimeException("用户未登录")`
  - `KnowledgeArticleController.deleteArticle:153` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "删除文章失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 151 行）：`return ResponseEntity.ok(ApiResponse.success("文章删除成功", null));`
  - Controller 返回（第 153 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "删除文章失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Long userId = getUserIdFromUserDetails(userDetails);
            knowledgeArticleService.deleteArticle(id, userId);
            return ResponseEntity.ok(ApiResponse.success("文章删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "删除文章失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（KnowledgeArticleServiceImpl.deleteArticle），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 7. `POST /api/v1/knowledge/articles/{id}/like` — 点赞文章：为知识库文章点赞

- **接口标识**：`POST /api/v1/knowledge/articles/{id}/like`（Controller：`KnowledgeArticleController.likeArticle`，`src/main/java/com/petshop/controller/KnowledgeArticleController.java:159`；方法头行 `160`）
- **模块/用途**：`content`；点赞文章：为知识库文章点赞
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `KnowledgeArticleController.likeArticle`（`src/main/java/com/petshop/controller/KnowledgeArticleController.java:160`）
  - `KnowledgeArticleServiceImpl.incrementLikeCount`（`src/main/java/com/petshop/service/impl/KnowledgeArticleServiceImpl.java:53`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`KnowledgeArticleController.likeArticle` → `KnowledgeArticleServiceImpl.incrementLikeCount` [遗留核心业务]（KnowledgeArticleController:163）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`KnowledgeArticleServiceImpl.incrementLikeCount`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `KnowledgeArticleController.likeArticle:166` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "点赞失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 164 行）：`return ResponseEntity.ok(ApiResponse.success("点赞成功", null));`
  - Controller 返回（第 166 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "点赞失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            knowledgeArticleService.incrementLikeCount(id);
            return ResponseEntity.ok(ApiResponse.success("点赞成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "点赞失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（KnowledgeArticleServiceImpl.incrementLikeCount），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 8. `POST /api/v1/knowledge-base` — 创建文章：创建新的知识库文章

- **接口标识**：`POST /api/v1/knowledge-base`（Controller：`KnowledgeBaseController.createArticle`，`src/main/java/com/petshop/controller/KnowledgeBaseController.java:36`；方法头行 `38`）
- **模块/用途**：`content`；创建文章：创建新的知识库文章
- **返回类型**：`ResponseEntity<ApiResponse<KnowledgeBaseDTO>>`

**主要调用链**

- `KnowledgeBaseController.createArticle`（`src/main/java/com/petshop/controller/KnowledgeBaseController.java:38`）
  - `KnowledgeBaseController.getUserIdFromUserDetails`（`src/main/java/com/petshop/controller/KnowledgeBaseController.java:203`）
  - `KnowledgeBaseServiceImpl.createArticle`（`src/main/java/com/petshop/service/impl/KnowledgeBaseServiceImpl.java:17`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`KnowledgeBaseController.createArticle` → `KnowledgeBaseController.getUserIdFromUserDetails` [遗留核心业务]（KnowledgeBaseController:42）；`KnowledgeBaseController.createArticle` → `KnowledgeBaseServiceImpl.createArticle` [遗留核心业务]（KnowledgeBaseController:44）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`KnowledgeBaseServiceImpl.createArticle`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `userDetails == null` 时 → `throw new RuntimeException("用户未登录")`（KnowledgeBaseController.getUserIdFromUserDetails:204）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `KnowledgeBaseController.getUserIdFromUserDetails:204` `userDetails == null` → `throw new RuntimeException("用户未登录")`
- **异常触发条件**：
  - `KnowledgeBaseController.getUserIdFromUserDetails:205` 抛出 `RuntimeException`：`throw new RuntimeException("用户未登录")`
  - `KnowledgeBaseController.createArticle:47` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "创建文章失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 45 行）：`return ResponseEntity.ok(ApiResponse.success("文章创建成功", article));`
  - Controller 返回（第 47 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "创建文章失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Long authorId = getUserIdFromUserDetails(userDetails);
            String authorName = userDetails.getUsername();
            KnowledgeBaseDTO article = knowledgeBaseService.createArticle(request, authorId, authorName);
            return ResponseEntity.ok(ApiResponse.success("文章创建成功", article));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "创建文章失败：" + e.getMessage()));
        }
```

`KnowledgeBaseServiceImpl.createArticle`（`src/main/java/com/petshop/service/impl/KnowledgeBaseServiceImpl.java:17`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（KnowledgeBaseServiceImpl.createArticle），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 9. `PUT /api/v1/knowledge-base/{id}` — 更新文章：更新知识库文章内容

- **接口标识**：`PUT /api/v1/knowledge-base/{id}`（Controller：`KnowledgeBaseController.updateArticle`，`src/main/java/com/petshop/controller/KnowledgeBaseController.java:53`；方法头行 `55`）
- **模块/用途**：`content`；更新文章：更新知识库文章内容
- **返回类型**：`ResponseEntity<ApiResponse<KnowledgeBaseDTO>>`

**主要调用链**

- `KnowledgeBaseController.updateArticle`（`src/main/java/com/petshop/controller/KnowledgeBaseController.java:55`）
  - `KnowledgeBaseController.getUserIdFromUserDetails`（`src/main/java/com/petshop/controller/KnowledgeBaseController.java:203`）
  - `KnowledgeBaseServiceImpl.updateArticle`（`src/main/java/com/petshop/service/impl/KnowledgeBaseServiceImpl.java:22`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`KnowledgeBaseController.updateArticle` → `KnowledgeBaseController.getUserIdFromUserDetails` [遗留核心业务]（KnowledgeBaseController:60）；`KnowledgeBaseController.updateArticle` → `KnowledgeBaseServiceImpl.updateArticle` [遗留核心业务]（KnowledgeBaseController:61）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`KnowledgeBaseServiceImpl.updateArticle`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `userDetails == null` 时 → `throw new RuntimeException("用户未登录")`（KnowledgeBaseController.getUserIdFromUserDetails:204）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `KnowledgeBaseController.getUserIdFromUserDetails:204` `userDetails == null` → `throw new RuntimeException("用户未登录")`
- **异常触发条件**：
  - `KnowledgeBaseController.getUserIdFromUserDetails:205` 抛出 `RuntimeException`：`throw new RuntimeException("用户未登录")`
  - `KnowledgeBaseController.updateArticle:64` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "更新文章失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 62 行）：`return ResponseEntity.ok(ApiResponse.success("文章更新成功", article));`
  - Controller 返回（第 64 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "更新文章失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Long userId = getUserIdFromUserDetails(userDetails);
            KnowledgeBaseDTO article = knowledgeBaseService.updateArticle(id, request, userId);
            return ResponseEntity.ok(ApiResponse.success("文章更新成功", article));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "更新文章失败：" + e.getMessage()));
        }
```

`KnowledgeBaseServiceImpl.updateArticle`（`src/main/java/com/petshop/service/impl/KnowledgeBaseServiceImpl.java:22`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（KnowledgeBaseServiceImpl.updateArticle），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 10. `GET /api/v1/knowledge-base/search` — 搜索文章：根据条件搜索知识库文章

- **接口标识**：`GET /api/v1/knowledge-base/search`（Controller：`KnowledgeBaseController.searchArticles`，`src/main/java/com/petshop/controller/KnowledgeBaseController.java:70`；方法头行 `71`）
- **模块/用途**：`content`；搜索文章：根据条件搜索知识库文章
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `KnowledgeBaseController.searchArticles`（`src/main/java/com/petshop/controller/KnowledgeBaseController.java:71`）
  - `KnowledgeBaseServiceImpl.searchArticles`（`src/main/java/com/petshop/service/impl/KnowledgeBaseServiceImpl.java:27`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`KnowledgeBaseController.searchArticles` → `KnowledgeBaseServiceImpl.searchArticles` [遗留核心业务]（KnowledgeBaseController:92）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`KnowledgeBaseServiceImpl.searchArticles`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `KnowledgeBaseController.searchArticles:103` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "搜索文章失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 101 行）：`return ResponseEntity.ok(ApiResponse.success("搜索成功", response));`
  - Controller 返回（第 103 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "搜索文章失败：" + e.getMessage()));`
  - 组装/转换：`KnowledgeBaseController.searchArticles` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            KnowledgeBaseSearchRequest request = KnowledgeBaseSearchRequest.builder()
                    .keyword(keyword)
                    .category(category)
                    .status(status)
                    .authorName(authorName)
                    .pageNum(pageNum)
                    .pageSize(pageSize)
                    .sortBy(sortBy)
                    .sortOrder(sortOrder)
                    .build();

            Page<KnowledgeBaseDTO> result = knowledgeBaseService.searchArticles(request);

            Map<String, Object> response = new HashMap<>();
            response.put("records", result.getRecords());
            response.put("total", result.getTotal());
            response.put("pageNum", result.getCurrent());
            response.put("pageSize", result.getSize());
            response.put("pages", result.getPages());

            return ResponseEntity.ok(ApiResponse.success("搜索成功", response));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
    // …（已截断，共 26 行，其余见源码）
```

`KnowledgeBaseServiceImpl.searchArticles`（`src/main/java/com/petshop/service/impl/KnowledgeBaseServiceImpl.java:27`；方法体共 1 行）：

```java
        return new Page<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（KnowledgeBaseServiceImpl.searchArticles），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 11. `GET /api/v1/knowledge-base/{id}` — 获取文章详情：根据ID获取知识库文章详情

- **接口标识**：`GET /api/v1/knowledge-base/{id}`（Controller：`KnowledgeBaseController.getArticleById`，`src/main/java/com/petshop/controller/KnowledgeBaseController.java:109`；方法头行 `110`）
- **模块/用途**：`content`；获取文章详情：根据ID获取知识库文章详情
- **返回类型**：`ResponseEntity<ApiResponse<KnowledgeBaseDTO>>`

**主要调用链**

- `KnowledgeBaseController.getArticleById`（`src/main/java/com/petshop/controller/KnowledgeBaseController.java:110`）
  - `KnowledgeBaseServiceImpl.getArticleById`（`src/main/java/com/petshop/service/impl/KnowledgeBaseServiceImpl.java:32`）
  - `KnowledgeBaseServiceImpl.incrementViewCount`（`src/main/java/com/petshop/service/impl/KnowledgeBaseServiceImpl.java:57`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`KnowledgeBaseController.getArticleById` → `KnowledgeBaseServiceImpl.getArticleById` [遗留核心业务]（KnowledgeBaseController:113）；`KnowledgeBaseController.getArticleById` → `KnowledgeBaseServiceImpl.incrementViewCount` [遗留核心业务]（KnowledgeBaseController:114）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`KnowledgeBaseServiceImpl.getArticleById`、`KnowledgeBaseServiceImpl.incrementViewCount`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `KnowledgeBaseController.getArticleById:117` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取文章详情失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 115 行）：`return ResponseEntity.ok(ApiResponse.success("获取文章详情成功", article));`
  - Controller 返回（第 117 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取文章详情失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            KnowledgeBaseDTO article = knowledgeBaseService.getArticleById(id);
            knowledgeBaseService.incrementViewCount(id);
            return ResponseEntity.ok(ApiResponse.success("获取文章详情成功", article));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取文章详情失败：" + e.getMessage()));
        }
```

`KnowledgeBaseServiceImpl.getArticleById`（`src/main/java/com/petshop/service/impl/KnowledgeBaseServiceImpl.java:32`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（KnowledgeBaseServiceImpl.getArticleById、KnowledgeBaseServiceImpl.incrementViewCount），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 12. `POST /api/v1/knowledge-base/{id}/submit` — 提交审核：提交知识库文章进行审核

- **接口标识**：`POST /api/v1/knowledge-base/{id}/submit`（Controller：`KnowledgeBaseController.submitForReview`，`src/main/java/com/petshop/controller/KnowledgeBaseController.java:123`；方法头行 `125`）
- **模块/用途**：`content`；提交审核：提交知识库文章进行审核
- **返回类型**：`ResponseEntity<ApiResponse<KnowledgeBaseDTO>>`

**主要调用链**

- `KnowledgeBaseController.submitForReview`（`src/main/java/com/petshop/controller/KnowledgeBaseController.java:125`）
  - `KnowledgeBaseController.getUserIdFromUserDetails`（`src/main/java/com/petshop/controller/KnowledgeBaseController.java:203`）
  - `KnowledgeBaseServiceImpl.submitForReview`（`src/main/java/com/petshop/service/impl/KnowledgeBaseServiceImpl.java:37`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`KnowledgeBaseController.submitForReview` → `KnowledgeBaseController.getUserIdFromUserDetails` [遗留核心业务]（KnowledgeBaseController:129）；`KnowledgeBaseController.submitForReview` → `KnowledgeBaseServiceImpl.submitForReview` [遗留核心业务]（KnowledgeBaseController:130）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`KnowledgeBaseServiceImpl.submitForReview`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `userDetails == null` 时 → `throw new RuntimeException("用户未登录")`（KnowledgeBaseController.getUserIdFromUserDetails:204）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `KnowledgeBaseController.getUserIdFromUserDetails:204` `userDetails == null` → `throw new RuntimeException("用户未登录")`
- **异常触发条件**：
  - `KnowledgeBaseController.getUserIdFromUserDetails:205` 抛出 `RuntimeException`：`throw new RuntimeException("用户未登录")`
  - `KnowledgeBaseController.submitForReview:133` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "提交审核失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 131 行）：`return ResponseEntity.ok(ApiResponse.success("文章已提交审核", article));`
  - Controller 返回（第 133 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "提交审核失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Long userId = getUserIdFromUserDetails(userDetails);
            KnowledgeBaseDTO article = knowledgeBaseService.submitForReview(id, userId);
            return ResponseEntity.ok(ApiResponse.success("文章已提交审核", article));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "提交审核失败：" + e.getMessage()));
        }
```

`KnowledgeBaseServiceImpl.submitForReview`（`src/main/java/com/petshop/service/impl/KnowledgeBaseServiceImpl.java:37`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（KnowledgeBaseServiceImpl.submitForReview），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 13. `POST /api/v1/knowledge-base/{id}/approve` — 审核通过：审核通过知识库文章

- **接口标识**：`POST /api/v1/knowledge-base/{id}/approve`（Controller：`KnowledgeBaseController.approveArticle`，`src/main/java/com/petshop/controller/KnowledgeBaseController.java:139`；方法头行 `141`）
- **模块/用途**：`content`；审核通过：审核通过知识库文章
- **返回类型**：`ResponseEntity<ApiResponse<KnowledgeBaseDTO>>`

**主要调用链**

- `KnowledgeBaseController.approveArticle`（`src/main/java/com/petshop/controller/KnowledgeBaseController.java:141`）
  - `KnowledgeBaseController.getUserIdFromUserDetails`（`src/main/java/com/petshop/controller/KnowledgeBaseController.java:203`）
  - `KnowledgeBaseServiceImpl.approveArticle`（`src/main/java/com/petshop/service/impl/KnowledgeBaseServiceImpl.java:42`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`KnowledgeBaseController.approveArticle` → `KnowledgeBaseController.getUserIdFromUserDetails` [遗留核心业务]（KnowledgeBaseController:145）；`KnowledgeBaseController.approveArticle` → `KnowledgeBaseServiceImpl.approveArticle` [遗留核心业务]（KnowledgeBaseController:147）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`KnowledgeBaseServiceImpl.approveArticle`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `userDetails == null` 时 → `throw new RuntimeException("用户未登录")`（KnowledgeBaseController.getUserIdFromUserDetails:204）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `KnowledgeBaseController.getUserIdFromUserDetails:204` `userDetails == null` → `throw new RuntimeException("用户未登录")`
- **异常触发条件**：
  - `KnowledgeBaseController.getUserIdFromUserDetails:205` 抛出 `RuntimeException`：`throw new RuntimeException("用户未登录")`
  - `KnowledgeBaseController.approveArticle:150` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "审核通过失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 148 行）：`return ResponseEntity.ok(ApiResponse.success("文章审核通过", article));`
  - Controller 返回（第 150 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "审核通过失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Long reviewerId = getUserIdFromUserDetails(userDetails);
            String reviewerName = userDetails.getUsername();
            KnowledgeBaseDTO article = knowledgeBaseService.approveArticle(id, reviewerId, reviewerName);
            return ResponseEntity.ok(ApiResponse.success("文章审核通过", article));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "审核通过失败：" + e.getMessage()));
        }
```

`KnowledgeBaseServiceImpl.approveArticle`（`src/main/java/com/petshop/service/impl/KnowledgeBaseServiceImpl.java:42`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（KnowledgeBaseServiceImpl.approveArticle），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 14. `POST /api/v1/knowledge-base/{id}/reject` — 审核拒绝：审核拒绝知识库文章

- **接口标识**：`POST /api/v1/knowledge-base/{id}/reject`（Controller：`KnowledgeBaseController.rejectArticle`，`src/main/java/com/petshop/controller/KnowledgeBaseController.java:156`；方法头行 `158`）
- **模块/用途**：`content`；审核拒绝：审核拒绝知识库文章
- **返回类型**：`ResponseEntity<ApiResponse<KnowledgeBaseDTO>>`

**主要调用链**

- `KnowledgeBaseController.rejectArticle`（`src/main/java/com/petshop/controller/KnowledgeBaseController.java:158`）
  - `KnowledgeBaseController.getUserIdFromUserDetails`（`src/main/java/com/petshop/controller/KnowledgeBaseController.java:203`）
  - `KnowledgeBaseServiceImpl.rejectArticle`（`src/main/java/com/petshop/service/impl/KnowledgeBaseServiceImpl.java:47`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`KnowledgeBaseController.rejectArticle` → `KnowledgeBaseController.getUserIdFromUserDetails` [遗留核心业务]（KnowledgeBaseController:164）；`KnowledgeBaseController.rejectArticle` → `KnowledgeBaseServiceImpl.rejectArticle` [遗留核心业务]（KnowledgeBaseController:166）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`KnowledgeBaseServiceImpl.rejectArticle`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `userDetails == null` 时 → `throw new RuntimeException("用户未登录")`（KnowledgeBaseController.getUserIdFromUserDetails:204）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `KnowledgeBaseController.getUserIdFromUserDetails:204` `userDetails == null` → `throw new RuntimeException("用户未登录")`
- **异常触发条件**：
  - `KnowledgeBaseController.getUserIdFromUserDetails:205` 抛出 `RuntimeException`：`throw new RuntimeException("用户未登录")`
  - `KnowledgeBaseController.rejectArticle:169` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "审核拒绝失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 167 行）：`return ResponseEntity.ok(ApiResponse.success("文章已拒绝", article));`
  - Controller 返回（第 169 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "审核拒绝失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            String reason = body.get("reason");
            Long reviewerId = getUserIdFromUserDetails(userDetails);
            String reviewerName = userDetails.getUsername();
            KnowledgeBaseDTO article = knowledgeBaseService.rejectArticle(id, reason, reviewerId, reviewerName);
            return ResponseEntity.ok(ApiResponse.success("文章已拒绝", article));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "审核拒绝失败：" + e.getMessage()));
        }
```

`KnowledgeBaseServiceImpl.rejectArticle`（`src/main/java/com/petshop/service/impl/KnowledgeBaseServiceImpl.java:47`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（KnowledgeBaseServiceImpl.rejectArticle），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 15. `DELETE /api/v1/knowledge-base/{id}` — 删除文章：删除知识库文章

- **接口标识**：`DELETE /api/v1/knowledge-base/{id}`（Controller：`KnowledgeBaseController.deleteArticle`，`src/main/java/com/petshop/controller/KnowledgeBaseController.java:175`；方法头行 `177`）
- **模块/用途**：`content`；删除文章：删除知识库文章
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `KnowledgeBaseController.deleteArticle`（`src/main/java/com/petshop/controller/KnowledgeBaseController.java:177`）
  - `KnowledgeBaseController.getUserIdFromUserDetails`（`src/main/java/com/petshop/controller/KnowledgeBaseController.java:203`）
  - `KnowledgeBaseServiceImpl.deleteArticle`（`src/main/java/com/petshop/service/impl/KnowledgeBaseServiceImpl.java:52`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`KnowledgeBaseController.deleteArticle` → `KnowledgeBaseController.getUserIdFromUserDetails` [遗留核心业务]（KnowledgeBaseController:181）；`KnowledgeBaseController.deleteArticle` → `KnowledgeBaseServiceImpl.deleteArticle` [遗留核心业务]（KnowledgeBaseController:182）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`KnowledgeBaseServiceImpl.deleteArticle`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `userDetails == null` 时 → `throw new RuntimeException("用户未登录")`（KnowledgeBaseController.getUserIdFromUserDetails:204）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `KnowledgeBaseController.getUserIdFromUserDetails:204` `userDetails == null` → `throw new RuntimeException("用户未登录")`
- **异常触发条件**：
  - `KnowledgeBaseController.getUserIdFromUserDetails:205` 抛出 `RuntimeException`：`throw new RuntimeException("用户未登录")`
  - `KnowledgeBaseController.deleteArticle:185` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "删除文章失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 183 行）：`return ResponseEntity.ok(ApiResponse.success("文章删除成功", null));`
  - Controller 返回（第 185 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "删除文章失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Long userId = getUserIdFromUserDetails(userDetails);
            knowledgeBaseService.deleteArticle(id, userId);
            return ResponseEntity.ok(ApiResponse.success("文章删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "删除文章失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（KnowledgeBaseServiceImpl.deleteArticle），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 16. `POST /api/v1/knowledge-base/{id}/like` — 点赞文章：为知识库文章点赞

- **接口标识**：`POST /api/v1/knowledge-base/{id}/like`（Controller：`KnowledgeBaseController.likeArticle`，`src/main/java/com/petshop/controller/KnowledgeBaseController.java:191`；方法头行 `192`）
- **模块/用途**：`content`；点赞文章：为知识库文章点赞
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `KnowledgeBaseController.likeArticle`（`src/main/java/com/petshop/controller/KnowledgeBaseController.java:192`）
  - `KnowledgeBaseServiceImpl.incrementLikeCount`（`src/main/java/com/petshop/service/impl/KnowledgeBaseServiceImpl.java:62`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`KnowledgeBaseController.likeArticle` → `KnowledgeBaseServiceImpl.incrementLikeCount` [遗留核心业务]（KnowledgeBaseController:195）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`KnowledgeBaseServiceImpl.incrementLikeCount`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `KnowledgeBaseController.likeArticle:198` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "点赞失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 196 行）：`return ResponseEntity.ok(ApiResponse.success("点赞成功", null));`
  - Controller 返回（第 198 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "点赞失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            knowledgeBaseService.incrementLikeCount(id);
            return ResponseEntity.ok(ApiResponse.success("点赞成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "点赞失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（KnowledgeBaseServiceImpl.incrementLikeCount），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 17. `POST /api/v1/kol/collaborations` — 创建KOL协作：创建新的KOL协作记录

- **接口标识**：`POST /api/v1/kol/collaborations`（Controller：`KolCollaborationController.createCollaboration`，`src/main/java/com/petshop/controller/KolCollaborationController.java:26`；方法头行 `27`）
- **模块/用途**：`content`；创建KOL协作：创建新的KOL协作记录
- **返回类型**：`ResponseEntity<ApiResponse<KolCollaborationDTO>>`

**主要调用链**

- `KolCollaborationController.createCollaboration`（`src/main/java/com/petshop/controller/KolCollaborationController.java:27`）
  - `KolCollaborationServiceImpl.createCollaboration`（`src/main/java/com/petshop/service/impl/KolCollaborationServiceImpl.java:18`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`KolCollaborationController.createCollaboration` → `KolCollaborationServiceImpl.createCollaboration` [遗留核心业务]（KolCollaborationController:30）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`KolCollaborationServiceImpl.createCollaboration`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `KolCollaborationController.createCollaboration:33` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "创建KOL协作失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 31 行）：`return ResponseEntity.ok(ApiResponse.success("KOL协作创建成功", collaboration));`
  - Controller 返回（第 33 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "创建KOL协作失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            KolCollaborationDTO collaboration = kolCollaborationService.createCollaboration(request);
            return ResponseEntity.ok(ApiResponse.success("KOL协作创建成功", collaboration));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "创建KOL协作失败：" + e.getMessage()));
        }
```

`KolCollaborationServiceImpl.createCollaboration`（`src/main/java/com/petshop/service/impl/KolCollaborationServiceImpl.java:18`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（KolCollaborationServiceImpl.createCollaboration），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 18. `GET /api/v1/kol/collaborations/{id}/effect` — 追踪推广效果：获取指定KOL协作的推广效果数据

- **接口标识**：`GET /api/v1/kol/collaborations/{id}/effect`（Controller：`KolCollaborationController.trackPromotionEffect`，`src/main/java/com/petshop/controller/KolCollaborationController.java:39`；方法头行 `40`）
- **模块/用途**：`content`；追踪推广效果：获取指定KOL协作的推广效果数据
- **返回类型**：`ResponseEntity<ApiResponse<KolPromotionEffectDTO>>`

**主要调用链**

- `KolCollaborationController.trackPromotionEffect`（`src/main/java/com/petshop/controller/KolCollaborationController.java:40`）
  - `KolCollaborationServiceImpl.trackPromotionEffect`（`src/main/java/com/petshop/service/impl/KolCollaborationServiceImpl.java:23`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`KolCollaborationController.trackPromotionEffect` → `KolCollaborationServiceImpl.trackPromotionEffect` [遗留核心业务]（KolCollaborationController:43）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`KolCollaborationServiceImpl.trackPromotionEffect`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `KolCollaborationController.trackPromotionEffect:46` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取推广效果失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 44 行）：`return ResponseEntity.ok(ApiResponse.success(effect));`
  - Controller 返回（第 46 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取推广效果失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            KolPromotionEffectDTO effect = kolCollaborationService.trackPromotionEffect(id);
            return ResponseEntity.ok(ApiResponse.success(effect));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取推广效果失败：" + e.getMessage()));
        }
```

`KolCollaborationServiceImpl.trackPromotionEffect`（`src/main/java/com/petshop/service/impl/KolCollaborationServiceImpl.java:23`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（KolCollaborationServiceImpl.trackPromotionEffect），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 19. `POST /api/v1/kol/collaborations/{id}/settle` — 结算佣金：为指定KOL协作结算佣金

- **接口标识**：`POST /api/v1/kol/collaborations/{id}/settle`（Controller：`KolCollaborationController.settleCommission`，`src/main/java/com/petshop/controller/KolCollaborationController.java:52`；方法头行 `53`）
- **模块/用途**：`content`；结算佣金：为指定KOL协作结算佣金
- **返回类型**：`ResponseEntity<ApiResponse<KolCollaborationDTO>>`

**主要调用链**

- `KolCollaborationController.settleCommission`（`src/main/java/com/petshop/controller/KolCollaborationController.java:53`）
  - `KolCollaborationServiceImpl.settleCommission`（`src/main/java/com/petshop/service/impl/KolCollaborationServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`KolCollaborationController.settleCommission` → `KolCollaborationServiceImpl.settleCommission` [遗留核心业务]（KolCollaborationController:57）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`KolCollaborationServiceImpl.settleCommission`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `KolCollaborationController.settleCommission:60` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "佣金结算失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 58 行）：`return ResponseEntity.ok(ApiResponse.success("佣金结算成功", collaboration));`
  - Controller 返回（第 60 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "佣金结算失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            KolCollaborationDTO collaboration = kolCollaborationService.settleCommission(id, request);
            return ResponseEntity.ok(ApiResponse.success("佣金结算成功", collaboration));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "佣金结算失败：" + e.getMessage()));
        }
```

`KolCollaborationServiceImpl.settleCommission`（`src/main/java/com/petshop/service/impl/KolCollaborationServiceImpl.java:28`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（KolCollaborationServiceImpl.settleCommission），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 20. `GET /api/v1/kol/collaborations/kol/{kolName}` — 获取KOL协作列表：根据KOL名称获取协作列表

- **接口标识**：`GET /api/v1/kol/collaborations/kol/{kolName}`（Controller：`KolCollaborationController.getCollaborationsByKol`，`src/main/java/com/petshop/controller/KolCollaborationController.java:66`；方法头行 `67`）
- **模块/用途**：`content`；获取KOL协作列表：根据KOL名称获取协作列表
- **返回类型**：`ResponseEntity<ApiResponse<List<KolCollaborationDTO>>>`

**主要调用链**

- `KolCollaborationController.getCollaborationsByKol`（`src/main/java/com/petshop/controller/KolCollaborationController.java:67`）
  - `KolCollaborationServiceImpl.getCollaborationsByKol`（`src/main/java/com/petshop/service/impl/KolCollaborationServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`KolCollaborationController.getCollaborationsByKol` → `KolCollaborationServiceImpl.getCollaborationsByKol` [遗留核心业务]（KolCollaborationController:69）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`KolCollaborationServiceImpl.getCollaborationsByKol`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 70 行）：`return ResponseEntity.ok(ApiResponse.success(collaborations));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<KolCollaborationDTO> collaborations = kolCollaborationService.getCollaborationsByKol(kolName);
        return ResponseEntity.ok(ApiResponse.success(collaborations));
```

`KolCollaborationServiceImpl.getCollaborationsByKol`（`src/main/java/com/petshop/service/impl/KolCollaborationServiceImpl.java:33`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（KolCollaborationServiceImpl.getCollaborationsByKol），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 21. `GET /api/v1/kol/collaborations/{id}` — 获取协作详情：根据ID获取KOL协作详情

- **接口标识**：`GET /api/v1/kol/collaborations/{id}`（Controller：`KolCollaborationController.getCollaborationById`，`src/main/java/com/petshop/controller/KolCollaborationController.java:74`；方法头行 `75`）
- **模块/用途**：`content`；获取协作详情：根据ID获取KOL协作详情
- **返回类型**：`ResponseEntity<ApiResponse<KolCollaborationDTO>>`

**主要调用链**

- `KolCollaborationController.getCollaborationById`（`src/main/java/com/petshop/controller/KolCollaborationController.java:75`）
  - `KolCollaborationServiceImpl.getCollaborationById`（`src/main/java/com/petshop/service/impl/KolCollaborationServiceImpl.java:38`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`KolCollaborationController.getCollaborationById` → `KolCollaborationServiceImpl.getCollaborationById` [遗留核心业务]（KolCollaborationController:77）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`KolCollaborationServiceImpl.getCollaborationById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `collaboration == null` 时 → `return ResponseEntity.ok(ApiResponse.error(404, "协作记录不存在"))`（KolCollaborationController.getCollaborationById:78）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `KolCollaborationController.getCollaborationById:78` `collaboration == null` → `return ResponseEntity.ok(ApiResponse.error(404, "协作记录不存在"))`
- **异常触发条件**：
  - `KolCollaborationController.getCollaborationById:79` 错误返回：`return ResponseEntity.ok(ApiResponse.error(404, "协作记录不存在"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 79 行）：`return ResponseEntity.ok(ApiResponse.error(404, "协作记录不存在"));`
  - Controller 返回（第 81 行）：`return ResponseEntity.ok(ApiResponse.success(collaboration));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        KolCollaborationDTO collaboration = kolCollaborationService.getCollaborationById(id);
        if (collaboration == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "协作记录不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(collaboration));
```

`KolCollaborationServiceImpl.getCollaborationById`（`src/main/java/com/petshop/service/impl/KolCollaborationServiceImpl.java:38`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（KolCollaborationServiceImpl.getCollaborationById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 22. `GET /api/v1/kol/collaborations/merchant/{merchantId}` — 获取商家协作列表：根据商家ID获取协作列表

- **接口标识**：`GET /api/v1/kol/collaborations/merchant/{merchantId}`（Controller：`KolCollaborationController.getCollaborationsByMerchant`，`src/main/java/com/petshop/controller/KolCollaborationController.java:85`；方法头行 `86`）
- **模块/用途**：`content`；获取商家协作列表：根据商家ID获取协作列表
- **返回类型**：`ResponseEntity<ApiResponse<List<KolCollaborationDTO>>>`

**主要调用链**

- `KolCollaborationController.getCollaborationsByMerchant`（`src/main/java/com/petshop/controller/KolCollaborationController.java:86`）
  - `KolCollaborationServiceImpl.getCollaborationsByMerchant`（`src/main/java/com/petshop/service/impl/KolCollaborationServiceImpl.java:43`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`KolCollaborationController.getCollaborationsByMerchant` → `KolCollaborationServiceImpl.getCollaborationsByMerchant` [遗留核心业务]（KolCollaborationController:88）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`KolCollaborationServiceImpl.getCollaborationsByMerchant`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 89 行）：`return ResponseEntity.ok(ApiResponse.success(collaborations));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<KolCollaborationDTO> collaborations = kolCollaborationService.getCollaborationsByMerchant(merchantId);
        return ResponseEntity.ok(ApiResponse.success(collaborations));
```

`KolCollaborationServiceImpl.getCollaborationsByMerchant`（`src/main/java/com/petshop/service/impl/KolCollaborationServiceImpl.java:43`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（KolCollaborationServiceImpl.getCollaborationsByMerchant），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 23. `PUT /api/v1/kol/collaborations/{id}/status` — 更新协作状态：更新指定KOL协作的状态

- **接口标识**：`PUT /api/v1/kol/collaborations/{id}/status`（Controller：`KolCollaborationController.updateCollaborationStatus`，`src/main/java/com/petshop/controller/KolCollaborationController.java:93`；方法头行 `94`）
- **模块/用途**：`content`；更新协作状态：更新指定KOL协作的状态
- **返回类型**：`ResponseEntity<ApiResponse<KolCollaborationDTO>>`

**主要调用链**

- `KolCollaborationController.updateCollaborationStatus`（`src/main/java/com/petshop/controller/KolCollaborationController.java:94`）
  - `KolCollaborationServiceImpl.updateCollaborationStatus`（`src/main/java/com/petshop/service/impl/KolCollaborationServiceImpl.java:48`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`KolCollaborationController.updateCollaborationStatus` → `KolCollaborationServiceImpl.updateCollaborationStatus` [遗留核心业务]（KolCollaborationController:98）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`KolCollaborationServiceImpl.updateCollaborationStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `KolCollaborationController.updateCollaborationStatus:101` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "更新状态失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 99 行）：`return ResponseEntity.ok(ApiResponse.success("状态更新成功", collaboration));`
  - Controller 返回（第 101 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "更新状态失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            KolCollaborationDTO collaboration = kolCollaborationService.updateCollaborationStatus(id, status);
            return ResponseEntity.ok(ApiResponse.success("状态更新成功", collaboration));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "更新状态失败：" + e.getMessage()));
        }
```

`KolCollaborationServiceImpl.updateCollaborationStatus`（`src/main/java/com/petshop/service/impl/KolCollaborationServiceImpl.java:48`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（KolCollaborationServiceImpl.updateCollaborationStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 24. `POST /api/v1/ugc/contents` — 发布内容：用户发布新的UGC内容

- **接口标识**：`POST /api/v1/ugc/contents`（Controller：`UgcContentController.publishContent`，`src/main/java/com/petshop/controller/UgcContentController.java:37`；方法头行 `39`）
- **模块/用途**：`content`；发布内容：用户发布新的UGC内容
- **返回类型**：`ResponseEntity<ApiResponse<UgcContent>>`

**主要调用链**

- `UgcContentController.publishContent`（`src/main/java/com/petshop/controller/UgcContentController.java:39`）
  - `UgcContentController.getUserIdFromUserDetails`（`src/main/java/com/petshop/controller/UgcContentController.java:153`）
  - `UgcContentServiceImpl.publishContent`（`src/main/java/com/petshop/service/impl/UgcContentServiceImpl.java:18`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`UgcContentController.publishContent` → `UgcContentController.getUserIdFromUserDetails` [遗留核心业务]（UgcContentController:43）；`UgcContentController.publishContent` → `UgcContentServiceImpl.publishContent` [遗留核心业务]（UgcContentController:44）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UgcContentServiceImpl.publishContent`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('USER')")；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `userDetails == null` 时 → `throw new RuntimeException("用户未登录")`（UgcContentController.getUserIdFromUserDetails:154）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `UgcContentController.getUserIdFromUserDetails:154` `userDetails == null` → `throw new RuntimeException("用户未登录")`
- **异常触发条件**：
  - `UgcContentController.getUserIdFromUserDetails:155` 抛出 `RuntimeException`：`throw new RuntimeException("用户未登录")`
  - `UgcContentController.publishContent:47` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "发布内容失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 45 行）：`return ResponseEntity.ok(ApiResponse.success("内容发布成功，等待审核", content));`
  - Controller 返回（第 47 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "发布内容失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Long userId = getUserIdFromUserDetails(userDetails);
            UgcContent content = ugcContentService.publishContent(request, userId);
            return ResponseEntity.ok(ApiResponse.success("内容发布成功，等待审核", content));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "发布内容失败：" + e.getMessage()));
        }
```

`UgcContentServiceImpl.publishContent`（`src/main/java/com/petshop/service/impl/UgcContentServiceImpl.java:18`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（UgcContentServiceImpl.publishContent），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 25. `POST /api/v1/ugc/contents/{id}/interact` — 互动：对内容进行点赞、评论、分享等互动操作

- **接口标识**：`POST /api/v1/ugc/contents/{id}/interact`（Controller：`UgcContentController.interact`，`src/main/java/com/petshop/controller/UgcContentController.java:53`；方法头行 `55`）
- **模块/用途**：`content`；互动：对内容进行点赞、评论、分享等互动操作
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `UgcContentController.interact`（`src/main/java/com/petshop/controller/UgcContentController.java:55`）
  - `UgcContentController.getUserIdFromUserDetails`（`src/main/java/com/petshop/controller/UgcContentController.java:153`）
  - `UgcContentServiceImpl.interact`（`src/main/java/com/petshop/service/impl/UgcContentServiceImpl.java:23`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`UgcContentController.interact` → `UgcContentController.getUserIdFromUserDetails` [遗留核心业务]（UgcContentController:60）；`UgcContentController.interact` → `UgcContentServiceImpl.interact` [遗留核心业务]（UgcContentController:61）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UgcContentServiceImpl.interact`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('USER')")；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `userDetails == null` 时 → `throw new RuntimeException("用户未登录")`（UgcContentController.getUserIdFromUserDetails:154）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `UgcContentController.getUserIdFromUserDetails:154` `userDetails == null` → `throw new RuntimeException("用户未登录")`
- **异常触发条件**：
  - `UgcContentController.getUserIdFromUserDetails:155` 抛出 `RuntimeException`：`throw new RuntimeException("用户未登录")`
  - `UgcContentController.interact:64` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "互动失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 62 行）：`return ResponseEntity.ok(ApiResponse.success("互动成功", result));`
  - Controller 返回（第 64 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "互动失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Long userId = getUserIdFromUserDetails(userDetails);
            boolean result = ugcContentService.interact(id, request, userId);
            return ResponseEntity.ok(ApiResponse.success("互动成功", result));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "互动失败：" + e.getMessage()));
        }
```

`UgcContentServiceImpl.interact`（`src/main/java/com/petshop/service/impl/UgcContentServiceImpl.java:23`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（UgcContentServiceImpl.interact），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 26. `POST /api/v1/ugc/contents/{id}/audit` — 审核内容：管理员审核UGC内容

- **接口标识**：`POST /api/v1/ugc/contents/{id}/audit`（Controller：`UgcContentController.auditContent`，`src/main/java/com/petshop/controller/UgcContentController.java:70`；方法头行 `72`）
- **模块/用途**：`content`；审核内容：管理员审核UGC内容
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `UgcContentController.auditContent`（`src/main/java/com/petshop/controller/UgcContentController.java:72`）
  - `UgcContentController.getUserIdFromUserDetails`（`src/main/java/com/petshop/controller/UgcContentController.java:153`）
  - `UgcContentServiceImpl.auditContent`（`src/main/java/com/petshop/service/impl/UgcContentServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`UgcContentController.auditContent` → `UgcContentController.getUserIdFromUserDetails` [遗留核心业务]（UgcContentController:78）；`UgcContentController.auditContent` → `UgcContentServiceImpl.auditContent` [遗留核心业务]（UgcContentController:79）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UgcContentServiceImpl.auditContent`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `userDetails == null` 时 → `throw new RuntimeException("用户未登录")`（UgcContentController.getUserIdFromUserDetails:154）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `UgcContentController.getUserIdFromUserDetails:154` `userDetails == null` → `throw new RuntimeException("用户未登录")`
- **异常触发条件**：
  - `UgcContentController.getUserIdFromUserDetails:155` 抛出 `RuntimeException`：`throw new RuntimeException("用户未登录")`
  - `UgcContentController.auditContent:82` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "审核失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 80 行）：`return ResponseEntity.ok(ApiResponse.success("审核成功", result));`
  - Controller 返回（第 82 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "审核失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Long auditorId = getUserIdFromUserDetails(userDetails);
            boolean result = ugcContentService.auditContent(id, status, reason, auditorId);
            return ResponseEntity.ok(ApiResponse.success("审核成功", result));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "审核失败：" + e.getMessage()));
        }
```

`UgcContentServiceImpl.auditContent`（`src/main/java/com/petshop/service/impl/UgcContentServiceImpl.java:28`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（UgcContentServiceImpl.auditContent），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 27. `GET /api/v1/ugc/contents/user/{userId}` — 获取用户内容：获取指定用户发布的UGC内容列表

- **接口标识**：`GET /api/v1/ugc/contents/user/{userId}`（Controller：`UgcContentController.getContentsByUserId`，`src/main/java/com/petshop/controller/UgcContentController.java:88`；方法头行 `89`）
- **模块/用途**：`content`；获取用户内容：获取指定用户发布的UGC内容列表
- **返回类型**：`ResponseEntity<ApiResponse<List<UgcContent>>>`

**主要调用链**

- `UgcContentController.getContentsByUserId`（`src/main/java/com/petshop/controller/UgcContentController.java:89`）
  - `UgcContentServiceImpl.getContentsByUserId`（`src/main/java/com/petshop/service/impl/UgcContentServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`UgcContentController.getContentsByUserId` → `UgcContentServiceImpl.getContentsByUserId` [遗留核心业务]（UgcContentController:92）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UgcContentServiceImpl.getContentsByUserId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `UgcContentController.getContentsByUserId:95` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取用户内容失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 93 行）：`return ResponseEntity.ok(ApiResponse.success("获取用户内容成功", contents));`
  - Controller 返回（第 95 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取用户内容失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<UgcContent> contents = ugcContentService.getContentsByUserId(userId);
            return ResponseEntity.ok(ApiResponse.success("获取用户内容成功", contents));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取用户内容失败：" + e.getMessage()));
        }
```

`UgcContentServiceImpl.getContentsByUserId`（`src/main/java/com/petshop/service/impl/UgcContentServiceImpl.java:33`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（UgcContentServiceImpl.getContentsByUserId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 28. `GET /api/v1/ugc/contents` — 获取内容列表：分页获取UGC内容列表

- **接口标识**：`GET /api/v1/ugc/contents`（Controller：`UgcContentController.getContents`，`src/main/java/com/petshop/controller/UgcContentController.java:101`；方法头行 `102`）
- **模块/用途**：`content`；获取内容列表：分页获取UGC内容列表
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `UgcContentController.getContents`（`src/main/java/com/petshop/controller/UgcContentController.java:102`）
  - `UgcContentServiceImpl.getContents`（`src/main/java/com/petshop/service/impl/UgcContentServiceImpl.java:38`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`UgcContentController.getContents` → `UgcContentServiceImpl.getContents` [遗留核心业务]（UgcContentController:108）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UgcContentServiceImpl.getContents`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `UgcContentController.getContents:119` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取内容列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 117 行）：`return ResponseEntity.ok(ApiResponse.success("获取内容列表成功", response));`
  - Controller 返回（第 119 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取内容列表失败：" + e.getMessage()));`
  - 组装/转换：`UgcContentController.getContents` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            Page<UgcContent> result = ugcContentService.getContents(pageNum, pageSize, status, contentType);

            Map<String, Object> response = new HashMap<>();
            response.put("records", result.getRecords());
            response.put("total", result.getTotal());
            response.put("pageNum", result.getCurrent());
            response.put("pageSize", result.getSize());
            response.put("pages", result.getPages());

            return ResponseEntity.ok(ApiResponse.success("获取内容列表成功", response));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取内容列表失败：" + e.getMessage()));
        }
```

`UgcContentServiceImpl.getContents`（`src/main/java/com/petshop/service/impl/UgcContentServiceImpl.java:38`；方法体共 1 行）：

```java
        return new Page<>();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（UgcContentServiceImpl.getContents），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 29. `GET /api/v1/ugc/contents/{id}` — 获取内容详情：根据ID获取UGC内容详情

- **接口标识**：`GET /api/v1/ugc/contents/{id}`（Controller：`UgcContentController.getContentById`，`src/main/java/com/petshop/controller/UgcContentController.java:125`；方法头行 `126`）
- **模块/用途**：`content`；获取内容详情：根据ID获取UGC内容详情
- **返回类型**：`ResponseEntity<ApiResponse<UgcContent>>`

**主要调用链**

- `UgcContentController.getContentById`（`src/main/java/com/petshop/controller/UgcContentController.java:126`）
  - `UgcContentServiceImpl.getContentById`（`src/main/java/com/petshop/service/impl/UgcContentServiceImpl.java:43`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`UgcContentController.getContentById` → `UgcContentServiceImpl.getContentById` [遗留核心业务]（UgcContentController:129）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UgcContentServiceImpl.getContentById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `UgcContentController.getContentById:132` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取内容详情失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 130 行）：`return ResponseEntity.ok(ApiResponse.success("获取内容详情成功", content));`
  - Controller 返回（第 132 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取内容详情失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            UgcContent content = ugcContentService.getContentById(id);
            return ResponseEntity.ok(ApiResponse.success("获取内容详情成功", content));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取内容详情失败：" + e.getMessage()));
        }
```

`UgcContentServiceImpl.getContentById`（`src/main/java/com/petshop/service/impl/UgcContentServiceImpl.java:43`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（UgcContentServiceImpl.getContentById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 30. `DELETE /api/v1/ugc/contents/{id}` — 删除内容：用户删除自己发布的UGC内容

- **接口标识**：`DELETE /api/v1/ugc/contents/{id}`（Controller：`UgcContentController.deleteContent`，`src/main/java/com/petshop/controller/UgcContentController.java:138`；方法头行 `140`）
- **模块/用途**：`content`；删除内容：用户删除自己发布的UGC内容
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `UgcContentController.deleteContent`（`src/main/java/com/petshop/controller/UgcContentController.java:140`）
  - `UgcContentController.getUserIdFromUserDetails`（`src/main/java/com/petshop/controller/UgcContentController.java:153`）
  - `UgcContentServiceImpl.deleteContent`（`src/main/java/com/petshop/service/impl/UgcContentServiceImpl.java:48`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`UgcContentController.deleteContent` → `UgcContentController.getUserIdFromUserDetails` [遗留核心业务]（UgcContentController:144）；`UgcContentController.deleteContent` → `UgcContentServiceImpl.deleteContent` [遗留核心业务]（UgcContentController:145）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UgcContentServiceImpl.deleteContent`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('USER')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `userDetails == null` 时 → `throw new RuntimeException("用户未登录")`（UgcContentController.getUserIdFromUserDetails:154）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `UgcContentController.getUserIdFromUserDetails:154` `userDetails == null` → `throw new RuntimeException("用户未登录")`
- **异常触发条件**：
  - `UgcContentController.getUserIdFromUserDetails:155` 抛出 `RuntimeException`：`throw new RuntimeException("用户未登录")`
  - `UgcContentController.deleteContent:148` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "删除失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 146 行）：`return ResponseEntity.ok(ApiResponse.success("删除成功", result));`
  - Controller 返回（第 148 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "删除失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Long userId = getUserIdFromUserDetails(userDetails);
            boolean result = ugcContentService.deleteContent(id, userId);
            return ResponseEntity.ok(ApiResponse.success("删除成功", result));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "删除失败：" + e.getMessage()));
        }
```

`UgcContentServiceImpl.deleteContent`（`src/main/java/com/petshop/service/impl/UgcContentServiceImpl.java:48`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（UgcContentServiceImpl.deleteContent），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。