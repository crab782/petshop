# marketing（营销）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/marketing-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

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
| Controller 数 | 3 |
| 接口数 | 30 |
| 有数据库读取的接口 | 3 |
| 有数据库写入（INSERT/UPDATE/DELETE）的接口 | 2 |
| 调用链带 @Transactional 的接口 | 0 |
| 调用链带缓存注解/缓存访问的接口 | 0 |
| 有第三方 HTTP/SDK 调用的接口 | 0 |
| 有事件发布/消息/WebSocket 推送的接口 | 0 |
| 调用链分析失败的接口 | 0 |

## 3. 接口调用链索引

| # | 接口 | Controller.方法 | 调用链摘要 | 数据表 | 事务 | 副作用 | 待确认项数 |
|---:|---|---|---|---|---|---|---:|
| 1 | `POST /api/v1/coupons` | `CouponController.createCoupon` | CouponController.createCoupon → CouponController.getUserId → CouponServiceImpl.createCoupon | — | — | — | 2 |
| 2 | `POST /api/v1/coupons/{id}/claim` | `CouponController.claimCoupon` | CouponController.claimCoupon → CouponServiceImpl.claimCoupon | — | — | — | 2 |
| 3 | `POST /api/v1/coupons/{id}/use` | `CouponController.useCoupon` | CouponController.useCoupon → CouponServiceImpl.useCoupon | — | — | — | 2 |
| 4 | `GET /api/v1/coupons/{id}/statistics` | `CouponController.getCouponStatistics` | CouponController.getCouponStatistics → CouponServiceImpl.getCouponStatistics | — | — | — | 2 |
| 5 | `GET /api/v1/coupons/available` | `CouponController.getAvailableCoupons` | CouponController.getAvailableCoupons → CouponServiceImpl.getAvailableCoupons | — | — | — | 2 |
| 6 | `GET /api/v1/coupons/user/{userId}` | `CouponController.getUserCoupons` | CouponController.getUserCoupons → CouponServiceImpl.getUserCoupons | — | — | — | 2 |
| 7 | `GET /api/v1/coupons/{id}` | `CouponController.getCouponById` | CouponController.getCouponById → BaseMapper.selectById[READ] | coupon | — | DB读 | 1 |
| 8 | `DELETE /api/v1/coupons/{id}` | `CouponController.deleteCoupon` | CouponController.deleteCoupon → BaseMapper.selectById[READ] | coupon | — | DB写、DB读 | 1 |
| 9 | `PUT /api/v1/coupons/{id}/status` | `CouponController.updateCouponStatus` | CouponController.updateCouponStatus → BaseMapper.selectById[READ] | coupon | — | DB写、DB读 | 1 |
| 10 | `POST /api/v1/membership/levels` | `MembershipController.createMembershipLevel` | MembershipController.createMembershipLevel → MembershipServiceImpl.createMembershipLevel | — | — | — | 1 |
| 11 | `GET /api/v1/membership/level/{userId}` | `MembershipController.calculateUserLevel` | MembershipController.calculateUserLevel → MembershipServiceImpl.calculateUserLevel | — | — | — | 1 |
| 12 | `POST /api/v1/membership/points` | `MembershipController.updatePoints` | MembershipController.updatePoints → MembershipServiceImpl.updatePoints | — | — | — | 1 |
| 13 | `GET /api/v1/membership/benefits/{levelId}` | `MembershipController.getMembershipBenefits` | MembershipController.getMembershipBenefits → MembershipServiceImpl.getMembershipBenefits | — | — | — | 1 |
| 14 | `GET /api/v1/membership/levels` | `MembershipController.getAllLevels` | MembershipController.getAllLevels → MembershipServiceImpl.findLevelsWithPage | — | — | — | 1 |
| 15 | `GET /api/v1/membership/levels/active` | `MembershipController.getActiveLevels` | MembershipController.getActiveLevels → MembershipServiceImpl.findActiveLevels | — | — | — | 1 |
| 16 | `PUT /api/v1/membership/levels/{id}` | `MembershipController.updateLevel` | MembershipController.updateLevel → MembershipServiceImpl.updateLevel | — | — | — | 1 |
| 17 | `DELETE /api/v1/membership/levels/{id}` | `MembershipController.deleteLevel` | MembershipController.deleteLevel → MembershipServiceImpl.deleteLevel | — | — | — | 1 |
| 18 | `GET /api/admin/marketing-channels` | `MarketingChannelController.getChannels` | MarketingChannelController.getChannels → MarketingChannelServiceImpl.getChannels | — | — | — | 1 |
| 19 | `GET /api/admin/marketing-channels/search` | `MarketingChannelController.searchChannels` | MarketingChannelController.searchChannels → MarketingChannelServiceImpl.searchChannels | — | — | — | 1 |
| 20 | `GET /api/admin/marketing-channels/{id}` | `MarketingChannelController.getChannelById` | MarketingChannelController.getChannelById → MarketingChannelServiceImpl.getChannelById | — | — | — | 1 |
| 21 | `POST /api/admin/marketing-channels` | `MarketingChannelController.createChannel` | MarketingChannelController.createChannel → MarketingChannelServiceImpl.createChannel | — | — | — | 1 |
| 22 | `PUT /api/admin/marketing-channels/{id}` | `MarketingChannelController.updateChannel` | MarketingChannelController.updateChannel → MarketingChannelServiceImpl.updateChannel | — | — | — | 1 |
| 23 | `DELETE /api/admin/marketing-channels/{id}` | `MarketingChannelController.deleteChannel` | MarketingChannelController.deleteChannel → MarketingChannelServiceImpl.deleteChannel | — | — | — | 1 |
| 24 | `DELETE /api/admin/marketing-channels/batch` | `MarketingChannelController.batchDeleteChannels` | MarketingChannelController.batchDeleteChannels → MarketingChannelServiceImpl.batchDeleteChannels | — | — | — | 1 |
| 25 | `PUT /api/admin/marketing-channels/{id}/activate` | `MarketingChannelController.activateChannel` | MarketingChannelController.activateChannel → MarketingChannelServiceImpl.activateChannel | — | — | — | 1 |
| 26 | `PUT /api/admin/marketing-channels/{id}/deactivate` | `MarketingChannelController.deactivateChannel` | MarketingChannelController.deactivateChannel → MarketingChannelServiceImpl.deactivateChannel | — | — | — | 1 |
| 27 | `GET /api/admin/marketing-channels/{id}/stats` | `MarketingChannelController.getChannelStatistics` | MarketingChannelController.getChannelStatistics → MarketingChannelServiceImpl.getChannelStatistics | — | — | — | 1 |
| 28 | `GET /api/admin/marketing-channels/overview` | `MarketingChannelController.getMarketingOverview` | MarketingChannelController.getMarketingOverview → MarketingChannelServiceImpl.getMarketingOverview | — | — | — | 1 |
| 29 | `GET /api/admin/marketing-channels/stats/date-range` | `MarketingChannelController.getChannelStatsByDateRange` | MarketingChannelController.getChannelStatsByDateRange → MarketingChannelServiceImpl.getChannelStatsByDateRange | — | — | — | 1 |
| 30 | `GET /api/admin/marketing-channels/{id}/analyze` | `MarketingChannelController.analyzeChannelEffectiveness` | MarketingChannelController.analyzeChannelEffectiveness → MarketingChannelServiceImpl.analyzeChannelEffectiveness | — | — | — | 1 |

