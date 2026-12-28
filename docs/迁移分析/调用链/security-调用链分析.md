# security（认证鉴权）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/security-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

## 1. 范围与口径

- 本模块接口数：**28**（来自接口清单；相同 URL 不同 Method 分行；多路径映射分行）。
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
| 接口数 | 28 |
| 有数据库读取的接口 | 21 |
| 有数据库写入（INSERT/UPDATE/DELETE）的接口 | 13 |
| 调用链带 @Transactional 的接口 | 18 |
| 调用链带缓存注解/缓存访问的接口 | 2 |
| 有第三方 HTTP/SDK 调用的接口 | 0 |
| 有事件发布/消息/WebSocket 推送的接口 | 0 |
| 调用链分析失败的接口 | 0 |

## 3. 接口调用链索引

| # | 接口 | Controller.方法 | 调用链摘要 | 数据表 | 事务 | 副作用 | 待确认项数 |
|---:|---|---|---|---|---|---|---:|
| 1 | `POST /register/user` | `AuthController.registerUser` | AuthController.registerUser → UserService.findByEmail → UserService.register → UserMapper.selectOne[READ] | user | 有 | DB写、DB读、缓存 | 1 |
| 2 | `POST /register/merchant` | `AuthController.registerMerchant` | AuthController.registerMerchant → MerchantService.findByEmail → MerchantService.register → MerchantMapper.selectOne[READ] | merchant | — | DB写、DB读 | 1 |
| 3 | `POST /login` | `AuthController.login` | AuthController.login → UserService.login → MerchantService.login → 等 4 个方法 → UserMapper.selectOne[READ] | user、merchant、admin | 有 | DB读 | 1 |
| 4 | `GET /logout` | `AuthController.logout` | AuthController.logout | — | — | — | 1 |
| 5 | `POST /api/mobile/auth/login` | `MobileAuthController.login` | MobileAuthController.login → AuthService.loginByPhone → JwtUtils.generateJwtTokenFromUser → 等 7 个方法 → UserMapper.selectByPhone[READ] | user | 有 | DB写、DB读、内存写 | 3 |
| 6 | `POST /api/mobile/auth/wechat` | `MobileAuthController.wechatLogin` | MobileAuthController.wechatLogin → AuthService.loginByWechat → JwtUtils.generateJwtTokenFromUser → 等 5 个方法 → UserMapper.selectOne[READ] | user | 有 | DB写、DB读 | 2 |
| 7 | `POST /api/mobile/auth/send-code` | `MobileAuthController.sendSmsCode` | MobileAuthController.sendSmsCode → AuthService.sendSmsCode → AuthService.generateVerifyCode | — | — | 内存写 | 2 |
| 8 | `POST /api/mobile/auth/bind-phone` | `MobileAuthController.bindPhone` | MobileAuthController.bindPhone → AuthService.bindPhone → UserMapper.selectByPhone[READ] | user | 有 | DB写、DB读、内存写 | 2 |
| 9 | `POST /api/mobile/auth/refresh` | `MobileAuthController.refreshToken` | MobileAuthController.refreshToken → AuthService.refreshToken → JwtUtils.refreshJwtToken → 等 4 个方法 | — | — | — | 1 |
| 10 | `POST /api/mobile/auth/logout` | `MobileAuthController.logout` | MobileAuthController.logout → AuthService.logout | — | — | — | 1 |
| 11 | `GET /api/mobile/auth/user-info` | `MobileAuthController.getUserInfo` | MobileAuthController.getUserInfo → UserService.getCurrentUser → UserMapper.selectByPhone[READ] | user | 有 | DB读 | 1 |
| 12 | `PUT /api/mobile/auth/user-info` | `MobileAuthController.updateUserInfo` | MobileAuthController.updateUserInfo → UserService.updateCurrentUser → UserMapper.selectByPhone[READ] | user | 有 | DB写、DB读、缓存 | 2 |
| 13 | `POST /api/auth/login` | `AuthApiController.login` | AuthApiController.login → AuthService.login → JwtUtils.generateJwtToken → 等 5 个方法 → UserMapper.selectByPhone[READ] | user | 有 | DB读 | 2 |
| 14 | `POST /api/auth/register` | `AuthApiController.register` | AuthApiController.register → AuthService.register → JwtUtils.generateJwtToken → 等 5 个方法 → UserMapper.selectCount[READ] | user | 有 | DB写、DB读 | 2 |
| 15 | `POST /api/auth/logout` | `AuthApiController.logout` | AuthApiController.logout → AuthService.logout | — | — | — | 1 |
| 16 | `GET /api/auth/userinfo` | `AuthApiController.getUserInfo` | AuthApiController.getUserInfo → AuthService.getCurrentUser → AuthService.convertToDTO → UserMapper.selectOne[READ] | user | — | DB读 | 1 |
| 17 | `PUT /api/auth/userinfo` | `AuthApiController.updateUserInfo` | AuthApiController.updateUserInfo → AuthService.updateUserInfo → AuthService.convertToDTO → UserMapper.selectOne[READ] | user | 有 | DB写、DB读 | 2 |
| 18 | `PUT /api/auth/password` | `AuthApiController.changePassword` | AuthApiController.changePassword → AuthService.changePassword → UserMapper.selectOne[READ] | user | 有 | DB写、DB读 | 2 |
| 19 | `POST /api/auth/sendVerifyCode` | `AuthApiController.sendVerifyCode` | AuthApiController.sendVerifyCode → AuthService.sendVerifyCode → AuthService.generateVerifyCode | — | — | 内存写 | 2 |
| 20 | `POST /api/auth/resetPassword` | `AuthApiController.resetPassword` | AuthApiController.resetPassword → AuthService.resetPassword → UserMapper.selectOne[READ] | user | 有 | DB写、DB读、内存写 | 3 |
| 21 | `POST /api/auth/merchant/login` | `AuthApiController.merchantLogin` | AuthApiController.merchantLogin → AuthService.merchantLogin → JwtUtils.generateJwtToken → 等 4 个方法 → MerchantMapper.selectByPhone[READ] | merchant | 有 | DB读 | 2 |
| 22 | `POST /api/auth/admin/login` | `AuthApiController.adminLogin` | AuthApiController.adminLogin → AuthService.adminLogin → JwtUtils.generateJwtToken → 等 4 个方法 → AdminMapper.selectByUsername[READ] | admin | 有 | DB读 | 2 |
| 23 | `POST /api/auth/merchant/register` | `AuthApiController.merchantRegister` | AuthApiController.merchantRegister → AuthService.merchantRegister → MerchantMapper.selectCount[READ] | merchant | 有 | DB写、DB读 | 2 |
| 24 | `POST /api/auth/admin/register` | `AuthApiController.adminRegister` | AuthApiController.adminRegister → AuthService.adminRegister → AdminMapper.selectByUsername[READ] | admin | 有 | DB写、DB读 | 2 |
| 25 | `POST /api/auth/merchant/staff/login` | `MerchantAuthController.staffLogin` | MerchantAuthController.staffLogin → AuthService.merchantStaffLogin → AuthService.getPermissionsByRole → 等 5 个方法 → MerchantUserMapper.selectByPhoneWithMerchant[READ] | merchant_user、merchant | 有 | DB读 | 2 |
| 26 | `POST /api/auth/merchant/staff/register` | `MerchantAuthController.staffRegister` | MerchantAuthController.staffRegister → AuthService.registerEmployee → MerchantUserMapper.selectByPhone[READ] | merchant_user、merchant | 有 | DB写、DB读 | 2 |
| 27 | `GET /api/auth/merchant/userinfo` | `MerchantAuthController.getMerchantUserInfo` | MerchantAuthController.getMerchantUserInfo → AuthService.getCurrentMerchantUser → MerchantUserMapper.selectByPhoneWithMerchant[READ] | merchant_user、merchant | — | DB读 | 1 |
| 28 | `POST /api/auth/merchant/logout` | `MerchantAuthController.logout` | MerchantAuthController.logout → AuthService.logout | — | — | — | 1 |

## 4. 逐接口调用链明细

### 1. `POST /register/user` — 用户注册：普通用户注册接口

- **接口标识**：`POST /register/user`（Controller：`AuthController.registerUser`，`src/main/java/com/petshop/controller/AuthController.java:28`；方法头行 `29`）
- **模块/用途**：`security`；用户注册：普通用户注册接口
- **返回类型**：`String`

**主要调用链**

- `AuthController.registerUser`（`src/main/java/com/petshop/controller/AuthController.java:29`）
  - `UserService.findByEmail`（`src/main/java/com/petshop/service/UserService.java:127`）
    - `UserMapper.selectOne` **[READ]** 表 `user`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<User>() .eq(User::getEmail, email)`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `UserService.register`（`src/main/java/com/petshop/service/UserService.java:42`）
    - `UserMapper.selectCount` **[READ]** 表 `user`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `UserMapper.selectCount` **[READ]** 表 `user`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `UserMapper.selectCount` **[READ]** 表 `user`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `UserMapper.insert` **[INSERT]** 表 `user`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `user`（`UserMapper.insert`，字段：password、createdAt、updatedAt）
- **关联数据表**：`user`
- **事务边界**：
  - `UserService.findByEmail`（`src/main/java/com/petshop/service/UserService.java:127`）：@Transactional(readOnly = true)
  - `UserService.register`（`src/main/java/com/petshop/service/UserService.java:42`）：@Transactional
  - 事务回滚场景：调用链存在 5 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：`UserService.findByEmail`：读缓存 `@Cacheable(value = "userByEmail", key = "#email")`（命中直接返回，未命中执行方法并写缓存）；`UserService.register`：清除缓存 `@CacheEvict(value = {"users", "userByEmail", "userByPhone"}, allEntries = true)`
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AuthController.registerUser` → `UserService.findByEmail` [遗留核心业务]（AuthController:33）；`AuthController.registerUser` → `UserService.register` [遗留核心业务]（AuthController:41）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：新增 `user`：写入字段 [password、createdAt、updatedAt]（UserService.register 内变量 `user` 的 setter）；使用 `UserMapper.insert`。
  - 拒绝/异常业务规则：当 `!password.equals(confirmPassword)` 时 → `return "redirect:/register.html?error=" + java.net.URLEncoder.encode("两次输入的密码不一致", java.nio.charset.StandardCharsets.UTF_8)`（AuthController.registerUser:30）；当 `userService.findByEmail(email) != null` 时 → `return "redirect:/register.html?error=" + java.net.URLEncoder.encode("邮箱已被注册", java.nio.charset.StandardCharsets.UTF_8)`（AuthController.registerUser:33）；当 `user.getUsername() == null || user.getUsername().trim().isEmpty()` 时 → `throw new BadRequestException("用户名不能为空")`（UserService.register:45）；当 `user.getPassword() == null || user.getPassword().trim().isEmpty()` 时 → `throw new BadRequestException("密码不能为空")`（UserService.register:49）；当 `userMapper.selectCount(wrapper) > 0` 时 → `throw new BusinessException("用户名已存在")`（UserService.register:55）；当 `user.getEmail() != null && !user.getEmail().trim().isEmpty()` 时 → `throw new BusinessException("邮箱已被注册")`（UserService.register:59）；当 `userMapper.selectCount(wrapper) > 0` 时 → `throw new BusinessException("邮箱已被注册")`（UserService.register:62）；当 `user.getPhone() != null && !user.getPhone().trim().isEmpty()` 时 → `throw new BusinessException("手机号已被注册")`（UserService.register:67）；当 `userMapper.selectCount(wrapper) > 0` 时 → `throw new BusinessException("手机号已被注册")`（UserService.register:70）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AuthController.registerUser:30` `!password.equals(confirmPassword)` → `return "redirect:/register.html?error=" + java.net.URLEncoder.encode("两次输入的密码不一致", java.nio.charset.StandardCharsets.UTF_8)`
  - [拒绝/异常] `AuthController.registerUser:33` `userService.findByEmail(email) != null` → `return "redirect:/register.html?error=" + java.net.URLEncoder.encode("邮箱已被注册", java.nio.charset.StandardCharsets.UTF_8)`
  - [拒绝/异常] `UserService.register:45` `user.getUsername() == null || user.getUsername().trim().isEmpty()` → `throw new BadRequestException("用户名不能为空")`
  - [拒绝/异常] `UserService.register:49` `user.getPassword() == null || user.getPassword().trim().isEmpty()` → `throw new BadRequestException("密码不能为空")`
  - [拒绝/异常] `UserService.register:55` `userMapper.selectCount(wrapper) > 0` → `throw new BusinessException("用户名已存在")`
  - [拒绝/异常] `UserService.register:59` `user.getEmail() != null && !user.getEmail().trim().isEmpty()` → `throw new BusinessException("邮箱已被注册")`
  - [拒绝/异常] `UserService.register:62` `userMapper.selectCount(wrapper) > 0` → `throw new BusinessException("邮箱已被注册")`
  - [拒绝/异常] `UserService.register:67` `user.getPhone() != null && !user.getPhone().trim().isEmpty()` → `throw new BusinessException("手机号已被注册")`
  - [拒绝/异常] `UserService.register:70` `userMapper.selectCount(wrapper) > 0` → `throw new BusinessException("手机号已被注册")`
- **异常触发条件**：
  - `UserService.register:46` 抛出 `BadRequestException`：`throw new BadRequestException("用户名不能为空")`
  - `UserService.register:50` 抛出 `BadRequestException`：`throw new BadRequestException("密码不能为空")`
  - `UserService.register:56` 抛出 `BusinessException`：`throw new BusinessException("用户名已存在")`
  - `UserService.register:63` 抛出 `BusinessException`：`throw new BusinessException("邮箱已被注册")`
  - `UserService.register:71` 抛出 `BusinessException`：`throw new BusinessException("手机号已被注册")`
- **数据修改及副作用明细**：
  - `UserService.register:79` → `UserMapper.insert` **INSERT** `user`；字段：password、createdAt、updatedAt（UserService.register 内变量 `user` 的 setter）
  - 缓存副作用：`UserService.findByEmail`：读缓存 `@Cacheable(value = "userByEmail", key = "#email")`（命中直接返回，未命中执行方法并写缓存）；`UserService.register`：清除缓存 `@CacheEvict(value = {"users", "userByEmail", "userByPhone"}, allEntries = true)`
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`UserMapper.selectOne`→`user`、`UserMapper.selectCount`→`user`、`UserMapper.selectCount`→`user`、`UserMapper.selectCount`→`user`；查重/重复分支：UserService.register:55 `userMapper.selectCount(wrapper) > 0` → “用户名已存在”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：UserService.register:55 `userMapper.selectCount(wrapper) > 0` → “用户名已存在”；SQL 脚本定义的唯一约束：`user` UNIQUE(email, phone)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；存在写前查重，但查重与插入非原子，仍可能并发重复插入；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 31 行）：`return "redirect:/register.html?error=" + java.net.URLEncoder.encode("两次输入的密码不一致", java.nio.charset.StandardCharsets.UTF_8);`
  - Controller 返回（第 34 行）：`return "redirect:/register.html?error=" + java.net.URLEncoder.encode("邮箱已被注册", java.nio.charset.StandardCharsets.UTF_8);`
  - Controller 返回（第 42 行）：`return "redirect:/login.html?success=" + java.net.URLEncoder.encode("注册成功，请登录", java.nio.charset.StandardCharsets.UTF_8);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        if (!password.equals(confirmPassword)) {
            return "redirect:/register.html?error=" + java.net.URLEncoder.encode("两次输入的密码不一致", java.nio.charset.StandardCharsets.UTF_8);
        }
        if (userService.findByEmail(email) != null) {
            return "redirect:/register.html?error=" + java.net.URLEncoder.encode("邮箱已被注册", java.nio.charset.StandardCharsets.UTF_8);
        }
        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(password);
        user.setPhone(phone);
        userService.register(user);
        return "redirect:/login.html?success=" + java.net.URLEncoder.encode("注册成功，请登录", java.nio.charset.StandardCharsets.UTF_8);
```

`UserService.findByEmail`（`src/main/java/com/petshop/service/UserService.java:127`；方法体共 2 行）：

```java
        return userMapper.selectOne(new LambdaQueryWrapper<User>()
                .eq(User::getEmail, email));
