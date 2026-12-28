# merchant（商家生命周期）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/merchant-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

## 1. 范围与口径

- 本模块接口数：**36**（来自接口清单；相同 URL 不同 Method 分行；多路径映射分行）。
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
| Controller 数 | 5 |
| 接口数 | 36 |
| 有数据库读取的接口 | 19 |
| 有数据库写入（INSERT/UPDATE/DELETE）的接口 | 8 |
| 调用链带 @Transactional 的接口 | 8 |
| 调用链带缓存注解/缓存访问的接口 | 0 |
| 有第三方 HTTP/SDK 调用的接口 | 0 |
| 有事件发布/消息/WebSocket 推送的接口 | 0 |
| 调用链分析失败的接口 | 0 |

## 3. 接口调用链索引

| # | 接口 | Controller.方法 | 调用链摘要 | 数据表 | 事务 | 副作用 | 待确认项数 |
|---:|---|---|---|---|---|---|---:|
| 1 | `POST /api/merchant/application` | `MerchantApplicationController.submitApplication` | MerchantApplicationController.submitApplication → MerchantApplicationServiceImpl.submitApplication → MerchantApplicationServiceImpl.validateApplicationRequest → 等 8 个方法 → MerchantApplicationMapper.insert[INSERT] | merchant_application | 有 | DB写 | 1 |
| 2 | `GET /api/merchant/application/{id}` | `MerchantApplicationController.getApplicationById` | MerchantApplicationController.getApplicationById → MerchantApplicationServiceImpl.getApplicationById → MerchantApplicationController.convertToDTO → 等 5 个方法 → MerchantApplicationMapper.selectById[READ] | merchant_application | — | DB读 | 1 |
| 3 | `GET /api/merchant/application/no/{applicationNo}` | `MerchantApplicationController.getApplicationByNo` | MerchantApplicationController.getApplicationByNo → MerchantApplicationServiceImpl.getApplicationByNo → MerchantApplicationController.convertToDTO → 等 5 个方法 → MerchantApplicationMapper.selectByApplicationNo[READ] | merchant_application | — | DB读 | 1 |
| 4 | `PUT /api/merchant/application/{id}` | `MerchantApplicationController.updateApplication` | MerchantApplicationController.updateApplication → MerchantApplicationServiceImpl.getApplicationById → MerchantApplicationServiceImpl.updateApplication → 等 9 个方法 → MerchantApplicationMapper.selectById[READ] | merchant_application | 有 | DB写、DB读 | 1 |
| 5 | `DELETE /api/merchant/application/{id}` | `MerchantApplicationController.withdrawApplication` | MerchantApplicationController.withdrawApplication → MerchantApplicationServiceImpl.withdrawApplication → MerchantApplicationServiceImpl.getCurrentUserId → MerchantApplicationMapper.selectById[READ] | merchant_application | 有 | DB写、DB读 | 1 |
| 6 | `GET /api/merchant/application/list` | `MerchantApplicationController.getApplicationList` | MerchantApplicationController.getApplicationList → MerchantApplicationServiceImpl.searchApplications → MerchantApplicationServiceImpl.buildQueryWrapper → 等 6 个方法 → MerchantApplicationMapper.selectPage[READ] | merchant_application | — | DB读 | 1 |
| 7 | `GET /api/merchant/application/my` | `MerchantApplicationController.getMyApplications` | MerchantApplicationController.getMyApplications → MerchantApplicationController.getCurrentUserId → MerchantApplicationServiceImpl.searchApplications → 等 7 个方法 → MerchantApplicationMapper.selectPage[READ] | merchant_application | — | DB读 | 1 |
| 8 | `POST /api/merchant/application/{id}/review` | `MerchantApplicationController.reviewApplication` | MerchantApplicationController.reviewApplication → MerchantApplicationController.getCurrentAdminId → MerchantApplicationServiceImpl.reviewApplication → 等 5 个方法 → MerchantApplicationMapper.selectById[READ] | merchant_application、merchant | 有 | DB写、DB读 | 1 |
| 9 | `POST /api/merchant/application/batch-review` | `MerchantApplicationController.batchReviewApplications` | MerchantApplicationController.batchReviewApplications → MerchantApplicationController.getCurrentAdminId → MerchantApplicationServiceImpl.batchReviewApplications → 等 6 个方法 → MerchantApplicationMapper.selectById[READ] | merchant_application、merchant | 有 | DB写、DB读 | 2 |
| 10 | `GET /api/merchant/application/statistics` | `MerchantApplicationController.getApplicationStatistics` | MerchantApplicationController.getApplicationStatistics → MerchantApplicationServiceImpl.countApplicationsByStatus → BaseMapper.selectCount[READ] | merchant_application | — | DB读 | 1 |
| 11 | `GET /api/merchant/credit/{merchantId}` | `MerchantCreditController.getCreditByMerchantId` | MerchantCreditController.getCreditByMerchantId → MerchantCreditServiceImpl.getCreditByMerchantId | — | — | — | 1 |
| 12 | `GET /api/merchant/credit/score` | `MerchantCreditController.getCreditScoreDetail` | MerchantCreditController.getCreditScoreDetail → MerchantCreditServiceImpl.getCreditScoreDetail | — | — | — | 1 |
| 13 | `PUT /api/merchant/credit/{id}/adjust` | `MerchantCreditController.adjustCredit` | MerchantCreditController.adjustCredit → MerchantCreditServiceImpl.adjustCredit | — | — | — | 1 |
| 14 | `GET /api/merchant/credit/list` | `MerchantCreditController.getCreditList` | MerchantCreditController.getCreditList → MerchantCreditServiceImpl.getCreditList | — | — | — | 1 |
| 15 | `GET /api/merchant/credit/statistics` | `MerchantCreditController.getCreditStatistics` | MerchantCreditController.getCreditStatistics → MerchantCreditServiceImpl.getCreditStatistics | — | — | — | 1 |
| 16 | `GET /api/merchant/credit/{merchantId}/logs` | `MerchantCreditController.getCreditLogs` | MerchantCreditController.getCreditLogs → MerchantCreditServiceImpl.getCreditLogs | — | — | — | 1 |
| 17 | `POST /api/merchant/kyc/idcard-ocr` | `MerchantKYCController.idCardOCR` | MerchantKYCController.idCardOCR → MerchantKYCServiceImpl.idCardOCR | — | — | — | 1 |
| 18 | `POST /api/merchant/kyc/face-recognition` | `MerchantKYCController.faceRecognition` | MerchantKYCController.faceRecognition → MerchantKYCServiceImpl.faceRecognition | — | — | — | 1 |
| 19 | `POST /api/merchant/kyc` | `MerchantKYCController.submitKYC` | MerchantKYCController.submitKYC → MerchantKYCServiceImpl.submitKYC → MerchantKYCMapper.insert[INSERT] | merchant_kyc | 有 | DB写 | 1 |
| 20 | `GET /api/merchant/kyc/{id}` | `MerchantKYCController.getKYCById` | MerchantKYCController.getKYCById → MerchantKYCServiceImpl.getKYCById → MerchantKYCServiceImpl.convertToDTO → 等 4 个方法 → MerchantKYCMapper.selectById[READ] | merchant_kyc | — | DB读 | 1 |
| 21 | `GET /api/merchant/kyc/merchant/{merchantId}` | `MerchantKYCController.getKYCByMerchantId` | MerchantKYCController.getKYCByMerchantId → MerchantKYCServiceImpl.getKYCByMerchantId → MerchantKYCServiceImpl.convertToDTO → 等 4 个方法 → MerchantKYCMapper.selectList[READ] | merchant_kyc | — | DB读 | 1 |
| 22 | `PUT /api/merchant/kyc/{id}/review` | `MerchantKYCController.reviewKYC` | MerchantKYCController.reviewKYC → MerchantKYCServiceImpl.reviewKYC → MerchantKYCServiceImpl.convertToDTO → 等 4 个方法 → MerchantKYCMapper.selectById[READ] | merchant_kyc | 有 | DB写、DB读 | 1 |
| 23 | `GET /api/merchant/kyc/list` | `MerchantKYCController.getKYCList` | MerchantKYCController.getKYCList → MerchantKYCServiceImpl.getKYCList → MerchantKYCServiceImpl.convertToDTO → 等 4 个方法 → MerchantKYCMapper.selectPage[READ] | merchant_kyc | — | DB读 | 1 |
| 24 | `POST /api/merchant/qualification/upload` | `MerchantQualificationController.uploadQualification` | MerchantQualificationController.uploadQualification → MerchantQualificationServiceImpl.uploadQualification | — | — | — | 2 |
| 25 | `POST /api/merchant/qualification/ocr` | `MerchantQualificationController.ocrRecognition` | MerchantQualificationController.ocrRecognition → MerchantQualificationServiceImpl.ocrRecognition | — | — | — | 2 |
| 26 | `POST /api/merchant/qualification` | `MerchantQualificationController.submitQualification` | MerchantQualificationController.submitQualification → MerchantQualificationServiceImpl.submitQualification | — | — | — | 2 |
| 27 | `GET /api/merchant/qualification/{id}` | `MerchantQualificationController.getQualification` | MerchantQualificationController.getQualification → MerchantQualificationServiceImpl.getQualificationById | — | — | — | 2 |
| 28 | `PUT /api/merchant/qualification/{id}/review` | `MerchantQualificationController.reviewQualification` | MerchantQualificationController.reviewQualification → MerchantQualificationServiceImpl.reviewQualification | — | — | — | 2 |
| 29 | `GET /api/merchant/qualification/list` | `MerchantQualificationController.getQualificationList` | MerchantQualificationController.getQualificationList → MerchantQualificationServiceImpl.getQualificationList | — | — | — | 2 |
| 30 | `GET /api/merchant/qualification/expiring` | `MerchantQualificationController.getExpiringQualifications` | MerchantQualificationController.getExpiringQualifications → MerchantQualificationServiceImpl.getExpiringQualifications → MerchantQualificationServiceImpl.getExpiringQualifications | — | — | — | 2 |
| 31 | `GET /api/merchant/tier/{merchantId}` | `MerchantTierController.getTierByMerchantId` | MerchantTierController.getTierByMerchantId → MerchantTierServiceImpl.getTierByMerchantId → MerchantTierServiceImpl.convertToDTO → 等 5 个方法 → MerchantTierMapper.selectByMerchantId[READ] | merchant_tier_info、tier_benefits | — | DB读 | 1 |
| 32 | `GET /api/merchant/tier/benefits` | `MerchantTierController.getTierBenefits` | MerchantTierController.getTierBenefits → MerchantTierServiceImpl.getTierBenefits → MerchantTierServiceImpl.convertBenefitToDTO → 等 4 个方法 → TierBenefitsMapper.selectByTierLevel[READ] | tier_benefits | — | DB读 | 1 |
| 33 | `PUT /api/merchant/tier/{id}/adjust` | `MerchantTierController.adjustTier` | MerchantTierController.adjustTier → MerchantTierServiceImpl.adjustTier → MerchantTierServiceImpl.convertToDTO → 等 8 个方法 → MerchantTierMapper.selectByMerchantId[READ] | merchant_tier_info、tier_change_log | 有 | DB写、DB读 | 1 |
| 34 | `GET /api/merchant/tier/list` | `MerchantTierController.getTierList` | MerchantTierController.getTierList → MerchantTierServiceImpl.getTierList → MerchantTierServiceImpl.convertToDTO → MerchantTierMapper.selectPage[READ] | merchant_tier_info | — | DB读 | 1 |
| 35 | `GET /api/merchant/tier/statistics` | `MerchantTierController.getTierStatistics` | MerchantTierController.getTierStatistics → MerchantTierServiceImpl.getTierStatistics → MerchantTierMapper.countByTierLevel[READ] | merchant_tier_info、tier_change_log | — | DB读 | 1 |
| 36 | `GET /api/merchant/tier/{merchantId}/logs` | `MerchantTierController.getTierChangeLogs` | MerchantTierController.getTierChangeLogs → MerchantTierServiceImpl.getTierChangeLogs → MerchantTierServiceImpl.convertChangeLogToDTO → 等 4 个方法 → TierChangeLogMapper.selectByMerchantId[READ] | tier_change_log | — | DB读 | 1 |

## 4. 逐接口调用链明细

### 1. `POST /api/merchant/application` — 提交入驻申请：商户提交入驻申请，等待平台管理员审核

- **接口标识**：`POST /api/merchant/application`（Controller：`MerchantApplicationController.submitApplication`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:52`；方法头行 `54`）
- **模块/用途**：`merchant`；提交入驻申请：商户提交入驻申请，等待平台管理员审核
- **返回类型**：`ResponseEntity<ApiResponse<MerchantApplicationDTO>>`

**主要调用链**

- `MerchantApplicationController.submitApplication`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:54`）
  - `MerchantApplicationServiceImpl.submitApplication`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:61`）
    - `MerchantApplicationServiceImpl.validateApplicationRequest`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:289`）
    - `MerchantApplicationServiceImpl.getCurrentUserId`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:413`）
    - `MerchantApplicationServiceImpl.generateApplicationNo`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:325`）
    - `MerchantApplicationMapper.insert` **[INSERT]** 表 `merchant_application`（来源 `src/main/java/com/petshop/mapper/MerchantApplicationMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `MerchantApplicationController.convertToDTO`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:320`）
    - `MerchantApplicationController.getMerchantTypeLabel`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:338`）
    - `MerchantApplicationController.getStatusLabel`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:356`）

- **可能产生的副作用**：`INSERT` `merchant_application`（`MerchantApplicationMapper.insert`，字段：userId、merchantType、merchantName、status、remark、applicationNo、submittedAt、createdAt、updatedAt）
- **关联数据表**：`merchant_application`
- **事务边界**：
  - `MerchantApplicationServiceImpl.submitApplication`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:61`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 7 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@RequirePermission(value = {"merchant:application:submit"})；request: @Valid。
  - 写入/修改规则：新增 `merchant_application`：写入字段 [userId、merchantType、merchantName、status、remark、applicationNo、submittedAt、createdAt、updatedAt]（MerchantApplicationServiceImpl.submitApplication 内变量 `application` 的 setter）；使用 `MerchantApplicationMapper.insert`。
  - 拒绝/异常业务规则：当 `request == null` 时 → `throw new BusinessException("申请请求不能为空")`（MerchantApplicationServiceImpl.validateApplicationRequest:290）；当 `!StringUtils.hasText(request.getMerchantType())` 时 → `throw new BusinessException("商户类型不能为空")`（MerchantApplicationServiceImpl.validateApplicationRequest:294）；当 `!StringUtils.hasText(request.getMerchantName())` 时 → `throw new BusinessException("商户名称不能为空")`（MerchantApplicationServiceImpl.validateApplicationRequest:298）；当 `!StringUtils.hasText(request.getContactPerson())` 时 → `throw new BusinessException("联系人姓名不能为空")`（MerchantApplicationServiceImpl.validateApplicationRequest:302）；当 `!StringUtils.hasText(request.getContactPhone())` 时 → `throw new BusinessException("联系电话不能为空")`（MerchantApplicationServiceImpl.validateApplicationRequest:306）；当 `!StringUtils.hasText(request.getEmail())` 时 → `throw new BusinessException("电子邮箱不能为空")`（MerchantApplicationServiceImpl.validateApplicationRequest:310）；当 `!StringUtils.hasText(request.getAddress())` 时 → `throw new BusinessException("经营地址不能为空")`（MerchantApplicationServiceImpl.validateApplicationRequest:314）。
  - 处理分支规则：当 `application != null` 时 → `dto.setMerchantTypeLabel(getMerchantTypeLabel(application.getMerchantType())); dto.setStatusLabel(getStatusLabel(application.getStatus()))`（MerchantApplicationController.convertToDTO:324）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantApplicationServiceImpl.validateApplicationRequest:290` `request == null` → `throw new BusinessException("申请请求不能为空")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.validateApplicationRequest:294` `!StringUtils.hasText(request.getMerchantType())` → `throw new BusinessException("商户类型不能为空")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.validateApplicationRequest:298` `!StringUtils.hasText(request.getMerchantName())` → `throw new BusinessException("商户名称不能为空")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.validateApplicationRequest:302` `!StringUtils.hasText(request.getContactPerson())` → `throw new BusinessException("联系人姓名不能为空")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.validateApplicationRequest:306` `!StringUtils.hasText(request.getContactPhone())` → `throw new BusinessException("联系电话不能为空")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.validateApplicationRequest:310` `!StringUtils.hasText(request.getEmail())` → `throw new BusinessException("电子邮箱不能为空")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.validateApplicationRequest:314` `!StringUtils.hasText(request.getAddress())` → `throw new BusinessException("经营地址不能为空")`
  - [分支] `MerchantApplicationServiceImpl.generateApplicationNo:329` `sequence > 9999` → `SEQUENCE_COUNTER.set(1); sequence = SEQUENCE_COUNTER.getAndIncrement()`
  - [分支] `MerchantApplicationController.convertToDTO:324` `application != null` → `dto.setMerchantTypeLabel(getMerchantTypeLabel(application.getMerchantType())); dto.setStatusLabel(getStatusLabel(application.getStatus()))`
  - [分支] `MerchantApplicationController.getMerchantTypeLabel:339` `merchantType == null` → `return ""`
  - [分支] `MerchantApplicationController.getMerchantTypeLabel:342` `switch (merchantType)` → `按 case 分支处理（详见实现摘录）`
  - [分支] `MerchantApplicationController.getStatusLabel:357` `status == null` → `return ""`
  - [分支] `MerchantApplicationController.getStatusLabel:360` `switch (status)` → `按 case 分支处理（详见实现摘录）`
- **异常触发条件**：
  - `MerchantApplicationServiceImpl.validateApplicationRequest:291` 抛出 `BusinessException`：`throw new BusinessException("申请请求不能为空")`
  - `MerchantApplicationServiceImpl.validateApplicationRequest:295` 抛出 `BusinessException`：`throw new BusinessException("商户类型不能为空")`
  - `MerchantApplicationServiceImpl.validateApplicationRequest:299` 抛出 `BusinessException`：`throw new BusinessException("商户名称不能为空")`
  - `MerchantApplicationServiceImpl.validateApplicationRequest:303` 抛出 `BusinessException`：`throw new BusinessException("联系人姓名不能为空")`
  - `MerchantApplicationServiceImpl.validateApplicationRequest:307` 抛出 `BusinessException`：`throw new BusinessException("联系电话不能为空")`
  - `MerchantApplicationServiceImpl.validateApplicationRequest:311` 抛出 `BusinessException`：`throw new BusinessException("电子邮箱不能为空")`
  - `MerchantApplicationServiceImpl.validateApplicationRequest:315` 抛出 `BusinessException`：`throw new BusinessException("经营地址不能为空")`
- **数据修改及副作用明细**：
  - `MerchantApplicationServiceImpl.submitApplication:75` → `MerchantApplicationMapper.insert` **INSERT** `merchant_application`；字段：userId、merchantType、merchantName、status、remark、applicationNo、submittedAt、createdAt、updatedAt（MerchantApplicationServiceImpl.submitApplication 内变量 `application` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；未发现唯一索引/锁保护，重复数据风险较高
- **返回数据组装逻辑**：
  - Controller 返回（第 61 行）：`return ResponseEntity.ok(ApiResponse.success("申请提交成功", dto));`
  - 组装/转换：`MerchantApplicationController.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：MerchantApplicationController.convertToDTO：`BeanUtils.copyProperties(application, dto)`
- **Controller 实现摘录**：

```java
        MerchantApplication application = merchantApplicationService.submitApplication(request);
        MerchantApplicationDTO dto = convertToDTO(application);

        return ResponseEntity.ok(ApiResponse.success("申请提交成功", dto));