## 4. 逐接口调用链明细

### 1. `POST /api/v1/coupons` — 创建优惠券：创建新的优惠券

- **接口标识**：`POST /api/v1/coupons`（Controller：`CouponController.createCoupon`，`src/main/java/com/petshop/controller/CouponController.java:27`；方法头行 `28`）
- **模块/用途**：`marketing`；创建优惠券：创建新的优惠券
- **返回类型**：`ApiResponse<Coupon>`

**主要调用链**

- `CouponController.createCoupon`（`src/main/java/com/petshop/controller/CouponController.java:28`）
  - `CouponController.getUserId`（`src/main/java/com/petshop/controller/CouponController.java:112`）
  - `CouponServiceImpl.createCoupon`（`src/main/java/com/petshop/service/impl/CouponServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CouponController.createCoupon` → `CouponController.getUserId` [遗留核心业务]（CouponController:31）；`CouponController.createCoupon` → `CouponServiceImpl.createCoupon` [遗留核心业务]（CouponController:32）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CouponServiceImpl.createCoupon`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 32 行）：`return couponService.createCoupon(request, createdBy);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Long createdBy = getUserId(userDetails);
        return couponService.createCoupon(request, createdBy);
```

`CouponServiceImpl.createCoupon`（`src/main/java/com/petshop/service/impl/CouponServiceImpl.java:20`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：CouponController.createCoupon:32 接收者 couponService 静态匹配到多个实现类：CouponServiceImpl, CouponServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（CouponServiceImpl.createCoupon），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 2. `POST /api/v1/coupons/{id}/claim` — 领取优惠券：用户领取优惠券

- **接口标识**：`POST /api/v1/coupons/{id}/claim`（Controller：`CouponController.claimCoupon`，`src/main/java/com/petshop/controller/CouponController.java:36`；方法头行 `37`）
- **模块/用途**：`marketing`；领取优惠券：用户领取优惠券
- **返回类型**：`ApiResponse<Coupon>`

**主要调用链**

- `CouponController.claimCoupon`（`src/main/java/com/petshop/controller/CouponController.java:37`）
  - `CouponServiceImpl.claimCoupon`（`src/main/java/com/petshop/service/impl/CouponServiceImpl.java:25`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CouponController.claimCoupon` → `CouponServiceImpl.claimCoupon` [遗留核心业务]（CouponController:40）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CouponServiceImpl.claimCoupon`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 40 行）：`return couponService.claimCoupon(id, userId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return couponService.claimCoupon(id, userId);
```

`CouponServiceImpl.claimCoupon`（`src/main/java/com/petshop/service/impl/CouponServiceImpl.java:25`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：CouponController.claimCoupon:40 接收者 couponService 静态匹配到多个实现类：CouponServiceImpl, CouponServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（CouponServiceImpl.claimCoupon），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 3. `POST /api/v1/coupons/{id}/use` — 使用优惠券：订单使用优惠券

- **接口标识**：`POST /api/v1/coupons/{id}/use`（Controller：`CouponController.useCoupon`，`src/main/java/com/petshop/controller/CouponController.java:44`；方法头行 `45`）
- **模块/用途**：`marketing`；使用优惠券：订单使用优惠券
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `CouponController.useCoupon`（`src/main/java/com/petshop/controller/CouponController.java:45`）
  - `CouponServiceImpl.useCoupon`（`src/main/java/com/petshop/service/marketing/impl/CouponServiceImpl.java:54`）
  - `CouponServiceImpl.useCoupon`（`src/main/java/com/petshop/service/impl/CouponServiceImpl.java:30`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CouponController.useCoupon` → `CouponServiceImpl.useCoupon` [遗留核心业务]（CouponController:48）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CouponServiceImpl.useCoupon`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 48 行）：`return couponService.useCoupon(id, request);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return couponService.useCoupon(id, request);
```

`CouponServiceImpl.useCoupon`（`src/main/java/com/petshop/service/marketing/impl/CouponServiceImpl.java:54`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：CouponController.useCoupon:48 接收者 couponService 静态匹配到多个实现类：CouponServiceImpl, CouponServiceImpl；已全部展开，运行时选择待确认；CouponController.useCoupon:48 接收者 couponService 静态匹配到多个实现类：CouponServiceImpl, CouponServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（CouponServiceImpl.useCoupon），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 4. `GET /api/v1/coupons/{id}/statistics` — 获取优惠券统计：获取优惠券使用统计数据

- **接口标识**：`GET /api/v1/coupons/{id}/statistics`（Controller：`CouponController.getCouponStatistics`，`src/main/java/com/petshop/controller/CouponController.java:52`；方法头行 `53`）
- **模块/用途**：`marketing`；获取优惠券统计：获取优惠券使用统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `CouponController.getCouponStatistics`（`src/main/java/com/petshop/controller/CouponController.java:53`）
  - `CouponServiceImpl.getCouponStatistics`（`src/main/java/com/petshop/service/impl/CouponServiceImpl.java:35`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CouponController.getCouponStatistics` → `CouponServiceImpl.getCouponStatistics` [遗留核心业务]（CouponController:55）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CouponServiceImpl.getCouponStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 55 行）：`return couponService.getCouponStatistics(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return couponService.getCouponStatistics(id);
```

`CouponServiceImpl.getCouponStatistics`（`src/main/java/com/petshop/service/impl/CouponServiceImpl.java:35`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：CouponController.getCouponStatistics:55 接收者 couponService 静态匹配到多个实现类：CouponServiceImpl, CouponServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（CouponServiceImpl.getCouponStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 5. `GET /api/v1/coupons/available` — 获取可用优惠券列表：获取用户可领取的优惠券列表

- **接口标识**：`GET /api/v1/coupons/available`（Controller：`CouponController.getAvailableCoupons`，`src/main/java/com/petshop/controller/CouponController.java:59`；方法头行 `60`）
- **模块/用途**：`marketing`；获取可用优惠券列表：获取用户可领取的优惠券列表
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `CouponController.getAvailableCoupons`（`src/main/java/com/petshop/controller/CouponController.java:60`）
  - `CouponServiceImpl.getAvailableCoupons`（`src/main/java/com/petshop/service/impl/CouponServiceImpl.java:40`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CouponController.getAvailableCoupons` → `CouponServiceImpl.getAvailableCoupons` [遗留核心业务]（CouponController:63）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CouponServiceImpl.getAvailableCoupons`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 63 行）：`return couponService.getAvailableCoupons(userId, merchantId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return couponService.getAvailableCoupons(userId, merchantId);
```

`CouponServiceImpl.getAvailableCoupons`（`src/main/java/com/petshop/service/impl/CouponServiceImpl.java:40`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：CouponController.getAvailableCoupons:63 接收者 couponService 静态匹配到多个实现类：CouponServiceImpl, CouponServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（CouponServiceImpl.getAvailableCoupons），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 6. `GET /api/v1/coupons/user/{userId}` — 获取用户优惠券列表：获取用户已领取的优惠券列表

- **接口标识**：`GET /api/v1/coupons/user/{userId}`（Controller：`CouponController.getUserCoupons`，`src/main/java/com/petshop/controller/CouponController.java:67`；方法头行 `68`）
- **模块/用途**：`marketing`；获取用户优惠券列表：获取用户已领取的优惠券列表
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `CouponController.getUserCoupons`（`src/main/java/com/petshop/controller/CouponController.java:68`）
  - `CouponServiceImpl.getUserCoupons`（`src/main/java/com/petshop/service/impl/CouponServiceImpl.java:45`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CouponController.getUserCoupons` → `CouponServiceImpl.getUserCoupons` [遗留核心业务]（CouponController:71）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CouponServiceImpl.getUserCoupons`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 71 行）：`return couponService.getUserCoupons(userId, status);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return couponService.getUserCoupons(userId, status);
```

`CouponServiceImpl.getUserCoupons`（`src/main/java/com/petshop/service/impl/CouponServiceImpl.java:45`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：CouponController.getUserCoupons:71 接收者 couponService 静态匹配到多个实现类：CouponServiceImpl, CouponServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（CouponServiceImpl.getUserCoupons），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 7. `GET /api/v1/coupons/{id}` — 获取优惠券详情：根据ID获取优惠券详情

- **接口标识**：`GET /api/v1/coupons/{id}`（Controller：`CouponController.getCouponById`，`src/main/java/com/petshop/controller/CouponController.java:75`；方法头行 `76`）
- **模块/用途**：`marketing`；获取优惠券详情：根据ID获取优惠券详情
- **返回类型**：`ApiResponse<Coupon>`

**主要调用链**

- `CouponController.getCouponById`（`src/main/java/com/petshop/controller/CouponController.java:76`）
  - `BaseMapper.selectById` **[READ]** 表 `coupon`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/marketing/impl/CouponServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/CouponController.java:76）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`coupon`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`BaseMapper.selectById` 查 `coupon`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `coupon == null` 时 → `return ApiResponse.error("优惠券不存在")`（CouponController.getCouponById:79）。
- **关键分支条件**：
  - [拒绝/异常] `CouponController.getCouponById:79` `coupon == null` → `return ApiResponse.error("优惠券不存在")`
- **异常触发条件**：
  - `CouponController.getCouponById:80` 错误返回：`return ApiResponse.error("优惠券不存在");`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 80 行）：`return ApiResponse.error("优惠券不存在");`
  - Controller 返回（第 82 行）：`return ApiResponse.success(coupon);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Coupon coupon = couponService.getById(id);
        if (coupon == null) {
            return ApiResponse.error("优惠券不存在");
        }
        return ApiResponse.success(coupon);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 8. `DELETE /api/v1/coupons/{id}` — 删除优惠券：删除优惠券（软删除，设置状态为deleted）

- **接口标识**：`DELETE /api/v1/coupons/{id}`（Controller：`CouponController.deleteCoupon`，`src/main/java/com/petshop/controller/CouponController.java:86`；方法头行 `87`）
- **模块/用途**：`marketing`；删除优惠券：删除优惠券（软删除，设置状态为deleted）
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `CouponController.deleteCoupon`（`src/main/java/com/petshop/controller/CouponController.java:87`）
  - `BaseMapper.selectById` **[READ]** 表 `coupon`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/marketing/impl/CouponServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/CouponController.java:87）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `BaseMapper.updateById` **[UPDATE]** 表 `coupon`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/controller/CouponController.java:87（BaseMapper 内置方法）`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `coupon`（`BaseMapper.updateById`，字段：status）
- **关联数据表**：`coupon`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `coupon`：可写字段/赋值 [status]（CouponController.deleteCoupon 内变量 `coupon` 的 setter）；`BaseMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `coupon == null` 时 → `return ApiResponse.error("优惠券不存在")`（CouponController.deleteCoupon:90）。
- **关键分支条件**：
  - [拒绝/异常] `CouponController.deleteCoupon:90` `coupon == null` → `return ApiResponse.error("优惠券不存在")`
- **异常触发条件**：
  - `CouponController.deleteCoupon:91` 错误返回：`return ApiResponse.error("优惠券不存在");`
- **数据修改及副作用明细**：
  - `CouponController.deleteCoupon:94` → `BaseMapper.updateById` **UPDATE** `coupon`；字段：status（CouponController.deleteCoupon 内变量 `coupon` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`BaseMapper.selectById`→`coupon`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`coupon` UNIQUE(coupon_code)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`coupon` 先读后写（`BaseMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 91 行）：`return ApiResponse.error("优惠券不存在");`
  - Controller 返回（第 95 行）：`return ApiResponse.success("删除成功", null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Coupon coupon = couponService.getById(id);
        if (coupon == null) {
            return ApiResponse.error("优惠券不存在");
        }
        coupon.setStatus("deleted");
        couponService.updateById(coupon);
        return ApiResponse.success("删除成功", null);
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 9. `PUT /api/v1/coupons/{id}/status` — 更新优惠券状态：启用或禁用优惠券

- **接口标识**：`PUT /api/v1/coupons/{id}/status`（Controller：`CouponController.updateCouponStatus`，`src/main/java/com/petshop/controller/CouponController.java:99`；方法头行 `100`）
- **模块/用途**：`marketing`；更新优惠券状态：启用或禁用优惠券
- **返回类型**：`ApiResponse<Coupon>`

**主要调用链**

- `CouponController.updateCouponStatus`（`src/main/java/com/petshop/controller/CouponController.java:100`）
  - `BaseMapper.selectById` **[READ]** 表 `coupon`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/marketing/impl/CouponServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/CouponController.java:100）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `BaseMapper.updateById` **[UPDATE]** 表 `coupon`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/controller/CouponController.java:100（BaseMapper 内置方法）`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `coupon`（`BaseMapper.updateById`，字段：status）
- **关联数据表**：`coupon`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `coupon`：可写字段/赋值 [status]（CouponController.updateCouponStatus 内变量 `coupon` 的 setter）；`BaseMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `coupon == null` 时 → `return ApiResponse.error("优惠券不存在")`（CouponController.updateCouponStatus:104）。
- **关键分支条件**：
  - [拒绝/异常] `CouponController.updateCouponStatus:104` `coupon == null` → `return ApiResponse.error("优惠券不存在")`
- **异常触发条件**：
  - `CouponController.updateCouponStatus:105` 错误返回：`return ApiResponse.error("优惠券不存在");`
- **数据修改及副作用明细**：
  - `CouponController.updateCouponStatus:108` → `BaseMapper.updateById` **UPDATE** `coupon`；字段：status（CouponController.updateCouponStatus 内变量 `coupon` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`BaseMapper.selectById`→`coupon`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`coupon` UNIQUE(coupon_code)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`coupon` 先读后写（`BaseMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 105 行）：`return ApiResponse.error("优惠券不存在");`
  - Controller 返回（第 109 行）：`return ApiResponse.success("状态更新成功", coupon);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Coupon coupon = couponService.getById(id);
        if (coupon == null) {
            return ApiResponse.error("优惠券不存在");
        }
        coupon.setStatus(status);
        couponService.updateById(coupon);
        return ApiResponse.success("状态更新成功", coupon);
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 10. `POST /api/v1/membership/levels` — 创建会员等级：创建新的会员等级

- **接口标识**：`POST /api/v1/membership/levels`（Controller：`MembershipController.createMembershipLevel`，`src/main/java/com/petshop/controller/MembershipController.java:27`；方法头行 `29`）
- **模块/用途**：`marketing`；创建会员等级：创建新的会员等级
- **返回类型**：`ApiResponse<MembershipLevel>`

**主要调用链**

- `MembershipController.createMembershipLevel`（`src/main/java/com/petshop/controller/MembershipController.java:29`）
  - `MembershipServiceImpl.createMembershipLevel`（`src/main/java/com/petshop/service/impl/MembershipServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MembershipController.createMembershipLevel` → `MembershipServiceImpl.createMembershipLevel` [遗留核心业务]（MembershipController:31）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MembershipServiceImpl.createMembershipLevel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；request: @Valid。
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
  - Controller 返回（第 32 行）：`return ApiResponse.success(level);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        MembershipLevel level = membershipService.createMembershipLevel(request);
        return ApiResponse.success(level);
```

`MembershipServiceImpl.createMembershipLevel`（`src/main/java/com/petshop/service/impl/MembershipServiceImpl.java:24`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MembershipServiceImpl.createMembershipLevel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 11. `GET /api/v1/membership/level/{userId}` — 计算用户会员等级：根据用户信息计算当前会员等级

- **接口标识**：`GET /api/v1/membership/level/{userId}`（Controller：`MembershipController.calculateUserLevel`，`src/main/java/com/petshop/controller/MembershipController.java:36`；方法头行 `37`）
- **模块/用途**：`marketing`；计算用户会员等级：根据用户信息计算当前会员等级
- **返回类型**：`ApiResponse<MembershipLevel>`

**主要调用链**

- `MembershipController.calculateUserLevel`（`src/main/java/com/petshop/controller/MembershipController.java:37`）
  - `MembershipServiceImpl.calculateUserLevel`（`src/main/java/com/petshop/service/impl/MembershipServiceImpl.java:89`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MembershipController.calculateUserLevel` → `MembershipServiceImpl.calculateUserLevel` [遗留核心业务]（MembershipController:39）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MembershipServiceImpl.calculateUserLevel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 39 行）：`return membershipService.calculateUserLevel(userId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return membershipService.calculateUserLevel(userId);
```

`MembershipServiceImpl.calculateUserLevel`（`src/main/java/com/petshop/service/impl/MembershipServiceImpl.java:89`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MembershipServiceImpl.calculateUserLevel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 12. `POST /api/v1/membership/points` — 更新会员积分：增加或减少会员积分

- **接口标识**：`POST /api/v1/membership/points`（Controller：`MembershipController.updatePoints`，`src/main/java/com/petshop/controller/MembershipController.java:43`；方法头行 `45`）
- **模块/用途**：`marketing`；更新会员积分：增加或减少会员积分
- **返回类型**：`ApiResponse<Integer>`

**主要调用链**

- `MembershipController.updatePoints`（`src/main/java/com/petshop/controller/MembershipController.java:45`）
  - `MembershipServiceImpl.updatePoints`（`src/main/java/com/petshop/service/impl/MembershipServiceImpl.java:94`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MembershipController.updatePoints` → `MembershipServiceImpl.updatePoints` [遗留核心业务]（MembershipController:47）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MembershipServiceImpl.updatePoints`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")；request: @Valid。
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
  - Controller 返回（第 47 行）：`return membershipService.updatePoints(request.getUserId(), request);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return membershipService.updatePoints(request.getUserId(), request);
```

`MembershipServiceImpl.updatePoints`（`src/main/java/com/petshop/service/impl/MembershipServiceImpl.java:94`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MembershipServiceImpl.updatePoints），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 13. `GET /api/v1/membership/benefits/{levelId}` — 获取会员权益：获取指定会员等级的权益详情

- **接口标识**：`GET /api/v1/membership/benefits/{levelId}`（Controller：`MembershipController.getMembershipBenefits`，`src/main/java/com/petshop/controller/MembershipController.java:51`；方法头行 `52`）
- **模块/用途**：`marketing`；获取会员权益：获取指定会员等级的权益详情
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `MembershipController.getMembershipBenefits`（`src/main/java/com/petshop/controller/MembershipController.java:52`）
  - `MembershipServiceImpl.getMembershipBenefits`（`src/main/java/com/petshop/service/impl/MembershipServiceImpl.java:99`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MembershipController.getMembershipBenefits` → `MembershipServiceImpl.getMembershipBenefits` [遗留核心业务]（MembershipController:54）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MembershipServiceImpl.getMembershipBenefits`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 54 行）：`return membershipService.getMembershipBenefits(levelId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return membershipService.getMembershipBenefits(levelId);
```

`MembershipServiceImpl.getMembershipBenefits`（`src/main/java/com/petshop/service/impl/MembershipServiceImpl.java:99`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MembershipServiceImpl.getMembershipBenefits），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 14. `GET /api/v1/membership/levels` — 获取所有会员等级：获取所有会员等级列表

- **接口标识**：`GET /api/v1/membership/levels`（Controller：`MembershipController.getAllLevels`，`src/main/java/com/petshop/controller/MembershipController.java:58`；方法头行 `59`）
- **模块/用途**：`marketing`；获取所有会员等级：获取所有会员等级列表
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `MembershipController.getAllLevels`（`src/main/java/com/petshop/controller/MembershipController.java:59`）
  - `MembershipServiceImpl.findLevelsWithPage`（`src/main/java/com/petshop/service/impl/MembershipServiceImpl.java:44`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MembershipController.getAllLevels` → `MembershipServiceImpl.findLevelsWithPage` [遗留核心业务]（MembershipController:64）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MembershipServiceImpl.findLevelsWithPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 65 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = membershipService.findLevelsWithPage(keyword, status, page, size);
        return ApiResponse.success(result);
```

`MembershipServiceImpl.findLevelsWithPage`（`src/main/java/com/petshop/service/impl/MembershipServiceImpl.java:44`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MembershipServiceImpl.findLevelsWithPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 15. `GET /api/v1/membership/levels/active` — 获取活跃会员等级：获取所有活跃状态的会员等级

- **接口标识**：`GET /api/v1/membership/levels/active`（Controller：`MembershipController.getActiveLevels`，`src/main/java/com/petshop/controller/MembershipController.java:69`；方法头行 `70`）
- **模块/用途**：`marketing`；获取活跃会员等级：获取所有活跃状态的会员等级
- **返回类型**：`ApiResponse<java.util.List<MembershipLevel>>`

**主要调用链**

- `MembershipController.getActiveLevels`（`src/main/java/com/petshop/controller/MembershipController.java:70`）
  - `MembershipServiceImpl.findActiveLevels`（`src/main/java/com/petshop/service/impl/MembershipServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MembershipController.getActiveLevels` → `MembershipServiceImpl.findActiveLevels` [遗留核心业务]（MembershipController:71）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MembershipServiceImpl.findActiveLevels`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 71 行）：`return ApiResponse.success(membershipService.findActiveLevels());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(membershipService.findActiveLevels());
```

`MembershipServiceImpl.findActiveLevels`（`src/main/java/com/petshop/service/impl/MembershipServiceImpl.java:39`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MembershipServiceImpl.findActiveLevels），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 16. `PUT /api/v1/membership/levels/{id}` — 更新会员等级：更新指定会员等级信息

- **接口标识**：`PUT /api/v1/membership/levels/{id}`（Controller：`MembershipController.updateLevel`，`src/main/java/com/petshop/controller/MembershipController.java:75`；方法头行 `77`）
- **模块/用途**：`marketing`；更新会员等级：更新指定会员等级信息
- **返回类型**：`ApiResponse<MembershipLevel>`

**主要调用链**

- `MembershipController.updateLevel`（`src/main/java/com/petshop/controller/MembershipController.java:77`）
  - `MembershipServiceImpl.updateLevel`（`src/main/java/com/petshop/service/impl/MembershipServiceImpl.java:49`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MembershipController.updateLevel` → `MembershipServiceImpl.updateLevel` [遗留核心业务]（MembershipController:80）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MembershipServiceImpl.updateLevel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 81 行）：`return ApiResponse.success(updated);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        MembershipLevel updated = membershipService.updateLevel(id, level);
        return ApiResponse.success(updated);
```

`MembershipServiceImpl.updateLevel`（`src/main/java/com/petshop/service/impl/MembershipServiceImpl.java:49`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MembershipServiceImpl.updateLevel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 17. `DELETE /api/v1/membership/levels/{id}` — 删除会员等级：删除指定的会员等级

- **接口标识**：`DELETE /api/v1/membership/levels/{id}`（Controller：`MembershipController.deleteLevel`，`src/main/java/com/petshop/controller/MembershipController.java:85`；方法头行 `87`）
- **模块/用途**：`marketing`；删除会员等级：删除指定的会员等级
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `MembershipController.deleteLevel`（`src/main/java/com/petshop/controller/MembershipController.java:87`）
  - `MembershipServiceImpl.deleteLevel`（`src/main/java/com/petshop/service/impl/MembershipServiceImpl.java:54`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MembershipController.deleteLevel` → `MembershipServiceImpl.deleteLevel` [遗留核心业务]（MembershipController:89）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MembershipServiceImpl.deleteLevel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 90 行）：`return ApiResponse.success("删除成功", null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        membershipService.deleteLevel(id);
        return ApiResponse.success("删除成功", null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MembershipServiceImpl.deleteLevel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 18. `GET /api/admin/marketing-channels` — 获取推广渠道分页列表：获取所有推广渠道的分页列表，支持分页和排序

- **接口标识**：`GET /api/admin/marketing-channels`（Controller：`MarketingChannelController.getChannels`，`src/main/java/com/petshop/controller/api/MarketingChannelController.java:34`；方法头行 `35`）
- **模块/用途**：`marketing`；获取推广渠道分页列表：获取所有推广渠道的分页列表，支持分页和排序
- **返回类型**：`ResponseEntity<ApiResponse<PageResponse<MarketingChannelDTO>>>`

**主要调用链**

- `MarketingChannelController.getChannels`（`src/main/java/com/petshop/controller/api/MarketingChannelController.java:35`）
  - `MarketingChannelServiceImpl.getChannels`（`src/main/java/com/petshop/service/impl/MarketingChannelServiceImpl.java:27`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MarketingChannelController.getChannels` → `MarketingChannelServiceImpl.getChannels` [遗留核心业务]（MarketingChannelController:44）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MarketingChannelServiceImpl.getChannels`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `MarketingChannelController.getChannels:56` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取推广渠道列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 54 行）：`return ResponseEntity.ok(ApiResponse.success(response));`
  - Controller 返回（第 56 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取推广渠道列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Sort sort = "asc".equalsIgnoreCase(sortOrder) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
            Pageable pageable = PageRequest.of(page, pageSize, sort);

            Page<MarketingChannelDTO> channelPage = marketingChannelService.getChannels(pageable);

            PageResponse<MarketingChannelDTO> response = PageResponse.<MarketingChannelDTO>builder()
                    .data(channelPage.getContent())
                    .total(channelPage.getTotalElements())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages(channelPage.getTotalPages())
                    .build();

            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取推广渠道列表失败：" + e.getMessage()));
        }
```

`MarketingChannelServiceImpl.getChannels`（`src/main/java/com/petshop/service/impl/MarketingChannelServiceImpl.java:27`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MarketingChannelServiceImpl.getChannels），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 19. `GET /api/admin/marketing-channels/search` — 搜索推广渠道：根据关键字、类型和状态搜索推广渠道

- **接口标识**：`GET /api/admin/marketing-channels/search`（Controller：`MarketingChannelController.searchChannels`，`src/main/java/com/petshop/controller/api/MarketingChannelController.java:62`；方法头行 `63`）
- **模块/用途**：`marketing`；搜索推广渠道：根据关键字、类型和状态搜索推广渠道
- **返回类型**：`ResponseEntity<ApiResponse<PageResponse<MarketingChannelDTO>>>`

**主要调用链**

- `MarketingChannelController.searchChannels`（`src/main/java/com/petshop/controller/api/MarketingChannelController.java:63`）
  - `MarketingChannelServiceImpl.searchChannels`（`src/main/java/com/petshop/service/impl/MarketingChannelServiceImpl.java:32`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MarketingChannelController.searchChannels` → `MarketingChannelServiceImpl.searchChannels` [遗留核心业务]（MarketingChannelController:75）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MarketingChannelServiceImpl.searchChannels`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `MarketingChannelController.searchChannels:87` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "搜索推广渠道失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 85 行）：`return ResponseEntity.ok(ApiResponse.success(response));`
  - Controller 返回（第 87 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "搜索推广渠道失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Sort sort = "asc".equalsIgnoreCase(sortOrder) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
            Pageable pageable = PageRequest.of(page, pageSize, sort);

            Page<MarketingChannelDTO> channelPage = marketingChannelService.searchChannels(keyword, type, status, pageable);

            PageResponse<MarketingChannelDTO> response = PageResponse.<MarketingChannelDTO>builder()
                    .data(channelPage.getContent())
                    .total(channelPage.getTotalElements())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages(channelPage.getTotalPages())
                    .build();

            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "搜索推广渠道失败：" + e.getMessage()));
        }
```

`MarketingChannelServiceImpl.searchChannels`（`src/main/java/com/petshop/service/impl/MarketingChannelServiceImpl.java:32`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MarketingChannelServiceImpl.searchChannels），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 20. `GET /api/admin/marketing-channels/{id}` — 获取推广渠道详情：根据 ID 获取推广渠道的详细信息

- **接口标识**：`GET /api/admin/marketing-channels/{id}`（Controller：`MarketingChannelController.getChannelById`，`src/main/java/com/petshop/controller/api/MarketingChannelController.java:93`；方法头行 `94`）
- **模块/用途**：`marketing`；获取推广渠道详情：根据 ID 获取推广渠道的详细信息
- **返回类型**：`ResponseEntity<ApiResponse<MarketingChannelDTO>>`

**主要调用链**

- `MarketingChannelController.getChannelById`（`src/main/java/com/petshop/controller/api/MarketingChannelController.java:94`）
  - `MarketingChannelServiceImpl.getChannelById`（`src/main/java/com/petshop/service/impl/MarketingChannelServiceImpl.java:17`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MarketingChannelController.getChannelById` → `MarketingChannelServiceImpl.getChannelById` [遗留核心业务]（MarketingChannelController:97）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MarketingChannelServiceImpl.getChannelById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `channel == null` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "推广渠道不存在"))`（MarketingChannelController.getChannelById:98）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `MarketingChannelController.getChannelById:98` `channel == null` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "推广渠道不存在"))`
- **异常触发条件**：
  - `MarketingChannelController.getChannelById:99` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "推广渠道不存在"));`
  - `MarketingChannelController.getChannelById:104` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取推广渠道详情失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 99 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "推广渠道不存在"));`
  - Controller 返回（第 102 行）：`return ResponseEntity.ok(ApiResponse.success(channel));`
  - Controller 返回（第 104 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取推广渠道详情失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            MarketingChannelDTO channel = marketingChannelService.getChannelById(id);
            if (channel == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "推广渠道不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success(channel));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取推广渠道详情失败：" + e.getMessage()));
        }
```

