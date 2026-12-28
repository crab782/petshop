# orderhub（订单中心/托管）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/orderhub-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

## 1. 范围与口径

- 本模块接口数：**6**（来自接口清单；相同 URL 不同 Method 分行；多路径映射分行）。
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
| 接口数 | 6 |
| 有数据库读取的接口 | 6 |
| 有数据库写入（INSERT/UPDATE/DELETE）的接口 | 4 |
| 调用链带 @Transactional 的接口 | 4 |
| 调用链带缓存注解/缓存访问的接口 | 0 |
| 有第三方 HTTP/SDK 调用的接口 | 0 |
| 有事件发布/消息/WebSocket 推送的接口 | 0 |
| 调用链分析失败的接口 | 0 |

## 3. 接口调用链索引

| # | 接口 | Controller.方法 | 调用链摘要 | 数据表 | 事务 | 副作用 | 待确认项数 |
|---:|---|---|---|---|---|---|---:|
| 1 | `GET /api/escrow/account` | `EscrowController.getAccount` | EscrowController.getAccount → EscrowAccountServiceImpl.getUserAccount → EscrowAccountServiceImpl.createAccount → 等 4 个方法 → EscrowAccountMapper.selectByUserId[READ] | escrow_account | 有 | DB写、DB读 | 1 |
| 2 | `GET /api/escrow/transactions` | `EscrowController.getTransactionHistory` | EscrowController.getTransactionHistory → EscrowAccountServiceImpl.getUserAccount → EscrowAccountServiceImpl.getTransactionHistory → EscrowAccountMapper.selectByUserId[READ] | escrow_account、escrow_transaction | — | DB读 | 1 |
| 3 | `POST /api/escrow/orders/{orderId}/confirm-receipt` | `EscrowController.confirmReceipt` | EscrowController.confirmReceipt → EscrowAccountServiceImpl.confirmReceipt → EscrowAccountServiceImpl.getOrderUnified → 等 17 个方法 → ProductOrderMapper.selectById[READ] | product_order、escrow_account、escrow_transaction | 有 | DB写、DB读 | 3 |
| 4 | `POST /api/escrow/orders/{orderId}/confirm-completion` | `EscrowController.confirmServiceCompletion` | EscrowController.confirmServiceCompletion → EscrowAccountServiceImpl.confirmServiceCompletion → EscrowAccountServiceImpl.getOrderUnified → 等 17 个方法 → ProductOrderMapper.selectById[READ] | product_order、escrow_account、escrow_transaction | 有 | DB写、DB读 | 3 |
| 5 | `POST /api/escrow/orders/{orderId}/confirm-delivery` | `EscrowController.confirmDelivery` | EscrowController.confirmDelivery → EscrowAccountServiceImpl.confirmDelivery → EscrowAccountServiceImpl.getOrderUnified → 等 10 个方法 → ProductOrderMapper.selectById[READ] | product_order | 有 | DB写、DB读 | 1 |
| 6 | `GET /api/escrow/account/stats` | `EscrowController.getAccountStats` | EscrowController.getAccountStats → EscrowAccountServiceImpl.getUserAccount → EscrowAccountMapper.selectByUserId[READ] | escrow_account | — | DB读 | 1 |

## 4. 逐接口调用链明细

### 1. `GET /api/escrow/account` — 获取托管账户信息

- **接口标识**：`GET /api/escrow/account`（Controller：`EscrowController.getAccount`，`src/main/java/com/petshop/controller/api/EscrowController.java:36`；方法头行 `37`）
- **模块/用途**：`orderhub`；获取托管账户信息
- **返回类型**：`ApiResponse<EscrowAccount>`

**主要调用链**

- `EscrowController.getAccount`（`src/main/java/com/petshop/controller/api/EscrowController.java:37`）
  - `EscrowAccountServiceImpl.getUserAccount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:81`）
    - `EscrowAccountMapper.selectByUserId` **[READ]** 表 `escrow_account`；条件：`WHERE user_id = #{userId} AND account_type = 'USER' LIMIT 1`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:43`）；SQL 来源：src/main/resources/mapper/orderhub/EscrowAccountMapper.xml (XML)
  - `EscrowAccountServiceImpl.createAccount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:47`）
    - `EscrowAccountServiceImpl.getAccount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:70`）
      - `EscrowAccountMapper.selectByUserId` **[READ]** 表 `escrow_account`；条件：`WHERE user_id = #{userId} AND account_type = 'USER' LIMIT 1`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:43`）；SQL 来源：src/main/resources/mapper/orderhub/EscrowAccountMapper.xml (XML)
      - `EscrowAccountMapper.selectByMerchantId` **[READ]** 表 `escrow_account`；条件：`WHERE merchant_id = #{merchantId} AND account_type = 'MERCHANT' LIMIT 1`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:51`）；SQL 来源：src/main/resources/mapper/orderhub/EscrowAccountMapper.xml (XML)
    - `EscrowAccountMapper.insert` **[INSERT]** 表 `escrow_account`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:21`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `escrow_account`（`EscrowAccountMapper.insert`，字段：userId、merchantId、accountType、balance、frozenBalance、status）
- **关联数据表**：`escrow_account`
- **事务边界**：
  - `EscrowAccountServiceImpl.createAccount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:47`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`EscrowAccountMapper.selectByUserId` 查 `escrow_account`：WHERE user_id = #{userId} AND account_type = 'USER' LIMIT 1；`EscrowAccountMapper.selectByMerchantId` 查 `escrow_account`：WHERE merchant_id = #{merchantId} AND account_type = 'MERCHANT' LIMIT 1。
- **关键分支条件**：
  - [分支] `EscrowController.getAccount:42` `account == null` → `account = escrowAccountService.createAccount(userId, null, "USER")`
  - [分支] `EscrowAccountServiceImpl.createAccount:51` `existing != null` → `return existing`
  - [分支] `EscrowAccountServiceImpl.getAccount:71` `userId != null` → `return escrowAccountMapper.selectByUserId(userId)`
  - [分支] `EscrowAccountServiceImpl.getAccount:74` `merchantId != null` → `return escrowAccountMapper.selectByMerchantId(merchantId)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `EscrowAccountServiceImpl.createAccount:64` → `EscrowAccountMapper.insert` **INSERT** `escrow_account`；字段：userId、merchantId、accountType、balance、frozenBalance、status（EscrowAccountServiceImpl.createAccount 内变量 `account` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`EscrowAccountMapper.selectByUserId`→`escrow_account`、`EscrowAccountMapper.selectByUserId`→`escrow_account`、`EscrowAccountMapper.selectByMerchantId`→`escrow_account`；查重/重复分支：EscrowAccountServiceImpl.createAccount:51 `existing != null` → return existing。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：EscrowAccountServiceImpl.createAccount:51 `existing != null` → return existing（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；存在写前查重，但查重与插入非原子，仍可能并发重复插入；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 46 行）：`return ApiResponse.success(account);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        String username = userDetails.getUsername();
        Integer userId = Integer.parseInt(username);

        EscrowAccount account = escrowAccountService.getUserAccount(userId);
        if (account == null) {
            account = escrowAccountService.createAccount(userId, null, "USER");
        }

        return ApiResponse.success(account);
```

`EscrowAccountServiceImpl.getUserAccount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:81`；方法体共 1 行）：

```java
        return escrowAccountMapper.selectByUserId(userId);
```

`EscrowAccountServiceImpl.createAccount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:47`；方法体共 15 行）：

```java
        EscrowAccount existing = getAccount(userId, merchantId);
        if (existing != null) {
            return existing;
        }

        EscrowAccount account = new EscrowAccount();
        account.setUserId(userId);
        account.setMerchantId(merchantId);
        account.setAccountType(accountType);
        account.setBalance(BigDecimal.ZERO);
        account.setFrozenBalance(BigDecimal.ZERO);
        account.setStatus("ACTIVE");

        escrowAccountMapper.insert(account);
        return account;
```

`EscrowAccountServiceImpl.getAccount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:70`；方法体共 7 行）：

```java
        if (userId != null) {
            return escrowAccountMapper.selectByUserId(userId);
        }
        if (merchantId != null) {
            return escrowAccountMapper.selectByMerchantId(merchantId);
        }
        return null;
```

- **尚未确认的问题**：
  - XML 动态 SQL：已静态展开为 SQL 摘要，`<if>` 等动态条件组合以运行时参数为准

### 2. `GET /api/escrow/transactions` — 获取交易历史

- **接口标识**：`GET /api/escrow/transactions`（Controller：`EscrowController.getTransactionHistory`，`src/main/java/com/petshop/controller/api/EscrowController.java:50`；方法头行 `51`）
- **模块/用途**：`orderhub`；获取交易历史
- **返回类型**：`ApiResponse<Page<EscrowTransaction>>`

**主要调用链**

- `EscrowController.getTransactionHistory`（`src/main/java/com/petshop/controller/api/EscrowController.java:51`）
  - `EscrowAccountServiceImpl.getUserAccount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:81`）
    - `EscrowAccountMapper.selectByUserId` **[READ]** 表 `escrow_account`；条件：`WHERE user_id = #{userId} AND account_type = 'USER' LIMIT 1`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:43`）；SQL 来源：src/main/resources/mapper/orderhub/EscrowAccountMapper.xml (XML)
  - `EscrowAccountServiceImpl.getTransactionHistory`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:244`）
    - `EscrowTransactionMapper.selectTransactionHistory` **[READ]** 表 `escrow_transaction`；条件：`WHERE account_id = #{accountId} AND created_at >= #{startDate} AND created_at <= #{endDate} AND transaction_type = #{transactionType} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowTransactionMapper.java:23`）；SQL 来源：src/main/resources/mapper/orderhub/EscrowTransactionMapper.xml (XML)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`escrow_account`、`escrow_transaction`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`EscrowAccountMapper.selectByUserId` 查 `escrow_account`：WHERE user_id = #{userId} AND account_type = 'USER' LIMIT 1；`EscrowTransactionMapper.selectTransactionHistory` 查 `escrow_transaction`：WHERE account_id = #{accountId} AND created_at >= #{startDate} AND created_at <= #{endDate} AND transaction_type = #{transactionType} ORDER BY created_at DESC。