```

`UserService.register`（`src/main/java/com/petshop/service/UserService.java:42`；方法体共 37 行）：

```java
        if (user.getUsername() == null || user.getUsername().trim().isEmpty()) {
            throw new BadRequestException("用户名不能为空");
        }

        if (user.getPassword() == null || user.getPassword().trim().isEmpty()) {
            throw new BadRequestException("密码不能为空");
        }

        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getUsername, user.getUsername());
        if (userMapper.selectCount(wrapper) > 0) {
            throw new BusinessException("用户名已存在");
        }

        if (user.getEmail() != null && !user.getEmail().trim().isEmpty()) {
            wrapper = new LambdaQueryWrapper<>();
    // …（已截断，共 37 行，其余见源码）
```

- **尚未确认的问题**：
  - 缓存实现：项目同时存在 Caffeine CacheManager(@Primary) 与 Redis CacheManager；@Cache* 默认落到 @Primary Caffeine 本地缓存（需运行确认），多实例部署时本地缓存一致性待确认

### 2. `POST /register/merchant` — 商家注册：商家注册接口，需要等待审核

- **接口标识**：`POST /register/merchant`（Controller：`AuthController.registerMerchant`，`src/main/java/com/petshop/controller/AuthController.java:46`；方法头行 `47`）
- **模块/用途**：`security`；商家注册：商家注册接口，需要等待审核
- **返回类型**：`String`

**主要调用链**

- `AuthController.registerMerchant`（`src/main/java/com/petshop/controller/AuthController.java:47`）
  - `MerchantService.findByEmail`（`src/main/java/com/petshop/service/MerchantService.java:42`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Merchant>() .eq(Merchant::getEmail, email)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `MerchantService.register`（`src/main/java/com/petshop/service/MerchantService.java:23`）
    - `MerchantMapper.insert` **[INSERT]** 表 `merchant`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `merchant`（`MerchantMapper.insert`，字段：password、status、createdAt、updatedAt）
- **关联数据表**：`merchant`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AuthController.registerMerchant` → `MerchantService.findByEmail` [遗留核心业务]（AuthController:51）；`AuthController.registerMerchant` → `MerchantService.register` [遗留核心业务]（AuthController:61）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：新增 `merchant`：写入字段 [password、status、createdAt、updatedAt]（MerchantService.register 内变量 `merchant` 的 setter）；使用 `MerchantMapper.insert`。
  - 拒绝/异常业务规则：当 `!password.equals(confirmPassword)` 时 → `return "redirect:/register.html?error=" + java.net.URLEncoder.encode("两次输入的密码不一致", java.nio.charset.StandardCharsets.UTF_8)`（AuthController.registerMerchant:48）；当 `merchantService.findByEmail(email) != null` 时 → `return "redirect:/register.html?error=" + java.net.URLEncoder.encode("邮箱已被注册", java.nio.charset.StandardCharsets.UTF_8)`（AuthController.registerMerchant:51）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AuthController.registerMerchant:48` `!password.equals(confirmPassword)` → `return "redirect:/register.html?error=" + java.net.URLEncoder.encode("两次输入的密码不一致", java.nio.charset.StandardCharsets.UTF_8)`
  - [拒绝/异常] `AuthController.registerMerchant:51` `merchantService.findByEmail(email) != null` → `return "redirect:/register.html?error=" + java.net.URLEncoder.encode("邮箱已被注册", java.nio.charset.StandardCharsets.UTF_8)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `MerchantService.register:28` → `MerchantMapper.insert` **INSERT** `merchant`；字段：password、status、createdAt、updatedAt（MerchantService.register 内变量 `merchant` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`MerchantMapper.selectOne`→`merchant`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`merchant` UNIQUE(email, phone)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；存在写前查重，但查重与插入非原子，仍可能并发重复插入；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 49 行）：`return "redirect:/register.html?error=" + java.net.URLEncoder.encode("两次输入的密码不一致", java.nio.charset.StandardCharsets.UTF_8);`
  - Controller 返回（第 52 行）：`return "redirect:/register.html?error=" + java.net.URLEncoder.encode("邮箱已被注册", java.nio.charset.StandardCharsets.UTF_8);`
  - Controller 返回（第 62 行）：`return "redirect:/login.html?success=" + java.net.URLEncoder.encode("注册成功，等待审核", java.nio.charset.StandardCharsets.UTF_8);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        if (!password.equals(confirmPassword)) {
            return "redirect:/register.html?error=" + java.net.URLEncoder.encode("两次输入的密码不一致", java.nio.charset.StandardCharsets.UTF_8);
        }
        if (merchantService.findByEmail(email) != null) {
            return "redirect:/register.html?error=" + java.net.URLEncoder.encode("邮箱已被注册", java.nio.charset.StandardCharsets.UTF_8);
        }
        Merchant merchant = new Merchant();
        merchant.setName(name);
        merchant.setContactPerson(contactPerson);
        merchant.setPhone(phone);
        merchant.setEmail(email);
        merchant.setPassword(password);
        merchant.setAddress(address);
        merchantService.register(merchant);
        return "redirect:/login.html?success=" + java.net.URLEncoder.encode("注册成功，等待审核", java.nio.charset.StandardCharsets.UTF_8);
```

`MerchantService.findByEmail`（`src/main/java/com/petshop/service/MerchantService.java:42`；方法体共 2 行）：

```java
        return merchantMapper.selectOne(new LambdaQueryWrapper<Merchant>()
                .eq(Merchant::getEmail, email));
```

`MerchantService.register`（`src/main/java/com/petshop/service/MerchantService.java:23`；方法体共 6 行）：

```java
        merchant.setPassword(passwordEncoder.encode(merchant.getPassword()));
        merchant.setStatus("pending");
        merchant.setCreatedAt(java.time.LocalDateTime.now());
        merchant.setUpdatedAt(java.time.LocalDateTime.now());
        merchantMapper.insert(merchant);
        return merchant;
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 3. `POST /login` — 用户登录：支持用户、商家、管理员三种角色登录

- **接口标识**：`POST /login`（Controller：`AuthController.login`，`src/main/java/com/petshop/controller/AuthController.java:66`；方法头行 `67`）
- **模块/用途**：`security`；用户登录：支持用户、商家、管理员三种角色登录
- **返回类型**：`String`

**主要调用链**

- `AuthController.login`（`src/main/java/com/petshop/controller/AuthController.java:67`）
  - `UserService.login`（`src/main/java/com/petshop/service/UserService.java:86`）
    - `UserMapper.selectOne` **[READ]** 表 `user`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<User>() .eq(User::getEmail, username)`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `UserMapper.selectOne` **[READ]** 表 `user`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<User>() .eq(User::getUsername, username)`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `UserMapper.selectOne` **[READ]** 表 `user`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<User>() .eq(User::getPhone, username)`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `MerchantService.login`（`src/main/java/com/petshop/service/MerchantService.java:32`）
    - `MerchantMapper.selectOne` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Merchant>() .eq(Merchant::getEmail, email)`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `AdminService.login`（`src/main/java/com/petshop/service/AdminService.java:19`）
    - `AdminMapper.selectOne` **[READ]** 表 `admin`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Admin>() .eq(Admin::getUsername, email)`（来源 `src/main/java/com/petshop/mapper/AdminMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：HttpSession 操作：AuthController.login:71 session.setAttribute("user", user); session.setAttribute("role", "ROLE_user");；HttpSession 操作：AuthController.login:72 session.setAttribute("role", "ROLE_user"); return "redirect:/user/dashboard";；HttpSession 操作：AuthController.login:78 session.setAttribute("merchant", merchant); session.setAttribute("role", "ROLE_mercha；HttpSession 操作：AuthController.login:79 session.setAttribute("role", "ROLE_merchant"); return "redirect:/merchant/dashboard";；HttpSession 操作：AuthController.login:85 session.setAttribute("admin", admin.getUsername()); session.setAttribute("role", "ROL
- **关联数据表**：`user`、`merchant`、`admin`
- **事务边界**：
  - `UserService.login`（`src/main/java/com/petshop/service/UserService.java:86`）：@Transactional(readOnly = true)
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AuthController.login` → `UserService.login` [遗留核心业务]（AuthController:69）；`AuthController.login` → `MerchantService.login` [遗留核心业务]（AuthController:76）；`AuthController.login` → `AdminService.login` [遗留核心业务]（AuthController:83）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `username == null || username.trim().isEmpty()` 时 → `throw new BadRequestException("用户名不能为空")`（UserService.login:89）；当 `password == null || password.trim().isEmpty()` 时 → `throw new BadRequestException("密码不能为空")`（UserService.login:93）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `AuthController.login:68` `"user".equals(type)` → `return "redirect:/user/dashboard"`
  - [分支] `AuthController.login:70` `user != null` → `return "redirect:/user/dashboard"`
  - [分支] `AuthController.login:75` `"merchant".equals(type)` → `return "redirect:/merchant/dashboard"`
  - [分支] `AuthController.login:77` `merchant != null` → `return "redirect:/merchant/dashboard"`
  - [分支] `AuthController.login:82` `"admin".equals(type)` → `return "redirect:/admin/dashboard"`
  - [分支] `AuthController.login:84` `admin != null` → `return "redirect:/admin/dashboard"`
  - [拒绝/异常] `UserService.login:89` `username == null || username.trim().isEmpty()` → `throw new BadRequestException("用户名不能为空")`
  - [拒绝/异常] `UserService.login:93` `password == null || password.trim().isEmpty()` → `throw new BadRequestException("密码不能为空")`
  - [分支] `UserService.login:100` `user != null && passwordEncoder.matches(password, user.getPassword())` → `return user`
  - [分支] `UserService.login:108` `user != null && passwordEncoder.matches(password, user.getPassword())` → `return user`
  - [分支] `UserService.login:116` `user != null && passwordEncoder.matches(password, user.getPassword())` → `return user`
  - [分支] `MerchantService.login:35` `merchant != null && passwordEncoder.matches(password, merchant.getPassword()) && "approved".equals(merchant.getStatus())` → `return merchant`
  - [分支] `AdminService.login:22` `admin != null && passwordEncoder.matches(password, admin.getPassword())` → `return admin`
- **异常触发条件**：
  - `UserService.login:90` 抛出 `BadRequestException`：`throw new BadRequestException("用户名不能为空")`
  - `UserService.login:94` 抛出 `BadRequestException`：`throw new BadRequestException("密码不能为空")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - HttpSession 操作：AuthController.login:71 session.setAttribute("user", user); session.setAttribute("role", "ROLE_user");
  - HttpSession 操作：AuthController.login:72 session.setAttribute("role", "ROLE_user"); return "redirect:/user/dashboard";
  - HttpSession 操作：AuthController.login:78 session.setAttribute("merchant", merchant); session.setAttribute("role", "ROLE_mercha
  - HttpSession 操作：AuthController.login:79 session.setAttribute("role", "ROLE_merchant"); return "redirect:/merchant/dashboard";
  - HttpSession 操作：AuthController.login:85 session.setAttribute("admin", admin.getUsername()); session.setAttribute("role", "ROL
  - HttpSession 操作：AuthController.login:86 session.setAttribute("role", "ROLE_admin"); return "redirect:/admin/dashboard";
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 73 行）：`return "redirect:/user/dashboard";`
  - Controller 返回（第 80 行）：`return "redirect:/merchant/dashboard";`
  - Controller 返回（第 87 行）：`return "redirect:/admin/dashboard";`
  - Controller 返回（第 91 行）：`return "redirect:/login.html?error=" + java.net.URLEncoder.encode("邮箱或密码错误", java.nio.charset.StandardCharsets.UTF_8);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        if ("user".equals(type)) {
            User user = userService.login(email, password);
            if (user != null) {
                session.setAttribute("user", user);
                session.setAttribute("role", "ROLE_user");
                return "redirect:/user/dashboard";
            }
        } else if ("merchant".equals(type)) {
            Merchant merchant = merchantService.login(email, password);
            if (merchant != null) {
                session.setAttribute("merchant", merchant);
                session.setAttribute("role", "ROLE_merchant");
                return "redirect:/merchant/dashboard";
            }
        } else if ("admin".equals(type)) {
            Admin admin = adminService.login(email, password);
            if (admin != null) {
                session.setAttribute("admin", admin.getUsername());
                session.setAttribute("role", "ROLE_admin");
                return "redirect:/admin/dashboard";
            }
        }

        return "redirect:/login.html?error=" + java.net.URLEncoder.encode("邮箱或密码错误", java.nio.charset.StandardCharsets.UTF_8);
```

`UserService.login`（`src/main/java/com/petshop/service/UserService.java:86`；方法体共 30 行）：

```java
        if (username == null || username.trim().isEmpty()) {
            throw new BadRequestException("用户名不能为空");
        }

        if (password == null || password.trim().isEmpty()) {
            throw new BadRequestException("密码不能为空");
        }

        User user = userMapper.selectOne(new LambdaQueryWrapper<User>()
                .eq(User::getEmail, username));

        if (user != null && passwordEncoder.matches(password, user.getPassword())) {
            return user;
        }

        user = userMapper.selectOne(new LambdaQueryWrapper<User>()
    // …（已截断，共 30 行，其余见源码）
```

`MerchantService.login`（`src/main/java/com/petshop/service/MerchantService.java:32`；方法体共 7 行）：

```java
        Merchant merchant = merchantMapper.selectOne(new LambdaQueryWrapper<Merchant>()
                .eq(Merchant::getEmail, email));
        if (merchant != null && passwordEncoder.matches(password, merchant.getPassword())
                && "approved".equals(merchant.getStatus())) {
            return merchant;
        }
        return null;
```

`AdminService.login`（`src/main/java/com/petshop/service/AdminService.java:19`；方法体共 6 行）：

```java
        Admin admin = adminMapper.selectOne(new LambdaQueryWrapper<Admin>()
                .eq(Admin::getUsername, email));
        if (admin != null && passwordEncoder.matches(password, admin.getPassword())) {
            return admin;
        }
        return null;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 4. `GET /logout` — 退出登录：用户退出登录，清除会话

- **接口标识**：`GET /logout`（Controller：`AuthController.logout`，`src/main/java/com/petshop/controller/AuthController.java:95`；方法头行 `96`）
- **模块/用途**：`security`；退出登录：用户退出登录，清除会话
- **返回类型**：`String`

**主要调用链**

- `AuthController.logout`（`src/main/java/com/petshop/controller/AuthController.java:96`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：HttpSession 操作：AuthController.logout:97 session.invalidate(); return "redirect:/";
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - HttpSession 操作：AuthController.logout:97 session.invalidate(); return "redirect:/";
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 98 行）：`return "redirect:/";`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        session.invalidate();
        return "redirect:/";
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 5. `POST /api/mobile/auth/login` — 手机号验证码登录：使用手机号和验证码登录

- **接口标识**：`POST /api/mobile/auth/login`（Controller：`MobileAuthController.login`，`src/main/java/com/petshop/controller/mobile/MobileAuthController.java:28`；方法头行 `29`）
- **模块/用途**：`security`；手机号验证码登录：使用手机号和验证码登录
- **返回类型**：`ResponseEntity<ApiResponse<LoginResponse>>`

**主要调用链**

- `MobileAuthController.login`（`src/main/java/com/petshop/controller/mobile/MobileAuthController.java:29`）
  - `AuthService.loginByPhone`（`src/main/java/com/petshop/service/AuthService.java:720`）
    - `UserMapper.selectByPhone` **[READ]** 表 `user`；条件：`WHERE phone = #{phone}`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:16`）；SQL 来源：src/main/java/com/petshop/mapper/UserMapper.java:16 (@Select)
    - `UserMapper.insert` **[INSERT]** 表 `user`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `JwtUtils.generateJwtTokenFromUser`（`src/main/java/com/petshop/security/JwtUtils.java:141`）
      - `JwtUtils.getSigningKey`（`src/main/java/com/petshop/security/JwtUtils.java:27`）
    - `AuthService.convertToDTO`（`src/main/java/com/petshop/service/AuthService.java:408`）
  - `AuthService.login`（`src/main/java/com/petshop/service/AuthService.java:62`）
    - `JwtUtils.generateJwtToken`（`src/main/java/com/petshop/security/JwtUtils.java:32`）
      - `JwtUtils.getSigningKey`（`src/main/java/com/petshop/security/JwtUtils.java:27`） — 已展开（见前）
    - `UserMapper.selectByPhone` **[READ]** 表 `user`；条件：`WHERE phone = #{phone}`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:16`）；SQL 来源：src/main/java/com/petshop/mapper/UserMapper.java:16 (@Select)
    - `UserMapper.selectByEmail` **[READ]** 表 `user`；条件：`WHERE email = #{email}`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：src/main/java/com/petshop/mapper/UserMapper.java:13 (@Select)
    - `AuthService.convertToDTO`（`src/main/java/com/petshop/service/AuthService.java:408`） — 已展开（见前）

- **可能产生的副作用**：`INSERT` `user`（`UserMapper.insert`，字段：username、phone、password、createdAt、updatedAt）；其他副作用：安全上下文/登录态操作：AuthService.login:68 SecurityContextHolder.getContext().setAuthentication(authentication); String jwt = jwtUtils.generateJwtTo；修改进程内内存集合：AuthService.verifyCodeStore（Map<String, String>）、AuthService.verifyCodeExpiry（Map<String, Long>）
- **关联数据表**：`user`
- **事务边界**：
  - `AuthService.loginByPhone`（`src/main/java/com/petshop/service/AuthService.java:720`）：@Transactional
  - `AuthService.login`（`src/main/java/com/petshop/service/AuthService.java:62`）：@Transactional
  - 事务回滚场景：调用链存在 3 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MobileAuthController.login` → `AuthService.loginByPhone` [遗留核心业务]（MobileAuthController:46）；`AuthService.loginByPhone` → `AuthService.convertToDTO` [遗留核心业务]（AuthService:749）；`MobileAuthController.login` → `AuthService.login` [遗留核心业务]（MobileAuthController:60）；`AuthService.login` → `AuthService.convertToDTO` [遗留核心业务]（AuthService:81）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 数据存储为进程内内存集合：`AuthService.verifyCodeStore（Map<String, String>）`、`AuthService.verifyCodeExpiry（Map<String, Long>）`。数据不落数据库，应用重启丢失、多实例数据不一致；并发写取决于容器与业务同步。
  - 写入/修改规则：新增 `user`：写入字段 [username、phone、password、createdAt、updatedAt]（AuthService.loginByPhone 内变量 `user` 的 setter）；使用 `UserMapper.insert`。
  - 拒绝/异常业务规则：当 `"phone".equals(loginType)` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "手机号不能为空"))`（MobileAuthController.login:37）；当 `phone == null || phone.isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "手机号不能为空"))`（MobileAuthController.login:38）；当 `code == null || code.isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "验证码不能为空"))`（MobileAuthController.login:42）；当 `"password".equals(loginType)` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "用户名不能为空"))`（MobileAuthController.login:48）；当 `username == null || username.isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "用户名不能为空"))`（MobileAuthController.login:49）；当 `password == null || password.isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "密码不能为空"))`（MobileAuthController.login:53）；当 `else（前面条件均不满足）` 时 → `return ResponseEntity.badRequest()`（MobileAuthController.login:62）；当 `storedCode == null || !storedCode.equals(code)` 时 → `throw new BadRequestException("验证码错误")`（AuthService.loginByPhone:726）；当 `user == null` 时 → `throw new ResourceNotFoundException("User not found")`（AuthService.login:77）。
  - 处理分支规则：当 `expiryTime == null || System.currentTimeMillis() > expiryTime` 时 → `verifyCodeStore.remove(phone); verifyCodeExpiry.remove(phone)`（AuthService.loginByPhone:730）；当 `user == null` 时 → `user.setUsername(phone); user.setPhone(phone)`（AuthService.loginByPhone:737）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `MobileAuthController.login:37` `"phone".equals(loginType)` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "手机号不能为空"))`
  - [拒绝/异常] `MobileAuthController.login:38` `phone == null || phone.isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "手机号不能为空"))`
  - [拒绝/异常] `MobileAuthController.login:42` `code == null || code.isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "验证码不能为空"))`
  - [拒绝/异常] `MobileAuthController.login:48` `"password".equals(loginType)` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "用户名不能为空"))`
  - [拒绝/异常] `MobileAuthController.login:49` `username == null || username.isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "用户名不能为空"))`
  - [拒绝/异常] `MobileAuthController.login:53` `password == null || password.isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "密码不能为空"))`
  - [分支] `MobileAuthController.login:62` `else（前面条件均不满足）` → `return ResponseEntity.badRequest()`
  - [拒绝/异常] `AuthService.loginByPhone:726` `storedCode == null || !storedCode.equals(code)` → `throw new BadRequestException("验证码错误")`
  - [分支] `AuthService.loginByPhone:730` `expiryTime == null || System.currentTimeMillis() > expiryTime` → `verifyCodeStore.remove(phone); verifyCodeExpiry.remove(phone)`
  - [分支] `AuthService.loginByPhone:737` `user == null` → `user.setUsername(phone); user.setPhone(phone)`
  - [分支] `AuthService.login:73` `user == null` → `user = userRepository.selectByEmail(userDetails.getUsername())`
  - [拒绝/异常] `AuthService.login:77` `user == null` → `throw new ResourceNotFoundException("User not found")`
- **异常触发条件**：
  - `AuthService.loginByPhone:727` 抛出 `BadRequestException`：`throw new BadRequestException("验证码错误")`
  - `AuthService.loginByPhone:733` 抛出 `BadRequestException`：`throw new BadRequestException("验证码已过期")`
  - `AuthService.login:78` 抛出 `ResourceNotFoundException`：`throw new ResourceNotFoundException("User not found")`
  - `MobileAuthController.login:39` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "手机号不能为空"));`
  - `MobileAuthController.login:43` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "验证码不能为空"));`
  - `MobileAuthController.login:50` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "用户名不能为空"));`
  - `MobileAuthController.login:54` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "密码不能为空"));`
  - `MobileAuthController.login:63` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "不支持的登录方式"));`
  - `MobileAuthController.login:67` 错误返回：`return ResponseEntity.status(401) .body(ApiResponse.error(401, e.getMessage()));`
  - `MobileAuthController.login:70` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "登录失败: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - `AuthService.loginByPhone:744` → `UserMapper.insert` **INSERT** `user`；字段：username、phone、password、createdAt、updatedAt（AuthService.loginByPhone 内变量 `user` 的 setter）
  - 进程内内存集合读写：`AuthService.verifyCodeStore（Map<String, String>）`、`AuthService.verifyCodeExpiry（Map<String, Long>）`
  - 安全上下文/登录态操作：AuthService.login:68 SecurityContextHolder.getContext().setAuthentication(authentication); String jwt = jwtUtils.generateJwtTo
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：写前存在同表查询：`UserMapper.selectByPhone`→`user`、`UserMapper.selectByPhone`→`user`、`UserMapper.selectByEmail`→`user`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`user` UNIQUE(email, phone)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；存在写前查重，但查重与插入非原子，仍可能并发重复插入；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 39 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "手机号不能为空"));`
  - Controller 返回（第 43 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "验证码不能为空"));`
  - Controller 返回（第 47 行）：`return ResponseEntity.ok(ApiResponse.success("登录成功", response));`
  - Controller 返回（第 50 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "用户名不能为空"));`
  - Controller 返回（第 54 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "密码不能为空"));`
  - Controller 返回（第 61 行）：`return ResponseEntity.ok(ApiResponse.success("登录成功", response));`
  - Controller 返回（第 63 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "不支持的登录方式"));`
  - Controller 返回（第 67 行）：`return ResponseEntity.status(401) .body(ApiResponse.error(401, e.getMessage()));`
  - 组装/转换：`JwtUtils.generateJwtTokenFromUser` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            String phone = request.get("phone");
            String code = request.get("code");
            String username = request.get("username");
            String password = request.get("password");
            String loginType = request.get("loginType");

            if ("phone".equals(loginType)) {
                if (phone == null || phone.isEmpty()) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error(400, "手机号不能为空"));
                }
                if (code == null || code.isEmpty()) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error(400, "验证码不能为空"));
                }
                LoginResponse response = authService.loginByPhone(phone, code);
                return ResponseEntity.ok(ApiResponse.success("登录成功", response));
            } else if ("password".equals(loginType)) {
                if (username == null || username.isEmpty()) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error(400, "用户名不能为空"));
                }
                if (password == null || password.isEmpty()) {
    // …（已截断，共 43 行，其余见源码）
```

`AuthService.loginByPhone`（`src/main/java/com/petshop/service/AuthService.java:720`；方法体共 31 行）：

```java
        String storedCode = verifyCodeStore.get(phone);
        Long expiryTime = verifyCodeExpiry.get(phone);

        if (storedCode == null || !storedCode.equals(code)) {
            throw new BadRequestException("验证码错误");
        }

        if (expiryTime == null || System.currentTimeMillis() > expiryTime) {
            verifyCodeStore.remove(phone);
            verifyCodeExpiry.remove(phone);
            throw new BadRequestException("验证码已过期");
        }

        User user = userRepository.selectByPhone(phone);
        if (user == null) {
            user = new User();
    // …（已截断，共 31 行，其余见源码）
```

`AuthService.login`（`src/main/java/com/petshop/service/AuthService.java:62`；方法体共 23 行）：

```java
        String loginIdentifier = request.getLoginIdentifier();

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginIdentifier, request.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        User user = userRepository.selectByPhone(userDetails.getUsername());
        if (user == null) {
            user = userRepository.selectByEmail(userDetails.getUsername());
        }

        if (user == null) {
            throw new ResourceNotFoundException("User not found");
    // …（已截断，共 23 行，其余见源码）
```

`JwtUtils.generateJwtTokenFromUser`（`src/main/java/com/petshop/security/JwtUtils.java:141`；方法体共 10 行）：