```

`MerchantApplicationServiceImpl.submitApplication`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:61`；方法体共 15 行）：

```java
        validateApplicationRequest(request);

        MerchantApplication application = new MerchantApplication();
        application.setUserId(getCurrentUserId().intValue());
        application.setMerchantType(request.getMerchantType());
        application.setMerchantName(request.getMerchantName());
        application.setStatus("pending");
        application.setRemark(request.getRemark());
        application.setApplicationNo(generateApplicationNo());
        application.setSubmittedAt(LocalDateTime.now());
        application.setCreatedAt(LocalDateTime.now());
        application.setUpdatedAt(LocalDateTime.now());

        merchantApplicationMapper.insert(application);
        return application;
```

`MerchantApplicationServiceImpl.validateApplicationRequest`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:289`；方法体共 27 行）：

```java
        if (request == null) {
            throw new BusinessException("申请请求不能为空");
        }

        if (!StringUtils.hasText(request.getMerchantType())) {
            throw new BusinessException("商户类型不能为空");
        }

        if (!StringUtils.hasText(request.getMerchantName())) {
            throw new BusinessException("商户名称不能为空");
        }

        if (!StringUtils.hasText(request.getContactPerson())) {
            throw new BusinessException("联系人姓名不能为空");
        }

    // …（已截断，共 27 行，其余见源码）
```

`MerchantApplicationServiceImpl.generateApplicationNo`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:325`；方法体共 9 行）：

```java
        String dateStr = LocalDate.now().format(DATE_FORMATTER);
        int sequence = SEQUENCE_COUNTER.getAndIncrement();

        if (sequence > 9999) {
            SEQUENCE_COUNTER.set(1);
            sequence = SEQUENCE_COUNTER.getAndIncrement();
        }

        return String.format("APPLY-%s-%04d", dateStr, sequence);
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 2. `GET /api/merchant/application/{id}` — 查询申请详情：根据申请 ID 查询入驻申请详情

- **接口标识**：`GET /api/merchant/application/{id}`（Controller：`MerchantApplicationController.getApplicationById`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:71`；方法头行 `73`）
- **模块/用途**：`merchant`；查询申请详情：根据申请 ID 查询入驻申请详情
- **返回类型**：`ResponseEntity<ApiResponse<MerchantApplicationDTO>>`

**主要调用链**

- `MerchantApplicationController.getApplicationById`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:73`）
  - `MerchantApplicationServiceImpl.getApplicationById`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:80`）
    - `MerchantApplicationMapper.selectById` **[READ]** 表 `merchant_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/MerchantApplicationMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `MerchantApplicationController.convertToDTO`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:320`）
    - `MerchantApplicationController.getMerchantTypeLabel`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:338`）
    - `MerchantApplicationController.getStatusLabel`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:356`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_application`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@RequirePermission(value = {"merchant:application:view"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`MerchantApplicationMapper.selectById` 查 `merchant_application`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `application == null` 时 → `return ResponseEntity.ok(ApiResponse.error("申请不存在"))`（MerchantApplicationController.getApplicationById:78）。
  - 处理分支规则：当 `application != null` 时 → `dto.setMerchantTypeLabel(getMerchantTypeLabel(application.getMerchantType())); dto.setStatusLabel(getStatusLabel(application.getStatus()))`（MerchantApplicationController.convertToDTO:324）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantApplicationController.getApplicationById:78` `application == null` → `return ResponseEntity.ok(ApiResponse.error("申请不存在"))`
  - [分支] `MerchantApplicationServiceImpl.getApplicationById:81` `id == null` → `return null`
  - [分支] `MerchantApplicationController.convertToDTO:324` `application != null` → `dto.setMerchantTypeLabel(getMerchantTypeLabel(application.getMerchantType())); dto.setStatusLabel(getStatusLabel(application.getStatus()))`
  - [分支] `MerchantApplicationController.getMerchantTypeLabel:339` `merchantType == null` → `return ""`
  - [分支] `MerchantApplicationController.getMerchantTypeLabel:342` `switch (merchantType)` → `按 case 分支处理（详见实现摘录）`
  - [分支] `MerchantApplicationController.getStatusLabel:357` `status == null` → `return ""`
  - [分支] `MerchantApplicationController.getStatusLabel:360` `switch (status)` → `按 case 分支处理（详见实现摘录）`
- **异常触发条件**：
  - `MerchantApplicationController.getApplicationById:79` 错误返回：`return ResponseEntity.ok(ApiResponse.error("申请不存在"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 79 行）：`return ResponseEntity.ok(ApiResponse.error("申请不存在"));`
  - Controller 返回（第 83 行）：`return ResponseEntity.ok(ApiResponse.success(dto));`
  - 组装/转换：`MerchantApplicationController.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：MerchantApplicationController.convertToDTO：`BeanUtils.copyProperties(application, dto)`
- **Controller 实现摘录**：

```java
        MerchantApplication application = merchantApplicationService.getApplicationById(id);
        if (application == null) {
            return ResponseEntity.ok(ApiResponse.error("申请不存在"));
        }

        MerchantApplicationDTO dto = convertToDTO(application);
        return ResponseEntity.ok(ApiResponse.success(dto));
```

`MerchantApplicationServiceImpl.getApplicationById`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:80`；方法体共 4 行）：

```java
        if (id == null) {
            return null;
        }
        return merchantApplicationMapper.selectById(id.intValue());
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 3. `GET /api/merchant/application/no/{applicationNo}` — 根据编号查询申请：根据申请编号查询入驻申请详情