- **关键分支条件**：
  - [分支] `EscrowController.getTransactionHistory:63` `account == null` → `return ApiResponse.success(new PageImpl<>(new ArrayList<>(), pageable, 0))`
  - [分支] `EscrowAccountServiceImpl.getTransactionHistory:256` `start >= transactions.size()` → `return new PageImpl<>(transactions, pageable, transactions.size())`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 65 行）：`return ApiResponse.success(new PageImpl<>(new ArrayList<>(), pageable, 0));`
  - Controller 返回（第 74 行）：`return ApiResponse.success(transactions);`
  - 组装/转换：`EscrowController.getTransactionHistory` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        String username = userDetails.getUsername();
        Integer userId = Integer.parseInt(username);

        EscrowAccount account = escrowAccountService.getUserAccount(userId);
        if (account == null) {
            Pageable pageable = PageRequest.of(page, size);
            return ApiResponse.success(new PageImpl<>(new ArrayList<>(), pageable, 0));
        }

        Sort sort = Sort.by(Sort.Direction.DESC, "createdAt");
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<EscrowTransaction> transactions = escrowAccountService.getTransactionHistory(
                account.getId(), startDate, endDate, transactionType, pageable);

        return ApiResponse.success(transactions);
```

`EscrowAccountServiceImpl.getUserAccount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:81`；方法体共 1 行）：

```java
        return escrowAccountMapper.selectByUserId(userId);
```

`EscrowAccountServiceImpl.getTransactionHistory`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:244`；方法体共 13 行）：

```java
                accountId, startDate, endDate, transactionType);

        List<EscrowTransaction> transactions = escrowTransactionMapper.selectTransactionHistory(
                accountId, startDate, endDate, transactionType);

        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), transactions.size());

        if (start >= transactions.size()) {
            return new PageImpl<>(transactions, pageable, transactions.size());
        }

        return new PageImpl<>(transactions.subList(start, end), pageable, transactions.size());
```

- **尚未确认的问题**：
  - XML 动态 SQL：已静态展开为 SQL 摘要，`<if>` 等动态条件组合以运行时参数为准

### 3. `POST /api/escrow/orders/{orderId}/confirm-receipt` — 确认收货（商品订单）

- **接口标识**：`POST /api/escrow/orders/{orderId}/confirm-receipt`（Controller：`EscrowController.confirmReceipt`，`src/main/java/com/petshop/controller/api/EscrowController.java:78`；方法头行 `79`）
- **模块/用途**：`orderhub`；确认收货（商品订单）
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `EscrowController.confirmReceipt`（`src/main/java/com/petshop/controller/api/EscrowController.java:79`）
  - `EscrowAccountServiceImpl.confirmReceipt`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:265`）
    - `EscrowAccountServiceImpl.getOrderUnified`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:445`）
      - `EscrowAccountServiceImpl.convertToOrderUnified`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:458`）
      - `PmsAppointmentServiceImpl.getById`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:30`）
      - `EscrowAccountServiceImpl.convertToOrderUnified`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:458`） — 已展开（见前）
      - `ProductOrderService.getById`（`src/main/java/com/petshop/service/ProductOrderService.java:52`）
        - `ProductOrderService.findById`（`src/main/java/com/petshop/service/ProductOrderService.java:47`）
          - `ProductOrderMapper.selectById` **[READ]** 表 `product_order`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ProductOrderMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `EscrowAccountServiceImpl.releaseFundsAndDistribute`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:414`）
      - `EscrowAccountServiceImpl.getOrderUnified`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:445`） — 已展开（见前）
      - `EscrowAccountServiceImpl.getMerchantAccount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:86`）
        - `EscrowAccountMapper.selectByMerchantId` **[READ]** 表 `escrow_account`；条件：`WHERE merchant_id = #{merchantId} AND account_type = 'MERCHANT' LIMIT 1`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:51`）；SQL 来源：src/main/resources/mapper/orderhub/EscrowAccountMapper.xml (XML)
      - `EscrowAccountServiceImpl.createAccount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:47`）
        - `EscrowAccountServiceImpl.getAccount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:70`）
          - `EscrowAccountMapper.selectByUserId` **[READ]** 表 `escrow_account`；条件：`WHERE user_id = #{userId} AND account_type = 'USER' LIMIT 1`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:43`）；SQL 来源：src/main/resources/mapper/orderhub/EscrowAccountMapper.xml (XML)
          - `EscrowAccountMapper.selectByMerchantId` **[READ]** 表 `escrow_account`；条件：`WHERE merchant_id = #{merchantId} AND account_type = 'MERCHANT' LIMIT 1`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:51`）；SQL 来源：src/main/resources/mapper/orderhub/EscrowAccountMapper.xml (XML)
        - `EscrowAccountMapper.insert` **[INSERT]** 表 `escrow_account`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:21`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `EscrowAccountServiceImpl.unfreezeAmount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:133`）
        - `EscrowAccountMapper.selectById` **[READ]** 表 `escrow_account`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:21`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
        - `EscrowAccountMapper.updateFrozenBalance` **[UPDATE]** 表 `escrow_account`；条件：`WHERE id = #{accountId} AND balance - frozen_balance - #{amount} >= 0 AND frozen_balance - #{amount} >= 0`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:33`）；SQL 来源：src/main/resources/mapper/orderhub/EscrowAccountMapper.xml (XML)
        - `EscrowAccountMapper.selectById` **[READ]** 表 `escrow_account`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:21`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
        - `EscrowTransactionMapper.insert` **[INSERT]** 表 `escrow_transaction`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowTransactionMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `EscrowAccountServiceImpl.transferIn`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:173`）
        - `EscrowAccountMapper.selectById` **[READ]** 表 `escrow_account`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:21`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
        - `EscrowAccountMapper.updateBalance` **[UPDATE]** 表 `escrow_account`；条件：`WHERE id = #{accountId} AND balance + #{amount} >= 0 AND balance - #{amount} >= 0`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:21`）；SQL 来源：src/main/resources/mapper/orderhub/EscrowAccountMapper.xml (XML)
        - `EscrowAccountMapper.selectById` **[READ]** 表 `escrow_account`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:21`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
        - `EscrowTransactionMapper.insert` **[INSERT]** 表 `escrow_transaction`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowTransactionMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `EscrowAccountServiceImpl.updateEscrowStatus`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:507`）
        - `PmsAppointmentServiceImpl.getById`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:30`） — 已展开（见前）
        - `PmsAppointmentServiceImpl.updateById`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:31`）
        - `ProductOrderService.getById`（`src/main/java/com/petshop/service/ProductOrderService.java:52`） — 已展开（见前）
        - `ProductOrderService.updateById`（`src/main/java/com/petshop/service/ProductOrderService.java:94`）
          - `ProductOrderMapper.updateById` **[UPDATE]** 表 `product_order`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ProductOrderMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `EscrowAccountServiceImpl.updateOrderStatus`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:485`）
      - `PmsAppointmentServiceImpl.getById`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:30`） — 已展开（见前）
      - `PmsAppointmentServiceImpl.updateById`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:31`） — 已展开（见前）
      - `ProductOrderService.getById`（`src/main/java/com/petshop/service/ProductOrderService.java:52`） — 已展开（见前）
      - `ProductOrderService.updateById`（`src/main/java/com/petshop/service/ProductOrderService.java:94`） — 已展开（见前）