```java
        Claims claims = Jwts.claims().subject(user.getPhone()).build();
        claims.put("userId", user.getId());
        claims.put("userType", "user");
        claims.put("role", "user");
        return Jwts.builder()
                .claims(claims)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + jwtExpiration))
                .signWith(getSigningKey())
                .compact();
```

`AuthService.convertToDTO`（`src/main/java/com/petshop/service/AuthService.java:408`；方法体共 8 行）：

```java
        return UserDTO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .phone(user.getPhone())
                .avatar(user.getAvatar())
                .role("user")
                .build();
```

`JwtUtils.generateJwtToken`（`src/main/java/com/petshop/security/JwtUtils.java:32`；方法体共 6 行）：

```java
        UserDetails userPrincipal = (UserDetails) authentication.getPrincipal();
        return Jwts.builder()
                .subject(userPrincipal.getUsername())
                .issuedAt(new Date())
                .signWith(getSigningKey())
                .compact();
```

`JwtUtils.getSigningKey`（`src/main/java/com/petshop/security/JwtUtils.java:27`；方法体共 2 行）：

```java
        byte[] keyBytes = jwtSecret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

- **尚未确认的问题**：
  - 存在进程内内存集合存储：AuthService.verifyCodeStore（Map<String, String>）、AuthService.verifyCodeExpiry（Map<String, Long>）。持久化/多实例一致性/并发安全需确认（迁移通常需改为数据库或共享缓存）
  - MobileAuthController.login:66 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - MobileAuthController.login:69 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 6. `POST /api/mobile/auth/wechat` — 微信登录：使用微信授权登录

- **接口标识**：`POST /api/mobile/auth/wechat`（Controller：`MobileAuthController.wechatLogin`，`src/main/java/com/petshop/controller/mobile/MobileAuthController.java:76`；方法头行 `77`）
- **模块/用途**：`security`；微信登录：使用微信授权登录
- **返回类型**：`ResponseEntity<ApiResponse<LoginResponse>>`

**主要调用链**

- `MobileAuthController.wechatLogin`（`src/main/java/com/petshop/controller/mobile/MobileAuthController.java:77`）
  - `AuthService.loginByWechat`（`src/main/java/com/petshop/service/AuthService.java:757`）
    - `UserMapper.selectOne` **[READ]** 表 `user`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `UserMapper.insert` **[INSERT]** 表 `user`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `JwtUtils.generateJwtTokenFromUser`（`src/main/java/com/petshop/security/JwtUtils.java:141`）
      - `JwtUtils.getSigningKey`（`src/main/java/com/petshop/security/JwtUtils.java:27`）
    - `AuthService.convertToDTO`（`src/main/java/com/petshop/service/AuthService.java:408`）

- **可能产生的副作用**：`INSERT` `user`（`UserMapper.insert`，字段：username、wechatOpenId、password、createdAt、updatedAt）
- **关联数据表**：`user`
- **事务边界**：
  - `AuthService.loginByWechat`（`src/main/java/com/petshop/service/AuthService.java:757`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MobileAuthController.wechatLogin` → `AuthService.loginByWechat` [遗留核心业务]（MobileAuthController:84）；`AuthService.loginByWechat` → `AuthService.convertToDTO` [遗留核心业务]（AuthService:778）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：新增 `user`：写入字段 [username、wechatOpenId、password、createdAt、updatedAt]（AuthService.loginByWechat 内变量 `user` 的 setter）；使用 `UserMapper.insert`。
  - 拒绝/异常业务规则：当 `code == null || code.isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "微信授权码不能为空"))`（MobileAuthController.wechatLogin:80）。
  - 处理分支规则：当 `user == null` 时 → `user.setWechatOpenId(openId); user.setCreatedAt(LocalDateTime.now())`（AuthService.loginByWechat:766）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `MobileAuthController.wechatLogin:80` `code == null || code.isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "微信授权码不能为空"))`
  - [分支] `AuthService.loginByWechat:766` `user == null` → `user.setWechatOpenId(openId); user.setCreatedAt(LocalDateTime.now())`
- **异常触发条件**：
  - `MobileAuthController.wechatLogin:81` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "微信授权码不能为空"));`
  - `MobileAuthController.wechatLogin:87` 错误返回：`return ResponseEntity.status(401) .body(ApiResponse.error(401, e.getMessage()));`
  - `MobileAuthController.wechatLogin:90` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "微信登录失败: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - `AuthService.loginByWechat:773` → `UserMapper.insert` **INSERT** `user`；字段：username、wechatOpenId、password、createdAt、updatedAt（AuthService.loginByWechat 内变量 `user` 的 setter）
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：写前存在同表查询：`UserMapper.selectOne`→`user`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`user` UNIQUE(email, phone)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；存在写前查重，但查重与插入非原子，仍可能并发重复插入；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 81 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "微信授权码不能为空"));`
  - Controller 返回（第 85 行）：`return ResponseEntity.ok(ApiResponse.success("登录成功", response));`
  - Controller 返回（第 87 行）：`return ResponseEntity.status(401) .body(ApiResponse.error(401, e.getMessage()));`
  - Controller 返回（第 90 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "微信登录失败: " + e.getMessage()));`
  - 组装/转换：`JwtUtils.generateJwtTokenFromUser` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            String code = request.get("code");
            if (code == null || code.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "微信授权码不能为空"));
            }
            LoginResponse response = authService.loginByWechat(code);
            return ResponseEntity.ok(ApiResponse.success("登录成功", response));
        } catch (RuntimeException e) {
            return ResponseEntity.status(401)
                    .body(ApiResponse.error(401, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "微信登录失败: " + e.getMessage()));
        }
```

`AuthService.loginByWechat`（`src/main/java/com/petshop/service/AuthService.java:757`；方法体共 23 行）：

```java
        String openId = "wechat_openid_" + code;

        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getWechatOpenId, openId);
        User user = userRepository.selectOne(wrapper);

        if (user == null) {
            user = new User();
            user.setUsername("wx_" + System.currentTimeMillis());
            user.setWechatOpenId(openId);
            user.setPassword("");
            user.setCreatedAt(LocalDateTime.now());
            user.setUpdatedAt(LocalDateTime.now());
            userRepository.insert(user);
        }

    // …（已截断，共 23 行，其余见源码）
```

`JwtUtils.generateJwtTokenFromUser`（`src/main/java/com/petshop/security/JwtUtils.java:141`；方法体共 10 行）：

```java
        Claims claims = Jwts.claims().subject(user.getPhone()).build();
        claims.put("userId", user.getId());
        claims.put("userType", "user");
        claims.put("role", "user");
        return Jwts.builder()
                .claims(claims)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + jwtExpiration))
                .signWith(getSigningKey())
                .compact();
```

`AuthService.convertToDTO`（`src/main/java/com/petshop/service/AuthService.java:408`；方法体共 8 行）：

```java
        return UserDTO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .phone(user.getPhone())
                .avatar(user.getAvatar())
                .role("user")
                .build();
```

`JwtUtils.getSigningKey`（`src/main/java/com/petshop/security/JwtUtils.java:27`；方法体共 2 行）：

```java
        byte[] keyBytes = jwtSecret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

- **尚未确认的问题**：
  - MobileAuthController.wechatLogin:86 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - MobileAuthController.wechatLogin:89 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 7. `POST /api/mobile/auth/send-code` — 发送验证码：发送手机验证码

- **接口标识**：`POST /api/mobile/auth/send-code`（Controller：`MobileAuthController.sendSmsCode`，`src/main/java/com/petshop/controller/mobile/MobileAuthController.java:96`；方法头行 `97`）
- **模块/用途**：`security`；发送验证码：发送手机验证码
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `MobileAuthController.sendSmsCode`（`src/main/java/com/petshop/controller/mobile/MobileAuthController.java:97`）
  - `AuthService.sendSmsCode`（`src/main/java/com/petshop/service/AuthService.java:785`）
    - `AuthService.generateVerifyCode`（`src/main/java/com/petshop/service/AuthService.java:402`）

- **可能产生的副作用**：未发生数据库写入；修改进程内内存集合：AuthService.verifyCodeStore（Map<String, String>）、AuthService.verifyCodeExpiry（Map<String, Long>）
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MobileAuthController.sendSmsCode` → `AuthService.sendSmsCode` [遗留核心业务]（MobileAuthController:104）；`AuthService.sendSmsCode` → `AuthService.generateVerifyCode` [遗留核心业务]（AuthService:788）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 数据存储为进程内内存集合：`AuthService.verifyCodeStore（Map<String, String>）`、`AuthService.verifyCodeExpiry（Map<String, Long>）`。数据不落数据库，应用重启丢失、多实例数据不一致；并发写取决于容器与业务同步。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `phone == null || phone.isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "手机号不能为空"))`（MobileAuthController.sendSmsCode:100）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `MobileAuthController.sendSmsCode:100` `phone == null || phone.isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "手机号不能为空"))`
- **异常触发条件**：
  - `MobileAuthController.sendSmsCode:101` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "手机号不能为空"));`
  - `MobileAuthController.sendSmsCode:107` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "发送验证码失败: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 进程内内存集合读写：`AuthService.verifyCodeStore（Map<String, String>）`、`AuthService.verifyCodeExpiry（Map<String, Long>）`
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据库写入；但修改进程内内存集合（AuthService.verifyCodeStore（Map<String, String>）、AuthService.verifyCodeExpiry（Map<String, Long>））。单操作原子性取决于容器，读-改-写/检查后写入仍可能并发竞态；多实例数据不一致（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 101 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "手机号不能为空"));`
  - Controller 返回（第 105 行）：`return ResponseEntity.ok(ApiResponse.success("验证码已发送", null));`
  - Controller 返回（第 107 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "发送验证码失败: " + e.getMessage()));`
  - 组装/转换：`AuthService.sendSmsCode` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            String phone = request.get("phone");
            if (phone == null || phone.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "手机号不能为空"));
            }
            authService.sendSmsCode(phone);
            return ResponseEntity.ok(ApiResponse.success("验证码已发送", null));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "发送验证码失败: " + e.getMessage()));
        }
```

`AuthService.sendSmsCode`（`src/main/java/com/petshop/service/AuthService.java:785`；方法体共 5 行）：

```java
        String verifyCode = generateVerifyCode();
        verifyCodeStore.put(phone, verifyCode);
        verifyCodeExpiry.put(phone, System.currentTimeMillis() + VERIFY_CODE_EXPIRY_MS);

        System.out.println("SMS verification code for " + phone + ": " + verifyCode);
```

`AuthService.generateVerifyCode`（`src/main/java/com/petshop/service/AuthService.java:402`；方法体共 3 行）：

```java
        Random random = new Random();
        int code = 100000 + random.nextInt(900000);
        return String.valueOf(code);
```

- **尚未确认的问题**：
  - 存在进程内内存集合存储：AuthService.verifyCodeStore（Map<String, String>）、AuthService.verifyCodeExpiry（Map<String, Long>）。持久化/多实例一致性/并发安全需确认（迁移通常需改为数据库或共享缓存）
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 8. `POST /api/mobile/auth/bind-phone` — 绑定手机号：绑定手机号

- **接口标识**：`POST /api/mobile/auth/bind-phone`（Controller：`MobileAuthController.bindPhone`，`src/main/java/com/petshop/controller/mobile/MobileAuthController.java:113`；方法头行 `114`）
- **模块/用途**：`security`；绑定手机号：绑定手机号
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `MobileAuthController.bindPhone`（`src/main/java/com/petshop/controller/mobile/MobileAuthController.java:114`）
  - `AuthService.bindPhone`（`src/main/java/com/petshop/service/AuthService.java:796`）
    - `UserMapper.selectByPhone` **[READ]** 表 `user`；条件：`WHERE phone = #{phone}`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:16`）；SQL 来源：src/main/java/com/petshop/mapper/UserMapper.java:16 (@Select)
    - `UserMapper.selectByPhone` **[READ]** 表 `user`；条件：`WHERE phone = #{phone}`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:16`）；SQL 来源：src/main/java/com/petshop/mapper/UserMapper.java:16 (@Select)
    - `UserMapper.selectByEmail` **[READ]** 表 `user`；条件：`WHERE email = #{email}`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：src/main/java/com/petshop/mapper/UserMapper.java:13 (@Select)
    - `UserMapper.updateById` **[UPDATE]** 表 `user`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `user`（`UserMapper.updateById`，字段：phone、updatedAt）；其他副作用：安全上下文/登录态操作：AuthService.bindPhone:812 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA；修改进程内内存集合：AuthService.verifyCodeStore（Map<String, String>）、AuthService.verifyCodeExpiry（Map<String, Long>）
- **关联数据表**：`user`
- **事务边界**：
  - `AuthService.bindPhone`（`src/main/java/com/petshop/service/AuthService.java:796`）：@Transactional
  - 事务回滚场景：调用链存在 5 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MobileAuthController.bindPhone` → `AuthService.bindPhone` [遗留核心业务]（MobileAuthController:126）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 数据存储为进程内内存集合：`AuthService.verifyCodeStore（Map<String, String>）`、`AuthService.verifyCodeExpiry（Map<String, Long>）`。数据不落数据库，应用重启丢失、多实例数据不一致；并发写取决于容器与业务同步。
  - 写入/修改规则：修改 `user`：可写字段/赋值 [phone、updatedAt]（AuthService.bindPhone 内变量 `user` 的 setter）；`UserMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `phone == null || phone.isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "手机号不能为空"))`（MobileAuthController.bindPhone:118）；当 `code == null || code.isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "验证码不能为空"))`（MobileAuthController.bindPhone:122）；当 `storedCode == null || !storedCode.equals(code)` 时 → `throw new BadRequestException("验证码错误")`（AuthService.bindPhone:802）；当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new BadRequestException("未登录")`（AuthService.bindPhone:813）；当 `existingUser != null && !existingUser.getUsername().equals(username)` 时 → `throw new BadRequestException("手机号已被其他账号绑定")`（AuthService.bindPhone:821）；当 `user == null` 时 → `throw new ResourceNotFoundException("用户不存在")`（AuthService.bindPhone:830）。
  - 处理分支规则：当 `expiryTime == null || System.currentTimeMillis() > expiryTime` 时 → `verifyCodeStore.remove(phone); verifyCodeExpiry.remove(phone)`（AuthService.bindPhone:806）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `MobileAuthController.bindPhone:118` `phone == null || phone.isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "手机号不能为空"))`
  - [拒绝/异常] `MobileAuthController.bindPhone:122` `code == null || code.isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "验证码不能为空"))`
  - [拒绝/异常] `AuthService.bindPhone:802` `storedCode == null || !storedCode.equals(code)` → `throw new BadRequestException("验证码错误")`
  - [分支] `AuthService.bindPhone:806` `expiryTime == null || System.currentTimeMillis() > expiryTime` → `verifyCodeStore.remove(phone); verifyCodeExpiry.remove(phone)`
  - [拒绝/异常] `AuthService.bindPhone:813` `authentication == null || !authentication.isAuthenticated()` → `throw new BadRequestException("未登录")`
  - [拒绝/异常] `AuthService.bindPhone:821` `existingUser != null && !existingUser.getUsername().equals(username)` → `throw new BadRequestException("手机号已被其他账号绑定")`
  - [分支] `AuthService.bindPhone:826` `user == null` → `user = userRepository.selectByEmail(username)`
  - [拒绝/异常] `AuthService.bindPhone:830` `user == null` → `throw new ResourceNotFoundException("用户不存在")`
- **异常触发条件**：
  - `AuthService.bindPhone:803` 抛出 `BadRequestException`：`throw new BadRequestException("验证码错误")`
  - `AuthService.bindPhone:809` 抛出 `BadRequestException`：`throw new BadRequestException("验证码已过期")`
  - `AuthService.bindPhone:814` 抛出 `BadRequestException`：`throw new BadRequestException("未登录")`
  - `AuthService.bindPhone:822` 抛出 `BadRequestException`：`throw new BadRequestException("手机号已被其他账号绑定")`
  - `AuthService.bindPhone:831` 抛出 `ResourceNotFoundException`：`throw new ResourceNotFoundException("用户不存在")`
  - `MobileAuthController.bindPhone:119` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "手机号不能为空"));`
  - `MobileAuthController.bindPhone:123` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "验证码不能为空"));`
  - `MobileAuthController.bindPhone:129` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "绑定手机号失败: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - `AuthService.bindPhone:836` → `UserMapper.updateById` **UPDATE** `user`；字段：phone、updatedAt（AuthService.bindPhone 内变量 `user` 的 setter）
  - 进程内内存集合读写：`AuthService.verifyCodeStore（Map<String, String>）`、`AuthService.verifyCodeExpiry（Map<String, Long>）`
  - 安全上下文/登录态操作：AuthService.bindPhone:812 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`UserMapper.selectByPhone`→`user`、`UserMapper.selectByPhone`→`user`、`UserMapper.selectByEmail`→`user`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`user` UNIQUE(email, phone)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`user` 先读后写（`UserMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 119 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "手机号不能为空"));`
  - Controller 返回（第 123 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "验证码不能为空"));`
  - Controller 返回（第 127 行）：`return ResponseEntity.ok(ApiResponse.success("绑定成功", null));`
  - Controller 返回（第 129 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "绑定手机号失败: " + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            String phone = request.get("phone");
            String code = request.get("code");
            if (phone == null || phone.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "手机号不能为空"));
            }
            if (code == null || code.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "验证码不能为空"));
            }
            authService.bindPhone(phone, code);
            return ResponseEntity.ok(ApiResponse.success("绑定成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "绑定手机号失败: " + e.getMessage()));
        }
```

`AuthService.bindPhone`（`src/main/java/com/petshop/service/AuthService.java:796`；方法体共 41 行）：

```java
        String storedCode = verifyCodeStore.get(phone);
        Long expiryTime = verifyCodeExpiry.get(phone);

        if (storedCode == null || !storedCode.equals(code)) {
            throw new BadRequestException("验证码错误");
        }

        if (expiryTime == null || System.currentTimeMillis() > expiryTime) {
            verifyCodeStore.remove(phone);
            verifyCodeExpiry.remove(phone);
            throw new BadRequestException("验证码已过期");
        }

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new BadRequestException("未登录");
    // …（已截断，共 41 行，其余见源码）
```

- **尚未确认的问题**：
  - 存在进程内内存集合存储：AuthService.verifyCodeStore（Map<String, String>）、AuthService.verifyCodeExpiry（Map<String, Long>）。持久化/多实例一致性/并发安全需确认（迁移通常需改为数据库或共享缓存）
  - MobileAuthController.bindPhone:128 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 9. `POST /api/mobile/auth/refresh` — 刷新Token：刷新访问令牌

- **接口标识**：`POST /api/mobile/auth/refresh`（Controller：`MobileAuthController.refreshToken`，`src/main/java/com/petshop/controller/mobile/MobileAuthController.java:135`；方法头行 `136`）
- **模块/用途**：`security`；刷新Token：刷新访问令牌
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `MobileAuthController.refreshToken`（`src/main/java/com/petshop/controller/mobile/MobileAuthController.java:136`）
  - `AuthService.refreshToken`（`src/main/java/com/petshop/service/AuthService.java:842`）
    - `JwtUtils.refreshJwtToken`（`src/main/java/com/petshop/security/JwtUtils.java:154`）
      - `JwtUtils.getSigningKey`（`src/main/java/com/petshop/security/JwtUtils.java:27`）
      - `JwtUtils.getSigningKey`（`src/main/java/com/petshop/security/JwtUtils.java:27`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MobileAuthController.refreshToken` → `AuthService.refreshToken` [遗留核心业务]（MobileAuthController:143）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `refreshToken == null || refreshToken.isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "刷新令牌不能为空"))`（MobileAuthController.refreshToken:139）；当 `username == null` 时 → `throw new RuntimeException("Invalid refresh token")`（JwtUtils.refreshJwtToken:163）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `MobileAuthController.refreshToken:139` `refreshToken == null || refreshToken.isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "刷新令牌不能为空"))`
  - [拒绝/异常] `JwtUtils.refreshJwtToken:163` `username == null` → `throw new RuntimeException("Invalid refresh token")`
- **异常触发条件**：
  - `JwtUtils.refreshJwtToken:164` 抛出 `RuntimeException`：`throw new RuntimeException("Invalid refresh token")`
  - `JwtUtils.refreshJwtToken:175` 抛出 `RuntimeException`：`throw new RuntimeException("Refresh token failed", e)`
  - `MobileAuthController.refreshToken:140` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "刷新令牌不能为空"));`
  - `MobileAuthController.refreshToken:146` 错误返回：`return ResponseEntity.status(401) .body(ApiResponse.error(401, "刷新令牌失败: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 140 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "刷新令牌不能为空"));`
  - Controller 返回（第 144 行）：`return ResponseEntity.ok(ApiResponse.success("刷新成功", result));`
  - Controller 返回（第 146 行）：`return ResponseEntity.status(401) .body(ApiResponse.error(401, "刷新令牌失败: " + e.getMessage()));`
  - 组装/转换：`AuthService.refreshToken` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            String refreshToken = request.get("refreshToken");
            if (refreshToken == null || refreshToken.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "刷新令牌不能为空"));
            }
            Map<String, Object> result = authService.refreshToken(refreshToken);
            return ResponseEntity.ok(ApiResponse.success("刷新成功", result));
        } catch (Exception e) {
            return ResponseEntity.status(401)
                    .body(ApiResponse.error(401, "刷新令牌失败: " + e.getMessage()));
        }