`MarketingChannelServiceImpl.getChannelById`（`src/main/java/com/petshop/service/impl/MarketingChannelServiceImpl.java:17`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MarketingChannelServiceImpl.getChannelById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 21. `POST /api/admin/marketing-channels` — 创建推广渠道：创建新的推广渠道

- **接口标识**：`POST /api/admin/marketing-channels`（Controller：`MarketingChannelController.createChannel`，`src/main/java/com/petshop/controller/api/MarketingChannelController.java:110`；方法头行 `111`）
- **模块/用途**：`marketing`；创建推广渠道：创建新的推广渠道
- **返回类型**：`ResponseEntity<ApiResponse<MarketingChannelDTO>>`

**主要调用链**

- `MarketingChannelController.createChannel`（`src/main/java/com/petshop/controller/api/MarketingChannelController.java:111`）
  - `MarketingChannelServiceImpl.createChannel`（`src/main/java/com/petshop/service/impl/MarketingChannelServiceImpl.java:37`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MarketingChannelController.createChannel` → `MarketingChannelServiceImpl.createChannel` [遗留核心业务]（MarketingChannelController:114）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MarketingChannelServiceImpl.createChannel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `MarketingChannelController.createChannel:115` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("创建成功", created));`
  - `MarketingChannelController.createChannel:118` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "创建推广渠道失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 115 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("创建成功", created));`
  - Controller 返回（第 118 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "创建推广渠道失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            MarketingChannelDTO created = marketingChannelService.createChannel(channelDTO);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建推广渠道失败：" + e.getMessage()));
        }