- **可能产生的副作用**：`INSERT` `escrow_account`（`EscrowAccountMapper.insert`，字段：userId、merchantId、accountType、balance、frozenBalance、status）；`UPDATE` `escrow_account`（`EscrowAccountMapper.updateFrozenBalance`，字段：SQL SET: frozen_balance = frozen_balance + #{amount} frozen_balance - #{amount} , updated_at = NOW()）；`INSERT` `escrow_transaction`（`EscrowTransactionMapper.insert`，字段：accountId、transactionType、amount、balanceBefore、balanceAfter、relatedOrderId、description）；`UPDATE` `escrow_account`（`EscrowAccountMapper.updateBalance`，字段：SQL SET: balance = balance + #{amount} balance - #{amount} , updated_at = NOW()）；`INSERT` `escrow_transaction`（`EscrowTransactionMapper.insert`，字段：accountId、transactionType、amount、balanceBefore、balanceAfter、relatedOrderId、description）；`UPDATE` `product_order`（`ProductOrderMapper.updateById`，字段：escrowStatus、updatedAt、status）
- **关联数据表**：`product_order`、`escrow_account`、`escrow_transaction`
- **事务边界**：
  - `EscrowAccountServiceImpl.confirmReceipt`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:265`）：@Transactional(rollbackFor = Exception.class)
  - `EscrowAccountServiceImpl.releaseFundsAndDistribute`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:414`）：@Transactional(rollbackFor = Exception.class)
  - `EscrowAccountServiceImpl.createAccount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:47`）：@Transactional(rollbackFor = Exception.class)
  - `EscrowAccountServiceImpl.unfreezeAmount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:133`）：@Transactional(rollbackFor = Exception.class)
  - `EscrowAccountServiceImpl.transferIn`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:173`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 7 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`EscrowAccountServiceImpl.getOrderUnified` → `PmsAppointmentServiceImpl.getById` [服务/预约(PMS)]（EscrowAccountServiceImpl:448）；`EscrowAccountServiceImpl.getOrderUnified` → `ProductOrderService.getById` [遗留核心业务]（EscrowAccountServiceImpl:452）；`ProductOrderService.getById` → `ProductOrderService.findById` [遗留核心业务]（ProductOrderService:53）；`EscrowAccountServiceImpl.updateEscrowStatus` → `PmsAppointmentServiceImpl.getById` [服务/预约(PMS)]（EscrowAccountServiceImpl:510）；`EscrowAccountServiceImpl.updateEscrowStatus` → `PmsAppointmentServiceImpl.updateById` [服务/预约(PMS)]（EscrowAccountServiceImpl:514）；`EscrowAccountServiceImpl.updateEscrowStatus` → `ProductOrderService.getById` [遗留核心业务]（EscrowAccountServiceImpl:519）；`EscrowAccountServiceImpl.updateEscrowStatus` → `ProductOrderService.updateById` [遗留核心业务]（EscrowAccountServiceImpl:523）；`EscrowAccountServiceImpl.updateOrderStatus` → `PmsAppointmentServiceImpl.getById` [服务/预约(PMS)]（EscrowAccountServiceImpl:488）；`EscrowAccountServiceImpl.updateOrderStatus` → `PmsAppointmentServiceImpl.updateById` [服务/预约(PMS)]（EscrowAccountServiceImpl:492）；`EscrowAccountServiceImpl.updateOrderStatus` → `ProductOrderService.getById` [遗留核心业务]（EscrowAccountServiceImpl:497）；`EscrowAccountServiceImpl.updateOrderStatus` → `ProductOrderService.updateById` [遗留核心业务]（EscrowAccountServiceImpl:501）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsAppointmentServiceImpl.getById`、`PmsAppointmentServiceImpl.updateById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 写入/修改规则：新增 `escrow_account`：写入字段 [userId、merchantId、accountType、balance、frozenBalance、status]（EscrowAccountServiceImpl.createAccount 内变量 `account` 的 setter）；使用 `EscrowAccountMapper.insert`；修改 `escrow_account`：可写字段/赋值 [SQL SET: frozen_balance = frozen_balance + #{amount} frozen_balance - #{amount} , updated_at = NOW()]（自定义 UPDATE SQL）；`EscrowAccountMapper.updateFrozenBalance`，条件 `WHERE id = #{accountId} AND balance - frozen_balance - #{amount} >= 0 AND frozen_balance - #{amount} >= 0`；新增 `escrow_transaction`：写入字段 [accountId、transactionType、amount、balanceBefore、balanceAfter、relatedOrderId、description]（EscrowAccountServiceImpl.unfreezeAmount 内变量 `transaction` 的 setter）；使用 `EscrowTransactionMapper.insert`；修改 `escrow_account`：可写字段/赋值 [SQL SET: balance = balance + #{amount} balance - #{amount} , updated_at = NOW()]（自定义 UPDATE SQL）；`EscrowAccountMapper.updateBalance`，条件 `WHERE id = #{accountId} AND balance + #{amount} >= 0 AND balance - #{amount} >= 0`；新增 `escrow_transaction`：写入字段 [accountId、transactionType、amount、balanceBefore、balanceAfter、relatedOrderId、description]（EscrowAccountServiceImpl.transferIn 内变量 `transaction` 的 setter）；使用 `EscrowTransactionMapper.insert`；修改 `product_order`：可写字段/赋值 [escrowStatus、updatedAt、status]（调用链内变量 `order` 的 setter）；`ProductOrderMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `amount.compareTo(BigDecimal.ZERO) <= 0` 时 → `throw new BusinessException("解冻金额必须大于 0")`（EscrowAccountServiceImpl.unfreezeAmount:137）；当 `account == null` 时 → `throw new BusinessException("托管账户不存在")`（EscrowAccountServiceImpl.unfreezeAmount:142）；当 `account.getFrozenBalance().compareTo(amount) < 0` 时 → `throw new BusinessException("冻结余额不足")`（EscrowAccountServiceImpl.unfreezeAmount:146）；当 `rows == 0` 时 → `throw new BusinessException("解冻金额失败")`（EscrowAccountServiceImpl.unfreezeAmount:151）；当 `amount.compareTo(BigDecimal.ZERO) <= 0` 时 → `throw new BusinessException("转入金额必须大于 0")`（EscrowAccountServiceImpl.transferIn:177）；当 `account == null` 时 → `throw new BusinessException("托管账户不存在")`（EscrowAccountServiceImpl.transferIn:182）；当 `rows == 0` 时 → `throw new BusinessException("转入资金失败")`（EscrowAccountServiceImpl.transferIn:187）。
  - 处理分支规则：当 `result` 时 → `updateOrderStatus(orderId, "COMPLETED")`（EscrowAccountServiceImpl.confirmReceipt:286）；当 `order instanceof com.petshop.entity.Appointment` 时 → `unified.setId(appt.getId()); unified.setUserId(appt.getUserId())`（EscrowAccountServiceImpl.convertToOrderUnified:463）；当 `order instanceof com.petshop.entity.ProductOrder` 时 → `unified.setId(prodOrder.getId()); unified.setUserId(prodOrder.getUserId())`（EscrowAccountServiceImpl.convertToOrderUnified:472）；当 `orderId.toString().startsWith("AP")` 时 → `appointment.setEscrowStatus(escrowStatus); appointment.setUpdatedAt(LocalDateTime.now())`（EscrowAccountServiceImpl.updateEscrowStatus:508）；当 `appointmentService != null` 时 → `appointment.setEscrowStatus(escrowStatus); appointment.setUpdatedAt(LocalDateTime.now())`（EscrowAccountServiceImpl.updateEscrowStatus:509）；当 `appointment != null` 时 → `appointment.setEscrowStatus(escrowStatus); appointment.setUpdatedAt(LocalDateTime.now())`（EscrowAccountServiceImpl.updateEscrowStatus:511）；当 `orderId.toString().startsWith("PR")` 时 → `order.setEscrowStatus(escrowStatus); order.setUpdatedAt(LocalDateTime.now())`（EscrowAccountServiceImpl.updateEscrowStatus:517）；当 `productOrderService != null` 时 → `order.setEscrowStatus(escrowStatus); order.setUpdatedAt(LocalDateTime.now())`（EscrowAccountServiceImpl.updateEscrowStatus:518）；当 `order != null` 时 → `order.setEscrowStatus(escrowStatus); order.setUpdatedAt(LocalDateTime.now())`（EscrowAccountServiceImpl.updateEscrowStatus:520）；当 `orderId.toString().startsWith("AP")` 时 → `appointment.setStatus(status); appointment.setUpdatedAt(LocalDateTime.now())`（EscrowAccountServiceImpl.updateOrderStatus:486）；…（其余见关键分支条件）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `EscrowAccountServiceImpl.confirmReceipt:270` `order == null` → `return false`
  - [分支] `EscrowAccountServiceImpl.confirmReceipt:275` `!order.getUserId().equals(userId)` → `return false`
  - [分支] `EscrowAccountServiceImpl.confirmReceipt:280` `!"IN_ESCROW".equals(order.getEscrowStatus())` → `return false`
  - [分支] `EscrowAccountServiceImpl.confirmReceipt:286` `result` → `updateOrderStatus(orderId, "COMPLETED")`
  - [分支] `EscrowAccountServiceImpl.getOrderUnified:446` `orderId.toString().startsWith("AP")` → `return convertToOrderUnified(appointmentService.getById(orderId))`
  - [分支] `EscrowAccountServiceImpl.getOrderUnified:447` `appointmentService != null` → `return convertToOrderUnified(appointmentService.getById(orderId))`
  - [分支] `EscrowAccountServiceImpl.getOrderUnified:450` `orderId.toString().startsWith("PR")` → `return convertToOrderUnified(productOrderService.getById(orderId))`
  - [分支] `EscrowAccountServiceImpl.getOrderUnified:451` `productOrderService != null` → `return convertToOrderUnified(productOrderService.getById(orderId))`
  - [分支] `EscrowAccountServiceImpl.convertToOrderUnified:459` `order == null` → `return null`
  - [分支] `EscrowAccountServiceImpl.convertToOrderUnified:463` `order instanceof com.petshop.entity.Appointment` → `unified.setId(appt.getId()); unified.setUserId(appt.getUserId())`
  - [分支] `EscrowAccountServiceImpl.convertToOrderUnified:472` `order instanceof com.petshop.entity.ProductOrder` → `unified.setId(prodOrder.getId()); unified.setUserId(prodOrder.getUserId())`
  - [分支] `EscrowAccountServiceImpl.releaseFundsAndDistribute:419` `order == null` → `return false`
  - [分支] `EscrowAccountServiceImpl.releaseFundsAndDistribute:425` `merchantAccount == null` → `merchantAccount = createAccount(null, order.getMerchantId(), "MERCHANT")`
  - [分支] `EscrowAccountServiceImpl.createAccount:51` `existing != null` → `return existing`
  - [分支] `EscrowAccountServiceImpl.getAccount:71` `userId != null` → `return escrowAccountMapper.selectByUserId(userId)`
  - [分支] `EscrowAccountServiceImpl.getAccount:74` `merchantId != null` → `return escrowAccountMapper.selectByMerchantId(merchantId)`
  - [拒绝/异常] `EscrowAccountServiceImpl.unfreezeAmount:137` `amount.compareTo(BigDecimal.ZERO) <= 0` → `throw new BusinessException("解冻金额必须大于 0")`
  - [拒绝/异常] `EscrowAccountServiceImpl.unfreezeAmount:142` `account == null` → `throw new BusinessException("托管账户不存在")`
  - [拒绝/异常] `EscrowAccountServiceImpl.unfreezeAmount:146` `account.getFrozenBalance().compareTo(amount) < 0` → `throw new BusinessException("冻结余额不足")`
  - [拒绝/异常] `EscrowAccountServiceImpl.unfreezeAmount:151` `rows == 0` → `throw new BusinessException("解冻金额失败")`
  - [拒绝/异常] `EscrowAccountServiceImpl.transferIn:177` `amount.compareTo(BigDecimal.ZERO) <= 0` → `throw new BusinessException("转入金额必须大于 0")`
  - [拒绝/异常] `EscrowAccountServiceImpl.transferIn:182` `account == null` → `throw new BusinessException("托管账户不存在")`
  - [拒绝/异常] `EscrowAccountServiceImpl.transferIn:187` `rows == 0` → `throw new BusinessException("转入资金失败")`
  - [分支] `EscrowAccountServiceImpl.updateEscrowStatus:508` `orderId.toString().startsWith("AP")` → `appointment.setEscrowStatus(escrowStatus); appointment.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateEscrowStatus:509` `appointmentService != null` → `appointment.setEscrowStatus(escrowStatus); appointment.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateEscrowStatus:511` `appointment != null` → `appointment.setEscrowStatus(escrowStatus); appointment.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateEscrowStatus:517` `orderId.toString().startsWith("PR")` → `order.setEscrowStatus(escrowStatus); order.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateEscrowStatus:518` `productOrderService != null` → `order.setEscrowStatus(escrowStatus); order.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateEscrowStatus:520` `order != null` → `order.setEscrowStatus(escrowStatus); order.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateOrderStatus:486` `orderId.toString().startsWith("AP")` → `appointment.setStatus(status); appointment.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateOrderStatus:487` `appointmentService != null` → `appointment.setStatus(status); appointment.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateOrderStatus:489` `appointment != null` → `appointment.setStatus(status); appointment.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateOrderStatus:495` `orderId.toString().startsWith("PR")` → `order.setStatus(status); order.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateOrderStatus:496` `productOrderService != null` → `order.setStatus(status); order.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateOrderStatus:498` `order != null` → `order.setStatus(status); order.setUpdatedAt(LocalDateTime.now())`