```

`AuthService.refreshToken`（`src/main/java/com/petshop/service/AuthService.java:842`；方法体共 6 行）：

```java
        Map<String, Object> result = new HashMap<>();
        String newToken = jwtUtils.refreshJwtToken(refreshToken);
        result.put("token", newToken);
        result.put("refreshToken", refreshToken);

        return result;
```

`JwtUtils.refreshJwtToken`（`src/main/java/com/petshop/security/JwtUtils.java:154`；方法体共 21 行）：

```java
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(getSigningKey())
                    .build()
                    .parseSignedClaims(refreshToken)
                    .getPayload();

            String username = claims.getSubject();
            if (username == null) {
                throw new RuntimeException("Invalid refresh token");
            }

            return Jwts.builder()
                    .subject(username)
                    .issuedAt(new Date())
                    .expiration(new Date(System.currentTimeMillis() + jwtExpiration))
    // …（已截断，共 21 行，其余见源码）
```

`JwtUtils.getSigningKey`（`src/main/java/com/petshop/security/JwtUtils.java:27`；方法体共 2 行）：

```java
        byte[] keyBytes = jwtSecret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 10. `POST /api/mobile/auth/logout` — 退出登录：用户退出登录

- **接口标识**：`POST /api/mobile/auth/logout`（Controller：`MobileAuthController.logout`，`src/main/java/com/petshop/controller/mobile/MobileAuthController.java:152`；方法头行 `153`）
- **模块/用途**：`security`；退出登录：用户退出登录
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `MobileAuthController.logout`（`src/main/java/com/petshop/controller/mobile/MobileAuthController.java:153`）
  - `AuthService.logout`（`src/main/java/com/petshop/service/AuthService.java:247`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：AuthService.logout:248 SecurityContextHolder.clearContext();
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MobileAuthController.logout` → `AuthService.logout` [遗留核心业务]（MobileAuthController:155）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `MobileAuthController.logout:158` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "退出失败: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：AuthService.logout:248 SecurityContextHolder.clearContext();
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 156 行）：`return ResponseEntity.ok(ApiResponse.success("退出成功", null));`
  - Controller 返回（第 158 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "退出失败: " + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            authService.logout();
            return ResponseEntity.ok(ApiResponse.success("退出成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "退出失败: " + e.getMessage()));
        }
```

`AuthService.logout`（`src/main/java/com/petshop/service/AuthService.java:247`；方法体共 1 行）：

```java
        SecurityContextHolder.clearContext();
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 11. `GET /api/mobile/auth/user-info` — 获取用户信息：获取当前登录用户信息

- **接口标识**：`GET /api/mobile/auth/user-info`（Controller：`MobileAuthController.getUserInfo`，`src/main/java/com/petshop/controller/mobile/MobileAuthController.java:164`；方法头行 `165`）
- **模块/用途**：`security`；获取用户信息：获取当前登录用户信息
- **返回类型**：`ResponseEntity<ApiResponse<UserDTO>>`

**主要调用链**

- `MobileAuthController.getUserInfo`（`src/main/java/com/petshop/controller/mobile/MobileAuthController.java:165`）
  - `UserService.getCurrentUser`（`src/main/java/com/petshop/service/UserService.java:190`）
    - `UserMapper.selectByPhone` **[READ]** 表 `user`；条件：`WHERE phone = #{phone}`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:16`）；SQL 来源：src/main/java/com/petshop/mapper/UserMapper.java:16 (@Select)
    - `UserMapper.selectByEmail` **[READ]** 表 `user`；条件：`WHERE email = #{email}`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：src/main/java/com/petshop/mapper/UserMapper.java:13 (@Select)
    - `UserMapper.selectByUsername` **[READ]** 表 `user`；条件：`WHERE username = #{username}`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:19`）；SQL 来源：src/main/java/com/petshop/mapper/UserMapper.java:19 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：UserService.getCurrentUser:191 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **关联数据表**：`user`
- **事务边界**：
  - `UserService.getCurrentUser`（`src/main/java/com/petshop/service/UserService.java:190`）：@Transactional(readOnly = true)
  - 事务回滚场景：调用链存在 3 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MobileAuthController.getUserInfo` → `UserService.getCurrentUser` [遗留核心业务]（MobileAuthController:167）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`UserMapper.selectByPhone` 查 `user`：WHERE phone = #{phone}；`UserMapper.selectByEmail` 查 `user`：WHERE email = #{email}；`UserMapper.selectByUsername` 查 `user`：WHERE username = #{username}。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new BadRequestException("未登录")`（UserService.getCurrentUser:192）；当 `!(principal instanceof UserDetails)` 时 → `throw new BadRequestException("未登录")`（UserService.getCurrentUser:197）；当 `user == null` 时 → `throw new ResourceNotFoundException("用户不存在")`（UserService.getCurrentUser:213）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `UserService.getCurrentUser:192` `authentication == null || !authentication.isAuthenticated()` → `throw new BadRequestException("未登录")`
  - [拒绝/异常] `UserService.getCurrentUser:197` `!(principal instanceof UserDetails)` → `throw new BadRequestException("未登录")`
  - [分支] `UserService.getCurrentUser:205` `user == null` → `user = userMapper.selectByEmail(username)`
  - [分支] `UserService.getCurrentUser:209` `user == null` → `user = userMapper.selectByUsername(username)`
  - [拒绝/异常] `UserService.getCurrentUser:213` `user == null` → `throw new ResourceNotFoundException("用户不存在")`
- **异常触发条件**：
  - `UserService.getCurrentUser:193` 抛出 `BadRequestException`：`throw new BadRequestException("未登录")`
  - `UserService.getCurrentUser:198` 抛出 `BadRequestException`：`throw new BadRequestException("未登录")`
  - `UserService.getCurrentUser:214` 抛出 `ResourceNotFoundException`：`throw new ResourceNotFoundException("用户不存在")`
  - `MobileAuthController.getUserInfo:170` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "获取用户信息失败: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：UserService.getCurrentUser:191 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 168 行）：`return ResponseEntity.ok(ApiResponse.success("获取成功", user));`
  - Controller 返回（第 170 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "获取用户信息失败: " + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            UserDTO user = userService.getCurrentUser();
            return ResponseEntity.ok(ApiResponse.success("获取成功", user));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取用户信息失败: " + e.getMessage()));
        }
```

`UserService.getCurrentUser`（`src/main/java/com/petshop/service/UserService.java:190`；方法体共 34 行）：

```java
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new BadRequestException("未登录");
        }

        Object principal = authentication.getPrincipal();
        if (!(principal instanceof UserDetails)) {
            throw new BadRequestException("未登录");
        }

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String username = userDetails.getUsername();

        User user = userMapper.selectByPhone(username);
        if (user == null) {
            user = userMapper.selectByEmail(username);
    // …（已截断，共 34 行，其余见源码）
```

- **尚未确认的问题**：
  - MobileAuthController.getUserInfo:169 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 12. `PUT /api/mobile/auth/user-info` — 更新用户信息：更新当前登录用户信息

- **接口标识**：`PUT /api/mobile/auth/user-info`（Controller：`MobileAuthController.updateUserInfo`，`src/main/java/com/petshop/controller/mobile/MobileAuthController.java:176`；方法头行 `177`）
- **模块/用途**：`security`；更新用户信息：更新当前登录用户信息
- **返回类型**：`ResponseEntity<ApiResponse<UserDTO>>`

**主要调用链**

- `MobileAuthController.updateUserInfo`（`src/main/java/com/petshop/controller/mobile/MobileAuthController.java:177`）
  - `UserService.updateCurrentUser`（`src/main/java/com/petshop/service/UserService.java:229`）
    - `UserMapper.selectByPhone` **[READ]** 表 `user`；条件：`WHERE phone = #{phone}`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:16`）；SQL 来源：src/main/java/com/petshop/mapper/UserMapper.java:16 (@Select)
    - `UserMapper.selectByEmail` **[READ]** 表 `user`；条件：`WHERE email = #{email}`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：src/main/java/com/petshop/mapper/UserMapper.java:13 (@Select)
    - `UserMapper.selectByUsername` **[READ]** 表 `user`；条件：`WHERE username = #{username}`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:19`）；SQL 来源：src/main/java/com/petshop/mapper/UserMapper.java:19 (@Select)
    - `UserMapper.selectCount` **[READ]** 表 `user`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `UserMapper.selectCount` **[READ]** 表 `user`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `UserMapper.selectCount` **[READ]** 表 `user`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `UserMapper.updateById` **[UPDATE]** 表 `user`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `user`（`UserMapper.updateById`，字段：username、email、phone、avatar、updatedAt）；其他副作用：安全上下文/登录态操作：UserService.updateCurrentUser:230 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.i…
- **关联数据表**：`user`
- **事务边界**：
  - `UserService.updateCurrentUser`（`src/main/java/com/petshop/service/UserService.java:229`）：@Transactional
  - 事务回滚场景：调用链存在 6 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：`UserService.updateCurrentUser`：清除缓存 `@CacheEvict(value = {"userById", "userByEmail", "userByPhone"}, key = "#result.id")`
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MobileAuthController.updateUserInfo` → `UserService.updateCurrentUser` [遗留核心业务]（MobileAuthController:179）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `user`：可写字段/赋值 [username、email、phone、avatar、updatedAt]（UserService.updateCurrentUser 内变量 `user` 的 setter）；`UserMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new BadRequestException("未登录")`（UserService.updateCurrentUser:231）；当 `!(principal instanceof UserDetails)` 时 → `throw new BadRequestException("未登录")`（UserService.updateCurrentUser:236）；当 `user == null` 时 → `throw new ResourceNotFoundException("用户不存在")`（UserService.updateCurrentUser:252）；当 `userDTO.getUsername() != null && !userDTO.getUsername().trim().isEmpty()` 时 → `throw new BusinessException("用户名已被使用"); user.setUsername(userDTO.getUsername())`（UserService.updateCurrentUser:256）；当 `userMapper.selectCount(wrapper) > 0` 时 → `throw new BusinessException("用户名已被使用")`（UserService.updateCurrentUser:260）；当 `userDTO.getEmail() != null && !userDTO.getEmail().trim().isEmpty()` 时 → `throw new BusinessException("邮箱已被使用"); user.setEmail(userDTO.getEmail())`（UserService.updateCurrentUser:266）；当 `userMapper.selectCount(wrapper) > 0` 时 → `throw new BusinessException("邮箱已被使用")`（UserService.updateCurrentUser:270）；当 `userDTO.getPhone() != null && !userDTO.getPhone().trim().isEmpty()` 时 → `throw new BusinessException("手机号已被使用"); user.setPhone(userDTO.getPhone())`（UserService.updateCurrentUser:276）；当 `userMapper.selectCount(wrapper) > 0` 时 → `throw new BusinessException("手机号已被使用")`（UserService.updateCurrentUser:280）。
  - 处理分支规则：当 `userDTO.getAvatar() != null` 时 → `user.setAvatar(userDTO.getAvatar())`（UserService.updateCurrentUser:286）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `UserService.updateCurrentUser:231` `authentication == null || !authentication.isAuthenticated()` → `throw new BadRequestException("未登录")`
  - [拒绝/异常] `UserService.updateCurrentUser:236` `!(principal instanceof UserDetails)` → `throw new BadRequestException("未登录")`
  - [分支] `UserService.updateCurrentUser:244` `user == null` → `user = userMapper.selectByEmail(username)`
  - [分支] `UserService.updateCurrentUser:248` `user == null` → `user = userMapper.selectByUsername(username)`
  - [拒绝/异常] `UserService.updateCurrentUser:252` `user == null` → `throw new ResourceNotFoundException("用户不存在")`
  - [拒绝/异常] `UserService.updateCurrentUser:256` `userDTO.getUsername() != null && !userDTO.getUsername().trim().isEmpty()` → `throw new BusinessException("用户名已被使用"); user.setUsername(userDTO.getUsername())`
  - [拒绝/异常] `UserService.updateCurrentUser:260` `userMapper.selectCount(wrapper) > 0` → `throw new BusinessException("用户名已被使用")`
  - [拒绝/异常] `UserService.updateCurrentUser:266` `userDTO.getEmail() != null && !userDTO.getEmail().trim().isEmpty()` → `throw new BusinessException("邮箱已被使用"); user.setEmail(userDTO.getEmail())`
  - [拒绝/异常] `UserService.updateCurrentUser:270` `userMapper.selectCount(wrapper) > 0` → `throw new BusinessException("邮箱已被使用")`
  - [拒绝/异常] `UserService.updateCurrentUser:276` `userDTO.getPhone() != null && !userDTO.getPhone().trim().isEmpty()` → `throw new BusinessException("手机号已被使用"); user.setPhone(userDTO.getPhone())`
  - [拒绝/异常] `UserService.updateCurrentUser:280` `userMapper.selectCount(wrapper) > 0` → `throw new BusinessException("手机号已被使用")`
  - [分支] `UserService.updateCurrentUser:286` `userDTO.getAvatar() != null` → `user.setAvatar(userDTO.getAvatar())`
- **异常触发条件**：
  - `UserService.updateCurrentUser:232` 抛出 `BadRequestException`：`throw new BadRequestException("未登录")`
  - `UserService.updateCurrentUser:237` 抛出 `BadRequestException`：`throw new BadRequestException("未登录")`
  - `UserService.updateCurrentUser:253` 抛出 `ResourceNotFoundException`：`throw new ResourceNotFoundException("用户不存在")`
  - `UserService.updateCurrentUser:261` 抛出 `BusinessException`：`throw new BusinessException("用户名已被使用")`
  - `UserService.updateCurrentUser:271` 抛出 `BusinessException`：`throw new BusinessException("邮箱已被使用")`
  - `UserService.updateCurrentUser:281` 抛出 `BusinessException`：`throw new BusinessException("手机号已被使用")`
  - `MobileAuthController.updateUserInfo:182` 错误返回：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "更新用户信息失败: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - `UserService.updateCurrentUser:291` → `UserMapper.updateById` **UPDATE** `user`；字段：username、email、phone、avatar、updatedAt（UserService.updateCurrentUser 内变量 `user` 的 setter）
  - 安全上下文/登录态操作：UserService.updateCurrentUser:230 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
  - 缓存副作用：`UserService.updateCurrentUser`：清除缓存 `@CacheEvict(value = {"userById", "userByEmail", "userByPhone"}, key = "#result.id")`
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`UserMapper.selectByPhone`→`user`、`UserMapper.selectByEmail`→`user`、`UserMapper.selectByUsername`→`user`、`UserMapper.selectCount`→`user`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`user` UNIQUE(email, phone)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`user` 先读后写（`UserMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 180 行）：`return ResponseEntity.ok(ApiResponse.success("更新成功", user));`
  - Controller 返回（第 182 行）：`return ResponseEntity.status(500) .body(ApiResponse.error(500, "更新用户信息失败: " + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            UserDTO user = userService.updateCurrentUser(userDTO);
            return ResponseEntity.ok(ApiResponse.success("更新成功", user));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "更新用户信息失败: " + e.getMessage()));
        }
```

`UserService.updateCurrentUser`（`src/main/java/com/petshop/service/UserService.java:229`；方法体共 71 行）：

```java
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new BadRequestException("未登录");
        }

        Object principal = authentication.getPrincipal();
        if (!(principal instanceof UserDetails)) {
            throw new BadRequestException("未登录");
        }

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String username = userDetails.getUsername();

        User user = userMapper.selectByPhone(username);
        if (user == null) {
            user = userMapper.selectByEmail(username);
    // …（已截断，共 71 行，其余见源码）
```

- **尚未确认的问题**：
  - MobileAuthController.updateUserInfo:181 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - 缓存实现：项目同时存在 Caffeine CacheManager(@Primary) 与 Redis CacheManager；@Cache* 默认落到 @Primary Caffeine 本地缓存（需运行确认），多实例部署时本地缓存一致性待确认

### 13. `POST /api/auth/login` — 用户登录：使用手机号和密码登录

- **接口标识**：`POST /api/auth/login`（Controller：`AuthApiController.login`，`src/main/java/com/petshop/controller/api/AuthApiController.java:24`；方法头行 `25`）
- **模块/用途**：`security`；用户登录：使用手机号和密码登录
- **返回类型**：`ResponseEntity<ApiResponse<LoginResponse>>`

**主要调用链**

- `AuthApiController.login`（`src/main/java/com/petshop/controller/api/AuthApiController.java:25`）
  - `AuthService.login`（`src/main/java/com/petshop/service/AuthService.java:62`）
    - `JwtUtils.generateJwtToken`（`src/main/java/com/petshop/security/JwtUtils.java:32`）
      - `JwtUtils.getSigningKey`（`src/main/java/com/petshop/security/JwtUtils.java:27`）
    - `UserMapper.selectByPhone` **[READ]** 表 `user`；条件：`WHERE phone = #{phone}`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:16`）；SQL 来源：src/main/java/com/petshop/mapper/UserMapper.java:16 (@Select)
    - `UserMapper.selectByEmail` **[READ]** 表 `user`；条件：`WHERE email = #{email}`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：src/main/java/com/petshop/mapper/UserMapper.java:13 (@Select)
    - `AuthService.convertToDTO`（`src/main/java/com/petshop/service/AuthService.java:408`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：AuthService.login:68 SecurityContextHolder.getContext().setAuthentication(authentication); String jwt = jwtUtils.generateJwtTo
- **关联数据表**：`user`
- **事务边界**：
  - `AuthService.login`（`src/main/java/com/petshop/service/AuthService.java:62`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AuthApiController.login` → `AuthService.login` [遗留核心业务]（AuthApiController:37）；`AuthService.login` → `AuthService.convertToDTO` [遗留核心业务]（AuthService:81）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `loginIdentifier == null || loginIdentifier.isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Phone number is required"))`（AuthApiController.login:28）；当 `request.getPassword() == null || request.getPassword().isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Password is required"))`（AuthApiController.login:32）；当 `user == null` 时 → `throw new ResourceNotFoundException("User not found")`（AuthService.login:77）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AuthApiController.login:28` `loginIdentifier == null || loginIdentifier.isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Phone number is required"))`
  - [拒绝/异常] `AuthApiController.login:32` `request.getPassword() == null || request.getPassword().isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Password is required"))`
  - [分支] `AuthService.login:73` `user == null` → `user = userRepository.selectByEmail(userDetails.getUsername())`
  - [拒绝/异常] `AuthService.login:77` `user == null` → `throw new ResourceNotFoundException("User not found")`
- **异常触发条件**：
  - `AuthService.login:78` 抛出 `ResourceNotFoundException`：`throw new ResourceNotFoundException("User not found")`
  - `AuthApiController.login:29` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Phone number is required"));`
  - `AuthApiController.login:33` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Password is required"));`
  - `AuthApiController.login:40` 错误返回：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED) .body(ApiResponse.error(401, e.getMessage()));`
  - `AuthApiController.login:43` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "Login failed: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：AuthService.login:68 SecurityContextHolder.getContext().setAuthentication(authentication); String jwt = jwtUtils.generateJwtTo
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 29 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Phone number is required"));`
  - Controller 返回（第 33 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Password is required"));`
  - Controller 返回（第 38 行）：`return ResponseEntity.ok(ApiResponse.success("Login successful", response));`
  - Controller 返回（第 40 行）：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED) .body(ApiResponse.error(401, e.getMessage()));`
  - Controller 返回（第 43 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "Login failed: " + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            String loginIdentifier = request.getLoginIdentifier();
            if (loginIdentifier == null || loginIdentifier.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "Phone number is required"));
            }
            if (request.getPassword() == null || request.getPassword().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "Password is required"));
            }

            LoginResponse response = authService.login(request);
            return ResponseEntity.ok(ApiResponse.success("Login successful", response));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error(401, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "Login failed: " + e.getMessage()));
        }
```

`AuthService.login`（`src/main/java/com/petshop/service/AuthService.java:62`；方法体共 23 行）：

```java
        String loginIdentifier = request.getLoginIdentifier();

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginIdentifier, request.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        User user = userRepository.selectByPhone(userDetails.getUsername());
        if (user == null) {
            user = userRepository.selectByEmail(userDetails.getUsername());
        }

        if (user == null) {
            throw new ResourceNotFoundException("User not found");
    // …（已截断，共 23 行，其余见源码）
```

`JwtUtils.generateJwtToken`（`src/main/java/com/petshop/security/JwtUtils.java:32`；方法体共 6 行）：

```java
        UserDetails userPrincipal = (UserDetails) authentication.getPrincipal();
        return Jwts.builder()
                .subject(userPrincipal.getUsername())
                .issuedAt(new Date())
                .signWith(getSigningKey())
                .compact();
```