```

`MarketingChannelServiceImpl.createChannel`（`src/main/java/com/petshop/service/impl/MarketingChannelServiceImpl.java:37`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MarketingChannelServiceImpl.createChannel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 22. `PUT /api/admin/marketing-channels/{id}` — 更新推广渠道：根据 ID 更新推广渠道信息

- **接口标识**：`PUT /api/admin/marketing-channels/{id}`（Controller：`MarketingChannelController.updateChannel`，`src/main/java/com/petshop/controller/api/MarketingChannelController.java:124`；方法头行 `125`）
- **模块/用途**：`marketing`；更新推广渠道：根据 ID 更新推广渠道信息
- **返回类型**：`ResponseEntity<ApiResponse<MarketingChannelDTO>>`

**主要调用链**

- `MarketingChannelController.updateChannel`（`src/main/java/com/petshop/controller/api/MarketingChannelController.java:125`）
  - `MarketingChannelServiceImpl.updateChannel`（`src/main/java/com/petshop/service/impl/MarketingChannelServiceImpl.java:42`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MarketingChannelController.updateChannel` → `MarketingChannelServiceImpl.updateChannel` [遗留核心业务]（MarketingChannelController:130）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MarketingChannelServiceImpl.updateChannel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `MarketingChannelController.updateChannel:133` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "更新推广渠道失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 131 行）：`return ResponseEntity.ok(ApiResponse.success("更新成功", updated));`
  - Controller 返回（第 133 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "更新推广渠道失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            channelDTO.setId(id);
            MarketingChannelDTO updated = marketingChannelService.updateChannel(channelDTO);
            return ResponseEntity.ok(ApiResponse.success("更新成功", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新推广渠道失败：" + e.getMessage()));
        }
```

`MarketingChannelServiceImpl.updateChannel`（`src/main/java/com/petshop/service/impl/MarketingChannelServiceImpl.java:42`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MarketingChannelServiceImpl.updateChannel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 23. `DELETE /api/admin/marketing-channels/{id}` — 删除推广渠道：根据 ID 删除推广渠道

- **接口标识**：`DELETE /api/admin/marketing-channels/{id}`（Controller：`MarketingChannelController.deleteChannel`，`src/main/java/com/petshop/controller/api/MarketingChannelController.java:139`；方法头行 `140`）
- **模块/用途**：`marketing`；删除推广渠道：根据 ID 删除推广渠道
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `MarketingChannelController.deleteChannel`（`src/main/java/com/petshop/controller/api/MarketingChannelController.java:140`）
  - `MarketingChannelServiceImpl.deleteChannel`（`src/main/java/com/petshop/service/impl/MarketingChannelServiceImpl.java:47`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MarketingChannelController.deleteChannel` → `MarketingChannelServiceImpl.deleteChannel` [遗留核心业务]（MarketingChannelController:143）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MarketingChannelServiceImpl.deleteChannel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `MarketingChannelController.deleteChannel:146` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "删除推广渠道失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 144 行）：`return ResponseEntity.ok(ApiResponse.success("删除成功", null));`
  - Controller 返回（第 146 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "删除推广渠道失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            marketingChannelService.deleteChannel(id);
            return ResponseEntity.ok(ApiResponse.success("删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除推广渠道失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MarketingChannelServiceImpl.deleteChannel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 24. `DELETE /api/admin/marketing-channels/batch` — 批量删除推广渠道：批量删除多个推广渠道

- **接口标识**：`DELETE /api/admin/marketing-channels/batch`（Controller：`MarketingChannelController.batchDeleteChannels`，`src/main/java/com/petshop/controller/api/MarketingChannelController.java:152`；方法头行 `153`）
- **模块/用途**：`marketing`；批量删除推广渠道：批量删除多个推广渠道
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `MarketingChannelController.batchDeleteChannels`（`src/main/java/com/petshop/controller/api/MarketingChannelController.java:153`）
  - `MarketingChannelServiceImpl.batchDeleteChannels`（`src/main/java/com/petshop/service/impl/MarketingChannelServiceImpl.java:52`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MarketingChannelController.batchDeleteChannels` → `MarketingChannelServiceImpl.batchDeleteChannels` [遗留核心业务]（MarketingChannelController:156）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MarketingChannelServiceImpl.batchDeleteChannels`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `MarketingChannelController.batchDeleteChannels:159` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "批量删除推广渠道失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 157 行）：`return ResponseEntity.ok(ApiResponse.success("批量删除成功", null));`
  - Controller 返回（第 159 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "批量删除推广渠道失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            marketingChannelService.batchDeleteChannels(ids);
            return ResponseEntity.ok(ApiResponse.success("批量删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "批量删除推广渠道失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MarketingChannelServiceImpl.batchDeleteChannels），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 25. `PUT /api/admin/marketing-channels/{id}/activate` — 激活推广渠道：激活指定的推广渠道

- **接口标识**：`PUT /api/admin/marketing-channels/{id}/activate`（Controller：`MarketingChannelController.activateChannel`，`src/main/java/com/petshop/controller/api/MarketingChannelController.java:165`；方法头行 `166`）
- **模块/用途**：`marketing`；激活推广渠道：激活指定的推广渠道
- **返回类型**：`ResponseEntity<ApiResponse<MarketingChannelDTO>>`

**主要调用链**

- `MarketingChannelController.activateChannel`（`src/main/java/com/petshop/controller/api/MarketingChannelController.java:166`）
  - `MarketingChannelServiceImpl.activateChannel`（`src/main/java/com/petshop/service/impl/MarketingChannelServiceImpl.java:57`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MarketingChannelController.activateChannel` → `MarketingChannelServiceImpl.activateChannel` [遗留核心业务]（MarketingChannelController:169）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MarketingChannelServiceImpl.activateChannel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `MarketingChannelController.activateChannel:172` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "激活推广渠道失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 170 行）：`return ResponseEntity.ok(ApiResponse.success("激活成功", channel));`
  - Controller 返回（第 172 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "激活推广渠道失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            MarketingChannelDTO channel = marketingChannelService.activateChannel(id);
            return ResponseEntity.ok(ApiResponse.success("激活成功", channel));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "激活推广渠道失败：" + e.getMessage()));
        }
```

`MarketingChannelServiceImpl.activateChannel`（`src/main/java/com/petshop/service/impl/MarketingChannelServiceImpl.java:57`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MarketingChannelServiceImpl.activateChannel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 26. `PUT /api/admin/marketing-channels/{id}/deactivate` — 停用推广渠道：停用指定的推广渠道

- **接口标识**：`PUT /api/admin/marketing-channels/{id}/deactivate`（Controller：`MarketingChannelController.deactivateChannel`，`src/main/java/com/petshop/controller/api/MarketingChannelController.java:178`；方法头行 `179`）
- **模块/用途**：`marketing`；停用推广渠道：停用指定的推广渠道
- **返回类型**：`ResponseEntity<ApiResponse<MarketingChannelDTO>>`

**主要调用链**

- `MarketingChannelController.deactivateChannel`（`src/main/java/com/petshop/controller/api/MarketingChannelController.java:179`）
  - `MarketingChannelServiceImpl.deactivateChannel`（`src/main/java/com/petshop/service/impl/MarketingChannelServiceImpl.java:62`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MarketingChannelController.deactivateChannel` → `MarketingChannelServiceImpl.deactivateChannel` [遗留核心业务]（MarketingChannelController:182）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MarketingChannelServiceImpl.deactivateChannel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `MarketingChannelController.deactivateChannel:185` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "停用推广渠道失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 183 行）：`return ResponseEntity.ok(ApiResponse.success("停用成功", channel));`
  - Controller 返回（第 185 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "停用推广渠道失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            MarketingChannelDTO channel = marketingChannelService.deactivateChannel(id);
            return ResponseEntity.ok(ApiResponse.success("停用成功", channel));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "停用推广渠道失败：" + e.getMessage()));
        }
```

`MarketingChannelServiceImpl.deactivateChannel`（`src/main/java/com/petshop/service/impl/MarketingChannelServiceImpl.java:62`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MarketingChannelServiceImpl.deactivateChannel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 27. `GET /api/admin/marketing-channels/{id}/stats` — 获取推广渠道统计信息：获取指定推广渠道的统计数据

- **接口标识**：`GET /api/admin/marketing-channels/{id}/stats`（Controller：`MarketingChannelController.getChannelStatistics`，`src/main/java/com/petshop/controller/api/MarketingChannelController.java:191`；方法头行 `192`）
- **模块/用途**：`marketing`；获取推广渠道统计信息：获取指定推广渠道的统计数据
- **返回类型**：`ResponseEntity<ApiResponse<ChannelStatsDTO>>`

**主要调用链**

- `MarketingChannelController.getChannelStatistics`（`src/main/java/com/petshop/controller/api/MarketingChannelController.java:192`）
  - `MarketingChannelServiceImpl.getChannelStatistics`（`src/main/java/com/petshop/service/impl/MarketingChannelServiceImpl.java:67`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MarketingChannelController.getChannelStatistics` → `MarketingChannelServiceImpl.getChannelStatistics` [遗留核心业务]（MarketingChannelController:195）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MarketingChannelServiceImpl.getChannelStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `MarketingChannelController.getChannelStatistics:198` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取推广渠道统计信息失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 196 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - Controller 返回（第 198 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取推广渠道统计信息失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            ChannelStatsDTO stats = marketingChannelService.getChannelStatistics(id);
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取推广渠道统计信息失败：" + e.getMessage()));
        }
```

`MarketingChannelServiceImpl.getChannelStatistics`（`src/main/java/com/petshop/service/impl/MarketingChannelServiceImpl.java:67`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MarketingChannelServiceImpl.getChannelStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 28. `GET /api/admin/marketing-channels/overview` — 获取营销概览：获取所有推广渠道的整体营销数据概览

- **接口标识**：`GET /api/admin/marketing-channels/overview`（Controller：`MarketingChannelController.getMarketingOverview`，`src/main/java/com/petshop/controller/api/MarketingChannelController.java:204`；方法头行 `205`）
- **模块/用途**：`marketing`；获取营销概览：获取所有推广渠道的整体营销数据概览
- **返回类型**：`ResponseEntity<ApiResponse<MarketingOverviewDTO>>`

**主要调用链**

- `MarketingChannelController.getMarketingOverview`（`src/main/java/com/petshop/controller/api/MarketingChannelController.java:205`）
  - `MarketingChannelServiceImpl.getMarketingOverview`（`src/main/java/com/petshop/service/impl/MarketingChannelServiceImpl.java:72`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MarketingChannelController.getMarketingOverview` → `MarketingChannelServiceImpl.getMarketingOverview` [遗留核心业务]（MarketingChannelController:207）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MarketingChannelServiceImpl.getMarketingOverview`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `MarketingChannelController.getMarketingOverview:210` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取营销概览失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 208 行）：`return ResponseEntity.ok(ApiResponse.success(overview));`
  - Controller 返回（第 210 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取营销概览失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            MarketingOverviewDTO overview = marketingChannelService.getMarketingOverview();
            return ResponseEntity.ok(ApiResponse.success(overview));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取营销概览失败：" + e.getMessage()));
        }
```

`MarketingChannelServiceImpl.getMarketingOverview`（`src/main/java/com/petshop/service/impl/MarketingChannelServiceImpl.java:72`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MarketingChannelServiceImpl.getMarketingOverview），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 29. `GET /api/admin/marketing-channels/stats/date-range` — 按日期范围获取渠道统计：获取指定日期范围内的推广渠道统计数据

- **接口标识**：`GET /api/admin/marketing-channels/stats/date-range`（Controller：`MarketingChannelController.getChannelStatsByDateRange`，`src/main/java/com/petshop/controller/api/MarketingChannelController.java:216`；方法头行 `217`）
- **模块/用途**：`marketing`；按日期范围获取渠道统计：获取指定日期范围内的推广渠道统计数据
- **返回类型**：`ResponseEntity<ApiResponse<List<ChannelStatsDTO>>>`

**主要调用链**

- `MarketingChannelController.getChannelStatsByDateRange`（`src/main/java/com/petshop/controller/api/MarketingChannelController.java:217`）
  - `MarketingChannelServiceImpl.getChannelStatsByDateRange`（`src/main/java/com/petshop/service/impl/MarketingChannelServiceImpl.java:77`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MarketingChannelController.getChannelStatsByDateRange` → `MarketingChannelServiceImpl.getChannelStatsByDateRange` [遗留核心业务]（MarketingChannelController:221）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MarketingChannelServiceImpl.getChannelStatsByDateRange`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `MarketingChannelController.getChannelStatsByDateRange:224` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取日期范围统计失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 222 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - Controller 返回（第 224 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取日期范围统计失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<ChannelStatsDTO> stats = marketingChannelService.getChannelStatsByDateRange(startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取日期范围统计失败：" + e.getMessage()));
        }
```

`MarketingChannelServiceImpl.getChannelStatsByDateRange`（`src/main/java/com/petshop/service/impl/MarketingChannelServiceImpl.java:77`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MarketingChannelServiceImpl.getChannelStatsByDateRange），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 30. `GET /api/admin/marketing-channels/{id}/analyze` — 分析渠道效果：分析指定推广渠道的效果数据

- **接口标识**：`GET /api/admin/marketing-channels/{id}/analyze`（Controller：`MarketingChannelController.analyzeChannelEffectiveness`，`src/main/java/com/petshop/controller/api/MarketingChannelController.java:230`；方法头行 `231`）
- **模块/用途**：`marketing`；分析渠道效果：分析指定推广渠道的效果数据
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `MarketingChannelController.analyzeChannelEffectiveness`（`src/main/java/com/petshop/controller/api/MarketingChannelController.java:231`）
  - `MarketingChannelServiceImpl.analyzeChannelEffectiveness`（`src/main/java/com/petshop/service/impl/MarketingChannelServiceImpl.java:82`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MarketingChannelController.analyzeChannelEffectiveness` → `MarketingChannelServiceImpl.analyzeChannelEffectiveness` [遗留核心业务]（MarketingChannelController:234）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MarketingChannelServiceImpl.analyzeChannelEffectiveness`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `MarketingChannelController.analyzeChannelEffectiveness:237` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "分析渠道效果失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 235 行）：`return ResponseEntity.ok(ApiResponse.success(analysis));`
  - Controller 返回（第 237 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "分析渠道效果失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> analysis = marketingChannelService.analyzeChannelEffectiveness(id);
            return ResponseEntity.ok(ApiResponse.success(analysis));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "分析渠道效果失败：" + e.getMessage()));
        }
```

`MarketingChannelServiceImpl.analyzeChannelEffectiveness`（`src/main/java/com/petshop/service/impl/MarketingChannelServiceImpl.java:82`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MarketingChannelServiceImpl.analyzeChannelEffectiveness），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。