- **异常触发条件**：
  - `EscrowAccountServiceImpl.unfreezeAmount:138` 抛出 `BusinessException`：`throw new BusinessException("解冻金额必须大于 0")`
  - `EscrowAccountServiceImpl.unfreezeAmount:143` 抛出 `BusinessException`：`throw new BusinessException("托管账户不存在")`
  - `EscrowAccountServiceImpl.unfreezeAmount:147` 抛出 `BusinessException`：`throw new BusinessException("冻结余额不足")`
  - `EscrowAccountServiceImpl.unfreezeAmount:152` 抛出 `BusinessException`：`throw new BusinessException("解冻金额失败")`
  - `EscrowAccountServiceImpl.transferIn:178` 抛出 `BusinessException`：`throw new BusinessException("转入金额必须大于 0")`
  - `EscrowAccountServiceImpl.transferIn:183` 抛出 `BusinessException`：`throw new BusinessException("托管账户不存在")`
  - `EscrowAccountServiceImpl.transferIn:188` 抛出 `BusinessException`：`throw new BusinessException("转入资金失败")`
  - `EscrowController.confirmReceipt:92` 错误返回：`return result ? ApiResponse.success(response) : ApiResponse.error("确认收货失败");`
- **数据修改及副作用明细**：
  - `EscrowAccountServiceImpl.createAccount:64` → `EscrowAccountMapper.insert` **INSERT** `escrow_account`；字段：userId、merchantId、accountType、balance、frozenBalance、status（EscrowAccountServiceImpl.createAccount 内变量 `account` 的 setter）
  - `EscrowAccountServiceImpl.unfreezeAmount:150` → `EscrowAccountMapper.updateFrozenBalance` **UPDATE** `escrow_account`；字段：SQL SET: frozen_balance = frozen_balance + #{amount} frozen_balance - #{amount} , updated_at = NOW()（自定义 UPDATE SQL）；SQL SET frozen_balance = frozen_balance + #{amount} frozen_balance - #{amount} , updated_at = NOW()
  - `EscrowAccountServiceImpl.unfreezeAmount:166` → `EscrowTransactionMapper.insert` **INSERT** `escrow_transaction`；字段：accountId、transactionType、amount、balanceBefore、balanceAfter、relatedOrderId、description（EscrowAccountServiceImpl.unfreezeAmount 内变量 `transaction` 的 setter）
  - `EscrowAccountServiceImpl.transferIn:186` → `EscrowAccountMapper.updateBalance` **UPDATE** `escrow_account`；字段：SQL SET: balance = balance + #{amount} balance - #{amount} , updated_at = NOW()（自定义 UPDATE SQL）；SQL SET balance = balance + #{amount} balance - #{amount} , updated_at = NOW()
  - `EscrowAccountServiceImpl.transferIn:202` → `EscrowTransactionMapper.insert` **INSERT** `escrow_transaction`；字段：accountId、transactionType、amount、balanceBefore、balanceAfter、relatedOrderId、description（EscrowAccountServiceImpl.transferIn 内变量 `transaction` 的 setter）
  - `ProductOrderService.updateById:95` → `ProductOrderMapper.updateById` **UPDATE** `product_order`；字段：escrowStatus、updatedAt、status（调用链内变量 `order` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`ProductOrderMapper.selectById`→`product_order`、`EscrowAccountMapper.selectByMerchantId`→`escrow_account`、`EscrowAccountMapper.selectByUserId`→`escrow_account`、`EscrowAccountMapper.selectByMerchantId`→`escrow_account`；查重/重复分支：EscrowAccountServiceImpl.createAccount:51 `existing != null` → return existing。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：EscrowAccountServiceImpl.createAccount:51 `existing != null` → return existing；SQL 脚本定义的唯一约束：`product_order` UNIQUE(order_no)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：有影响行数校验：EscrowAccountServiceImpl.unfreezeAmount: if (rows == 0)；EscrowAccountServiceImpl.transferIn: if (rows == 0)；存在读-改-写路径：`escrow_account` 先读后写（`EscrowAccountMapper.updateFrozenBalance`）；`escrow_account` 先读后写（`EscrowAccountMapper.updateBalance`）；`product_order` 先读后写（`ProductOrderMapper.updateById`）；并发安全性仍取决于 SQL 条件与事务边界（运行时 DB 锁/隔离级别待确认）；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 92 行）：`return result ? ApiResponse.success(response) : ApiResponse.error("确认收货失败");`
  - 组装/转换：`EscrowController.confirmReceipt` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        String username = userDetails.getUsername();
        Integer userId = Integer.parseInt(username);

        boolean result = escrowAccountService.confirmReceipt(orderId, userId);

        Map<String, Object> response = new HashMap<>();
        response.put("success", result);
        response.put("message", result ? "确认收货成功" : "确认收货失败");

        return result ? ApiResponse.success(response) : ApiResponse.error("确认收货失败");
```

`EscrowAccountServiceImpl.confirmReceipt`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:265`；方法体共 22 行）：

```java
        try {
            OrderUnified order = getOrderUnified(orderId);
            if (order == null) {
                return false;
            }

            if (!order.getUserId().equals(userId)) {
                return false;
            }

            if (!"IN_ESCROW".equals(order.getEscrowStatus())) {
                return false;
            }

            boolean result = releaseFundsAndDistribute(orderId);
            if (result) {
    // …（已截断，共 22 行，其余见源码）
```

`EscrowAccountServiceImpl.getOrderUnified`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:445`；方法体共 10 行）：

```java
        if (orderId.toString().startsWith("AP")) {
            if (appointmentService != null) {
                return convertToOrderUnified(appointmentService.getById(orderId));
            }
        } else if (orderId.toString().startsWith("PR")) {
            if (productOrderService != null) {
                return convertToOrderUnified(productOrderService.getById(orderId));
            }
        }
        return null;
```

`EscrowAccountServiceImpl.releaseFundsAndDistribute`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:414`；方法体共 23 行）：

```java
        try {
            OrderUnified order = getOrderUnified(orderId);
            if (order == null) {
                return false;
            }

            EscrowAccount merchantAccount = getMerchantAccount(order.getMerchantId());
            if (merchantAccount == null) {
                merchantAccount = createAccount(null, order.getMerchantId(), "MERCHANT");
            }

            BigDecimal amount = order.getTotalAmount();

            unfreezeAmount(merchantAccount.getId(), amount, orderId, "订单完成解冻：" + order.getOrderNo());

            transferIn(merchantAccount.getId(), amount, orderId, "订单完成入账：" + order.getOrderNo());
    // …（已截断，共 23 行，其余见源码）
```