`AuthService.convertToDTO`（`src/main/java/com/petshop/service/AuthService.java:408`；方法体共 8 行）：

```java
        return UserDTO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .phone(user.getPhone())
                .avatar(user.getAvatar())
                .role("user")
                .build();
```

`JwtUtils.getSigningKey`（`src/main/java/com/petshop/security/JwtUtils.java:27`；方法体共 2 行）：

```java
        byte[] keyBytes = jwtSecret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

- **尚未确认的问题**：
  - AuthApiController.login:39 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - AuthApiController.login:42 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 14. `POST /api/auth/register` — 用户注册：注册新用户账号，手机号必填且唯一，用户名和邮箱可选

- **接口标识**：`POST /api/auth/register`（Controller：`AuthApiController.register`，`src/main/java/com/petshop/controller/api/AuthApiController.java:49`；方法头行 `50`）
- **模块/用途**：`security`；用户注册：注册新用户账号，手机号必填且唯一，用户名和邮箱可选
- **返回类型**：`ResponseEntity<ApiResponse<LoginResponse>>`

**主要调用链**

- `AuthApiController.register`（`src/main/java/com/petshop/controller/api/AuthApiController.java:50`）
  - `AuthService.register`（`src/main/java/com/petshop/service/AuthService.java:89`）
    - `UserMapper.selectCount` **[READ]** 表 `user`；条件：`Wrapper/条件对象：phoneWrapper`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `UserMapper.insert` **[INSERT]** 表 `user`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `JwtUtils.generateJwtToken`（`src/main/java/com/petshop/security/JwtUtils.java:32`）
      - `JwtUtils.getSigningKey`（`src/main/java/com/petshop/security/JwtUtils.java:27`）
    - `AuthService.convertToDTO`（`src/main/java/com/petshop/service/AuthService.java:408`）

- **可能产生的副作用**：`INSERT` `user`（`UserMapper.insert`，字段：username、email、password、phone、createdAt、updatedAt）；其他副作用：安全上下文/登录态操作：AuthService.register:113 SecurityContextHolder.getContext().setAuthentication(authentication); String jwt = jwtUtils.generateJwtTo
- **关联数据表**：`user`
- **事务边界**：
  - `AuthService.register`（`src/main/java/com/petshop/service/AuthService.java:89`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AuthApiController.register` → `AuthService.register` [遗留核心业务]（AuthApiController:61）；`AuthService.register` → `AuthService.convertToDTO` [遗留核心业务]（AuthService:116）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：新增 `user`：写入字段 [username、email、password、phone、createdAt、updatedAt]（AuthService.register 内变量 `user` 的 setter）；使用 `UserMapper.insert`。
  - 拒绝/异常业务规则：当 `request.getPhone() == null || request.getPhone().isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Phone number is required"))`（AuthApiController.register:52）；当 `request.getPassword() == null || request.getPassword().length() < 6` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Password must be at least 6 characters"))`（AuthApiController.register:56）；当 `request.getPhone() == null || request.getPhone().isEmpty()` 时 → `throw new BadRequestException("Phone number is required")`（AuthService.register:90）；当 `userRepository.selectCount(phoneWrapper) > 0` 时 → `throw new BadRequestException("Phone number already registered")`（AuthService.register:96）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AuthApiController.register:52` `request.getPhone() == null || request.getPhone().isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Phone number is required"))`
  - [拒绝/异常] `AuthApiController.register:56` `request.getPassword() == null || request.getPassword().length() < 6` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Password must be at least 6 characters"))`
  - [拒绝/异常] `AuthService.register:90` `request.getPhone() == null || request.getPhone().isEmpty()` → `throw new BadRequestException("Phone number is required")`
  - [拒绝/异常] `AuthService.register:96` `userRepository.selectCount(phoneWrapper) > 0` → `throw new BadRequestException("Phone number already registered")`
- **异常触发条件**：
  - `AuthService.register:91` 抛出 `BadRequestException`：`throw new BadRequestException("Phone number is required")`
  - `AuthService.register:97` 抛出 `BadRequestException`：`throw new BadRequestException("Phone number already registered")`
  - `AuthApiController.register:53` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Phone number is required"));`
  - `AuthApiController.register:57` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Password must be at least 6 characters"));`
  - `AuthApiController.register:62` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("Registration successful", response));`
  - `AuthApiController.register:65` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `AuthApiController.register:68` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "Registration failed: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - `AuthService.register:108` → `UserMapper.insert` **INSERT** `user`；字段：username、email、password、phone、createdAt、updatedAt（AuthService.register 内变量 `user` 的 setter）
  - 安全上下文/登录态操作：AuthService.register:113 SecurityContextHolder.getContext().setAuthentication(authentication); String jwt = jwtUtils.generateJwtTo
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：写前存在同表查询：`UserMapper.selectCount`→`user`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`user` UNIQUE(email, phone)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；存在写前查重，但查重与插入非原子，仍可能并发重复插入；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 53 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Phone number is required"));`
  - Controller 返回（第 57 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Password must be at least 6 characters"));`
  - Controller 返回（第 62 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("Registration successful", response));`
  - Controller 返回（第 65 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 68 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "Registration failed: " + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            if (request.getPhone() == null || request.getPhone().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "Phone number is required"));
            }
            if (request.getPassword() == null || request.getPassword().length() < 6) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "Password must be at least 6 characters"));
            }

            LoginResponse response = authService.register(request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Registration successful", response));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "Registration failed: " + e.getMessage()));
        }
```

`AuthService.register`（`src/main/java/com/petshop/service/AuthService.java:89`；方法体共 31 行）：

```java
        if (request.getPhone() == null || request.getPhone().isEmpty()) {
            throw new BadRequestException("Phone number is required");
        }

        LambdaQueryWrapper<User> phoneWrapper = new LambdaQueryWrapper<>();
        phoneWrapper.eq(User::getPhone, request.getPhone());
        if (userRepository.selectCount(phoneWrapper) > 0) {
            throw new BadRequestException("Phone number already registered");
        }

        User user = new User();
        user.setUsername(request.getUsername() != null && !request.getUsername().isEmpty() ? request.getUsername() : request.getPhone());
        user.setEmail(request.getEmail() != null ? request.getEmail() : "");
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setCreatedAt(LocalDateTime.now());
    // …（已截断，共 31 行，其余见源码）
```

`JwtUtils.generateJwtToken`（`src/main/java/com/petshop/security/JwtUtils.java:32`；方法体共 6 行）：

```java
        UserDetails userPrincipal = (UserDetails) authentication.getPrincipal();
        return Jwts.builder()
                .subject(userPrincipal.getUsername())
                .issuedAt(new Date())
                .signWith(getSigningKey())
                .compact();
```

`AuthService.convertToDTO`（`src/main/java/com/petshop/service/AuthService.java:408`；方法体共 8 行）：

```java
        return UserDTO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .phone(user.getPhone())
                .avatar(user.getAvatar())
                .role("user")
                .build();
```

`JwtUtils.getSigningKey`（`src/main/java/com/petshop/security/JwtUtils.java:27`；方法体共 2 行）：

```java
        byte[] keyBytes = jwtSecret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

- **尚未确认的问题**：
  - AuthApiController.register:64 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - AuthApiController.register:67 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 15. `POST /api/auth/logout` — 用户登出：退出登录

- **接口标识**：`POST /api/auth/logout`（Controller：`AuthApiController.logout`，`src/main/java/com/petshop/controller/api/AuthApiController.java:74`；方法头行 `75`）
- **模块/用途**：`security`；用户登出：退出登录
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Boolean>>>`

**主要调用链**

- `AuthApiController.logout`（`src/main/java/com/petshop/controller/api/AuthApiController.java:75`）
  - `AuthService.logout`（`src/main/java/com/petshop/service/AuthService.java:247`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：AuthService.logout:248 SecurityContextHolder.clearContext();
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AuthApiController.logout` → `AuthService.logout` [遗留核心业务]（AuthApiController:77）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `AuthApiController.logout:82` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "Logout failed: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：AuthService.logout:248 SecurityContextHolder.clearContext();
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 80 行）：`return ResponseEntity.ok(ApiResponse.success("Logout successful", result));`
  - Controller 返回（第 82 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "Logout failed: " + e.getMessage()));`
  - 组装/转换：`AuthApiController.logout` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            authService.logout();
            Map<String, Boolean> result = new HashMap<>();
            result.put("success", true);
            return ResponseEntity.ok(ApiResponse.success("Logout successful", result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "Logout failed: " + e.getMessage()));
        }
```

`AuthService.logout`（`src/main/java/com/petshop/service/AuthService.java:247`；方法体共 1 行）：

```java
        SecurityContextHolder.clearContext();
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 16. `GET /api/auth/userinfo` — 获取当前用户信息：获取已登录用户的详细信息

- **接口标识**：`GET /api/auth/userinfo`（Controller：`AuthApiController.getUserInfo`，`src/main/java/com/petshop/controller/api/AuthApiController.java:88`；方法头行 `89`）
- **模块/用途**：`security`；获取当前用户信息：获取已登录用户的详细信息
- **返回类型**：`ResponseEntity<ApiResponse<UserDTO>>`

**主要调用链**

- `AuthApiController.getUserInfo`（`src/main/java/com/petshop/controller/api/AuthApiController.java:89`）
  - `AuthService.getCurrentUser`（`src/main/java/com/petshop/service/AuthService.java:251`）
    - `UserMapper.selectOne` **[READ]** 表 `user`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<User>().eq(User::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AuthService.convertToDTO`（`src/main/java/com/petshop/service/AuthService.java:408`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：AuthService.getCurrentUser:252 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **关联数据表**：`user`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AuthApiController.getUserInfo` → `AuthService.getCurrentUser` [遗留核心业务]（AuthApiController:91）；`AuthService.getCurrentUser` → `AuthService.convertToDTO` [遗留核心业务]（AuthService:265）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`UserMapper.selectOne` 查 `user`：Wrapper/条件对象：new LambdaQueryWrapper<User>().eq(User::getPhone, phone)。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new BadRequestException("Not authenticated")`（AuthService.getCurrentUser:253）；当 `user == null` 时 → `throw new ResourceNotFoundException("User not found")`（AuthService.getCurrentUser:261）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AuthService.getCurrentUser:253` `authentication == null || !authentication.isAuthenticated()` → `throw new BadRequestException("Not authenticated")`
  - [拒绝/异常] `AuthService.getCurrentUser:261` `user == null` → `throw new ResourceNotFoundException("User not found")`
- **异常触发条件**：
  - `AuthService.getCurrentUser:254` 抛出 `BadRequestException`：`throw new BadRequestException("Not authenticated")`
  - `AuthService.getCurrentUser:262` 抛出 `ResourceNotFoundException`：`throw new ResourceNotFoundException("User not found")`
  - `AuthApiController.getUserInfo:94` 错误返回：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED) .body(ApiResponse.error(401, e.getMessage()));`
  - `AuthApiController.getUserInfo:97` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "Failed to get user info: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：AuthService.getCurrentUser:252 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 92 行）：`return ResponseEntity.ok(ApiResponse.success(user));`
  - Controller 返回（第 94 行）：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED) .body(ApiResponse.error(401, e.getMessage()));`
  - Controller 返回（第 97 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "Failed to get user info: " + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            UserDTO user = authService.getCurrentUser();
            return ResponseEntity.ok(ApiResponse.success(user));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error(401, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "Failed to get user info: " + e.getMessage()));
        }
```

`AuthService.getCurrentUser`（`src/main/java/com/petshop/service/AuthService.java:251`；方法体共 14 行）：

```java
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new BadRequestException("Not authenticated");
        }

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String phone = userDetails.getUsername();

        User user = userRepository.selectOne(new LambdaQueryWrapper<User>().eq(User::getPhone, phone));
        if (user == null) {
            throw new ResourceNotFoundException("User not found");
        }

        return convertToDTO(user);
```

`AuthService.convertToDTO`（`src/main/java/com/petshop/service/AuthService.java:408`；方法体共 8 行）：

```java
        return UserDTO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .phone(user.getPhone())
                .avatar(user.getAvatar())
                .role("user")
                .build();
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 17. `PUT /api/auth/userinfo` — 更新用户信息：更新当前用户的个人信息

- **接口标识**：`PUT /api/auth/userinfo`（Controller：`AuthApiController.updateUserInfo`，`src/main/java/com/petshop/controller/api/AuthApiController.java:103`；方法头行 `104`）
- **模块/用途**：`security`；更新用户信息：更新当前用户的个人信息
- **返回类型**：`ResponseEntity<ApiResponse<UserDTO>>`

**主要调用链**

- `AuthApiController.updateUserInfo`（`src/main/java/com/petshop/controller/api/AuthApiController.java:104`）
  - `AuthService.updateUserInfo`（`src/main/java/com/petshop/service/AuthService.java:269`）
    - `UserMapper.selectOne` **[READ]** 表 `user`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<User>().eq(User::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `UserMapper.selectCount` **[READ]** 表 `user`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `UserMapper.updateById` **[UPDATE]** 表 `user`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AuthService.convertToDTO`（`src/main/java/com/petshop/service/AuthService.java:408`）

- **可能产生的副作用**：`UPDATE` `user`（`UserMapper.updateById`，字段：username、email、phone、avatar、updatedAt）；其他副作用：安全上下文/登录态操作：AuthService.updateUserInfo:270 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **关联数据表**：`user`
- **事务边界**：
  - `AuthService.updateUserInfo`（`src/main/java/com/petshop/service/AuthService.java:269`）：@Transactional
  - 事务回滚场景：调用链存在 3 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AuthApiController.updateUserInfo` → `AuthService.updateUserInfo` [遗留核心业务]（AuthApiController:106）；`AuthService.updateUserInfo` → `AuthService.convertToDTO` [遗留核心业务]（AuthService:308）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `user`：可写字段/赋值 [username、email、phone、avatar、updatedAt]（AuthService.updateUserInfo 内变量 `user` 的 setter）；`UserMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new BadRequestException("Not authenticated")`（AuthService.updateUserInfo:271）；当 `user == null` 时 → `throw new ResourceNotFoundException("User not found")`（AuthService.updateUserInfo:279）；当 `userDTO.getPhone() != null && !userDTO.getPhone().isEmpty()` 时 → `throw new BadRequestException("Phone number already in use"); user.setPhone(userDTO.getPhone())`（AuthService.updateUserInfo:291）；当 `userRepository.selectCount(wrapper) > 0` 时 → `throw new BadRequestException("Phone number already in use")`（AuthService.updateUserInfo:295）。
  - 处理分支规则：当 `userDTO.getUsername() != null && !userDTO.getUsername().isEmpty()` 时 → `user.setUsername(userDTO.getUsername())`（AuthService.updateUserInfo:283）；当 `userDTO.getEmail() != null && !userDTO.getEmail().isEmpty()` 时 → `user.setEmail(userDTO.getEmail())`（AuthService.updateUserInfo:287）；当 `userDTO.getAvatar() != null` 时 → `user.setAvatar(userDTO.getAvatar())`（AuthService.updateUserInfo:301）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AuthService.updateUserInfo:271` `authentication == null || !authentication.isAuthenticated()` → `throw new BadRequestException("Not authenticated")`
  - [拒绝/异常] `AuthService.updateUserInfo:279` `user == null` → `throw new ResourceNotFoundException("User not found")`
  - [分支] `AuthService.updateUserInfo:283` `userDTO.getUsername() != null && !userDTO.getUsername().isEmpty()` → `user.setUsername(userDTO.getUsername())`
  - [分支] `AuthService.updateUserInfo:287` `userDTO.getEmail() != null && !userDTO.getEmail().isEmpty()` → `user.setEmail(userDTO.getEmail())`
  - [拒绝/异常] `AuthService.updateUserInfo:291` `userDTO.getPhone() != null && !userDTO.getPhone().isEmpty()` → `throw new BadRequestException("Phone number already in use"); user.setPhone(userDTO.getPhone())`
  - [拒绝/异常] `AuthService.updateUserInfo:295` `userRepository.selectCount(wrapper) > 0` → `throw new BadRequestException("Phone number already in use")`
  - [分支] `AuthService.updateUserInfo:301` `userDTO.getAvatar() != null` → `user.setAvatar(userDTO.getAvatar())`
- **异常触发条件**：
  - `AuthService.updateUserInfo:272` 抛出 `BadRequestException`：`throw new BadRequestException("Not authenticated")`
  - `AuthService.updateUserInfo:280` 抛出 `ResourceNotFoundException`：`throw new ResourceNotFoundException("User not found")`
  - `AuthService.updateUserInfo:296` 抛出 `BadRequestException`：`throw new BadRequestException("Phone number already in use")`
  - `AuthApiController.updateUserInfo:109` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `AuthApiController.updateUserInfo:112` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "Failed to update user info: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - `AuthService.updateUserInfo:306` → `UserMapper.updateById` **UPDATE** `user`；字段：username、email、phone、avatar、updatedAt（AuthService.updateUserInfo 内变量 `user` 的 setter）
  - 安全上下文/登录态操作：AuthService.updateUserInfo:270 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`UserMapper.selectOne`→`user`、`UserMapper.selectCount`→`user`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`user` UNIQUE(email, phone)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`user` 先读后写（`UserMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 107 行）：`return ResponseEntity.ok(ApiResponse.success("User info updated successfully", updatedUser));`
  - Controller 返回（第 109 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 112 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "Failed to update user info: " + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            UserDTO updatedUser = authService.updateUserInfo(userDTO);
            return ResponseEntity.ok(ApiResponse.success("User info updated successfully", updatedUser));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "Failed to update user info: " + e.getMessage()));
        }
```

`AuthService.updateUserInfo`（`src/main/java/com/petshop/service/AuthService.java:269`；方法体共 39 行）：

```java
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new BadRequestException("Not authenticated");
        }

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String phone = userDetails.getUsername();

        User user = userRepository.selectOne(new LambdaQueryWrapper<User>().eq(User::getPhone, phone));
        if (user == null) {
            throw new ResourceNotFoundException("User not found");
        }

        if (userDTO.getUsername() != null && !userDTO.getUsername().isEmpty()) {
            user.setUsername(userDTO.getUsername());
        }
    // …（已截断，共 39 行，其余见源码）
```

`AuthService.convertToDTO`（`src/main/java/com/petshop/service/AuthService.java:408`；方法体共 8 行）：

```java
        return UserDTO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .phone(user.getPhone())
                .avatar(user.getAvatar())
                .role("user")
                .build();
```

- **尚未确认的问题**：
  - AuthApiController.updateUserInfo:108 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - AuthApiController.updateUserInfo:111 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 18. `PUT /api/auth/password` — 修改密码：修改当前用户的密码

- **接口标识**：`PUT /api/auth/password`（Controller：`AuthApiController.changePassword`，`src/main/java/com/petshop/controller/api/AuthApiController.java:118`；方法头行 `119`）
- **模块/用途**：`security`；修改密码：修改当前用户的密码
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `AuthApiController.changePassword`（`src/main/java/com/petshop/controller/api/AuthApiController.java:119`）
  - `AuthService.changePassword`（`src/main/java/com/petshop/service/AuthService.java:312`）
    - `UserMapper.selectOne` **[READ]** 表 `user`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<User>().eq(User::getPhone, phone)`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `UserMapper.updateById` **[UPDATE]** 表 `user`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `user`（`UserMapper.updateById`，字段：password、updatedAt）；其他副作用：安全上下文/登录态操作：AuthService.changePassword:313 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **关联数据表**：`user`