- **接口标识**：`GET /api/merchant/application/no/{applicationNo}`（Controller：`MerchantApplicationController.getApplicationByNo`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:93`；方法头行 `95`）
- **模块/用途**：`merchant`；根据编号查询申请：根据申请编号查询入驻申请详情
- **返回类型**：`ResponseEntity<ApiResponse<MerchantApplicationDTO>>`

**主要调用链**

- `MerchantApplicationController.getApplicationByNo`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:95`）
  - `MerchantApplicationServiceImpl.getApplicationByNo`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:201`）
    - `MerchantApplicationMapper.selectByApplicationNo` **[READ]** 表 `merchant_application`；条件：`WHERE application_no = #{applicationNo}`（来源 `src/main/java/com/petshop/mapper/MerchantApplicationMapper.java:24`）；SQL 来源：src/main/java/com/petshop/mapper/MerchantApplicationMapper.java:24 (@Select)
  - `MerchantApplicationController.convertToDTO`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:320`）
    - `MerchantApplicationController.getMerchantTypeLabel`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:338`）
    - `MerchantApplicationController.getStatusLabel`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:356`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_application`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@RequirePermission(value = {"merchant:application:view"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`MerchantApplicationMapper.selectByApplicationNo` 查 `merchant_application`：WHERE application_no = #{applicationNo}。
  - 拒绝/异常业务规则：当 `application == null` 时 → `return ResponseEntity.ok(ApiResponse.error("申请不存在"))`（MerchantApplicationController.getApplicationByNo:100）。
  - 处理分支规则：当 `application != null` 时 → `dto.setMerchantTypeLabel(getMerchantTypeLabel(application.getMerchantType())); dto.setStatusLabel(getStatusLabel(application.getStatus()))`（MerchantApplicationController.convertToDTO:324）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantApplicationController.getApplicationByNo:100` `application == null` → `return ResponseEntity.ok(ApiResponse.error("申请不存在"))`
  - [分支] `MerchantApplicationServiceImpl.getApplicationByNo:202` `!StringUtils.hasText(applicationNo)` → `return null`
  - [分支] `MerchantApplicationController.convertToDTO:324` `application != null` → `dto.setMerchantTypeLabel(getMerchantTypeLabel(application.getMerchantType())); dto.setStatusLabel(getStatusLabel(application.getStatus()))`
  - [分支] `MerchantApplicationController.getMerchantTypeLabel:339` `merchantType == null` → `return ""`
  - [分支] `MerchantApplicationController.getMerchantTypeLabel:342` `switch (merchantType)` → `按 case 分支处理（详见实现摘录）`
  - [分支] `MerchantApplicationController.getStatusLabel:357` `status == null` → `return ""`
  - [分支] `MerchantApplicationController.getStatusLabel:360` `switch (status)` → `按 case 分支处理（详见实现摘录）`
- **异常触发条件**：
  - `MerchantApplicationController.getApplicationByNo:101` 错误返回：`return ResponseEntity.ok(ApiResponse.error("申请不存在"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 101 行）：`return ResponseEntity.ok(ApiResponse.error("申请不存在"));`
  - Controller 返回（第 105 行）：`return ResponseEntity.ok(ApiResponse.success(dto));`
  - 组装/转换：`MerchantApplicationController.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：MerchantApplicationController.convertToDTO：`BeanUtils.copyProperties(application, dto)`
- **Controller 实现摘录**：

```java
        MerchantApplication application = merchantApplicationService.getApplicationByNo(applicationNo);
        if (application == null) {
            return ResponseEntity.ok(ApiResponse.error("申请不存在"));
        }

        MerchantApplicationDTO dto = convertToDTO(application);
        return ResponseEntity.ok(ApiResponse.success(dto));
```

`MerchantApplicationServiceImpl.getApplicationByNo`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:201`；方法体共 4 行）：

```java
        if (!StringUtils.hasText(applicationNo)) {
            return null;
        }
        return merchantApplicationMapper.selectByApplicationNo(applicationNo);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 4. `PUT /api/merchant/application/{id}` — 更新申请信息：更新入驻申请信息，仅限待审核状态的申请

- **接口标识**：`PUT /api/merchant/application/{id}`（Controller：`MerchantApplicationController.updateApplication`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:116`；方法头行 `118`）
- **模块/用途**：`merchant`；更新申请信息：更新入驻申请信息，仅限待审核状态的申请
- **返回类型**：`ResponseEntity<ApiResponse<MerchantApplicationDTO>>`

**主要调用链**

- `MerchantApplicationController.updateApplication`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:118`）
  - `MerchantApplicationServiceImpl.getApplicationById`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:80`）
    - `MerchantApplicationMapper.selectById` **[READ]** 表 `merchant_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/MerchantApplicationMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `MerchantApplicationServiceImpl.updateApplication`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:100`）
    - `MerchantApplicationServiceImpl.validateApplicationRequest`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:289`）
    - `MerchantApplicationServiceImpl.getApplicationByUserId`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:88`）
      - `MerchantApplicationMapper.selectList` **[READ]** 表 `merchant_application`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/MerchantApplicationMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantApplicationServiceImpl.getCurrentUserId`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:413`）
    - `MerchantApplicationMapper.updateById` **[UPDATE]** 表 `merchant_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/MerchantApplicationMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `MerchantApplicationController.convertToDTO`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:320`）
    - `MerchantApplicationController.getMerchantTypeLabel`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:338`）
    - `MerchantApplicationController.getStatusLabel`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:356`）

- **可能产生的副作用**：`UPDATE` `merchant_application`（`MerchantApplicationMapper.updateById`，字段：merchantType、merchantName、remark、updatedAt）
- **关联数据表**：`merchant_application`
- **事务边界**：
  - `MerchantApplicationServiceImpl.updateApplication`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:100`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 9 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@RequirePermission(value = {"merchant:application:update"})；request: @Valid。
  - 写入/修改规则：修改 `merchant_application`：可写字段/赋值 [merchantType、merchantName、remark、updatedAt]（MerchantApplicationServiceImpl.updateApplication 内变量 `application` 的 setter）；`MerchantApplicationMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `application == null` 时 → `return ResponseEntity.ok(ApiResponse.error("申请不存在"))`（MerchantApplicationController.updateApplication:124）；当 `!"pending".equals(application.getStatus())` 时 → `return ResponseEntity.ok(ApiResponse.error("已审核的申请不允许修改"))`（MerchantApplicationController.updateApplication:128）；当 `applications == null || applications.isEmpty()` 时 → `throw new BusinessException("申请不存在")`（MerchantApplicationServiceImpl.updateApplication:104）；当 `!"pending".equals(application.getStatus())` 时 → `throw new BusinessException("已审核的申请不允许修改")`（MerchantApplicationServiceImpl.updateApplication:109）；当 `request == null` 时 → `throw new BusinessException("申请请求不能为空")`（MerchantApplicationServiceImpl.validateApplicationRequest:290）；当 `!StringUtils.hasText(request.getMerchantType())` 时 → `throw new BusinessException("商户类型不能为空")`（MerchantApplicationServiceImpl.validateApplicationRequest:294）；当 `!StringUtils.hasText(request.getMerchantName())` 时 → `throw new BusinessException("商户名称不能为空")`（MerchantApplicationServiceImpl.validateApplicationRequest:298）；当 `!StringUtils.hasText(request.getContactPerson())` 时 → `throw new BusinessException("联系人姓名不能为空")`（MerchantApplicationServiceImpl.validateApplicationRequest:302）；当 `!StringUtils.hasText(request.getContactPhone())` 时 → `throw new BusinessException("联系电话不能为空")`（MerchantApplicationServiceImpl.validateApplicationRequest:306）；当 `!StringUtils.hasText(request.getEmail())` 时 → `throw new BusinessException("电子邮箱不能为空")`（MerchantApplicationServiceImpl.validateApplicationRequest:310）；当 `!StringUtils.hasText(request.getAddress())` 时 → `throw new BusinessException("经营地址不能为空")`（MerchantApplicationServiceImpl.validateApplicationRequest:314）。
  - 处理分支规则：当 `application != null` 时 → `dto.setMerchantTypeLabel(getMerchantTypeLabel(application.getMerchantType())); dto.setStatusLabel(getStatusLabel(application.getStatus()))`（MerchantApplicationController.convertToDTO:324）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantApplicationController.updateApplication:124` `application == null` → `return ResponseEntity.ok(ApiResponse.error("申请不存在"))`
  - [拒绝/异常] `MerchantApplicationController.updateApplication:128` `!"pending".equals(application.getStatus())` → `return ResponseEntity.ok(ApiResponse.error("已审核的申请不允许修改"))`
  - [分支] `MerchantApplicationServiceImpl.getApplicationById:81` `id == null` → `return null`
  - [拒绝/异常] `MerchantApplicationServiceImpl.updateApplication:104` `applications == null || applications.isEmpty()` → `throw new BusinessException("申请不存在")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.updateApplication:109` `!"pending".equals(application.getStatus())` → `throw new BusinessException("已审核的申请不允许修改")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.validateApplicationRequest:290` `request == null` → `throw new BusinessException("申请请求不能为空")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.validateApplicationRequest:294` `!StringUtils.hasText(request.getMerchantType())` → `throw new BusinessException("商户类型不能为空")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.validateApplicationRequest:298` `!StringUtils.hasText(request.getMerchantName())` → `throw new BusinessException("商户名称不能为空")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.validateApplicationRequest:302` `!StringUtils.hasText(request.getContactPerson())` → `throw new BusinessException("联系人姓名不能为空")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.validateApplicationRequest:306` `!StringUtils.hasText(request.getContactPhone())` → `throw new BusinessException("联系电话不能为空")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.validateApplicationRequest:310` `!StringUtils.hasText(request.getEmail())` → `throw new BusinessException("电子邮箱不能为空")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.validateApplicationRequest:314` `!StringUtils.hasText(request.getAddress())` → `throw new BusinessException("经营地址不能为空")`
  - [分支] `MerchantApplicationServiceImpl.getApplicationByUserId:89` `userId == null` → `return null`
  - [分支] `MerchantApplicationController.convertToDTO:324` `application != null` → `dto.setMerchantTypeLabel(getMerchantTypeLabel(application.getMerchantType())); dto.setStatusLabel(getStatusLabel(application.getStatus()))`
  - [分支] `MerchantApplicationController.getMerchantTypeLabel:339` `merchantType == null` → `return ""`
  - [分支] `MerchantApplicationController.getMerchantTypeLabel:342` `switch (merchantType)` → `按 case 分支处理（详见实现摘录）`
  - [分支] `MerchantApplicationController.getStatusLabel:357` `status == null` → `return ""`
  - [分支] `MerchantApplicationController.getStatusLabel:360` `switch (status)` → `按 case 分支处理（详见实现摘录）`
- **异常触发条件**：
  - `MerchantApplicationServiceImpl.updateApplication:105` 抛出 `BusinessException`：`throw new BusinessException("申请不存在")`
  - `MerchantApplicationServiceImpl.updateApplication:110` 抛出 `BusinessException`：`throw new BusinessException("已审核的申请不允许修改")`
  - `MerchantApplicationServiceImpl.validateApplicationRequest:291` 抛出 `BusinessException`：`throw new BusinessException("申请请求不能为空")`
  - `MerchantApplicationServiceImpl.validateApplicationRequest:295` 抛出 `BusinessException`：`throw new BusinessException("商户类型不能为空")`
  - `MerchantApplicationServiceImpl.validateApplicationRequest:299` 抛出 `BusinessException`：`throw new BusinessException("商户名称不能为空")`
  - `MerchantApplicationServiceImpl.validateApplicationRequest:303` 抛出 `BusinessException`：`throw new BusinessException("联系人姓名不能为空")`
  - `MerchantApplicationServiceImpl.validateApplicationRequest:307` 抛出 `BusinessException`：`throw new BusinessException("联系电话不能为空")`
  - `MerchantApplicationServiceImpl.validateApplicationRequest:311` 抛出 `BusinessException`：`throw new BusinessException("电子邮箱不能为空")`
  - `MerchantApplicationServiceImpl.validateApplicationRequest:315` 抛出 `BusinessException`：`throw new BusinessException("经营地址不能为空")`
  - `MerchantApplicationController.updateApplication:125` 错误返回：`return ResponseEntity.ok(ApiResponse.error("申请不存在"));`
  - `MerchantApplicationController.updateApplication:129` 错误返回：`return ResponseEntity.ok(ApiResponse.error("已审核的申请不允许修改"));`
- **数据修改及副作用明细**：
  - `MerchantApplicationServiceImpl.updateApplication:118` → `MerchantApplicationMapper.updateById` **UPDATE** `merchant_application`；字段：merchantType、merchantName、remark、updatedAt（MerchantApplicationServiceImpl.updateApplication 内变量 `application` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`MerchantApplicationMapper.selectById`→`merchant_application`、`MerchantApplicationMapper.selectList`→`merchant_application`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`merchant_application` 先读后写（`MerchantApplicationMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 125 行）：`return ResponseEntity.ok(ApiResponse.error("申请不存在"));`
  - Controller 返回（第 129 行）：`return ResponseEntity.ok(ApiResponse.error("已审核的申请不允许修改"));`
  - Controller 返回（第 135 行）：`return ResponseEntity.ok(ApiResponse.success("更新成功", dto));`
  - 组装/转换：`MerchantApplicationController.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：MerchantApplicationController.convertToDTO：`BeanUtils.copyProperties(application, dto)`
- **Controller 实现摘录**：

```java
        MerchantApplication application = merchantApplicationService.getApplicationById(id);
        if (application == null) {
            return ResponseEntity.ok(ApiResponse.error("申请不存在"));
        }

        if (!"pending".equals(application.getStatus())) {
            return ResponseEntity.ok(ApiResponse.error("已审核的申请不允许修改"));
        }

        MerchantApplication updated = merchantApplicationService.updateApplication(request);
        MerchantApplicationDTO dto = convertToDTO(updated);

        return ResponseEntity.ok(ApiResponse.success("更新成功", dto));
```

`MerchantApplicationServiceImpl.getApplicationById`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:80`；方法体共 4 行）：

```java
        if (id == null) {
            return null;
        }
        return merchantApplicationMapper.selectById(id.intValue());
```

`MerchantApplicationServiceImpl.updateApplication`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:100`；方法体共 19 行）：

```java
        validateApplicationRequest(request);

        List<MerchantApplication> applications = getApplicationByUserId(getCurrentUserId());
        if (applications == null || applications.isEmpty()) {
            throw new BusinessException("申请不存在");
        }
        MerchantApplication application = applications.get(0);

        if (!"pending".equals(application.getStatus())) {
            throw new BusinessException("已审核的申请不允许修改");
        }

        application.setMerchantType(request.getMerchantType());
        application.setMerchantName(request.getMerchantName());
        application.setRemark(request.getRemark());
        application.setUpdatedAt(LocalDateTime.now());
    // …（已截断，共 19 行，其余见源码）
```

`MerchantApplicationServiceImpl.validateApplicationRequest`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:289`；方法体共 27 行）：

```java
        if (request == null) {
            throw new BusinessException("申请请求不能为空");
        }

        if (!StringUtils.hasText(request.getMerchantType())) {
            throw new BusinessException("商户类型不能为空");
        }

        if (!StringUtils.hasText(request.getMerchantName())) {
            throw new BusinessException("商户名称不能为空");
        }

        if (!StringUtils.hasText(request.getContactPerson())) {
            throw new BusinessException("联系人姓名不能为空");
        }

    // …（已截断，共 27 行，其余见源码）
```

`MerchantApplicationServiceImpl.getApplicationByUserId`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:88`；方法体共 7 行）：

```java
        if (userId == null) {
            return null;
        }
        LambdaQueryWrapper<MerchantApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantApplication::getUserId, userId.intValue())
                .orderByDesc(MerchantApplication::getCreatedAt);
        return merchantApplicationMapper.selectList(wrapper);
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 5. `DELETE /api/merchant/application/{id}` — 撤回申请：撤回入驻申请，仅限待审核状态的申请

- **接口标识**：`DELETE /api/merchant/application/{id}`（Controller：`MerchantApplicationController.withdrawApplication`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:146`；方法头行 `148`）
- **模块/用途**：`merchant`；撤回申请：撤回入驻申请，仅限待审核状态的申请
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `MerchantApplicationController.withdrawApplication`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:148`）
  - `MerchantApplicationServiceImpl.withdrawApplication`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:124`）
    - `MerchantApplicationMapper.selectById` **[READ]** 表 `merchant_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/MerchantApplicationMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantApplicationServiceImpl.getCurrentUserId`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:413`）
    - `MerchantApplicationMapper.updateById` **[UPDATE]** 表 `merchant_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/MerchantApplicationMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `merchant_application`（`MerchantApplicationMapper.updateById`，字段：status、withdrawnReason、withdrawnAt、updatedAt）
- **关联数据表**：`merchant_application`
- **事务边界**：
  - `MerchantApplicationServiceImpl.withdrawApplication`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:124`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 4 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@RequirePermission(value = {"merchant:application:withdraw"})；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `merchant_application`：可写字段/赋值 [status、withdrawnReason、withdrawnAt、updatedAt]（MerchantApplicationServiceImpl.withdrawApplication 内变量 `application` 的 setter）；`MerchantApplicationMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `id == null` 时 → `throw new BusinessException("申请 ID 不能为空")`（MerchantApplicationServiceImpl.withdrawApplication:125）；当 `application == null` 时 → `throw new BusinessException("申请不存在")`（MerchantApplicationServiceImpl.withdrawApplication:130）；当 `!getCurrentUserId().equals(application.getUserId())` 时 → `throw new BusinessException("只能撤回自己的申请")`（MerchantApplicationServiceImpl.withdrawApplication:134）；当 `!"pending".equals(application.getStatus())` 时 → `throw new BusinessException("已审核的申请不允许撤回")`（MerchantApplicationServiceImpl.withdrawApplication:138）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantApplicationServiceImpl.withdrawApplication:125` `id == null` → `throw new BusinessException("申请 ID 不能为空")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.withdrawApplication:130` `application == null` → `throw new BusinessException("申请不存在")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.withdrawApplication:134` `!getCurrentUserId().equals(application.getUserId())` → `throw new BusinessException("只能撤回自己的申请")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.withdrawApplication:138` `!"pending".equals(application.getStatus())` → `throw new BusinessException("已审核的申请不允许撤回")`
- **异常触发条件**：
  - `MerchantApplicationServiceImpl.withdrawApplication:126` 抛出 `BusinessException`：`throw new BusinessException("申请 ID 不能为空")`
  - `MerchantApplicationServiceImpl.withdrawApplication:131` 抛出 `BusinessException`：`throw new BusinessException("申请不存在")`
  - `MerchantApplicationServiceImpl.withdrawApplication:135` 抛出 `BusinessException`：`throw new BusinessException("只能撤回自己的申请")`
  - `MerchantApplicationServiceImpl.withdrawApplication:139` 抛出 `BusinessException`：`throw new BusinessException("已审核的申请不允许撤回")`
  - `MerchantApplicationController.withdrawApplication:157` 错误返回：`return ResponseEntity.ok(ApiResponse.error(e.getMessage()));`
- **数据修改及副作用明细**：
  - `MerchantApplicationServiceImpl.withdrawApplication:147` → `MerchantApplicationMapper.updateById` **UPDATE** `merchant_application`；字段：status、withdrawnReason、withdrawnAt、updatedAt（MerchantApplicationServiceImpl.withdrawApplication 内变量 `application` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`MerchantApplicationMapper.selectById`→`merchant_application`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`merchant_application` 先读后写（`MerchantApplicationMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 155 行）：`return ResponseEntity.ok(ApiResponse.success("撤回成功", null));`
  - Controller 返回（第 157 行）：`return ResponseEntity.ok(ApiResponse.error(e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            merchantApplicationService.withdrawApplication(id, reason);
            return ResponseEntity.ok(ApiResponse.success("撤回成功", null));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.ok(ApiResponse.error(e.getMessage()));
        }
```

`MerchantApplicationServiceImpl.withdrawApplication`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:124`；方法体共 24 行）：

```java
        if (id == null) {
            throw new BusinessException("申请 ID 不能为空");
        }

        MerchantApplication application = merchantApplicationMapper.selectById(id.intValue());
        if (application == null) {
            throw new BusinessException("申请不存在");
        }

        if (!getCurrentUserId().equals(application.getUserId())) {
            throw new BusinessException("只能撤回自己的申请");
        }

        if (!"pending".equals(application.getStatus())) {
            throw new BusinessException("已审核的申请不允许撤回");
        }
    // …（已截断，共 24 行，其余见源码）
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - MerchantApplicationController.withdrawApplication:156 捕获 `IllegalArgumentException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 6. `GET /api/merchant/application/list` — 申请列表：多条件搜索入驻申请列表（分页）

- **接口标识**：`GET /api/merchant/application/list`（Controller：`MerchantApplicationController.getApplicationList`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:170`；方法头行 `172`）
- **模块/用途**：`merchant`；申请列表：多条件搜索入驻申请列表（分页）
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `MerchantApplicationController.getApplicationList`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:172`）
  - `MerchantApplicationServiceImpl.searchApplications`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:194`）
    - `MerchantApplicationServiceImpl.buildQueryWrapper`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:373`）
    - `MerchantApplicationMapper.selectPage` **[READ]** 表 `merchant_application`；条件：`Wrapper/条件对象：mpPage, wrapper`（来源 `src/main/java/com/petshop/mapper/MerchantApplicationMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `MerchantApplicationController.convertToDTO`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:320`）
    - `MerchantApplicationController.getMerchantTypeLabel`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:338`）
    - `MerchantApplicationController.getStatusLabel`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:356`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_application`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@RequirePermission(value = {"merchant:application:view"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`MerchantApplicationMapper.selectPage` 查 `merchant_application`：Wrapper/条件对象：mpPage, wrapper。
  - 处理分支规则：当 `application != null` 时 → `dto.setMerchantTypeLabel(getMerchantTypeLabel(application.getMerchantType())); dto.setStatusLabel(getStatusLabel(application.getStatus()))`（MerchantApplicationController.convertToDTO:324）。
- **关键分支条件**：
  - [分支] `MerchantApplicationServiceImpl.buildQueryWrapper:376` `params != null` → `String status = (String) params.get("status"); if (StringUtils.hasText(status)) {`
  - [分支] `MerchantApplicationServiceImpl.buildQueryWrapper:378` `StringUtils.hasText(status)` → `wrapper.eq(MerchantApplication::getStatus, status)`
  - [分支] `MerchantApplicationServiceImpl.buildQueryWrapper:383` `StringUtils.hasText(merchantType)` → `wrapper.eq(MerchantApplication::getMerchantType, merchantType)`
  - [分支] `MerchantApplicationServiceImpl.buildQueryWrapper:388` `StringUtils.hasText(keyword)` → `wrapper.and(w -> w.like(MerchantApplication::getMerchantName, keyword); .or().like(MerchantApplication::getApplicationNo, keyword))`
  - [分支] `MerchantApplicationServiceImpl.buildQueryWrapper:394` `startDate != null` → `wrapper.ge(MerchantApplication::getCreatedAt, startDate.atStartOfDay())`
  - [分支] `MerchantApplicationServiceImpl.buildQueryWrapper:399` `endDate != null` → `wrapper.le(MerchantApplication::getCreatedAt, endDate.atTime(23, 59, 59))`
  - [分支] `MerchantApplicationController.convertToDTO:324` `application != null` → `dto.setMerchantTypeLabel(getMerchantTypeLabel(application.getMerchantType())); dto.setStatusLabel(getStatusLabel(application.getStatus()))`
  - [分支] `MerchantApplicationController.getMerchantTypeLabel:339` `merchantType == null` → `return ""`
  - [分支] `MerchantApplicationController.getMerchantTypeLabel:342` `switch (merchantType)` → `按 case 分支处理（详见实现摘录）`
  - [分支] `MerchantApplicationController.getStatusLabel:357` `status == null` → `return ""`
  - [分支] `MerchantApplicationController.getStatusLabel:360` `switch (status)` → `按 case 分支处理（详见实现摘录）`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 191 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - 组装/转换：`MerchantApplicationController.getApplicationList` 存在集合/流式/属性拷贝聚合；`MerchantApplicationController.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：MerchantApplicationController.convertToDTO：`BeanUtils.copyProperties(application, dto)`
- **Controller 实现摘录**：

```java
        Page<MerchantApplication> mpPage = merchantApplicationService.searchApplications(params, page, size);

        List<MerchantApplicationDTO> records = mpPage.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        Map<String, Object> result = new HashMap<>();
        result.put("records", records);
        result.put("total", mpPage.getTotal());
        result.put("pages", mpPage.getPages());
        result.put("current", mpPage.getCurrent());
        result.put("size", mpPage.getSize());

        return ResponseEntity.ok(ApiResponse.success(result));
```

`MerchantApplicationServiceImpl.searchApplications`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:194`；方法体共 3 行）：

```java
        Page<MerchantApplication> mpPage = new Page<>(page, size);
        LambdaQueryWrapper<MerchantApplication> wrapper = buildQueryWrapper(params);
        return merchantApplicationMapper.selectPage(mpPage, wrapper);
```

`MerchantApplicationServiceImpl.buildQueryWrapper`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:373`；方法体共 32 行）：

```java
        LambdaQueryWrapper<MerchantApplication> wrapper = new LambdaQueryWrapper<>();

        if (params != null) {
            String status = (String) params.get("status");
            if (StringUtils.hasText(status)) {
                wrapper.eq(MerchantApplication::getStatus, status);
            }

            String merchantType = (String) params.get("merchantType");
            if (StringUtils.hasText(merchantType)) {
                wrapper.eq(MerchantApplication::getMerchantType, merchantType);
            }

            String keyword = (String) params.get("keyword");
            if (StringUtils.hasText(keyword)) {
                wrapper.and(w -> w.like(MerchantApplication::getMerchantName, keyword)
    // …（已截断，共 32 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 7. `GET /api/merchant/application/my` — 我的申请列表：查询当前用户提交的入驻申请列表

- **接口标识**：`GET /api/merchant/application/my`（Controller：`MerchantApplicationController.getMyApplications`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:202`；方法头行 `204`）
- **模块/用途**：`merchant`；我的申请列表：查询当前用户提交的入驻申请列表
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `MerchantApplicationController.getMyApplications`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:204`）
  - `MerchantApplicationController.getCurrentUserId`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:374`）
  - `MerchantApplicationServiceImpl.searchApplications`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:194`）
    - `MerchantApplicationServiceImpl.buildQueryWrapper`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:373`）
    - `MerchantApplicationMapper.selectPage` **[READ]** 表 `merchant_application`；条件：`Wrapper/条件对象：mpPage, wrapper`（来源 `src/main/java/com/petshop/mapper/MerchantApplicationMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `MerchantApplicationController.convertToDTO`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:320`）
    - `MerchantApplicationController.getMerchantTypeLabel`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:338`）
    - `MerchantApplicationController.getStatusLabel`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:356`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_application`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@RequirePermission(value = {"merchant:application:view"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`MerchantApplicationMapper.selectPage` 查 `merchant_application`：Wrapper/条件对象：mpPage, wrapper。
  - 处理分支规则：当 `application != null` 时 → `dto.setMerchantTypeLabel(getMerchantTypeLabel(application.getMerchantType())); dto.setStatusLabel(getStatusLabel(application.getStatus()))`（MerchantApplicationController.convertToDTO:324）。
- **关键分支条件**：
  - [分支] `MerchantApplicationServiceImpl.buildQueryWrapper:376` `params != null` → `String status = (String) params.get("status"); if (StringUtils.hasText(status)) {`
  - [分支] `MerchantApplicationServiceImpl.buildQueryWrapper:378` `StringUtils.hasText(status)` → `wrapper.eq(MerchantApplication::getStatus, status)`
  - [分支] `MerchantApplicationServiceImpl.buildQueryWrapper:383` `StringUtils.hasText(merchantType)` → `wrapper.eq(MerchantApplication::getMerchantType, merchantType)`
  - [分支] `MerchantApplicationServiceImpl.buildQueryWrapper:388` `StringUtils.hasText(keyword)` → `wrapper.and(w -> w.like(MerchantApplication::getMerchantName, keyword); .or().like(MerchantApplication::getApplicationNo, keyword))`
  - [分支] `MerchantApplicationServiceImpl.buildQueryWrapper:394` `startDate != null` → `wrapper.ge(MerchantApplication::getCreatedAt, startDate.atStartOfDay())`
  - [分支] `MerchantApplicationServiceImpl.buildQueryWrapper:399` `endDate != null` → `wrapper.le(MerchantApplication::getCreatedAt, endDate.atTime(23, 59, 59))`
  - [分支] `MerchantApplicationController.convertToDTO:324` `application != null` → `dto.setMerchantTypeLabel(getMerchantTypeLabel(application.getMerchantType())); dto.setStatusLabel(getStatusLabel(application.getStatus()))`
  - [分支] `MerchantApplicationController.getMerchantTypeLabel:339` `merchantType == null` → `return ""`
  - [分支] `MerchantApplicationController.getMerchantTypeLabel:342` `switch (merchantType)` → `按 case 分支处理（详见实现摘录）`
  - [分支] `MerchantApplicationController.getStatusLabel:357` `status == null` → `return ""`
  - [分支] `MerchantApplicationController.getStatusLabel:360` `switch (status)` → `按 case 分支处理（详见实现摘录）`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 226 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - 组装/转换：`MerchantApplicationController.getMyApplications` 存在集合/流式/属性拷贝聚合；`MerchantApplicationController.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：MerchantApplicationController.convertToDTO：`BeanUtils.copyProperties(application, dto)`
- **Controller 实现摘录**：

```java
        Long currentUserId = getCurrentUserId();
        Map<String, Object> params = new HashMap<>();
        params.put("userId", currentUserId);

        Page<MerchantApplication> mpPage = merchantApplicationService.searchApplications(params, page, size);

        List<MerchantApplicationDTO> records = mpPage.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        Map<String, Object> result = new HashMap<>();
        result.put("records", records);
        result.put("total", mpPage.getTotal());
        result.put("pages", mpPage.getPages());
        result.put("current", mpPage.getCurrent());
        result.put("size", mpPage.getSize());

        return ResponseEntity.ok(ApiResponse.success(result));
```

`MerchantApplicationServiceImpl.searchApplications`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:194`；方法体共 3 行）：

```java
        Page<MerchantApplication> mpPage = new Page<>(page, size);
        LambdaQueryWrapper<MerchantApplication> wrapper = buildQueryWrapper(params);
        return merchantApplicationMapper.selectPage(mpPage, wrapper);
```

`MerchantApplicationServiceImpl.buildQueryWrapper`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:373`；方法体共 32 行）：

```java
        LambdaQueryWrapper<MerchantApplication> wrapper = new LambdaQueryWrapper<>();

        if (params != null) {
            String status = (String) params.get("status");
            if (StringUtils.hasText(status)) {
                wrapper.eq(MerchantApplication::getStatus, status);
            }

            String merchantType = (String) params.get("merchantType");
            if (StringUtils.hasText(merchantType)) {
                wrapper.eq(MerchantApplication::getMerchantType, merchantType);
            }

            String keyword = (String) params.get("keyword");
            if (StringUtils.hasText(keyword)) {
                wrapper.and(w -> w.like(MerchantApplication::getMerchantName, keyword)
    // …（已截断，共 32 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 8. `POST /api/merchant/application/{id}/review` — 审核申请：平台管理员审核入驻申请（需要 ADMIN 权限）

- **接口标识**：`POST /api/merchant/application/{id}/review`（Controller：`MerchantApplicationController.reviewApplication`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:237`；方法头行 `240`）
- **模块/用途**：`merchant`；审核申请：平台管理员审核入驻申请（需要 ADMIN 权限）
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `MerchantApplicationController.reviewApplication`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:240`）
  - `MerchantApplicationController.getCurrentAdminId`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:383`）
  - `MerchantApplicationServiceImpl.reviewApplication`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:153`）
    - `MerchantApplicationMapper.selectById` **[READ]** 表 `merchant_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/MerchantApplicationMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantApplicationMapper.updateById` **[UPDATE]** 表 `merchant_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/MerchantApplicationMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantApplicationServiceImpl.createMerchantForApplication`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:342`）
      - `MerchantApplicationServiceImpl.generateRandomPassword`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:358`）
      - `MerchantMapper.insert` **[INSERT]** 表 `merchant`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `merchant_application`（`MerchantApplicationMapper.updateById`，字段：status、reviewedAt、reviewedBy、updatedAt、rejectionReason）；`INSERT` `merchant`（`MerchantMapper.insert`，字段：name、password、status、createdAt、updatedAt）
- **关联数据表**：`merchant_application`、`merchant`
- **事务边界**：
  - `MerchantApplicationServiceImpl.reviewApplication`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:153`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 5 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"merchant:application:review"})；request: @Valid。
  - 写入/修改规则：修改 `merchant_application`：可写字段/赋值 [status、reviewedAt、reviewedBy、updatedAt、rejectionReason]（MerchantApplicationServiceImpl.reviewApplication 内变量 `application` 的 setter）；`MerchantApplicationMapper.updateById`，条件 `主键 id = 入参`；新增 `merchant`：写入字段 [name、password、status、createdAt、updatedAt]（MerchantApplicationServiceImpl.createMerchantForApplication 内变量 `merchant` 的 setter）；使用 `MerchantMapper.insert`。
  - 拒绝/异常业务规则：当 `id == null` 时 → `throw new BusinessException("申请 ID 不能为空")`（MerchantApplicationServiceImpl.reviewApplication:154）；当 `!"approved".equals(status) && !"rejected".equals(status)` 时 → `throw new BusinessException("审核状态必须是 approved 或 rejected")`（MerchantApplicationServiceImpl.reviewApplication:158）；当 `"rejected".equals(status) && !StringUtils.hasText(rejectionReason)` 时 → `throw new BusinessException("审核拒绝时必须填写拒绝原因")`（MerchantApplicationServiceImpl.reviewApplication:162）；当 `application == null` 时 → `throw new BusinessException("申请不存在")`（MerchantApplicationServiceImpl.reviewApplication:167）；当 `!"pending".equals(application.getStatus())` 时 → `throw new BusinessException("该申请已审核，不允许重复审核")`（MerchantApplicationServiceImpl.reviewApplication:171）。
  - 处理分支规则：当 `"rejected".equals(status)` 时 → `application.setRejectionReason(rejectionReason)`（MerchantApplicationServiceImpl.reviewApplication:180）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantApplicationServiceImpl.reviewApplication:154` `id == null` → `throw new BusinessException("申请 ID 不能为空")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.reviewApplication:158` `!"approved".equals(status) && !"rejected".equals(status)` → `throw new BusinessException("审核状态必须是 approved 或 rejected")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.reviewApplication:162` `"rejected".equals(status) && !StringUtils.hasText(rejectionReason)` → `throw new BusinessException("审核拒绝时必须填写拒绝原因")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.reviewApplication:167` `application == null` → `throw new BusinessException("申请不存在")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.reviewApplication:171` `!"pending".equals(application.getStatus())` → `throw new BusinessException("该申请已审核，不允许重复审核")`
  - [分支] `MerchantApplicationServiceImpl.reviewApplication:180` `"rejected".equals(status)` → `application.setRejectionReason(rejectionReason)`
  - [分支] `MerchantApplicationServiceImpl.reviewApplication:186` `"approved".equals(status)` → `createMerchantForApplication(application)`
- **异常触发条件**：
  - `MerchantApplicationServiceImpl.reviewApplication:155` 抛出 `BusinessException`：`throw new BusinessException("申请 ID 不能为空")`
  - `MerchantApplicationServiceImpl.reviewApplication:159` 抛出 `BusinessException`：`throw new BusinessException("审核状态必须是 approved 或 rejected")`
  - `MerchantApplicationServiceImpl.reviewApplication:163` 抛出 `BusinessException`：`throw new BusinessException("审核拒绝时必须填写拒绝原因")`
  - `MerchantApplicationServiceImpl.reviewApplication:168` 抛出 `BusinessException`：`throw new BusinessException("申请不存在")`
  - `MerchantApplicationServiceImpl.reviewApplication:172` 抛出 `BusinessException`：`throw new BusinessException("该申请已审核，不允许重复审核")`
  - `MerchantApplicationController.reviewApplication:251` 错误返回：`return ResponseEntity.ok(ApiResponse.error(e.getMessage()));`
- **数据修改及副作用明细**：
  - `MerchantApplicationServiceImpl.reviewApplication:184` → `MerchantApplicationMapper.updateById` **UPDATE** `merchant_application`；字段：status、reviewedAt、reviewedBy、updatedAt、rejectionReason（MerchantApplicationServiceImpl.reviewApplication 内变量 `application` 的 setter）
  - `MerchantApplicationServiceImpl.createMerchantForApplication:350` → `MerchantMapper.insert` **INSERT** `merchant`；字段：name、password、status、createdAt、updatedAt（MerchantApplicationServiceImpl.createMerchantForApplication 内变量 `merchant` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`MerchantApplicationMapper.selectById`→`merchant_application`；查重/重复分支：MerchantApplicationServiceImpl.reviewApplication:171 `!"pending".equals(application.getStatus())` → “该申请已审核，不允许重复审核”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：MerchantApplicationServiceImpl.reviewApplication:171 `!"pending".equals(application.getStatus())` → “该申请已审核，不允许重复审核”；SQL 脚本定义的唯一约束：`merchant` UNIQUE(email, phone)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`merchant_application` 先读后写（`MerchantApplicationMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 249 行）：`return ResponseEntity.ok(ApiResponse.success("审核成功", null));`
  - Controller 返回（第 251 行）：`return ResponseEntity.ok(ApiResponse.error(e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Long reviewerId = getCurrentAdminId();
            merchantApplicationService.reviewApplication(id, request.getStatus(),
                    request.getRejectionReason(), reviewerId);
            return ResponseEntity.ok(ApiResponse.success("审核成功", null));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.ok(ApiResponse.error(e.getMessage()));
        }
```

`MerchantApplicationServiceImpl.reviewApplication`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:153`；方法体共 37 行）：

```java
        if (id == null) {
            throw new BusinessException("申请 ID 不能为空");
        }

        if (!"approved".equals(status) && !"rejected".equals(status)) {
            throw new BusinessException("审核状态必须是 approved 或 rejected");
        }

        if ("rejected".equals(status) && !StringUtils.hasText(rejectionReason)) {
            throw new BusinessException("审核拒绝时必须填写拒绝原因");
        }

        MerchantApplication application = merchantApplicationMapper.selectById(id.intValue());
        if (application == null) {
            throw new BusinessException("申请不存在");
        }
    // …（已截断，共 37 行，其余见源码）
```

`MerchantApplicationServiceImpl.createMerchantForApplication`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:342`；方法体共 8 行）：

```java
        Merchant merchant = new Merchant();
        merchant.setName(application.getMerchantName());
        merchant.setPassword(generateRandomPassword());
        merchant.setStatus("approved");
        merchant.setCreatedAt(LocalDateTime.now());
        merchant.setUpdatedAt(LocalDateTime.now());

        merchantMapper.insert(merchant);
```

`MerchantApplicationServiceImpl.generateRandomPassword`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:358`；方法体共 6 行）：

```java
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        StringBuilder password = new StringBuilder();
        for (int i = 0; i < 8; i++) {
            password.append(chars.charAt((int) (Math.random() * chars.length())));
        }
        return password.toString();
```

- **尚未确认的问题**：
  - MerchantApplicationController.reviewApplication:250 捕获 `IllegalArgumentException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 9. `POST /api/merchant/application/batch-review` — 批量审核申请：批量审核入驻申请（需要 ADMIN 权限）

- **接口标识**：`POST /api/merchant/application/batch-review`（Controller：`MerchantApplicationController.batchReviewApplications`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:262`；方法头行 `265`）
- **模块/用途**：`merchant`；批量审核申请：批量审核入驻申请（需要 ADMIN 权限）
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `MerchantApplicationController.batchReviewApplications`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:265`）
  - `MerchantApplicationController.getCurrentAdminId`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:383`）
  - `MerchantApplicationServiceImpl.batchReviewApplications`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:257`）
    - `MerchantApplicationServiceImpl.reviewApplication`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:153`）
      - `MerchantApplicationMapper.selectById` **[READ]** 表 `merchant_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/MerchantApplicationMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `MerchantApplicationMapper.updateById` **[UPDATE]** 表 `merchant_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/MerchantApplicationMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `MerchantApplicationServiceImpl.createMerchantForApplication`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:342`）
        - `MerchantApplicationServiceImpl.generateRandomPassword`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:358`）
        - `MerchantMapper.insert` **[INSERT]** 表 `merchant`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `merchant_application`（`MerchantApplicationMapper.updateById`，字段：status、reviewedAt、reviewedBy、updatedAt、rejectionReason）；`INSERT` `merchant`（`MerchantMapper.insert`，字段：name、password、status、createdAt、updatedAt）
- **关联数据表**：`merchant_application`、`merchant`
- **事务边界**：
  - `MerchantApplicationServiceImpl.batchReviewApplications`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:257`）：@Transactional(rollbackFor = Exception.class)
  - `MerchantApplicationServiceImpl.reviewApplication`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:153`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 8 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"merchant:application:review"})；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `merchant_application`：可写字段/赋值 [status、reviewedAt、reviewedBy、updatedAt、rejectionReason]（MerchantApplicationServiceImpl.reviewApplication 内变量 `application` 的 setter）；`MerchantApplicationMapper.updateById`，条件 `主键 id = 入参`；新增 `merchant`：写入字段 [name、password、status、createdAt、updatedAt]（MerchantApplicationServiceImpl.createMerchantForApplication 内变量 `merchant` 的 setter）；使用 `MerchantMapper.insert`。
  - 拒绝/异常业务规则：当 `ids == null || ids.isEmpty()` 时 → `return ResponseEntity.ok(ApiResponse.error("申请 ID 列表不能为空"))`（MerchantApplicationController.batchReviewApplications:275）；当 `!"approved".equals(status) && !"rejected".equals(status)` 时 → `return ResponseEntity.ok(ApiResponse.error("审核状态必须是 approved 或 rejected"))`（MerchantApplicationController.batchReviewApplications:279）；当 `"rejected".equals(status) && (rejectionReason == null || rejectionReason.isEmpty())` 时 → `return ResponseEntity.ok(ApiResponse.error("审核拒绝时必须填写拒绝原因"))`（MerchantApplicationController.batchReviewApplications:283）；当 `ids == null || ids.isEmpty()` 时 → `throw new BusinessException("申请 ID 列表不能为空")`（MerchantApplicationServiceImpl.batchReviewApplications:258）；当 `!"approved".equals(status) && !"rejected".equals(status)` 时 → `throw new BusinessException("审核状态必须是 approved 或 rejected")`（MerchantApplicationServiceImpl.batchReviewApplications:262）；当 `"rejected".equals(status) && !StringUtils.hasText(rejectionReason)` 时 → `throw new BusinessException("审核拒绝时必须填写拒绝原因")`（MerchantApplicationServiceImpl.batchReviewApplications:266）；当 `id == null` 时 → `throw new BusinessException("申请 ID 不能为空")`（MerchantApplicationServiceImpl.reviewApplication:154）；当 `!"approved".equals(status) && !"rejected".equals(status)` 时 → `throw new BusinessException("审核状态必须是 approved 或 rejected")`（MerchantApplicationServiceImpl.reviewApplication:158）；当 `"rejected".equals(status) && !StringUtils.hasText(rejectionReason)` 时 → `throw new BusinessException("审核拒绝时必须填写拒绝原因")`（MerchantApplicationServiceImpl.reviewApplication:162）；当 `application == null` 时 → `throw new BusinessException("申请不存在")`（MerchantApplicationServiceImpl.reviewApplication:167）；当 `!"pending".equals(application.getStatus())` 时 → `throw new BusinessException("该申请已审核，不允许重复审核")`（MerchantApplicationServiceImpl.reviewApplication:171）。
  - 处理分支规则：当 `"rejected".equals(status)` 时 → `application.setRejectionReason(rejectionReason)`（MerchantApplicationServiceImpl.reviewApplication:180）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantApplicationController.batchReviewApplications:275` `ids == null || ids.isEmpty()` → `return ResponseEntity.ok(ApiResponse.error("申请 ID 列表不能为空"))`
  - [拒绝/异常] `MerchantApplicationController.batchReviewApplications:279` `!"approved".equals(status) && !"rejected".equals(status)` → `return ResponseEntity.ok(ApiResponse.error("审核状态必须是 approved 或 rejected"))`
  - [拒绝/异常] `MerchantApplicationController.batchReviewApplications:283` `"rejected".equals(status) && (rejectionReason == null || rejectionReason.isEmpty())` → `return ResponseEntity.ok(ApiResponse.error("审核拒绝时必须填写拒绝原因"))`
  - [拒绝/异常] `MerchantApplicationServiceImpl.batchReviewApplications:258` `ids == null || ids.isEmpty()` → `throw new BusinessException("申请 ID 列表不能为空")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.batchReviewApplications:262` `!"approved".equals(status) && !"rejected".equals(status)` → `throw new BusinessException("审核状态必须是 approved 或 rejected")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.batchReviewApplications:266` `"rejected".equals(status) && !StringUtils.hasText(rejectionReason)` → `throw new BusinessException("审核拒绝时必须填写拒绝原因")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.reviewApplication:154` `id == null` → `throw new BusinessException("申请 ID 不能为空")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.reviewApplication:158` `!"approved".equals(status) && !"rejected".equals(status)` → `throw new BusinessException("审核状态必须是 approved 或 rejected")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.reviewApplication:162` `"rejected".equals(status) && !StringUtils.hasText(rejectionReason)` → `throw new BusinessException("审核拒绝时必须填写拒绝原因")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.reviewApplication:167` `application == null` → `throw new BusinessException("申请不存在")`
  - [拒绝/异常] `MerchantApplicationServiceImpl.reviewApplication:171` `!"pending".equals(application.getStatus())` → `throw new BusinessException("该申请已审核，不允许重复审核")`
  - [分支] `MerchantApplicationServiceImpl.reviewApplication:180` `"rejected".equals(status)` → `application.setRejectionReason(rejectionReason)`
  - [分支] `MerchantApplicationServiceImpl.reviewApplication:186` `"approved".equals(status)` → `createMerchantForApplication(application)`
- **异常触发条件**：
  - `MerchantApplicationServiceImpl.batchReviewApplications:259` 抛出 `BusinessException`：`throw new BusinessException("申请 ID 列表不能为空")`
  - `MerchantApplicationServiceImpl.batchReviewApplications:263` 抛出 `BusinessException`：`throw new BusinessException("审核状态必须是 approved 或 rejected")`
  - `MerchantApplicationServiceImpl.batchReviewApplications:267` 抛出 `BusinessException`：`throw new BusinessException("审核拒绝时必须填写拒绝原因")`
  - `MerchantApplicationServiceImpl.reviewApplication:155` 抛出 `BusinessException`：`throw new BusinessException("申请 ID 不能为空")`
  - `MerchantApplicationServiceImpl.reviewApplication:159` 抛出 `BusinessException`：`throw new BusinessException("审核状态必须是 approved 或 rejected")`
  - `MerchantApplicationServiceImpl.reviewApplication:163` 抛出 `BusinessException`：`throw new BusinessException("审核拒绝时必须填写拒绝原因")`
  - `MerchantApplicationServiceImpl.reviewApplication:168` 抛出 `BusinessException`：`throw new BusinessException("申请不存在")`
  - `MerchantApplicationServiceImpl.reviewApplication:172` 抛出 `BusinessException`：`throw new BusinessException("该申请已审核，不允许重复审核")`
  - `MerchantApplicationController.batchReviewApplications:276` 错误返回：`return ResponseEntity.ok(ApiResponse.error("申请 ID 列表不能为空"));`
  - `MerchantApplicationController.batchReviewApplications:280` 错误返回：`return ResponseEntity.ok(ApiResponse.error("审核状态必须是 approved 或 rejected"));`
  - `MerchantApplicationController.batchReviewApplications:284` 错误返回：`return ResponseEntity.ok(ApiResponse.error("审核拒绝时必须填写拒绝原因"));`
  - `MerchantApplicationController.batchReviewApplications:292` 错误返回：`return ResponseEntity.ok(ApiResponse.error(e.getMessage()));`
- **数据修改及副作用明细**：
  - `MerchantApplicationServiceImpl.reviewApplication:184` → `MerchantApplicationMapper.updateById` **UPDATE** `merchant_application`；字段：status、reviewedAt、reviewedBy、updatedAt、rejectionReason（MerchantApplicationServiceImpl.reviewApplication 内变量 `application` 的 setter）
  - `MerchantApplicationServiceImpl.createMerchantForApplication:350` → `MerchantMapper.insert` **INSERT** `merchant`；字段：name、password、status、createdAt、updatedAt（MerchantApplicationServiceImpl.createMerchantForApplication 内变量 `merchant` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`MerchantApplicationMapper.selectById`→`merchant_application`；查重/重复分支：MerchantApplicationServiceImpl.reviewApplication:171 `!"pending".equals(application.getStatus())` → “该申请已审核，不允许重复审核”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：MerchantApplicationServiceImpl.reviewApplication:171 `!"pending".equals(application.getStatus())` → “该申请已审核，不允许重复审核”；SQL 脚本定义的唯一约束：`merchant` UNIQUE(email, phone)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`merchant_application` 先读后写（`MerchantApplicationMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 276 行）：`return ResponseEntity.ok(ApiResponse.error("申请 ID 列表不能为空"));`
  - Controller 返回（第 280 行）：`return ResponseEntity.ok(ApiResponse.error("审核状态必须是 approved 或 rejected"));`
  - Controller 返回（第 284 行）：`return ResponseEntity.ok(ApiResponse.error("审核拒绝时必须填写拒绝原因"));`
  - Controller 返回（第 290 行）：`return ResponseEntity.ok(ApiResponse.success("成功审核 " + count + " 条申请", null));`
  - Controller 返回（第 292 行）：`return ResponseEntity.ok(ApiResponse.error(e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            @SuppressWarnings("unchecked")
            List<Long> ids = (List<Long>) params.get("ids");
            String status = (String) params.get("status");
            String rejectionReason = (String) params.get("rejectionReason");

            if (ids == null || ids.isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error("申请 ID 列表不能为空"));
            }

            if (!"approved".equals(status) && !"rejected".equals(status)) {
                return ResponseEntity.ok(ApiResponse.error("审核状态必须是 approved 或 rejected"));
            }

            if ("rejected".equals(status) && (rejectionReason == null || rejectionReason.isEmpty())) {
                return ResponseEntity.ok(ApiResponse.error("审核拒绝时必须填写拒绝原因"));
            }

            Long reviewerId = getCurrentAdminId();
            int count = merchantApplicationService.batchReviewApplications(ids, status, rejectionReason, reviewerId);

            return ResponseEntity.ok(ApiResponse.success("成功审核 " + count + " 条申请", null));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.ok(ApiResponse.error(e.getMessage()));
    // …（已截断，共 25 行，其余见源码）
```

`MerchantApplicationServiceImpl.batchReviewApplications`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:257`；方法体共 23 行）：

```java
        if (ids == null || ids.isEmpty()) {
            throw new BusinessException("申请 ID 列表不能为空");
        }

        if (!"approved".equals(status) && !"rejected".equals(status)) {
            throw new BusinessException("审核状态必须是 approved 或 rejected");
        }

        if ("rejected".equals(status) && !StringUtils.hasText(rejectionReason)) {
            throw new BusinessException("审核拒绝时必须填写拒绝原因");
        }

        int count = 0;
        for (Long id : ids) {
            try {
                reviewApplication(id, status, rejectionReason, reviewerId);
    // …（已截断，共 23 行，其余见源码）
```

`MerchantApplicationServiceImpl.reviewApplication`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:153`；方法体共 37 行）：

```java
        if (id == null) {
            throw new BusinessException("申请 ID 不能为空");
        }

        if (!"approved".equals(status) && !"rejected".equals(status)) {
            throw new BusinessException("审核状态必须是 approved 或 rejected");
        }

        if ("rejected".equals(status) && !StringUtils.hasText(rejectionReason)) {
            throw new BusinessException("审核拒绝时必须填写拒绝原因");
        }

        MerchantApplication application = merchantApplicationMapper.selectById(id.intValue());
        if (application == null) {
            throw new BusinessException("申请不存在");
        }
    // …（已截断，共 37 行，其余见源码）
```

`MerchantApplicationServiceImpl.createMerchantForApplication`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:342`；方法体共 8 行）：

```java
        Merchant merchant = new Merchant();
        merchant.setName(application.getMerchantName());
        merchant.setPassword(generateRandomPassword());
        merchant.setStatus("approved");
        merchant.setCreatedAt(LocalDateTime.now());
        merchant.setUpdatedAt(LocalDateTime.now());

        merchantMapper.insert(merchant);
```

`MerchantApplicationServiceImpl.generateRandomPassword`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:358`；方法体共 6 行）：

```java
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        StringBuilder password = new StringBuilder();
        for (int i = 0; i < 8; i++) {
            password.append(chars.charAt((int) (Math.random() * chars.length())));
        }
        return password.toString();
```

- **尚未确认的问题**：
  - MerchantApplicationController.batchReviewApplications:291 捕获 `IllegalArgumentException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - MerchantApplicationServiceImpl.batchReviewApplications:275 捕获 `BusinessException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 10. `GET /api/merchant/application/statistics` — 申请统计：统计各状态申请数量（需要 ADMIN 权限）

- **接口标识**：`GET /api/merchant/application/statistics`（Controller：`MerchantApplicationController.getApplicationStatistics`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:302`；方法头行 `305`）
- **模块/用途**：`merchant`；申请统计：统计各状态申请数量（需要 ADMIN 权限）
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `MerchantApplicationController.getApplicationStatistics`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantApplicationController.java:305`）
  - `MerchantApplicationServiceImpl.countApplicationsByStatus`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:236`）
    - `BaseMapper.selectCount` **[READ]** 表 `merchant_application`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<MerchantApplication>() .eq(MerchantApplication::getStatus, "pending")`（来源 `src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:236）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
    - `BaseMapper.selectCount` **[READ]** 表 `merchant_application`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<MerchantApplication>() .eq(MerchantApplication::getStatus, "approved")`（来源 `src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:236）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
    - `BaseMapper.selectCount` **[READ]** 表 `merchant_application`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<MerchantApplication>() .eq(MerchantApplication::getStatus, "rejected")`（来源 `src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:236）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
    - `BaseMapper.selectCount` **[READ]** 表 `merchant_application`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<MerchantApplication>()`（来源 `src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:236）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_application`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"merchant:application:statistics"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`BaseMapper.selectCount` 查 `merchant_application`：Wrapper/条件对象：new LambdaQueryWrapper<MerchantApplication>() .eq(MerchantApplication::getStatus, "pending")；`BaseMapper.selectCount` 查 `merchant_application`：Wrapper/条件对象：new LambdaQueryWrapper<MerchantApplication>() .eq(MerchantApplication::getStatus, "approved")；`BaseMapper.selectCount` 查 `merchant_application`：Wrapper/条件对象：new LambdaQueryWrapper<MerchantApplication>() .eq(MerchantApplication::getStatus, "rejected")；`BaseMapper.selectCount` 查 `merchant_application`：Wrapper/条件对象：new LambdaQueryWrapper<MerchantApplication>()。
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
  - Controller 返回（第 311 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - 组装/转换：`MerchantApplicationController.getApplicationStatistics` 存在集合/流式/属性拷贝聚合；`MerchantApplicationServiceImpl.countApplicationsByStatus` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Long> statistics = merchantApplicationService.countApplicationsByStatus();
        Map<String, Object> result = new HashMap<>(statistics);

        return ResponseEntity.ok(ApiResponse.success(result));
```

`MerchantApplicationServiceImpl.countApplicationsByStatus`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantApplicationServiceImpl.java:236`；方法体共 16 行）：

```java
        Map<String, Long> result = new HashMap<>();

        long pendingCount = count(new LambdaQueryWrapper<MerchantApplication>()
                .eq(MerchantApplication::getStatus, "pending"));
        long approvedCount = count(new LambdaQueryWrapper<MerchantApplication>()
                .eq(MerchantApplication::getStatus, "approved"));
        long rejectedCount = count(new LambdaQueryWrapper<MerchantApplication>()
                .eq(MerchantApplication::getStatus, "rejected"));
        long totalCount = count(new LambdaQueryWrapper<MerchantApplication>());

        result.put("pending", pendingCount);
        result.put("approved", approvedCount);
        result.put("rejected", rejectedCount);
        result.put("total", totalCount);

        return result;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 11. `GET /api/merchant/credit/{merchantId}` — 查询商户信用：根据商户 ID 查询商户信用信息

- **接口标识**：`GET /api/merchant/credit/{merchantId}`（Controller：`MerchantCreditController.getCreditByMerchantId`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantCreditController.java:34`；方法头行 `35`）
- **模块/用途**：`merchant`；查询商户信用：根据商户 ID 查询商户信用信息
- **返回类型**：`Map<String, Object>`

**主要调用链**

- `MerchantCreditController.getCreditByMerchantId`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantCreditController.java:35`）
  - `MerchantCreditServiceImpl.getCreditByMerchantId`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantCreditServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantCreditServiceImpl.getCreditByMerchantId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 38 行）：`return Map.of( "code", 200, "message", "success", "data", credit );`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        MerchantCreditDTO credit = merchantCreditService.getCreditByMerchantId(merchantId);
        return Map.of(
                "code", 200,
                "message", "success",
                "data", credit
        );
```

`MerchantCreditServiceImpl.getCreditByMerchantId`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantCreditServiceImpl.java:31`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantCreditServiceImpl.getCreditByMerchantId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 12. `GET /api/merchant/credit/score` — 获取信用分数详情：获取商户信用分数详细信息，包括各项指标得分

- **接口标识**：`GET /api/merchant/credit/score`（Controller：`MerchantCreditController.getCreditScoreDetail`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantCreditController.java:46`；方法头行 `47`）
- **模块/用途**：`merchant`；获取信用分数详情：获取商户信用分数详细信息，包括各项指标得分
- **返回类型**：`Map<String, Object>`

**主要调用链**

- `MerchantCreditController.getCreditScoreDetail`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantCreditController.java:47`）
  - `MerchantCreditServiceImpl.getCreditScoreDetail`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantCreditServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantCreditServiceImpl.getCreditScoreDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 50 行）：`return Map.of( "code", 200, "message", "success", "data", detail );`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        MerchantCreditDTO detail = merchantCreditService.getCreditScoreDetail(merchantId);
        return Map.of(
                "code", 200,
                "message", "success",
                "data", detail
        );
```

`MerchantCreditServiceImpl.getCreditScoreDetail`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantCreditServiceImpl.java:36`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantCreditServiceImpl.getCreditScoreDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 13. `PUT /api/merchant/credit/{id}/adjust` — 手动调整信用：管理端手动调整商户信用分数（需审批）

- **接口标识**：`PUT /api/merchant/credit/{id}/adjust`（Controller：`MerchantCreditController.adjustCredit`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantCreditController.java:58`；方法头行 `59`）
- **模块/用途**：`merchant`；手动调整信用：管理端手动调整商户信用分数（需审批）
- **返回类型**：`Map<String, Object>`

**主要调用链**

- `MerchantCreditController.adjustCredit`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantCreditController.java:59`）
  - `MerchantCreditServiceImpl.adjustCredit`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantCreditServiceImpl.java:41`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantCreditServiceImpl.adjustCredit`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 64 行）：`return Map.of( "code", 200, "message", "信用调整成功", "data", credit );`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        request.setMerchantId(id);
        MerchantCreditDTO credit = merchantCreditService.adjustCredit(request);
        return Map.of(
                "code", 200,
                "message", "信用调整成功",
                "data", credit
        );
```

`MerchantCreditServiceImpl.adjustCredit`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantCreditServiceImpl.java:41`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantCreditServiceImpl.adjustCredit），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 14. `GET /api/merchant/credit/list` — 信用列表：管理端查询商户信用列表

- **接口标识**：`GET /api/merchant/credit/list`（Controller：`MerchantCreditController.getCreditList`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantCreditController.java:72`；方法头行 `73`）
- **模块/用途**：`merchant`；信用列表：管理端查询商户信用列表
- **返回类型**：`Map<String, Object>`

**主要调用链**

- `MerchantCreditController.getCreditList`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantCreditController.java:73`）
  - `MerchantCreditServiceImpl.getCreditList`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantCreditServiceImpl.java:46`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantCreditServiceImpl.getCreditList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 79 行）：`return Map.of( "code", 200, "message", "success", "data", list );`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<MerchantCreditDTO> list = merchantCreditService.getCreditList(merchantName, creditLevel, pageNum, pageSize);
        return Map.of(
                "code", 200,
                "message", "success",
                "data", list
        );
```

`MerchantCreditServiceImpl.getCreditList`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantCreditServiceImpl.java:46`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantCreditServiceImpl.getCreditList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 15. `GET /api/merchant/credit/statistics` — 信用统计：管理端获取商户信用统计数据

- **接口标识**：`GET /api/merchant/credit/statistics`（Controller：`MerchantCreditController.getCreditStatistics`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantCreditController.java:87`；方法头行 `88`）
- **模块/用途**：`merchant`；信用统计：管理端获取商户信用统计数据
- **返回类型**：`Map<String, Object>`

**主要调用链**

- `MerchantCreditController.getCreditStatistics`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantCreditController.java:88`）
  - `MerchantCreditServiceImpl.getCreditStatistics`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantCreditServiceImpl.java:51`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantCreditServiceImpl.getCreditStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 90 行）：`return Map.of( "code", 200, "message", "success", "data", statistics );`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> statistics = merchantCreditService.getCreditStatistics();
        return Map.of(
                "code", 200,
                "message", "success",
                "data", statistics
        );
```

`MerchantCreditServiceImpl.getCreditStatistics`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantCreditServiceImpl.java:51`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantCreditServiceImpl.getCreditStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 16. `GET /api/merchant/credit/{merchantId}/logs` — 获取信用日志：获取商户信用变更日志

- **接口标识**：`GET /api/merchant/credit/{merchantId}/logs`（Controller：`MerchantCreditController.getCreditLogs`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantCreditController.java:98`；方法头行 `99`）
- **模块/用途**：`merchant`；获取信用日志：获取商户信用变更日志
- **返回类型**：`Map<String, Object>`

**主要调用链**

- `MerchantCreditController.getCreditLogs`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantCreditController.java:99`）
  - `MerchantCreditServiceImpl.getCreditLogs`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantCreditServiceImpl.java:61`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantCreditServiceImpl.getCreditLogs`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 102 行）：`return Map.of( "code", 200, "message", "success", "data", logs );`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CreditScoreLogDTO> logs = merchantCreditService.getCreditLogs(merchantId);
        return Map.of(
                "code", 200,
                "message", "success",
                "data", logs
        );
```

`MerchantCreditServiceImpl.getCreditLogs`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantCreditServiceImpl.java:61`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MerchantCreditServiceImpl.getCreditLogs），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 17. `POST /api/merchant/kyc/idcard-ocr` — 身份证 OCR 识别：上传身份证图片并识别提取信息

- **接口标识**：`POST /api/merchant/kyc/idcard-ocr`（Controller：`MerchantKYCController.idCardOCR`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantKYCController.java:39`；方法头行 `41`）
- **模块/用途**：`merchant`；身份证 OCR 识别：上传身份证图片并识别提取信息
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, String>>>`

**主要调用链**

- `MerchantKYCController.idCardOCR`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantKYCController.java:41`）
  - `MerchantKYCServiceImpl.idCardOCR`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:37`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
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
  - Controller 返回（第 47 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - 组装/转换：`MerchantKYCServiceImpl.idCardOCR` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, String> result = merchantKYCService.idCardOCR(request);
        return ResponseEntity.ok(ApiResponse.success(result));
```

`MerchantKYCServiceImpl.idCardOCR`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:37`；方法体共 13 行）：

```java
        Map<String, String> result = new HashMap<>();

        result.put("name", "张三");
        result.put("idNumber", "110101199001011234");
        result.put("gender", "男");
        result.put("nation", "汉");
        result.put("birthDate", "1990-01-01");
        result.put("address", "北京市朝阳区某某街道123号");
        result.put("idValidStart", "2020.01.01");
        result.put("idValidEnd", "2040.01.01");
        result.put("issuingAuthority", "北京市公安局朝阳分局");

        return result;
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 18. `POST /api/merchant/kyc/face-recognition` — 人脸识别比对：进行人脸照片与身份证照片比对

- **接口标识**：`POST /api/merchant/kyc/face-recognition`（Controller：`MerchantKYCController.faceRecognition`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantKYCController.java:54`；方法头行 `56`）
- **模块/用途**：`merchant`；人脸识别比对：进行人脸照片与身份证照片比对
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `MerchantKYCController.faceRecognition`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantKYCController.java:56`）
  - `MerchantKYCServiceImpl.faceRecognition`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:57`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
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
  - Controller 返回（第 62 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - 组装/转换：`MerchantKYCServiceImpl.faceRecognition` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> result = merchantKYCService.faceRecognition(request);
        return ResponseEntity.ok(ApiResponse.success(result));
```

`MerchantKYCServiceImpl.faceRecognition`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:57`；方法体共 8 行）：

```java
        Map<String, Object> result = new HashMap<>();

        result.put("similarity", 95.8);
        result.put("passed", true);
        result.put("confidence", "high");
        result.put("message", "人脸识别比对成功");

        return result;
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 19. `POST /api/merchant/kyc` — 提交 KYC 认证：提交商户实名认证申请

- **接口标识**：`POST /api/merchant/kyc`（Controller：`MerchantKYCController.submitKYC`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantKYCController.java:69`；方法头行 `71`）
- **模块/用途**：`merchant`；提交 KYC 认证：提交商户实名认证申请
- **返回类型**：`ResponseEntity<ApiResponse<MerchantKYC>>`

**主要调用链**

- `MerchantKYCController.submitKYC`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantKYCController.java:71`）
  - `MerchantKYCServiceImpl.submitKYC`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:73`）
    - `MerchantKYCMapper.insert` **[INSERT]** 表 `merchant_kyc`（来源 `src/main/java/com/petshop/merchant/lifecycle/mapper/MerchantKYCMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `merchant_kyc`（`MerchantKYCMapper.insert`，字段：status、submissionTime）
- **关联数据表**：`merchant_kyc`
- **事务边界**：
  - `MerchantKYCServiceImpl.submitKYC`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:73`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：新增 `merchant_kyc`：写入字段 [status、submissionTime]（MerchantKYCServiceImpl.submitKYC 内变量 `kyc` 的 setter）；使用 `MerchantKYCMapper.insert`。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `MerchantKYCServiceImpl.submitKYC:83` → `MerchantKYCMapper.insert` **INSERT** `merchant_kyc`；字段：status、submissionTime（MerchantKYCServiceImpl.submitKYC 内变量 `kyc` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`merchant_kyc` UNIQUE(merchant_id,kyc_type)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；数据库唯一约束：`merchant_kyc` UNIQUE(merchant_id,kyc_type)（重复插入将触发约束异常，实际库约束待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 77 行）：`return ResponseEntity.ok(ApiResponse.success("KYC 认证申请已提交", kyc));`
  - 组装/转换：`MerchantKYCServiceImpl.submitKYC` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：MerchantKYCServiceImpl.submitKYC：`BeanUtils.copyProperties(request, kyc)`
- **Controller 实现摘录**：

```java
        MerchantKYC kyc = merchantKYCService.submitKYC(request);
        return ResponseEntity.ok(ApiResponse.success("KYC 认证申请已提交", kyc));
```

`MerchantKYCServiceImpl.submitKYC`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:73`；方法体共 11 行）：

```java
                request.getMerchantId(), request.getKycType());

        MerchantKYC kyc = new MerchantKYC();
        BeanUtils.copyProperties(request, kyc);

        kyc.setStatus("pending");
        kyc.setSubmissionTime(LocalDateTime.now());

        merchantKYCMapper.insert(kyc);

        return kyc;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 20. `GET /api/merchant/kyc/{id}` — 查询认证状态：根据认证 ID 查询认证详情

- **接口标识**：`GET /api/merchant/kyc/{id}`（Controller：`MerchantKYCController.getKYCById`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantKYCController.java:84`；方法头行 `86`）
- **模块/用途**：`merchant`；查询认证状态：根据认证 ID 查询认证详情
- **返回类型**：`ResponseEntity<ApiResponse<MerchantKYCDTO>>`

**主要调用链**

- `MerchantKYCController.getKYCById`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantKYCController.java:86`）
  - `MerchantKYCServiceImpl.getKYCById`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:90`）
    - `MerchantKYCMapper.selectById` **[READ]** 表 `merchant_kyc`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/merchant/lifecycle/mapper/MerchantKYCMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantKYCServiceImpl.convertToDTO`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:174`）
      - `MerchantKYCServiceImpl.getStatusText`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:199`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_kyc`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantKYCMapper.selectById` 查 `merchant_kyc`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `kyc == null` 时 → `throw new RuntimeException("KYC 认证记录不存在")`（MerchantKYCServiceImpl.getKYCById:94）。
  - 处理分支规则：当 `kyc.getIdCardNumber() != null && kyc.getIdCardNumber().length() >= 10` 时 → `dto.setIdCardNumber(idCard.substring(0, 4) + "********" + idCard.substring(idCard.length() - 4))`（MerchantKYCServiceImpl.convertToDTO:180）；当 `kyc.getBankAccount() != null && kyc.getBankAccount().length() >= 8` 时 → `String bankAccount = kyc.getBankAccount(); dto.setBankAccount("****" + bankAccount.substring(bankAccount.length() - 4))`（MerchantKYCServiceImpl.convertToDTO:185）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantKYCServiceImpl.getKYCById:94` `kyc == null` → `throw new RuntimeException("KYC 认证记录不存在")`
  - [分支] `MerchantKYCServiceImpl.convertToDTO:180` `kyc.getIdCardNumber() != null && kyc.getIdCardNumber().length() >= 10` → `dto.setIdCardNumber(idCard.substring(0, 4) + "********" + idCard.substring(idCard.length() - 4))`
  - [分支] `MerchantKYCServiceImpl.convertToDTO:185` `kyc.getBankAccount() != null && kyc.getBankAccount().length() >= 8` → `String bankAccount = kyc.getBankAccount(); dto.setBankAccount("****" + bankAccount.substring(bankAccount.length() - 4))`
  - [分支] `MerchantKYCServiceImpl.getStatusText:200` `switch (status)` → `按 case 分支处理（详见实现摘录）`
- **异常触发条件**：
  - `MerchantKYCServiceImpl.getKYCById:95` 抛出 `RuntimeException`：`throw new RuntimeException("KYC 认证记录不存在")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 92 行）：`return ResponseEntity.ok(ApiResponse.success(dto));`
  - 组装/转换：`MerchantKYCServiceImpl.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：MerchantKYCServiceImpl.convertToDTO：`BeanUtils.copyProperties(kyc, dto)`
- **Controller 实现摘录**：

```java
        MerchantKYCDTO dto = merchantKYCService.getKYCById(id);
        return ResponseEntity.ok(ApiResponse.success(dto));
```

`MerchantKYCServiceImpl.getKYCById`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:90`；方法体共 6 行）：

```java
        MerchantKYC kyc = merchantKYCMapper.selectById(id);
        if (kyc == null) {
            throw new RuntimeException("KYC 认证记录不存在");
        }

        return convertToDTO(kyc);
```

`MerchantKYCServiceImpl.convertToDTO`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:174`；方法体共 16 行）：

```java
        MerchantKYCDTO dto = new MerchantKYCDTO();
        BeanUtils.copyProperties(kyc, dto);

        dto.setStatusText(getStatusText(kyc.getStatus()));

        if (kyc.getIdCardNumber() != null && kyc.getIdCardNumber().length() >= 10) {
            String idCard = kyc.getIdCardNumber();
            dto.setIdCardNumber(idCard.substring(0, 4) + "********" + idCard.substring(idCard.length() - 4));
        }

        if (kyc.getBankAccount() != null && kyc.getBankAccount().length() >= 8) {
            String bankAccount = kyc.getBankAccount();
            dto.setBankAccount("****" + bankAccount.substring(bankAccount.length() - 4));
        }

        return dto;
```

`MerchantKYCServiceImpl.getStatusText`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:199`；方法体共 10 行）：

```java
        switch (status) {
            case "pending":
                return "待审核";
            case "approved":
                return "已通过";
            case "rejected":
                return "已拒绝";
            default:
                return "未知";
        }
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 21. `GET /api/merchant/kyc/merchant/{merchantId}` — 根据商户 ID 查询认证：查询指定商户的所有认证记录

- **接口标识**：`GET /api/merchant/kyc/merchant/{merchantId}`（Controller：`MerchantKYCController.getKYCByMerchantId`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantKYCController.java:99`；方法头行 `101`）
- **模块/用途**：`merchant`；根据商户 ID 查询认证：查询指定商户的所有认证记录
- **返回类型**：`ResponseEntity<ApiResponse<List<MerchantKYCDTO>>>`

**主要调用链**

- `MerchantKYCController.getKYCByMerchantId`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantKYCController.java:101`）
  - `MerchantKYCServiceImpl.getKYCByMerchantId`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:102`）
    - `MerchantKYCMapper.selectList` **[READ]** 表 `merchant_kyc`；条件：`Wrapper/条件对象：queryWrapper`（来源 `src/main/java/com/petshop/merchant/lifecycle/mapper/MerchantKYCMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantKYCServiceImpl.convertToDTO`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:174`）
      - `MerchantKYCServiceImpl.getStatusText`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:199`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_kyc`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantKYCMapper.selectList` 查 `merchant_kyc`：Wrapper/条件对象：queryWrapper；Wrapper: queryWrapper..eq(MerchantKYC::getMerchantId, merchantId)。
  - 处理分支规则：当 `kyc.getIdCardNumber() != null && kyc.getIdCardNumber().length() >= 10` 时 → `dto.setIdCardNumber(idCard.substring(0, 4) + "********" + idCard.substring(idCard.length() - 4))`（MerchantKYCServiceImpl.convertToDTO:180）；当 `kyc.getBankAccount() != null && kyc.getBankAccount().length() >= 8` 时 → `String bankAccount = kyc.getBankAccount(); dto.setBankAccount("****" + bankAccount.substring(bankAccount.length() - 4))`（MerchantKYCServiceImpl.convertToDTO:185）。
- **关键分支条件**：
  - [分支] `MerchantKYCServiceImpl.convertToDTO:180` `kyc.getIdCardNumber() != null && kyc.getIdCardNumber().length() >= 10` → `dto.setIdCardNumber(idCard.substring(0, 4) + "********" + idCard.substring(idCard.length() - 4))`
  - [分支] `MerchantKYCServiceImpl.convertToDTO:185` `kyc.getBankAccount() != null && kyc.getBankAccount().length() >= 8` → `String bankAccount = kyc.getBankAccount(); dto.setBankAccount("****" + bankAccount.substring(bankAccount.length() - 4))`
  - [分支] `MerchantKYCServiceImpl.getStatusText:200` `switch (status)` → `按 case 分支处理（详见实现摘录）`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 107 行）：`return ResponseEntity.ok(ApiResponse.success(list));`
  - 组装/转换：`MerchantKYCServiceImpl.getKYCByMerchantId` 存在集合/流式/属性拷贝聚合；`MerchantKYCServiceImpl.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：MerchantKYCServiceImpl.convertToDTO：`BeanUtils.copyProperties(kyc, dto)`
- **Controller 实现摘录**：

```java
        List<MerchantKYCDTO> list = merchantKYCService.getKYCByMerchantId(merchantId);
        return ResponseEntity.ok(ApiResponse.success(list));
```

`MerchantKYCServiceImpl.getKYCByMerchantId`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:102`；方法体共 9 行）：

```java
        LambdaQueryWrapper<MerchantKYC> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(MerchantKYC::getMerchantId, merchantId)
                    .orderByDesc(MerchantKYC::getCreatedTime);

        List<MerchantKYC> kycList = merchantKYCMapper.selectList(queryWrapper);

        return kycList.stream()
                      .map(this::convertToDTO)
                      .collect(Collectors.toList());
```

`MerchantKYCServiceImpl.convertToDTO`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:174`；方法体共 16 行）：

```java
        MerchantKYCDTO dto = new MerchantKYCDTO();
        BeanUtils.copyProperties(kyc, dto);

        dto.setStatusText(getStatusText(kyc.getStatus()));

        if (kyc.getIdCardNumber() != null && kyc.getIdCardNumber().length() >= 10) {
            String idCard = kyc.getIdCardNumber();
            dto.setIdCardNumber(idCard.substring(0, 4) + "********" + idCard.substring(idCard.length() - 4));
        }

        if (kyc.getBankAccount() != null && kyc.getBankAccount().length() >= 8) {
            String bankAccount = kyc.getBankAccount();
            dto.setBankAccount("****" + bankAccount.substring(bankAccount.length() - 4));
        }

        return dto;
```

`MerchantKYCServiceImpl.getStatusText`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:199`；方法体共 10 行）：

```java
        switch (status) {
            case "pending":
                return "待审核";
            case "approved":
                return "已通过";
            case "rejected":
                return "已拒绝";
            default:
                return "未知";
        }
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 22. `PUT /api/merchant/kyc/{id}/review` — 审核认证：管理端审核 KYC 认证申请

- **接口标识**：`PUT /api/merchant/kyc/{id}/review`（Controller：`MerchantKYCController.reviewKYC`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantKYCController.java:114`；方法头行 `116`）
- **模块/用途**：`merchant`；审核认证：管理端审核 KYC 认证申请
- **返回类型**：`ResponseEntity<ApiResponse<MerchantKYCDTO>>`

**主要调用链**

- `MerchantKYCController.reviewKYC`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantKYCController.java:116`）
  - `MerchantKYCServiceImpl.reviewKYC`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:118`）
    - `MerchantKYCMapper.selectById` **[READ]** 表 `merchant_kyc`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/merchant/lifecycle/mapper/MerchantKYCMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantKYCMapper.updateById` **[UPDATE]** 表 `merchant_kyc`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/merchant/lifecycle/mapper/MerchantKYCMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantKYCServiceImpl.convertToDTO`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:174`）
      - `MerchantKYCServiceImpl.getStatusText`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:199`）

- **可能产生的副作用**：`UPDATE` `merchant_kyc`（`MerchantKYCMapper.updateById`，字段：status、reviewTime、reviewerId、reviewComment、rejectionReason）
- **关联数据表**：`merchant_kyc`
- **事务边界**：
  - `MerchantKYCServiceImpl.reviewKYC`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:118`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `merchant_kyc`：可写字段/赋值 [status、reviewTime、reviewerId、reviewComment、rejectionReason]（MerchantKYCServiceImpl.reviewKYC 内变量 `kyc` 的 setter）；`MerchantKYCMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `kyc == null` 时 → `throw new RuntimeException("KYC 认证记录不存在")`（MerchantKYCServiceImpl.reviewKYC:122）。
  - 处理分支规则：当 `"rejected".equals(request.getStatus())` 时 → `kyc.setRejectionReason(request.getRejectionReason())`（MerchantKYCServiceImpl.reviewKYC:131）；当 `kyc.getIdCardNumber() != null && kyc.getIdCardNumber().length() >= 10` 时 → `dto.setIdCardNumber(idCard.substring(0, 4) + "********" + idCard.substring(idCard.length() - 4))`（MerchantKYCServiceImpl.convertToDTO:180）；当 `kyc.getBankAccount() != null && kyc.getBankAccount().length() >= 8` 时 → `String bankAccount = kyc.getBankAccount(); dto.setBankAccount("****" + bankAccount.substring(bankAccount.length() - 4))`（MerchantKYCServiceImpl.convertToDTO:185）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantKYCServiceImpl.reviewKYC:122` `kyc == null` → `throw new RuntimeException("KYC 认证记录不存在")`
  - [分支] `MerchantKYCServiceImpl.reviewKYC:131` `"rejected".equals(request.getStatus())` → `kyc.setRejectionReason(request.getRejectionReason())`
  - [分支] `MerchantKYCServiceImpl.convertToDTO:180` `kyc.getIdCardNumber() != null && kyc.getIdCardNumber().length() >= 10` → `dto.setIdCardNumber(idCard.substring(0, 4) + "********" + idCard.substring(idCard.length() - 4))`
  - [分支] `MerchantKYCServiceImpl.convertToDTO:185` `kyc.getBankAccount() != null && kyc.getBankAccount().length() >= 8` → `String bankAccount = kyc.getBankAccount(); dto.setBankAccount("****" + bankAccount.substring(bankAccount.length() - 4))`
  - [分支] `MerchantKYCServiceImpl.getStatusText:200` `switch (status)` → `按 case 分支处理（详见实现摘录）`
- **异常触发条件**：
  - `MerchantKYCServiceImpl.reviewKYC:123` 抛出 `RuntimeException`：`throw new RuntimeException("KYC 认证记录不存在")`
- **数据修改及副作用明细**：
  - `MerchantKYCServiceImpl.reviewKYC:135` → `MerchantKYCMapper.updateById` **UPDATE** `merchant_kyc`；字段：status、reviewTime、reviewerId、reviewComment、rejectionReason（MerchantKYCServiceImpl.reviewKYC 内变量 `kyc` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`MerchantKYCMapper.selectById`→`merchant_kyc`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`merchant_kyc` UNIQUE(merchant_id,kyc_type)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`merchant_kyc` 先读后写（`MerchantKYCMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 124 行）：`return ResponseEntity.ok(ApiResponse.success("审核完成", dto));`
  - 组装/转换：`MerchantKYCServiceImpl.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：MerchantKYCServiceImpl.convertToDTO：`BeanUtils.copyProperties(kyc, dto)`
- **Controller 实现摘录**：

```java
        MerchantKYCDTO dto = merchantKYCService.reviewKYC(id, request);
        return ResponseEntity.ok(ApiResponse.success("审核完成", dto));
```

`MerchantKYCServiceImpl.reviewKYC`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:118`；方法体共 17 行）：

```java
        MerchantKYC kyc = merchantKYCMapper.selectById(id);
        if (kyc == null) {
            throw new RuntimeException("KYC 认证记录不存在");
        }

        kyc.setStatus(request.getStatus());
        kyc.setReviewTime(LocalDateTime.now());
        kyc.setReviewerId(1);
        kyc.setReviewComment(request.getReviewComment());

        if ("rejected".equals(request.getStatus())) {
            kyc.setRejectionReason(request.getRejectionReason());
        }

        merchantKYCMapper.updateById(kyc);

    // …（已截断，共 17 行，其余见源码）
```

`MerchantKYCServiceImpl.convertToDTO`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:174`；方法体共 16 行）：

```java
        MerchantKYCDTO dto = new MerchantKYCDTO();
        BeanUtils.copyProperties(kyc, dto);

        dto.setStatusText(getStatusText(kyc.getStatus()));

        if (kyc.getIdCardNumber() != null && kyc.getIdCardNumber().length() >= 10) {
            String idCard = kyc.getIdCardNumber();
            dto.setIdCardNumber(idCard.substring(0, 4) + "********" + idCard.substring(idCard.length() - 4));
        }

        if (kyc.getBankAccount() != null && kyc.getBankAccount().length() >= 8) {
            String bankAccount = kyc.getBankAccount();
            dto.setBankAccount("****" + bankAccount.substring(bankAccount.length() - 4));
        }

        return dto;
```

`MerchantKYCServiceImpl.getStatusText`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:199`；方法体共 10 行）：

```java
        switch (status) {
            case "pending":
                return "待审核";
            case "approved":
                return "已通过";
            case "rejected":
                return "已拒绝";
            default:
                return "未知";
        }
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 23. `GET /api/merchant/kyc/list` — 认证列表：分页查询 KYC 认证列表

- **接口标识**：`GET /api/merchant/kyc/list`（Controller：`MerchantKYCController.getKYCList`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantKYCController.java:131`；方法头行 `133`）
- **模块/用途**：`merchant`；认证列表：分页查询 KYC 认证列表
- **返回类型**：`ResponseEntity<ApiResponse<Page<MerchantKYCDTO>>>`

**主要调用链**

- `MerchantKYCController.getKYCList`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantKYCController.java:133`）
  - `MerchantKYCServiceImpl.getKYCList`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:142`）
    - `MerchantKYCMapper.selectPage` **[READ]** 表 `merchant_kyc`；条件：`Wrapper/条件对象：page, queryWrapper`（来源 `src/main/java/com/petshop/merchant/lifecycle/mapper/MerchantKYCMapper.java:0`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantKYCServiceImpl.convertToDTO`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:174`）
      - `MerchantKYCServiceImpl.getStatusText`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:199`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_kyc`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantKYCMapper.selectPage` 查 `merchant_kyc`：Wrapper/条件对象：page, queryWrapper；Wrapper: queryWrapper..eq(MerchantKYC::getStatus, status)；queryWrapper..eq(MerchantKYC::getKycType, kycType)；queryWrapper..orderByDesc(Me…。
  - 处理分支规则：当 `kyc.getIdCardNumber() != null && kyc.getIdCardNumber().length() >= 10` 时 → `dto.setIdCardNumber(idCard.substring(0, 4) + "********" + idCard.substring(idCard.length() - 4))`（MerchantKYCServiceImpl.convertToDTO:180）；当 `kyc.getBankAccount() != null && kyc.getBankAccount().length() >= 8` 时 → `String bankAccount = kyc.getBankAccount(); dto.setBankAccount("****" + bankAccount.substring(bankAccount.length() - 4))`（MerchantKYCServiceImpl.convertToDTO:185）。
- **关键分支条件**：
  - [分支] `MerchantKYCServiceImpl.getKYCList:149` `status != null && !status.isEmpty()` → `queryWrapper.eq(MerchantKYC::getStatus, status)`
  - [分支] `MerchantKYCServiceImpl.getKYCList:152` `kycType != null && !kycType.isEmpty()` → `queryWrapper.eq(MerchantKYC::getKycType, kycType)`
  - [分支] `MerchantKYCServiceImpl.convertToDTO:180` `kyc.getIdCardNumber() != null && kyc.getIdCardNumber().length() >= 10` → `dto.setIdCardNumber(idCard.substring(0, 4) + "********" + idCard.substring(idCard.length() - 4))`
  - [分支] `MerchantKYCServiceImpl.convertToDTO:185` `kyc.getBankAccount() != null && kyc.getBankAccount().length() >= 8` → `String bankAccount = kyc.getBankAccount(); dto.setBankAccount("****" + bankAccount.substring(bankAccount.length() - 4))`
  - [分支] `MerchantKYCServiceImpl.getStatusText:200` `switch (status)` → `按 case 分支处理（详见实现摘录）`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 145 行）：`return ResponseEntity.ok(ApiResponse.success(page));`
  - 组装/转换：`MerchantKYCServiceImpl.getKYCList` 存在集合/流式/属性拷贝聚合；`MerchantKYCServiceImpl.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：MerchantKYCServiceImpl.convertToDTO：`BeanUtils.copyProperties(kyc, dto)`
- **Controller 实现摘录**：

```java
        Page<MerchantKYCDTO> page = merchantKYCService.getKYCList(pageNum, pageSize, status, kycType);
        return ResponseEntity.ok(ApiResponse.success(page));
```

`MerchantKYCServiceImpl.getKYCList`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:142`；方法体共 21 行）：

```java
                pageNum, pageSize, status, kycType);

        Page<MerchantKYC> page = new Page<>(pageNum, pageSize);

        LambdaQueryWrapper<MerchantKYC> queryWrapper = new LambdaQueryWrapper<>();
        if (status != null && !status.isEmpty()) {
            queryWrapper.eq(MerchantKYC::getStatus, status);
        }
        if (kycType != null && !kycType.isEmpty()) {
            queryWrapper.eq(MerchantKYC::getKycType, kycType);
        }
        queryWrapper.orderByDesc(MerchantKYC::getCreatedTime);

        Page<MerchantKYC> kycPage = merchantKYCMapper.selectPage(page, queryWrapper);

        Page<MerchantKYCDTO> dtoPage = new Page<>(pageNum, pageSize, kycPage.getTotal());
    // …（已截断，共 21 行，其余见源码）
```

`MerchantKYCServiceImpl.convertToDTO`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:174`；方法体共 16 行）：

```java
        MerchantKYCDTO dto = new MerchantKYCDTO();
        BeanUtils.copyProperties(kyc, dto);

        dto.setStatusText(getStatusText(kyc.getStatus()));

        if (kyc.getIdCardNumber() != null && kyc.getIdCardNumber().length() >= 10) {
            String idCard = kyc.getIdCardNumber();
            dto.setIdCardNumber(idCard.substring(0, 4) + "********" + idCard.substring(idCard.length() - 4));
        }

        if (kyc.getBankAccount() != null && kyc.getBankAccount().length() >= 8) {
            String bankAccount = kyc.getBankAccount();
            dto.setBankAccount("****" + bankAccount.substring(bankAccount.length() - 4));
        }

        return dto;
```

`MerchantKYCServiceImpl.getStatusText`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantKYCServiceImpl.java:199`；方法体共 10 行）：

```java
        switch (status) {
            case "pending":
                return "待审核";
            case "approved":
                return "已通过";
            case "rejected":
                return "已拒绝";
            default:
                return "未知";
        }
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 24. `POST /api/merchant/qualification/upload` — 上传资质文件：商户上传资质文件，返回资质ID

- **接口标识**：`POST /api/merchant/qualification/upload`（Controller：`MerchantQualificationController.uploadQualification`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantQualificationController.java:37`；方法头行 `39`）
- **模块/用途**：`merchant`；上传资质文件：商户上传资质文件，返回资质ID
- **返回类型**：`ApiResponse<MerchantQualificationDTO>`

**主要调用链**

- `MerchantQualificationController.uploadQualification`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantQualificationController.java:39`）
  - `MerchantQualificationServiceImpl.uploadQualification`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantQualificationServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantQualificationServiceImpl.uploadQualification`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 46 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        MerchantQualificationDTO result = merchantQualificationService.uploadQualification(merchantId, fileUrl, qualificationType);
        return ApiResponse.success(result);
```

`MerchantQualificationServiceImpl.uploadQualification`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantQualificationServiceImpl.java:20`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：MerchantQualificationController.uploadQualification:45 接收者 merchantQualificationService 静态匹配到多个实现类：MerchantQualificationServiceImpl, MerchantQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（MerchantQualificationServiceImpl.uploadQualification），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 25. `POST /api/merchant/qualification/ocr` — OCR识别：对资质文件进行OCR识别，自动提取信息

- **接口标识**：`POST /api/merchant/qualification/ocr`（Controller：`MerchantQualificationController.ocrRecognition`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantQualificationController.java:52`；方法头行 `54`）
- **模块/用途**：`merchant`；OCR识别：对资质文件进行OCR识别，自动提取信息
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `MerchantQualificationController.ocrRecognition`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantQualificationController.java:54`）
  - `MerchantQualificationServiceImpl.ocrRecognition`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantQualificationServiceImpl.java:25`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantQualificationServiceImpl.ocrRecognition`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 59 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        String result = merchantQualificationService.ocrRecognition(qualificationId);
        return ApiResponse.success(result);
```

`MerchantQualificationServiceImpl.ocrRecognition`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantQualificationServiceImpl.java:25`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：MerchantQualificationController.ocrRecognition:58 接收者 merchantQualificationService 静态匹配到多个实现类：MerchantQualificationServiceImpl, MerchantQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（MerchantQualificationServiceImpl.ocrRecognition），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 26. `POST /api/merchant/qualification` — 提交资质：商户提交资质信息进行审核

- **接口标识**：`POST /api/merchant/qualification`（Controller：`MerchantQualificationController.submitQualification`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantQualificationController.java:65`；方法头行 `67`）
- **模块/用途**：`merchant`；提交资质：商户提交资质信息进行审核
- **返回类型**：`ApiResponse<MerchantQualificationDTO>`

**主要调用链**

- `MerchantQualificationController.submitQualification`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantQualificationController.java:67`）
  - `MerchantQualificationServiceImpl.submitQualification`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantQualificationServiceImpl.java:30`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantQualificationServiceImpl.submitQualification`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；request: @Validated。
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
  - Controller 返回（第 72 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        MerchantQualificationDTO result = merchantQualificationService.submitQualification(request);
        return ApiResponse.success(result);
```

`MerchantQualificationServiceImpl.submitQualification`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantQualificationServiceImpl.java:30`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：MerchantQualificationController.submitQualification:71 接收者 merchantQualificationService 静态匹配到多个实现类：MerchantQualificationServiceImpl, MerchantQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（MerchantQualificationServiceImpl.submitQualification），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 27. `GET /api/merchant/qualification/{id}` — 查询资质：根据ID查询资质详情

- **接口标识**：`GET /api/merchant/qualification/{id}`（Controller：`MerchantQualificationController.getQualification`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantQualificationController.java:78`；方法头行 `80`）
- **模块/用途**：`merchant`；查询资质：根据ID查询资质详情
- **返回类型**：`ApiResponse<MerchantQualificationDTO>`

**主要调用链**

- `MerchantQualificationController.getQualification`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantQualificationController.java:80`）
  - `MerchantQualificationServiceImpl.getQualificationById`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantQualificationServiceImpl.java:50`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantQualificationServiceImpl.getQualificationById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 85 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        MerchantQualificationDTO result = merchantQualificationService.getQualificationById(id);
        return ApiResponse.success(result);
```

`MerchantQualificationServiceImpl.getQualificationById`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantQualificationServiceImpl.java:50`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：MerchantQualificationController.getQualification:84 接收者 merchantQualificationService 静态匹配到多个实现类：MerchantQualificationServiceImpl, MerchantQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（MerchantQualificationServiceImpl.getQualificationById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 28. `PUT /api/merchant/qualification/{id}/review` — 审核资质：管理员审核商户资质

- **接口标识**：`PUT /api/merchant/qualification/{id}/review`（Controller：`MerchantQualificationController.reviewQualification`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantQualificationController.java:91`；方法头行 `93`）
- **模块/用途**：`merchant`；审核资质：管理员审核商户资质
- **返回类型**：`ApiResponse<MerchantQualificationDTO>`

**主要调用链**

- `MerchantQualificationController.reviewQualification`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantQualificationController.java:93`）
  - `MerchantQualificationServiceImpl.reviewQualification`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantQualificationServiceImpl.java:35`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantQualificationServiceImpl.reviewQualification`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；request: @Validated。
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
  - Controller 返回（第 100 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        request.setId(id);
        MerchantQualificationDTO result = merchantQualificationService.reviewQualification(request);
        return ApiResponse.success(result);
```

`MerchantQualificationServiceImpl.reviewQualification`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantQualificationServiceImpl.java:35`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：MerchantQualificationController.reviewQualification:99 接收者 merchantQualificationService 静态匹配到多个实现类：MerchantQualificationServiceImpl, MerchantQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（MerchantQualificationServiceImpl.reviewQualification），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 29. `GET /api/merchant/qualification/list` — 资质列表：获取商户资质列表

- **接口标识**：`GET /api/merchant/qualification/list`（Controller：`MerchantQualificationController.getQualificationList`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantQualificationController.java:106`；方法头行 `108`）
- **模块/用途**：`merchant`；资质列表：获取商户资质列表
- **返回类型**：`ApiResponse<List<MerchantQualificationDTO>>`

**主要调用链**

- `MerchantQualificationController.getQualificationList`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantQualificationController.java:108`）
  - `MerchantQualificationServiceImpl.getQualificationList`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantQualificationServiceImpl.java:40`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantQualificationServiceImpl.getQualificationList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 114 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<MerchantQualificationDTO> result = merchantQualificationService.getQualificationList(merchantId, status);
        return ApiResponse.success(result);
```

`MerchantQualificationServiceImpl.getQualificationList`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantQualificationServiceImpl.java:40`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：MerchantQualificationController.getQualificationList:113 接收者 merchantQualificationService 静态匹配到多个实现类：MerchantQualificationServiceImpl, MerchantQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（MerchantQualificationServiceImpl.getQualificationList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 30. `GET /api/merchant/qualification/expiring` — 即将到期资质：获取即将到期的资质列表

- **接口标识**：`GET /api/merchant/qualification/expiring`（Controller：`MerchantQualificationController.getExpiringQualifications`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantQualificationController.java:120`；方法头行 `122`）
- **模块/用途**：`merchant`；即将到期资质：获取即将到期的资质列表
- **返回类型**：`ApiResponse<List<MerchantQualificationDTO>>`

**主要调用链**

- `MerchantQualificationController.getExpiringQualifications`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantQualificationController.java:122`）
  - `MerchantQualificationServiceImpl.getExpiringQualifications`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantQualificationServiceImpl.java:45`）
  - `MerchantQualificationServiceImpl.getExpiringQualifications`（`src/main/java/com/petshop/service/risk/impl/MerchantQualificationServiceImpl.java:58`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`MerchantQualificationController.getExpiringQualifications` → `MerchantQualificationServiceImpl.getExpiringQualifications` [风控]（MerchantQualificationController:126）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MerchantQualificationServiceImpl.getExpiringQualifications`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 127 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<MerchantQualificationDTO> result = merchantQualificationService.getExpiringQualifications(days);
        return ApiResponse.success(result);
```

`MerchantQualificationServiceImpl.getExpiringQualifications`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantQualificationServiceImpl.java:45`；方法体共 1 行）：

```java
        return List.of();
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：MerchantQualificationController.getExpiringQualifications:126 接收者 merchantQualificationService 静态匹配到多个实现类：MerchantQualificationServiceImpl, MerchantQualificationServiceImpl；已全部展开，运行时选择待确认；MerchantQualificationController.getExpiringQualifications:126 接收者 merchantQu…
  - 调用链服务方法为占位/桩实现（MerchantQualificationServiceImpl.getExpiringQualifications），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 31. `GET /api/merchant/tier/{merchantId}` — 查询商户分层：根据商户 ID 查询商户的分层等级和权益信息

- **接口标识**：`GET /api/merchant/tier/{merchantId}`（Controller：`MerchantTierController.getTierByMerchantId`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantTierController.java:38`；方法头行 `39`）
- **模块/用途**：`merchant`；查询商户分层：根据商户 ID 查询商户的分层等级和权益信息
- **返回类型**：`Map<String, Object>`

**主要调用链**

- `MerchantTierController.getTierByMerchantId`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantTierController.java:39`）
  - `MerchantTierServiceImpl.getTierByMerchantId`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:46`）
    - `MerchantTierMapper.selectByMerchantId` **[READ]** 表 `merchant_tier_info`；条件：`WHERE merchant_id = #{merchantId} ORDER BY created_time DESC LIMIT 1`（来源 `src/main/java/com/petshop/merchant/lifecycle/mapper/MerchantTierMapper.java:30`）；SQL 来源：src/main/java/com/petshop/merchant/lifecycle/mapper/MerchantTierMapper.java:30 (@Select)
    - `MerchantTierServiceImpl.convertToDTO`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:415`）
    - `TierBenefitsMapper.selectByTierLevel` **[READ]** 表 `tier_benefits`；条件：`WHERE tier_level = #{tierLevel} AND is_active = 1 ORDER BY sort_order ASC`（来源 `src/main/java/com/petshop/merchant/lifecycle/mapper/TierBenefitsMapper.java:29`）；SQL 来源：src/main/java/com/petshop/merchant/lifecycle/mapper/TierBenefitsMapper.java:29 (@Select)
    - `MerchantTierServiceImpl.convertBenefitToDTO`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:427`）
      - `MerchantTierServiceImpl.getBenefitTypeName`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:460`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_tier_info`、`tier_benefits`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantTierMapper.selectByMerchantId` 查 `merchant_tier_info`：WHERE merchant_id = #{merchantId} ORDER BY created_time DESC LIMIT 1；`TierBenefitsMapper.selectByTierLevel` 查 `tier_benefits`：WHERE tier_level = #{tierLevel} AND is_active = 1 ORDER BY sort_order ASC。
  - 处理分支规则：当 `benefits != null && !benefits.isEmpty()` 时 → `dto.setBenefits(benefitDTOs)`（MerchantTierServiceImpl.getTierByMerchantId:57）；当 `tierLevel != null` 时 → `dto.setTierLevelName(tierLevel.getDescription())`（MerchantTierServiceImpl.convertToDTO:420）；当 `tierLevel != null` 时 → `dto.setTierLevelName(tierLevel.getDescription())`（MerchantTierServiceImpl.convertBenefitToDTO:432）。
- **关键分支条件**：
  - [分支] `MerchantTierServiceImpl.getTierByMerchantId:50` `tier == null` → `return null`
  - [分支] `MerchantTierServiceImpl.getTierByMerchantId:57` `benefits != null && !benefits.isEmpty()` → `dto.setBenefits(benefitDTOs)`
  - [分支] `MerchantTierServiceImpl.convertToDTO:420` `tierLevel != null` → `dto.setTierLevelName(tierLevel.getDescription())`
  - [分支] `MerchantTierServiceImpl.convertBenefitToDTO:432` `tierLevel != null` → `dto.setTierLevelName(tierLevel.getDescription())`
  - [分支] `MerchantTierServiceImpl.getBenefitTypeName:461` `benefitType == null` → `return null`
  - [分支] `MerchantTierServiceImpl.getBenefitTypeName:464` `switch (benefitType)` → `按 case 分支处理（详见实现摘录）`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 42 行）：`return Map.of( "code", 200, "message", "success", "data", tier );`
  - 组装/转换：`MerchantTierServiceImpl.getTierByMerchantId` 存在集合/流式/属性拷贝聚合；`MerchantTierServiceImpl.convertToDTO` 存在集合/流式/属性拷贝聚合；`MerchantTierServiceImpl.convertBenefitToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：MerchantTierServiceImpl.convertToDTO：`BeanUtils.copyProperties(entity, dto)`；MerchantTierServiceImpl.convertBenefitToDTO：`BeanUtils.copyProperties(entity, dto)`
- **Controller 实现摘录**：

```java
        MerchantTierDTO tier = merchantTierService.getTierByMerchantId(merchantId);
        return Map.of(
                "code", 200,
                "message", "success",
                "data", tier
        );
```

`MerchantTierServiceImpl.getTierByMerchantId`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:46`；方法体共 16 行）：

```java
        MerchantTier tier = baseMapper.selectByMerchantId(merchantId);
        if (tier == null) {
            return null;
        }

        MerchantTierDTO dto = convertToDTO(tier);

        List<TierBenefits> benefits = tierBenefitsMapper.selectByTierLevel(tier.getTierLevel());
        if (benefits != null && !benefits.isEmpty()) {
            List<TierBenefitsDTO> benefitDTOs = benefits.stream()
                    .map(this::convertBenefitToDTO)
                    .collect(Collectors.toList());
            dto.setBenefits(benefitDTOs);
        }

        return dto;
```

`MerchantTierServiceImpl.convertToDTO`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:415`；方法体共 9 行）：

```java
        MerchantTierDTO dto = new MerchantTierDTO();
        BeanUtils.copyProperties(entity, dto);

        TierLevel tierLevel = TierLevel.getByCode(entity.getTierLevel());
        if (tierLevel != null) {
            dto.setTierLevelName(tierLevel.getDescription());
        }

        return dto;
```

`MerchantTierServiceImpl.convertBenefitToDTO`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:427`；方法体共 11 行）：

```java
        TierBenefitsDTO dto = new TierBenefitsDTO();
        BeanUtils.copyProperties(entity, dto);

        TierLevel tierLevel = TierLevel.getByCode(entity.getTierLevel());
        if (tierLevel != null) {
            dto.setTierLevelName(tierLevel.getDescription());
        }

        dto.setBenefitTypeName(getBenefitTypeName(entity.getBenefitType()));

        return dto;
```

`MerchantTierServiceImpl.getBenefitTypeName`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:460`；方法体共 12 行）：

```java
        if (benefitType == null) {
            return null;
        }
        return switch (benefitType) {
            case "TRAFFIC_BOOST" -> "流量倾斜";
            case "COMMISSION_DISCOUNT" -> "佣金折扣";
            case "PRIORITY_SUPPORT" -> "优先客服";
            case "ACTIVITY_PRIORITY" -> "活动优先参与";
            case "EXCLUSIVE_SERVICE" -> "专属服务";
            case "PROMOTION_BONUS" -> "推广加成";
            default -> benefitType;
        };
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 32. `GET /api/merchant/tier/benefits` — 获取分层权益：根据分层等级获取对应的权益列表

- **接口标识**：`GET /api/merchant/tier/benefits`（Controller：`MerchantTierController.getTierBenefits`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantTierController.java:50`；方法头行 `51`）
- **模块/用途**：`merchant`；获取分层权益：根据分层等级获取对应的权益列表
- **返回类型**：`Map<String, Object>`

**主要调用链**

- `MerchantTierController.getTierBenefits`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantTierController.java:51`）
  - `MerchantTierServiceImpl.getTierBenefits`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:177`）
    - `TierBenefitsMapper.selectByTierLevel` **[READ]** 表 `tier_benefits`；条件：`WHERE tier_level = #{tierLevel} AND is_active = 1 ORDER BY sort_order ASC`（来源 `src/main/java/com/petshop/merchant/lifecycle/mapper/TierBenefitsMapper.java:29`）；SQL 来源：src/main/java/com/petshop/merchant/lifecycle/mapper/TierBenefitsMapper.java:29 (@Select)
    - `MerchantTierServiceImpl.convertBenefitToDTO`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:427`）
      - `MerchantTierServiceImpl.getBenefitTypeName`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:460`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`tier_benefits`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`TierBenefitsMapper.selectByTierLevel` 查 `tier_benefits`：WHERE tier_level = #{tierLevel} AND is_active = 1 ORDER BY sort_order ASC。
  - 处理分支规则：当 `tierLevel != null` 时 → `dto.setTierLevelName(tierLevel.getDescription())`（MerchantTierServiceImpl.convertBenefitToDTO:432）。
- **关键分支条件**：
  - [分支] `MerchantTierServiceImpl.convertBenefitToDTO:432` `tierLevel != null` → `dto.setTierLevelName(tierLevel.getDescription())`
  - [分支] `MerchantTierServiceImpl.getBenefitTypeName:461` `benefitType == null` → `return null`
  - [分支] `MerchantTierServiceImpl.getBenefitTypeName:464` `switch (benefitType)` → `按 case 分支处理（详见实现摘录）`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 54 行）：`return Map.of( "code", 200, "message", "success", "data", benefits );`
  - 组装/转换：`MerchantTierServiceImpl.getTierBenefits` 存在集合/流式/属性拷贝聚合；`MerchantTierServiceImpl.convertBenefitToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：MerchantTierServiceImpl.convertBenefitToDTO：`BeanUtils.copyProperties(entity, dto)`
- **Controller 实现摘录**：

```java
        List<TierBenefitsDTO> benefits = merchantTierService.getTierBenefits(tierLevel);
        return Map.of(
                "code", 200,
                "message", "success",
                "data", benefits
        );
```

`MerchantTierServiceImpl.getTierBenefits`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:177`；方法体共 4 行）：

```java
        List<TierBenefits> benefits = tierBenefitsMapper.selectByTierLevel(tierLevel);
        return benefits.stream()
                .map(this::convertBenefitToDTO)
                .collect(Collectors.toList());
```

`MerchantTierServiceImpl.convertBenefitToDTO`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:427`；方法体共 11 行）：

```java
        TierBenefitsDTO dto = new TierBenefitsDTO();
        BeanUtils.copyProperties(entity, dto);

        TierLevel tierLevel = TierLevel.getByCode(entity.getTierLevel());
        if (tierLevel != null) {
            dto.setTierLevelName(tierLevel.getDescription());
        }

        dto.setBenefitTypeName(getBenefitTypeName(entity.getBenefitType()));

        return dto;
```

`MerchantTierServiceImpl.getBenefitTypeName`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:460`；方法体共 12 行）：

```java
        if (benefitType == null) {
            return null;
        }
        return switch (benefitType) {
            case "TRAFFIC_BOOST" -> "流量倾斜";
            case "COMMISSION_DISCOUNT" -> "佣金折扣";
            case "PRIORITY_SUPPORT" -> "优先客服";
            case "ACTIVITY_PRIORITY" -> "活动优先参与";
            case "EXCLUSIVE_SERVICE" -> "专属服务";
            case "PROMOTION_BONUS" -> "推广加成";
            default -> benefitType;
        };
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 33. `PUT /api/merchant/tier/{id}/adjust` — 调整分层：管理端手动调整商户分层等级

- **接口标识**：`PUT /api/merchant/tier/{id}/adjust`（Controller：`MerchantTierController.adjustTier`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantTierController.java:62`；方法头行 `63`）
- **模块/用途**：`merchant`；调整分层：管理端手动调整商户分层等级
- **返回类型**：`Map<String, Object>`

**主要调用链**

- `MerchantTierController.adjustTier`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantTierController.java:63`）
  - `MerchantTierServiceImpl.adjustTier`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:117`）
    - `MerchantTierMapper.selectByMerchantId` **[READ]** 表 `merchant_tier_info`；条件：`WHERE merchant_id = #{merchantId} ORDER BY created_time DESC LIMIT 1`（来源 `src/main/java/com/petshop/merchant/lifecycle/mapper/MerchantTierMapper.java:30`）；SQL 来源：src/main/java/com/petshop/merchant/lifecycle/mapper/MerchantTierMapper.java:30 (@Select)
    - `MerchantTierServiceImpl.convertToDTO`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:415`）
    - `MerchantTierServiceImpl.isUpgrade`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:330`）
      - `MerchantTierServiceImpl.getTierOrder`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:337`）
      - `MerchantTierServiceImpl.getTierOrder`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:337`） — 已展开（见前）
    - `MerchantTierServiceImpl.getTrafficBoostByTier`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:348`）
    - `MerchantTierServiceImpl.getCommissionRateByTier`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:359`）
    - `BaseMapper.updateById` **[UPDATE]** 表 `merchant_tier_info`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:117（BaseMapper 内置方法）`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantTierServiceImpl.saveTierChangeLog`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:401`）
      - `TierChangeLogMapper.insert` **[INSERT]** 表 `tier_change_log`（来源 `src/main/java/com/petshop/merchant/lifecycle/mapper/TierChangeLogMapper.java:29`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantTierServiceImpl.convertToDTO`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:415`） — 已展开（见前）

- **可能产生的副作用**：`UPDATE` `merchant_tier_info`（`BaseMapper.updateById`，字段：tierLevel、tierStartTime、trafficBoost、commissionRate）；`INSERT` `tier_change_log`（`TierChangeLogMapper.insert`，字段：merchantId、previousTier、newTier、changeType、changeReason、gmvAtChange、creditScoreAtChange、createdTime）
- **关联数据表**：`merchant_tier_info`、`tier_change_log`
- **事务边界**：
  - `MerchantTierServiceImpl.adjustTier`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:117`）：@Transactional(rollbackFor = Exception.class)
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：未发现角色/权限注解；request: @Valid。
  - 写入/修改规则：修改 `merchant_tier_info`：可写字段/赋值 [tierLevel、tierStartTime、trafficBoost、commissionRate]（MerchantTierServiceImpl.adjustTier 内变量 `tier` 的 setter）；`BaseMapper.updateById`，条件 `主键 id = 入参`；新增 `tier_change_log`：写入字段 [merchantId、previousTier、newTier、changeType、changeReason、gmvAtChange、creditScoreAtChange、createdTime]（MerchantTierServiceImpl.saveTierChangeLog 内变量 `changeLog` 的 setter）；使用 `TierChangeLogMapper.insert`。
  - 拒绝/异常业务规则：当 `tier == null` 时 → `throw new RuntimeException("商户分层不存在")`（MerchantTierServiceImpl.adjustTier:121）。
  - 处理分支规则：当 `tierLevel != null` 时 → `dto.setTierLevelName(tierLevel.getDescription())`（MerchantTierServiceImpl.convertToDTO:420）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantTierServiceImpl.adjustTier:121` `tier == null` → `throw new RuntimeException("商户分层不存在")`
  - [分支] `MerchantTierServiceImpl.adjustTier:128` `previousTier.equals(targetTier)` → `return convertToDTO(tier)`
  - [分支] `MerchantTierServiceImpl.convertToDTO:420` `tierLevel != null` → `dto.setTierLevelName(tierLevel.getDescription())`
  - [分支] `MerchantTierServiceImpl.isUpgrade:331` `previousTier == null` → `return true`
  - [分支] `MerchantTierServiceImpl.getTierOrder:338` `switch (tier)` → `按 case 分支处理（详见实现摘录）`
  - [分支] `MerchantTierServiceImpl.getTrafficBoostByTier:349` `switch (tier)` → `按 case 分支处理（详见实现摘录）`
  - [分支] `MerchantTierServiceImpl.getCommissionRateByTier:360` `switch (tier)` → `按 case 分支处理（详见实现摘录）`
- **异常触发条件**：
  - `MerchantTierServiceImpl.adjustTier:122` 抛出 `RuntimeException`：`throw new RuntimeException("商户分层不存在")`
- **数据修改及副作用明细**：
  - `MerchantTierServiceImpl.adjustTier:138` → `BaseMapper.updateById` **UPDATE** `merchant_tier_info`；字段：tierLevel、tierStartTime、trafficBoost、commissionRate（MerchantTierServiceImpl.adjustTier 内变量 `tier` 的 setter）
  - `MerchantTierServiceImpl.saveTierChangeLog:412` → `TierChangeLogMapper.insert` **INSERT** `tier_change_log`；字段：merchantId、previousTier、newTier、changeType、changeReason、gmvAtChange、creditScoreAtChange、createdTime（MerchantTierServiceImpl.saveTierChangeLog 内变量 `changeLog` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`MerchantTierMapper.selectByMerchantId`→`merchant_tier_info`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`merchant_tier_info` 先读后写（`BaseMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 68 行）：`return Map.of( "code", 200, "message", "分层调整成功", "data", tier );`
  - 组装/转换：`MerchantTierServiceImpl.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：MerchantTierServiceImpl.convertToDTO：`BeanUtils.copyProperties(entity, dto)`
- **Controller 实现摘录**：

```java
        request.setMerchantId(id);
        MerchantTierDTO tier = merchantTierService.adjustTier(request);
        return Map.of(
                "code", 200,
                "message", "分层调整成功",
                "data", tier
        );
```

`MerchantTierServiceImpl.adjustTier`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:117`；方法体共 24 行）：

```java
        MerchantTier tier = baseMapper.selectByMerchantId(request.getMerchantId());
        if (tier == null) {
            throw new RuntimeException("商户分层不存在");
        }

        String previousTier = tier.getTierLevel();
        String targetTier = request.getTargetTier();

        if (previousTier.equals(targetTier)) {
            return convertToDTO(tier);
        }

        String changeType = isUpgrade(previousTier, targetTier) ? "UPGRADE" : "DOWNGRADE";

        tier.setTierLevel(targetTier);
        tier.setTierStartTime(LocalDateTime.now());
    // …（已截断，共 24 行，其余见源码）
```

`MerchantTierServiceImpl.convertToDTO`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:415`；方法体共 9 行）：

```java
        MerchantTierDTO dto = new MerchantTierDTO();
        BeanUtils.copyProperties(entity, dto);

        TierLevel tierLevel = TierLevel.getByCode(entity.getTierLevel());
        if (tierLevel != null) {
            dto.setTierLevelName(tierLevel.getDescription());
        }

        return dto;
```

`MerchantTierServiceImpl.isUpgrade`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:330`；方法体共 4 行）：

```java
        if (previousTier == null) {
            return true;
        }
        return getTierOrder(newTier) > getTierOrder(previousTier);
```

`MerchantTierServiceImpl.getTrafficBoostByTier`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:348`；方法体共 8 行）：

```java
        return switch (tier) {
            case "DIAMOND" -> 50;
            case "PLATINUM" -> 40;
            case "GOLD" -> 30;
            case "SILVER" -> 20;
            case "BRONZE" -> 0;
            default -> 0;
        };
```

`MerchantTierServiceImpl.getCommissionRateByTier`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:359`；方法体共 8 行）：

```java
        return switch (tier) {
            case "DIAMOND" -> new BigDecimal("3.00");
            case "PLATINUM" -> new BigDecimal("4.00");
            case "GOLD" -> new BigDecimal("5.00");
            case "SILVER" -> new BigDecimal("6.00");
            case "BRONZE" -> new BigDecimal("8.00");
            default -> new BigDecimal("8.00");
        };
```

`MerchantTierServiceImpl.saveTierChangeLog`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:401`；方法体共 10 行）：

```java
        TierChangeLog changeLog = new TierChangeLog();
        changeLog.setMerchantId(merchantId);
        changeLog.setPreviousTier(previousTier);
        changeLog.setNewTier(newTier);
        changeLog.setChangeType(changeType);
        changeLog.setChangeReason(reason);
        changeLog.setGmvAtChange(gmvAtChange);
        changeLog.setCreditScoreAtChange(creditScoreAtChange);
        changeLog.setCreatedTime(LocalDateTime.now());
        tierChangeLogMapper.insert(changeLog);
```

`MerchantTierServiceImpl.getTierOrder`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:337`；方法体共 8 行）：

```java
        return switch (tier) {
            case "BRONZE" -> 1;
            case "SILVER" -> 2;
            case "GOLD" -> 3;
            case "PLATINUM" -> 4;
            case "DIAMOND" -> 5;
            default -> 0;
        };
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 34. `GET /api/merchant/tier/list` — 分层列表：管理端查询商户分层列表

- **接口标识**：`GET /api/merchant/tier/list`（Controller：`MerchantTierController.getTierList`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantTierController.java:76`；方法头行 `77`）
- **模块/用途**：`merchant`；分层列表：管理端查询商户分层列表
- **返回类型**：`Map<String, Object>`

**主要调用链**

- `MerchantTierController.getTierList`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantTierController.java:77`）
  - `MerchantTierServiceImpl.getTierList`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:185`）
    - `MerchantTierMapper.selectPage` **[READ]** 表 `merchant_tier_info`；条件：`Wrapper/条件对象：page, wrapper`（来源 `src/main/java/com/petshop/merchant/lifecycle/mapper/MerchantTierMapper.java:30`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantTierServiceImpl.convertToDTO`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:415`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_tier_info`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantTierMapper.selectPage` 查 `merchant_tier_info`：Wrapper/条件对象：page, wrapper；Wrapper: wrapper..eq(MerchantTier::getTierLevel, tierLevel)；wrapper..orderByDesc(MerchantTier::getMonthlyGmv)。
  - 处理分支规则：当 `tierLevel != null` 时 → `dto.setTierLevelName(tierLevel.getDescription())`（MerchantTierServiceImpl.convertToDTO:420）。
- **关键分支条件**：
  - [分支] `MerchantTierServiceImpl.getTierList:187` `tierLevel != null && !tierLevel.isEmpty()` → `wrapper.eq(MerchantTier::getTierLevel, tierLevel)`
  - [分支] `MerchantTierServiceImpl.convertToDTO:420` `tierLevel != null` → `dto.setTierLevelName(tierLevel.getDescription())`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 82 行）：`return Map.of( "code", 200, "message", "success", "data", result );`
  - 组装/转换：`MerchantTierServiceImpl.getTierList` 存在集合/流式/属性拷贝聚合；`MerchantTierServiceImpl.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：MerchantTierServiceImpl.convertToDTO：`BeanUtils.copyProperties(entity, dto)`
- **Controller 实现摘录**：

```java
        Map<String, Object> result = merchantTierService.getTierList(tierLevel, pageNum, pageSize);
        return Map.of(
                "code", 200,
                "message", "success",
                "data", result
        );
```

`MerchantTierServiceImpl.getTierList`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:185`；方法体共 19 行）：

```java
        LambdaQueryWrapper<MerchantTier> wrapper = new LambdaQueryWrapper<>();
        if (tierLevel != null && !tierLevel.isEmpty()) {
            wrapper.eq(MerchantTier::getTierLevel, tierLevel);
        }
        wrapper.orderByDesc(MerchantTier::getMonthlyGmv);

        Page<MerchantTier> page = new Page<>(pageNum, pageSize);
        Page<MerchantTier> resultPage = baseMapper.selectPage(page, wrapper);

        List<MerchantTierDTO> dtoList = resultPage.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        Map<String, Object> result = new HashMap<>();
        result.put("records", dtoList);
        result.put("total", resultPage.getTotal());
    // …（已截断，共 19 行，其余见源码）
```

`MerchantTierServiceImpl.convertToDTO`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:415`；方法体共 9 行）：

```java
        MerchantTierDTO dto = new MerchantTierDTO();
        BeanUtils.copyProperties(entity, dto);

        TierLevel tierLevel = TierLevel.getByCode(entity.getTierLevel());
        if (tierLevel != null) {
            dto.setTierLevelName(tierLevel.getDescription());
        }

        return dto;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 35. `GET /api/merchant/tier/statistics` — 分层统计：管理端获取商户分层统计数据

- **接口标识**：`GET /api/merchant/tier/statistics`（Controller：`MerchantTierController.getTierStatistics`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantTierController.java:90`；方法头行 `91`）
- **模块/用途**：`merchant`；分层统计：管理端获取商户分层统计数据
- **返回类型**：`Map<String, Object>`

**主要调用链**

- `MerchantTierController.getTierStatistics`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantTierController.java:91`）
  - `MerchantTierServiceImpl.getTierStatistics`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:208`）
    - `MerchantTierMapper.countByTierLevel` **[READ]** 表 `merchant_tier_info`；条件：`GROUP BY tier_level`（来源 `src/main/java/com/petshop/merchant/lifecycle/mapper/MerchantTierMapper.java:46`）；SQL 来源：src/main/java/com/petshop/merchant/lifecycle/mapper/MerchantTierMapper.java:46 (@Select)
    - `MerchantTierMapper.selectList` **[READ]** 表 `merchant_tier_info`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/merchant/lifecycle/mapper/MerchantTierMapper.java:30`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantTierMapper.selectAllTiers` **[READ]** 表 `merchant_tier_info`；条件：`ORDER BY merchant_id`（来源 `src/main/java/com/petshop/merchant/lifecycle/mapper/MerchantTierMapper.java:38`）；SQL 来源：src/main/java/com/petshop/merchant/lifecycle/mapper/MerchantTierMapper.java:38 (@Select)
    - `TierChangeLogMapper.countUpgradeThisMonth` **[READ]** 表 `tier_change_log`；条件：`WHERE change_type = 'UPGRADE' AND created_time >= DATE_FORMAT(NOW(), '%Y-%m-01')`（来源 `src/main/java/com/petshop/merchant/lifecycle/mapper/TierChangeLogMapper.java:37`）；SQL 来源：src/main/java/com/petshop/merchant/lifecycle/mapper/TierChangeLogMapper.java:37 (@Select)
    - `TierChangeLogMapper.countDowngradeThisMonth` **[READ]** 表 `tier_change_log`；条件：`WHERE change_type = 'DOWNGRADE' AND created_time >= DATE_FORMAT(NOW(), '%Y-%m-01')`（来源 `src/main/java/com/petshop/merchant/lifecycle/mapper/TierChangeLogMapper.java:45`）；SQL 来源：src/main/java/com/petshop/merchant/lifecycle/mapper/TierChangeLogMapper.java:45 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_tier_info`、`tier_change_log`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantTierMapper.countByTierLevel` 查 `merchant_tier_info`：GROUP BY tier_level；`MerchantTierMapper.selectList` 查 `merchant_tier_info`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(MerchantTier::getTierLevel, tier.getCode())；`MerchantTierMapper.selectAllTiers` 查 `merchant_tier_info`：ORDER BY merchant_id；`TierChangeLogMapper.countUpgradeThisMonth` 查 `tier_change_log`：WHERE change_type = 'UPGRADE' AND created_time >= DATE_FORMAT(NOW(), '%Y-%m-01')；`TierChangeLogMapper.countDowngradeThisMonth` 查 `tier_change_log`：WHERE change_type = 'DOWNGRADE' AND created_time >= DATE_FORMAT(NOW(), '%Y-%m-01')。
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
  - Controller 返回（第 93 行）：`return Map.of( "code", 200, "message", "success", "data", statistics );`
  - 组装/转换：`MerchantTierServiceImpl.getTierStatistics` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        TierStatisticsDTO statistics = merchantTierService.getTierStatistics();
        return Map.of(
                "code", 200,
                "message", "success",
                "data", statistics
        );
```

`MerchantTierServiceImpl.getTierStatistics`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:208`；方法体共 57 行）：

```java
        TierStatisticsDTO statistics = new TierStatisticsDTO();

        List<Map<String, Object>> tierCounts = baseMapper.countByTierLevel();
        Map<String, Integer> tierMerchantCount = new LinkedHashMap<>();
        Map<String, BigDecimal> tierPercentage = new LinkedHashMap<>();
        Map<String, BigDecimal> tierGmvSum = new LinkedHashMap<>();

        int totalMerchants = 0;
        BigDecimal totalGmv = BigDecimal.ZERO;

        for (Map<String, Object> row : tierCounts) {
            String tier = row.get("tier_level").toString();
            int count = ((Number) row.get("count")).intValue();
            tierMerchantCount.put(tier, count);
            totalMerchants += count;
        }
    // …（已截断，共 57 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 36. `GET /api/merchant/tier/{merchantId}/logs` — 获取分层变更日志：获取商户分层变更历史记录

- **接口标识**：`GET /api/merchant/tier/{merchantId}/logs`（Controller：`MerchantTierController.getTierChangeLogs`，`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantTierController.java:101`；方法头行 `102`）
- **模块/用途**：`merchant`；获取分层变更日志：获取商户分层变更历史记录
- **返回类型**：`Map<String, Object>`

**主要调用链**

- `MerchantTierController.getTierChangeLogs`（`src/main/java/com/petshop/merchant/lifecycle/controller/MerchantTierController.java:102`）
  - `MerchantTierServiceImpl.getTierChangeLogs`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:300`）
    - `TierChangeLogMapper.selectByMerchantId` **[READ]** 表 `tier_change_log`；条件：`WHERE merchant_id = #{merchantId} ORDER BY created_time DESC`（来源 `src/main/java/com/petshop/merchant/lifecycle/mapper/TierChangeLogMapper.java:29`）；SQL 来源：src/main/java/com/petshop/merchant/lifecycle/mapper/TierChangeLogMapper.java:29 (@Select)
    - `MerchantTierServiceImpl.convertChangeLogToDTO`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:441`）
      - `MerchantTierServiceImpl.getChangeTypeName`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:475`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`tier_change_log`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`TierChangeLogMapper.selectByMerchantId` 查 `tier_change_log`：WHERE merchant_id = #{merchantId} ORDER BY created_time DESC。
  - 处理分支规则：当 `previousTier != null` 时 → `dto.setPreviousTierName(previousTier.getDescription())`（MerchantTierServiceImpl.convertChangeLogToDTO:446）；当 `newTier != null` 时 → `dto.setNewTierName(newTier.getDescription())`（MerchantTierServiceImpl.convertChangeLogToDTO:451）。
- **关键分支条件**：
  - [分支] `MerchantTierServiceImpl.convertChangeLogToDTO:446` `previousTier != null` → `dto.setPreviousTierName(previousTier.getDescription())`
  - [分支] `MerchantTierServiceImpl.convertChangeLogToDTO:451` `newTier != null` → `dto.setNewTierName(newTier.getDescription())`
  - [分支] `MerchantTierServiceImpl.getChangeTypeName:476` `changeType == null` → `return null`
  - [分支] `MerchantTierServiceImpl.getChangeTypeName:479` `switch (changeType)` → `按 case 分支处理（详见实现摘录）`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 105 行）：`return Map.of( "code", 200, "message", "success", "data", logs );`
  - 组装/转换：`MerchantTierServiceImpl.getTierChangeLogs` 存在集合/流式/属性拷贝聚合；`MerchantTierServiceImpl.convertChangeLogToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：MerchantTierServiceImpl.convertChangeLogToDTO：`BeanUtils.copyProperties(entity, dto)`
- **Controller 实现摘录**：

```java
        List<TierChangeLogDTO> logs = merchantTierService.getTierChangeLogs(merchantId);
        return Map.of(
                "code", 200,
                "message", "success",
                "data", logs
        );
```

`MerchantTierServiceImpl.getTierChangeLogs`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:300`；方法体共 4 行）：

```java
        List<TierChangeLog> logs = tierChangeLogMapper.selectByMerchantId(merchantId);
        return logs.stream()
                .map(this::convertChangeLogToDTO)
                .collect(Collectors.toList());
```

`MerchantTierServiceImpl.convertChangeLogToDTO`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:441`；方法体共 16 行）：

```java
        TierChangeLogDTO dto = new TierChangeLogDTO();
        BeanUtils.copyProperties(entity, dto);

        TierLevel previousTier = TierLevel.getByCode(entity.getPreviousTier());
        if (previousTier != null) {
            dto.setPreviousTierName(previousTier.getDescription());
        }

        TierLevel newTier = TierLevel.getByCode(entity.getNewTier());
        if (newTier != null) {
            dto.setNewTierName(newTier.getDescription());
        }

        dto.setChangeTypeName(getChangeTypeName(entity.getChangeType()));

        return dto;
```

`MerchantTierServiceImpl.getChangeTypeName`（`src/main/java/com/petshop/merchant/lifecycle/service/impl/MerchantTierServiceImpl.java:475`；方法体共 10 行）：

```java
        if (changeType == null) {
            return null;
        }
        return switch (changeType) {
            case "UPGRADE" -> "升级";
            case "DOWNGRADE" -> "降级";
            case "MANUAL_ADJUST" -> "手动调整";
            case "INITIAL" -> "初始分层";
            default -> changeType;
        };
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。