`EscrowAccountServiceImpl.updateOrderStatus`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:485`；方法体共 19 行）：

```java
        if (orderId.toString().startsWith("AP")) {
            if (appointmentService != null) {
                com.petshop.entity.pms.PmsAppointment appointment = appointmentService.getById(orderId);
                if (appointment != null) {
                    appointment.setStatus(status);
                    appointment.setUpdatedAt(LocalDateTime.now());
                    appointmentService.updateById(appointment);
                }
            }
        } else if (orderId.toString().startsWith("PR")) {
            if (productOrderService != null) {
                com.petshop.entity.ProductOrder order = productOrderService.getById(orderId);
                if (order != null) {
                    order.setStatus(status);
                    order.setUpdatedAt(LocalDateTime.now());
                    productOrderService.updateById(order);
    // …（已截断，共 19 行，其余见源码）
```

`EscrowAccountServiceImpl.convertToOrderUnified`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:458`；方法体共 24 行）：

```java
        if (order == null) {
            return null;
        }
        OrderUnified unified = new OrderUnified();
        if (order instanceof com.petshop.entity.Appointment) {
            com.petshop.entity.Appointment appt = (com.petshop.entity.Appointment) order;
            unified.setId(appt.getId());
            unified.setOrderNo("AP" + appt.getId());
            unified.setOrderType("APPOINTMENT");
            unified.setUserId(appt.getUserId());
            unified.setMerchantId(appt.getMerchantId());
            unified.setTotalAmount(appt.getTotalPrice());
            unified.setStatus(appt.getStatus());
        } else if (order instanceof com.petshop.entity.ProductOrder) {
            com.petshop.entity.ProductOrder prodOrder = (com.petshop.entity.ProductOrder) order;
            unified.setId(prodOrder.getId());
    // …（已截断，共 24 行，其余见源码）
```

`EscrowAccountServiceImpl.getMerchantAccount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:86`；方法体共 1 行）：

```java
        return escrowAccountMapper.selectByMerchantId(merchantId);
```

`EscrowAccountServiceImpl.createAccount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:47`；方法体共 15 行）：

```java
        EscrowAccount existing = getAccount(userId, merchantId);
        if (existing != null) {
            return existing;
        }

        EscrowAccount account = new EscrowAccount();
        account.setUserId(userId);
        account.setMerchantId(merchantId);
        account.setAccountType(accountType);
        account.setBalance(BigDecimal.ZERO);
        account.setFrozenBalance(BigDecimal.ZERO);
        account.setStatus("ACTIVE");

        escrowAccountMapper.insert(account);
        return account;
```

> 另有 8 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - EscrowAccountServiceImpl.confirmReceipt:291 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - EscrowAccountServiceImpl.releaseFundsAndDistribute:439 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - XML 动态 SQL：已静态展开为 SQL 摘要，`<if>` 等动态条件组合以运行时参数为准

### 4. `POST /api/escrow/orders/{orderId}/confirm-completion` — 确认服务完成（服务订单）

- **接口标识**：`POST /api/escrow/orders/{orderId}/confirm-completion`（Controller：`EscrowController.confirmServiceCompletion`，`src/main/java/com/petshop/controller/api/EscrowController.java:96`；方法头行 `97`）
- **模块/用途**：`orderhub`；确认服务完成（服务订单）
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `EscrowController.confirmServiceCompletion`（`src/main/java/com/petshop/controller/api/EscrowController.java:97`）
  - `EscrowAccountServiceImpl.confirmServiceCompletion`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:299`）
    - `EscrowAccountServiceImpl.getOrderUnified`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:445`）
      - `EscrowAccountServiceImpl.convertToOrderUnified`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:458`）
      - `PmsAppointmentServiceImpl.getById`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:30`）
      - `EscrowAccountServiceImpl.convertToOrderUnified`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:458`） — 已展开（见前）
      - `ProductOrderService.getById`（`src/main/java/com/petshop/service/ProductOrderService.java:52`）
        - `ProductOrderService.findById`（`src/main/java/com/petshop/service/ProductOrderService.java:47`）
          - `ProductOrderMapper.selectById` **[READ]** 表 `product_order`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ProductOrderMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `EscrowAccountServiceImpl.releaseFundsAndDistribute`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:414`）
      - `EscrowAccountServiceImpl.getOrderUnified`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:445`） — 已展开（见前）
      - `EscrowAccountServiceImpl.getMerchantAccount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:86`）
        - `EscrowAccountMapper.selectByMerchantId` **[READ]** 表 `escrow_account`；条件：`WHERE merchant_id = #{merchantId} AND account_type = 'MERCHANT' LIMIT 1`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:51`）；SQL 来源：src/main/resources/mapper/orderhub/EscrowAccountMapper.xml (XML)
      - `EscrowAccountServiceImpl.createAccount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:47`）
        - `EscrowAccountServiceImpl.getAccount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:70`）
          - `EscrowAccountMapper.selectByUserId` **[READ]** 表 `escrow_account`；条件：`WHERE user_id = #{userId} AND account_type = 'USER' LIMIT 1`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:43`）；SQL 来源：src/main/resources/mapper/orderhub/EscrowAccountMapper.xml (XML)
          - `EscrowAccountMapper.selectByMerchantId` **[READ]** 表 `escrow_account`；条件：`WHERE merchant_id = #{merchantId} AND account_type = 'MERCHANT' LIMIT 1`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:51`）；SQL 来源：src/main/resources/mapper/orderhub/EscrowAccountMapper.xml (XML)
        - `EscrowAccountMapper.insert` **[INSERT]** 表 `escrow_account`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:21`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `EscrowAccountServiceImpl.unfreezeAmount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:133`）
        - `EscrowAccountMapper.selectById` **[READ]** 表 `escrow_account`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:21`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
        - `EscrowAccountMapper.updateFrozenBalance` **[UPDATE]** 表 `escrow_account`；条件：`WHERE id = #{accountId} AND balance - frozen_balance - #{amount} >= 0 AND frozen_balance - #{amount} >= 0`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:33`）；SQL 来源：src/main/resources/mapper/orderhub/EscrowAccountMapper.xml (XML)
        - `EscrowAccountMapper.selectById` **[READ]** 表 `escrow_account`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:21`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
        - `EscrowTransactionMapper.insert` **[INSERT]** 表 `escrow_transaction`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowTransactionMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `EscrowAccountServiceImpl.transferIn`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:173`）
        - `EscrowAccountMapper.selectById` **[READ]** 表 `escrow_account`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:21`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
        - `EscrowAccountMapper.updateBalance` **[UPDATE]** 表 `escrow_account`；条件：`WHERE id = #{accountId} AND balance + #{amount} >= 0 AND balance - #{amount} >= 0`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:21`）；SQL 来源：src/main/resources/mapper/orderhub/EscrowAccountMapper.xml (XML)
        - `EscrowAccountMapper.selectById` **[READ]** 表 `escrow_account`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:21`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
        - `EscrowTransactionMapper.insert` **[INSERT]** 表 `escrow_transaction`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowTransactionMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `EscrowAccountServiceImpl.updateEscrowStatus`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:507`）
        - `PmsAppointmentServiceImpl.getById`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:30`） — 已展开（见前）
        - `PmsAppointmentServiceImpl.updateById`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:31`）
        - `ProductOrderService.getById`（`src/main/java/com/petshop/service/ProductOrderService.java:52`） — 已展开（见前）
        - `ProductOrderService.updateById`（`src/main/java/com/petshop/service/ProductOrderService.java:94`）
          - `ProductOrderMapper.updateById` **[UPDATE]** 表 `product_order`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ProductOrderMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `EscrowAccountServiceImpl.updateOrderStatus`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:485`）
      - `PmsAppointmentServiceImpl.getById`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:30`） — 已展开（见前）
      - `PmsAppointmentServiceImpl.updateById`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:31`） — 已展开（见前）
      - `ProductOrderService.getById`（`src/main/java/com/petshop/service/ProductOrderService.java:52`） — 已展开（见前）
      - `ProductOrderService.updateById`（`src/main/java/com/petshop/service/ProductOrderService.java:94`） — 已展开（见前）

- **可能产生的副作用**：`INSERT` `escrow_account`（`EscrowAccountMapper.insert`，字段：userId、merchantId、accountType、balance、frozenBalance、status）；`UPDATE` `escrow_account`（`EscrowAccountMapper.updateFrozenBalance`，字段：SQL SET: frozen_balance = frozen_balance + #{amount} frozen_balance - #{amount} , updated_at = NOW()）；`INSERT` `escrow_transaction`（`EscrowTransactionMapper.insert`，字段：accountId、transactionType、amount、balanceBefore、balanceAfter、relatedOrderId、description）；`UPDATE` `escrow_account`（`EscrowAccountMapper.updateBalance`，字段：SQL SET: balance = balance + #{amount} balance - #{amount} , updated_at = NOW()）；`INSERT` `escrow_transaction`（`EscrowTransactionMapper.insert`，字段：accountId、transactionType、amount、balanceBefore、balanceAfter、relatedOrderId、description）；`UPDATE` `product_order`（`ProductOrderMapper.updateById`，字段：escrowStatus、updatedAt、status）
- **关联数据表**：`product_order`、`escrow_account`、`escrow_transaction`
- **事务边界**：
  - `EscrowAccountServiceImpl.confirmServiceCompletion`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:299`）：@Transactional(rollbackFor = Exception.class)
  - `EscrowAccountServiceImpl.releaseFundsAndDistribute`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:414`）：@Transactional(rollbackFor = Exception.class)
  - `EscrowAccountServiceImpl.createAccount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:47`）：@Transactional(rollbackFor = Exception.class)
  - `EscrowAccountServiceImpl.unfreezeAmount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:133`）：@Transactional(rollbackFor = Exception.class)
  - `EscrowAccountServiceImpl.transferIn`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:173`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 7 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`EscrowAccountServiceImpl.getOrderUnified` → `PmsAppointmentServiceImpl.getById` [服务/预约(PMS)]（EscrowAccountServiceImpl:448）；`EscrowAccountServiceImpl.getOrderUnified` → `ProductOrderService.getById` [遗留核心业务]（EscrowAccountServiceImpl:452）；`ProductOrderService.getById` → `ProductOrderService.findById` [遗留核心业务]（ProductOrderService:53）；`EscrowAccountServiceImpl.updateEscrowStatus` → `PmsAppointmentServiceImpl.getById` [服务/预约(PMS)]（EscrowAccountServiceImpl:510）；`EscrowAccountServiceImpl.updateEscrowStatus` → `PmsAppointmentServiceImpl.updateById` [服务/预约(PMS)]（EscrowAccountServiceImpl:514）；`EscrowAccountServiceImpl.updateEscrowStatus` → `ProductOrderService.getById` [遗留核心业务]（EscrowAccountServiceImpl:519）；`EscrowAccountServiceImpl.updateEscrowStatus` → `ProductOrderService.updateById` [遗留核心业务]（EscrowAccountServiceImpl:523）；`EscrowAccountServiceImpl.updateOrderStatus` → `PmsAppointmentServiceImpl.getById` [服务/预约(PMS)]（EscrowAccountServiceImpl:488）；`EscrowAccountServiceImpl.updateOrderStatus` → `PmsAppointmentServiceImpl.updateById` [服务/预约(PMS)]（EscrowAccountServiceImpl:492）；`EscrowAccountServiceImpl.updateOrderStatus` → `ProductOrderService.getById` [遗留核心业务]（EscrowAccountServiceImpl:497）；`EscrowAccountServiceImpl.updateOrderStatus` → `ProductOrderService.updateById` [遗留核心业务]（EscrowAccountServiceImpl:501）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsAppointmentServiceImpl.getById`、`PmsAppointmentServiceImpl.updateById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 写入/修改规则：新增 `escrow_account`：写入字段 [userId、merchantId、accountType、balance、frozenBalance、status]（EscrowAccountServiceImpl.createAccount 内变量 `account` 的 setter）；使用 `EscrowAccountMapper.insert`；修改 `escrow_account`：可写字段/赋值 [SQL SET: frozen_balance = frozen_balance + #{amount} frozen_balance - #{amount} , updated_at = NOW()]（自定义 UPDATE SQL）；`EscrowAccountMapper.updateFrozenBalance`，条件 `WHERE id = #{accountId} AND balance - frozen_balance - #{amount} >= 0 AND frozen_balance - #{amount} >= 0`；新增 `escrow_transaction`：写入字段 [accountId、transactionType、amount、balanceBefore、balanceAfter、relatedOrderId、description]（EscrowAccountServiceImpl.unfreezeAmount 内变量 `transaction` 的 setter）；使用 `EscrowTransactionMapper.insert`；修改 `escrow_account`：可写字段/赋值 [SQL SET: balance = balance + #{amount} balance - #{amount} , updated_at = NOW()]（自定义 UPDATE SQL）；`EscrowAccountMapper.updateBalance`，条件 `WHERE id = #{accountId} AND balance + #{amount} >= 0 AND balance - #{amount} >= 0`；新增 `escrow_transaction`：写入字段 [accountId、transactionType、amount、balanceBefore、balanceAfter、relatedOrderId、description]（EscrowAccountServiceImpl.transferIn 内变量 `transaction` 的 setter）；使用 `EscrowTransactionMapper.insert`；修改 `product_order`：可写字段/赋值 [escrowStatus、updatedAt、status]（调用链内变量 `order` 的 setter）；`ProductOrderMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `amount.compareTo(BigDecimal.ZERO) <= 0` 时 → `throw new BusinessException("解冻金额必须大于 0")`（EscrowAccountServiceImpl.unfreezeAmount:137）；当 `account == null` 时 → `throw new BusinessException("托管账户不存在")`（EscrowAccountServiceImpl.unfreezeAmount:142）；当 `account.getFrozenBalance().compareTo(amount) < 0` 时 → `throw new BusinessException("冻结余额不足")`（EscrowAccountServiceImpl.unfreezeAmount:146）；当 `rows == 0` 时 → `throw new BusinessException("解冻金额失败")`（EscrowAccountServiceImpl.unfreezeAmount:151）；当 `amount.compareTo(BigDecimal.ZERO) <= 0` 时 → `throw new BusinessException("转入金额必须大于 0")`（EscrowAccountServiceImpl.transferIn:177）；当 `account == null` 时 → `throw new BusinessException("托管账户不存在")`（EscrowAccountServiceImpl.transferIn:182）；当 `rows == 0` 时 → `throw new BusinessException("转入资金失败")`（EscrowAccountServiceImpl.transferIn:187）。
  - 处理分支规则：当 `result` 时 → `updateOrderStatus(orderId, "COMPLETED")`（EscrowAccountServiceImpl.confirmServiceCompletion:320）；当 `order instanceof com.petshop.entity.Appointment` 时 → `unified.setId(appt.getId()); unified.setUserId(appt.getUserId())`（EscrowAccountServiceImpl.convertToOrderUnified:463）；当 `order instanceof com.petshop.entity.ProductOrder` 时 → `unified.setId(prodOrder.getId()); unified.setUserId(prodOrder.getUserId())`（EscrowAccountServiceImpl.convertToOrderUnified:472）；当 `orderId.toString().startsWith("AP")` 时 → `appointment.setEscrowStatus(escrowStatus); appointment.setUpdatedAt(LocalDateTime.now())`（EscrowAccountServiceImpl.updateEscrowStatus:508）；当 `appointmentService != null` 时 → `appointment.setEscrowStatus(escrowStatus); appointment.setUpdatedAt(LocalDateTime.now())`（EscrowAccountServiceImpl.updateEscrowStatus:509）；当 `appointment != null` 时 → `appointment.setEscrowStatus(escrowStatus); appointment.setUpdatedAt(LocalDateTime.now())`（EscrowAccountServiceImpl.updateEscrowStatus:511）；当 `orderId.toString().startsWith("PR")` 时 → `order.setEscrowStatus(escrowStatus); order.setUpdatedAt(LocalDateTime.now())`（EscrowAccountServiceImpl.updateEscrowStatus:517）；当 `productOrderService != null` 时 → `order.setEscrowStatus(escrowStatus); order.setUpdatedAt(LocalDateTime.now())`（EscrowAccountServiceImpl.updateEscrowStatus:518）；当 `order != null` 时 → `order.setEscrowStatus(escrowStatus); order.setUpdatedAt(LocalDateTime.now())`（EscrowAccountServiceImpl.updateEscrowStatus:520）；当 `orderId.toString().startsWith("AP")` 时 → `appointment.setStatus(status); appointment.setUpdatedAt(LocalDateTime.now())`（EscrowAccountServiceImpl.updateOrderStatus:486）；…（其余见关键分支条件）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `EscrowAccountServiceImpl.confirmServiceCompletion:304` `order == null` → `return false`
  - [分支] `EscrowAccountServiceImpl.confirmServiceCompletion:309` `!order.getUserId().equals(userId)` → `return false`
  - [分支] `EscrowAccountServiceImpl.confirmServiceCompletion:314` `!"IN_ESCROW".equals(order.getEscrowStatus())` → `return false`
  - [分支] `EscrowAccountServiceImpl.confirmServiceCompletion:320` `result` → `updateOrderStatus(orderId, "COMPLETED")`
  - [分支] `EscrowAccountServiceImpl.getOrderUnified:446` `orderId.toString().startsWith("AP")` → `return convertToOrderUnified(appointmentService.getById(orderId))`
  - [分支] `EscrowAccountServiceImpl.getOrderUnified:447` `appointmentService != null` → `return convertToOrderUnified(appointmentService.getById(orderId))`
  - [分支] `EscrowAccountServiceImpl.getOrderUnified:450` `orderId.toString().startsWith("PR")` → `return convertToOrderUnified(productOrderService.getById(orderId))`
  - [分支] `EscrowAccountServiceImpl.getOrderUnified:451` `productOrderService != null` → `return convertToOrderUnified(productOrderService.getById(orderId))`
  - [分支] `EscrowAccountServiceImpl.convertToOrderUnified:459` `order == null` → `return null`
  - [分支] `EscrowAccountServiceImpl.convertToOrderUnified:463` `order instanceof com.petshop.entity.Appointment` → `unified.setId(appt.getId()); unified.setUserId(appt.getUserId())`
  - [分支] `EscrowAccountServiceImpl.convertToOrderUnified:472` `order instanceof com.petshop.entity.ProductOrder` → `unified.setId(prodOrder.getId()); unified.setUserId(prodOrder.getUserId())`
  - [分支] `EscrowAccountServiceImpl.releaseFundsAndDistribute:419` `order == null` → `return false`
  - [分支] `EscrowAccountServiceImpl.releaseFundsAndDistribute:425` `merchantAccount == null` → `merchantAccount = createAccount(null, order.getMerchantId(), "MERCHANT")`
  - [分支] `EscrowAccountServiceImpl.createAccount:51` `existing != null` → `return existing`
  - [分支] `EscrowAccountServiceImpl.getAccount:71` `userId != null` → `return escrowAccountMapper.selectByUserId(userId)`
  - [分支] `EscrowAccountServiceImpl.getAccount:74` `merchantId != null` → `return escrowAccountMapper.selectByMerchantId(merchantId)`
  - [拒绝/异常] `EscrowAccountServiceImpl.unfreezeAmount:137` `amount.compareTo(BigDecimal.ZERO) <= 0` → `throw new BusinessException("解冻金额必须大于 0")`
  - [拒绝/异常] `EscrowAccountServiceImpl.unfreezeAmount:142` `account == null` → `throw new BusinessException("托管账户不存在")`
  - [拒绝/异常] `EscrowAccountServiceImpl.unfreezeAmount:146` `account.getFrozenBalance().compareTo(amount) < 0` → `throw new BusinessException("冻结余额不足")`
  - [拒绝/异常] `EscrowAccountServiceImpl.unfreezeAmount:151` `rows == 0` → `throw new BusinessException("解冻金额失败")`
  - [拒绝/异常] `EscrowAccountServiceImpl.transferIn:177` `amount.compareTo(BigDecimal.ZERO) <= 0` → `throw new BusinessException("转入金额必须大于 0")`
  - [拒绝/异常] `EscrowAccountServiceImpl.transferIn:182` `account == null` → `throw new BusinessException("托管账户不存在")`
  - [拒绝/异常] `EscrowAccountServiceImpl.transferIn:187` `rows == 0` → `throw new BusinessException("转入资金失败")`
  - [分支] `EscrowAccountServiceImpl.updateEscrowStatus:508` `orderId.toString().startsWith("AP")` → `appointment.setEscrowStatus(escrowStatus); appointment.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateEscrowStatus:509` `appointmentService != null` → `appointment.setEscrowStatus(escrowStatus); appointment.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateEscrowStatus:511` `appointment != null` → `appointment.setEscrowStatus(escrowStatus); appointment.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateEscrowStatus:517` `orderId.toString().startsWith("PR")` → `order.setEscrowStatus(escrowStatus); order.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateEscrowStatus:518` `productOrderService != null` → `order.setEscrowStatus(escrowStatus); order.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateEscrowStatus:520` `order != null` → `order.setEscrowStatus(escrowStatus); order.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateOrderStatus:486` `orderId.toString().startsWith("AP")` → `appointment.setStatus(status); appointment.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateOrderStatus:487` `appointmentService != null` → `appointment.setStatus(status); appointment.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateOrderStatus:489` `appointment != null` → `appointment.setStatus(status); appointment.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateOrderStatus:495` `orderId.toString().startsWith("PR")` → `order.setStatus(status); order.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateOrderStatus:496` `productOrderService != null` → `order.setStatus(status); order.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateOrderStatus:498` `order != null` → `order.setStatus(status); order.setUpdatedAt(LocalDateTime.now())`
- **异常触发条件**：
  - `EscrowAccountServiceImpl.unfreezeAmount:138` 抛出 `BusinessException`：`throw new BusinessException("解冻金额必须大于 0")`
  - `EscrowAccountServiceImpl.unfreezeAmount:143` 抛出 `BusinessException`：`throw new BusinessException("托管账户不存在")`
  - `EscrowAccountServiceImpl.unfreezeAmount:147` 抛出 `BusinessException`：`throw new BusinessException("冻结余额不足")`
  - `EscrowAccountServiceImpl.unfreezeAmount:152` 抛出 `BusinessException`：`throw new BusinessException("解冻金额失败")`
  - `EscrowAccountServiceImpl.transferIn:178` 抛出 `BusinessException`：`throw new BusinessException("转入金额必须大于 0")`
  - `EscrowAccountServiceImpl.transferIn:183` 抛出 `BusinessException`：`throw new BusinessException("托管账户不存在")`
  - `EscrowAccountServiceImpl.transferIn:188` 抛出 `BusinessException`：`throw new BusinessException("转入资金失败")`
  - `EscrowController.confirmServiceCompletion:110` 错误返回：`return result ? ApiResponse.success(response) : ApiResponse.error("确认服务完成失败");`
- **数据修改及副作用明细**：
  - `EscrowAccountServiceImpl.createAccount:64` → `EscrowAccountMapper.insert` **INSERT** `escrow_account`；字段：userId、merchantId、accountType、balance、frozenBalance、status（EscrowAccountServiceImpl.createAccount 内变量 `account` 的 setter）
  - `EscrowAccountServiceImpl.unfreezeAmount:150` → `EscrowAccountMapper.updateFrozenBalance` **UPDATE** `escrow_account`；字段：SQL SET: frozen_balance = frozen_balance + #{amount} frozen_balance - #{amount} , updated_at = NOW()（自定义 UPDATE SQL）；SQL SET frozen_balance = frozen_balance + #{amount} frozen_balance - #{amount} , updated_at = NOW()
  - `EscrowAccountServiceImpl.unfreezeAmount:166` → `EscrowTransactionMapper.insert` **INSERT** `escrow_transaction`；字段：accountId、transactionType、amount、balanceBefore、balanceAfter、relatedOrderId、description（EscrowAccountServiceImpl.unfreezeAmount 内变量 `transaction` 的 setter）
  - `EscrowAccountServiceImpl.transferIn:186` → `EscrowAccountMapper.updateBalance` **UPDATE** `escrow_account`；字段：SQL SET: balance = balance + #{amount} balance - #{amount} , updated_at = NOW()（自定义 UPDATE SQL）；SQL SET balance = balance + #{amount} balance - #{amount} , updated_at = NOW()
  - `EscrowAccountServiceImpl.transferIn:202` → `EscrowTransactionMapper.insert` **INSERT** `escrow_transaction`；字段：accountId、transactionType、amount、balanceBefore、balanceAfter、relatedOrderId、description（EscrowAccountServiceImpl.transferIn 内变量 `transaction` 的 setter）
  - `ProductOrderService.updateById:95` → `ProductOrderMapper.updateById` **UPDATE** `product_order`；字段：escrowStatus、updatedAt、status（调用链内变量 `order` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`ProductOrderMapper.selectById`→`product_order`、`EscrowAccountMapper.selectByMerchantId`→`escrow_account`、`EscrowAccountMapper.selectByUserId`→`escrow_account`、`EscrowAccountMapper.selectByMerchantId`→`escrow_account`；查重/重复分支：EscrowAccountServiceImpl.createAccount:51 `existing != null` → return existing。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：EscrowAccountServiceImpl.createAccount:51 `existing != null` → return existing；SQL 脚本定义的唯一约束：`product_order` UNIQUE(order_no)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：有影响行数校验：EscrowAccountServiceImpl.unfreezeAmount: if (rows == 0)；EscrowAccountServiceImpl.transferIn: if (rows == 0)；存在读-改-写路径：`escrow_account` 先读后写（`EscrowAccountMapper.updateFrozenBalance`）；`escrow_account` 先读后写（`EscrowAccountMapper.updateBalance`）；`product_order` 先读后写（`ProductOrderMapper.updateById`）；并发安全性仍取决于 SQL 条件与事务边界（运行时 DB 锁/隔离级别待确认）；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 110 行）：`return result ? ApiResponse.success(response) : ApiResponse.error("确认服务完成失败");`
  - 组装/转换：`EscrowController.confirmServiceCompletion` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        String username = userDetails.getUsername();
        Integer userId = Integer.parseInt(username);

        boolean result = escrowAccountService.confirmServiceCompletion(orderId, userId);

        Map<String, Object> response = new HashMap<>();
        response.put("success", result);
        response.put("message", result ? "确认服务完成成功" : "确认服务完成失败");

        return result ? ApiResponse.success(response) : ApiResponse.error("确认服务完成失败");
```

`EscrowAccountServiceImpl.confirmServiceCompletion`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:299`；方法体共 22 行）：

```java
        try {
            OrderUnified order = getOrderUnified(orderId);
            if (order == null) {
                return false;
            }

            if (!order.getUserId().equals(userId)) {
                return false;
            }

            if (!"IN_ESCROW".equals(order.getEscrowStatus())) {
                return false;
            }

            boolean result = releaseFundsAndDistribute(orderId);
            if (result) {
    // …（已截断，共 22 行，其余见源码）
```

`EscrowAccountServiceImpl.getOrderUnified`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:445`；方法体共 10 行）：

```java
        if (orderId.toString().startsWith("AP")) {
            if (appointmentService != null) {
                return convertToOrderUnified(appointmentService.getById(orderId));
            }
        } else if (orderId.toString().startsWith("PR")) {
            if (productOrderService != null) {
                return convertToOrderUnified(productOrderService.getById(orderId));
            }
        }
        return null;
```

`EscrowAccountServiceImpl.releaseFundsAndDistribute`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:414`；方法体共 23 行）：

```java
        try {
            OrderUnified order = getOrderUnified(orderId);
            if (order == null) {
                return false;
            }

            EscrowAccount merchantAccount = getMerchantAccount(order.getMerchantId());
            if (merchantAccount == null) {
                merchantAccount = createAccount(null, order.getMerchantId(), "MERCHANT");
            }

            BigDecimal amount = order.getTotalAmount();

            unfreezeAmount(merchantAccount.getId(), amount, orderId, "订单完成解冻：" + order.getOrderNo());

            transferIn(merchantAccount.getId(), amount, orderId, "订单完成入账：" + order.getOrderNo());
    // …（已截断，共 23 行，其余见源码）
```

`EscrowAccountServiceImpl.updateOrderStatus`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:485`；方法体共 19 行）：

```java
        if (orderId.toString().startsWith("AP")) {
            if (appointmentService != null) {
                com.petshop.entity.pms.PmsAppointment appointment = appointmentService.getById(orderId);
                if (appointment != null) {
                    appointment.setStatus(status);
                    appointment.setUpdatedAt(LocalDateTime.now());
                    appointmentService.updateById(appointment);
                }
            }
        } else if (orderId.toString().startsWith("PR")) {
            if (productOrderService != null) {
                com.petshop.entity.ProductOrder order = productOrderService.getById(orderId);
                if (order != null) {
                    order.setStatus(status);
                    order.setUpdatedAt(LocalDateTime.now());
                    productOrderService.updateById(order);
    // …（已截断，共 19 行，其余见源码）
```

`EscrowAccountServiceImpl.convertToOrderUnified`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:458`；方法体共 24 行）：

```java
        if (order == null) {
            return null;
        }
        OrderUnified unified = new OrderUnified();
        if (order instanceof com.petshop.entity.Appointment) {
            com.petshop.entity.Appointment appt = (com.petshop.entity.Appointment) order;
            unified.setId(appt.getId());
            unified.setOrderNo("AP" + appt.getId());
            unified.setOrderType("APPOINTMENT");
            unified.setUserId(appt.getUserId());
            unified.setMerchantId(appt.getMerchantId());
            unified.setTotalAmount(appt.getTotalPrice());
            unified.setStatus(appt.getStatus());
        } else if (order instanceof com.petshop.entity.ProductOrder) {
            com.petshop.entity.ProductOrder prodOrder = (com.petshop.entity.ProductOrder) order;
            unified.setId(prodOrder.getId());
    // …（已截断，共 24 行，其余见源码）
```

`EscrowAccountServiceImpl.getMerchantAccount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:86`；方法体共 1 行）：

```java
        return escrowAccountMapper.selectByMerchantId(merchantId);
```

`EscrowAccountServiceImpl.createAccount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:47`；方法体共 15 行）：

```java
        EscrowAccount existing = getAccount(userId, merchantId);
        if (existing != null) {
            return existing;
        }

        EscrowAccount account = new EscrowAccount();
        account.setUserId(userId);
        account.setMerchantId(merchantId);
        account.setAccountType(accountType);
        account.setBalance(BigDecimal.ZERO);
        account.setFrozenBalance(BigDecimal.ZERO);
        account.setStatus("ACTIVE");

        escrowAccountMapper.insert(account);
        return account;
```

> 另有 8 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - EscrowAccountServiceImpl.confirmServiceCompletion:325 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - EscrowAccountServiceImpl.releaseFundsAndDistribute:439 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - XML 动态 SQL：已静态展开为 SQL 摘要，`<if>` 等动态条件组合以运行时参数为准

### 5. `POST /api/escrow/orders/{orderId}/confirm-delivery` — 商家确认发货

- **接口标识**：`POST /api/escrow/orders/{orderId}/confirm-delivery`（Controller：`EscrowController.confirmDelivery`，`src/main/java/com/petshop/controller/api/EscrowController.java:114`；方法头行 `115`）
- **模块/用途**：`orderhub`；商家确认发货
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `EscrowController.confirmDelivery`（`src/main/java/com/petshop/controller/api/EscrowController.java:115`）
  - `EscrowAccountServiceImpl.confirmDelivery`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:333`）
    - `EscrowAccountServiceImpl.getOrderUnified`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:445`）
      - `EscrowAccountServiceImpl.convertToOrderUnified`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:458`）
      - `PmsAppointmentServiceImpl.getById`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:30`）
      - `EscrowAccountServiceImpl.convertToOrderUnified`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:458`） — 已展开（见前）
      - `ProductOrderService.getById`（`src/main/java/com/petshop/service/ProductOrderService.java:52`）
        - `ProductOrderService.findById`（`src/main/java/com/petshop/service/ProductOrderService.java:47`）
          - `ProductOrderMapper.selectById` **[READ]** 表 `product_order`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ProductOrderMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `EscrowAccountServiceImpl.updateOrderStatus`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:485`）
      - `PmsAppointmentServiceImpl.getById`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:30`） — 已展开（见前）
      - `PmsAppointmentServiceImpl.updateById`（`src/main/java/com/petshop/service/pms/impl/PmsAppointmentServiceImpl.java:31`）
      - `ProductOrderService.getById`（`src/main/java/com/petshop/service/ProductOrderService.java:52`） — 已展开（见前）
      - `ProductOrderService.updateById`（`src/main/java/com/petshop/service/ProductOrderService.java:94`）
        - `ProductOrderMapper.updateById` **[UPDATE]** 表 `product_order`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ProductOrderMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `product_order`（`ProductOrderMapper.updateById`，字段：status、updatedAt）
- **关联数据表**：`product_order`
- **事务边界**：
  - `EscrowAccountServiceImpl.confirmDelivery`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:333`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`EscrowAccountServiceImpl.getOrderUnified` → `PmsAppointmentServiceImpl.getById` [服务/预约(PMS)]（EscrowAccountServiceImpl:448）；`EscrowAccountServiceImpl.getOrderUnified` → `ProductOrderService.getById` [遗留核心业务]（EscrowAccountServiceImpl:452）；`ProductOrderService.getById` → `ProductOrderService.findById` [遗留核心业务]（ProductOrderService:53）；`EscrowAccountServiceImpl.updateOrderStatus` → `PmsAppointmentServiceImpl.getById` [服务/预约(PMS)]（EscrowAccountServiceImpl:488）；`EscrowAccountServiceImpl.updateOrderStatus` → `PmsAppointmentServiceImpl.updateById` [服务/预约(PMS)]（EscrowAccountServiceImpl:492）；`EscrowAccountServiceImpl.updateOrderStatus` → `ProductOrderService.getById` [遗留核心业务]（EscrowAccountServiceImpl:497）；`EscrowAccountServiceImpl.updateOrderStatus` → `ProductOrderService.updateById` [遗留核心业务]（EscrowAccountServiceImpl:501）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PmsAppointmentServiceImpl.getById`、`PmsAppointmentServiceImpl.updateById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 写入/修改规则：修改 `product_order`：可写字段/赋值 [status、updatedAt]（调用链内变量 `order` 的 setter）；`ProductOrderMapper.updateById`，条件 `主键 id = 入参`。
  - 处理分支规则：当 `order instanceof com.petshop.entity.Appointment` 时 → `unified.setId(appt.getId()); unified.setUserId(appt.getUserId())`（EscrowAccountServiceImpl.convertToOrderUnified:463）；当 `order instanceof com.petshop.entity.ProductOrder` 时 → `unified.setId(prodOrder.getId()); unified.setUserId(prodOrder.getUserId())`（EscrowAccountServiceImpl.convertToOrderUnified:472）；当 `orderId.toString().startsWith("AP")` 时 → `appointment.setStatus(status); appointment.setUpdatedAt(LocalDateTime.now())`（EscrowAccountServiceImpl.updateOrderStatus:486）；当 `appointmentService != null` 时 → `appointment.setStatus(status); appointment.setUpdatedAt(LocalDateTime.now())`（EscrowAccountServiceImpl.updateOrderStatus:487）；当 `appointment != null` 时 → `appointment.setStatus(status); appointment.setUpdatedAt(LocalDateTime.now())`（EscrowAccountServiceImpl.updateOrderStatus:489）；当 `orderId.toString().startsWith("PR")` 时 → `order.setStatus(status); order.setUpdatedAt(LocalDateTime.now())`（EscrowAccountServiceImpl.updateOrderStatus:495）；当 `productOrderService != null` 时 → `order.setStatus(status); order.setUpdatedAt(LocalDateTime.now())`（EscrowAccountServiceImpl.updateOrderStatus:496）；当 `order != null` 时 → `order.setStatus(status); order.setUpdatedAt(LocalDateTime.now())`（EscrowAccountServiceImpl.updateOrderStatus:498）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `EscrowAccountServiceImpl.confirmDelivery:338` `order == null` → `return false`
  - [分支] `EscrowAccountServiceImpl.confirmDelivery:343` `!order.getMerchantId().equals(merchantId)` → `return false`
  - [分支] `EscrowAccountServiceImpl.confirmDelivery:348` `"PAID".equals(order.getStatus())` → `return true`
  - [分支] `EscrowAccountServiceImpl.getOrderUnified:446` `orderId.toString().startsWith("AP")` → `return convertToOrderUnified(appointmentService.getById(orderId))`
  - [分支] `EscrowAccountServiceImpl.getOrderUnified:447` `appointmentService != null` → `return convertToOrderUnified(appointmentService.getById(orderId))`
  - [分支] `EscrowAccountServiceImpl.getOrderUnified:450` `orderId.toString().startsWith("PR")` → `return convertToOrderUnified(productOrderService.getById(orderId))`
  - [分支] `EscrowAccountServiceImpl.getOrderUnified:451` `productOrderService != null` → `return convertToOrderUnified(productOrderService.getById(orderId))`
  - [分支] `EscrowAccountServiceImpl.convertToOrderUnified:459` `order == null` → `return null`
  - [分支] `EscrowAccountServiceImpl.convertToOrderUnified:463` `order instanceof com.petshop.entity.Appointment` → `unified.setId(appt.getId()); unified.setUserId(appt.getUserId())`
  - [分支] `EscrowAccountServiceImpl.convertToOrderUnified:472` `order instanceof com.petshop.entity.ProductOrder` → `unified.setId(prodOrder.getId()); unified.setUserId(prodOrder.getUserId())`
  - [分支] `EscrowAccountServiceImpl.updateOrderStatus:486` `orderId.toString().startsWith("AP")` → `appointment.setStatus(status); appointment.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateOrderStatus:487` `appointmentService != null` → `appointment.setStatus(status); appointment.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateOrderStatus:489` `appointment != null` → `appointment.setStatus(status); appointment.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateOrderStatus:495` `orderId.toString().startsWith("PR")` → `order.setStatus(status); order.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateOrderStatus:496` `productOrderService != null` → `order.setStatus(status); order.setUpdatedAt(LocalDateTime.now())`
  - [分支] `EscrowAccountServiceImpl.updateOrderStatus:498` `order != null` → `order.setStatus(status); order.setUpdatedAt(LocalDateTime.now())`
- **异常触发条件**：
  - `EscrowController.confirmDelivery:128` 错误返回：`return result ? ApiResponse.success(response) : ApiResponse.error("确认发货失败");`
- **数据修改及副作用明细**：
  - `ProductOrderService.updateById:95` → `ProductOrderMapper.updateById` **UPDATE** `product_order`；字段：status、updatedAt（调用链内变量 `order` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`ProductOrderMapper.selectById`→`product_order`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`product_order` UNIQUE(order_no)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`product_order` 先读后写（`ProductOrderMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 128 行）：`return result ? ApiResponse.success(response) : ApiResponse.error("确认发货失败");`
  - 组装/转换：`EscrowController.confirmDelivery` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        String username = userDetails.getUsername();
        Integer merchantId = Integer.parseInt(username);

        boolean result = escrowAccountService.confirmDelivery(orderId, merchantId);

        Map<String, Object> response = new HashMap<>();
        response.put("success", result);
        response.put("message", result ? "确认发货成功" : "确认发货失败");

        return result ? ApiResponse.success(response) : ApiResponse.error("确认发货失败");
```

`EscrowAccountServiceImpl.confirmDelivery`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:333`；方法体共 19 行）：

```java
        try {
            OrderUnified order = getOrderUnified(orderId);
            if (order == null) {
                return false;
            }

            if (!order.getMerchantId().equals(merchantId)) {
                return false;
            }

            if ("PAID".equals(order.getStatus())) {
                updateOrderStatus(orderId, "SHIPPED");
                return true;
            }

            return false;
    // …（已截断，共 19 行，其余见源码）
```

`EscrowAccountServiceImpl.getOrderUnified`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:445`；方法体共 10 行）：

```java
        if (orderId.toString().startsWith("AP")) {
            if (appointmentService != null) {
                return convertToOrderUnified(appointmentService.getById(orderId));
            }
        } else if (orderId.toString().startsWith("PR")) {
            if (productOrderService != null) {
                return convertToOrderUnified(productOrderService.getById(orderId));
            }
        }
        return null;
```

`EscrowAccountServiceImpl.updateOrderStatus`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:485`；方法体共 19 行）：

```java
        if (orderId.toString().startsWith("AP")) {
            if (appointmentService != null) {
                com.petshop.entity.pms.PmsAppointment appointment = appointmentService.getById(orderId);
                if (appointment != null) {
                    appointment.setStatus(status);
                    appointment.setUpdatedAt(LocalDateTime.now());
                    appointmentService.updateById(appointment);
                }
            }
        } else if (orderId.toString().startsWith("PR")) {
            if (productOrderService != null) {
                com.petshop.entity.ProductOrder order = productOrderService.getById(orderId);
                if (order != null) {
                    order.setStatus(status);
                    order.setUpdatedAt(LocalDateTime.now());
                    productOrderService.updateById(order);
    // …（已截断，共 19 行，其余见源码）
```

`EscrowAccountServiceImpl.convertToOrderUnified`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:458`；方法体共 24 行）：

```java
        if (order == null) {
            return null;
        }
        OrderUnified unified = new OrderUnified();
        if (order instanceof com.petshop.entity.Appointment) {
            com.petshop.entity.Appointment appt = (com.petshop.entity.Appointment) order;
            unified.setId(appt.getId());
            unified.setOrderNo("AP" + appt.getId());
            unified.setOrderType("APPOINTMENT");
            unified.setUserId(appt.getUserId());
            unified.setMerchantId(appt.getMerchantId());
            unified.setTotalAmount(appt.getTotalPrice());
            unified.setStatus(appt.getStatus());
        } else if (order instanceof com.petshop.entity.ProductOrder) {
            com.petshop.entity.ProductOrder prodOrder = (com.petshop.entity.ProductOrder) order;
            unified.setId(prodOrder.getId());
    // …（已截断，共 24 行，其余见源码）
```

`ProductOrderService.updateById`（`src/main/java/com/petshop/service/ProductOrderService.java:94`；方法体共 1 行）：

```java
        productOrderMapper.updateById(order);
```

`ProductOrderService.findById`（`src/main/java/com/petshop/service/ProductOrderService.java:47`；方法体共 1 行）：

```java
        return productOrderMapper.selectById(id);
```

> 另有 2 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - EscrowAccountServiceImpl.confirmDelivery:356 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 6. `GET /api/escrow/account/stats` — 获取账户余额统计

- **接口标识**：`GET /api/escrow/account/stats`（Controller：`EscrowController.getAccountStats`，`src/main/java/com/petshop/controller/api/EscrowController.java:132`；方法头行 `133`）
- **模块/用途**：`orderhub`；获取账户余额统计
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `EscrowController.getAccountStats`（`src/main/java/com/petshop/controller/api/EscrowController.java:133`）
  - `EscrowAccountServiceImpl.getUserAccount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:81`）
    - `EscrowAccountMapper.selectByUserId` **[READ]** 表 `escrow_account`；条件：`WHERE user_id = #{userId} AND account_type = 'USER' LIMIT 1`（来源 `src/main/java/com/petshop/orderhub/mapper/EscrowAccountMapper.java:43`）；SQL 来源：src/main/resources/mapper/orderhub/EscrowAccountMapper.xml (XML)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`escrow_account`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`EscrowAccountMapper.selectByUserId` 查 `escrow_account`：WHERE user_id = #{userId} AND account_type = 'USER' LIMIT 1。
- **关键分支条件**：
  - [分支] `EscrowController.getAccountStats:140` `account == null` → `return ApiResponse.success(emptyStats)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 145 行）：`return ApiResponse.success(emptyStats);`
  - Controller 返回（第 153 行）：`return ApiResponse.success(stats);`
  - 组装/转换：`EscrowController.getAccountStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        String username = userDetails.getUsername();
        Integer userId = Integer.parseInt(username);

        EscrowAccount account = escrowAccountService.getUserAccount(userId);
        if (account == null) {
            Map<String, Object> emptyStats = new HashMap<>();
            emptyStats.put("balance", BigDecimal.ZERO);
            emptyStats.put("frozenBalance", BigDecimal.ZERO);
            emptyStats.put("availableBalance", BigDecimal.ZERO);
            return ApiResponse.success(emptyStats);
        }

        Map<String, Object> stats = new HashMap<>();
        stats.put("balance", account.getBalance());
        stats.put("frozenBalance", account.getFrozenBalance());
        stats.put("availableBalance", account.getBalance().subtract(account.getFrozenBalance()));

        return ApiResponse.success(stats);
```

`EscrowAccountServiceImpl.getUserAccount`（`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java:81`；方法体共 1 行）：

```java
        return escrowAccountMapper.selectByUserId(userId);
```

- **尚未确认的问题**：
  - XML 动态 SQL：已静态展开为 SQL 摘要，`<if>` 等动态条件组合以运行时参数为准


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。