- **事务边界**：
  - `AuthService.changePassword`（`src/main/java/com/petshop/service/AuthService.java:312`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AuthApiController.changePassword` → `AuthService.changePassword` [遗留核心业务]（AuthApiController:136）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `user`：可写字段/赋值 [password、updatedAt]（AuthService.changePassword 内变量 `user` 的 setter）；`UserMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `request.getOldPassword() == null || request.getOldPassword().isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Old password is required"))`（AuthApiController.changePassword:121）；当 `request.getNewPassword() == null || request.getNewPassword().length() < 6` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "New password must be at least 6 characters"))`（AuthApiController.changePassword:128）；当 `else（前面条件均不满足）` 时 → `return ResponseEntity.badRequest()`（AuthApiController.changePassword:140）；当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new BadRequestException("Not authenticated")`（AuthService.changePassword:314）；当 `user == null` 时 → `throw new ResourceNotFoundException("User not found")`（AuthService.changePassword:322）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AuthApiController.changePassword:121` `request.getOldPassword() == null || request.getOldPassword().isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Old password is required"))`
  - [拒绝/异常] `AuthApiController.changePassword:128` `request.getNewPassword() == null || request.getNewPassword().length() < 6` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "New password must be at least 6 characters"))`
  - [分支] `AuthApiController.changePassword:138` `(Boolean) result.get("success")` → `return ResponseEntity.ok(ApiResponse.success("Password changed successfully", result))`
  - [分支] `AuthApiController.changePassword:140` `else（前面条件均不满足）` → `return ResponseEntity.badRequest()`
  - [拒绝/异常] `AuthService.changePassword:314` `authentication == null || !authentication.isAuthenticated()` → `throw new BadRequestException("Not authenticated")`
  - [拒绝/异常] `AuthService.changePassword:322` `user == null` → `throw new ResourceNotFoundException("User not found")`
  - [分支] `AuthService.changePassword:326` `!passwordEncoder.matches(request.getOldPassword(), user.getPassword())` → `return result`
  - [分支] `AuthService.changePassword:333` `request.getNewPassword() == null || request.getNewPassword().length() < 6` → `return result`
- **异常触发条件**：
  - `AuthService.changePassword:315` 抛出 `BadRequestException`：`throw new BadRequestException("Not authenticated")`
  - `AuthService.changePassword:323` 抛出 `ResourceNotFoundException`：`throw new ResourceNotFoundException("User not found")`
  - `AuthApiController.changePassword:125` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Old password is required"));`
  - `AuthApiController.changePassword:132` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "New password must be at least 6 characters"));`
  - `AuthApiController.changePassword:141` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, (String) result.get("message")));`
  - `AuthApiController.changePassword:145` 错误返回：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED) .body(ApiResponse.error(401, e.getMessage()));`
  - `AuthApiController.changePassword:148` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "Failed to change password: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - `AuthService.changePassword:342` → `UserMapper.updateById` **UPDATE** `user`；字段：password、updatedAt（AuthService.changePassword 内变量 `user` 的 setter）
  - 安全上下文/登录态操作：AuthService.changePassword:313 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`UserMapper.selectOne`→`user`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`user` UNIQUE(email, phone)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`user` 先读后写（`UserMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 125 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Old password is required"));`
  - Controller 返回（第 132 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "New password must be at least 6 characters"));`
  - Controller 返回（第 139 行）：`return ResponseEntity.ok(ApiResponse.success("Password changed successfully", result));`
  - Controller 返回（第 141 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, (String) result.get("message")));`
  - Controller 返回（第 145 行）：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED) .body(ApiResponse.error(401, e.getMessage()));`
  - Controller 返回（第 148 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "Failed to change password: " + e.getMessage()));`
  - 组装/转换：`AuthApiController.changePassword` 存在集合/流式/属性拷贝聚合；`AuthService.changePassword` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            if (request.getOldPassword() == null || request.getOldPassword().isEmpty()) {
                Map<String, Object> result = new HashMap<>();
                result.put("success", false);
                result.put("message", "Old password is required");
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "Old password is required"));
            }
            if (request.getNewPassword() == null || request.getNewPassword().length() < 6) {
                Map<String, Object> result = new HashMap<>();
                result.put("success", false);
                result.put("message", "New password must be at least 6 characters");
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "New password must be at least 6 characters"));
            }

            Map<String, Object> result = authService.changePassword(request);

            if ((Boolean) result.get("success")) {
                return ResponseEntity.ok(ApiResponse.success("Password changed successfully", result));
            } else {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, (String) result.get("message")));
            }
    // …（已截断，共 31 行，其余见源码）
```

`AuthService.changePassword`（`src/main/java/com/petshop/service/AuthService.java:312`；方法体共 35 行）：

```java
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new BadRequestException("Not authenticated");
        }

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String phone = userDetails.getUsername();

        User user = userRepository.selectOne(new LambdaQueryWrapper<User>().eq(User::getPhone, phone));
        if (user == null) {
            throw new ResourceNotFoundException("User not found");
        }

        if (!passwordEncoder.matches(request.getOldPassword(), user.getPassword())) {
            Map<String, Object> result = new HashMap<>();
            result.put("success", false);
    // …（已截断，共 35 行，其余见源码）
```

- **尚未确认的问题**：
  - AuthApiController.changePassword:144 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - AuthApiController.changePassword:147 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 19. `POST /api/auth/sendVerifyCode` — 发送验证码：发送邮箱验证码用于密码重置

- **接口标识**：`POST /api/auth/sendVerifyCode`（Controller：`AuthApiController.sendVerifyCode`，`src/main/java/com/petshop/controller/api/AuthApiController.java:154`；方法头行 `155`）
- **模块/用途**：`security`；发送验证码：发送邮箱验证码用于密码重置
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Boolean>>>`

**主要调用链**

- `AuthApiController.sendVerifyCode`（`src/main/java/com/petshop/controller/api/AuthApiController.java:155`）
  - `AuthService.sendVerifyCode`（`src/main/java/com/petshop/service/AuthService.java:350`）
    - `AuthService.generateVerifyCode`（`src/main/java/com/petshop/service/AuthService.java:402`）

- **可能产生的副作用**：未发生数据库写入；修改进程内内存集合：AuthService.verifyCodeStore（Map<String, String>）、AuthService.verifyCodeExpiry（Map<String, Long>）
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AuthApiController.sendVerifyCode` → `AuthService.sendVerifyCode` [遗留核心业务]（AuthApiController:162）；`AuthService.sendVerifyCode` → `AuthService.generateVerifyCode` [遗留核心业务]（AuthService:355）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 数据存储为进程内内存集合：`AuthService.verifyCodeStore（Map<String, String>）`、`AuthService.verifyCodeExpiry（Map<String, Long>）`。数据不落数据库，应用重启丢失、多实例数据不一致；并发写取决于容器与业务同步。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `request.getEmail() == null || request.getEmail().isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Email is required"))`（AuthApiController.sendVerifyCode:157）；当 `request.getEmail() == null || request.getEmail().isEmpty()` 时 → `throw new BadRequestException("Email is required")`（AuthService.sendVerifyCode:351）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AuthApiController.sendVerifyCode:157` `request.getEmail() == null || request.getEmail().isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Email is required"))`
  - [拒绝/异常] `AuthService.sendVerifyCode:351` `request.getEmail() == null || request.getEmail().isEmpty()` → `throw new BadRequestException("Email is required")`
- **异常触发条件**：
  - `AuthService.sendVerifyCode:352` 抛出 `BadRequestException`：`throw new BadRequestException("Email is required")`
  - `AuthApiController.sendVerifyCode:158` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Email is required"));`
  - `AuthApiController.sendVerifyCode:168` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `AuthApiController.sendVerifyCode:171` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "Failed to send verification code: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 进程内内存集合读写：`AuthService.verifyCodeStore（Map<String, String>）`、`AuthService.verifyCodeExpiry（Map<String, Long>）`
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据库写入；但修改进程内内存集合（AuthService.verifyCodeStore（Map<String, String>）、AuthService.verifyCodeExpiry（Map<String, Long>））。单操作原子性取决于容器，读-改-写/检查后写入仍可能并发竞态；多实例数据不一致（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 158 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Email is required"));`
  - Controller 返回（第 166 行）：`return ResponseEntity.ok(ApiResponse.success("Verification code sent successfully", result));`
  - Controller 返回（第 168 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 171 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "Failed to send verification code: " + e.getMessage()));`
  - 组装/转换：`AuthApiController.sendVerifyCode` 存在集合/流式/属性拷贝聚合；`AuthService.sendVerifyCode` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            if (request.getEmail() == null || request.getEmail().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "Email is required"));
            }

            authService.sendVerifyCode(request);

            Map<String, Boolean> result = new HashMap<>();
            result.put("success", true);
            return ResponseEntity.ok(ApiResponse.success("Verification code sent successfully", result));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "Failed to send verification code: " + e.getMessage()));
        }
```

`AuthService.sendVerifyCode`（`src/main/java/com/petshop/service/AuthService.java:350`；方法体共 9 行）：

```java
        if (request.getEmail() == null || request.getEmail().isEmpty()) {
            throw new BadRequestException("Email is required");
        }

        String verifyCode = generateVerifyCode();
        verifyCodeStore.put(request.getEmail(), verifyCode);
        verifyCodeExpiry.put(request.getEmail(), System.currentTimeMillis() + VERIFY_CODE_EXPIRY_MS);

        System.out.println("Verification code for " + request.getEmail() + ": " + verifyCode);
```

`AuthService.generateVerifyCode`（`src/main/java/com/petshop/service/AuthService.java:402`；方法体共 3 行）：

```java
        Random random = new Random();
        int code = 100000 + random.nextInt(900000);
        return String.valueOf(code);
```

- **尚未确认的问题**：
  - 存在进程内内存集合存储：AuthService.verifyCodeStore（Map<String, String>）、AuthService.verifyCodeExpiry（Map<String, Long>）。持久化/多实例一致性/并发安全需确认（迁移通常需改为数据库或共享缓存）
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 20. `POST /api/auth/resetPassword` — 重置密码：使用验证码重置密码

- **接口标识**：`POST /api/auth/resetPassword`（Controller：`AuthApiController.resetPassword`，`src/main/java/com/petshop/controller/api/AuthApiController.java:177`；方法头行 `178`）
- **模块/用途**：`security`；重置密码：使用验证码重置密码
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Boolean>>>`

**主要调用链**

- `AuthApiController.resetPassword`（`src/main/java/com/petshop/controller/api/AuthApiController.java:178`）
  - `AuthService.resetPassword`（`src/main/java/com/petshop/service/AuthService.java:363`）
    - `UserMapper.selectOne` **[READ]** 表 `user`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<User>().eq(User::getEmail, request.getEmail())`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `UserMapper.updateById` **[UPDATE]** 表 `user`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `user`（`UserMapper.updateById`，字段：password、updatedAt）；修改进程内内存集合：AuthService.verifyCodeStore（Map<String, String>）、AuthService.verifyCodeExpiry（Map<String, Long>）
- **关联数据表**：`user`
- **事务边界**：
  - `AuthService.resetPassword`（`src/main/java/com/petshop/service/AuthService.java:363`）：@Transactional
  - 事务回滚场景：调用链存在 6 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AuthApiController.resetPassword` → `AuthService.resetPassword` [遗留核心业务]（AuthApiController:193）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 数据存储为进程内内存集合：`AuthService.verifyCodeStore（Map<String, String>）`、`AuthService.verifyCodeExpiry（Map<String, Long>）`。数据不落数据库，应用重启丢失、多实例数据不一致；并发写取决于容器与业务同步。
  - 写入/修改规则：修改 `user`：可写字段/赋值 [password、updatedAt]（AuthService.resetPassword 内变量 `user` 的 setter）；`UserMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `request.getEmail() == null || request.getEmail().isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Email is required"))`（AuthApiController.resetPassword:180）；当 `request.getVerifyCode() == null || request.getVerifyCode().isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Verification code is required"))`（AuthApiController.resetPassword:184）；当 `request.getPassword() == null || request.getPassword().length() < 6` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Password must be at least 6 characters"))`（AuthApiController.resetPassword:188）；当 `request.getEmail() == null || request.getEmail().isEmpty()` 时 → `throw new BadRequestException("Email is required")`（AuthService.resetPassword:364）；当 `request.getVerifyCode() == null || request.getVerifyCode().isEmpty()` 时 → `throw new BadRequestException("Verification code is required")`（AuthService.resetPassword:368）；当 `request.getPassword() == null || request.getPassword().length() < 6` 时 → `throw new BadRequestException("Password must be at least 6 characters")`（AuthService.resetPassword:372）；当 `storedCode == null || !storedCode.equals(request.getVerifyCode())` 时 → `throw new BadRequestException("Invalid verification code")`（AuthService.resetPassword:379）；当 `user == null` 时 → `throw new ResourceNotFoundException("User not found")`（AuthService.resetPassword:390）。
  - 处理分支规则：当 `expiryTime == null || System.currentTimeMillis() > expiryTime` 时 → `verifyCodeStore.remove(request.getEmail()); verifyCodeExpiry.remove(request.getEmail())`（AuthService.resetPassword:383）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AuthApiController.resetPassword:180` `request.getEmail() == null || request.getEmail().isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Email is required"))`
  - [拒绝/异常] `AuthApiController.resetPassword:184` `request.getVerifyCode() == null || request.getVerifyCode().isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Verification code is required"))`
  - [拒绝/异常] `AuthApiController.resetPassword:188` `request.getPassword() == null || request.getPassword().length() < 6` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Password must be at least 6 characters"))`
  - [拒绝/异常] `AuthService.resetPassword:364` `request.getEmail() == null || request.getEmail().isEmpty()` → `throw new BadRequestException("Email is required")`
  - [拒绝/异常] `AuthService.resetPassword:368` `request.getVerifyCode() == null || request.getVerifyCode().isEmpty()` → `throw new BadRequestException("Verification code is required")`
  - [拒绝/异常] `AuthService.resetPassword:372` `request.getPassword() == null || request.getPassword().length() < 6` → `throw new BadRequestException("Password must be at least 6 characters")`
  - [拒绝/异常] `AuthService.resetPassword:379` `storedCode == null || !storedCode.equals(request.getVerifyCode())` → `throw new BadRequestException("Invalid verification code")`
  - [分支] `AuthService.resetPassword:383` `expiryTime == null || System.currentTimeMillis() > expiryTime` → `verifyCodeStore.remove(request.getEmail()); verifyCodeExpiry.remove(request.getEmail())`
  - [拒绝/异常] `AuthService.resetPassword:390` `user == null` → `throw new ResourceNotFoundException("User not found")`
- **异常触发条件**：
  - `AuthService.resetPassword:365` 抛出 `BadRequestException`：`throw new BadRequestException("Email is required")`
  - `AuthService.resetPassword:369` 抛出 `BadRequestException`：`throw new BadRequestException("Verification code is required")`
  - `AuthService.resetPassword:373` 抛出 `BadRequestException`：`throw new BadRequestException("Password must be at least 6 characters")`
  - `AuthService.resetPassword:380` 抛出 `BadRequestException`：`throw new BadRequestException("Invalid verification code")`
  - `AuthService.resetPassword:386` 抛出 `BadRequestException`：`throw new BadRequestException("Verification code has expired")`
  - `AuthService.resetPassword:391` 抛出 `ResourceNotFoundException`：`throw new ResourceNotFoundException("User not found")`
  - `AuthApiController.resetPassword:181` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Email is required"));`
  - `AuthApiController.resetPassword:185` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Verification code is required"));`
  - `AuthApiController.resetPassword:189` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Password must be at least 6 characters"));`
  - `AuthApiController.resetPassword:199` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `AuthApiController.resetPassword:202` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "Failed to reset password: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - `AuthService.resetPassword:396` → `UserMapper.updateById` **UPDATE** `user`；字段：password、updatedAt（AuthService.resetPassword 内变量 `user` 的 setter）
  - 进程内内存集合读写：`AuthService.verifyCodeStore（Map<String, String>）`、`AuthService.verifyCodeExpiry（Map<String, Long>）`
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`UserMapper.selectOne`→`user`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`user` UNIQUE(email, phone)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`user` 先读后写（`UserMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 181 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Email is required"));`
  - Controller 返回（第 185 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Verification code is required"));`
  - Controller 返回（第 189 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Password must be at least 6 characters"));`
  - Controller 返回（第 197 行）：`return ResponseEntity.ok(ApiResponse.success("Password reset successfully", result));`
  - Controller 返回（第 199 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 202 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "Failed to reset password: " + e.getMessage()));`
  - 组装/转换：`AuthApiController.resetPassword` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            if (request.getEmail() == null || request.getEmail().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "Email is required"));
            }
            if (request.getVerifyCode() == null || request.getVerifyCode().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "Verification code is required"));
            }
            if (request.getPassword() == null || request.getPassword().length() < 6) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "Password must be at least 6 characters"));
            }

            authService.resetPassword(request);

            Map<String, Boolean> result = new HashMap<>();
            result.put("success", true);
            return ResponseEntity.ok(ApiResponse.success("Password reset successfully", result));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
    // …（已截断，共 26 行，其余见源码）
```

`AuthService.resetPassword`（`src/main/java/com/petshop/service/AuthService.java:363`；方法体共 36 行）：

```java
        if (request.getEmail() == null || request.getEmail().isEmpty()) {
            throw new BadRequestException("Email is required");
        }

        if (request.getVerifyCode() == null || request.getVerifyCode().isEmpty()) {
            throw new BadRequestException("Verification code is required");
        }

        if (request.getPassword() == null || request.getPassword().length() < 6) {
            throw new BadRequestException("Password must be at least 6 characters");
        }

        String storedCode = verifyCodeStore.get(request.getEmail());
        Long expiryTime = verifyCodeExpiry.get(request.getEmail());

        if (storedCode == null || !storedCode.equals(request.getVerifyCode())) {
    // …（已截断，共 36 行，其余见源码）
```

- **尚未确认的问题**：
  - 存在进程内内存集合存储：AuthService.verifyCodeStore（Map<String, String>）、AuthService.verifyCodeExpiry（Map<String, Long>）。持久化/多实例一致性/并发安全需确认（迁移通常需改为数据库或共享缓存）
  - AuthApiController.resetPassword:198 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - AuthApiController.resetPassword:201 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 21. `POST /api/auth/merchant/login` — 商家登录：商家使用手机号/邮箱和密码登录

- **接口标识**：`POST /api/auth/merchant/login`（Controller：`AuthApiController.merchantLogin`，`src/main/java/com/petshop/controller/api/AuthApiController.java:208`；方法头行 `209`）
- **模块/用途**：`security`；商家登录：商家使用手机号/邮箱和密码登录
- **返回类型**：`ResponseEntity<ApiResponse<LoginResponse>>`

**主要调用链**

- `AuthApiController.merchantLogin`（`src/main/java/com/petshop/controller/api/AuthApiController.java:209`）
  - `AuthService.merchantLogin`（`src/main/java/com/petshop/service/AuthService.java:151`）
    - `JwtUtils.generateJwtToken`（`src/main/java/com/petshop/security/JwtUtils.java:32`）
      - `JwtUtils.getSigningKey`（`src/main/java/com/petshop/security/JwtUtils.java:27`）
    - `MerchantMapper.selectByPhone` **[READ]** 表 `merchant`；条件：`WHERE phone = #{phone}`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:16`）；SQL 来源：src/main/java/com/petshop/mapper/MerchantMapper.java:16 (@Select)
    - `MerchantMapper.selectByEmail` **[READ]** 表 `merchant`；条件：`WHERE email = #{email}`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：src/main/java/com/petshop/mapper/MerchantMapper.java:13 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：AuthService.merchantLogin:157 SecurityContextHolder.getContext().setAuthentication(authentication); String jwt = jwtUtils.generateJwtTo
- **关联数据表**：`merchant`
- **事务边界**：
  - `AuthService.merchantLogin`（`src/main/java/com/petshop/service/AuthService.java:151`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AuthApiController.merchantLogin` → `AuthService.merchantLogin` [遗留核心业务]（AuthApiController:221）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `loginIdentifier == null || loginIdentifier.isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Phone or email is required"))`（AuthApiController.merchantLogin:212）；当 `request.getPassword() == null || request.getPassword().isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Password is required"))`（AuthApiController.merchantLogin:216）；当 `merchant == null` 时 → `throw new ResourceNotFoundException("Merchant not found")`（AuthService.merchantLogin:166）；当 `!"approved".equals(merchant.getStatus())` 时 → `throw new BadRequestException("Merchant account is not approved. Current status: " + merchant.getStatus())`（AuthService.merchantLogin:170）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AuthApiController.merchantLogin:212` `loginIdentifier == null || loginIdentifier.isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Phone or email is required"))`
  - [拒绝/异常] `AuthApiController.merchantLogin:216` `request.getPassword() == null || request.getPassword().isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Password is required"))`
  - [分支] `AuthService.merchantLogin:162` `merchant == null` → `merchant = merchantRepository.selectByEmail(userDetails.getUsername())`
  - [拒绝/异常] `AuthService.merchantLogin:166` `merchant == null` → `throw new ResourceNotFoundException("Merchant not found")`
  - [拒绝/异常] `AuthService.merchantLogin:170` `!"approved".equals(merchant.getStatus())` → `throw new BadRequestException("Merchant account is not approved. Current status: " + merchant.getStatus())`
- **异常触发条件**：
  - `AuthService.merchantLogin:167` 抛出 `ResourceNotFoundException`：`throw new ResourceNotFoundException("Merchant not found")`
  - `AuthService.merchantLogin:171` 抛出 `BadRequestException`：`throw new BadRequestException("Merchant account is not approved. Current status: " + merchant.getStatus())`
  - `AuthApiController.merchantLogin:213` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Phone or email is required"));`
  - `AuthApiController.merchantLogin:217` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Password is required"));`
  - `AuthApiController.merchantLogin:224` 错误返回：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED) .body(ApiResponse.error(401, e.getMessage()));`
  - `AuthApiController.merchantLogin:227` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "Merchant login failed: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：AuthService.merchantLogin:157 SecurityContextHolder.getContext().setAuthentication(authentication); String jwt = jwtUtils.generateJwtTo
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 213 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Phone or email is required"));`
  - Controller 返回（第 217 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Password is required"));`
  - Controller 返回（第 222 行）：`return ResponseEntity.ok(ApiResponse.success("Merchant login successful", response));`
  - Controller 返回（第 224 行）：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED) .body(ApiResponse.error(401, e.getMessage()));`
  - Controller 返回（第 227 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "Merchant login failed: " + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            String loginIdentifier = request.getLoginIdentifier();
            if (loginIdentifier == null || loginIdentifier.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "Phone or email is required"));
            }
            if (request.getPassword() == null || request.getPassword().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "Password is required"));
            }

            LoginResponse response = authService.merchantLogin(request);
            return ResponseEntity.ok(ApiResponse.success("Merchant login successful", response));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error(401, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "Merchant login failed: " + e.getMessage()));
        }
```

`AuthService.merchantLogin`（`src/main/java/com/petshop/service/AuthService.java:151`；方法体共 35 行）：

```java
        String loginIdentifier = request.getLoginIdentifier();

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginIdentifier, request.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        Merchant merchant = merchantRepository.selectByPhone(userDetails.getUsername());
        if (merchant == null) {
            merchant = merchantRepository.selectByEmail(userDetails.getUsername());
        }

        if (merchant == null) {
            throw new ResourceNotFoundException("Merchant not found");
    // …（已截断，共 35 行，其余见源码）
```

`JwtUtils.generateJwtToken`（`src/main/java/com/petshop/security/JwtUtils.java:32`；方法体共 6 行）：

```java
        UserDetails userPrincipal = (UserDetails) authentication.getPrincipal();
        return Jwts.builder()
                .subject(userPrincipal.getUsername())
                .issuedAt(new Date())
                .signWith(getSigningKey())
                .compact();
```

`JwtUtils.getSigningKey`（`src/main/java/com/petshop/security/JwtUtils.java:27`；方法体共 2 行）：

```java
        byte[] keyBytes = jwtSecret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

- **尚未确认的问题**：
  - AuthApiController.merchantLogin:223 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - AuthApiController.merchantLogin:226 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 22. `POST /api/auth/admin/login` — 管理员登录：管理员使用用户名和密码登录

- **接口标识**：`POST /api/auth/admin/login`（Controller：`AuthApiController.adminLogin`，`src/main/java/com/petshop/controller/api/AuthApiController.java:233`；方法头行 `234`）
- **模块/用途**：`security`；管理员登录：管理员使用用户名和密码登录
- **返回类型**：`ResponseEntity<ApiResponse<LoginResponse>>`

**主要调用链**

- `AuthApiController.adminLogin`（`src/main/java/com/petshop/controller/api/AuthApiController.java:234`）
  - `AuthService.adminLogin`（`src/main/java/com/petshop/service/AuthService.java:190`）
    - `JwtUtils.generateJwtToken`（`src/main/java/com/petshop/security/JwtUtils.java:32`）
      - `JwtUtils.getSigningKey`（`src/main/java/com/petshop/security/JwtUtils.java:27`）
    - `AdminMapper.selectByUsername` **[READ]** 表 `admin`；条件：`WHERE username = #{username}`（来源 `src/main/java/com/petshop/mapper/AdminMapper.java:13`）；SQL 来源：src/main/java/com/petshop/mapper/AdminMapper.java:13 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：AuthService.adminLogin:196 SecurityContextHolder.getContext().setAuthentication(authentication); String jwt = jwtUtils.generateJwtTo
- **关联数据表**：`admin`
- **事务边界**：
  - `AuthService.adminLogin`（`src/main/java/com/petshop/service/AuthService.java:190`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AuthApiController.adminLogin` → `AuthService.adminLogin` [遗留核心业务]（AuthApiController:246）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `loginIdentifier == null || loginIdentifier.isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Username is required"))`（AuthApiController.adminLogin:237）；当 `request.getPassword() == null || request.getPassword().isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Password is required"))`（AuthApiController.adminLogin:241）；当 `admin == null` 时 → `throw new ResourceNotFoundException("Admin not found")`（AuthService.adminLogin:202）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AuthApiController.adminLogin:237` `loginIdentifier == null || loginIdentifier.isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Username is required"))`
  - [拒绝/异常] `AuthApiController.adminLogin:241` `request.getPassword() == null || request.getPassword().isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Password is required"))`
  - [拒绝/异常] `AuthService.adminLogin:202` `admin == null` → `throw new ResourceNotFoundException("Admin not found")`
- **异常触发条件**：
  - `AuthService.adminLogin:203` 抛出 `ResourceNotFoundException`：`throw new ResourceNotFoundException("Admin not found")`
  - `AuthApiController.adminLogin:238` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Username is required"));`
  - `AuthApiController.adminLogin:242` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Password is required"));`
  - `AuthApiController.adminLogin:249` 错误返回：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED) .body(ApiResponse.error(401, e.getMessage()));`
  - `AuthApiController.adminLogin:252` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "Admin login failed: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：AuthService.adminLogin:196 SecurityContextHolder.getContext().setAuthentication(authentication); String jwt = jwtUtils.generateJwtTo
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 238 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Username is required"));`
  - Controller 返回（第 242 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Password is required"));`
  - Controller 返回（第 247 行）：`return ResponseEntity.ok(ApiResponse.success("Admin login successful", response));`
  - Controller 返回（第 249 行）：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED) .body(ApiResponse.error(401, e.getMessage()));`
  - Controller 返回（第 252 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "Admin login failed: " + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            String loginIdentifier = request.getLoginIdentifier();
            if (loginIdentifier == null || loginIdentifier.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "Username is required"));
            }
            if (request.getPassword() == null || request.getPassword().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "Password is required"));
            }

            LoginResponse response = authService.adminLogin(request);
            return ResponseEntity.ok(ApiResponse.success("Admin login successful", response));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error(401, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "Admin login failed: " + e.getMessage()));
        }
```

`AuthService.adminLogin`（`src/main/java/com/petshop/service/AuthService.java:190`；方法体共 25 行）：

```java
        String loginIdentifier = request.getLoginIdentifier();

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginIdentifier, request.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        Admin admin = adminRepository.selectByUsername(userDetails.getUsername());

        if (admin == null) {
            throw new ResourceNotFoundException("Admin not found");
        }

        UserDTO userDTO = UserDTO.builder()
    // …（已截断，共 25 行，其余见源码）
```

`JwtUtils.generateJwtToken`（`src/main/java/com/petshop/security/JwtUtils.java:32`；方法体共 6 行）：

```java
        UserDetails userPrincipal = (UserDetails) authentication.getPrincipal();
        return Jwts.builder()
                .subject(userPrincipal.getUsername())
                .issuedAt(new Date())
                .signWith(getSigningKey())
                .compact();
```

`JwtUtils.getSigningKey`（`src/main/java/com/petshop/security/JwtUtils.java:27`；方法体共 2 行）：

```java
        byte[] keyBytes = jwtSecret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

- **尚未确认的问题**：
  - AuthApiController.adminLogin:248 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - AuthApiController.adminLogin:251 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 23. `POST /api/auth/merchant/register` — 商家注册：注册新商家账号，手机号必填且唯一，邮箱可选

- **接口标识**：`POST /api/auth/merchant/register`（Controller：`AuthApiController.merchantRegister`，`src/main/java/com/petshop/controller/api/AuthApiController.java:258`；方法头行 `259`）
- **模块/用途**：`security`；商家注册：注册新商家账号，手机号必填且唯一，邮箱可选
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, String>>>`

**主要调用链**

- `AuthApiController.merchantRegister`（`src/main/java/com/petshop/controller/api/AuthApiController.java:259`）
  - `AuthService.merchantRegister`（`src/main/java/com/petshop/service/AuthService.java:124`）
    - `MerchantMapper.selectCount` **[READ]** 表 `merchant`；条件：`Wrapper/条件对象：phoneWrapper`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantMapper.insert` **[INSERT]** 表 `merchant`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `merchant`（`MerchantMapper.insert`，字段：name、email、password、phone、contactPerson、logo、address、status、createdAt、updatedAt）
- **关联数据表**：`merchant`
- **事务边界**：
  - `AuthService.merchantRegister`（`src/main/java/com/petshop/service/AuthService.java:124`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AuthApiController.merchantRegister` → `AuthService.merchantRegister` [遗留核心业务]（AuthApiController:270）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：新增 `merchant`：写入字段 [name、email、password、phone、contactPerson、logo、address、status、createdAt、updatedAt]（AuthService.merchantRegister 内变量 `merchant` 的 setter）；使用 `MerchantMapper.insert`。
  - 拒绝/异常业务规则：当 `request.getPhone() == null || request.getPhone().isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Phone is required"))`（AuthApiController.merchantRegister:261）；当 `request.getPassword() == null || request.getPassword().length() < 6` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Password must be at least 6 characters"))`（AuthApiController.merchantRegister:265）；当 `merchantRepository.selectCount(phoneWrapper) > 0` 时 → `throw new BadRequestException("Phone number already registered")`（AuthService.merchantRegister:127）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AuthApiController.merchantRegister:261` `request.getPhone() == null || request.getPhone().isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Phone is required"))`
  - [拒绝/异常] `AuthApiController.merchantRegister:265` `request.getPassword() == null || request.getPassword().length() < 6` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Password must be at least 6 characters"))`
  - [拒绝/异常] `AuthService.merchantRegister:127` `merchantRepository.selectCount(phoneWrapper) > 0` → `throw new BadRequestException("Phone number already registered")`
- **异常触发条件**：
  - `AuthService.merchantRegister:128` 抛出 `BadRequestException`：`throw new BadRequestException("Phone number already registered")`
  - `AuthApiController.merchantRegister:262` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Phone is required"));`
  - `AuthApiController.merchantRegister:266` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Password must be at least 6 characters"));`
  - `AuthApiController.merchantRegister:271` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("Merchant registration successful", response));`
  - `AuthApiController.merchantRegister:274` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `AuthApiController.merchantRegister:277` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "Merchant registration failed: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - `AuthService.merchantRegister:143` → `MerchantMapper.insert` **INSERT** `merchant`；字段：name、email、password、phone、contactPerson、logo、address、status、createdAt、updatedAt（AuthService.merchantRegister 内变量 `merchant` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`MerchantMapper.selectCount`→`merchant`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`merchant` UNIQUE(email, phone)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；存在写前查重，但查重与插入非原子，仍可能并发重复插入；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 262 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Phone is required"));`
  - Controller 返回（第 266 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Password must be at least 6 characters"));`
  - Controller 返回（第 271 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("Merchant registration successful", response));`
  - Controller 返回（第 274 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 277 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "Merchant registration failed: " + e.getMessage()));`
  - 组装/转换：`AuthService.merchantRegister` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            if (request.getPhone() == null || request.getPhone().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "Phone is required"));
            }
            if (request.getPassword() == null || request.getPassword().length() < 6) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "Password must be at least 6 characters"));
            }

            Map<String, String> response = authService.merchantRegister(request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Merchant registration successful", response));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "Merchant registration failed: " + e.getMessage()));
        }
```

`AuthService.merchantRegister`（`src/main/java/com/petshop/service/AuthService.java:124`；方法体共 23 行）：

```java
        LambdaQueryWrapper<Merchant> phoneWrapper = new LambdaQueryWrapper<>();
        phoneWrapper.eq(Merchant::getPhone, request.getPhone());
        if (merchantRepository.selectCount(phoneWrapper) > 0) {
            throw new BadRequestException("Phone number already registered");
        }

        Merchant merchant = new Merchant();
        merchant.setName(request.getName() != null && !request.getName().isEmpty() ? request.getName() : "商家" + request.getPhone());
        merchant.setEmail(request.getEmail() != null && !request.getEmail().isEmpty() ? request.getEmail() : "");
        merchant.setPassword(passwordEncoder.encode(request.getPassword()));
        merchant.setPhone(request.getPhone());
        merchant.setContactPerson(request.getContact_person() != null ? request.getContact_person() : "");
        merchant.setLogo(request.getLogo() != null ? request.getLogo() : "");
        merchant.setAddress(request.getAddress() != null ? request.getAddress() : "");
        merchant.setStatus("pending");
        merchant.setCreatedAt(LocalDateTime.now());
    // …（已截断，共 23 行，其余见源码）
```

- **尚未确认的问题**：
  - AuthApiController.merchantRegister:273 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - AuthApiController.merchantRegister:276 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 24. `POST /api/auth/admin/register` — 管理员注册：注册新管理员账号

- **接口标识**：`POST /api/auth/admin/register`（Controller：`AuthApiController.adminRegister`，`src/main/java/com/petshop/controller/api/AuthApiController.java:283`；方法头行 `284`）
- **模块/用途**：`security`；管理员注册：注册新管理员账号
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, String>>>`

**主要调用链**

- `AuthApiController.adminRegister`（`src/main/java/com/petshop/controller/api/AuthApiController.java:284`）
  - `AuthService.adminRegister`（`src/main/java/com/petshop/service/AuthService.java:219`）
    - `AdminMapper.selectByUsername` **[READ]** 表 `admin`；条件：`WHERE username = #{username}`（来源 `src/main/java/com/petshop/mapper/AdminMapper.java:13`）；SQL 来源：src/main/java/com/petshop/mapper/AdminMapper.java:13 (@Select)
    - `AdminMapper.insert` **[INSERT]** 表 `admin`（来源 `src/main/java/com/petshop/mapper/AdminMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `admin`（`AdminMapper.insert`，字段：username、password、createdAt、updatedAt）
- **关联数据表**：`admin`
- **事务边界**：
  - `AuthService.adminRegister`（`src/main/java/com/petshop/service/AuthService.java:219`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AuthApiController.adminRegister` → `AuthService.adminRegister` [遗留核心业务]（AuthApiController:291）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：新增 `admin`：写入字段 [username、password、createdAt、updatedAt]（AuthService.adminRegister 内变量 `admin` 的 setter）；使用 `AdminMapper.insert`。
  - 拒绝/异常业务规则：当 `request.getPassword() == null || request.getPassword().length() < 6` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Password must be at least 6 characters"))`（AuthApiController.adminRegister:286）；当 `username == null || username.isEmpty()` 时 → `throw new BadRequestException("Username or phone is required")`（AuthService.adminRegister:225）；当 `existingAdmin != null` 时 → `throw new BadRequestException("Username already exists")`（AuthService.adminRegister:230）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AuthApiController.adminRegister:286` `request.getPassword() == null || request.getPassword().length() < 6` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "Password must be at least 6 characters"))`
  - [分支] `AuthService.adminRegister:221` `username == null || username.isEmpty()` → `username = request.getPhone()`
  - [拒绝/异常] `AuthService.adminRegister:225` `username == null || username.isEmpty()` → `throw new BadRequestException("Username or phone is required")`
  - [拒绝/异常] `AuthService.adminRegister:230` `existingAdmin != null` → `throw new BadRequestException("Username already exists")`
- **异常触发条件**：
  - `AuthService.adminRegister:226` 抛出 `BadRequestException`：`throw new BadRequestException("Username or phone is required")`
  - `AuthService.adminRegister:231` 抛出 `BadRequestException`：`throw new BadRequestException("Username already exists")`
  - `AuthApiController.adminRegister:287` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Password must be at least 6 characters"));`
  - `AuthApiController.adminRegister:292` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("Admin registration successful", response));`
  - `AuthApiController.adminRegister:295` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `AuthApiController.adminRegister:298` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "Admin registration failed: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - `AuthService.adminRegister:240` → `AdminMapper.insert` **INSERT** `admin`；字段：username、password、createdAt、updatedAt（AuthService.adminRegister 内变量 `admin` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`AdminMapper.selectByUsername`→`admin`；查重/重复分支：AuthService.adminRegister:230 `existingAdmin != null` → “Username already exists”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：AuthService.adminRegister:230 `existingAdmin != null` → “Username already exists”；SQL 脚本定义的唯一约束：`admin` UNIQUE(username, username,store_id)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；存在写前查重，但查重与插入非原子，仍可能并发重复插入；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 287 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "Password must be at least 6 characters"));`
  - Controller 返回（第 292 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("Admin registration successful", response));`
  - Controller 返回（第 295 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 298 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "Admin registration failed: " + e.getMessage()));`
  - 组装/转换：`AuthService.adminRegister` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            if (request.getPassword() == null || request.getPassword().length() < 6) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "Password must be at least 6 characters"));
            }

            Map<String, String> response = authService.adminRegister(request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Admin registration successful", response));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "Admin registration failed: " + e.getMessage()));
        }
```

`AuthService.adminRegister`（`src/main/java/com/petshop/service/AuthService.java:219`；方法体共 25 行）：

```java
        String username = request.getUsername();
        if (username == null || username.isEmpty()) {
            username = request.getPhone();
        }

        if (username == null || username.isEmpty()) {
            throw new BadRequestException("Username or phone is required");
        }

        Admin existingAdmin = adminRepository.selectByUsername(username);
        if (existingAdmin != null) {
            throw new BadRequestException("Username already exists");
        }

        Admin admin = new Admin();
        admin.setUsername(username);
    // …（已截断，共 25 行，其余见源码）
```

- **尚未确认的问题**：
  - AuthApiController.adminRegister:294 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - AuthApiController.adminRegister:297 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 25. `POST /api/auth/merchant/staff/login` — 商家员工登录：商家员工使用手机号和密码登录

- **接口标识**：`POST /api/auth/merchant/staff/login`（Controller：`MerchantAuthController.staffLogin`，`src/main/java/com/petshop/controller/api/MerchantAuthController.java:31`；方法头行 `32`）
- **模块/用途**：`security`；商家员工登录：商家员工使用手机号和密码登录
- **返回类型**：`ResponseEntity<ApiResponse<MerchantLoginResponse>>`

**主要调用链**

- `MerchantAuthController.staffLogin`（`src/main/java/com/petshop/controller/api/MerchantAuthController.java:32`）
  - `AuthService.merchantStaffLogin`（`src/main/java/com/petshop/service/AuthService.java:542`）
    - `MerchantUserMapper.selectByPhoneWithMerchant` **[READ]** 表 `merchant_user`；条件：`WHERE mu.phone = #{phone}`（来源 `src/main/java/com/petshop/mapper/MerchantUserMapper.java:49`）；SQL 来源：src/main/java/com/petshop/mapper/MerchantUserMapper.java:49 (@Select)
    - `MerchantMapper.selectById` **[READ]** 表 `merchant`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AuthService.getPermissionsByRole`（`src/main/java/com/petshop/service/AuthService.java:698`）
    - `JwtUtils.generateTokenFromMerchantUser`（`src/main/java/com/petshop/security/JwtUtils.java:49`）
      - `JwtUtils.getSigningKey`（`src/main/java/com/petshop/security/JwtUtils.java:27`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_user`、`merchant`
- **事务边界**：
  - `AuthService.merchantStaffLogin`（`src/main/java/com/petshop/service/AuthService.java:542`）：@Transactional
  - 事务回滚场景：调用链存在 6 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantAuthController.staffLogin` → `AuthService.merchantStaffLogin` [遗留核心业务]（MerchantAuthController:46）；`AuthService.merchantStaffLogin` → `AuthService.getPermissionsByRole` [遗留核心业务]（AuthService:572）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `loginIdentifier == null || loginIdentifier.isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "手机号不能为空"))`（MerchantAuthController.staffLogin:37）；当 `request.getPassword() == null || request.getPassword().isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "密码不能为空"))`（MerchantAuthController.staffLogin:41）；当 `!StringUtils.hasText(phone) || !StringUtils.hasText(request.getPassword())` 时 → `throw new BadRequestException("手机号和密码不能为空")`（AuthService.merchantStaffLogin:546）；当 `merchantUser == null` 时 → `throw new ResourceNotFoundException("员工账号不存在")`（AuthService.merchantStaffLogin:551）；当 `!"active".equals(merchantUser.getStatus())` 时 → `throw new BadRequestException("账号已被禁用")`（AuthService.merchantStaffLogin:555）；当 `!passwordEncoder.matches(request.getPassword(), merchantUser.getPassword())` 时 → `throw new BadRequestException("密码错误")`（AuthService.merchantStaffLogin:559）；当 `merchant == null` 时 → `throw new ResourceNotFoundException("商家不存在")`（AuthService.merchantStaffLogin:564）；当 `!"approved".equals(merchant.getStatus())` 时 → `throw new BadRequestException("商家账号未审核通过")`（AuthService.merchantStaffLogin:568）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `MerchantAuthController.staffLogin:37` `loginIdentifier == null || loginIdentifier.isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "手机号不能为空"))`
  - [拒绝/异常] `MerchantAuthController.staffLogin:41` `request.getPassword() == null || request.getPassword().isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "密码不能为空"))`
  - [拒绝/异常] `AuthService.merchantStaffLogin:546` `!StringUtils.hasText(phone) || !StringUtils.hasText(request.getPassword())` → `throw new BadRequestException("手机号和密码不能为空")`
  - [拒绝/异常] `AuthService.merchantStaffLogin:551` `merchantUser == null` → `throw new ResourceNotFoundException("员工账号不存在")`
  - [拒绝/异常] `AuthService.merchantStaffLogin:555` `!"active".equals(merchantUser.getStatus())` → `throw new BadRequestException("账号已被禁用")`
  - [拒绝/异常] `AuthService.merchantStaffLogin:559` `!passwordEncoder.matches(request.getPassword(), merchantUser.getPassword())` → `throw new BadRequestException("密码错误")`
  - [拒绝/异常] `AuthService.merchantStaffLogin:564` `merchant == null` → `throw new ResourceNotFoundException("商家不存在")`
  - [拒绝/异常] `AuthService.merchantStaffLogin:568` `!"approved".equals(merchant.getStatus())` → `throw new BadRequestException("商家账号未审核通过")`
  - [分支] `AuthService.getPermissionsByRole:699` `role == null` → `role = "staff"`
  - [分支] `AuthService.getPermissionsByRole:703` `switch (role)` → `按 case 分支处理（详见实现摘录）`
  - [分支] `JwtUtils.generateTokenFromMerchantUser:54` `permissions != null && !permissions.isEmpty()` → `claims.put("permissions", permissions)`
- **异常触发条件**：
  - `AuthService.merchantStaffLogin:547` 抛出 `BadRequestException`：`throw new BadRequestException("手机号和密码不能为空")`
  - `AuthService.merchantStaffLogin:552` 抛出 `ResourceNotFoundException`：`throw new ResourceNotFoundException("员工账号不存在")`
  - `AuthService.merchantStaffLogin:556` 抛出 `BadRequestException`：`throw new BadRequestException("账号已被禁用")`
  - `AuthService.merchantStaffLogin:560` 抛出 `BadRequestException`：`throw new BadRequestException("密码错误")`
  - `AuthService.merchantStaffLogin:565` 抛出 `ResourceNotFoundException`：`throw new ResourceNotFoundException("商家不存在")`
  - `AuthService.merchantStaffLogin:569` 抛出 `BadRequestException`：`throw new BadRequestException("商家账号未审核通过")`
  - `MerchantAuthController.staffLogin:38` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "手机号不能为空"));`
  - `MerchantAuthController.staffLogin:42` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "密码不能为空"));`
  - `MerchantAuthController.staffLogin:50` 错误返回：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED) .body(ApiResponse.error(401, e.getMessage()));`
  - `MerchantAuthController.staffLogin:54` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "登录失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 38 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "手机号不能为空"));`
  - Controller 返回（第 42 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "密码不能为空"));`
  - Controller 返回（第 47 行）：`return ResponseEntity.ok(ApiResponse.success("登录成功", response));`
  - Controller 返回（第 50 行）：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED) .body(ApiResponse.error(401, e.getMessage()));`
  - Controller 返回（第 54 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "登录失败：" + e.getMessage()));`
  - 组装/转换：`JwtUtils.generateTokenFromMerchantUser` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {

            String loginIdentifier = request.getLoginIdentifier();
            if (loginIdentifier == null || loginIdentifier.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "手机号不能为空"));
            }
            if (request.getPassword() == null || request.getPassword().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "密码不能为空"));
            }

            MerchantLoginResponse response = authService.merchantStaffLogin(request);
            return ResponseEntity.ok(ApiResponse.success("登录成功", response));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error(401, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "登录失败：" + e.getMessage()));
        }
```

`AuthService.merchantStaffLogin`（`src/main/java/com/petshop/service/AuthService.java:542`；方法体共 59 行）：

```java
        String phone = request.getLoginIdentifier();

        if (!StringUtils.hasText(phone) || !StringUtils.hasText(request.getPassword())) {
            throw new BadRequestException("手机号和密码不能为空");
        }

        MerchantUser merchantUser = merchantUserRepository.selectByPhoneWithMerchant(phone);
        if (merchantUser == null) {
            throw new ResourceNotFoundException("员工账号不存在");
        }

        if (!"active".equals(merchantUser.getStatus())) {
            throw new BadRequestException("账号已被禁用");
        }

        if (!passwordEncoder.matches(request.getPassword(), merchantUser.getPassword())) {
    // …（已截断，共 59 行，其余见源码）
```

`AuthService.getPermissionsByRole`（`src/main/java/com/petshop/service/AuthService.java:698`；方法体共 18 行）：

```java
        if (role == null) {
            role = "staff";
        }

        switch (role) {
            case "owner":
                return Arrays.asList("merchant.all", "merchant.read", "merchant.write", "merchant.delete",
                                   "service.manage", "product.manage", "order.manage", "review.manage",
                                   "stats.view", "employee.manage");
            case "manager":
                return Arrays.asList("merchant.read", "merchant.write",
                                   "service.manage", "product.manage", "order.manage", "review.manage",
                                   "stats.view");
            case "staff":
            default:
                return Arrays.asList("merchant.read", "service.read", "product.read",
    // …（已截断，共 18 行，其余见源码）
```

`JwtUtils.generateTokenFromMerchantUser`（`src/main/java/com/petshop/security/JwtUtils.java:49`；方法体共 13 行）：

```java
        Claims claims = Jwts.claims().subject(username).build();
        claims.put("merchantId", merchantId);
        claims.put("role", role);
        claims.put("userType", "merchant");
        if (permissions != null && !permissions.isEmpty()) {
            claims.put("permissions", permissions);
        }
        return Jwts.builder()
                .claims(claims)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + jwtExpiration))
                .signWith(getSigningKey())
                .compact();
```

`JwtUtils.getSigningKey`（`src/main/java/com/petshop/security/JwtUtils.java:27`；方法体共 2 行）：

```java
        byte[] keyBytes = jwtSecret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

- **尚未确认的问题**：
  - MerchantAuthController.staffLogin:48 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - MerchantAuthController.staffLogin:52 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 26. `POST /api/auth/merchant/staff/register` — 商家注册员工账号：商家店主为员工注册账号，只有店主可以操作

- **接口标识**：`POST /api/auth/merchant/staff/register`（Controller：`MerchantAuthController.staffRegister`，`src/main/java/com/petshop/controller/api/MerchantAuthController.java:61`；方法头行 `62`）
- **模块/用途**：`security`；商家注册员工账号：商家店主为员工注册账号，只有店主可以操作
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `MerchantAuthController.staffRegister`（`src/main/java/com/petshop/controller/api/MerchantAuthController.java:62`）
  - `AuthService.registerEmployee`（`src/main/java/com/petshop/service/AuthService.java:607`）
    - `MerchantUserMapper.selectByPhone` **[READ]** 表 `merchant_user`；条件：`WHERE phone = #{phone}`（来源 `src/main/java/com/petshop/mapper/MerchantUserMapper.java:15`）；SQL 来源：src/main/java/com/petshop/mapper/MerchantUserMapper.java:15 (@Select)
    - `MerchantUserMapper.selectByEmail` **[READ]** 表 `merchant_user`；条件：`WHERE email = #{email}`（来源 `src/main/java/com/petshop/mapper/MerchantUserMapper.java:18`）；SQL 来源：src/main/java/com/petshop/mapper/MerchantUserMapper.java:18 (@Select)
    - `MerchantMapper.selectById` **[READ]** 表 `merchant`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantUserMapper.insert` **[INSERT]** 表 `merchant_user`（来源 `src/main/java/com/petshop/mapper/MerchantUserMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `merchant_user`（`MerchantUserMapper.insert`，字段：merchantId、username、phone、email、password、role、status、realName、avatar、createdAt、updatedAt）
- **关联数据表**：`merchant_user`、`merchant`
- **事务边界**：
  - `AuthService.registerEmployee`（`src/main/java/com/petshop/service/AuthService.java:607`）：@Transactional
  - 事务回滚场景：调用链存在 8 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantAuthController.staffRegister` → `AuthService.registerEmployee` [遗留核心业务]（MerchantAuthController:83）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：新增 `merchant_user`：写入字段 [merchantId、username、phone、email、password、role、status、realName、avatar、createdAt、updatedAt]（AuthService.registerEmployee 内变量 `user` 的 setter）；使用 `MerchantUserMapper.insert`。
  - 拒绝/异常业务规则：当 `request.getMerchantId() == null` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "商家 ID 不能为空"))`（MerchantAuthController.staffRegister:66）；当 `request.getPhone() == null || request.getPhone().isEmpty()` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "手机号不能为空"))`（MerchantAuthController.staffRegister:70）；当 `request.getPassword() == null || request.getPassword().length() < 6` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "密码长度至少 6 位"))`（MerchantAuthController.staffRegister:74）；当 `!request.getPassword().equals(request.getConfirmPassword())` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "两次输入的密码不一致"))`（MerchantAuthController.staffRegister:78）；当 `!StringUtils.hasText(request.getPhone())` 时 → `throw new BadRequestException("手机号不能为空")`（AuthService.registerEmployee:610）；当 `!request.getPhone().matches("^1[3-9]\\d{9}$")` 时 → `throw new BadRequestException("手机号格式不正确")`（AuthService.registerEmployee:614）；当 `!StringUtils.hasText(request.getEmail())` 时 → `throw new BadRequestException("邮箱不能为空")`（AuthService.registerEmployee:618）；当 `!request.getEmail().matches("^[a-zA-Z0-9_-]+@[a-zA-Z0-9_-]+(\\.[a-zA-Z0-9_-]+)+$")` 时 → `throw new BadRequestException("邮箱格式不正确")`（AuthService.registerEmployee:622）；当 `existingUser != null` 时 → `throw new BadRequestException("手机号已被使用")`（AuthService.registerEmployee:627）；当 `existingUser != null` 时 → `throw new BadRequestException("邮箱已被使用")`（AuthService.registerEmployee:632）；当 `merchant == null` 时 → `throw new ResourceNotFoundException("商家不存在")`（AuthService.registerEmployee:637）；当 `!"approved".equals(merchant.getStatus())` 时 → `throw new BadRequestException("商家账号未审核通过")`（AuthService.registerEmployee:641）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `MerchantAuthController.staffRegister:66` `request.getMerchantId() == null` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "商家 ID 不能为空"))`
  - [拒绝/异常] `MerchantAuthController.staffRegister:70` `request.getPhone() == null || request.getPhone().isEmpty()` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "手机号不能为空"))`
  - [拒绝/异常] `MerchantAuthController.staffRegister:74` `request.getPassword() == null || request.getPassword().length() < 6` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "密码长度至少 6 位"))`
  - [拒绝/异常] `MerchantAuthController.staffRegister:78` `!request.getPassword().equals(request.getConfirmPassword())` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "两次输入的密码不一致"))`
  - [拒绝/异常] `AuthService.registerEmployee:610` `!StringUtils.hasText(request.getPhone())` → `throw new BadRequestException("手机号不能为空")`
  - [拒绝/异常] `AuthService.registerEmployee:614` `!request.getPhone().matches("^1[3-9]\\d{9}$")` → `throw new BadRequestException("手机号格式不正确")`
  - [拒绝/异常] `AuthService.registerEmployee:618` `!StringUtils.hasText(request.getEmail())` → `throw new BadRequestException("邮箱不能为空")`
  - [拒绝/异常] `AuthService.registerEmployee:622` `!request.getEmail().matches("^[a-zA-Z0-9_-]+@[a-zA-Z0-9_-]+(\\.[a-zA-Z0-9_-]+)+$")` → `throw new BadRequestException("邮箱格式不正确")`
  - [拒绝/异常] `AuthService.registerEmployee:627` `existingUser != null` → `throw new BadRequestException("手机号已被使用")`
  - [拒绝/异常] `AuthService.registerEmployee:632` `existingUser != null` → `throw new BadRequestException("邮箱已被使用")`
  - [拒绝/异常] `AuthService.registerEmployee:637` `merchant == null` → `throw new ResourceNotFoundException("商家不存在")`
  - [拒绝/异常] `AuthService.registerEmployee:641` `!"approved".equals(merchant.getStatus())` → `throw new BadRequestException("商家账号未审核通过")`
- **异常触发条件**：
  - `AuthService.registerEmployee:611` 抛出 `BadRequestException`：`throw new BadRequestException("手机号不能为空")`
  - `AuthService.registerEmployee:615` 抛出 `BadRequestException`：`throw new BadRequestException("手机号格式不正确")`
  - `AuthService.registerEmployee:619` 抛出 `BadRequestException`：`throw new BadRequestException("邮箱不能为空")`
  - `AuthService.registerEmployee:623` 抛出 `BadRequestException`：`throw new BadRequestException("邮箱格式不正确")`
  - `AuthService.registerEmployee:628` 抛出 `BadRequestException`：`throw new BadRequestException("手机号已被使用")`
  - `AuthService.registerEmployee:633` 抛出 `BadRequestException`：`throw new BadRequestException("邮箱已被使用")`
  - `AuthService.registerEmployee:638` 抛出 `ResourceNotFoundException`：`throw new ResourceNotFoundException("商家不存在")`
  - `AuthService.registerEmployee:642` 抛出 `BadRequestException`：`throw new BadRequestException("商家账号未审核通过")`
  - `MerchantAuthController.staffRegister:67` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "商家 ID 不能为空"));`
  - `MerchantAuthController.staffRegister:71` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "手机号不能为空"));`
  - `MerchantAuthController.staffRegister:75` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "密码长度至少 6 位"));`
  - `MerchantAuthController.staffRegister:79` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "两次输入的密码不一致"));`
  - `MerchantAuthController.staffRegister:84` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("员工账号注册成功", response));`
  - `MerchantAuthController.staffRegister:88` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - `MerchantAuthController.staffRegister:92` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "注册失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `AuthService.registerEmployee:658` → `MerchantUserMapper.insert` **INSERT** `merchant_user`；字段：merchantId、username、phone、email、password、role、status、realName、avatar、createdAt、updatedAt（AuthService.registerEmployee 内变量 `user` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`MerchantUserMapper.selectByPhone`→`merchant_user`、`MerchantUserMapper.selectByEmail`→`merchant_user`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；存在写前查重，但查重与插入非原子，仍可能并发重复插入；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 67 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "商家 ID 不能为空"));`
  - Controller 返回（第 71 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "手机号不能为空"));`
  - Controller 返回（第 75 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "密码长度至少 6 位"));`
  - Controller 返回（第 79 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "两次输入的密码不一致"));`
  - Controller 返回（第 84 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("员工账号注册成功", response));`
  - Controller 返回（第 88 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 92 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "注册失败：" + e.getMessage()));`
  - 组装/转换：`AuthService.registerEmployee` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {

            if (request.getMerchantId() == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "商家 ID 不能为空"));
            }
            if (request.getPhone() == null || request.getPhone().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "手机号不能为空"));
            }
            if (request.getPassword() == null || request.getPassword().length() < 6) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "密码长度至少 6 位"));
            }
            if (!request.getPassword().equals(request.getConfirmPassword())) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "两次输入的密码不一致"));
            }

            Map<String, Object> response = authService.registerEmployee(request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("员工账号注册成功", response));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
    // …（已截断，共 29 行，其余见源码）
```

`AuthService.registerEmployee`（`src/main/java/com/petshop/service/AuthService.java:607`；方法体共 58 行）：

```java
        if (!StringUtils.hasText(request.getPhone())) {
            throw new BadRequestException("手机号不能为空");
        }

        if (!request.getPhone().matches("^1[3-9]\\d{9}$")) {
            throw new BadRequestException("手机号格式不正确");
        }

        if (!StringUtils.hasText(request.getEmail())) {
            throw new BadRequestException("邮箱不能为空");
        }

        if (!request.getEmail().matches("^[a-zA-Z0-9_-]+@[a-zA-Z0-9_-]+(\\.[a-zA-Z0-9_-]+)+$")) {
            throw new BadRequestException("邮箱格式不正确");
        }

    // …（已截断，共 58 行，其余见源码）
```

- **尚未确认的问题**：
  - MerchantAuthController.staffRegister:86 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - MerchantAuthController.staffRegister:90 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 27. `GET /api/auth/merchant/userinfo` — 获取当前商家信息：获取已登录商家的详细信息

- **接口标识**：`GET /api/auth/merchant/userinfo`（Controller：`MerchantAuthController.getMerchantUserInfo`，`src/main/java/com/petshop/controller/api/MerchantAuthController.java:98`；方法头行 `99`）
- **模块/用途**：`security`；获取当前商家信息：获取已登录商家的详细信息
- **返回类型**：`ResponseEntity<ApiResponse<MerchantLoginResponse.MerchantUserDTO>>`

**主要调用链**

- `MerchantAuthController.getMerchantUserInfo`（`src/main/java/com/petshop/controller/api/MerchantAuthController.java:99`）
  - `AuthService.getCurrentMerchantUser`（`src/main/java/com/petshop/service/AuthService.java:671`）
    - `MerchantUserMapper.selectByPhoneWithMerchant` **[READ]** 表 `merchant_user`；条件：`WHERE mu.phone = #{phone}`（来源 `src/main/java/com/petshop/mapper/MerchantUserMapper.java:49`）；SQL 来源：src/main/java/com/petshop/mapper/MerchantUserMapper.java:49 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；其他副作用：安全上下文/登录态操作：AuthService.getCurrentMerchantUser:672 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authenticat…
- **关联数据表**：`merchant_user`、`merchant`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantAuthController.getMerchantUserInfo` → `AuthService.getCurrentMerchantUser` [遗留核心业务]（MerchantAuthController:101）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantUserMapper.selectByPhoneWithMerchant` 查 `merchant_user`：WHERE mu.phone = #{phone}。
  - 拒绝/异常业务规则：当 `authentication == null || !authentication.isAuthenticated()` 时 → `throw new BadRequestException("未登录")`（AuthService.getCurrentMerchantUser:673）；当 `merchantUser == null` 时 → `throw new ResourceNotFoundException("用户不存在")`（AuthService.getCurrentMerchantUser:681）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AuthService.getCurrentMerchantUser:673` `authentication == null || !authentication.isAuthenticated()` → `throw new BadRequestException("未登录")`
  - [拒绝/异常] `AuthService.getCurrentMerchantUser:681` `merchantUser == null` → `throw new ResourceNotFoundException("用户不存在")`
- **异常触发条件**：
  - `AuthService.getCurrentMerchantUser:674` 抛出 `BadRequestException`：`throw new BadRequestException("未登录")`
  - `AuthService.getCurrentMerchantUser:682` 抛出 `ResourceNotFoundException`：`throw new ResourceNotFoundException("用户不存在")`
  - `MerchantAuthController.getMerchantUserInfo:105` 错误返回：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED) .body(ApiResponse.error(401, e.getMessage()));`
  - `MerchantAuthController.getMerchantUserInfo:109` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取信息失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：AuthService.getCurrentMerchantUser:672 SecurityContextHolder.getContext().getAuthentication(); if (authentication == null || !authentication.isA
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 102 行）：`return ResponseEntity.ok(ApiResponse.success(user));`
  - Controller 返回（第 105 行）：`return ResponseEntity.status(HttpStatus.UNAUTHORIZED) .body(ApiResponse.error(401, e.getMessage()));`
  - Controller 返回（第 109 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "获取信息失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantLoginResponse.MerchantUserDTO user = authService.getCurrentMerchantUser();
            return ResponseEntity.ok(ApiResponse.success(user));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error(401, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取信息失败：" + e.getMessage()));
        }
```

`AuthService.getCurrentMerchantUser`（`src/main/java/com/petshop/service/AuthService.java:671`；方法体共 24 行）：

```java
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new BadRequestException("未登录");
        }

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String phone = userDetails.getUsername();

        MerchantUser merchantUser = merchantUserRepository.selectByPhoneWithMerchant(phone);
        if (merchantUser == null) {
            throw new ResourceNotFoundException("用户不存在");
        }

        return MerchantLoginResponse.MerchantUserDTO.builder()
                .id(merchantUser.getId())
                .merchantId(merchantUser.getMerchantId())
    // …（已截断，共 24 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 28. `POST /api/auth/merchant/logout` — 商家登出：商家退出登录

- **接口标识**：`POST /api/auth/merchant/logout`（Controller：`MerchantAuthController.logout`，`src/main/java/com/petshop/controller/api/MerchantAuthController.java:115`；方法头行 `116`）
- **模块/用途**：`security`；商家登出：商家退出登录
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Boolean>>>`

**主要调用链**

- `MerchantAuthController.logout`（`src/main/java/com/petshop/controller/api/MerchantAuthController.java:116`）
  - `AuthService.logout`（`src/main/java/com/petshop/service/AuthService.java:247`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：安全上下文/登录态操作：AuthService.logout:248 SecurityContextHolder.clearContext();
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantAuthController.logout` → `AuthService.logout` [遗留核心业务]（MerchantAuthController:118）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `MerchantAuthController.logout:124` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "退出登录失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 安全上下文/登录态操作：AuthService.logout:248 SecurityContextHolder.clearContext();
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 121 行）：`return ResponseEntity.ok(ApiResponse.success("退出登录成功", result));`
  - Controller 返回（第 124 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error(500, "退出登录失败：" + e.getMessage()));`
  - 组装/转换：`MerchantAuthController.logout` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            authService.logout();
            Map<String, Boolean> result = new HashMap<>();
            result.put("success", true);
            return ResponseEntity.ok(ApiResponse.success("退出登录成功", result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "退出登录失败：" + e.getMessage()));
        }
```

`AuthService.logout`（`src/main/java/com/petshop/service/AuthService.java:247`；方法体共 1 行）：

```java
        SecurityContextHolder.clearContext();
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。